import React, { useState, useEffect } from 'react';
import api from '../../utils/api';
import { ListSkeleton } from '../../components/LoadingSkeleton';
import Toast from '../../components/Toast';

const StudentEvaluations = () => {
  const [courses, setCourses] = useState([]);
  const [selectedCourseId, setSelectedCourseId] = useState('');
  const [assignments, setAssignments] = useState([]);
  const [selectedAssignId, setSelectedAssignId] = useState('');
  const [submissions, setSubmissions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadingSubs, setLoadingSubs] = useState(false);
  const [toastMsg, setToastMsg] = useState('');
  const [toastType, setToastType] = useState('success');

  // Grading Modal State
  const [activeSubmission, setActiveSubmission] = useState(null);
  const [marksObtained, setMarksObtained] = useState('');
  const [feedback, setFeedback] = useState('');
  const [savingGrade, setSavingGrade] = useState(false);

  const fetchData = async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/courses/my/created');
      setCourses(data);
      if (data.length > 0) {
        const defaultCourseId = data[0]._id;
        setSelectedCourseId(defaultCourseId);
        await fetchAssignments(defaultCourseId);
      }
    } catch (error) {
      console.error(error);
      setToastMsg('Failed to load courses');
      setToastType('error');
    } finally {
      setLoading(false);
    }
  };

  const fetchAssignments = async (courseId) => {
    try {
      const { data } = await api.get(`/assignments/course/${courseId}`);
      setAssignments(data);
      if (data.length > 0) {
        const defaultAssignId = data[0]._id;
        setSelectedAssignId(defaultAssignId);
        await fetchSubmissions(defaultAssignId);
      } else {
        setSelectedAssignId('');
        setSubmissions([]);
      }
    } catch (error) {
      console.error(error);
      setToastMsg('Failed to load assignments');
      setToastType('error');
    }
  };

  const fetchSubmissions = async (assignId) => {
    setLoadingSubs(true);
    try {
      const { data } = await api.get(`/assignments/${assignId}/submissions`);
      setSubmissions(data);
    } catch (error) {
      console.error(error);
      setToastMsg('Failed to fetch student submissions');
      setToastType('error');
    } finally {
      setLoadingSubs(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleCourseChange = async (e) => {
    const courseId = e.target.value;
    setSelectedCourseId(courseId);
    if (courseId) {
      await fetchAssignments(courseId);
    } else {
      setAssignments([]);
      setSelectedAssignId('');
      setSubmissions([]);
    }
  };

  const handleAssignChange = async (e) => {
    const assignId = e.target.value;
    setSelectedAssignId(assignId);
    if (assignId) {
      await fetchSubmissions(assignId);
    } else {
      setSubmissions([]);
    }
  };

  const openGradingModal = (sub) => {
    setActiveSubmission(sub);
    setMarksObtained(sub.marksObtained !== null ? sub.marksObtained : '');
    setFeedback(sub.feedback || '');
  };

  const handleGradeSubmit = async (e) => {
    e.preventDefault();
    if (!activeSubmission) return;

    const maxMarks = activeSubmission.assignment?.maxMarks || 100;
    const score = parseInt(marksObtained);

    if (isNaN(score) || score < 0 || score > maxMarks) {
      setToastMsg(`Marks must be between 0 and maximum limit (${maxMarks})`);
      setToastType('error');
      return;
    }

    setSavingGrade(true);
    try {
      await api.put(`/assignments/submissions/${activeSubmission._id}/grade`, {
        marksObtained: score,
        feedback: feedback
      });

      setToastMsg('Submission graded successfully!');
      setToastType('success');
      setActiveSubmission(null);
      setMarksObtained('');
      setFeedback('');

      // Refetch submissions
      fetchSubmissions(selectedAssignId);
    } catch (error) {
      console.error(error);
      setToastMsg(error.response?.data?.message || 'Grading submission failed');
      setToastType('error');
    } finally {
      setSavingGrade(false);
    }
  };

  const getSelectedAssignmentMaxMarks = () => {
    const active = assignments.find(a => a._id === selectedAssignId);
    return active ? active.maxMarks : 100;
  };

  return (
    <div className="container py-2">
      {toastMsg && (
        <div className="toast-container-custom">
          <Toast message={toastMsg} type={toastType} onClose={() => setToastMsg('')} />
        </div>
      )}

      <div className="d-flex flex-column flex-md-row justify-content-between align-items-md-center mb-4 gap-3">
        <div>
          <h1 className="fw-bold h2 mb-1">Student Evaluations</h1>
          <p className="text-muted mb-0">Grade project works, calculate final marks, and provide student feedback comments.</p>
        </div>

        {/* Dropdown Filters */}
        <div className="d-flex flex-wrap gap-2">
          <div className="d-flex align-items-center gap-2" style={{ minWidth: '180px' }}>
            <label htmlFor="courseSel" className="small text-nowrap fw-semibold text-muted">Course:</label>
            <select
              id="courseSel"
              className="form-select form-select-sm"
              value={selectedCourseId}
              onChange={handleCourseChange}
              disabled={loading}
            >
              {courses.map(c => (
                <option key={c._id} value={c._id}>{c.title}</option>
              ))}
            </select>
          </div>

          <div className="d-flex align-items-center gap-2" style={{ minWidth: '180px' }}>
            <label htmlFor="assignSel" className="small text-nowrap fw-semibold text-muted">Task:</label>
            <select
              id="assignSel"
              className="form-select form-select-sm"
              value={selectedAssignId}
              onChange={handleAssignChange}
              disabled={loading || assignments.length === 0}
            >
              {assignments.map(a => (
                <option key={a._id} value={a._id}>{a.title}</option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {loadingSubs ? (
        <ListSkeleton rows={3} />
      ) : !selectedAssignId ? (
        <div className="text-center py-5 custom-card border bg-white mt-4">
          <i className="bi bi-award display-3 text-muted mb-3"></i>
          <h3 className="fw-bold">No Active Submissions</h3>
          <p className="text-muted">Select an assignment above to evaluate student code projects.</p>
        </div>
      ) : submissions.length === 0 ? (
        <div className="text-center py-5 custom-card border bg-white mt-4">
          <i className="bi bi-hourglass display-3 text-muted mb-3"></i>
          <h3 className="fw-bold">Awaiting Student Submissions</h3>
          <p className="text-muted">No student enrolled has uploaded code files for this assignment yet.</p>
        </div>
      ) : (
        <div className="custom-card border p-4">
          <h5 className="fw-bold text-dark mb-4">Submissions Log</h5>
          <div className="table-responsive">
            <table className="table table-hover border mb-0">
              <thead className="table-light">
                <tr>
                  <th>Student</th>
                  <th>Submitted Date</th>
                  <th>Student Notes</th>
                  <th>Attachment</th>
                  <th>Grade</th>
                  <th className="text-end">Actions</th>
                </tr>
              </thead>
              <tbody>
                {submissions.map((sub) => (
                  <tr key={sub._id}>
                    <td className="align-middle">
                      <span className="fw-bold text-dark">{sub.student?.name}</span>
                      <p className="small text-muted mb-0">{sub.student?.email}</p>
                    </td>
                    <td className="align-middle text-muted small">
                      {new Date(sub.submittedAt).toLocaleDateString(undefined, {
                        month: 'short',
                        day: 'numeric',
                        year: 'numeric'
                      })}
                    </td>
                    <td className="align-middle text-muted small" style={{ maxWidth: '250px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                      {sub.submissionText || <span className="text-muted italic">No text notes</span>}
                    </td>
                    <td className="align-middle">
                      {sub.fileUrl ? (
                        <a 
                          href={`http://localhost:5000${sub.fileUrl}`} 
                          target="_blank" 
                          rel="noopener noreferrer" 
                          className="btn btn-outline-dark btn-sm text-nowrap"
                        >
                          <i className="bi bi-file-earmark-pdf me-1"></i> Open Project
                        </a>
                      ) : (
                        <span className="text-muted small italic">No file attachment</span>
                      )}
                    </td>
                    <td className="align-middle">
                      {sub.status === 'graded' ? (
                        <span className="badge bg-success">
                          {sub.marksObtained} / {getSelectedAssignmentMaxMarks()}
                        </span>
                      ) : (
                        <span className="badge bg-warning text-dark">Pending Grading</span>
                      )}
                    </td>
                    <td className="align-middle text-end">
                      <button 
                        onClick={() => openGradingModal(sub)} 
                        className={`btn btn-sm ${sub.status === 'graded' ? 'btn-outline-dark' : 'btn-brand-primary'}`}
                      >
                        {sub.status === 'graded' ? 'Modify Grade' : 'Assign Score'}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Grading Form Modal */}
      {activeSubmission && (
        <div className="modal fade show d-block" tabIndex="-1" style={{ backgroundColor: 'rgba(0,0,0,0.5)', zIndex: 1060 }}>
          <div className="modal-dialog modal-dialog-centered">
            <div className="modal-content border-0 shadow">
              <div className="modal-header bg-dark text-white">
                <h5 className="modal-title fw-bold">Evaluate Submission</h5>
                <button 
                  type="button" 
                  className="btn-close btn-close-white" 
                  onClick={() => setActiveSubmission(null)}
                ></button>
              </div>
              <form onSubmit={handleGradeSubmit}>
                <div className="modal-body">
                  <h6 className="fw-bold mb-1">Student: {activeSubmission.student?.name}</h6>
                  <p className="text-muted small mb-3">Assignment: {activeSubmission.assignment?.title || 'Course Project'}</p>

                  <div className="mb-3">
                    <label htmlFor="gradeScore" className="form-label fw-semibold">
                      Marks Obtained (Max: {getSelectedAssignmentMaxMarks()})
                    </label>
                    <input 
                      type="number" 
                      id="gradeScore" 
                      className="form-control" 
                      required
                      min="0"
                      max={getSelectedAssignmentMaxMarks()}
                      value={marksObtained}
                      onChange={(e) => setMarksObtained(e.target.value)}
                    />
                  </div>

                  <div className="mb-3">
                    <label htmlFor="gradeFeedback" className="form-label fw-semibold">Evaluator Feedback Comments</label>
                    <textarea 
                      id="gradeFeedback" 
                      rows="4" 
                      className="form-control" 
                      placeholder="Add detailed grading feedback or recommendations..."
                      value={feedback}
                      onChange={(e) => setFeedback(e.target.value)}
                    ></textarea>
                  </div>
                </div>
                <div className="modal-footer bg-light">
                  <button type="button" className="btn btn-outline-secondary" onClick={() => setActiveSubmission(null)}>Cancel</button>
                  <button 
                    type="submit" 
                    className="btn btn-brand-primary px-4"
                    disabled={savingGrade}
                  >
                    {savingGrade ? 'Saving...' : 'Submit Evaluation'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default StudentEvaluations;
