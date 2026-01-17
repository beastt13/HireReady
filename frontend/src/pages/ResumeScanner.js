import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Upload, FileText, CheckCircle, AlertCircle, TrendingUp, Download } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { toast } from 'sonner';
import api from '@/utils/api';

const ResumeScanner = ({ user }) => {
  const navigate = useNavigate();
  const [file, setFile] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [result, setResult] = useState(null);
  const [history, setHistory] = useState([]);
  const [templates, setTemplates] = useState([]);

  useEffect(() => {
    fetchHistory();
    fetchTemplates();
  }, []);

  const fetchHistory = async () => {
    try {
      const response = await api.get('/resume/history');
      setHistory(response.data);
    } catch (error) {
      console.error('Failed to load history');
    }
  };

  const fetchTemplates = async () => {
    try {
      const response = await api.get('/resume/templates');
      setTemplates(response.data);
    } catch (error) {
      console.error('Failed to load templates');
    }
  };

  const handleFileChange = (e) => {
    const selectedFile = e.target.files[0];
    if (selectedFile) {
      if (selectedFile.name.endsWith('.pdf') || selectedFile.name.endsWith('.docx')) {
        setFile(selectedFile);
      } else {
        toast.error('Only PDF and DOCX files are supported');
      }
    }
  };

  const handleUpload = async () => {
    if (!file) {
      toast.error('Please select a file first');
      return;
    }

    setUploading(true);
    const formData = new FormData();
    formData.append('file', file);
    formData.append('role', 'Software Developer');

    try {
      const response = await api.post('/resume/score', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      setResult(response.data);
      setHistory([response.data, ...history]);
      toast.success('Resume analyzed successfully!');
    } catch (error) {
      toast.error(error.response?.data?.detail || 'Failed to analyze resume');
    } finally {
      setUploading(false);
    }
  };

  const getScoreColor = (score) => {
    if (score >= 70) return 'text-green-600';
    if (score >= 50) return 'text-orange-600';
    return 'text-red-600';
  };

  const getScoreLabel = (score) => {
    if (score >= 70) return 'Excellent';
    if (score >= 50) return 'Good';
    return 'Needs Improvement';
  };

  return (
    <div className="min-h-screen bg-slate-50" data-testid="resume-scanner-page">
      {/* Header */}
      <div className="bg-gradient-to-r from-indigo-600 to-indigo-700 py-20">
        <div className="max-w-7xl mx-auto px-6">
          <Button
            onClick={() => navigate('/student/dashboard')}
            variant="ghost"
            className="text-white hover:bg-white/10 mb-6"
            data-testid="back-button"
          >
            ← Back to Dashboard
          </Button>
          <h1 className="text-4xl md:text-5xl font-extrabold font-manrope text-white mb-4">ATS Resume Scanner</h1>
          <p className="text-xl text-indigo-100">Get your resume scored instantly with actionable improvements</p>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-6 py-12">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Upload Section */}
          <div className="lg:col-span-2 space-y-8">
            <div className="bg-white p-8 rounded-xl border border-slate-200 shadow-sm" data-testid="upload-section">
              <h2 className="text-2xl font-bold font-manrope text-slate-900 mb-6">Upload Your Resume</h2>
              
              <div className="border-2 border-dashed border-slate-300 rounded-xl p-12 text-center hover:border-indigo-400 transition-colors" data-testid="drop-zone">
                <Upload className="w-16 h-16 text-slate-400 mx-auto mb-4" />
                <p className="text-lg font-medium text-slate-700 mb-2">Drag and drop or click to upload</p>
                <p className="text-sm text-slate-500 mb-6">Supports PDF and DOCX files</p>
                <input
                  type="file"
                  accept=".pdf,.docx"
                  onChange={handleFileChange}
                  className="hidden"
                  id="resume-upload"
                  data-testid="file-input"
                />
                <label htmlFor="resume-upload">
                  <Button
                    type="button"
                    className="bg-indigo-600 text-white px-8 py-3 rounded-full font-semibold hover:bg-indigo-700 cursor-pointer"
                    onClick={() => document.getElementById('resume-upload').click()}
                    data-testid="upload-button"
                  >
                    Select File
                  </Button>
                </label>
              </div>

              {file && (
                <div className="mt-6 p-4 bg-slate-50 rounded-lg flex items-center justify-between" data-testid="selected-file">
                  <div className="flex items-center gap-3">
                    <FileText className="w-8 h-8 text-indigo-600" />
                    <div>
                      <p className="font-semibold text-slate-900">{file.name}</p>
                      <p className="text-sm text-slate-600">{(file.size / 1024).toFixed(2)} KB</p>
                    </div>
                  </div>
                  <Button
                    onClick={handleUpload}
                    disabled={uploading}
                    className="bg-green-600 text-white px-6 py-2 rounded-full hover:bg-green-700"
                    data-testid="analyze-button"
                  >
                    {uploading ? 'Analyzing...' : 'Analyze'}
                  </Button>
                </div>
              )}
            </div>

            {/* Results */}
            {result && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-white p-8 rounded-xl border border-slate-200 shadow-sm"
                data-testid="results-section"
              >
                <h2 className="text-2xl font-bold font-manrope text-slate-900 mb-6">Analysis Results</h2>
                
                <div className="text-center mb-8">
                  <p className="text-6xl font-extrabold font-manrope mb-2" data-testid="ats-score">
                    <span className={getScoreColor(result.ats_score)}>{result.ats_score.toFixed(0)}</span>
                  </p>
                  <p className="text-lg text-slate-600">
                    ATS Score - <span className={`font-semibold ${getScoreColor(result.ats_score)}`}>{getScoreLabel(result.ats_score)}</span>
                  </p>
                  <Progress value={result.ats_score} className="h-2 mt-4" />
                </div>

                {/* Matched Keywords */}
                <div className="mb-6" data-testid="matched-keywords">
                  <h3 className="text-lg font-bold text-slate-900 mb-3 flex items-center gap-2">
                    <CheckCircle className="w-5 h-5 text-green-600" />
                    Matched Keywords ({result.matched_keywords.length})
                  </h3>
                  <div className="flex flex-wrap gap-2">
                    {result.matched_keywords.slice(0, 20).map((keyword, index) => (
                      <span key={index} className="bg-green-50 text-green-700 px-3 py-1 rounded-full text-sm font-jetbrains" data-testid={`matched-kw-${index}`}>
                        {keyword}
                      </span>
                    ))}
                  </div>
                </div>

                {/* Missing Keywords */}
                <div className="mb-6" data-testid="missing-keywords">
                  <h3 className="text-lg font-bold text-slate-900 mb-3 flex items-center gap-2">
                    <AlertCircle className="w-5 h-5 text-orange-600" />
                    Missing Keywords ({result.missing_keywords.length})
                  </h3>
                  <div className="flex flex-wrap gap-2">
                    {result.missing_keywords.slice(0, 10).map((keyword, index) => (
                      <span key={index} className="bg-orange-50 text-orange-700 px-3 py-1 rounded-full text-sm font-jetbrains" data-testid={`missing-kw-${index}`}>
                        {keyword}
                      </span>
                    ))}
                  </div>
                </div>

                {/* Suggestions */}
                <div data-testid="suggestions">
                  <h3 className="text-lg font-bold text-slate-900 mb-3 flex items-center gap-2">
                    <TrendingUp className="w-5 h-5 text-indigo-600" />
                    Improvement Suggestions
                  </h3>
                  <ul className="space-y-2">
                    {result.suggestions.map((suggestion, index) => (
                      <li key={index} className="flex items-start gap-3 text-slate-700" data-testid={`suggestion-${index}`}>
                        <CheckCircle className="w-5 h-5 text-indigo-600 mt-0.5 flex-shrink-0" />
                        <span>{suggestion}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </motion.div>
            )}
          </div>

          {/* Sidebar */}
          <div className="space-y-8">
            {/* Templates */}
            <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm" data-testid="templates-section">
              <h3 className="text-lg font-bold font-manrope text-slate-900 mb-4">ATS-Friendly Templates</h3>
              <div className="space-y-4">
                {templates.map((template, index) => (
                  <div key={template.id} className="border border-slate-200 rounded-lg p-4 hover:border-indigo-300 transition-colors" data-testid={`template-${index}`}>
                    <h4 className="font-semibold text-slate-900 mb-1">{template.name}</h4>
                    <p className="text-sm text-slate-600 mb-3">{template.description}</p>
                    <Button
                      size="sm"
                      variant="outline"
                      className="w-full"
                      data-testid={`download-template-${index}`}
                    >
                      <Download className="w-4 h-4 mr-2" />
                      Download
                    </Button>
                  </div>
                ))}
              </div>
            </div>

            {/* Recent Scans */}
            {history.length > 0 && (
              <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm" data-testid="history-section">
                <h3 className="text-lg font-bold font-manrope text-slate-900 mb-4">Recent Scans</h3>
                <div className="space-y-3">
                  {history.slice(0, 5).map((item, index) => (
                    <div key={item.id} className="p-3 bg-slate-50 rounded-lg" data-testid={`history-item-${index}`}>
                      <p className="font-medium text-slate-900 text-sm truncate">{item.filename}</p>
                      <div className="flex items-center justify-between mt-2">
                        <span className={`text-lg font-bold ${getScoreColor(item.ats_score)}`}>{item.ats_score.toFixed(0)}</span>
                        <span className="text-xs text-slate-500">{new Date(item.uploaded_at).toLocaleDateString()}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ResumeScanner;
