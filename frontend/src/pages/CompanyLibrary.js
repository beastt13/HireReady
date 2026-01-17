import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Building2, ArrowRight, Search, TrendingUp } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { toast } from 'sonner';
import api from '@/utils/api';

const CompanyLibrary = ({ user }) => {
  const navigate = useNavigate();
  const [companies, setCompanies] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchCompanies();
  }, []);

  const fetchCompanies = async () => {
    try {
      const response = await api.get('/companies');
      setCompanies(response.data);
    } catch (error) {
      toast.error('Failed to load companies');
    } finally {
      setLoading(false);
    }
  };

  const filteredCompanies = companies.filter(company =>
    company.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  if (loading) {
    return <div className="min-h-screen flex items-center justify-center" data-testid="loading-state">Loading companies...</div>;
  }

  return (
    <div className="min-h-screen bg-slate-50" data-testid="company-library-page">
      {/* Header */}
      <div className="bg-gradient-to-r from-indigo-600 to-indigo-700 py-20">
        <div className="max-w-7xl mx-auto px-6">
          <Button
            onClick={() => navigate(user.role === 'student' ? '/student/dashboard' : '/faculty/dashboard')}
            variant="ghost"
            className="text-white hover:bg-white/10 mb-6"
            data-testid="back-button"
          >
            ← Back to Dashboard
          </Button>
          <h1 className="text-4xl md:text-5xl font-extrabold font-manrope text-white mb-4">Company Library</h1>
          <p className="text-xl text-indigo-100">Explore hiring patterns and prepare strategically</p>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-6 py-12">
        {/* Search */}
        <div className="mb-12">
          <div className="relative max-w-md">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
            <Input
              type="text"
              placeholder="Search companies..."
              className="pl-10 bg-white border border-slate-200 rounded-lg"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              data-testid="search-input"
            />
          </div>
        </div>

        {/* Companies Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredCompanies.map((company, index) => (
            <motion.div
              key={company.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3, delay: index * 0.1 }}
              whileHover={{ y: -4 }}
              className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm hover:shadow-lg transition-all cursor-pointer"
              onClick={() => navigate(`/companies/${company.id}`)}
              data-testid={`company-card-${company.id}`}
            >
              <div className="flex items-center gap-4 mb-4">
                <div className="w-16 h-16 bg-gradient-to-br from-indigo-100 to-indigo-200 rounded-lg flex items-center justify-center">
                  <Building2 className="w-8 h-8 text-indigo-600" />
                </div>
                <div>
                  <h3 className="text-xl font-bold font-manrope text-slate-900">{company.name}</h3>
                  <p className="text-sm text-slate-600">{company.sections.length} Sections</p>
                </div>
              </div>
              <p className="text-sm text-slate-600 mb-4 line-clamp-2">{company.description}</p>
              <div className="flex items-center justify-between">
                <span className="text-xs text-slate-500">{company.concepts.length} Key Topics</span>
                <ArrowRight className="w-5 h-5 text-indigo-600" />
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default CompanyLibrary;
