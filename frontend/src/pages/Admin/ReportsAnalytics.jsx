import React, { useState, useEffect } from 'react';
import api from '../../utils/api';
import { ListSkeleton } from '../../components/LoadingSkeleton';

const ReportsAnalytics = () => {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchReportsData = async () => {
      try {
        const { data } = await api.get('/analytics');
        setStats(data);
      } catch (error) {
        console.error('Error fetching reports statistics:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchReportsData();
  }, []);

  const handlePrint = () => {
    window.print();
  };

  if (loading) {
    return (
      <div className="container py-4">
        <ListSkeleton rows={4} />
      </div>
    );
  }

  return (
    <div className="container py-2">
      <div className="d-flex justify-content-between align-items-center mb-4 print-hide">
        <div>
          <h1 className="fw-bold h2 mb-1">Reports &amp; Analytics</h1>
          <p className="text-muted mb-0">Export platform records, check class syllabus metrics, and review career pipeline statuses.</p>
        </div>
        <button className="btn btn-outline-dark" onClick={handlePrint}>
          <i className="bi bi-printer me-2"></i> Print Report Sheet
        </button>
      </div>

      <div className="custom-card border p-4 shadow-sm" id="printable-area">
        {/* Printable Header */}
        <div className="d-none d-print-block text-center mb-4">
          <h2 className="fw-bold">Smart Student Learning &amp; Placement Management System</h2>
          <h4 className="text-muted">Global Platform Audit Report Sheet</h4>
          <span className="small text-muted font-monospace">Generated Date: {new Date().toLocaleDateString()}</span>
          <hr className="my-4" />
        </div>

        <h3 className="fw-bold text-dark mb-4">Platform Registration Metrics</h3>
        <div className="row g-4 mb-5">
          <div className="col-4">
            <div className="p-3 border rounded text-center">
              <span className="text-muted small uppercase">Enrolled Students</span>
              <h4 className="fw-bold text-dark mt-1">{stats?.totalStudents || 0}</h4>
            </div>
          </div>
          <div className="col-4">
            <div className="p-3 border rounded text-center">
              <span className="text-muted small uppercase">Verified Trainers</span>
              <h4 className="fw-bold text-dark mt-1">{stats?.totalTrainers || 0}</h4>
            </div>
          </div>
          <div className="col-4">
            <div className="p-3 border rounded text-center">
              <span className="text-muted small uppercase">Active Courses</span>
              <h4 className="fw-bold text-dark mt-1">{stats?.totalCourses || 0}</h4>
            </div>
          </div>
        </div>

        <div className="row g-4">
          {/* Class Enrollment Status Sheet */}
          <div className="col-md-6">
            <h4 className="fw-bold text-dark mb-3">Syllabus Enrollment Details</h4>
            <div className="table-responsive">
              <table className="table table-bordered table-sm small">
                <thead className="table-light">
                  <tr>
                    <th>Course Title</th>
                    <th className="text-center">Student Count</th>
                  </tr>
                </thead>
                <tbody>
                  {stats?.courseEnrollments?.length === 0 ? (
                    <tr>
                      <td colSpan="2" className="text-center text-muted py-3">No course data compiled.</td>
                    </tr>
                  ) : (
                    stats?.courseEnrollments?.map((course, idx) => (
                      <tr key={idx}>
                        <td className="fw-medium">{course.name}</td>
                        <td className="text-center font-monospace">{course.studentsCount}</td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>

          {/* Job Applications Screening Sheet */}
          <div className="col-md-6">
            <h4 className="fw-bold text-dark mb-3">Recruitment Pipeline Audit</h4>
            <div className="table-responsive">
              <table className="table table-bordered table-sm small">
                <thead className="table-light">
                  <tr>
                    <th>Career Opportunity Posting</th>
                    <th className="text-center">Applicant Count</th>
                  </tr>
                </thead>
                <tbody>
                  {stats?.jobApplications?.length === 0 ? (
                    <tr>
                      <td colSpan="2" className="text-center text-muted py-3">No career data compiled.</td>
                    </tr>
                  ) : (
                    stats?.jobApplications?.map((job, idx) => (
                      <tr key={idx}>
                        <td className="fw-medium">{job.title}</td>
                        <td className="text-center font-monospace">{job.applicationsCount}</td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        <div className="mt-5 border-top pt-4">
          <h4 className="fw-bold text-dark mb-3">Academic Project Tasks Audit</h4>
          <div className="row text-center text-muted small g-3">
            <div className="col-4">
              <strong>Total Student Projects:</strong> {stats?.assignmentStats?.totalSubmissions || 0}
            </div>
            <div className="col-4">
              <strong>Graded Assignments:</strong> {stats?.assignmentStats?.gradedSubmissions || 0}
            </div>
            <div className="col-4">
              <strong>Awaiting Evaluation:</strong> {stats?.assignmentStats?.pendingSubmissions || 0}
            </div>
          </div>
        </div>
      </div>

      <style dangerouslySetInnerHTML={{__html: `
        @media print {
          .print-hide, nav, aside, header, .navbar, .btn {
            display: none !important;
          }
          body {
            background-color: white !important;
            color: black !important;
          }
          #printable-area {
            border: none !important;
            box-shadow: none !important;
            padding: 0 !important;
          }
        }
      `}} />
    </div>
  );
};

export default ReportsAnalytics;
