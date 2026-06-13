import React, { useState, useEffect } from 'react';
import api from '../../utils/api';
import { ListSkeleton } from '../../components/LoadingSkeleton';
import Toast from '../../components/Toast';

const UserManagement = () => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [keyword, setKeyword] = useState('');
  const [searchVal, setSearchVal] = useState('');
  const [roleFilter, setRoleFilter] = useState('');
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);
  const [toastMsg, setToastMsg] = useState('');
  const [toastType, setToastType] = useState('success');

  const fetchUsers = async () => {
    setLoading(true);
    try {
      const { data } = await api.get(
        `/auth/users?page=${page}&keyword=${searchVal}&role=${roleFilter}`
      );
      setUsers(data.users);
      setPages(data.pages);
    } catch (error) {
      console.error(error);
      setToastMsg('Failed to load user directory');
      setToastType('error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, [page, searchVal, roleFilter]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    setPage(1);
    setSearchVal(keyword);
  };

  const handleStatusToggle = async (userId) => {
    try {
      const { data } = await api.patch(`/auth/users/${userId}/status`);
      setToastMsg(`User ${data.name} status updated to ${data.status}`);
      setToastType('success');
      fetchUsers();
    } catch (error) {
      console.error(error);
      setToastMsg(error.response?.data?.message || 'Failed to update user status');
      setToastType('error');
    }
  };

  const handleRoleChange = async (userId, newRole) => {
    try {
      const { data } = await api.patch(`/auth/users/${userId}/role`, { role: newRole });
      setToastMsg(`User ${data.name} role updated to ${data.role}`);
      setToastType('success');
      fetchUsers();
    } catch (error) {
      console.error(error);
      setToastMsg(error.response?.data?.message || 'Failed to change user role');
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
          <h1 className="fw-bold h2 mb-1">Users Management</h1>
          <p className="text-muted mb-0">Deactivate unauthorized registrations or promote academic roles.</p>
        </div>

        {/* Filter Toolbar */}
        <div className="d-flex flex-wrap gap-2 align-items-center">
          <form onSubmit={handleSearchSubmit} className="d-flex" style={{ maxWidth: '250px' }}>
            <input
              type="search"
              placeholder="Search user..."
              className="form-control form-control-sm me-2"
              value={keyword}
              onChange={(e) => setKeyword(e.target.value)}
            />
            <button type="submit" className="btn btn-brand-primary btn-sm">Search</button>
          </form>

          <select
            className="form-select form-select-sm"
            style={{ width: '150px' }}
            value={roleFilter}
            onChange={(e) => {
              setPage(1);
              setRoleFilter(e.target.value);
            }}
          >
            <option value="">All Roles</option>
            <option value="student">Students</option>
            <option value="trainer">Trainers</option>
            <option value="admin">Admins</option>
          </select>
        </div>
      </div>

      {loading ? (
        <ListSkeleton rows={5} />
      ) : users.length === 0 ? (
        <div className="text-center py-5 custom-card border bg-white mt-4">
          <i className="bi bi-person-x display-3 text-muted mb-3"></i>
          <h3 className="fw-bold">No Users Found</h3>
          <p className="text-muted">Try adjusting search parameters or filters.</p>
        </div>
      ) : (
        <div className="custom-card border p-4">
          <h5 className="fw-bold text-dark mb-4">Users Directory</h5>
          <div className="table-responsive">
            <table className="table table-hover border mb-0">
              <thead className="table-light">
                <tr>
                  <th>Name</th>
                  <th>Email</th>
                  <th>Registered Role</th>
                  <th>Join Date</th>
                  <th>Status</th>
                  <th className="text-end">Actions</th>
                </tr>
              </thead>
              <tbody>
                {users.map((item) => (
                  <tr key={item._id}>
                    <td className="align-middle fw-bold text-dark">{item.name}</td>
                    <td className="align-middle text-muted small">{item.email}</td>
                    <td className="align-middle">
                      <select
                        className="form-select form-select-sm font-monospace text-uppercase"
                        style={{ width: '130px' }}
                        value={item.role}
                        onChange={(e) => handleRoleChange(item._id, e.target.value)}
                      >
                        <option value="student">Student</option>
                        <option value="trainer">Trainer</option>
                        <option value="admin">Admin</option>
                      </select>
                    </td>
                    <td className="align-middle text-muted small">
                      {new Date(item.createdAt).toLocaleDateString(undefined, {
                        month: 'short',
                        day: 'numeric',
                        year: 'numeric'
                      })}
                    </td>
                    <td className="align-middle">
                      {item.status === 'active' ? (
                        <span className="badge bg-success">Active</span>
                      ) : (
                        <span className="badge bg-danger">Deactivated</span>
                      )}
                    </td>
                    <td className="align-middle text-end">
                      <button
                        onClick={() => handleStatusToggle(item._id)}
                        className={`btn btn-sm px-3 ${item.status === 'active' ? 'btn-outline-danger' : 'btn-outline-success'}`}
                      >
                        {item.status === 'active' ? 'Deactivate' : 'Activate'}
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

export default UserManagement;
