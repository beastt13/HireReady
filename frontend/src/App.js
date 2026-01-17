import React, { useState, useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from '@/components/ui/sonner';
import '@/App.css';

import Landing from '@/pages/Landing';
import Login from '@/pages/Login';
import Register from '@/pages/Register';
import StudentDashboard from '@/pages/StudentDashboard';
import FacultyDashboard from '@/pages/FacultyDashboard';
import CompanyLibrary from '@/pages/CompanyLibrary';
import CompanyDetails from '@/pages/CompanyDetails';
import TestInterface from '@/pages/TestInterface';
import TestResults from '@/pages/TestResults';
import ResumeScanner from '@/pages/ResumeScanner';

function App() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem('token');
    const userData = localStorage.getItem('user');
    if (token && userData) {
      setUser(JSON.parse(userData));
    }
    setLoading(false);
  }, []);

  const ProtectedRoute = ({ children, role }) => {
    if (loading) return <div className="min-h-screen flex items-center justify-center">Loading...</div>;
    if (!user) return <Navigate to="/login" />;
    if (role && user.role !== role) return <Navigate to="/" />;
    return children;
  };

  if (loading) {
    return <div className="min-h-screen flex items-center justify-center">Loading...</div>;
  }

  return (
    <div className="App">
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Landing user={user} />} />
          <Route path="/login" element={<Login setUser={setUser} />} />
          <Route path="/register" element={<Register setUser={setUser} />} />
          
          <Route path="/student/dashboard" element={
            <ProtectedRoute role="student">
              <StudentDashboard user={user} setUser={setUser} />
            </ProtectedRoute>
          } />
          
          <Route path="/faculty/dashboard" element={
            <ProtectedRoute role="faculty">
              <FacultyDashboard user={user} setUser={setUser} />
            </ProtectedRoute>
          } />
          
          <Route path="/companies" element={
            <ProtectedRoute>
              <CompanyLibrary user={user} />
            </ProtectedRoute>
          } />
          
          <Route path="/companies/:id" element={
            <ProtectedRoute>
              <CompanyDetails user={user} />
            </ProtectedRoute>
          } />
          
          <Route path="/test/:testId" element={
            <ProtectedRoute role="student">
              <TestInterface user={user} />
            </ProtectedRoute>
          } />
          
          <Route path="/results/:resultId" element={
            <ProtectedRoute role="student">
              <TestResults user={user} />
            </ProtectedRoute>
          } />
          
          <Route path="/resume" element={
            <ProtectedRoute role="student">
              <ResumeScanner user={user} />
            </ProtectedRoute>
          } />
        </Routes>
      </BrowserRouter>
      <Toaster position="top-right" expand={false} richColors />
    </div>
  );
}

export default App;
