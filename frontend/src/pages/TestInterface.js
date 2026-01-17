import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Clock, AlertCircle, CheckCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Label } from '@/components/ui/label';
import { toast } from 'sonner';
import api from '@/utils/api';

const TestInterface = ({ user }) => {
  const { testId } = useParams();
  const navigate = useNavigate();
  const [test, setTest] = useState(null);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [answers, setAnswers] = useState({});
  const [timeRemaining, setTimeRemaining] = useState(0);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    fetchTest();
  }, [testId]);

  useEffect(() => {
    if (timeRemaining > 0) {
      const timer = setInterval(() => {
        setTimeRemaining((prev) => {
          if (prev <= 1) {
            handleSubmit();
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
      return () => clearInterval(timer);
    }
  }, [timeRemaining]);

  const fetchTest = async () => {
    try {
      const response = await api.get(`/tests/${testId}`);
      setTest(response.data);
      setTimeRemaining(response.data.duration_minutes * 60);
    } catch (error) {
      toast.error('Failed to load test');
      navigate('/companies');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async () => {
    if (submitting) return;
    setSubmitting(true);

    try {
      const response = await api.post('/tests/submit', {
        test_id: testId,
        answers
      });
      toast.success('Test submitted successfully!');
      navigate(`/results/${response.data.id}`);
    } catch (error) {
      toast.error('Failed to submit test');
      setSubmitting(false);
    }
  };

  if (loading) {
    return <div className="min-h-screen flex items-center justify-center" data-testid="loading-state">Loading test...</div>;
  }

  if (!test || !test.question_details) {
    return <div className="min-h-screen flex items-center justify-center" data-testid="not-found">Test not found</div>;
  }

  const currentQuestion = test.question_details[currentQuestionIndex];
  const progress = ((currentQuestionIndex + 1) / test.question_details.length) * 100;

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <div className="min-h-screen bg-slate-50" data-testid="test-interface">
      {/* Header */}
      <div className="bg-white border-b border-slate-200 sticky top-0 z-50">
        <div className="max-w-5xl mx-auto px-6 py-4 flex justify-between items-center">
          <div>
            <h1 className="text-xl font-bold font-manrope text-slate-900" data-testid="test-title">{test.title}</h1>
            <p className="text-sm text-slate-600">Question {currentQuestionIndex + 1} of {test.question_details.length}</p>
          </div>
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2 text-slate-700" data-testid="timer">
              <Clock className={`w-5 h-5 ${timeRemaining < 60 ? 'text-red-500' : 'text-indigo-600'}`} />
              <span className={`text-lg font-bold font-jetbrains ${timeRemaining < 60 ? 'text-red-500' : 'text-slate-900'}`}>
                {formatTime(timeRemaining)}
              </span>
            </div>
          </div>
        </div>
        <div className="h-1 bg-slate-100">
          <div className="h-full bg-indigo-600 transition-all" style={{ width: `${progress}%` }} data-testid="progress-bar"></div>
        </div>
      </div>

      <div className="max-w-5xl mx-auto px-6 py-12">
        {/* Question Card */}
        <motion.div
          key={currentQuestionIndex}
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.3 }}
          className="bg-white p-8 rounded-xl border border-slate-200 shadow-sm mb-8"
          data-testid="question-card"
        >
          <div className="flex items-start gap-4 mb-6">
            <div className="w-10 h-10 bg-indigo-100 rounded-lg flex items-center justify-center flex-shrink-0">
              <span className="text-lg font-bold text-indigo-600">{currentQuestionIndex + 1}</span>
            </div>
            <div className="flex-1">
              <div className="flex items-center gap-2 mb-3">
                <span className="text-xs font-medium text-slate-500 bg-slate-100 px-2 py-1 rounded" data-testid="question-subject">{currentQuestion.subject}</span>
                <span className={`text-xs font-medium px-2 py-1 rounded ${
                  currentQuestion.difficulty === 'easy' ? 'bg-green-100 text-green-700' :
                  currentQuestion.difficulty === 'medium' ? 'bg-orange-100 text-orange-700' :
                  'bg-red-100 text-red-700'
                }`} data-testid="question-difficulty">
                  {currentQuestion.difficulty}
                </span>
              </div>
              <p className="text-lg text-slate-900 leading-relaxed" data-testid="question-text">{currentQuestion.question_text}</p>
            </div>
          </div>

          {/* Options */}
          {currentQuestion.question_type === 'mcq' && currentQuestion.options && (
            <RadioGroup
              value={answers[currentQuestion.id] || ''}
              onValueChange={(value) => setAnswers({ ...answers, [currentQuestion.id]: value })}
              className="space-y-3"
            >
              {currentQuestion.options.map((option, index) => (
                <div key={index} className="flex items-center space-x-3 p-4 bg-slate-50 rounded-lg hover:bg-indigo-50 transition-colors" data-testid={`option-${index}`}>
                  <RadioGroupItem value={option} id={`option-${index}`} />
                  <Label htmlFor={`option-${index}`} className="flex-1 cursor-pointer text-slate-900">
                    {option}
                  </Label>
                </div>
              ))}
            </RadioGroup>
          )}

          {currentQuestion.question_type === 'coding' && (
            <div className="mt-4">
              <textarea
                className="w-full h-48 p-4 bg-slate-900 text-green-400 font-jetbrains text-sm rounded-lg border border-slate-700 focus:border-indigo-500 outline-none"
                placeholder="Write your code here..."
                value={answers[currentQuestion.id] || ''}
                onChange={(e) => setAnswers({ ...answers, [currentQuestion.id]: e.target.value })}
                data-testid="code-textarea"
              />
            </div>
          )}
        </motion.div>

        {/* Navigation */}
        <div className="flex justify-between items-center">
          <Button
            onClick={() => setCurrentQuestionIndex((prev) => Math.max(0, prev - 1))}
            disabled={currentQuestionIndex === 0}
            variant="outline"
            className="px-6 py-2 rounded-lg"
            data-testid="previous-button"
          >
            Previous
          </Button>

          <div className="flex gap-2">
            {test.question_details.map((_, index) => (
              <button
                key={index}
                onClick={() => setCurrentQuestionIndex(index)}
                className={`w-8 h-8 rounded-lg font-semibold text-sm transition-colors ${
                  index === currentQuestionIndex
                    ? 'bg-indigo-600 text-white'
                    : answers[test.question_details[index].id]
                    ? 'bg-green-100 text-green-700'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
                data-testid={`question-nav-${index}`}
              >
                {index + 1}
              </button>
            ))}
          </div>

          {currentQuestionIndex < test.question_details.length - 1 ? (
            <Button
              onClick={() => setCurrentQuestionIndex((prev) => prev + 1)}
              className="bg-indigo-600 text-white px-6 py-2 rounded-lg"
              data-testid="next-button"
            >
              Next
            </Button>
          ) : (
            <Button
              onClick={handleSubmit}
              disabled={submitting}
              className="bg-green-600 text-white px-8 py-2 rounded-lg hover:bg-green-700"
              data-testid="submit-button"
            >
              {submitting ? 'Submitting...' : 'Submit Test'}
            </Button>
          )}
        </div>

        {/* Answered Status */}
        <div className="mt-8 p-4 bg-white rounded-lg border border-slate-200" data-testid="answered-status">
          <div className="flex items-center justify-between text-sm">
            <span className="text-slate-600">Answered: {Object.keys(answers).length}/{test.question_details.length}</span>
            <span className="text-slate-600">Unanswered: {test.question_details.length - Object.keys(answers).length}</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TestInterface;
