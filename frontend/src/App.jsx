import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { ThemeProvider } from './context/ThemeContext';
import Navbar from './components/Navbar';
import Sidebar from './components/Sidebar';
import ProtectedRoute from './components/ProtectedRoute';

// Public Pages
import Home from './pages/Public/Home';
import About from './pages/Public/About';
import Contact from './pages/Public/Contact';
import Courses from './pages/Public/Courses';
import Login from './pages/Public/Login';
import Register from './pages/Public/Register';

// Student Pages
import StudentDashboard from './pages/Student/StudentDashboard';
import MyCourses from './pages/Student/MyCourses';
import StudentAssignments from './pages/Student/StudentAssignments';
import StudentJobPortal from './pages/Student/StudentJobPortal';
import StudentProfile from './pages/Student/StudentProfile';

// Trainer Pages
import TrainerDashboard from './pages/Trainer/TrainerDashboard';
import ManageCourses from './pages/Trainer/ManageCourses';
import ManageAssignments from './pages/Trainer/ManageAssignments';
import StudentEvaluations from './pages/Trainer/StudentEvaluations';

// Admin Pages
import AdminDashboard from './pages/Admin/AdminDashboard';
import UserManagement from './pages/Admin/UserManagement';
import CourseManagement from './pages/Admin/CourseManagement';
import AssignmentManagement from './pages/Admin/AssignmentManagement';
import JobManagement from './pages/Admin/JobManagement';
import ReportsAnalytics from './pages/Admin/ReportsAnalytics';

// Helper Layout Wrapper for Dashboards
const DashboardLayoutWrapper = ({ children, allowedRoles }) => {
  return (
    <ProtectedRoute allowedRoles={allowedRoles}>
      <div className="dashboard-layout">
        <Sidebar />
        <main className="dashboard-content">
          {children}
        </main>
      </div>
    </ProtectedRoute>
  );
};

// General layout wrapper for public pages (no sidebar)
const PublicLayoutWrapper = ({ children }) => {
  return (
    <div className="flex-grow-1 container py-4">
      {children}
    </div>
  );
};

function App() {
  return (
    <Router>
      <AuthProvider>
        <ThemeProvider>
          <div className="app-container">
            <Navbar />
            <Routes>
              {/* Public Routes */}
              <Route path="/" element={<Home />} />
              <Route path="/about" element={<PublicLayoutWrapper><About /></PublicLayoutWrapper>} />
              <Route path="/contact" element={<PublicLayoutWrapper><Contact /></PublicLayoutWrapper>} />
              <Route path="/courses" element={<PublicLayoutWrapper><Courses /></PublicLayoutWrapper>} />
              <Route path="/login" element={<Login />} />
              <Route path="/register" element={<Register />} />

              {/* Student Routes */}
              <Route 
                path="/student/dashboard" 
                element={
                  <DashboardLayoutWrapper allowedRoles={['student']}>
                    <StudentDashboard />
                  </DashboardLayoutWrapper>
                } 
              />
              <Route 
                path="/student/courses" 
                element={
                  <DashboardLayoutWrapper allowedRoles={['student']}>
                    <MyCourses />
                  </DashboardLayoutWrapper>
                } 
              />
              <Route 
                path="/student/assignments" 
                element={
                  <DashboardLayoutWrapper allowedRoles={['student']}>
                    <StudentAssignments />
                  </DashboardLayoutWrapper>
                } 
              />
              <Route 
                path="/student/jobs" 
                element={
                  <DashboardLayoutWrapper allowedRoles={['student']}>
                    <StudentJobPortal />
                  </DashboardLayoutWrapper>
                } 
              />
              <Route 
                path="/student/profile" 
                element={
                  <DashboardLayoutWrapper allowedRoles={['student']}>
                    <StudentProfile />
                  </DashboardLayoutWrapper>
                } 
              />

              {/* Trainer Routes */}
              <Route 
                path="/trainer/dashboard" 
                element={
                  <DashboardLayoutWrapper allowedRoles={['trainer']}>
                    <TrainerDashboard />
                  </DashboardLayoutWrapper>
                } 
              />
              <Route 
                path="/trainer/courses" 
                element={
                  <DashboardLayoutWrapper allowedRoles={['trainer']}>
                    <ManageCourses />
                  </DashboardLayoutWrapper>
                } 
              />
              <Route 
                path="/trainer/assignments" 
                element={
                  <DashboardLayoutWrapper allowedRoles={['trainer']}>
                    <ManageAssignments />
                  </DashboardLayoutWrapper>
                } 
              />
              <Route 
                path="/trainer/evaluations" 
                element={
                  <DashboardLayoutWrapper allowedRoles={['trainer']}>
                    <StudentEvaluations />
                  </DashboardLayoutWrapper>
                } 
              />

              {/* Admin Routes */}
              <Route 
                path="/admin/dashboard" 
                element={
                  <DashboardLayoutWrapper allowedRoles={['admin']}>
                    <AdminDashboard />
                  </DashboardLayoutWrapper>
                } 
              />
              <Route 
                path="/admin/users" 
                element={
                  <DashboardLayoutWrapper allowedRoles={['admin']}>
                    <UserManagement />
                  </DashboardLayoutWrapper>
                } 
              />
              <Route 
                path="/admin/courses" 
                element={
                  <DashboardLayoutWrapper allowedRoles={['admin']}>
                    <CourseManagement />
                  </DashboardLayoutWrapper>
                } 
              />
              <Route 
                path="/admin/assignments" 
                element={
                  <DashboardLayoutWrapper allowedRoles={['admin']}>
                    <AssignmentManagement />
                  </DashboardLayoutWrapper>
                } 
              />
              <Route 
                path="/admin/jobs" 
                element={
                  <DashboardLayoutWrapper allowedRoles={['admin']}>
                    <JobManagement />
                  </DashboardLayoutWrapper>
                } 
              />
              <Route 
                path="/admin/reports" 
                element={
                  <DashboardLayoutWrapper allowedRoles={['admin']}>
                    <ReportsAnalytics />
                  </DashboardLayoutWrapper>
                } 
              />

              {/* Redirect any other path to home */}
              <Route path="*" element={<Home />} />
            </Routes>
          </div>
        </ThemeProvider>
      </AuthProvider>
    </Router>
  );
}

export default App;
