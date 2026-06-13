import React, { useState, useEffect } from 'react';
import api from '../../utils/api';
import { CardSkeleton, ListSkeleton } from '../../components/LoadingSkeleton';
import Toast from '../../components/Toast';

const StudentJobPortal = () => {
  const [activeTab, setActiveTab] = useState('browse'); // 'browse' or 'applications'
  const [jobs, setJobs] = useState([]);
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [keyword, setKeyword] = useState('');
  const [searchVal, setSearchVal] = useState('');
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);
  const [toastMsg, setToastMsg] = useState('');
  const [toastType, setToastType] = useState('success');

  // Apply Modal state
  const [activeJob, setActiveJob] = useState(null);
  const [coverLetter, setCoverLetter] = useState('');
  const [resumeFile, setResumeFile] = useState(null);
  const [applying, setApplying] = useState(false);

  const fetchJobs = async () => {
    setLoading(true);
    try {
      const { data } = await api.get(`/jobs?page=${page}&keyword=${searchVal}`);
      setJobs(data.jobs);
      setPages(data.pages);

      // Fetch student applications
      const { data: appData } = await api.get('/jobs/my/applications');
      setApplications(appData);
    } catch (error) {
      console.error(error);
      setToastMsg('Error fetching job listings');
      setToastType('error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchJobs();
  }, [page, searchVal, activeTab]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    setPage(1);
    setSearchVal(keyword);
  };

  const isApplied = (jobId) => {
    return applications.some(app => app.job?._id === jobId || app.job === jobId);
  };

  const handleApplySubmit = async (e) => {
    e.preventDefault();
    if (!activeJob) return;

    setApplying(true);
    try {
      const config = {
        headers: {
          'Content-Type': 'multipart/form-data'
        }
      };

      const formData = new FormData();
      formData.append('coverLetter', coverLetter);
      if (resumeFile) {
        formData.append('resumeFile', resumeFile);
      }

      await api.post(`/jobs/${activeJob._id}/apply`, formData, config);
      
      setToastMsg('Application submitted successfully!');
      setToastType('success');
      setActiveJob(null);
      setCoverLetter('');
      setResumeFile(null);

      // Refetch
      fetchJobs();
    } catch (error) {
      console.error(error);
      setToastMsg(error.response?.data?.message || 'Failed to submit application');
      setToastType('error');
    } finally {
      setApplying(false);
    }
  };

  const getStatusBadge = (status) => {
    switch (status) {
      case 'shortlisted':
        return <span className="badge bg-success"><i className="bi bi-patch-check-fill me-1"></i> Shortlisted</span>;
      case 'rejected':
        return <span className="badge bg-danger"><i className="bi bi-x-circle-fill me-1"></i> Rejected</span>;
      case 'applied':
      default:
        return <span className="badge bg-primary"><i className="bi bi-hourglass-split me-1"></i> Applied</span>;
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
          <h1 className="fw-bold h2 mb-1">Career Job Portal</h1>
          <p className="text-muted mb-0">Browse job placements, track application status, and secure your career.</p>
        </div>

        {/* Tab Controls */}
        <div className="btn-group shadow-sm">
          <button 
            onClick={() => setActiveTab('browse')} 
            className={`btn btn-sm ${activeTab === 'browse' ? 'btn-dark' : 'btn-outline-dark'}`}
          >
            Browse Open Jobs
          </button>
          <button 
            onClick={() => setActiveTab('applications')} 
            className={`btn btn-sm ${activeTab === 'applications' ? 'btn-dark' : 'btn-outline-dark'}`}
          >
            My Applications ({applications.length})
          </button>
        </div>
      </div>

      {activeTab === 'browse' ? (
        <>
          {/* Search Header */}
          <form onSubmit={handleSearchSubmit} className="d-flex mb-4" style={{ maxWidth: '500px' }}>
            <input
              type="search"
              placeholder="Search jobs by title, company, or location..."
              className="form-control me-2"
              value={keyword}
              onChange={(e) => setKeyword(e.target.value)}
            />
            <button type="submit" className="btn btn-brand-primary">Search</button>
          </form>

          {loading ? (
            <div className="row g-4">
              {[1, 2, 3].map(idx => (
                <div key={idx} className="col-md-4">
                  <CardSkeleton />
                </div>
              ))}
            </div>
          ) : jobs.length === 0 ? (
            <div className="text-center py-5 custom-card border bg-white">
              <i className="bi bi-briefcase display-3 text-muted mb-3"></i>
              <h3 className="fw-bold">No Open Positions</h3>
              <p className="text-muted">Recruiters have not listed any open opportunities recently. Try again later.</p>
            </div>
          ) : (
            <>
              <div className="row g-4">
                {jobs.map((job) => (
                  <div key={job._id} className="col-md-6 col-lg-4">
                    <div className="custom-card border h-100 d-flex flex-column justify-content-between">
                      <div>
                        <div className="d-flex justify-content-between align-items-start mb-2">
                          <h4 className="fw-bold text-dark mb-0 h5">{job.title}</h4>
                          <span className="badge bg-light text-primary border border-primary small">{job.salary || 'N/A'}</span>
                        </div>
                        <h6 className="text-muted fw-semibold mb-3">{job.company}</h6>
                        
                        <div className="d-flex gap-2 mb-3 small text-muted">
                          <span><i className="bi bi-geo-alt me-1"></i> {job.location || 'Remote'}</span>
                          <span>|</span>
                          <span><i className="bi bi-building me-1"></i> Full Time</span>
                        </div>

                        <p className="text-muted small mb-3" style={{ display: '-webkit-box', WebkitLineClamp: 3, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
                          {job.description}
                        </p>

                        <div className="mb-3">
                          <strong className="small text-dark d-block mb-1">Key Requirements:</strong>
                          <div className="d-flex flex-wrap gap-1">
                            {job.requirements?.slice(0, 3).map((req, idx) => (
                              <span key={idx} className="badge bg-light text-dark border small">{req}</span>
                            ))}
                          </div>
                        </div>

                        <div className="mb-3 bg-light p-2 rounded small">
                          <strong className="text-dark d-block">Eligibility:</strong>
                          <span className="text-muted">{job.eligibility || 'All students'}</span>
                        </div>
                      </div>

                      <div className="border-top pt-3 mt-3">
                        {isApplied(job._id) ? (
                          <button className="btn btn-success btn-sm w-100" disabled>
                            <i className="bi bi-check-circle-fill me-1"></i> Already Applied
                          </button>
                        ) : (
                          <button 
                            className="btn btn-brand-primary btn-sm w-100"
                            onClick={() => setActiveJob(job)}
                          >
                            Apply Now
                          </button>
                        )}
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
        </>
      ) : (
        /* Applications Tab */
        <div className="custom-card border p-4">
          <h4 className="fw-bold text-dark mb-4">My Submitted Job Applications</h4>
          {applications.length === 0 ? (
            <div className="alert alert-secondary p-3 mb-0" role="alert">
              <i className="bi bi-info-circle-fill me-2"></i> You have not applied to any job postings yet.
            </div>
          ) : (
            <div className="table-responsive">
              <table className="table table-hover border">
                <thead className="table-light">
                  <tr>
                    <th>Job Title</th>
                    <th>Company</th>
                    <th>Salary Scale</th>
                    <th>Applied Date</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {applications.map((app) => (
                    <tr key={app._id}>
                      <td className="align-middle">
                        <span className="fw-bold text-dark">{app.job?.title || 'Unknown Role'}</span>
                      </td>
                      <td className="align-middle">{app.job?.company || 'Unknown Company'}</td>
                      <td className="align-middle small font-monospace">{app.job?.salary || 'N/A'}</td>
                      <td className="align-middle text-muted small">
                        {new Date(app.appliedAt).toLocaleDateString(undefined, {
                          month: 'short',
                          day: 'numeric',
                          year: 'numeric'
                        })}
                      </td>
                      <td className="align-middle">{getStatusBadge(app.status)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* Apply Form Modal */}
      {activeJob && (
        <div className="modal fade show d-block" tabIndex="-1" style={{ backgroundColor: 'rgba(0,0,0,0.5)', zIndex: 1060 }}>
          <div className="modal-dialog modal-dialog-centered">
            <div className="modal-content border-0 shadow">
              <div className="modal-header bg-dark text-white">
                <h5 className="modal-title fw-bold">Submit Job Application</h5>
                <button 
                  type="button" 
                  className="btn-close btn-close-white" 
                  onClick={() => setActiveJob(null)}
                  aria-label="Close"
                ></button>
              </div>
              <form onSubmit={handleApplySubmit}>
                <div className="modal-body">
                  <h6 className="fw-bold mb-1">{activeJob.title}</h6>
                  <p className="text-muted small mb-3">{activeJob.company} &bull; {activeJob.location}</p>

                  <div className="mb-3">
                    <label htmlFor="coverLetter" className="form-label fw-semibold">Cover Letter / Motivation</label>
                    <textarea
                      id="coverLetter"
                      rows="4"
                      className="form-control"
                      placeholder="Explain why you are a good fit for this role..."
                      value={coverLetter}
                      onChange={(e) => setCoverLetter(e.target.value)}
                    ></textarea>
                  </div>

                  <div className="mb-3">
                    <label htmlFor="resumeFile" className="form-label fw-semibold">Upload Application Resume (Optional)</label>
                    <input
                      type="file"
                      id="resumeFile"
                      className="form-control"
                      onChange={(e) => setResumeFile(e.target.files[0])}
                    />
                    <span className="text-muted small">Leaves blank to use the resume file linked in your profile dashboard.</span>
                  </div>
                </div>
                <div className="modal-footer bg-light">
                  <button 
                    type="button" 
                    className="btn btn-outline-secondary" 
                    onClick={() => setActiveJob(null)}
                  >
                    Cancel
                  </button>
                  <button 
                    type="submit" 
                    className="btn btn-brand-primary px-4"
                    disabled={applying}
                  >
                    {applying ? (
                      <>
                        <span className="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span>
                        Submitting...
                      </>
                    ) : (
                      'Apply'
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

export default StudentJobPortal;
