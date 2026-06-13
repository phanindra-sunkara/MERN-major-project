import React, { useState, useEffect } from 'react';
import api from '../../utils/api';
import { ListSkeleton } from '../../components/LoadingSkeleton';
import Toast from '../../components/Toast';

const JobManagement = () => {
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [toastMsg, setToastMsg] = useState('');
  const [toastType, setToastType] = useState('success');

  // Job Modal state
  const [showJobModal, setShowJobModal] = useState(false);
  const [isEditMode, setIsEditMode] = useState(false);
  const [activeJobId, setActiveJobId] = useState('');
  const [jobTitle, setJobTitle] = useState('');
  const [jobCompany, setJobCompany] = useState('');
  const [jobDescription, setJobDescription] = useState('');
  const [jobLocation, setJobLocation] = useState('');
  const [jobSalary, setJobSalary] = useState('');
  const [jobEligibility, setJobEligibility] = useState('');
  const [jobRequirements, setJobRequirements] = useState('');
  const [jobStatus, setJobStatus] = useState('open');

  // Applications view state
  const [selectedJobForApps, setSelectedJobForApps] = useState(null);
  const [applications, setApplications] = useState([]);
  const [loadingApps, setLoadingApps] = useState(false);

  const fetchJobs = async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/jobs');
      setJobs(data.jobs);
    } catch (error) {
      console.error(error);
      setToastMsg('Failed to load jobs');
      setToastType('error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchJobs();
  }, []);

  const handleOpenCreateModal = () => {
    setIsEditMode(false);
    setActiveJobId('');
    setJobTitle('');
    setJobCompany('');
    setJobDescription('');
    setJobLocation('');
    setJobSalary('');
    setJobEligibility('');
    setJobRequirements('');
    setJobStatus('open');
    setShowJobModal(true);
  };

  const handleOpenEditModal = (job) => {
    setIsEditMode(true);
    setActiveJobId(job._id);
    setJobTitle(job.title);
    setJobCompany(job.company);
    setJobDescription(job.description);
    setJobLocation(job.location);
    setJobSalary(job.salary);
    setJobEligibility(job.eligibility);
    setJobRequirements(job.requirements?.join(', '));
    setJobStatus(job.status);
    setShowJobModal(true);
  };

  const handleJobSubmit = async (e) => {
    e.preventDefault();
    if (!jobTitle || !jobCompany || !jobDescription) {
      setToastMsg('Please fill in all required job fields');
      setToastType('error');
      return;
    }

    const payload = {
      title: jobTitle,
      company: jobCompany,
      description: jobDescription,
      location: jobLocation,
      salary: jobSalary,
      eligibility: jobEligibility,
      requirements: jobRequirements,
      status: jobStatus
    };

    try {
      if (isEditMode) {
        await api.put(`/jobs/${activeJobId}`, payload);
        setToastMsg('Job listing updated successfully!');
      } else {
        await api.post('/jobs', payload);
        setToastMsg('Job listing posted successfully!');
      }
      setToastType('success');
      setShowJobModal(false);
      fetchJobs();
    } catch (error) {
      console.error(error);
      setToastMsg(error.response?.data?.message || 'Action failed');
      setToastType('error');
    }
  };

  const handleDeleteJob = async (jobId) => {
    if (!window.confirm('Are you sure you want to delete this job and all candidate applications?')) return;

    try {
      await api.delete(`/jobs/${jobId}`);
      setToastMsg('Job posting removed successfully');
      setToastType('success');
      fetchJobs();
      if (selectedJobForApps?._id === jobId) {
        setSelectedJobForApps(null);
        setApplications([]);
      }
    } catch (error) {
      console.error(error);
      setToastMsg(error.response?.data?.message || 'Failed to remove job');
      setToastType('error');
    }
  };

  const handleViewApplications = async (job) => {
    setSelectedJobForApps(job);
    setLoadingApps(true);
    try {
      const { data } = await api.get(`/jobs/${job._id}/applications`);
      setApplications(data);
    } catch (error) {
      console.error(error);
      setToastMsg('Failed to load candidate applications');
      setToastType('error');
    } finally {
      setLoadingApps(false);
    }
  };

  const handleStatusChange = async (appId, newStatus) => {
    try {
      await api.put(`/jobs/applications/${appId}/status`, { status: newStatus });
      setToastMsg(`Application status updated to ${newStatus}`);
      setToastType('success');
      // Refetch applications list
      if (selectedJobForApps) {
        const { data } = await api.get(`/jobs/${selectedJobForApps._id}/applications`);
        setApplications(data);
      }
    } catch (error) {
      console.error(error);
      setToastMsg('Failed to update candidate status');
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

      <div className="d-flex justify-content-between align-items-center mb-4">
        <div>
          <h1 className="fw-bold h2 mb-1">Career Postings Manager</h1>
          <p className="text-muted mb-0">Publish job postings, screen resumes, and shortlist student applications.</p>
        </div>
        <button className="btn btn-brand-primary" onClick={handleOpenCreateModal}>
          <i className="bi bi-plus-circle me-1"></i> Post Job
        </button>
      </div>

      <div className="row g-4">
        {/* Left Column: Job Postings Catalog */}
        <div className={selectedJobForApps ? 'col-lg-6' : 'col-12'}>
          {loading ? (
            <ListSkeleton rows={3} />
          ) : jobs.length === 0 ? (
            <div className="text-center py-5 custom-card border bg-white">
              <i className="bi bi-briefcase display-3 text-muted mb-3"></i>
              <h3 className="fw-bold">No Jobs Listed</h3>
              <p className="text-muted mb-4">Publish placement listings to receive student resume files.</p>
            </div>
          ) : (
            <div className="custom-card border p-4">
              <h5 className="fw-bold text-dark mb-4">Active Placement Opportunities</h5>
              <div className="table-responsive">
                <table className="table table-hover border mb-0">
                  <thead className="table-light">
                    <tr>
                      <th>Role &amp; Company</th>
                      <th>Location</th>
                      <th>Status</th>
                      <th className="text-end">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {jobs.map((job) => (
                      <tr key={job._id} className={selectedJobForApps?._id === job._id ? 'table-secondary' : ''}>
                        <td className="align-middle">
                          <span className="fw-bold text-dark">{job.title}</span>
                          <p className="text-muted small mb-0">{job.company}</p>
                        </td>
                        <td className="align-middle text-muted small">{job.location || 'Remote'}</td>
                        <td className="align-middle">
                          <span className={`badge ${job.status === 'open' ? 'bg-success' : 'bg-secondary'}`}>
                            {job.status}
                          </span>
                        </td>
                        <td className="align-middle text-end">
                          <div className="d-flex gap-1 justify-content-end">
                            <button 
                              onClick={() => handleViewApplications(job)} 
                              className="btn btn-primary btn-sm"
                              title="View candidates"
                            >
                              <i className="bi bi-file-earmark-person"></i>
                            </button>
                            <button 
                              onClick={() => handleOpenEditModal(job)} 
                              className="btn btn-outline-secondary btn-sm"
                              title="Edit details"
                            >
                              <i className="bi bi-pencil"></i>
                            </button>
                            <button 
                              onClick={() => handleDeleteJob(job._id)} 
                              className="btn btn-outline-danger btn-sm"
                              title="Delete posting"
                            >
                              <i className="bi bi-trash"></i>
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>

        {/* Right Column: Applications list for selected job */}
        {selectedJobForApps && (
          <div className="col-lg-6">
            <div className="custom-card border p-4">
              <div className="d-flex justify-content-between align-items-start border-bottom pb-2 mb-4">
                <div>
                  <span className="badge bg-secondary mb-1">Recruitment Screening</span>
                  <h4 className="fw-bold text-dark mb-0">{selectedJobForApps.title}</h4>
                  <p className="text-muted small mb-0">Company: {selectedJobForApps.company}</p>
                </div>
                <button className="btn-close" onClick={() => setSelectedJobForApps(null)}></button>
              </div>

              {loadingApps ? (
                <ListSkeleton rows={3} />
              ) : applications.length === 0 ? (
                <div className="alert alert-secondary py-4 text-center" role="alert">
                  <i className="bi bi-hourglass-split display-6 d-block mb-2 text-muted"></i>
                  No candidate applications received for this job posting yet.
                </div>
              ) : (
                <div className="d-flex flex-column gap-3">
                  {applications.map((app) => (
                    <div key={app._id} className="p-3 border rounded bg-light">
                      <div className="d-flex justify-content-between align-items-start mb-2">
                        <div>
                          <h6 className="fw-bold text-dark mb-0">{app.student?.name}</h6>
                          <span className="text-muted small font-monospace">{app.student?.email}</span>
                        </div>
                        <div>
                          {app.status === 'shortlisted' ? (
                            <span className="badge bg-success">Shortlisted</span>
                          ) : app.status === 'rejected' ? (
                            <span className="badge bg-danger">Rejected</span>
                          ) : (
                            <span className="badge bg-primary">Applied</span>
                          )}
                        </div>
                      </div>

                      {app.student?.profile?.phone && (
                        <div className="small text-muted mb-2">
                          <i className="bi bi-telephone-fill me-2"></i>{app.student.profile.phone}
                        </div>
                      )}

                      {app.coverLetter && (
                        <div className="p-2 bg-white rounded border mb-2 small text-muted">
                          <strong>Cover Letter:</strong> "{app.coverLetter}"
                        </div>
                      )}

                      {/* Action buttons */}
                      <div className="d-flex justify-content-between align-items-center mt-3 pt-2 border-top">
                        <a 
                          href={`http://localhost:5000${app.resume}`} 
                          target="_blank" 
                          rel="noopener noreferrer" 
                          className="btn btn-outline-dark btn-sm"
                        >
                          <i className="bi bi-file-earmark-pdf me-1"></i> Open Resume
                        </a>

                        <div className="d-flex gap-2">
                          <button 
                            onClick={() => handleStatusChange(app._id, 'shortlisted')}
                            className="btn btn-success btn-sm px-3"
                            disabled={app.status === 'shortlisted'}
                          >
                            Shortlist
                          </button>
                          <button 
                            onClick={() => handleStatusChange(app._id, 'rejected')}
                            className="btn btn-danger btn-sm px-3"
                            disabled={app.status === 'rejected'}
                          >
                            Reject
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Add/Edit Job Modal */}
      {showJobModal && (
        <div className="modal fade show d-block" tabIndex="-1" style={{ backgroundColor: 'rgba(0,0,0,0.5)', zIndex: 1060 }}>
          <div className="modal-dialog modal-dialog-centered">
            <div className="modal-content border-0 shadow">
              <div className="modal-header bg-dark text-white">
                <h5 className="modal-title fw-bold">
                  {isEditMode ? 'Modify Career Posting' : 'Publish Career Posting'}
                </h5>
                <button 
                  type="button" 
                  className="btn-close btn-close-white" 
                  onClick={() => setShowJobModal(false)}
                ></button>
              </div>
              <form onSubmit={handleJobSubmit}>
                <div className="modal-body" style={{ maxHeight: '70vh', overflowY: 'auto' }}>
                  <div className="row g-3 mb-3">
                    <div className="col-md-6">
                      <label htmlFor="jobTitleInput" className="form-label fw-semibold">Job Title *</label>
                      <input 
                        type="text" 
                        id="jobTitleInput" 
                        className="form-control" 
                        required 
                        placeholder="e.g. Associate Developer"
                        value={jobTitle}
                        onChange={(e) => setJobTitle(e.target.value)}
                      />
                    </div>
                    <div className="col-md-6">
                      <label htmlFor="jobCompInput" className="form-label fw-semibold">Company Name *</label>
                      <input 
                        type="text" 
                        id="jobCompInput" 
                        className="form-control" 
                        required 
                        placeholder="e.g. TechCorp Solutions"
                        value={jobCompany}
                        onChange={(e) => setJobCompany(e.target.value)}
                      />
                    </div>
                  </div>

                  <div className="mb-3">
                    <label htmlFor="jobDescInput" className="form-label fw-semibold">Role Description *</label>
                    <textarea 
                      id="jobDescInput" 
                      rows="4" 
                      className="form-control" 
                      required 
                      value={jobDescription}
                      onChange={(e) => setJobDescription(e.target.value)}
                    ></textarea>
                  </div>

                  <div className="row g-3 mb-3">
                    <div className="col-md-6">
                      <label htmlFor="jobLocInput" className="form-label fw-semibold">Location</label>
                      <input 
                        type="text" 
                        id="jobLocInput" 
                        className="form-control" 
                        placeholder="e.g. New York, NY (Hybrid)"
                        value={jobLocation}
                        onChange={(e) => setJobLocation(e.target.value)}
                      />
                    </div>
                    <div className="col-md-6">
                      <label htmlFor="jobSalInput" className="form-label fw-semibold">Salary Package</label>
                      <input 
                        type="text" 
                        id="jobSalInput" 
                        className="form-control" 
                        placeholder="e.g. $65,000 / Year"
                        value={jobSalary}
                        onChange={(e) => setJobSalary(e.target.value)}
                      />
                    </div>
                  </div>

                  <div className="mb-3">
                    <label htmlFor="jobEligInput" className="form-label fw-semibold">Eligibility Criteria</label>
                    <input 
                      type="text" 
                      id="jobEligInput" 
                      className="form-control" 
                      placeholder="e.g. MCA/B.Tech 2026 Graduates"
                      value={jobEligibility}
                      onChange={(e) => setJobEligibility(e.target.value)}
                    />
                  </div>

                  <div className="mb-3">
                    <label htmlFor="jobReqsInput" className="form-label fw-semibold">Skills Required (Comma Separated)</label>
                    <input 
                      type="text" 
                      id="jobReqsInput" 
                      className="form-control" 
                      placeholder="e.g. React, Node.js, Express, MongoDB"
                      value={jobRequirements}
                      onChange={(e) => setJobRequirements(e.target.value)}
                    />
                  </div>

                  {isEditMode && (
                    <div className="mb-3">
                      <label htmlFor="jobStatusInput" className="form-label fw-semibold">Status</label>
                      <select
                        id="jobStatusInput"
                        className="form-select"
                        value={jobStatus}
                        onChange={(e) => setJobStatus(e.target.value)}
                      >
                        <option value="open">Open (Accepting Applicants)</option>
                        <option value="closed">Closed (Applications Blocked)</option>
                      </select>
                    </div>
                  )}
                </div>
                <div className="modal-footer bg-light">
                  <button type="button" className="btn btn-outline-secondary" onClick={() => setShowJobModal(false)}>Cancel</button>
                  <button type="submit" className="btn btn-brand-primary px-4">Save</button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default JobManagement;
