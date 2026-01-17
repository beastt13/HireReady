#!/usr/bin/env python3

import requests
import sys
import json
import time
from datetime import datetime
import tempfile
import os

class HireReadyAPITester:
    def __init__(self, base_url="https://mock-test-platform.preview.emergentagent.com"):
        self.base_url = base_url
        self.student_token = None
        self.faculty_token = None
        self.tests_run = 0
        self.tests_passed = 0
        self.failed_tests = []
        self.student_id = None
        self.faculty_id = None
        self.created_question_id = None
        self.created_test_id = None
        self.test_result_id = None

    def log_result(self, test_name, success, details=""):
        self.tests_run += 1
        if success:
            self.tests_passed += 1
            print(f"✅ {test_name} - PASSED")
        else:
            self.failed_tests.append({"test": test_name, "details": details})
            print(f"❌ {test_name} - FAILED: {details}")

    def make_request(self, method, endpoint, data=None, files=None, token=None):
        """Make HTTP request with proper error handling"""
        url = f"{self.base_url}/api/{endpoint}"
        headers = {'Content-Type': 'application/json'}
        
        if token:
            headers['Authorization'] = f'Bearer {token}'
        
        if files:
            # Remove Content-Type for file uploads
            headers.pop('Content-Type', None)
        
        try:
            if method == 'GET':
                response = requests.get(url, headers=headers, timeout=30)
            elif method == 'POST':
                if files:
                    response = requests.post(url, files=files, data=data, headers=headers, timeout=30)
                else:
                    response = requests.post(url, json=data, headers=headers, timeout=30)
            elif method == 'DELETE':
                response = requests.delete(url, headers=headers, timeout=30)
            
            return response
        except requests.exceptions.RequestException as e:
            print(f"Request failed: {str(e)}")
            return None

    def test_student_registration(self):
        """Test student registration"""
        test_data = {
            "email": f"student_{int(time.time())}@test.com",
            "password": "TestPass123!",
            "full_name": "Test Student",
            "role": "student"
        }
        
        response = self.make_request('POST', 'auth/register', test_data)
        if response and response.status_code == 200:
            data = response.json()
            if 'token' in data and 'user' in data:
                self.student_token = data['token']
                self.student_id = data['user']['id']
                self.log_result("Student Registration", True)
                return True
        
        self.log_result("Student Registration", False, f"Status: {response.status_code if response else 'No response'}")
        return False

    def test_faculty_registration(self):
        """Test faculty registration"""
        test_data = {
            "email": f"faculty_{int(time.time())}@test.com",
            "password": "TestPass123!",
            "full_name": "Test Faculty",
            "role": "faculty"
        }
        
        response = self.make_request('POST', 'auth/register', test_data)
        if response and response.status_code == 200:
            data = response.json()
            if 'token' in data and 'user' in data:
                self.faculty_token = data['token']
                self.faculty_id = data['user']['id']
                self.log_result("Faculty Registration", True)
                return True
        
        self.log_result("Faculty Registration", False, f"Status: {response.status_code if response else 'No response'}")
        return False

    def test_student_login(self):
        """Test student login with existing credentials"""
        # Try to login with the registered student
        if not self.student_token:
            self.log_result("Student Login", False, "No student registered")
            return False
            
        # Test /auth/me endpoint to verify token
        response = self.make_request('GET', 'auth/me', token=self.student_token)
        if response and response.status_code == 200:
            self.log_result("Student Login Verification", True)
            return True
        
        self.log_result("Student Login Verification", False, f"Status: {response.status_code if response else 'No response'}")
        return False

    def test_get_companies(self):
        """Test getting companies list"""
        response = self.make_request('GET', 'companies')
        if response and response.status_code == 200:
            data = response.json()
            if isinstance(data, list) and len(data) >= 5:  # Should have 5 sample companies
                self.log_result("Get Companies", True)
                return True
        
        self.log_result("Get Companies", False, f"Status: {response.status_code if response else 'No response'}")
        return False

    def test_get_company_details(self):
        """Test getting specific company details"""
        # Test with TCS company
        response = self.make_request('GET', 'companies/tcs')
        if response and response.status_code == 200:
            data = response.json()
            if data.get('name') == 'TCS' and 'sections' in data:
                self.log_result("Get Company Details", True)
                return True
        
        self.log_result("Get Company Details", False, f"Status: {response.status_code if response else 'No response'}")
        return False

    def test_create_question(self):
        """Test creating a question (faculty only)"""
        if not self.faculty_token:
            self.log_result("Create Question", False, "No faculty token")
            return False
            
        question_data = {
            "question_text": "What is the time complexity of binary search?",
            "question_type": "mcq",
            "options": ["O(n)", "O(log n)", "O(n^2)", "O(1)"],
            "correct_answer": "O(log n)",
            "difficulty": "medium",
            "subject": "Data Structures",
            "company_tags": ["tcs", "infosys"],
            "explanation": "Binary search divides the search space in half each time"
        }
        
        response = self.make_request('POST', 'questions', question_data, token=self.faculty_token)
        if response and response.status_code == 200:
            data = response.json()
            if 'id' in data:
                self.created_question_id = data['id']
                self.log_result("Create Question", True)
                return True
        
        self.log_result("Create Question", False, f"Status: {response.status_code if response else 'No response'}")
        return False

    def test_get_questions(self):
        """Test getting questions list"""
        response = self.make_request('GET', 'questions')
        if response and response.status_code == 200:
            data = response.json()
            if isinstance(data, list):
                self.log_result("Get Questions", True)
                return True
        
        self.log_result("Get Questions", False, f"Status: {response.status_code if response else 'No response'}")
        return False

    def test_create_test(self):
        """Test creating a test (faculty only)"""
        if not self.faculty_token or not self.created_question_id:
            self.log_result("Create Test", False, "No faculty token or question ID")
            return False
            
        test_data = {
            "title": "TCS Mock Test",
            "description": "Practice test for TCS preparation",
            "company_id": "tcs",
            "questions": [self.created_question_id],
            "duration_minutes": 30
        }
        
        response = self.make_request('POST', 'tests', test_data, token=self.faculty_token)
        if response and response.status_code == 200:
            data = response.json()
            if 'id' in data:
                self.created_test_id = data['id']
                self.log_result("Create Test", True)
                return True
        
        self.log_result("Create Test", False, f"Status: {response.status_code if response else 'No response'}")
        return False

    def test_get_tests(self):
        """Test getting tests list"""
        response = self.make_request('GET', 'tests')
        if response and response.status_code == 200:
            data = response.json()
            if isinstance(data, list):
                self.log_result("Get Tests", True)
                return True
        
        self.log_result("Get Tests", False, f"Status: {response.status_code if response else 'No response'}")
        return False

    def test_get_test_details(self):
        """Test getting test details"""
        if not self.created_test_id:
            self.log_result("Get Test Details", False, "No test ID")
            return False
            
        response = self.make_request('GET', f'tests/{self.created_test_id}')
        if response and response.status_code == 200:
            data = response.json()
            if 'question_details' in data and isinstance(data['question_details'], list):
                self.log_result("Get Test Details", True)
                return True
        
        self.log_result("Get Test Details", False, f"Status: {response.status_code if response else 'No response'}")
        return False

    def test_submit_test(self):
        """Test submitting a test (student only)"""
        if not self.student_token or not self.created_test_id or not self.created_question_id:
            self.log_result("Submit Test", False, "Missing required data")
            return False
            
        submission_data = {
            "test_id": self.created_test_id,
            "answers": {
                self.created_question_id: "O(log n)"
            }
        }
        
        response = self.make_request('POST', 'tests/submit', submission_data, token=self.student_token)
        if response and response.status_code == 200:
            data = response.json()
            if 'id' in data and 'score' in data:
                self.test_result_id = data['id']
                self.log_result("Submit Test", True)
                return True
        
        self.log_result("Submit Test", False, f"Status: {response.status_code if response else 'No response'}")
        return False

    def test_get_student_results(self):
        """Test getting student results"""
        if not self.student_token:
            self.log_result("Get Student Results", False, "No student token")
            return False
            
        response = self.make_request('GET', 'results/student', token=self.student_token)
        if response and response.status_code == 200:
            data = response.json()
            if isinstance(data, list):
                self.log_result("Get Student Results", True)
                return True
        
        self.log_result("Get Student Results", False, f"Status: {response.status_code if response else 'No response'}")
        return False

    def test_student_analytics(self):
        """Test student analytics"""
        if not self.student_token:
            self.log_result("Student Analytics", False, "No student token")
            return False
            
        response = self.make_request('GET', 'analytics/student', token=self.student_token)
        if response and response.status_code == 200:
            data = response.json()
            if 'total_tests' in data and 'average_score' in data:
                self.log_result("Student Analytics", True)
                return True
        
        self.log_result("Student Analytics", False, f"Status: {response.status_code if response else 'No response'}")
        return False

    def test_faculty_analytics(self):
        """Test faculty analytics"""
        if not self.faculty_token:
            self.log_result("Faculty Analytics", False, "No faculty token")
            return False
            
        response = self.make_request('GET', 'analytics/faculty', token=self.faculty_token)
        if response and response.status_code == 200:
            data = response.json()
            if 'total_questions' in data and 'total_tests' in data:
                self.log_result("Faculty Analytics", True)
                return True
        
        self.log_result("Faculty Analytics", False, f"Status: {response.status_code if response else 'No response'}")
        return False

    def test_resume_score(self):
        """Test resume scoring functionality"""
        if not self.student_token:
            self.log_result("Resume Score", False, "No student token")
            return False
        
        # Create a sample text file to simulate resume
        sample_resume_content = """
        John Doe
        Software Developer
        
        Skills: Python, JavaScript, React, Node.js, MongoDB, SQL, Git, Docker, AWS
        
        Experience:
        - Developed web applications using React and Node.js
        - Worked with databases including MongoDB and SQL
        - Used Git for version control and Docker for containerization
        - Experience with cloud platforms like AWS
        
        Education:
        - Bachelor's in Computer Science
        - Strong foundation in data structures and algorithms
        
        Projects:
        - Built a full-stack web application with React frontend and Node.js backend
        - Implemented RESTful APIs and integrated with MongoDB database
        - Used agile methodology for project management
        """
        
        # Create temporary file
        with tempfile.NamedTemporaryFile(mode='w', suffix='.txt', delete=False) as f:
            f.write(sample_resume_content)
            temp_file_path = f.name
        
        try:
            # Prepare file for upload
            with open(temp_file_path, 'rb') as f:
                files = {'file': ('resume.txt', f, 'text/plain')}
                data = {'role': 'Software Developer'}
                
                response = self.make_request('POST', 'resume/score', data=data, files=files, token=self.student_token)
                
                if response and response.status_code == 200:
                    result = response.json()
                    if 'ats_score' in result and 'matched_keywords' in result:
                        self.log_result("Resume Score", True)
                        return True
        
        except Exception as e:
            self.log_result("Resume Score", False, f"Exception: {str(e)}")
            return False
        finally:
            # Clean up temp file
            if os.path.exists(temp_file_path):
                os.unlink(temp_file_path)
        
        self.log_result("Resume Score", False, f"Status: {response.status_code if response else 'No response'}")
        return False

    def test_resume_history(self):
        """Test getting resume history"""
        if not self.student_token:
            self.log_result("Resume History", False, "No student token")
            return False
            
        response = self.make_request('GET', 'resume/history', token=self.student_token)
        if response and response.status_code == 200:
            data = response.json()
            if isinstance(data, list):
                self.log_result("Resume History", True)
                return True
        
        self.log_result("Resume History", False, f"Status: {response.status_code if response else 'No response'}")
        return False

    def test_resume_templates(self):
        """Test getting resume templates"""
        response = self.make_request('GET', 'resume/templates')
        if response and response.status_code == 200:
            data = response.json()
            if isinstance(data, list) and len(data) > 0:
                self.log_result("Resume Templates", True)
                return True
        
        self.log_result("Resume Templates", False, f"Status: {response.status_code if response else 'No response'}")
        return False

    def run_all_tests(self):
        """Run all backend tests"""
        print("🚀 Starting HireReady Backend API Tests")
        print("=" * 50)
        
        # Authentication Tests
        print("\n📝 Authentication Tests")
        self.test_student_registration()
        self.test_faculty_registration()
        self.test_student_login()
        
        # Company Tests
        print("\n🏢 Company Tests")
        self.test_get_companies()
        self.test_get_company_details()
        
        # Question & Test Management (Faculty)
        print("\n📚 Question & Test Management Tests")
        self.test_create_question()
        self.test_get_questions()
        self.test_create_test()
        self.test_get_tests()
        self.test_get_test_details()
        
        # Test Taking (Student)
        print("\n🎯 Test Taking Tests")
        self.test_submit_test()
        self.test_get_student_results()
        
        # Analytics Tests
        print("\n📊 Analytics Tests")
        self.test_student_analytics()
        self.test_faculty_analytics()
        
        # Resume Scanner Tests
        print("\n📄 Resume Scanner Tests")
        self.test_resume_score()
        self.test_resume_history()
        self.test_resume_templates()
        
        # Final Results
        print("\n" + "=" * 50)
        print(f"📊 Test Results: {self.tests_passed}/{self.tests_run} passed")
        
        if self.failed_tests:
            print("\n❌ Failed Tests:")
            for test in self.failed_tests:
                print(f"  - {test['test']}: {test['details']}")
        
        success_rate = (self.tests_passed / self.tests_run) * 100 if self.tests_run > 0 else 0
        print(f"\n✨ Success Rate: {success_rate:.1f}%")
        
        return success_rate >= 80  # Consider 80%+ as successful

def main():
    tester = HireReadyAPITester()
    success = tester.run_all_tests()
    return 0 if success else 1

if __name__ == "__main__":
    sys.exit(main())