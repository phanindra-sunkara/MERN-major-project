import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import Toast from '../../components/Toast';

const StudentProfile = () => {
  const { user, updateProfile, loading } = useAuth();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [bio, setBio] = useState('');
  const [education, setEducation] = useState('');
  const [experience, setExperience] = useState('');
  const [skills, setSkills] = useState('');
  const [resumeFile, setResumeFile] = useState(null);

  const [toastMsg, setToastMsg] = useState('');
  const [toastType, setToastType] = useState('success');
  const [isEditing, setIsEditing] = useState(false);

  useEffect(() => {
    if (user) {
      setName(user.name || '');
      setEmail(user.email || '');
      setPhone(user.profile?.phone || '');
      setBio(user.profile?.bio || '');
      setEducation(user.profile?.education || '');
      setExperience(user.profile?.experience || '');
      setSkills(user.profile?.skills?.join(', ') || '');
    }
  }, [user, isEditing]);

  const handleSubmit = async (e) => {
    e.preventDefault();

    const profileData = {
      name,
      email,
      phone,
      bio,
      education,
      experience,
      skills
    };

    const res = await updateProfile(profileData, resumeFile);
    if (res.success) {
      setToastMsg('Profile updated successfully!');
      setToastType('success');
      setIsEditing(false);
      setResumeFile(null);
    } else {
      setToastMsg(res.message || 'Profile update failed');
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
          <h1 className="fw-bold h2 mb-1">My Profile</h1>
          <p className="text-muted mb-0">Manage your educational background and recruitment resources.</p>
        </div>
        {!isEditing && (
          <button
            className="btn btn-brand-primary"
            onClick={() => setIsEditing(true)}
          >
            <i className="bi bi-pencil-square me-1"></i> Edit Profile
          </button>
        )}
      </div>

      <div className="row g-4">
        {/* Profile Details Cards */}
        <div className="col-lg-4">
          <div className="custom-card border text-center p-4">
            <div className="mb-3">
              <i className="bi bi-person-circle text-secondary" style={{ fontSize: '6rem' }}></i>
            </div>
            <h3 className="fw-bold text-dark">{user?.name}</h3>
            <span className="badge bg-secondary mb-3 text-uppercase font-monospace">{user?.role} Access</span>
            <p className="text-muted small mb-0">{user?.email}</p>

            {user?.profile?.phone && (
              <p className="text-muted small mt-1"><i className="bi bi-telephone me-1"></i> {user.profile.phone}</p>
            )}

            {user?.profile?.resume && (
              <div className="mt-4 border-top pt-3">
                <a
                  href={`http://localhost:5000${user.profile.resume}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn btn-outline-dark btn-sm w-100"
                >
                  <i className="bi bi-file-earmark-pdf me-1"></i> View Linked Resume
                </a>
              </div>
            )}
          </div>
        </div>

        {/* Profile Form Details */}
        <div className="col-lg-8">
          <div className="custom-card border p-4">
            {isEditing ? (
              <form onSubmit={handleSubmit}>
                <h4 className="fw-bold text-dark mb-4 border-bottom pb-2">Edit Details</h4>

                <div className="row g-3 mb-3">
                  <div className="col-md-6">
                    <label htmlFor="profName" className="form-label fw-semibold">Full Name</label>
                    <input
                      type="text"
                      id="profName"
                      className="form-control"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                    />
                  </div>
                  <div className="col-md-6">
                    <label htmlFor="profEmail" className="form-label fw-semibold">Email Address</label>
                    <input
                      type="email"
                      id="profEmail"
                      className="form-control"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                    />
                  </div>
                </div>

                <div className="row g-3 mb-3">
                  <div className="col-md-6">
                    <label htmlFor="profPhone" className="form-label fw-semibold">Phone Number</label>
                    <input
                      type="text"
                      id="profPhone"
                      className="form-control"
                      placeholder="e.g. 123-456-7890"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                    />
                  </div>
                  <div className="col-md-6">
                    <label htmlFor="profSkills" className="form-label fw-semibold">Skills (Comma Separated)</label>
                    <input
                      type="text"
                      id="profSkills"
                      className="form-control"
                      placeholder="e.g. React, Node.js, Express, SQL"
                      value={skills}
                      onChange={(e) => setSkills(e.target.value)}
                    />
                  </div>
                </div>

                <div className="mb-3">
                  <label htmlFor="profBio" className="form-label fw-semibold">Biography (Short Summary)</label>
                  <textarea
                    id="profBio"
                    rows="3"
                    className="form-control"
                    placeholder="Tell recruiters about yourself..."
                    value={bio}
                    onChange={(e) => setBio(e.target.value)}
                  ></textarea>
                </div>

                <div className="mb-3">
                  <label htmlFor="profEdu" className="form-label fw-semibold">Education Credentials</label>
                  <input
                    type="text"
                    id="profEdu"
                    className="form-control"
                    placeholder="e.g. B.Tech Computer Science (2026)"
                    value={education}
                    onChange={(e) => setEducation(e.target.value)}
                  />
                </div>

                <div className="mb-3">
                  <label htmlFor="profExp" className="form-label fw-semibold">Work Experience</label>
                  <textarea
                    id="profExp"
                    rows="3"
                    className="form-control"
                    placeholder="Outline any project experience or past internships..."
                    value={experience}
                    onChange={(e) => setExperience(e.target.value)}
                  ></textarea>
                </div>

                <div className="mb-4">
                  <label htmlFor="profResume" className="form-label fw-semibold">Upload New Resume (PDF Only)</label>
                  <input
                    type="file"
                    id="profResume"
                    className="form-control"
                    onChange={(e) => setResumeFile(e.target.files[0])}
                  />
                </div>

                <div className="d-flex gap-2">
                  <button
                    type="submit"
                    className="btn btn-brand-primary px-4"
                    disabled={loading}
                  >
                    {loading ? 'Saving...' : 'Save Changes'}
                  </button>
                  <button
                    type="button"
                    className="btn btn-outline-secondary"
                    onClick={() => setIsEditing(false)}
                  >
                    Cancel
                  </button>
                </div>
              </form>
            ) : (
              <div>
                <h4 className="fw-bold text-dark mb-4 border-bottom pb-2">Biography</h4>
                <p className="text-muted">{user?.profile?.bio || 'No bio details added yet.'}</p>

                <h4 className="fw-bold text-dark mb-4 border-bottom pb-2 mt-5">Professional Qualifications</h4>

                <div className="mb-4">
                  <span className="fw-bold text-dark small uppercase d-block mb-1">Education</span>
                  <p className="text-muted">{user?.profile?.education || 'Not Specified'}</p>
                </div>

                <div className="mb-4">
                  <span className="fw-bold text-dark small uppercase d-block mb-1">Experience</span>
                  <p className="text-muted" style={{ whiteSpace: 'pre-wrap' }}>{user?.profile?.experience || 'Not Specified'}</p>
                </div>

                <div>
                  <span className="fw-bold text-dark small uppercase d-block mb-2">Technical Skills</span>
                  {user?.profile?.skills?.length === 0 ? (
                    <span className="text-muted">None listed</span>
                  ) : (
                    <div className="d-flex flex-wrap gap-1">
                      {user?.profile?.skills?.map((skill, idx) => (
                        <span key={idx} className="badge bg-light text-primary border border-primary font-monospace">{skill}</span>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default StudentProfile;
