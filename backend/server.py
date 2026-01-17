from fastapi import FastAPI, APIRouter, HTTPException, Depends, UploadFile, File, Form
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
from pathlib import Path
from pydantic import BaseModel, Field, ConfigDict, EmailStr
from typing import List, Optional, Dict, Any
import uuid
from datetime import datetime, timezone, timedelta
import bcrypt
import jwt
from docx import Document
from PyPDF2 import PdfReader
import io
import re

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

app = FastAPI()
api_router = APIRouter(prefix="/api")
security = HTTPBearer()

JWT_SECRET = os.environ.get('JWT_SECRET', 'your-secret-key-change-in-production')
JWT_ALGORITHM = 'HS256'

# Pydantic Models
class UserCreate(BaseModel):
    email: EmailStr
    password: str
    full_name: str
    role: str  # 'student' or 'faculty'

class UserLogin(BaseModel):
    email: EmailStr
    password: str

class User(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str
    email: str
    full_name: str
    role: str
    created_at: str

class Company(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str
    name: str
    logo_url: Optional[str] = None
    description: str
    hiring_pattern: str
    sections: List[Dict[str, Any]]
    concepts: List[str]
    resources: List[str]

class Question(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str
    question_text: str
    question_type: str  # 'mcq' or 'coding'
    options: Optional[List[str]] = None
    correct_answer: str
    difficulty: str  # 'easy', 'medium', 'hard'
    subject: str
    company_tags: List[str]
    explanation: Optional[str] = None
    created_by: str

class Test(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str
    title: str
    description: str
    company_id: str
    questions: List[str]  # question IDs
    duration_minutes: int
    created_by: str
    created_at: str

class TestSubmission(BaseModel):
    test_id: str
    answers: Dict[str, str]  # question_id: answer

class TestResult(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str
    test_id: str
    student_id: str
    score: float
    total_questions: int
    correct_answers: int
    weak_topics: List[str]
    answers: Dict[str, str]
    submitted_at: str

class ATSScore(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str
    student_id: str
    filename: str
    ats_score: float
    matched_keywords: List[str]
    missing_keywords: List[str]
    suggestions: List[str]
    uploaded_at: str

# Helper Functions
def hash_password(password: str) -> str:
    return bcrypt.hashpw(password.encode('utf-8'), bcrypt.gensalt()).decode('utf-8')

def verify_password(password: str, hashed: str) -> bool:
    return bcrypt.checkpw(password.encode('utf-8'), hashed.encode('utf-8'))

def create_token(user_id: str, role: str) -> str:
    payload = {
        'user_id': user_id,
        'role': role,
        'exp': datetime.now(timezone.utc) + timedelta(days=7)
    }
    return jwt.encode(payload, JWT_SECRET, algorithm=JWT_ALGORITHM)

async def get_current_user(credentials: HTTPAuthorizationCredentials = Depends(security)):
    try:
        token = credentials.credentials
        payload = jwt.decode(token, JWT_SECRET, algorithms=[JWT_ALGORITHM])
        return payload
    except:
        raise HTTPException(status_code=401, detail="Invalid token")

def extract_text_from_pdf(file_content: bytes) -> str:
    pdf_reader = PdfReader(io.BytesIO(file_content))
    text = ""
    for page in pdf_reader.pages:
        text += page.extract_text()
    return text

def extract_text_from_docx(file_content: bytes) -> str:
    doc = Document(io.BytesIO(file_content))
    text = ""
    for para in doc.paragraphs:
        text += para.text + "\n"
    return text

def calculate_ats_score(resume_text: str, role: str = "Software Developer") -> Dict[str, Any]:
    resume_lower = resume_text.lower()
    
    # Common keywords for software developer roles
    keywords = [
        'python', 'java', 'javascript', 'react', 'node', 'sql', 'mongodb',
        'git', 'api', 'restful', 'agile', 'docker', 'aws', 'azure',
        'html', 'css', 'typescript', 'express', 'fastapi', 'django',
        'algorithm', 'data structures', 'oop', 'testing', 'ci/cd',
        'linux', 'problem solving', 'teamwork', 'project', 'internship'
    ]
    
    matched = [kw for kw in keywords if kw in resume_lower]
    missing = [kw for kw in keywords if kw not in resume_lower][:10]
    
    score = (len(matched) / len(keywords)) * 100
    
    suggestions = []
    if score < 50:
        suggestions.append("Add more technical skills relevant to your target role")
    if 'project' not in resume_lower:
        suggestions.append("Include project details with technologies used")
    if len(resume_text) < 500:
        suggestions.append("Expand your resume with more details about your experience")
    if not re.search(r'\b(github|linkedin)\b', resume_lower):
        suggestions.append("Add GitHub or LinkedIn profile links")
    
    return {
        'score': round(score, 2),
        'matched_keywords': matched,
        'missing_keywords': missing,
        'suggestions': suggestions
    }

# Auth Endpoints
@api_router.post("/auth/register")
async def register(user: UserCreate):
    existing = await db.users.find_one({"email": user.email}, {"_id": 0})
    if existing:
        raise HTTPException(status_code=400, detail="Email already registered")
    
    user_doc = {
        "id": str(uuid.uuid4()),
        "email": user.email,
        "password": hash_password(user.password),
        "full_name": user.full_name,
        "role": user.role,
        "created_at": datetime.now(timezone.utc).isoformat()
    }
    
    await db.users.insert_one(user_doc)
    token = create_token(user_doc['id'], user_doc['role'])
    
    return {
        "token": token,
        "user": {
            "id": user_doc['id'],
            "email": user_doc['email'],
            "full_name": user_doc['full_name'],
            "role": user_doc['role']
        }
    }

@api_router.post("/auth/login")
async def login(credentials: UserLogin):
    user = await db.users.find_one({"email": credentials.email}, {"_id": 0})
    if not user or not verify_password(credentials.password, user['password']):
        raise HTTPException(status_code=401, detail="Invalid credentials")
    
    token = create_token(user['id'], user['role'])
    return {
        "token": token,
        "user": {
            "id": user['id'],
            "email": user['email'],
            "full_name": user['full_name'],
            "role": user['role']
        }
    }

@api_router.get("/auth/me")
async def get_me(current_user: dict = Depends(get_current_user)):
    user = await db.users.find_one({"id": current_user['user_id']}, {"_id": 0, "password": 0})
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    return user

# Company Endpoints
@api_router.get("/companies", response_model=List[Company])
async def get_companies():
    companies = await db.companies.find({}, {"_id": 0}).to_list(100)
    return companies

@api_router.get("/companies/{company_id}", response_model=Company)
async def get_company(company_id: str):
    company = await db.companies.find_one({"id": company_id}, {"_id": 0})
    if not company:
        raise HTTPException(status_code=404, detail="Company not found")
    return company

# Question Endpoints (Faculty only)
@api_router.post("/questions")
async def create_question(question: Question, current_user: dict = Depends(get_current_user)):
    if current_user['role'] != 'faculty':
        raise HTTPException(status_code=403, detail="Faculty access required")
    
    question_doc = question.model_dump()
    question_doc['id'] = str(uuid.uuid4())
    question_doc['created_by'] = current_user['user_id']
    
    await db.questions.insert_one(question_doc)
    return {"id": question_doc['id'], "message": "Question created successfully"}

@api_router.get("/questions", response_model=List[Question])
async def get_questions(company: Optional[str] = None, subject: Optional[str] = None):
    query = {}
    if company:
        query['company_tags'] = company
    if subject:
        query['subject'] = subject
    
    questions = await db.questions.find(query, {"_id": 0}).to_list(500)
    return questions

@api_router.delete("/questions/{question_id}")
async def delete_question(question_id: str, current_user: dict = Depends(get_current_user)):
    if current_user['role'] != 'faculty':
        raise HTTPException(status_code=403, detail="Faculty access required")
    
    result = await db.questions.delete_one({"id": question_id})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Question not found")
    return {"message": "Question deleted successfully"}

# Test Endpoints
@api_router.post("/tests")
async def create_test(test: Test, current_user: dict = Depends(get_current_user)):
    if current_user['role'] != 'faculty':
        raise HTTPException(status_code=403, detail="Faculty access required")
    
    test_doc = test.model_dump()
    test_doc['id'] = str(uuid.uuid4())
    test_doc['created_by'] = current_user['user_id']
    test_doc['created_at'] = datetime.now(timezone.utc).isoformat()
    
    await db.tests.insert_one(test_doc)
    return {"id": test_doc['id'], "message": "Test created successfully"}

@api_router.get("/tests", response_model=List[Test])
async def get_tests(company_id: Optional[str] = None):
    query = {}
    if company_id:
        query['company_id'] = company_id
    
    tests = await db.tests.find(query, {"_id": 0}).to_list(100)
    return tests

@api_router.get("/tests/{test_id}")
async def get_test_details(test_id: str):
    test = await db.tests.find_one({"id": test_id}, {"_id": 0})
    if not test:
        raise HTTPException(status_code=404, detail="Test not found")
    
    # Get question details
    questions = await db.questions.find(
        {"id": {"$in": test['questions']}},
        {"_id": 0, "correct_answer": 0}
    ).to_list(100)
    
    test['question_details'] = questions
    return test

@api_router.post("/tests/submit")
async def submit_test(submission: TestSubmission, current_user: dict = Depends(get_current_user)):
    test = await db.tests.find_one({"id": submission.test_id}, {"_id": 0})
    if not test:
        raise HTTPException(status_code=404, detail="Test not found")
    
    questions = await db.questions.find(
        {"id": {"$in": test['questions']}},
        {"_id": 0}
    ).to_list(100)
    
    correct_count = 0
    weak_topics = {}
    
    for question in questions:
        qid = question['id']
        if qid in submission.answers:
            if submission.answers[qid].strip().lower() == question['correct_answer'].strip().lower():
                correct_count += 1
            else:
                topic = question['subject']
                weak_topics[topic] = weak_topics.get(topic, 0) + 1
    
    score = (correct_count / len(questions)) * 100 if questions else 0
    weak_topics_list = sorted(weak_topics.items(), key=lambda x: x[1], reverse=True)
    weak_topics_list = [topic for topic, _ in weak_topics_list[:5]]
    
    result_doc = {
        "id": str(uuid.uuid4()),
        "test_id": submission.test_id,
        "student_id": current_user['user_id'],
        "score": round(score, 2),
        "total_questions": len(questions),
        "correct_answers": correct_count,
        "weak_topics": weak_topics_list,
        "answers": submission.answers,
        "submitted_at": datetime.now(timezone.utc).isoformat()
    }
    
    await db.test_results.insert_one(result_doc)
    return TestResult(**result_doc)

@api_router.get("/results/student")
async def get_student_results(current_user: dict = Depends(get_current_user)):
    results = await db.test_results.find(
        {"student_id": current_user['user_id']},
        {"_id": 0}
    ).sort("submitted_at", -1).to_list(50)
    
    return results

# Resume ATS Endpoints
@api_router.post("/resume/score")
async def score_resume(
    file: UploadFile = File(...),
    role: str = Form("Software Developer"),
    current_user: dict = Depends(get_current_user)
):
    if not file.filename.endswith(('.pdf', '.docx')):
        raise HTTPException(status_code=400, detail="Only PDF and DOCX files are supported")
    
    content = await file.read()
    
    if file.filename.endswith('.pdf'):
        text = extract_text_from_pdf(content)
    else:
        text = extract_text_from_docx(content)
    
    ats_result = calculate_ats_score(text, role)
    
    score_doc = {
        "id": str(uuid.uuid4()),
        "student_id": current_user['user_id'],
        "filename": file.filename,
        "ats_score": ats_result['score'],
        "matched_keywords": ats_result['matched_keywords'],
        "missing_keywords": ats_result['missing_keywords'],
        "suggestions": ats_result['suggestions'],
        "uploaded_at": datetime.now(timezone.utc).isoformat()
    }
    
    await db.ats_scores.insert_one(score_doc)
    return ATSScore(**score_doc)

@api_router.get("/resume/history")
async def get_resume_history(current_user: dict = Depends(get_current_user)):
    history = await db.ats_scores.find(
        {"student_id": current_user['user_id']},
        {"_id": 0}
    ).sort("uploaded_at", -1).to_list(20)
    
    return history

@api_router.get("/resume/templates")
async def get_resume_templates():
    templates = [
        {
            "id": "template-1",
            "name": "Software Developer",
            "description": "Clean, ATS-friendly template for software engineering roles",
            "preview_url": "https://images.unsplash.com/photo-1586281380349-632531db7ed4?w=400"
        },
        {
            "id": "template-2",
            "name": "Data Analyst",
            "description": "Professional template highlighting data analysis skills",
            "preview_url": "https://images.unsplash.com/photo-1454165804606-c3d57bc86b40?w=400"
        },
        {
            "id": "template-3",
            "name": "Cloud Engineer",
            "description": "Modern template for cloud and DevOps positions",
            "preview_url": "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=400"
        }
    ]
    return templates

# Analytics Endpoints
@api_router.get("/analytics/student")
async def get_student_analytics(current_user: dict = Depends(get_current_user)):
    results = await db.test_results.find(
        {"student_id": current_user['user_id']},
        {"_id": 0}
    ).to_list(100)
    
    if not results:
        return {
            "total_tests": 0,
            "average_score": 0,
            "weak_topics": [],
            "recent_performance": []
        }
    
    avg_score = sum(r['score'] for r in results) / len(results)
    
    all_weak_topics = {}
    for result in results:
        for topic in result.get('weak_topics', []):
            all_weak_topics[topic] = all_weak_topics.get(topic, 0) + 1
    
    weak_topics = sorted(all_weak_topics.items(), key=lambda x: x[1], reverse=True)[:5]
    
    return {
        "total_tests": len(results),
        "average_score": round(avg_score, 2),
        "weak_topics": [t[0] for t in weak_topics],
        "recent_performance": results[:10]
    }

@api_router.get("/analytics/faculty")
async def get_faculty_analytics(current_user: dict = Depends(get_current_user)):
    if current_user['role'] != 'faculty':
        raise HTTPException(status_code=403, detail="Faculty access required")
    
    total_questions = await db.questions.count_documents({"created_by": current_user['user_id']})
    total_tests = await db.tests.count_documents({"created_by": current_user['user_id']})
    all_results = await db.test_results.find({}, {"_id": 0}).to_list(1000)
    
    return {
        "total_questions": total_questions,
        "total_tests": total_tests,
        "total_submissions": len(all_results),
        "average_score": round(sum(r['score'] for r in all_results) / len(all_results), 2) if all_results else 0
    }

app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=os.environ.get('CORS_ORIGINS', '*').split(','),
    allow_methods=["*"],
    allow_headers=["*"],
)

logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

@app.on_event("startup")
async def startup_db():
    # Initialize sample data
    company_count = await db.companies.count_documents({})
    if company_count == 0:
        sample_companies = [
            {
                "id": "tcs",
                "name": "TCS",
                "logo_url": "https://images.unsplash.com/photo-1560179707-f14e90ef3623?w=200",
                "description": "Tata Consultancy Services - Leading IT services company",
                "hiring_pattern": "Written Test + Technical Interview + HR Interview",
                "sections": [
                    {"name": "Aptitude", "weightage": 30},
                    {"name": "Technical MCQs", "weightage": 40},
                    {"name": "Coding", "weightage": 30}
                ],
                "concepts": ["Data Structures", "DBMS", "OS", "Networks", "Aptitude"],
                "resources": ["GeeksforGeeks", "IndiaBix", "PrepInsta"]
            },
            {
                "id": "infosys",
                "name": "Infosys",
                "logo_url": "https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?w=200",
                "description": "Infosys Limited - Global leader in digital services",
                "hiring_pattern": "Online Test + Technical Interview + HR Round",
                "sections": [
                    {"name": "Aptitude", "weightage": 25},
                    {"name": "Reasoning", "weightage": 25},
                    {"name": "Verbal", "weightage": 20},
                    {"name": "Coding", "weightage": 30}
                ],
                "concepts": ["Programming Logic", "Puzzles", "Mathematics", "Communication"],
                "resources": ["InfyTQ", "HackerRank", "Coding Ninjas"]
            },
            {
                "id": "accenture",
                "name": "Accenture",
                "logo_url": "https://images.unsplash.com/photo-1497366216548-37526070297c?w=200",
                "description": "Accenture - Professional services company",
                "hiring_pattern": "Cognitive Assessment + Technical Interview",
                "sections": [
                    {"name": "Cognitive", "weightage": 40},
                    {"name": "Technical", "weightage": 35},
                    {"name": "Communication", "weightage": 25}
                ],
                "concepts": ["Critical Thinking", "Problem Solving", "Verbal Ability", "Technical Basics"],
                "resources": ["PrepInsta", "FacePrep", "Youth4Work"]
            },
            {
                "id": "wipro",
                "name": "Wipro",
                "logo_url": "https://images.unsplash.com/photo-1454165804606-c3d57bc86b40?w=200",
                "description": "Wipro Limited - Information technology services",
                "hiring_pattern": "WILP Test + Technical + HR Interview",
                "sections": [
                    {"name": "Aptitude", "weightage": 35},
                    {"name": "Verbal", "weightage": 30},
                    {"name": "Technical", "weightage": 35}
                ],
                "concepts": ["Quantitative Aptitude", "English", "Technical Knowledge", "Logical Reasoning"],
                "resources": ["Amcat Prep", "M4Maths", "Sawaal"]
            },
            {
                "id": "cognizant",
                "name": "Cognizant",
                "logo_url": "https://images.unsplash.com/photo-1486312338219-ce68d2c6f44d?w=200",
                "description": "Cognizant - Multinational IT company",
                "hiring_pattern": "Online Assessment + Technical Round + HR",
                "sections": [
                    {"name": "Aptitude", "weightage": 30},
                    {"name": "Verbal", "weightage": 25},
                    {"name": "Reasoning", "weightage": 20},
                    {"name": "Automata Fix", "weightage": 25}
                ],
                "concepts": ["Automata", "Coding", "English", "Logical Ability"],
                "resources": ["CoCubes", "Elitmus", "HirePro"]
            }
        ]
        await db.companies.insert_many(sample_companies)
        logger.info("Sample companies initialized")

@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()