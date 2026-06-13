import React, { useState, useEffect } from 'react';
import api from '../../utils/api';
import { ListSkeleton } from '../../components/LoadingSkeleton';
import Toast from '../../components/Toast';

const ManageAssignments = () => {
  const [courses, setCourses] = useState([]);
  const [selectedCourseId, setSelectedCourseId] = useState('');
  const [assignments, setAssignments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadingAssignments, setLoadingAssignments] = useState(false);
  const [toastMsg, setToastMsg] = useState('');
  const [toastType, setToastType] = useState('success');

  // Modal control states
  const [showAssignModal, setShowAssignModal] = useState(false);
  const [isEditMode, setIsEditMode] = useState(false);
  const [activeAssignId, setActiveAssignId] = useState('');
  
  // Form input fields
  const [assignTitle, setAssignTitle] = useState('');
  const [assignDescription, setAssignDescription] = useState('');
  const [assignDueDate, setAssignDueDate] = useState('');
  const [assignMaxMarks, setAssignMaxMarks] = useState(100);

  const fetchTrainerCourses = async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/courses/my/created');
      setCourses(data);
      if (data.length > 0) {
        const defaultId = data[0]._id;
        setSelectedCourseId(defaultId);
        fetchAssignmentsForCourse(defaultId);
      }
    } catch (error) {
      console.error(error);
      setToastMsg('Failed to load trainer courses');
      setToastType('error');
    } finally {
      setLoading(false);
    }
  };

  const fetchAssignmentsForCourse = async (courseId) => {
    setLoadingAssignments(true);
    try {
      const { data } = await api.get(`/assignments/course/${courseId}`);
      setAssignments(data);
    } catch (error) {
      console.error(error);
      setToastMsg('Failed to load assignments');
      setToastType('error');
    } finally {
      setLoadingAssignments(false);
    }
  };

  useEffect(() => {
    fetchTrainerCourses();
  }, []);

  const handleCourseChange = (e) => {
    const courseId = e.target.value;
    setSelectedCourseId(courseId);
    if (courseId) {
      fetchAssignmentsForCourse(courseId);
    } else {
      setAssignments([]);
    }
  };

  const handleOpenCreateModal = () => {
    if (!selectedCourseId) {
      setToastMsg('Please create a course first before building assignments');
      setToastType('error');
      return;
    }
    setIsEditMode(false);
    setActiveAssignId('');
    setAssignTitle('');
    setAssignDescription('');
    setAssignDueDate('');
    setAssignMaxMarks(100);
    setShowAssignModal(true);
  };

  const handleOpenEditModal = (assign) => {
    setIsEditMode(true);
    setActiveAssignId(assign._id);
    setAssignTitle(assign.title);
    setAssignDescription(assign.description);
    // Format date string to match input requirement yyyy-MM-ddThh:mm
    const date = new Date(assign.dueDate);
    const formattedDate = date.toISOString().slice(0, 16);
    setAssignDueDate(formattedDate);
    setAssignMaxMarks(assign.maxMarks);
    setShowAssignModal(true);
  };

  const handleAssignSubmit = async (e) => {
    e.preventDefault();
    if (!assignTitle || !assignDescription || !assignDueDate || !assignMaxMarks) {
      setToastMsg('Please fill in all assignment fields');
      setToastType('error');
      return;
    }

    const payload = {
      title: assignTitle,
      description: assignDescription,
      courseId: selectedCourseId,
      dueDate: new Date(assignDueDate),
      maxMarks: assignMaxMarks
    };

    try {
      if (isEditMode) {
        await api.put(`/assignments/${activeAssignId}`, payload);
        setToastMsg('Assignment updated successfully!');
      } else {
        await api.post('/assignments', payload);
        setToastMsg('Assignment published successfully!');
      }
      setToastType('success');
      setShowAssignModal(false);
      fetchAssignmentsForCourse(selectedCourseId);
    } catch (error) {
      console.error(error);
      setToastMsg(error.response?.data?.message || 'Action failed');
      setToastType('error');
    }
  };

  const handleDeleteAssign = async (assignId) => {
    if (!window.confirm('Are you sure you want to delete this assignment and all student submissions?')) return;

    try {
      const { data } = await api.delete(`/assignments/${assignId}`);
      setToastMsg(data.message || 'Assignment removed successfully');
      setToastType('success');
      fetchAssignmentsForCourse(selectedCourseId);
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
          <h1 className="fw-bold h2 mb-1">Manage Assignments</h1>
          <p className="text-muted mb-0">Publish project requirements, define deadlines, and manage homework items.</p>
        </div>

        <div className="d-flex align-items-center gap-3">
          <div className="d-flex align-items-center gap-2" style={{ maxWidth: '250px' }}>
            <label htmlFor="courseSelect" className="small text-nowrap fw-semibold text-muted">Course:</label>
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
          <button 
            className="btn btn-brand-primary btn-sm px-3" 
            onClick={handleOpenCreateModal}
            disabled={loading}
          >
            <i className="bi bi-plus-circle me-1"></i> Add Assignment
          </button>
        </div>
      </div>

      {loadingAssignments ? (
        <ListSkeleton rows={3} />
      ) : assignments.length === 0 ? (
        <div className="text-center py-5 custom-card border bg-white mt-4">
          <i className="bi bi-journal-check display-3 text-muted mb-3"></i>
          <h3 className="fw-bold">No Active Assignments</h3>
          <p className="text-muted mb-4">Click "Add Assignment" above to assign coursework tasks for this syllabus.</p>
        </div>
      ) : (
        <div className="custom-card border p-4">
          <h5 className="fw-bold text-dark mb-4">Assignments Checklist</h5>
          <div className="table-responsive">
            <table className="table table-hover border mb-0">
              <thead className="table-light">
                <tr>
                  <th>Assignment Title</th>
                  <th>Maximum Marks</th>
                  <th>Deadline Date</th>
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
                        onClick={() => handleOpenEditModal(assign)} 
                        className="btn btn-outline-secondary btn-sm me-2"
                        title="Edit assignment"
                      >
                        <i className="bi bi-pencil"></i>
                      </button>
                      <button 
                        onClick={() => handleDeleteAssign(assign._id)} 
                        className="btn btn-outline-danger btn-sm"
                        title="Delete assignment"
                      >
                        <i className="bi bi-trash"></i>
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Add/Edit Assignment Modal */}
      {showAssignModal && (
        <div className="modal fade show d-block" tabIndex="-1" style={{ backgroundColor: 'rgba(0,0,0,0.5)', zIndex: 1060 }}>
          <div className="modal-dialog modal-dialog-centered">
            <div className="modal-content border-0 shadow">
              <div className="modal-header bg-dark text-white">
                <h5 className="modal-title fw-bold">
                  {isEditMode ? 'Edit Assignment Parameters' : 'Publish Homework Assignment'}
                </h5>
                <button 
                  type="button" 
                  className="btn-close btn-close-white" 
                  onClick={() => setShowAssignModal(false)}
                ></button>
              </div>
              <form onSubmit={handleAssignSubmit}>
                <div className="modal-body">
                  <div className="mb-3">
                    <label htmlFor="assignTitleInput" className="form-label fw-semibold">Assignment Title</label>
                    <input 
                      type="text" 
                      id="assignTitleInput" 
                      className="form-control" 
                      required 
                      value={assignTitle}
                      onChange={(e) => setAssignTitle(e.target.value)}
                    />
                  </div>

                  <div className="mb-3">
                    <label htmlFor="assignDescInput" className="form-label fw-semibold">Description / Requirements</label>
                    <textarea 
                      id="assignDescInput" 
                      rows="4" 
                      className="form-control" 
                      placeholder="Outline project instructions, milestones, or link references..."
                      required 
                      value={assignDescription}
                      onChange={(e) => setAssignDescription(e.target.value)}
                    ></textarea>
                  </div>

                  <div className="row g-3 mb-2">
                    <div className="col-md-6">
                      <label htmlFor="assignDueInput" className="form-label fw-semibold">Due Date &amp; Time</label>
                      <input 
                        type="datetime-local" 
                        id="assignDueInput" 
                        className="form-control" 
                        required 
                        value={assignDueDate}
                        onChange={(e) => setAssignDueDate(e.target.value)}
                      />
                    </div>
                    <div className="col-md-6">
                      <label htmlFor="assignMarksInput" className="form-label fw-semibold">Maximum Marks</label>
                      <input 
                        type="number" 
                        id="assignMarksInput" 
                        className="form-control" 
                        min="10" 
                        max="1000" 
                        required 
                        value={assignMaxMarks}
                        onChange={(e) => setAssignMaxMarks(parseInt(e.target.value))}
                      />
                    </div>
                  </div>
                </div>
                <div className="modal-footer bg-light">
                  <button type="button" className="btn btn-outline-secondary" onClick={() => setShowAssignModal(false)}>Cancel</button>
                  <button type="submit" className="btn btn-brand-primary px-4">Publish</button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ManageAssignments;
