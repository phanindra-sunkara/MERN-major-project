import React, { useState, useEffect } from 'react';
import api from '../../utils/api';
import { ListSkeleton } from '../../components/LoadingSkeleton';
import Toast from '../../components/Toast';

const ManageCourses = () => {
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [toastMsg, setToastMsg] = useState('');
  const [toastType, setToastType] = useState('success');

  // Modal control states
  const [showCourseModal, setShowCourseModal] = useState(false);
  const [isEditMode, setIsEditMode] = useState(false);
  const [activeCourseId, setActiveCourseId] = useState('');
  const [courseTitle, setCourseTitle] = useState('');
  const [courseDescription, setCourseDescription] = useState('');

  const [showMaterialModal, setShowMaterialModal] = useState(false);
  const [materialTitle, setMaterialTitle] = useState('');
  const [materialFileType, setMaterialFileType] = useState('pdf');
  const [materialFile, setMaterialFile] = useState(null);
  const [uploadingMaterial, setUploadingMaterial] = useState(false);

  const fetchTrainerCourses = async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/courses/my/created');
      setCourses(data);
    } catch (error) {
      console.error(error);
      setToastMsg('Failed to load courses');
      setToastType('error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTrainerCourses();
  }, []);

  const handleOpenCreateModal = () => {
    setIsEditMode(false);
    setActiveCourseId('');
    setCourseTitle('');
    setCourseDescription('');
    setShowCourseModal(true);
  };

  const handleOpenEditModal = (course) => {
    setIsEditMode(true);
    setActiveCourseId(course._id);
    setCourseTitle(course.title);
    setCourseDescription(course.description);
    setShowCourseModal(true);
  };

  const handleOpenMaterialModal = (courseId) => {
    setActiveCourseId(courseId);
    setMaterialTitle('');
    setMaterialFileType('pdf');
    setMaterialFile(null);
    setShowMaterialModal(true);
  };

  const handleCourseSubmit = async (e) => {
    e.preventDefault();
    if (!courseTitle || !courseDescription) {
      setToastMsg('Please fill in all course fields');
      setToastType('error');
      return;
    }

    try {
      if (isEditMode) {
        await api.put(`/courses/${activeCourseId}`, { title: courseTitle, description: courseDescription });
        setToastMsg('Course updated successfully!');
      } else {
        await api.post('/courses', { title: courseTitle, description: courseDescription });
        setToastMsg('Course created successfully!');
      }
      setToastType('success');
      setShowCourseModal(false);
      fetchTrainerCourses();
    } catch (error) {
      console.error(error);
      setToastMsg(error.response?.data?.message || 'Action failed');
      setToastType('error');
    }
  };

  const handleDeleteCourse = async (courseId) => {
    if (!window.confirm('Are you sure you want to delete this course and all its materials?')) return;

    try {
      const { data } = await api.delete(`/courses/${courseId}`);
      setToastMsg(data.message || 'Course removed successfully');
      setToastType('success');
      fetchTrainerCourses();
    } catch (error) {
      console.error(error);
      setToastMsg(error.response?.data?.message || 'Failed to remove course');
      setToastType('error');
    }
  };

  const handleMaterialSubmit = async (e) => {
    e.preventDefault();
    if (!materialTitle || !materialFile) {
      setToastMsg('Please provide material title and file');
      setToastType('error');
      return;
    }

    setUploadingMaterial(true);
    try {
      const config = {
        headers: {
          'Content-Type': 'multipart/form-data'
        }
      };

      const formData = new FormData();
      formData.append('title', materialTitle);
      formData.append('fileType', materialFileType);
      formData.append('material', materialFile);

      await api.post(`/courses/${activeCourseId}/material`, formData, config);
      
      setToastMsg('Learning material uploaded successfully!');
      setToastType('success');
      setShowMaterialModal(false);
      fetchTrainerCourses();
    } catch (error) {
      console.error(error);
      setToastMsg(error.response?.data?.message || 'Upload failed');
      setToastType('error');
    } finally {
      setUploadingMaterial(false);
    }
  };

  return (
    <div className="container py-2">
      {toastMsg && (
        <div className="toast-container-custom">
          <Toast message={toastMsg} type={toastType} onClose={() => setToastMsg('')} />
        </div>
      )}

      <div className="d-flex justify-content-between align-items-center mb-4">
        <div>
          <h1 className="fw-bold h2 mb-1">Course Builder</h1>
          <p className="text-muted mb-0">Build lectures, publish notes, upload instructional videos, and view student lists.</p>
        </div>
        <button className="btn btn-brand-primary" onClick={handleOpenCreateModal}>
          <i className="bi bi-plus-circle me-1"></i> Add Course
        </button>
      </div>

      {loading ? (
        <ListSkeleton rows={3} />
      ) : courses.length === 0 ? (
        <div className="text-center py-5 custom-card border bg-white mt-4">
          <i className="bi bi-journal-plus display-3 text-muted mb-3"></i>
          <h3 className="fw-bold">No Courses Created</h3>
          <p className="text-muted mb-4">Click "Add Course" above to publish your first learning module.</p>
        </div>
      ) : (
        <div className="row g-4">
          {courses.map((course) => (
            <div key={course._id} className="col-md-6">
              <div className="custom-card border h-100 d-flex flex-column justify-content-between">
                <div>
                  <div className="d-flex justify-content-between mb-2">
                    <span className="badge bg-success">Active Curriculum</span>
                    <div className="d-flex gap-2">
                      <button 
                        onClick={() => handleOpenEditModal(course)} 
                        className="btn btn-outline-secondary btn-sm border-0"
                        title="Edit course"
                      >
                        <i className="bi bi-pencil"></i>
                      </button>
                      <button 
                        onClick={() => handleDeleteCourse(course._id)} 
                        className="btn btn-outline-danger btn-sm border-0"
                        title="Delete course"
                      >
                        <i className="bi bi-trash"></i>
                      </button>
                    </div>
                  </div>
                  
                  <h4 className="fw-bold text-dark mb-1">{course.title}</h4>
                  <p className="text-muted small mb-4">{course.description}</p>
                </div>

                <div className="border-top pt-3 mt-3">
                  <div className="d-flex justify-content-between align-items-center mb-3">
                    <span className="small text-muted font-monospace">
                      <i className="bi bi-people-fill me-1"></i> {course.studentsEnrolled?.length || 0} Students
                    </span>
                    <span className="small text-muted font-monospace">
                      <i className="bi bi-journal-text me-1"></i> {course.materials?.length || 0} Materials
                    </span>
                  </div>

                  <div className="d-grid gap-2">
                    <button 
                      onClick={() => handleOpenMaterialModal(course._id)} 
                      className="btn btn-outline-primary btn-sm w-100"
                    >
                      <i className="bi bi-upload me-1"></i> Upload Resources (PDF/Video)
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Add/Edit Course Modal */}
      {showCourseModal && (
        <div className="modal fade show d-block" tabIndex="-1" style={{ backgroundColor: 'rgba(0,0,0,0.5)', zIndex: 1060 }}>
          <div className="modal-dialog modal-dialog-centered">
            <div className="modal-content border-0 shadow">
              <div className="modal-header bg-dark text-white">
                <h5 className="modal-title fw-bold">{isEditMode ? 'Edit Course Details' : 'Create Course Module'}</h5>
                <button 
                  type="button" 
                  className="btn-close btn-close-white" 
                  onClick={() => setShowCourseModal(false)}
                ></button>
              </div>
              <form onSubmit={handleCourseSubmit}>
                <div className="modal-body">
                  <div className="mb-3">
                    <label htmlFor="courseNameInput" className="form-label fw-semibold">Course Title</label>
                    <input 
                      type="text" 
                      id="courseNameInput" 
                      className="form-control" 
                      required 
                      value={courseTitle}
                      onChange={(e) => setCourseTitle(e.target.value)}
                    />
                  </div>
                  <div className="mb-3">
                    <label htmlFor="courseDescInput" className="form-label fw-semibold">Course Description</label>
                    <textarea 
                      id="courseDescInput" 
                      rows="4" 
                      className="form-control" 
                      required 
                      value={courseDescription}
                      onChange={(e) => setCourseDescription(e.target.value)}
                    ></textarea>
                  </div>
                </div>
                <div className="modal-footer bg-light">
                  <button type="button" className="btn btn-outline-secondary" onClick={() => setShowCourseModal(false)}>Cancel</button>
                  <button type="submit" className="btn btn-brand-primary px-4">Save</button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* Upload Material Modal */}
      {showMaterialModal && (
        <div className="modal fade show d-block" tabIndex="-1" style={{ backgroundColor: 'rgba(0,0,0,0.5)', zIndex: 1060 }}>
          <div className="modal-dialog modal-dialog-centered">
            <div className="modal-content border-0 shadow">
              <div className="modal-header bg-dark text-white">
                <h5 className="modal-title fw-bold">Upload Course Resource</h5>
                <button 
                  type="button" 
                  className="btn-close btn-close-white" 
                  onClick={() => setShowMaterialModal(false)}
                ></button>
              </div>
              <form onSubmit={handleMaterialSubmit}>
                <div className="modal-body">
                  <div className="mb-3">
                    <label htmlFor="matTitleInput" className="form-label fw-semibold">Resource Title</label>
                    <input 
                      type="text" 
                      id="matTitleInput" 
                      className="form-control" 
                      placeholder="e.g. Node.js Middleware Slides"
                      required 
                      value={materialTitle}
                      onChange={(e) => setMaterialTitle(e.target.value)}
                    />
                  </div>

                  <div className="mb-3">
                    <label htmlFor="matTypeInput" className="form-label fw-semibold">Resource File Type</label>
                    <select
                      id="matTypeInput"
                      className="form-select"
                      value={materialFileType}
                      onChange={(e) => setMaterialFileType(e.target.value)}
                    >
                      <option value="pdf">PDF Document</option>
                      <option value="video">Lecture Video (MP4)</option>
                      <option value="note">Study Notes (TXT/DOC)</option>
                      <option value="other">Other Attachment</option>
                    </select>
                  </div>

                  <div className="mb-3">
                    <label htmlFor="matFileInput" className="form-label fw-semibold">Select Resource File</label>
                    <input 
                      type="file" 
                      id="matFileInput" 
                      className="form-control" 
                      required
                      onChange={(e) => setMaterialFile(e.target.files[0])}
                    />
                    <span className="text-muted small">Supports files up to 50MB</span>
                  </div>
                </div>
                <div className="modal-footer bg-light">
                  <button type="button" className="btn btn-outline-secondary" onClick={() => setShowMaterialModal(false)}>Cancel</button>
                  <button 
                    type="submit" 
                    className="btn btn-brand-primary px-4"
                    disabled={uploadingMaterial}
                  >
                    {uploadingMaterial ? 'Uploading...' : 'Upload'}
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

export default ManageCourses;
