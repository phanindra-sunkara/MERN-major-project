import React, { useState, useEffect } from 'react';
import api from '../../utils/api';
import { CardSkeleton, ListSkeleton } from '../../components/LoadingSkeleton';
import Toast from '../../components/Toast';

const MyCourses = () => {
  const [courses, setCourses] = useState([]);
  const [selectedCourse, setSelectedCourse] = useState(null);
  const [assignments, setAssignments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadingDetails, setLoadingDetails] = useState(false);
  const [toastMsg, setToastMsg] = useState('');
  const [toastType, setToastType] = useState('success');

  const fetchEnrolledCourses = async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/courses/my/enrolled');
      setCourses(data);
      if (data.length > 0) {
        // Auto select first course
        handleSelectCourse(data[0]);
      }
    } catch (error) {
      console.error(error);
      setToastMsg('Error loading your courses');
      setToastType('error');
    } finally {
      setLoading(false);
    }
  };

  const handleSelectCourse = async (course) => {
    setSelectedCourse(course);
    setLoadingDetails(true);
    try {
      const { data } = await api.get(`/assignments/course/${course._id}`);
      setAssignments(data);
    } catch (error) {
      console.error(error);
      setToastMsg('Failed to load course assignments');
      setToastType('error');
    } finally {
      setLoadingDetails(false);
    }
  };

  useEffect(() => {
    fetchEnrolledCourses();
  }, []);

  return (
    <div className="container-fluid px-0">
      {toastMsg && (
        <div className="toast-container-custom">
          <Toast message={toastMsg} type={toastType} onClose={() => setToastMsg('')} />
        </div>
      )}

      <div className="mb-4">
        <h1 className="fw-bold h2 mb-1">My Learning Space</h1>
        <p className="text-muted">Access lectures, review notes, and check code project deadlines.</p>
      </div>

      {loading ? (
        <div className="row g-4">
          <div className="col-md-4">
            <ListSkeleton rows={3} />
          </div>
          <div className="col-md-8">
            <CardSkeleton />
          </div>
        </div>
      ) : courses.length === 0 ? (
        <div className="text-center py-5 custom-card border bg-white mt-4">
          <i className="bi bi-journal-plus display-3 text-muted mb-3"></i>
          <h3 className="fw-bold">No Enrolled Courses</h3>
          <p className="text-muted mb-4">Go to the main course catalog to enroll and start learning.</p>
          <a href="/courses" className="btn btn-brand-primary">Browse Course Directory</a>
        </div>
      ) : (
        <div className="row g-4">
          {/* Left Panel: Course Navigation Directory */}
          <div className="col-md-4">
            <h5 className="fw-bold text-dark mb-3">Enrolled Curriculums</h5>
            <div className="list-group shadow-sm">
              {courses.map((course) => (
                <button
                  key={course._id}
                  type="button"
                  className={`list-group-item list-group-item-action border p-3 text-start ${
                    selectedCourse?._id === course._id ? 'active bg-primary text-white border-primary' : ''
                  }`}
                  onClick={() => handleSelectCourse(course)}
                >
                  <h6 className="fw-bold mb-1">{course.title}</h6>
                  <p className={`small mb-0 ${selectedCourse?._id === course._id ? 'text-white-50' : 'text-muted'}`}>
                    Trainer: {course.trainer?.name}
                  </p>
                </button>
              ))}
            </div>
          </div>

          {/* Right Panel: Course Classroom Materials & Assignments */}
          <div className="col-md-8">
            {selectedCourse && (
              <div className="custom-card border p-4">
                <span className="badge bg-primary mb-2">Active Classroom</span>
                <h2 className="fw-bold text-dark mb-2">{selectedCourse.title}</h2>
                <p className="text-muted mb-4">{selectedCourse.description}</p>

                {/* Materials Shelf */}
                <h4 className="fw-bold text-dark mb-3 border-bottom pb-2">Course Material Shelf</h4>
                {selectedCourse.materials?.length === 0 ? (
                  <div className="alert alert-secondary p-3 mb-4" role="alert">
                    <i className="bi bi-info-circle-fill me-2"></i> No learning resources uploaded yet. Check back soon!
                  </div>
                ) : (
                  <div className="row g-3 mb-5">
                    {selectedCourse.materials?.map((mat, idx) => (
                      <div key={idx} className="col-md-6">
                        <div className="p-3 border rounded bg-light h-100 d-flex flex-column justify-content-between">
                          <div>
                            <div className="d-flex align-items-center gap-2 mb-2">
                              <i className={`bi fs-4 ${
                                mat.fileType === 'pdf' ? 'bi-file-pdf text-danger' : 
                                mat.fileType === 'video' ? 'bi-play-btn-fill text-primary' : 'bi-file-text text-secondary'
                              }`}></i>
                              <span className="fw-bold text-dark text-truncate small">{mat.title}</span>
                            </div>
                            <span className="badge bg-secondary mb-3 text-uppercase font-monospace" style={{ fontSize: '0.7rem' }}>
                              {mat.fileType} Resource
                            </span>
                          </div>

                          {/* Media Player or Download Option */}
                          <div>
                            {mat.fileType === 'video' ? (
                              <div className="mt-2">
                                <video 
                                  src={mat.fileUrl.startsWith('http') ? mat.fileUrl : `http://localhost:5000${mat.fileUrl}`} 
                                  controls 
                                  className="w-100 border rounded mb-2 bg-dark"
                                  style={{ maxHeight: '150px' }}
                                />
                                <a 
                                  href={mat.fileUrl.startsWith('http') ? mat.fileUrl : `http://localhost:5000${mat.fileUrl}`}
                                  target="_blank" 
                                  rel="noopener noreferrer" 
                                  className="btn btn-outline-dark btn-sm w-100 mt-1"
                                >
                                  Open in New Tab
                                </a>
                              </div>
                            ) : (
                              <a 
                                href={mat.fileUrl.startsWith('http') ? mat.fileUrl : `http://localhost:5000${mat.fileUrl}`} 
                                target="_blank"
                                rel="noopener noreferrer"
                                className="btn btn-outline-dark btn-sm w-100"
                              >
                                <i className="bi bi-download me-1"></i> Open &amp; Download Resource
                              </a>
                            )}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                {/* Course Assignments Panel */}
                <h4 className="fw-bold text-dark mb-3 border-bottom pb-2">Academic Assignments Checklist</h4>
                {loadingDetails ? (
                  <ListSkeleton rows={2} />
                ) : assignments.length === 0 ? (
                  <div className="alert alert-light border p-3" role="alert">
                    <i className="bi bi-check-circle-fill text-success me-2"></i> No active homework assignments published for this module.
                  </div>
                ) : (
                  <div className="table-responsive">
                    <table className="table table-hover border">
                      <thead className="table-light">
                        <tr>
                          <th>Assignment Name</th>
                          <th>Due Date</th>
                          <th>Max Marks</th>
                          <th className="text-end">Actions</th>
                        </tr>
                      </thead>
                      <tbody>
                        {assignments.map((assign) => (
                          <tr key={assign._id}>
                            <td className="align-middle">
                              <span className="fw-semibold">{assign.title}</span>
                            </td>
                            <td className="align-middle text-muted small">
                              {new Date(assign.dueDate).toLocaleDateString(undefined, {
                                month: 'short',
                                day: 'numeric',
                                year: 'numeric'
                              })}
                            </td>
                            <td className="align-middle">
                              <span className="badge bg-secondary font-monospace">{assign.maxMarks} Marks</span>
                            </td>
                            <td className="align-middle text-end">
                              <a href="/student/assignments" className="btn btn-outline-primary btn-sm px-3">
                                Submission Space
                              </a>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default MyCourses;
