import React from 'react';

const About = () => {
  return (
    <div className="container py-5">
      <div className="row g-5">
        <div className="col-lg-8">
          <h1 className="fw-bold mb-4">About SmartLearn Portal</h1>
          <p className="lead text-muted">
            The Smart Student Learning &amp; Placement Management System is a comprehensive platform built to streamline academic course delivery, homework assignments tracking, and career recruitment pipelines inside educational institutions and training organizations.
          </p>
          <hr className="my-4" />
          <h3 className="fw-bold mb-3">Key Objectives</h3>
          <ul className="list-group list-group-flush mb-4">
            <li className="list-group-item bg-transparent px-0 py-3">
              <strong>Structured Learning:</strong> Providing students a dedicated workspace to download course notes, slide materials, and view video lectures uploaded directly by verified instructors.
            </li>
            <li className="list-group-item bg-transparent px-0 py-3">
              <strong>Rigorous Evaluations:</strong> Enabling trainers to publish assignments with strict deadlines and grade submissions with detailed feedback and marks distributions.
            </li>
            <li className="list-group-item bg-transparent px-0 py-3">
              <strong>Placement Facilitation:</strong> Accelerating career pathways by allowing placement cells/admins to post jobs, track applicant criteria, and shortlist profiles for corporate interviews.
            </li>
          </ul>
        </div>
        <div className="col-lg-4">
          <div className="custom-card border p-4 bg-light">
            <h4 className="fw-bold mb-3">System Architecture</h4>
            <table className="table table-sm table-borderless text-muted small">
              <tbody>
                <tr>
                  <td className="fw-semibold">Frontend:</td>
                  <td>React.js (Vite) &amp; Bootstrap 5</td>
                </tr>
                <tr>
                  <td className="fw-semibold">Backend:</td>
                  <td>Node.js &amp; Express.js</td>
                </tr>
                <tr>
                  <td className="fw-semibold">Database:</td>
                  <td>MongoDB Atlas (Mongoose ODM)</td>
                </tr>
                <tr>
                  <td className="fw-semibold">Security:</td>
                  <td>JWT &amp; Bcrypt Password Hashing</td>
                </tr>
                <tr>
                  <td className="fw-semibold">File Uploads:</td>
                  <td>Multer Storage Engine</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
};

export default About;
