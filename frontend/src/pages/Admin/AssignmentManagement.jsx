import React, { useState, useEffect } from 'react';
import api from '../../utils/api';
import { ListSkeleton } from '../../components/LoadingSkeleton';
import Toast from '../../components/Toast';

const AssignmentManagement = () => {
  const [courses, setCourses] = useState([]);
  const [selectedCourseId, setSelectedCourseId] = useState('');
  const [assignments, setAssignments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadingAssign, setLoadingAssign] = useState(false);
  const [toastMsg, setToastMsg] = useState('');
  const [toastType, setToastType] = useState('success');

  const fetchCourses = async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/courses?limit=100'); // Load all courses
      setCourses(data.courses);
      if (data.courses.length > 0) {
        setSelectedCourseId(data.courses[0]._id);
        fetchAssignments(data.courses[0]._id);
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
    setLoadingAssign(true);
    try {
      const { data } = await api.get(`/assignments/course/${courseId}`);
      setAssignments(data);
    } catch (error) {
      console.error(error);
      setToastMsg('Failed to fetch assignments');
      setToastType('error');
    } finally {
      setLoadingAssign(false);
    }
  };

  useEffect(() => {
    fetchCourses();
  }, []);

  const handleCourseChange = (e) => {
    const courseId = e.target.value;
    setSelectedCourseId(courseId);
    if (courseId) {
      fetchAssignments(courseId);
    } else {
      setAssignments([]);
    }
  };

  const handleDeleteAssignment = async (assignId) => {
    if (!window.confirm('Are you sure you want to delete this assignment and all submissions?')) return;

    try {
      await api.delete(`/assignments/${assignId}`);
      setToastMsg('Assignment removed successfully!');
      setToastType('success');
      fetchAssignments(selectedCourseId);
    } catch (error) {
      console.error(error);
      setToastMsg(error.response?.data?.message || 'Failed to remove assignment');
      setToastType('error');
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
          <h1 className="fw-bold h2 mb-1">Assignments Manager</h1>
          <p className="text-muted mb-0">Audit assignments, monitor due dates, and remove expired files.</p>
        </div>

        <div className="d-flex align-items-center gap-2" style={{ minWidth: '250px' }}>
          <label htmlFor="courseSelect" className="small text-nowrap fw-semibold text-muted">Filter Course:</label>
          <select
            id="courseSelect"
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
      </div>

      {loadingAssign ? (
        <ListSkeleton rows={3} />
      ) : assignments.length === 0 ? (
        <div className="text-center py-5 custom-card border bg-white mt-4">
          <i className="bi bi-journal-x display-3 text-muted mb-3"></i>
          <h3 className="fw-bold">No Assignments Found</h3>
          <p className="text-muted">No assignments have been published for this course yet.</p>
        </div>
      ) : (
        <div className="custom-card border p-4">
          <h5 className="fw-bold text-dark mb-4">Assignments List</h5>
          <div className="table-responsive">
            <table className="table table-hover border mb-0">
              <thead className="table-light">
                <tr>
                  <th>Assignment Title</th>
                  <th>Maximum Marks</th>
                  <th>Deadline</th>
                  <th className="text-end">Actions</th>
                </tr>
              </thead>
              <tbody>
                {assignments.map((assign) => (
                  <tr key={assign._id}>
                    <td className="align-middle">
                      <span className="fw-bold text-dark">{assign.title}</span>
                      <p className="text-muted small mb-0 text-truncate" style={{ maxWidth: '400px' }}>
                        {assign.description}
                      </p>
                    </td>
                    <td className="align-middle">
                      <span className="badge bg-secondary font-monospace">{assign.maxMarks} Marks</span>
                    </td>
                    <td className="align-middle text-muted small">
                      {new Date(assign.dueDate).toLocaleDateString(undefined, {
                        month: 'short',
                        day: 'numeric',
                        year: 'numeric',
                        hour: '2-digit',
                        minute: '2-digit'
                      })}
                    </td>
                    <td className="align-middle text-end">
                      <button 
                        onClick={() => handleDeleteAssignment(assign._id)} 
                        className="btn btn-outline-danger btn-sm"
                      >
                        <i className="bi bi-trash me-1"></i> Remove
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};

export default AssignmentManagement;
