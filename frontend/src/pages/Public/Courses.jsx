import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../../utils/api';
import { useAuth } from '../../context/AuthContext';
import { CardSkeleton } from '../../components/LoadingSkeleton';
import Toast from '../../components/Toast';

const Courses = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [keyword, setKeyword] = useState('');
  const [searchVal, setSearchVal] = useState('');
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);
  const [toastMsg, setToastMsg] = useState('');
  const [toastType, setToastType] = useState('success');

  const fetchCourses = async () => {
    setLoading(true);
    try {
      const { data } = await api.get(`/courses?page=${page}&keyword=${searchVal}`);
      setCourses(data.courses);
      setPages(data.pages);
    } catch (error) {
      console.error(error);
      setToastMsg(error.response?.data?.message || 'Error fetching courses');
      setToastType('error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCourses();
  }, [page, searchVal]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    setPage(1);
    setSearchVal(keyword);
  };

  const handleEnroll = async (courseId) => {
    if (!user) {
      navigate('/login');
      return;
    }
    if (user.role !== 'student') {
      setToastMsg('Only students can enroll in courses');
      setToastType('error');
      return;
    }

    try {
      const { data } = await api.post(`/courses/${courseId}/enroll`);
      setToastMsg(data.message || 'Successfully enrolled!');
      setToastType('success');
      // Refetch to update UI state
      fetchCourses();
    } catch (error) {
      setToastMsg(error.response?.data?.message || 'Enrollment failed');
      setToastType('error');
    }
  };

  const isEnrolled = (course) => {
    if (!user || user.role !== 'student') return false;
    return course.studentsEnrolled?.includes(user._id);
  };

  return (
    <div className="container py-5">
      {toastMsg && (
        <div className="toast-container-custom">
          <Toast message={toastMsg} type={toastType} onClose={() => setToastMsg('')} />
        </div>
      )}

      <div className="d-flex flex-column flex-md-row justify-content-between align-items-md-center mb-5 gap-3">
        <div>
          <h1 className="fw-bold mb-1">Browse Courses</h1>
          <p className="text-muted">Acquire career-ready skills from experienced trainers.</p>
        </div>
        <form onSubmit={handleSearchSubmit} className="d-flex" style={{ maxWidth: '400px' }}>
          <input
            type="search"
            placeholder="Search courses..."
            className="form-control me-2"
            value={keyword}
            onChange={(e) => setKeyword(e.target.value)}
          />
          <button type="submit" className="btn btn-brand-primary">Search</button>
        </form>
      </div>

      {loading ? (
        <div className="row g-4">
          {[1, 2, 3, 4, 5, 6].map(idx => (
            <div key={idx} className="col-md-4">
              <CardSkeleton />
            </div>
          ))}
        </div>
      ) : courses.length === 0 ? (
        <div className="text-center py-5">
          <i className="bi bi-journal-x display-3 text-muted mb-3"></i>
          <h3 className="fw-bold">No Courses Found</h3>
          <p className="text-muted">Try adjusting your search criteria or explore later.</p>
        </div>
      ) : (
        <>
          <div className="row g-4">
            {courses.map((course) => (
              <div key={course._id} className="col-md-4">
                <div className="custom-card border h-100 d-flex flex-column justify-content-between">
                  <div>
                    <span className="badge bg-secondary mb-2">MERN Module</span>
                    <h4 className="fw-bold text-dark">{course.title}</h4>
                    <p className="text-muted small mb-4" style={{ display: '-webkit-box', WebkitLineClamp: 3, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
                      {course.description}
                    </p>
                  </div>
                  
                  <div className="border-top pt-3 mt-3">
                    <div className="d-flex justify-content-between align-items-center mb-3">
                      <div className="small text-muted">
                        <i className="bi bi-person-badge-fill me-1"></i>
                        {course.trainer?.name || 'Instructor'}
                      </div>
                      <div className="small text-muted">
                        <i className="bi bi-people-fill me-1"></i>
                        {course.studentsEnrolled?.length || 0} Enrolled
                      </div>
                    </div>
                    <div className="d-grid gap-2">
                      {isEnrolled(course) ? (
                        <button 
                          className="btn btn-success btn-sm w-100" 
                          onClick={() => navigate(`/student/courses`)}
                        >
                          <i className="bi bi-check-circle me-1"></i> Enrolled - Open Space
                        </button>
                      ) : (
                        <div className="d-flex gap-2">
                          <button 
                            className="btn btn-outline-primary btn-sm flex-grow-1"
                            onClick={() => {
                              if (!user) navigate('/login');
                              else navigate(user.role === 'student' ? `/student/courses` : `/${user.role}/courses`); // Fallback
                            }}
                          >
                            View Materials
                          </button>
                          {user?.role === 'student' && (
                            <button 
                              className="btn btn-brand-primary btn-sm px-3" 
                              onClick={() => handleEnroll(course._id)}
                            >
                              Enroll
                            </button>
                          )}
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Pagination Controls */}
          {pages > 1 && (
            <nav className="mt-5 d-flex justify-content-center">
              <ul className="pagination">
                <li className={`page-item ${page === 1 ? 'disabled' : ''}`}>
                  <button className="page-item page-link" onClick={() => setPage(p => Math.max(1, p - 1))}>Previous</button>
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
        </>
      )}
    </div>
  );
};

export default Courses;
