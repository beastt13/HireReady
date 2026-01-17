import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Target, BookOpen, FileText, TrendingUp, Users, Award, ArrowRight, CheckCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';

const Landing = ({ user }) => {
  const navigate = useNavigate();

  const features = [
    {
      icon: <Target className="w-10 h-10" />,
      title: "Company-Wise Preparation",
      description: "Access detailed hiring patterns and focus areas for top companies"
    },
    {
      icon: <BookOpen className="w-10 h-10" />,
      title: "Mock Test Engine",
      description: "Practice with timed tests that simulate real hiring assessments"
    },
    {
      icon: <FileText className="w-10 h-10" />,
      title: "ATS Resume Scanner",
      description: "Get your resume scored instantly with actionable improvements"
    },
    {
      icon: <TrendingUp className="w-10 h-10" />,
      title: "Performance Analytics",
      description: "Track your progress and identify weak areas with detailed insights"
    }
  ];

  const stats = [
    { value: "5+", label: "Top Companies" },
    { value: "500+", label: "Practice Questions" },
    { value: "95%", label: "ATS Accuracy" },
    { value: "24/7", label: "Access" }
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-white to-orange-50 noise-texture">
      {/* Navigation */}
      <nav className="bg-white/80 backdrop-blur-xl border-b border-slate-200/50 sticky top-0 z-50" data-testid="landing-nav">
        <div className="max-w-7xl mx-auto px-6 py-4 flex justify-between items-center">
          <div className="flex items-center gap-2">
            <div className="w-10 h-10 bg-indigo-600 rounded-lg flex items-center justify-center">
              <Award className="w-6 h-6 text-white" />
            </div>
            <span className="text-2xl font-bold font-manrope tracking-tight text-slate-900">HireReady</span>
          </div>
          <div className="flex items-center gap-4">
            {user ? (
              <Button 
                onClick={() => navigate(user.role === 'student' ? '/student/dashboard' : '/faculty/dashboard')}
                className="bg-indigo-600 text-white px-8 py-3 rounded-full font-semibold hover:bg-indigo-700 transition-transform active:scale-95 shadow-lg shadow-indigo-600/20"
                data-testid="dashboard-btn"
              >
                Dashboard
              </Button>
            ) : (
              <>
                <Link to="/login">
                  <Button variant="ghost" className="text-slate-600 hover:text-indigo-600 hover:bg-indigo-50" data-testid="login-link">
                    Login
                  </Button>
                </Link>
                <Link to="/register">
                  <Button className="bg-indigo-600 text-white px-8 py-3 rounded-full font-semibold hover:bg-indigo-700 transition-transform active:scale-95 shadow-lg shadow-indigo-600/20" data-testid="register-link">
                    Get Started
                  </Button>
                </Link>
              </>
            )}
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="max-w-7xl mx-auto px-6 py-20 md:py-32" data-testid="hero-section">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-12 items-center">
          <motion.div 
            className="md:col-span-7"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
          >
            <h1 className="text-4xl md:text-6xl font-extrabold font-manrope tracking-tight text-slate-900 mb-6">
              Ace Your Campus
              <span className="block text-indigo-600">Placements</span>
            </h1>
            <p className="text-lg md:text-xl text-slate-600 mb-8 leading-relaxed">
              Master company-specific tests, optimize your resume with ATS scoring, and track your progress—all in one platform designed for engineering students.
            </p>
            <div className="flex flex-col sm:flex-row gap-4">
              <Link to="/register">
                <Button className="bg-indigo-600 text-white px-10 py-4 rounded-full text-lg font-semibold hover:bg-indigo-700 transition-transform active:scale-95 shadow-lg shadow-indigo-600/20 flex items-center gap-2" data-testid="hero-cta">
                  Start Preparing <ArrowRight className="w-5 h-5" />
                </Button>
              </Link>
              <Link to="/companies">
                <Button variant="outline" className="border-2 border-slate-200 px-10 py-4 rounded-full text-lg font-medium hover:bg-slate-50" data-testid="explore-companies">
                  Explore Companies
                </Button>
              </Link>
            </div>
          </motion.div>
          <motion.div 
            className="md:col-span-5"
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.5, delay: 0.2 }}
          >
            <div className="relative">
              <img 
                src="https://images.unsplash.com/photo-1675664533677-2f3479b85c20?crop=entropy&cs=srgb&fm=jpg&q=85&w=800" 
                alt="Student focused on preparation" 
                className="rounded-2xl shadow-2xl"
              />
              <div className="absolute -bottom-6 -left-6 bg-white p-6 rounded-xl shadow-lg border border-slate-100">
                <div className="flex items-center gap-3">
                  <CheckCircle className="w-8 h-8 text-green-500" />
                  <div>
                    <p className="font-bold text-2xl text-slate-900">95%</p>
                    <p className="text-sm text-slate-600">Success Rate</p>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="bg-white py-16" data-testid="stats-section">
        <div className="max-w-7xl mx-auto px-6">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            {stats.map((stat, index) => (
              <motion.div
                key={index}
                className="text-center"
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: index * 0.1 }}
                viewport={{ once: true }}
              >
                <p className="text-4xl md:text-5xl font-extrabold text-indigo-600 mb-2">{stat.value}</p>
                <p className="text-slate-600 font-medium">{stat.label}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="max-w-7xl mx-auto px-6 py-20 md:py-32" data-testid="features-section">
        <div className="text-center mb-16">
          <h2 className="text-3xl md:text-4xl font-bold font-manrope tracking-tight text-slate-900 mb-4">
            Everything You Need to Succeed
          </h2>
          <p className="text-lg text-slate-600">Comprehensive tools designed for final-year engineering students</p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {features.map((feature, index) => (
            <motion.div
              key={index}
              className="group relative overflow-hidden bg-white p-8 rounded-2xl border border-slate-200 hover:border-indigo-200 transition-all hover:shadow-lg"
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: index * 0.1 }}
              viewport={{ once: true }}
              data-testid={`feature-card-${index}`}
            >
              <div className="text-indigo-600 mb-4">{feature.icon}</div>
              <h3 className="text-2xl font-bold font-manrope text-slate-900 mb-3">{feature.title}</h3>
              <p className="text-slate-600 leading-relaxed">{feature.description}</p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* CTA Section */}
      <section className="bg-gradient-to-r from-indigo-600 to-indigo-700 py-20" data-testid="cta-section">
        <div className="max-w-4xl mx-auto px-6 text-center">
          <h2 className="text-3xl md:text-5xl font-extrabold font-manrope text-white mb-6">
            Ready to Land Your Dream Job?
          </h2>
          <p className="text-xl text-indigo-100 mb-8">
            Join thousands of students preparing smarter, not harder
          </p>
          <Link to="/register">
            <Button className="bg-orange-500 text-white px-12 py-4 rounded-full text-lg font-semibold hover:bg-orange-600 transition-transform active:scale-95 shadow-lg" data-testid="final-cta">
              Start Free Today
            </Button>
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-slate-900 py-12" data-testid="footer">
        <div className="max-w-7xl mx-auto px-6 text-center">
          <div className="flex items-center justify-center gap-2 mb-4">
            <Award className="w-6 h-6 text-indigo-400" />
            <span className="text-xl font-bold font-manrope text-white">HireReady</span>
          </div>
          <p className="text-slate-400">© 2025 HireReady. Empowering students for campus success.</p>
        </div>
      </footer>
    </div>
  );
};

export default Landing;
