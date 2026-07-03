import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, useNavigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { ThemeProvider } from '@mui/material/styles';
import { CssBaseline, Box } from '@mui/material';

// Theme & Layout
import theme from './theme/theme';
import AppLayout from './components/layout/AppLayout';
import ErrorBoundary from './components/ErrorBoundary';

// Auth Pages
import Login from './pages/Login';
import InitialSetup from './pages/InitialSetup';
import ForgotPassword from './pages/ForgotPassword';
import ResetPassword from './pages/ResetPassword';
import ChangePassword from './pages/ChangePassword';
import Unauthorized from './pages/Unauthorized';
import NotFound from './pages/NotFound';
import ProtectedRoutes from './components/ProtectedRoutes';

// Requisitions & Management Pages
import Dashboard from './pages/Dashboard';
import VendorList from './pages/vendors/VendorList';
import JobList from './pages/jobs/JobList';
import JobDetails from './pages/jobs/JobDetails';
import CandidateList from './pages/candidates/CandidateList';
import DuplicateList from './pages/duplicates/DuplicateList';
import UploadResume from './pages/resumes/UploadResume';
import SubmissionKanban from './pages/submissions/SubmissionKanban';
import ReportsDashboard from './pages/reports/ReportsDashboard';
import UserProfile from './pages/UserProfile';
import SettingsPage from './pages/SettingsPage';
import RecruiterList from './pages/recruiters/RecruiterList';
import AdminList from './pages/admins/AdminList';

// AI Pages
import AiDashboard from './pages/ai/AiDashboard';
import ResumeParser from './pages/ai/ResumeParser';
import JobDescriptionGenerator from './pages/ai/JobDescriptionGenerator';
import ImproveJD from './pages/ai/ImproveJD';
import SkillExtraction from './pages/ai/SkillExtraction';

import { setGlobalNavigate } from './services/navigationHelper';

// Component to initialize the global navigation helper with useNavigate
const NavigationInitializer = () => {
  const navigate = useNavigate();
  React.useEffect(() => {
    setGlobalNavigate(navigate);
  }, [navigate]);
  return null;
};

const AppRoutes = () => {
  const { user } = useAuth();

  return (
    <Routes>
      {/* Public routes (No header/sidebar) */}
      <Route path="/login" element={!user ? <Login /> : <Navigate to="/dashboard" />} />
      <Route path="/superadmin" element={<InitialSetup />} />
      <Route path="/forgot-password" element={<ForgotPassword />} />
      <Route path="/reset-password" element={<ResetPassword />} />
      <Route path="/unauthorized" element={<Unauthorized />} />

      {/* Protected routes wrapped in AppLayout */}
      <Route element={<ProtectedRoutes allowedRoles={['SUPER_ADMIN', 'ADMIN', 'CLIENT_ADMIN', 'CLIENT_USER', 'VENDOR_ADMIN', 'RECRUITER']} />}>
        <Route element={<AppLayout />}>
          {/* Available to All Roles */}
          <Route path="/dashboard" element={<ErrorBoundary><Dashboard /></ErrorBoundary>} />
          <Route path="/change-password" element={<ErrorBoundary><ChangePassword /></ErrorBoundary>} />
          <Route path="/profile" element={<ErrorBoundary><UserProfile /></ErrorBoundary>} />
          
          {/* Super Admin / Admin Only */}
          <Route element={<ProtectedRoutes allowedRoles={['SUPER_ADMIN', 'ADMIN']} />}>
            <Route path="/settings" element={<ErrorBoundary><SettingsPage /></ErrorBoundary>} />
            <Route path="/admins" element={<ErrorBoundary><AdminList /></ErrorBoundary>} />
          </Route>
          
          {/* Recruiter / Admin / Client / Vendor Jobs Pages */}
          <Route element={<ProtectedRoutes allowedRoles={['SUPER_ADMIN', 'ADMIN', 'RECRUITER', 'CLIENT_ADMIN', 'CLIENT_USER', 'VENDOR_ADMIN']} />}>
            <Route path="/jobs" element={<ErrorBoundary><JobList /></ErrorBoundary>} />
            <Route path="/jobs/:jobCode" element={<ErrorBoundary><JobDetails /></ErrorBoundary>} />
          </Route>

          {/* Recruiter / Admin Pages */}
          <Route element={<ProtectedRoutes allowedRoles={['SUPER_ADMIN', 'ADMIN', 'RECRUITER']} />}>
            <Route path="/vendors" element={<ErrorBoundary><VendorList /></ErrorBoundary>} />
            <Route path="/duplicates" element={<ErrorBoundary><DuplicateList /></ErrorBoundary>} />
          </Route>

          {/* Super Admin / Admin / Vendor Admin (since VENDOR_ADMIN can manage recruiters) */}
          <Route element={<ProtectedRoutes allowedRoles={['SUPER_ADMIN', 'ADMIN', 'VENDOR_ADMIN']} />}>
            <Route path="/recruiters" element={<ErrorBoundary><RecruiterList /></ErrorBoundary>} />
          </Route>

          {/* Recruiter / Admin / Client Admin Candidates and Reports */}
          <Route element={<ProtectedRoutes allowedRoles={['SUPER_ADMIN', 'ADMIN', 'RECRUITER', 'CLIENT_ADMIN']} />}>
            <Route path="/candidates" element={<ErrorBoundary><CandidateList /></ErrorBoundary>} />
            <Route path="/reports" element={<ErrorBoundary><ReportsDashboard /></ErrorBoundary>} />
            <Route path="/analytics" element={<ErrorBoundary><ReportsDashboard /></ErrorBoundary>} />
          </Route>
          
          {/* AI Tools */}
          <Route element={<ProtectedRoutes allowedRoles={['SUPER_ADMIN', 'ADMIN', 'RECRUITER']} />}>
            <Route path="/ai" element={<ErrorBoundary><AiDashboard /></ErrorBoundary>} />
            <Route path="/ai/resume-parser" element={<ErrorBoundary><ResumeParser /></ErrorBoundary>} />
            <Route path="/ai/jd-generator" element={<ErrorBoundary><JobDescriptionGenerator /></ErrorBoundary>} />
            <Route path="/ai/improve-jd" element={<ErrorBoundary><ImproveJD /></ErrorBoundary>} />
            <Route path="/ai/skill-extractor" element={<ErrorBoundary><SkillExtraction /></ErrorBoundary>} />
          </Route>

          {/* Vendor Admin / Recruiter / Admin Resume Upload */}
          <Route element={<ProtectedRoutes allowedRoles={['SUPER_ADMIN', 'ADMIN', 'VENDOR_ADMIN', 'RECRUITER']} />}>
            <Route path="/resumes/upload" element={<ErrorBoundary><UploadResume /></ErrorBoundary>} />
          </Route>

          {/* Vendor Admin / Recruiter / Admin Submissions */}
          <Route element={<ProtectedRoutes allowedRoles={['SUPER_ADMIN', 'ADMIN', 'VENDOR_ADMIN', 'RECRUITER']} />}>
            <Route path="/submissions" element={<ErrorBoundary><SubmissionKanban /></ErrorBoundary>} />
          </Route>
          
          {/* Fallback inside layout */}
          <Route path="*" element={<ErrorBoundary><NotFound /></ErrorBoundary>} />
        </Route>
      </Route>

      {/* Global Redirects */}
      <Route path="/" element={<Navigate to={user ? "/dashboard" : "/login"} replace />} />
      <Route path="*" element={<NotFound />} />
    </Routes>
  );
};

function App() {
  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <AuthProvider>
        <Router>
          <NavigationInitializer />
          <Box display="flex" flexDirection="column" minHeight="100vh">
            <AppRoutes />
          </Box>
        </Router>
      </AuthProvider>
    </ThemeProvider>
  );
}

export default App;
