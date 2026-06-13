import React from 'react';
import { NavLink } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const Sidebar = () => {
  const { user } = useAuth();

  if (!user) return null;

  const renderAdminLinks = () => (
    <>
      <NavLink className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`} to="/admin/dashboard">
        <i className="bi bi-speedometer2 me-3 fs-5"></i> Dashboard
      </NavLink>
      <NavLink className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`} to="/admin/users">
        <i className="bi bi-people me-3 fs-5"></i> Users Management
      </NavLink>
      <NavLink className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`} to="/admin/courses">
        <i className="bi bi-journal-bookmark-fill me-3 fs-5"></i> Courses Overview
      </NavLink>
      <NavLink className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`} to="/admin/assignments">
        <i className="bi bi-journal-text me-3 fs-5"></i> Assignments Manager
      </NavLink>
      <NavLink className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`} to="/admin/jobs">
        <i className="bi bi-briefcase me-3 fs-5"></i> Job Postings
      </NavLink>
      <NavLink className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`} to="/admin/reports">
        <i className="bi bi-bar-chart-line me-3 fs-5"></i> Reports & Analytics
      </NavLink>
    </>
  );

  const renderTrainerLinks = () => (
    <>
      <NavLink className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`} to="/trainer/dashboard">
        <i className="bi bi-speedometer2 me-3 fs-5"></i> Dashboard
      </NavLink>
      <NavLink className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`} to="/trainer/courses">
        <i className="bi bi-journal-album me-3 fs-5"></i> Course Builder
      </NavLink>
      <NavLink className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`} to="/trainer/assignments">
        <i className="bi bi-journal-text me-3 fs-5"></i> Manage Assignments
      </NavLink>
      <NavLink className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`} to="/trainer/evaluations">
        <i className="bi bi-award me-3 fs-5"></i> Student Evaluations
      </NavLink>
    </>
  );

  const renderStudentLinks = () => (
    <>
      <NavLink className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`} to="/student/dashboard">
        <i className="bi bi-speedometer2 me-3 fs-5"></i> My Dashboard
      </NavLink>
      <NavLink className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`} to="/student/courses">
        <i className="bi bi-journal-code me-3 fs-5"></i> My Learning Space
      </NavLink>
      <NavLink className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`} to="/student/assignments">
        <i className="bi bi-journal-check me-3 fs-5"></i> My Assignments
      </NavLink>
      <NavLink className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`} to="/student/jobs">
        <i className="bi bi-briefcase-fill me-3 fs-5"></i> Career Job Portal
      </NavLink>
      <NavLink className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`} to="/student/profile">
        <i className="bi bi-person-lines-fill me-3 fs-5"></i> Profile & Skills
      </NavLink>
    </>
  );

  return (
    <aside className="sidebar py-3">
      <div className="px-3 mb-3 text-uppercase font-monospace text-muted" style={{ fontSize: '0.75rem', letterSpacing: '1px' }}>
        Workspace Portal ({user.role})
      </div>
      <div className="flex-grow-1">
        {user.role === 'admin' && renderAdminLinks()}
        {user.role === 'trainer' && renderTrainerLinks()}
        {user.role === 'student' && renderStudentLinks()}
      </div>
      <div className="px-3 mt-auto border-top pt-3 text-muted text-center" style={{ fontSize: '0.8rem' }}>
        &copy; 2026 SmartLearn System
      </div>
    </aside>
  );
};

export default Sidebar;
