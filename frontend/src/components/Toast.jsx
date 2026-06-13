import React, { useEffect } from 'react';

const Toast = ({ message, type = 'success', onClose }) => {
  useEffect(() => {
    const timer = setTimeout(() => {
      onClose();
    }, 4000);

    return () => clearTimeout(timer);
  }, [onClose]);

  const borderClass = type === 'success' ? 'border-success' : 'border-danger';
  const iconClass = type === 'success' 
    ? 'bi-check-circle-fill text-success' 
    : 'bi-exclamation-triangle-fill text-danger';

  return (
    <div className={`toast-custom border-start border-5 ${borderClass} d-flex align-items-center`}>
      <i className={`bi ${iconClass} fs-5 me-3`}></i>
      <div className="flex-grow-1">
        <span className="fw-medium text-dark">{message}</span>
      </div>
      <button 
        type="button" 
        className="btn-close ms-2" 
        aria-label="Close" 
        onClick={onClose}
      ></button>
    </div>
  );
};

export default Toast;
