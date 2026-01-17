import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Award, Target, TrendingUp, FileText, LogOut, BookOpen, Trophy, AlertCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { toast } from 'sonner';
import api from '@/utils/api';

const StudentDashboard = ({ user, setUser }) => {
  const navigate = useNavigate();
  const [analytics, setAnalytics] = useState(null);
  const [recentResults, setRecentResults] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      const [analyticsRes, resultsRes] = await Promise.all([
        api.get('/analytics/student'),
        api.get('/results/student')
      ]);
      setAnalytics(analyticsRes.data);
      setRecentResults(resultsRes.data.slice(0, 5));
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

  if (loading) {
    return <div className="min-h-screen flex items-center justify-center" data-testid="loading-state">Loading dashboard...</div>;
  }

  return (
    <div className="min-h-screen bg-slate-50" data-testid="student-dashboard">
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
            <span className="text-sm text-slate-600" data-testid="user-name">Welcome, {user.full_name}</span>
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
        <h1 className="text-4xl font-bold font-manrope text-slate-900 mb-12">Dashboard</h1>

        {/* Quick Actions */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-12">
          <motion.div
            whileHover={{ y: -4 }}
            className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm hover:shadow-md transition-all cursor-pointer"
            onClick={() => navigate('/companies')}
            data-testid="companies-card"
          >
            <BookOpen className="w-10 h-10 text-indigo-600 mb-4" />
            <h3 className="text-lg font-bold font-manrope text-slate-900">Company Library</h3>
            <p className="text-sm text-slate-600 mt-2">Explore hiring patterns</p>
          </motion.div>

          <motion.div
            whileHover={{ y: -4 }}
            className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm hover:shadow-md transition-all cursor-pointer"
            onClick={() => navigate('/companies')}
            data-testid="tests-card"
          >
            <Target className="w-10 h-10 text-orange-500 mb-4" />
            <h3 className="text-lg font-bold font-manrope text-slate-900">Mock Tests</h3>
            <p className="text-sm text-slate-600 mt-2">Practice company tests</p>
          </motion.div>

          <motion.div
            whileHover={{ y: -4 }}
            className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm hover:shadow-md transition-all cursor-pointer"
            onClick={() => navigate('/resume')}
            data-testid="resume-card"
          >
            <FileText className="w-10 h-10 text-green-500 mb-4" />
            <h3 className="text-lg font-bold font-manrope text-slate-900">ATS Scanner</h3>
            <p className="text-sm text-slate-600 mt-2">Check resume score</p>
          </motion.div>

          <motion.div
            whileHover={{ y: -4 }}
            className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm hover:shadow-md transition-all"
            data-testid="progress-card"
          >
            <TrendingUp className="w-10 h-10 text-blue-500 mb-4" />
            <h3 className="text-lg font-bold font-manrope text-slate-900">My Progress</h3>
            <p className="text-sm text-slate-600 mt-2">Track performance</p>
          </motion.div>
        </div>

        {/* Analytics Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
          <div className="bg-white p-6 rounded-xl border border-slate-100 shadow-sm" data-testid="total-tests-stat">
            <Trophy className="w-8 h-8 text-indigo-600 mb-3" />
            <p className="text-3xl font-bold text-slate-900">{analytics?.total_tests || 0}</p>
            <p className="text-sm text-slate-600 mt-1">Tests Attempted</p>
          </div>

          <div className="bg-white p-6 rounded-xl border border-slate-100 shadow-sm" data-testid="avg-score-stat">
            <TrendingUp className="w-8 h-8 text-green-500 mb-3" />
            <p className="text-3xl font-bold text-slate-900">{analytics?.average_score?.toFixed(1) || 0}%</p>
            <p className="text-sm text-slate-600 mt-1">Average Score</p>
          </div>

          <div className="bg-white p-6 rounded-xl border border-slate-100 shadow-sm" data-testid="weak-topics-stat">
            <AlertCircle className="w-8 h-8 text-orange-500 mb-3" />
            <p className="text-3xl font-bold text-slate-900">{analytics?.weak_topics?.length || 0}</p>
            <p className="text-sm text-slate-600 mt-1">Areas to Improve</p>
          </div>
        </div>

        {/* Weak Topics */}
        {analytics?.weak_topics && analytics.weak_topics.length > 0 && (
          <div className="bg-white p-8 rounded-xl border border-slate-200 shadow-sm mb-12" data-testid="weak-topics-section">
            <h2 className="text-2xl font-bold font-manrope text-slate-900 mb-6">Areas to Focus</h2>
            <div className="flex flex-wrap gap-3">
              {analytics.weak_topics.map((topic, index) => (
                <div key={index} className="bg-orange-50 text-orange-700 px-4 py-2 rounded-full text-sm font-medium" data-testid={`weak-topic-${index}`}>
                  {topic}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Recent Results */}
        <div className="bg-white p-8 rounded-xl border border-slate-200 shadow-sm" data-testid="recent-results-section">
          <h2 className="text-2xl font-bold font-manrope text-slate-900 mb-6">Recent Test Results</h2>
          {recentResults.length > 0 ? (
            <div className="space-y-4">
              {recentResults.map((result, index) => (
                <div key={result.id} className="flex items-center justify-between p-4 bg-slate-50 rounded-lg" data-testid={`result-item-${index}`}>
                  <div className="flex-1">
                    <p className="font-semibold text-slate-900">Test #{result.test_id.slice(0, 8)}</p>
                    <p className="text-sm text-slate-600">
                      {result.correct_answers}/{result.total_questions} correct
                    </p>
                  </div>
                  <div className="flex items-center gap-4">
                    <div className="w-32">
                      <Progress value={result.score} className="h-2" />
                    </div>
                    <span className="text-lg font-bold text-indigo-600 w-16 text-right">{result.score.toFixed(0)}%</span>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-slate-600 text-center py-8" data-testid="no-results-message">
              No tests attempted yet. Start with a mock test!
            </p>
          )}
        </div>
      </div>
    </div>
  );
};

export default StudentDashboard;
