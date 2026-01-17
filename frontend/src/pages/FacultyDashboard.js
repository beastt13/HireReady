import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Award, Users, FileQuestion, ClipboardList, LogOut, Plus, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { toast } from 'sonner';
import api from '@/utils/api';

const FacultyDashboard = ({ user, setUser }) => {
  const navigate = useNavigate();
  const [analytics, setAnalytics] = useState(null);
  const [questions, setQuestions] = useState([]);
  const [tests, setTests] = useState([]);
  const [companies, setCompanies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showQuestionDialog, setShowQuestionDialog] = useState(false);
  const [showTestDialog, setShowTestDialog] = useState(false);

  const [questionForm, setQuestionForm] = useState({
    question_text: '',
    question_type: 'mcq',
    options: ['', '', '', ''],
    correct_answer: '',
    difficulty: 'medium',
    subject: '',
    company_tags: [],
    explanation: ''
  });

  const [testForm, setTestForm] = useState({
    title: '',
    description: '',
    company_id: '',
    questions: [],
    duration_minutes: 60
  });

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      const [analyticsRes, questionsRes, testsRes, companiesRes] = await Promise.all([
        api.get('/analytics/faculty'),
        api.get('/questions'),
        api.get('/tests'),
        api.get('/companies')
      ]);
      setAnalytics(analyticsRes.data);
      setQuestions(questionsRes.data);
      setTests(testsRes.data);
      setCompanies(companiesRes.data);
    } catch (error) {
      toast.error('Failed to load dashboard data');
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setUser(null);
    navigate('/');
    toast.success('Logged out successfully');
  };

  const handleCreateQuestion = async (e) => {
    e.preventDefault();
    try {
      await api.post('/questions', questionForm);
      toast.success('Question created successfully!');
      setShowQuestionDialog(false);
      fetchDashboardData();
      setQuestionForm({
        question_text: '',
        question_type: 'mcq',
        options: ['', '', '', ''],
        correct_answer: '',
        difficulty: 'medium',
        subject: '',
        company_tags: [],
        explanation: ''
      });
    } catch (error) {
      toast.error('Failed to create question');
    }
  };

  const handleDeleteQuestion = async (questionId) => {
    if (!confirm('Are you sure you want to delete this question?')) return;
    try {
      await api.delete(`/questions/${questionId}`);
      toast.success('Question deleted successfully');
      fetchDashboardData();
    } catch (error) {
      toast.error('Failed to delete question');
    }
  };

  const handleCreateTest = async (e) => {
    e.preventDefault();
    if (testForm.questions.length === 0) {
      toast.error('Please select at least one question');
      return;
    }
    try {
      await api.post('/tests', testForm);
      toast.success('Test created successfully!');
      setShowTestDialog(false);
      fetchDashboardData();
      setTestForm({
        title: '',
        description: '',
        company_id: '',
        questions: [],
        duration_minutes: 60
      });
    } catch (error) {
      toast.error('Failed to create test');
    }
  };

  if (loading) {
    return <div className="min-h-screen flex items-center justify-center" data-testid="loading-state">Loading dashboard...</div>;
  }

  return (
    <div className="min-h-screen bg-slate-50" data-testid="faculty-dashboard">
      {/* Header */}
      <nav className="bg-white/80 backdrop-blur-xl border-b border-slate-200/50 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-6 py-4 flex justify-between items-center">
          <div className="flex items-center gap-2">
            <div className="w-10 h-10 bg-indigo-600 rounded-lg flex items-center justify-center">
              <Award className="w-6 h-6 text-white" />
            </div>
            <span className="text-2xl font-bold font-manrope tracking-tight text-slate-900">HireReady</span>
          </div>
          <div className="flex items-center gap-4">
            <span className="text-sm text-slate-600" data-testid="user-name">Faculty: {user.full_name}</span>
            <Button
              onClick={handleLogout}
              variant="ghost"
              className="text-slate-600 hover:text-red-600 hover:bg-red-50"
              data-testid="logout-button"
            >
              <LogOut className="w-5 h-5" />
            </Button>
          </div>
        </div>
      </nav>

      <div className="max-w-7xl mx-auto px-6 py-12">
        <div className="flex justify-between items-center mb-12">
          <h1 className="text-4xl font-bold font-manrope text-slate-900">Faculty Dashboard</h1>
          <div className="flex gap-4">
            <Dialog open={showQuestionDialog} onOpenChange={setShowQuestionDialog}>
              <DialogTrigger asChild>
                <Button className="bg-indigo-600 text-white px-6 py-3 rounded-full font-semibold hover:bg-indigo-700 flex items-center gap-2" data-testid="add-question-button">
                  <Plus className="w-5 h-5" />
                  Add Question
                </Button>
              </DialogTrigger>
              <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto bg-white" data-testid="question-dialog">
                <DialogHeader>
                  <DialogTitle className="text-2xl font-bold">Create New Question</DialogTitle>
                </DialogHeader>
                <form onSubmit={handleCreateQuestion} className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-2">Question Text</label>
                    <Textarea
                      value={questionForm.question_text}
                      onChange={(e) => setQuestionForm({ ...questionForm, question_text: e.target.value })}
                      required
                      className="min-h-24"
                      data-testid="question-text-input"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-slate-700 mb-2">Type</label>
                      <Select value={questionForm.question_type} onValueChange={(value) => setQuestionForm({ ...questionForm, question_type: value })}>
                        <SelectTrigger data-testid="question-type-select">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent className="bg-white">
                          <SelectItem value="mcq">Multiple Choice</SelectItem>
                          <SelectItem value="coding">Coding</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-slate-700 mb-2">Difficulty</label>
                      <Select value={questionForm.difficulty} onValueChange={(value) => setQuestionForm({ ...questionForm, difficulty: value })}>
                        <SelectTrigger data-testid="difficulty-select">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent className="bg-white">
                          <SelectItem value="easy">Easy</SelectItem>
                          <SelectItem value="medium">Medium</SelectItem>
                          <SelectItem value="hard">Hard</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-2">Subject</label>
                    <Input
                      value={questionForm.subject}
                      onChange={(e) => setQuestionForm({ ...questionForm, subject: e.target.value })}
                      placeholder="e.g., Data Structures, Algorithms"
                      required
                      data-testid="subject-input"
                    />
                  </div>

                  {questionForm.question_type === 'mcq' && (
                    <div>
                      <label className="block text-sm font-medium text-slate-700 mb-2">Options</label>
                      {questionForm.options.map((option, index) => (
                        <Input
                          key={index}
                          value={option}
                          onChange={(e) => {
                            const newOptions = [...questionForm.options];
                            newOptions[index] = e.target.value;
                            setQuestionForm({ ...questionForm, options: newOptions });
                          }}
                          placeholder={`Option ${index + 1}`}
                          className="mb-2"
                          required
                          data-testid={`option-${index}-input`}
                        />
                      ))}
                    </div>
                  )}

                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-2">Correct Answer</label>
                    <Input
                      value={questionForm.correct_answer}
                      onChange={(e) => setQuestionForm({ ...questionForm, correct_answer: e.target.value })}
                      placeholder="Enter the correct answer"
                      required
                      data-testid="correct-answer-input"
                    />
                  </div>

                  <Button type="submit" className="w-full bg-indigo-600 text-white" data-testid="submit-question-button">
                    Create Question
                  </Button>
                </form>
              </DialogContent>
            </Dialog>

            <Dialog open={showTestDialog} onOpenChange={setShowTestDialog}>
              <DialogTrigger asChild>
                <Button className="bg-orange-500 text-white px-6 py-3 rounded-full font-semibold hover:bg-orange-600 flex items-center gap-2" data-testid="create-test-button">
                  <Plus className="w-5 h-5" />
                  Create Test
                </Button>
              </DialogTrigger>
              <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto bg-white" data-testid="test-dialog">
                <DialogHeader>
                  <DialogTitle className="text-2xl font-bold">Create New Test</DialogTitle>
                </DialogHeader>
                <form onSubmit={handleCreateTest} className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-2">Test Title</label>
                    <Input
                      value={testForm.title}
                      onChange={(e) => setTestForm({ ...testForm, title: e.target.value })}
                      required
                      data-testid="test-title-input"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-2">Description</label>
                    <Textarea
                      value={testForm.description}
                      onChange={(e) => setTestForm({ ...testForm, description: e.target.value })}
                      required
                      data-testid="test-description-input"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-2">Company</label>
                    <Select value={testForm.company_id} onValueChange={(value) => setTestForm({ ...testForm, company_id: value })}>
                      <SelectTrigger data-testid="company-select">
                        <SelectValue placeholder="Select company" />
                      </SelectTrigger>
                      <SelectContent className="bg-white">
                        {companies.map((company) => (
                          <SelectItem key={company.id} value={company.id}>{company.name}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-2">Duration (minutes)</label>
                    <Input
                      type="number"
                      value={testForm.duration_minutes}
                      onChange={(e) => setTestForm({ ...testForm, duration_minutes: parseInt(e.target.value) })}
                      min="15"
                      max="180"
                      required
                      data-testid="duration-input"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-2">Select Questions</label>
                    <div className="max-h-48 overflow-y-auto border border-slate-200 rounded-lg p-4 space-y-2">
                      {questions.map((question) => (
                        <label key={question.id} className="flex items-start gap-3 p-2 hover:bg-slate-50 rounded cursor-pointer">
                          <input
                            type="checkbox"
                            checked={testForm.questions.includes(question.id)}
                            onChange={(e) => {
                              if (e.target.checked) {
                                setTestForm({ ...testForm, questions: [...testForm.questions, question.id] });
                              } else {
                                setTestForm({ ...testForm, questions: testForm.questions.filter(id => id !== question.id) });
                              }
                            }}
                            className="mt-1"
                            data-testid={`question-checkbox-${question.id}`}
                          />
                          <span className="text-sm text-slate-700">{question.question_text.slice(0, 80)}...</span>
                        </label>
                      ))}
                    </div>
                    <p className="text-sm text-slate-600 mt-2">{testForm.questions.length} questions selected</p>
                  </div>

                  <Button type="submit" className="w-full bg-orange-500 text-white" data-testid="submit-test-button">
                    Create Test
                  </Button>
                </form>
              </DialogContent>
            </Dialog>
          </div>
        </div>

        {/* Analytics */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-12">
          <div className="bg-white p-6 rounded-xl border border-slate-100 shadow-sm" data-testid="questions-stat">
            <FileQuestion className="w-8 h-8 text-indigo-600 mb-3" />
            <p className="text-3xl font-bold text-slate-900">{analytics?.total_questions || 0}</p>
            <p className="text-sm text-slate-600 mt-1">Questions Created</p>
          </div>

          <div className="bg-white p-6 rounded-xl border border-slate-100 shadow-sm" data-testid="tests-stat">
            <ClipboardList className="w-8 h-8 text-orange-500 mb-3" />
            <p className="text-3xl font-bold text-slate-900">{analytics?.total_tests || 0}</p>
            <p className="text-sm text-slate-600 mt-1">Tests Created</p>
          </div>

          <div className="bg-white p-6 rounded-xl border border-slate-100 shadow-sm" data-testid="submissions-stat">
            <Users className="w-8 h-8 text-green-500 mb-3" />
            <p className="text-3xl font-bold text-slate-900">{analytics?.total_submissions || 0}</p>
            <p className="text-sm text-slate-600 mt-1">Student Submissions</p>
          </div>

          <div className="bg-white p-6 rounded-xl border border-slate-100 shadow-sm" data-testid="avg-score-stat">
            <Award className="w-8 h-8 text-blue-500 mb-3" />
            <p className="text-3xl font-bold text-slate-900">{analytics?.average_score?.toFixed(1) || 0}%</p>
            <p className="text-sm text-slate-600 mt-1">Average Score</p>
          </div>
        </div>

        {/* Questions List */}
        <div className="bg-white p-8 rounded-xl border border-slate-200 shadow-sm mb-8" data-testid="questions-list">
          <h2 className="text-2xl font-bold font-manrope text-slate-900 mb-6">Your Questions</h2>
          {questions.length > 0 ? (
            <div className="space-y-4">
              {questions.slice(0, 10).map((question, index) => (
                <div key={question.id} className="flex items-start justify-between p-4 bg-slate-50 rounded-lg" data-testid={`question-item-${index}`}>
                  <div className="flex-1">
                    <p className="font-semibold text-slate-900">{question.question_text}</p>
                    <div className="flex items-center gap-2 mt-2">
                      <span className="text-xs bg-slate-200 text-slate-700 px-2 py-1 rounded">{question.subject}</span>
                      <span className={`text-xs px-2 py-1 rounded ${
                        question.difficulty === 'easy' ? 'bg-green-100 text-green-700' :
                        question.difficulty === 'medium' ? 'bg-orange-100 text-orange-700' :
                        'bg-red-100 text-red-700'
                      }`}>{question.difficulty}</span>
                    </div>
                  </div>
                  <Button
                    onClick={() => handleDeleteQuestion(question.id)}
                    variant="ghost"
                    size="sm"
                    className="text-red-600 hover:bg-red-50"
                    data-testid={`delete-question-${index}`}
                  >
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-slate-600 text-center py-8" data-testid="no-questions-message">No questions created yet</p>
          )}
        </div>

        {/* Tests List */}
        <div className="bg-white p-8 rounded-xl border border-slate-200 shadow-sm" data-testid="tests-list">
          <h2 className="text-2xl font-bold font-manrope text-slate-900 mb-6">Your Tests</h2>
          {tests.length > 0 ? (
            <div className="space-y-4">
              {tests.slice(0, 10).map((test, index) => (
                <div key={test.id} className="p-4 bg-slate-50 rounded-lg" data-testid={`test-item-${index}`}>
                  <h3 className="font-semibold text-slate-900">{test.title}</h3>
                  <p className="text-sm text-slate-600 mt-1">{test.description}</p>
                  <div className="flex items-center gap-4 mt-2 text-xs text-slate-500">
                    <span>{test.questions.length} questions</span>
                    <span>{test.duration_minutes} mins</span>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-slate-600 text-center py-8" data-testid="no-tests-message">No tests created yet</p>
          )}
        </div>
      </div>
    </div>
  );
};

export default FacultyDashboard;
