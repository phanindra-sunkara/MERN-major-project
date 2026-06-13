import React, { useState, useEffect } from 'react';
import api from '../../utils/api';
import { DashboardSkeleton } from '../../components/LoadingSkeleton';

const TrainerDashboard = () => {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchTrainerAnalytics = async () => {
      try {
        const { data } = await api.get('/analytics');
        setStats(data);
      } catch (error) {
        console.error('Error loading trainer analytics:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchTrainerAnalytics();
  }, []);

  if (loading) {
    return <DashboardSkeleton />;
  }

  return (
    <div>
      <div className="d-flex justify-content-between align-items-center mb-4">
        <div>
          <h1 className="fw-bold h2 mb-1">Trainer Dashboard</h1>
          <p className="text-muted mb-0">Overview of your courses, active student tasks, and grading checklists.</p>
        </div>
        <span className="badge bg-success px-3 py-2 font-monospace fs-6">Dr. Sarah Smith (Trainer)</span>
      </div>

      {/* Analytics Summary */}
      <div className="row g-4 mb-5">
        <div className="col-md-3">
          <div className="custom-card stat-card p-3 mb-0">
            <div>
              <span className="text-muted small uppercase fw-semibold">Courses Created</span>
              <h3 className="fw-bold text-dark mt-1">{stats?.totalTrainerCourses || 0}</h3>
            </div>
            <div className="stat-icon bg-primary bg-opacity-10 text-primary">
              <i className="bi bi-journal-album"></i>
            </div>
          </div>
        </div>

        <div className="col-md-3">
          <div className="custom-card stat-card p-3 mb-0">
            <div>
              <span className="text-muted small uppercase fw-semibold">Enrolled Students</span>
              <h3 className="fw-bold text-dark mt-1">{stats?.totalStudentsEnrolled || 0}</h3>
            </div>
            <div className="stat-icon bg-success bg-opacity-10 text-success">
              <i className="bi bi-people-fill"></i>
            </div>
          </div>
        </div>

        <div className="col-md-3">
          <div className="custom-card stat-card p-3 mb-0">
            <div>
              <span className="text-muted small uppercase fw-semibold">Graded Tasks</span>
              <h3 className="fw-bold text-dark mt-1">{stats?.assignmentStats?.gradedSubmissions || 0}</h3>
            </div>
            <div className="stat-icon bg-info bg-opacity-10 text-info">
              <i className="bi bi-award-fill"></i>
            </div>
          </div>
        </div>

        <div className="col-md-3">
          <div className="custom-card stat-card p-3 mb-0 text-danger">
            <div>
              <span className="text-danger small uppercase fw-semibold">Pending Evaluation</span>
              <h3 className="fw-bold mt-1">{stats?.assignmentStats?.pendingSubmissions || 0}</h3>
            </div>
            <div className="stat-icon bg-danger bg-opacity-10 text-danger">
              <i className="bi bi-clock-history"></i>
            </div>
          </div>
        </div>
      </div>

      <div className="row g-4">
        {/* Enrolled Courses Progress */}
        <div className="col-lg-7">
          <div className="custom-card border h-100 p-4">
            <h4 className="fw-bold text-dark mb-4">Course Enrollments Directory</h4>
            {stats?.courses?.length === 0 ? (
              <div className="alert alert-secondary mb-0" role="alert">
                No active courses built yet. Get started in Course Builder.
              </div>
            ) : (
              <div className="table-responsive">
                <table className="table table-hover border mb-0">
                  <thead className="table-light">
                    <tr>
                      <th>Course Name</th>
                      <th className="text-center">Enrolled Students</th>
                      <th className="text-center">Uploaded Files</th>
                    </tr>
                  </thead>
                  <tbody>
                    {stats?.courses?.map((c) => (
                      <tr key={c.id}>
                        <td><span className="fw-bold">{c.title}</span></td>
                        <td className="text-center"><span className="badge bg-secondary">{c.studentsCount} Students</span></td>
                        <td className="text-center"><span className="badge bg-light text-dark border">{c.materialsCount} Resources</span></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>

        {/* Task Grade Quick Portal */}
        <div className="col-lg-5">
          <div className="custom-card border h-100 p-4 d-flex flex-column justify-content-between">
            <div>
              <h4 className="fw-bold text-dark mb-3">Submissions Evaluation Panel</h4>
              <p className="text-muted small mb-4">
                Verify project submissions uploaded by students. Graded submissions are logged for career candidate shortlists.
              </p>
              
              <div className="p-3 bg-light rounded text-center mb-4">
                <div className="h3 fw-bold text-danger">{stats?.assignmentStats?.pendingSubmissions || 0}</div>
                <span className="small text-muted uppercase font-monospace">Submissions Awaiting Marks</span>
              </div>
            </div>

            <a href="/trainer/evaluations" className="btn btn-brand-primary w-100 py-2">
              Go to Evaluations Room
            </a>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TrainerDashboard;
