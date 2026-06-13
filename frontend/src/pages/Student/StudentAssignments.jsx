import React, { useState, useEffect } from 'react';
import api from '../../utils/api';
import { ListSkeleton } from '../../components/LoadingSkeleton';
import Toast from '../../components/Toast';

const StudentAssignments = () => {
  const [enrolledCourses, setEnrolledCourses] = useState([]);
  const [selectedCourseId, setSelectedCourseId] = useState('');
  const [assignments, setAssignments] = useState([]);
  const [submissions, setSubmissions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [toastMsg, setToastMsg] = useState('');
  const [toastType, setToastType] = useState('success');

  // Modal Submission State
  const [activeAssignment, setActiveAssignment] = useState(null);
  const [submissionText, setSubmissionText] = useState('');
  const [submissionFile, setSubmissionFile] = useState(null);

  const fetchData = async () => {
    setLoading(true);
    try {
      // 1. Get enrolled courses
      const { data: coursesData } = await api.get('/courses/my/enrolled');
      setEnrolledCourses(coursesData);
      
      // 2. Get student submissions
      const { data: subsData } = await api.get('/assignments/my/submissions');
      setSubmissions(subsData);

      if (coursesData.length > 0) {
        const defaultCourseId = coursesData[0]._id;
        setSelectedCourseId(defaultCourseId);
        // Fetch assignments for default course
        const { data: assignData } = await api.get(`/assignments/course/${defaultCourseId}`);
        setAssignments(assignData);
      }
    } catch (error) {
      console.error(error);
      setToastMsg('Error loading assignment records');
      setToastType('error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleCourseChange = async (e) => {
    const courseId = e.target.value;
    setSelectedCourseId(courseId);
    if (!courseId) {
      setAssignments([]);
      return;
    }
    setLoading(true);
    try {
      const { data } = await api.get(`/assignments/course/${courseId}`);
      setAssignments(data);
    } catch (error) {
      console.error(error);
      setToastMsg('Error fetching course assignments');
      setToastType('error');
    } finally {
      setLoading(false);
    }
  };

  const openSubmitModal = (assignment) => {
    // Check if already submitted & graded
    const sub = getSubmissionForAssignment(assignment._id);
    if (sub && sub.status === 'graded') {
      setToastMsg('Assignment is already graded and cannot be resubmitted.');
      setToastType('error');
      return;
    }
    setActiveAssignment(assignment);
    setSubmissionText(sub ? sub.submissionText : '');
    setSubmissionFile(null);
  };

  const getSubmissionForAssignment = (assignId) => {
    return submissions.find(s => s.assignment?._id === assignId || s.assignment === assignId);
  };

  const handleFormSubmit = async (e) => {
    e.preventDefault();
    if (!activeAssignment) return;

    setSubmitting(true);
    try {
      const config = {
        headers: {
          'Content-Type': 'multipart/form-data'
        }
      };

      const formData = new FormData();
      formData.append('submissionText', submissionText);
      if (submissionFile) {
        formData.append('submissionFile', submissionFile);
      }

      await api.post(`/assignments/${activeAssignment._id}/submit`, formData, config);
      
      setToastMsg('Project submitted successfully!');
      setToastType('success');
      
      // Close modal
      setActiveAssignment(null);
      setSubmissionText('');
      setSubmissionFile(null);

      // Refetch submissions
      const { data: subsData } = await api.get('/assignments/my/submissions');
      setSubmissions(subsData);
    } catch (error) {
      console.error(error);
      setToastMsg(error.response?.data?.message || 'Submission upload failed');
      setToastType('error');
    } finally {
      setSubmitting(false);
    }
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
          <h1 className="fw-bold h2 mb-1">My Assignments</h1>
          <p className="text-muted mb-0">Submit assignments, check grades, and read trainer feedback.</p>
        </div>
        
        {/* Course Filter Dropdown */}
        <div className="d-flex align-items-center gap-2" style={{ maxWidth: '300px' }}>
          <label htmlFor="courseSelect" className="small text-nowrap fw-semibold text-muted">Select Course:</label>
          <select
            id="courseSelect"
            className="form-select"
            value={selectedCourseId}
            onChange={handleCourseChange}
          >
            {enrolledCourses.map(c => (
              <option key={c._id} value={c._id}>{c.title}</option>
            ))}
          </select>
        </div>
      </div>

      {loading ? (
        <ListSkeleton rows={3} />
      ) : assignments.length === 0 ? (
        <div className="text-center py-5 custom-card border bg-white">
          <i className="bi bi-journal-check display-3 text-muted mb-3"></i>
          <h3 className="fw-bold">No Assignments Found</h3>
          <p className="text-muted">No assignments have been published for this course yet.</p>
        </div>
      ) : (
        <div className="row g-4">
          {assignments.map((assign) => {
            const sub = getSubmissionForAssignment(assign._id);
            return (
              <div key={assign._id} className="col-md-6">
                <div className="custom-card border h-100 p-4 d-flex flex-column justify-content-between">
                  <div>
                    <div className="d-flex justify-content-between align-items-start mb-2">
                      <h4 className="fw-bold text-dark mb-0 h5">{assign.title}</h4>
                      <span className="badge bg-secondary font-monospace">{assign.maxMarks} Max Marks</span>
                    </div>
                    <p className="text-muted small mb-3">{assign.description}</p>

                    <div className="text-muted small mb-3">
                      <i className="bi bi-calendar-event me-2"></i>
                      Due: {new Date(assign.dueDate).toLocaleDateString(undefined, {
                        weekday: 'short',
                        month: 'short',
                        day: 'numeric',
                        year: 'numeric',
                        hour: '2-digit',
                        minute: '2-digit'
                      })}
                    </div>
                  </div>

                  <div className="border-top pt-3 mt-3">
                    <div className="d-flex justify-content-between align-items-center">
                      <div>
                        <span className="small text-muted d-block">Submission Status:</span>
                        {sub ? (
                          sub.status === 'graded' ? (
                            <span className="badge bg-success">
                              Graded: {sub.marksObtained} / {assign.maxMarks}
                            </span>
                          ) : (
                            <span className="badge bg-warning text-dark">Submitted - Pending Grade</span>
                          )
                        ) : (
                          <span className="badge bg-danger">Not Submitted</span>
                        )}
                      </div>

                      <button
                        className={`btn btn-sm ${sub ? 'btn-outline-dark' : 'btn-brand-primary'}`}
                        onClick={() => openSubmitModal(assign)}
                        disabled={sub && sub.status === 'graded'}
                      >
                        {sub ? 'Update Submission' : 'Submit Project'}
                      </button>
                    </div>

                    {sub && sub.feedback && (
                      <div className="mt-3 p-3 bg-light rounded border-start border-3 border-info">
                        <span className="fw-bold small text-info d-block">Trainer Feedback:</span>
                        <p className="small text-muted mb-0 font-italic">"{sub.feedback}"</p>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Submission Modal Form */}
      {activeAssignment && (
        <div className="modal fade show d-block" tabIndex="-1" style={{ backgroundColor: 'rgba(0,0,0,0.5)', zIndex: 1060 }}>
          <div className="modal-dialog modal-dialog-centered">
            <div className="modal-content border-0 shadow">
              <div className="modal-header bg-dark text-white">
                <h5 className="modal-title fw-bold">Submit Assignment</h5>
                <button 
                  type="button" 
                  className="btn-close btn-close-white" 
                  onClick={() => setActiveAssignment(null)}
                  aria-label="Close"
                ></button>
              </div>
              <form onSubmit={handleFormSubmit}>
                <div className="modal-body">
                  <h6 className="fw-bold mb-1">{activeAssignment.title}</h6>
                  <p className="text-muted small mb-4">{activeAssignment.description}</p>

                  <div className="mb-3">
                    <label htmlFor="subText" className="form-label fw-semibold">Submission Notes / Link</label>
                    <textarea
                      id="subText"
                      rows="3"
                      className="form-control"
                      placeholder="Add any project details or Git URL references..."
                      value={submissionText}
                      onChange={(e) => setSubmissionText(e.target.value)}
                    ></textarea>
                  </div>

                  <div className="mb-3">
                    <label htmlFor="subFile" className="form-label fw-semibold">Upload File (PDF/Zip/Docs)</label>
                    <input
                      type="file"
                      id="subFile"
                      className="form-control"
                      onChange={(e) => setSubmissionFile(e.target.files[0])}
                    />
                    <span className="text-muted small font-monospace">Max size: 50MB</span>
                  </div>
                </div>
                <div className="modal-footer bg-light">
                  <button 
                    type="button" 
                    className="btn btn-outline-secondary" 
                    onClick={() => setActiveAssignment(null)}
                  >
                    Cancel
                  </button>
                  <button 
                    type="submit" 
                    className="btn btn-brand-primary px-4"
                    disabled={submitting}
                  >
                    {submitting ? (
                      <>
                        <span className="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span>
                        Uploading...
                      </>
                    ) : (
                      'Submit'
                    )}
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

export default StudentAssignments;
