import React from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

const Home = () => {
  const { user } = useAuth();

  const getDashboardPath = () => {
    if (!user) return '/login';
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
    <div className="home-page pb-5">
      {/* Hero Section */}
      <section 
        className="py-5 mb-5 position-relative overflow-hidden" 
        style={{ 
          background: 'linear-gradient(135deg, #0f172a 0%, #1e1b4b 50%, #311042 100%)',
          borderRadius: '0 0 40px 40px',
          boxShadow: '0 20px 40px rgba(0,0,0,0.3)'
        }}
      >
        {/* Subtle grid pattern overlay */}
        <div 
          className="position-absolute inset-0 opacity-10" 
          style={{
            backgroundImage: 'radial-gradient(var(--accent-brand) 1px, transparent 0)',
            backgroundSize: '24px 24px',
            top: 0, left: 0, right: 0, bottom: 0
          }}
        ></div>

        <div className="container py-5 position-relative z-1">
          <div className="row align-items-center g-5">
            <div className="col-lg-7 text-start">
              <span className="badge bg-primary px-3 py-2 text-uppercase tracking-wider mb-3 fs-7" style={{ letterSpacing: '1.5px' }}>
                Next-Gen Academic Hub
              </span>
              <h1 className="display-4 fw-extrabold text-white mb-4 lh-sm" style={{ letterSpacing: '-1.5px', fontFamily: "'Plus Jakarta Sans', sans-serif" }}>
                Smart Learning &amp; <br />
                <span className="text-transparent bg-clip-text" style={{ background: 'linear-gradient(135deg, #38bdf8 0%, #818cf8 100%)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
                  Placement Platform
                </span>
              </h1>
              <p className="lead mb-4 text-white-50 fs-5" style={{ fontWeight: '400', maxWidth: '600px' }}>
                A unified, professional-grade platform bridging learning and career placement. Enroll in top courses, submit your assignments, track performance grades, and apply directly to matching career opportunities.
              </p>
              <div className="d-flex gap-3">
                <Link className="btn btn-primary btn-lg btn-brand-primary px-4 py-3 fs-6" to="/courses">
                  Browse Courses <i className="bi bi-arrow-right ms-2"></i>
                </Link>
                {user ? (
                  <Link className="btn btn-outline-light btn-lg px-4 py-3 fs-6 border-secondary-subtle" to={getDashboardPath()}>
                    Dashboard Portal
                  </Link>
                ) : (
                  <Link className="btn btn-outline-light btn-lg px-4 py-3 fs-6 border-secondary-subtle" to="/register">
                    Join as Student
                  </Link>
                )}
              </div>
            </div>
            <div className="col-lg-5 text-center">
              <div 
                className="p-5 bg-white bg-opacity-5 rounded-4 border border-white border-opacity-10 backdrop-blur shadow-2xl" 
                style={{ 
                  backdropFilter: 'blur(20px)',
                  boxShadow: '0 25px 50px -12px rgba(0,0,0,0.5)'
                }}
              >
                <div 
                  className="mx-auto mb-4 d-flex align-items-center justify-content-center"
                  style={{
                    width: '80px',
                    height: '80px',
                    borderRadius: '20px',
                    background: 'linear-gradient(135deg, rgba(56, 189, 248, 0.2) 0%, rgba(129, 140, 248, 0.2) 100%)',
                    border: '1px solid rgba(255,255,255,0.2)'
                  }}
                >
                  <i className="bi bi-laptop text-info fs-1"></i>
                </div>
                <h3 className="h4 text-white fw-bold mb-3">Centralized Academic Hub</h3>
                <p className="text-white-50 small mb-0 lh-base">
                  Connecting students with structured trainer-guided curriculums, assessment grades, and direct recruiter placement channels.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Role Segments Section */}
      <section className="py-5 container">
        <div className="text-center mb-5 max-w-2xl mx-auto">
          <h2 className="fw-extrabold display-6 mb-3">Designed for All Stakeholders</h2>
          <p className="text-muted fs-6">Explore tailored workspaces configured for Students, Trainers, and Placement Administrators.</p>
        </div>
        <div className="row g-4">
          {/* Student Card */}
          <div className="col-md-4">
            <div className="custom-card text-center h-100 p-4">
              <div 
                className="mx-auto mb-4 d-flex align-items-center justify-content-center"
                style={{
                  width: '60px',
                  height: '60px',
                  borderRadius: '14px',
                  background: 'rgba(79, 70, 229, 0.1)',
                  color: 'var(--primary-brand)'
                }}
              >
                <i className="bi bi-journal-check fs-3"></i>
              </div>
              <h4 className="fw-bold mb-3">Students</h4>
              <p className="text-muted small lh-relaxed">
                Enroll in trainer courses, access PDF and video materials, submit project assignments, track grading marks, upload resumes, and apply to job opportunities.
              </p>
            </div>
          </div>

          {/* Trainer Card */}
          <div className="col-md-4">
            <div className="custom-card text-center h-100 p-4">
              <div 
                className="mx-auto mb-4 d-flex align-items-center justify-content-center"
                style={{
                  width: '60px',
                  height: '60px',
                  borderRadius: '14px',
                  background: 'rgba(16, 185, 129, 0.1)',
                  color: '#10b981'
                }}
              >
                <i className="bi bi-person-workspace fs-3"></i>
              </div>
              <h4 className="fw-bold mb-3">Trainers</h4>
              <p className="text-muted small lh-relaxed">
                Build course structures, publish notes, upload instructional videos, release project assignments, grade student submissions, and write feedback.
              </p>
            </div>
          </div>

          {/* Admin Card */}
          <div className="col-md-4">
            <div className="custom-card text-center h-100 p-4">
              <div 
                className="mx-auto mb-4 d-flex align-items-center justify-content-center"
                style={{
                  width: '60px',
                  height: '60px',
                  borderRadius: '14px',
                  background: 'rgba(6, 182, 212, 0.1)',
                  color: '#06b6d4'
                }}
              >
                <i className="bi bi-shield-check fs-3"></i>
              </div>
              <h4 className="fw-bold mb-3">Administrators</h4>
              <p className="text-muted small lh-relaxed">
                Monitor platform analytics, register and manage users, review courses catalog, publish career opportunities, screen applications, and pull reports.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Stats Showcase Section */}
      <section className="py-5 my-5 position-relative">
        <div className="container">
          <div className="custom-card border shadow-lg p-5">
            <div className="row text-center g-4">
              <div className="col-6 col-md-3">
                <h3 className="display-6 fw-extrabold text-primary mb-2">100%</h3>
                <p className="text-muted small uppercase font-monospace tracking-wider mb-0">MERN Architecture</p>
              </div>
              <div className="col-6 col-md-3">
                <h3 className="display-6 fw-extrabold text-primary mb-2">RBAC</h3>
                <p className="text-muted small uppercase font-monospace tracking-wider mb-0">Multi-Role Access</p>
              </div>
              <div className="col-6 col-md-3">
                <h3 className="display-6 fw-extrabold text-primary mb-2">Secure</h3>
                <p className="text-muted small uppercase font-monospace tracking-wider mb-0">JWT Encryption</p>
              </div>
              <div className="col-6 col-md-3">
                <h3 className="display-6 fw-extrabold text-primary mb-2">Modern</h3>
                <p className="text-muted small uppercase font-monospace tracking-wider mb-0">Responsive Glasstheme</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Call to Action */}
      <section className="py-5 text-center container">
        <div className="py-4">
          <h2 className="fw-extrabold mb-3">Ready to Start Learning?</h2>
          <p className="text-muted mb-4 fs-6">Register your account or explore our directory of open modules.</p>
          <div className="d-flex justify-content-center gap-3">
            <Link className="btn btn-outline-brand px-4 py-2" to="/courses">Explore Catalog</Link>
            <Link className="btn btn-brand-primary px-4 py-2" to="/register">Create Account</Link>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Home;
