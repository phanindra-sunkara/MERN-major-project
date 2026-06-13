import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';

const Navbar = () => {
  const { user, logout } = useAuth();
  const { darkMode, toggleTheme } = useTheme();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const getDashboardPath = () => {
    if (!user) return '/';
    switch (user.role) {
      case 'admin':
        return '/admin/dashboard';
      case 'trainer':
        return '/trainer/dashboard';
      case 'student':
        return '/student/dashboard';
      default:
        return '/';
    }
  };

  return (
    <nav className="navbar navbar-expand-lg navbar-custom sticky-top shadow-sm">
      <div className="container">
        <Link className="navbar-brand d-flex align-items-center" to="/">
          <i className="bi bi-mortarboard-fill me-2 fs-4" style={{ color: 'var(--primary-brand)' }}></i>
          <span className="fw-extrabold tracking-tight">SmartLearn Portal</span>
        </Link>
        <button
          className="navbar-toggler border-0"
          type="button"
          data-bs-toggle="collapse"
          data-bs-target="#navbarNav"
          aria-controls="navbarNav"
          aria-expanded="false"
          aria-label="Toggle navigation"
          style={{ backgroundColor: 'rgba(var(--primary-brand-rgb), 0.08)', color: 'var(--primary-brand)' }}
        >
          <span className="navbar-toggler-icon"></span>
        </button>
        <div className="collapse navbar-collapse" id="navbarNav">
          <ul className="navbar-nav me-auto">
            <li className="nav-item">
              <Link className="nav-link" to="/">Home</Link>
            </li>
            <li className="nav-item">
              <Link className="nav-link" to="/courses">Courses</Link>
            </li>
            <li className="nav-item">
              <Link className="nav-link" to="/about">About</Link>
            </li>
            <li className="nav-item">
              <Link className="nav-link" to="/contact">Contact</Link>
            </li>
          </ul>

          <div className="d-flex align-items-center gap-3">
            {/* Theme Toggle Button */}
            <button
              onClick={toggleTheme}
              className="btn border-0 d-flex align-items-center justify-content-center theme-toggle-btn"
              title={darkMode ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
              aria-label="Toggle dark mode"
              style={{ 
                width: '38px', 
                height: '38px', 
                borderRadius: '50%', 
                backgroundColor: 'rgba(var(--primary-brand-rgb), 0.08)', 
                color: 'var(--primary-brand)',
                transition: 'all 0.2s ease'
              }}
            >
              <i className={`bi ${darkMode ? 'bi-sun-fill text-warning' : 'bi-moon-fill'} fs-5`}></i>
            </button>

            {user ? (
              <div className="dropdown">
                <button
                  className="btn btn-outline-brand dropdown-toggle d-flex align-items-center gap-2 px-3 py-2"
                  type="button"
                  id="userDropdown"
                  data-bs-toggle="dropdown"
                  aria-expanded="false"
                >
                  <i className="bi bi-person-circle fs-5"></i>
                  <span>{user.name}</span>
                </button>
                <ul className="dropdown-menu dropdown-menu-end shadow-lg border-0 py-2 mt-2 rounded-3" aria-labelledby="userDropdown" style={{ background: 'var(--bg-card)', backdropFilter: 'blur(16px)', border: '1px solid var(--border-color)' }}>
                  <li>
                    <Link className="dropdown-item fw-medium py-2 px-3 text-secondary d-flex align-items-center" to={getDashboardPath()}>
                      <i className="bi bi-speedometer2 me-2 text-primary"></i> Dashboard
                    </Link>
                  </li>
                  <li>
                    <Link className="dropdown-item py-2 px-3 text-secondary d-flex align-items-center" to="/student/profile">
                      <i className="bi bi-person me-2 text-primary"></i> Profile
                    </Link>
                  </li>
                  <li><hr className="dropdown-divider opacity-50" /></li>
                  <li>
                    <button className="dropdown-item text-danger d-flex align-items-center py-2 px-3" onClick={handleLogout}>
                      <i className="bi bi-box-arrow-right me-2"></i> Logout
                    </button>
                  </li>
                </ul>
              </div>
            ) : (
              <div className="d-flex gap-2">
                <Link className="btn btn-outline-brand btn-sm px-3 py-2" to="/login">Login</Link>
                <Link className="btn btn-brand-primary btn-sm px-3 py-2" to="/register">Register</Link>
              </div>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
