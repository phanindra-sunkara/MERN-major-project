import React, { useState, useEffect } from 'react';
import api from '../../utils/api';
import { DashboardSkeleton } from '../../components/LoadingSkeleton';

const AdminDashboard = () => {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchAdminStats = async () => {
      try {
        const { data } = await api.get('/analytics');
        setStats(data);
      } catch (error) {
        console.error('Error fetching admin analytics:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchAdminStats();
  }, []);

  if (loading) {
    return <DashboardSkeleton />;
  }

  // Calculate highest enrollment for chart scaling
  const maxEnrollment = stats?.courseEnrollments?.reduce((max, c) => c.studentsCount > max ? c.studentsCount : max, 1) || 1;

  return (
    <div>
      <div className="d-flex justify-content-between align-items-center mb-4">
        <div>
          <h1 className="fw-bold h2 mb-1">Administrative Dashboard</h1>
          <p className="text-muted mb-0">System metrics, user directory controls, placement graphs, and database stats.</p>
        </div>
        <span className="badge bg-dark px-3 py-2 font-monospace fs-6">System Admin Portal</span>
      </div>

      {/* Analytics Summary */}
      <div className="row g-4 mb-5">
        <div className="col-md-3">
          <div className="custom-card stat-card p-3 mb-0">
            <div>
              <span className="text-muted small uppercase fw-semibold">Total Students</span>
              <h3 className="fw-bold text-dark mt-1">{stats?.totalStudents || 0}</h3>
            </div>
            <div className="stat-icon bg-primary bg-opacity-10 text-primary">
              <i className="bi bi-people"></i>
            </div>
          </div>
        </div>

        <div className="col-md-3">
          <div className="custom-card stat-card p-3 mb-0">
            <div>
              <span className="text-muted small uppercase fw-semibold">Total Instructors</span>
              <h3 className="fw-bold text-dark mt-1">{stats?.totalTrainers || 0}</h3>
            </div>
            <div className="stat-icon bg-success bg-opacity-10 text-success">
              <i className="bi bi-person-workspace"></i>
            </div>
          </div>
        </div>

        <div className="col-md-3">
          <div className="custom-card stat-card p-3 mb-0">
            <div>
              <span className="text-muted small uppercase fw-semibold">Active Courses</span>
              <h3 className="fw-bold text-dark mt-1">{stats?.totalCourses || 0}</h3>
            </div>
            <div className="stat-icon bg-info bg-opacity-10 text-info">
              <i className="bi bi-journal-bookmark-fill"></i>
            </div>
          </div>
        </div>

        <div className="col-md-3">
          <div className="custom-card stat-card p-3 mb-0">
            <div>
              <span className="text-muted small uppercase fw-semibold">Job Postings</span>
              <h3 className="fw-bold text-dark mt-1">{stats?.totalJobs || 0}</h3>
            </div>
            <div className="stat-icon bg-warning bg-opacity-10 text-warning">
              <i className="bi bi-briefcase"></i>
            </div>
          </div>
        </div>
      </div>

      <div className="row g-4">
        {/* Course Enrollment Chart */}
        <div className="col-lg-7">
          <div className="custom-card border p-4 h-100">
            <h4 className="fw-bold text-dark mb-4">Course Enrollment Metrics</h4>
            {stats?.courseEnrollments?.length === 0 ? (
              <div className="alert alert-secondary text-center py-5 mb-0" role="alert">
                No active courses available for metrics visualization.
              </div>
            ) : (
              <div>
                <div className="chart-container mb-4">
                  {stats?.courseEnrollments?.map((course, idx) => {
                    const heightPercent = Math.round((course.studentsCount / maxEnrollment) * 100);
                    return (
                      <div key={idx} className="chart-bar-wrapper">
                        <div 
                          className="chart-bar" 
                          style={{ height: `${Math.max(10, heightPercent)}%` }}
                          title={`${course.name}: ${course.studentsCount} Students`}
                        >
                          <span 
                            className="position-absolute start-50 translate-middle-x text-white fw-bold small" 
                            style={{ bottom: '5px', fontSize: '0.75rem' }}
                          >
                            {course.studentsCount}
                          </span>
                        </div>
                        <span className="chart-bar-label fw-medium text-dark">{course.name}</span>
                      </div>
                    );
                  })}
                </div>
                <p className="text-muted small text-center mb-0">Graph illustrates student enrollment counts across active database modules.</p>
              </div>
            )}
          </div>
        </div>

        {/* Recruitment Pipeline Summary */}
        <div className="col-lg-5">
          <div className="custom-card border p-4 h-100 d-flex flex-column justify-content-between">
            <div>
              <h4 className="fw-bold text-dark mb-4">Recruitment Pipeline</h4>
              <ul className="list-group list-group-flush mb-4">
                <li className="list-group-item bg-transparent px-0 py-3 d-flex justify-content-between align-items-center">
                  <span className="text-muted fw-semibold">Total Submissions Received</span>
                  <span className="badge bg-secondary font-monospace">{stats?.assignmentStats?.totalSubmissions || 0}</span>
                </li>
                <li className="list-group-item bg-transparent px-0 py-3 d-flex justify-content-between align-items-center">
                  <span className="text-muted fw-semibold">Total Job Applications Filed</span>
                  <span className="badge bg-primary font-monospace">{stats?.placementStats?.totalApplications || 0}</span>
                </li>
                <li className="list-group-item bg-transparent px-0 py-3 d-flex justify-content-between align-items-center">
                  <span className="text-muted fw-semibold">Shortlisted Candidates</span>
                  <span className="badge bg-success font-monospace">{stats?.placementStats?.shortlistedApplications || 0}</span>
                </li>
                <li className="list-group-item bg-transparent px-0 py-3 d-flex justify-content-between align-items-center">
                  <span className="text-muted fw-semibold">Rejected Application Files</span>
                  <span className="badge bg-danger font-monospace">{stats?.placementStats?.rejectedApplications || 0}</span>
                </li>
              </ul>
            </div>

            <a href="/admin/reports" className="btn btn-dark w-100 py-2">
              View Analytics Reports
            </a>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;
