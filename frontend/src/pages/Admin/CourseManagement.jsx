import React, { useState, useEffect } from 'react';
import api from '../../utils/api';
import { ListSkeleton } from '../../components/LoadingSkeleton';
import Toast from '../../components/Toast';

const CourseManagement = () => {
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);
  const [toastMsg, setToastMsg] = useState('');
  const [toastType, setToastType] = useState('success');

  const fetchCourses = async () => {
    setLoading(true);
    try {
      const { data } = await api.get(`/courses?page=${page}`);
      setCourses(data.courses);
      setPages(data.pages);
    } catch (error) {
      console.error(error);
      setToastMsg('Failed to load courses directory');
      setToastType('error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCourses();
  }, [page]);

  const handleDeleteCourse = async (courseId) => {
    if (!window.confirm('Are you sure you want to delete this course? This action is irreversible.')) return;

    try {
      await api.delete(`/courses/${courseId}`);
      setToastMsg('Course deleted successfully!');
      setToastType('success');
      fetchCourses();
    } catch (error) {
      console.error(error);
      setToastMsg(error.response?.data?.message || 'Failed to delete course');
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

      <div className="mb-4">
        <h1 className="fw-bold h2 mb-1">Courses Catalog Audit</h1>
        <p className="text-muted">Review, inspect, or remove course entries from the global directory.</p>
      </div>

      {loading ? (
        <ListSkeleton rows={4} />
      ) : courses.length === 0 ? (
        <div className="text-center py-5 custom-card border bg-white mt-4">
          <i className="bi bi-journal-x display-3 text-muted mb-3"></i>
          <h3 className="fw-bold">No Courses Published</h3>
          <p className="text-muted">Trainers have not created any courses in the system.</p>
        </div>
      ) : (
        <div className="custom-card border p-4">
          <h5 className="fw-bold text-dark mb-4">Published Curriculums</h5>
          <div className="table-responsive">
            <table className="table table-hover border mb-0">
              <thead className="table-light">
                <tr>
                  <th>Course Name</th>
                  <th>Trainer / Owner</th>
                  <th>Enrolled Students</th>
                  <th>Course Resources</th>
                  <th className="text-end">Actions</th>
                </tr>
              </thead>
              <tbody>
                {courses.map((c) => (
                  <tr key={c._id}>
                    <td className="align-middle fw-bold text-dark">{c.title}</td>
                    <td className="align-middle">
                      <span className="fw-medium text-muted">{c.trainer?.name}</span>
                      <p className="small text-muted mb-0" style={{ fontSize: '0.75rem' }}>{c.trainer?.email}</p>
                    </td>
                    <td className="align-middle">
                      <span className="badge bg-secondary font-monospace">{c.studentsEnrolled?.length || 0} Students</span>
                    </td>
                    <td className="align-middle">
                      <span className="badge bg-light text-dark border font-monospace">{c.materials?.length || 0} Resource items</span>
                    </td>
                    <td className="align-middle text-end">
                      <button 
                        onClick={() => handleDeleteCourse(c._id)} 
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

          {/* Pagination */}
          {pages > 1 && (
            <nav className="mt-4 d-flex justify-content-center">
              <ul className="pagination pagination-sm mb-0">
                <li className={`page-item ${page === 1 ? 'disabled' : ''}`}>
                  <button className="page-item page-link" onClick={() => setPage(p => Math.max(1, p - 1))}>Prev</button>
                </li>
                {Array.from({ length: pages }).map((_, idx) => (
                  <li key={idx} className={`page-item ${page === idx + 1 ? 'active' : ''}`}>
                    <button className="page-item page-link" onClick={() => setPage(idx + 1)}>{idx + 1}</button>
                  </li>
                ))}
                <li className={`page-item ${page === pages ? 'disabled' : ''}`}>
                  <button className="page-item page-link" onClick={() => setPage(p => Math.min(pages, p + 1))}>Next</button>
                </li>
              </ul>
            </nav>
          )}
        </div>
      )}
    </div>
  );
};

export default CourseManagement;
