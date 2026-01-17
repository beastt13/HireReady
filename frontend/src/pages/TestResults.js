import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Trophy, Target, AlertCircle, CheckCircle, XCircle, Home } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { toast } from 'sonner';
import api from '@/utils/api';

const TestResults = ({ user }) => {
  const { resultId } = useParams();
  const navigate = useNavigate();
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchResult();
  }, [resultId]);

  const fetchResult = async () => {
    try {
      const response = await api.get('/results/student');
      const foundResult = response.data.find(r => r.id === resultId);
      if (foundResult) {
        setResult(foundResult);
      } else {
        toast.error('Result not found');
        navigate('/student/dashboard');
      }
    } catch (error) {
      toast.error('Failed to load results');
      navigate('/student/dashboard');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <div className="min-h-screen flex items-center justify-center" data-testid="loading-state">Loading results...</div>;
  }

  if (!result) {
    return <div className="min-h-screen flex items-center justify-center" data-testid="not-found">Result not found</div>;
  }

  const getScoreColor = (score) => {
    if (score >= 80) return 'text-green-600';
    if (score >= 60) return 'text-orange-600';
    return 'text-red-600';
  };

  const getScoreMessage = (score) => {
    if (score >= 80) return 'Excellent Performance!';
    if (score >= 60) return 'Good Job!';
    return 'Keep Practicing!';
  };

  return (
    <div className="min-h-screen bg-slate-50" data-testid="test-results-page">
      {/* Header */}
      <div className="bg-gradient-to-r from-indigo-600 to-indigo-700 py-20">
        <div className="max-w-5xl mx-auto px-6 text-center">
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ duration: 0.5, type: 'spring' }}
            className="w-24 h-24 bg-white rounded-full flex items-center justify-center mx-auto mb-6"
          >
            <Trophy className="w-14 h-14 text-indigo-600" />
          </motion.div>
          <h1 className="text-4xl md:text-5xl font-extrabold font-manrope text-white mb-4" data-testid="score-message">
            {getScoreMessage(result.score)}
          </h1>
          <p className="text-xl text-indigo-100">Your Test Performance Summary</p>
        </div>
      </div>

      <div className="max-w-5xl mx-auto px-6 py-12">
        {/* Score Card */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="bg-white p-8 rounded-xl border border-slate-200 shadow-lg mb-8"
          data-testid="score-card"
        >
          <div className="text-center mb-8">
            <p className="text-6xl font-extrabold font-manrope mb-2" data-testid="score-value">
              <span className={getScoreColor(result.score)}>{result.score.toFixed(1)}%</span>
            </p>
            <p className="text-lg text-slate-600">Overall Score</p>
          </div>

          <div className="grid grid-cols-3 gap-6">
            <div className="text-center p-4 bg-slate-50 rounded-lg" data-testid="total-questions-stat">
              <Target className="w-8 h-8 text-indigo-600 mx-auto mb-2" />
              <p className="text-2xl font-bold text-slate-900">{result.total_questions}</p>
              <p className="text-sm text-slate-600">Total Questions</p>
            </div>
            <div className="text-center p-4 bg-green-50 rounded-lg" data-testid="correct-answers-stat">
              <CheckCircle className="w-8 h-8 text-green-600 mx-auto mb-2" />
              <p className="text-2xl font-bold text-slate-900">{result.correct_answers}</p>
              <p className="text-sm text-slate-600">Correct</p>
            </div>
            <div className="text-center p-4 bg-red-50 rounded-lg" data-testid="incorrect-answers-stat">
              <XCircle className="w-8 h-8 text-red-600 mx-auto mb-2" />
              <p className="text-2xl font-bold text-slate-900">{result.total_questions - result.correct_answers}</p>
              <p className="text-sm text-slate-600">Incorrect</p>
            </div>
          </div>
        </motion.div>

        {/* Weak Topics */}
        {result.weak_topics && result.weak_topics.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.2 }}
            className="bg-white p-8 rounded-xl border border-slate-200 shadow-sm mb-8"
            data-testid="weak-topics-section"
          >
            <div className="flex items-center gap-3 mb-6">
              <AlertCircle className="w-6 h-6 text-orange-600" />
              <h2 className="text-2xl font-bold font-manrope text-slate-900">Areas to Improve</h2>
            </div>
            <div className="flex flex-wrap gap-3">
              {result.weak_topics.map((topic, index) => (
                <div key={index} className="bg-orange-50 text-orange-700 px-4 py-2 rounded-full text-sm font-medium" data-testid={`weak-topic-${index}`}>
                  {topic}
                </div>
              ))}
            </div>
            <p className="text-slate-600 mt-4">Focus on these topics to improve your performance in future tests</p>
          </motion.div>
        )}

        {/* Recommendations */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.3 }}
          className="bg-gradient-to-br from-indigo-50 to-indigo-100 p-8 rounded-xl border border-indigo-200 mb-8"
          data-testid="recommendations-section"
        >
          <h2 className="text-2xl font-bold font-manrope text-slate-900 mb-4">Next Steps</h2>
          <ul className="space-y-3">
            {result.score < 60 && (
              <li className="flex items-start gap-3 text-slate-700">
                <CheckCircle className="w-5 h-5 text-indigo-600 mt-0.5 flex-shrink-0" />
                <span>Review the weak topics and practice more questions</span>
              </li>
            )}
            <li className="flex items-start gap-3 text-slate-700">
              <CheckCircle className="w-5 h-5 text-indigo-600 mt-0.5 flex-shrink-0" />
              <span>Attempt more mock tests to build confidence</span>
            </li>
            <li className="flex items-start gap-3 text-slate-700">
              <CheckCircle className="w-5 h-5 text-indigo-600 mt-0.5 flex-shrink-0" />
              <span>Check your resume ATS score to optimize your profile</span>
            </li>
            <li className="flex items-start gap-3 text-slate-700">
              <CheckCircle className="w-5 h-5 text-indigo-600 mt-0.5 flex-shrink-0" />
              <span>Explore company-specific preparation guides</span>
            </li>
          </ul>
        </motion.div>

        {/* Actions */}
        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <Button
            onClick={() => navigate('/companies')}
            className="bg-indigo-600 text-white px-8 py-3 rounded-full font-semibold hover:bg-indigo-700 transition-transform active:scale-95 shadow-lg shadow-indigo-600/20"
            data-testid="take-another-test-button"
          >
            Take Another Test
          </Button>
          <Button
            onClick={() => navigate('/student/dashboard')}
            variant="outline"
            className="border-2 border-slate-200 px-8 py-3 rounded-full font-medium hover:bg-slate-50 flex items-center gap-2"
            data-testid="dashboard-button"
          >
            <Home className="w-5 h-5" />
            Back to Dashboard
          </Button>
        </div>
      </div>
    </div>
  );
};

export default TestResults;
