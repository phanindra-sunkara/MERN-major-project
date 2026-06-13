import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import Toast from '../../components/Toast';

const Register = () => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [role, setRole] = useState('student');
  const [toastMsg, setToastMsg] = useState('');
  const [toastType, setToastType] = useState('success');

  const { user, register, loading } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (user) {
      if (user.role === 'admin') navigate('/admin/dashboard');
      else if (user.role === 'trainer') navigate('/trainer/dashboard');
      else navigate('/student/dashboard');
    }
  }, [user]);

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!name || !email || !password || !confirmPassword) {
      setToastMsg('Please fill in all fields');
      setToastType('error');
      return;
    }

    if (password !== confirmPassword) {
      setToastMsg('Passwords do not match');
      setToastType('error');
      return;
    }

    if (password.length < 6) {
      setToastMsg('Password must be at least 6 characters');
      setToastType('error');
      return;
    }

    const res = await register(name, email, password, role);
    if (!res.success) {
      setToastMsg(res.message || 'Registration failed');
      setToastType('error');
    }
  };

  return (
    <div className="container py-5">
      {toastMsg && (
        <div className="toast-container-custom">
          <Toast message={toastMsg} type={toastType} onClose={() => setToastMsg('')} />
        </div>
      )}

      <div className="row justify-content-center py-4">
        <div className="col-md-5">
          <div className="custom-card border p-4 shadow-sm">
            <div className="text-center mb-4">
              <i className="bi bi-person-plus text-primary display-5"></i>
              <h2 className="fw-bold mt-2">Create Account</h2>
              <p className="text-muted small">Select your portal pathway to start</p>
            </div>

            <form onSubmit={handleSubmit}>
              <div className="mb-3">
                <label htmlFor="regName" className="form-label">Full Name</label>
                <div className="input-group">
                  <span className="input-group-text bg-light border-end-0">
                    <i className="bi bi-person text-muted"></i>
                  </span>
                  <input
                    type="text"
                    id="regName"
                    className="form-control border-start-0"
                    placeholder="John Doe"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                  />
                </div>
              </div>

              <div className="mb-3">
                <label htmlFor="regEmail" className="form-label">Email Address</label>
                <div className="input-group">
                  <span className="input-group-text bg-light border-end-0">
                    <i className="bi bi-envelope text-muted"></i>
                  </span>
                  <input
                    type="email"
                    id="regEmail"
                    className="form-control border-start-0"
                    placeholder="john@example.com"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                  />
                </div>
              </div>

              <div className="mb-3">
                <label htmlFor="regRole" className="form-label">Register As</label>
                <div className="input-group">
                  <span className="input-group-text bg-light border-end-0">
                    <i className="bi bi-briefcase text-muted"></i>
                  </span>
                  <select
                    id="regRole"
                    className="form-select border-start-0"
                    value={role}
                    onChange={(e) => setRole(e.target.value)}
                  >
                    <option value="student">Student (Learn & Apply Jobs)</option>
                    <option value="trainer">Trainer (Instruct & Evaluate)</option>
                  </select>
                </div>
              </div>

              <div className="mb-3">
                <label htmlFor="regPassword" className="form-label">Password</label>
                <div className="input-group">
                  <span className="input-group-text bg-light border-end-0">
                    <i className="bi bi-lock text-muted"></i>
                  </span>
                  <input
                    type="password"
                    id="regPassword"
                    className="form-control border-start-0"
                    placeholder="••••••••"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                  />
                </div>
              </div>

              <div className="mb-4">
                <label htmlFor="regConfirmPassword" className="form-label">Confirm Password</label>
                <div className="input-group">
                  <span className="input-group-text bg-light border-end-0">
                    <i className="bi bi-lock-fill text-muted"></i>
                  </span>
                  <input
                    type="password"
                    id="regConfirmPassword"
                    className="form-control border-start-0"
                    placeholder="••••••••"
                    required
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="btn btn-brand-primary w-100 py-2 fw-semibold d-flex align-items-center justify-content-center"
              >
                {loading ? (
                  <>
                    <span className="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span>
                    Creating Account...
                  </>
                ) : (
                  'Register'
                )}
              </button>
            </form>

            <div className="mt-4 text-center text-muted small">
              Already have an account? <Link to="/login" className="text-decoration-none fw-semibold">Login here</Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Register;
