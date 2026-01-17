import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Building2, Target, BookOpen, TrendingUp, Clock } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { toast } from 'sonner';
import api from '@/utils/api';

const CompanyDetails = ({ user }) => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [company, setCompany] = useState(null);
  const [tests, setTests] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchCompanyDetails();
  }, [id]);

  const fetchCompanyDetails = async () => {
    try {
      const [companyRes, testsRes] = await Promise.all([
        api.get(`/companies/${id}`),
        api.get(`/tests?company_id=${id}`)
      ]);
      setCompany(companyRes.data);
      setTests(testsRes.data);
    } catch (error) {
      toast.error('Failed to load company details');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <div className="min-h-screen flex items-center justify-center" data-testid="loading-state">Loading...</div>;
  }

  if (!company) {
    return <div className="min-h-screen flex items-center justify-center" data-testid="not-found">Company not found</div>;
  }

  return (
    <div className="min-h-screen bg-slate-50" data-testid="company-details-page">
      {/* Header */}
      <div className="bg-gradient-to-r from-indigo-600 to-indigo-700 py-20">
        <div className="max-w-7xl mx-auto px-6">
          <Button
            onClick={() => navigate('/companies')}
            variant="ghost"
            className="text-white hover:bg-white/10 mb-6"
            data-testid="back-button"
          >
            ← Back to Companies
          </Button>
          <div className="flex items-center gap-6">
            <div className="w-20 h-20 bg-white rounded-xl flex items-center justify-center">
              <Building2 className="w-12 h-12 text-indigo-600" />
            </div>
            <div>
              <h1 className="text-4xl md:text-5xl font-extrabold font-manrope text-white mb-2">{company.name}</h1>
              <p className="text-xl text-indigo-100">{company.description}</p>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-6 py-12">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-8">
            {/* Hiring Pattern */}
            <div className="bg-white p-8 rounded-xl border border-slate-200 shadow-sm" data-testid="hiring-pattern">
              <h2 className="text-2xl font-bold font-manrope text-slate-900 mb-4">Hiring Pattern</h2>
              <p className="text-slate-700 leading-relaxed">{company.hiring_pattern}</p>
            </div>

            {/* Test Sections */}
            <div className="bg-white p-8 rounded-xl border border-slate-200 shadow-sm" data-testid="test-sections">
              <h2 className="text-2xl font-bold font-manrope text-slate-900 mb-6">Test Sections</h2>
              <div className="space-y-4">
                {company.sections.map((section, index) => (
                  <div key={index} className="flex items-center justify-between" data-testid={`section-${index}`}>
                    <div className="flex-1">
                      <p className="font-semibold text-slate-900">{section.name}</p>
                      <Progress value={section.weightage} className="h-2 mt-2" />
                    </div>
                    <span className="text-lg font-bold text-indigo-600 ml-4">{section.weightage}%</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Available Tests */}
            <div className="bg-white p-8 rounded-xl border border-slate-200 shadow-sm" data-testid="available-tests">
              <h2 className="text-2xl font-bold font-manrope text-slate-900 mb-6">Available Mock Tests</h2>
              {tests.length > 0 ? (
                <div className="space-y-4">
                  {tests.map((test) => (
                    <div key={test.id} className="flex items-center justify-between p-4 bg-slate-50 rounded-lg" data-testid={`test-${test.id}`}>
                      <div className="flex-1">
                        <h3 className="font-semibold text-slate-900">{test.title}</h3>
                        <p className="text-sm text-slate-600 mt-1">{test.description}</p>
                        <div className="flex items-center gap-4 mt-2 text-xs text-slate-500">
                          <span className="flex items-center gap-1">
                            <Clock className="w-4 h-4" />
                            {test.duration_minutes} mins
                          </span>
                          <span>{test.questions.length} questions</span>
                        </div>
                      </div>
                      {user.role === 'student' && (
                        <Button
                          onClick={() => navigate(`/test/${test.id}`)}
                          className="bg-indigo-600 text-white px-6 py-2 rounded-full font-semibold hover:bg-indigo-700 ml-4"
                          data-testid={`start-test-${test.id}`}
                        >
                          Start Test
                        </Button>
                      )}
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-slate-600 text-center py-8" data-testid="no-tests-message">No tests available yet</p>
              )}
            </div>
          </div>

          {/* Sidebar */}
          <div className="space-y-8">
            {/* Key Concepts */}
            <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm" data-testid="key-concepts">
              <h3 className="text-lg font-bold font-manrope text-slate-900 mb-4">Key Concepts</h3>
              <div className="flex flex-wrap gap-2">
                {company.concepts.map((concept, index) => (
                  <span key={index} className="bg-indigo-50 text-indigo-700 px-3 py-1 rounded-full text-sm" data-testid={`concept-${index}`}>
                    {concept}
                  </span>
                ))}
              </div>
            </div>

            {/* Resources */}
            <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm" data-testid="resources">
              <h3 className="text-lg font-bold font-manrope text-slate-900 mb-4">Recommended Resources</h3>
              <ul className="space-y-2">
                {company.resources.map((resource, index) => (
                  <li key={index} className="flex items-center gap-2 text-slate-700" data-testid={`resource-${index}`}>
                    <BookOpen className="w-4 h-4 text-indigo-600" />
                    {resource}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CompanyDetails;
