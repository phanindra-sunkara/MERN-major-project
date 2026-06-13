import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../../utils/api';
import { DashboardSkeleton } from '../../components/LoadingSkeleton';

const StudentDashboard = () => {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchAnalytics = async () => {
      try {
        const { data } = await api.get('/analytics');
        setStats(data);
      } catch (error) {
        console.error('Error fetching analytics:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchAnalytics();
  }, []);

  if (loading) {
    return <DashboardSkeleton />;
  }

  return (
    <div>
      <div className="d-flex justify-content-between align-items-center mb-4">
        <div>
          <h1 className="fw-bold h2 mb-1">Student Dashboard</h1>
          <p className="text-muted mb-0">Overview of your academic learning and placement applications.</p>
        </div>
        <span className="badge bg-primary px-3 py-2 font-monospace fs-6">Student</span>
      </div>

      {/* Stats Cards Row */}
      <div className="row g-4 mb-5">
        <div className="col-md-3">
          <div className="custom-card stat-card p-3 mb-0">
            <div>
              <span className="text-muted small uppercase fw-semibold">Enrolled Courses</span>
              <h3 className="fw-bold text-dark mt-1">{stats?.enrolledCoursesCount || 0}</h3>
            </div>
            <div className="stat-icon bg-primary bg-opacity-10 text-primary">
              <i className="bi bi-journal-code"></i>
            </div>
          </div>
        </div>

        <div className="col-md-3">
          <div className="custom-card stat-card p-3 mb-0">
            <div>
              <span className="text-muted small uppercase fw-semibold">Submitted Tasks</span>
              <h3 className="fw-bold text-dark mt-1">{stats?.totalSubmissions || 0}</h3>
            </div>
            <div className="stat-icon bg-success bg-opacity-10 text-success">
              <i className="bi bi-journal-check"></i>
            </div>
          </div>
        </div>

        <div className="col-md-3">
          <div className="custom-card stat-card p-3 mb-0">
            <div>
              <span className="text-muted small uppercase fw-semibold">Jobs Applied</span>
              <h3 className="fw-bold text-dark mt-1">{stats?.appliedJobsCount || 0}</h3>
            </div>
            <div className="stat-icon bg-warning bg-opacity-10 text-warning">
              <i className="bi bi-briefcase"></i>
            </div>
          </div>
        </div>

        <div className="col-md-3">
          <div className="custom-card stat-card p-3 mb-0">
            <div>
              <span className="text-muted small uppercase fw-semibold">Average Score</span>
              <h3 className="fw-bold text-dark mt-1">{stats?.performancePercent || 0}%</h3>
            </div>
            <div className="stat-icon bg-info bg-opacity-10 text-info">
              <i className="bi bi-patch-check"></i>
            </div>
          </div>
        </div>
      </div>

      <div className="row g-4">
        {/* Performance Overview */}
        <div className="col-lg-6">
          <div className="custom-card border h-100 p-4">
            <h4 className="fw-bold text-dark mb-4">Academic Grading Summary</h4>
            <div className="text-center my-4">
              <div className="display-4 fw-bold text-primary mb-2">{stats?.performancePercent || 0}%</div>
              <p className="text-muted small">Your overall average marks across graded assignments</p>
            </div>
            <div className="progress mb-3" style={{ height: '12px' }}>
              <div
                className="progress-bar bg-success progress-bar-striped"
                role="progressbar"
                style={{ width: `${stats?.performancePercent || 0}%` }}
                aria-valuenow={stats?.performancePercent || 0}
                aria-valuemin="0"
                aria-valuemax="100"
              ></div>
            </div>
            <p className="text-muted small text-center mt-3">
              Aim to keep your average above 75% to meet top-tier recruiter placement eligibility criteria.
            </p>
          </div>
        </div>

        {/* Shortcuts Portal */}
        <div className="col-lg-6">
          <div className="custom-card border h-100 p-4">
            <h4 className="fw-bold text-dark mb-3">Quick Actions Directory</h4>
            <div className="list-group list-group-flush mt-3">
              <Link to="/student/courses" className="list-group-item list-group-item-action bg-transparent border-0 px-0 py-3 d-flex align-items-center justify-content-between">
                <div>
                  <i className="bi bi-journal-code text-primary me-3 fs-5"></i>
                  <span className="fw-medium">Access Learning Materials</span>
                  <div className="text-muted small ms-5">View lectures, notes, PDFs, and video links</div>
                </div>
                <i className="bi bi-chevron-right text-muted"></i>
              </Link>
              <Link to="/student/assignments" className="list-group-item list-group-item-action bg-transparent border-0 px-0 py-3 d-flex align-items-center justify-content-between">
                <div>
                  <i className="bi bi-journal-text text-success me-3 fs-5"></i>
                  <span className="fw-medium">Submit Core Homework</span>
                  <div className="text-muted small ms-5">Check deadlines and grade feedback remarks</div>
                </div>
                <i className="bi bi-chevron-right text-muted"></i>
              </Link>
              <Link to="/student/jobs" className="list-group-item list-group-item-action bg-transparent border-0 px-0 py-3 d-flex align-items-center justify-content-between">
                <div>
                  <i className="bi bi-briefcase-fill text-warning me-3 fs-5"></i>
                  <span className="fw-medium">Browse Placements &amp; Careers</span>
                  <div className="text-muted small ms-5">Apply to open roles and track shortlists</div>
                </div>
                <i className="bi bi-chevron-right text-muted"></i>
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default StudentDashboard;
