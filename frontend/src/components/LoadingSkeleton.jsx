import React from 'react';

export const CardSkeleton = () => {
  return (
    <div className="custom-card border p-4" style={{ minHeight: '180px' }}>
      <div className="skeleton mb-3" style={{ height: '20px', width: '60%' }}></div>
      <div className="skeleton mb-2" style={{ height: '14px', width: '90%' }}></div>
      <div className="skeleton mb-4" style={{ height: '14px', width: '80%' }}></div>
      <div className="d-flex justify-content-between align-items-center">
        <div className="skeleton" style={{ height: '28px', width: '30%' }}></div>
        <div className="skeleton" style={{ height: '28px', width: '25%' }}></div>
      </div>
    </div>
  );
};

export const ListSkeleton = ({ rows = 5 }) => {
  return (
    <div className="w-100">
      {Array.from({ length: rows }).map((_, idx) => (
        <div key={idx} className="d-flex align-items-center justify-content-between p-3 border-bottom">
          <div className="w-50">
            <div className="skeleton mb-2" style={{ height: '16px', width: '40%' }}></div>
            <div className="skeleton" style={{ height: '12px', width: '80%' }}></div>
          </div>
          <div className="skeleton" style={{ height: '24px', width: '15%' }}></div>
        </div>
      ))}
    </div>
  );
};

export const DashboardSkeleton = () => {
  return (
    <div>
      <div className="row g-4 mb-4">
        {[1, 2, 3, 4].map(idx => (
          <div key={idx} className="col-md-3">
            <div className="custom-card d-flex justify-content-between align-items-center p-3 mb-0">
              <div>
                <div className="skeleton mb-2" style={{ height: '12px', width: '50px' }}></div>
                <div className="skeleton" style={{ height: '24px', width: '40px' }}></div>
              </div>
              <div className="skeleton" style={{ height: '40px', width: '40px', borderRadius: '50%' }}></div>
            </div>
          </div>
        ))}
      </div>
      <div className="row g-4">
        <div className="col-md-8">
          <div className="custom-card" style={{ height: '300px' }}>
            <div className="skeleton mb-3" style={{ height: '20px', width: '150px' }}></div>
            <div className="skeleton w-100 h-75"></div>
          </div>
        </div>
        <div className="col-md-4">
          <div className="custom-card" style={{ height: '300px' }}>
            <div className="skeleton mb-3" style={{ height: '20px', width: '100px' }}></div>
            <div className="skeleton w-100 h-75"></div>
          </div>
        </div>
      </div>
    </div>
  );
};
