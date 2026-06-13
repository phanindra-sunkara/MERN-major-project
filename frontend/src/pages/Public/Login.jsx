import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import Toast from '../../components/Toast';

const Login = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [toastMsg, setToastMsg] = useState('');
  const [toastType, setToastType] = useState('success');
  
  const { user, login, loading } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  // Redirect if already logged in
  useEffect(() => {
    if (user) {
      redirectByRole(user.role);
    }
  }, [user]);

  // Handle expired redirect message
  useEffect(() => {
    if (location.search.includes('expired=true')) {
      setToastMsg('Your session has expired. Please login again.');
      setToastType('error');
    }
  }, [location]);

  const redirectByRole = (role) => {
    switch (role) {
      case 'admin':
        navigate('/admin/dashboard');
        break;
      case 'trainer':
        navigate('/trainer/dashboard');
        break;
      case 'student':
        navigate('/student/dashboard');
        break;
      default:
        navigate('/');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email || !password) {
      setToastMsg('Please fill in all fields');
      setToastType('error');
      return;
    }

    const res = await login(email, password);
    if (!res.success) {
      setToastMsg(res.message || 'Login failed');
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

      <div className="row justify-content-center py-5">
        <div className="col-md-5">
          <div className="custom-card border p-4 shadow-sm">
            <div className="text-center mb-4">
              <i className="bi bi-mortarboard-fill text-primary display-5"></i>
              <h2 className="fw-bold mt-2">Sign In</h2>
              <p className="text-muted small">Access your customized academic workspace</p>
            </div>

            <form onSubmit={handleSubmit}>
              <div className="mb-3">
                <label htmlFor="loginEmail" className="form-label">Email Address</label>
                <div className="input-group">
                  <span className="input-group-text bg-light border-end-0">
                    <i className="bi bi-envelope text-muted"></i>
                  </span>
                  <input
                    type="email"
                    id="loginEmail"
                    className="form-control border-start-0"
                    placeholder="email@example.com"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                  />
                </div>
              </div>

              <div className="mb-4">
                <div className="d-flex justify-content-between mb-1">
                  <label htmlFor="loginPassword" className="form-label mb-0">Password</label>
                </div>
                <div className="input-group">
                  <span className="input-group-text bg-light border-end-0">
                    <i className="bi bi-lock text-muted"></i>
                  </span>
                  <input
                    type="password"
                    id="loginPassword"
                    className="form-control border-start-0"
                    placeholder="••••••••"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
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
                    Authenticating...
                  </>
                ) : (
                  'Login'
                )}
              </button>
            </form>

            <div className="mt-4 text-center text-muted small">
              Don't have an account? <Link to="/register" className="text-decoration-none fw-semibold">Register here</Link>
            </div>

            <div className="mt-4 p-3 bg-light rounded text-muted" style={{ fontSize: '0.8rem' }}>
              <strong className="text-dark">Quick Seed Logins:</strong>
              <ul className="mb-0 ps-3 mt-1">
                <li>Student: <span className="font-monospace">student@example.com</span> / <span className="font-monospace">password123</span></li>
                <li>Trainer: <span className="font-monospace">trainer@example.com</span> / <span className="font-monospace">password123</span></li>
                <li>Admin: <span className="font-monospace">admin@example.com</span> / <span className="font-monospace">password123</span></li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;
