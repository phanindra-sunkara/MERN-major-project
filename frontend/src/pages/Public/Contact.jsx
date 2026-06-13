import React, { useState } from 'react';

const Contact = () => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    subject: '',
    message: ''
  });
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    setSubmitted(true);
    setFormData({ name: '', email: '', subject: '', message: '' });
    setTimeout(() => setSubmitted(false), 5000);
  };

  return (
    <div className="container py-5">
      <div className="row g-5">
        <div className="col-lg-6">
          <h1 className="fw-bold mb-4">Contact System Support</h1>
          <p className="text-muted mb-4">
            Have questions about system registrations, profile configurations, or course structures? Submit a message and our support team will reach out.
          </p>

          <form onSubmit={handleSubmit} className="custom-card border p-4">
            {submitted && (
              <div className="alert alert-success d-flex align-items-center mb-4" role="alert">
                <i className="bi bi-check-circle-fill me-2"></i>
                <div>Your message has been sent successfully. We will get back to you shortly.</div>
              </div>
            )}
            <div className="mb-3">
              <label htmlFor="contactName" className="form-label">Full Name</label>
              <input
                type="text"
                id="contactName"
                className="form-control"
                required
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              />
            </div>
            <div className="mb-3">
              <label htmlFor="contactEmail" className="form-label">Email Address</label>
              <input
                type="email"
                id="contactEmail"
                className="form-control"
                required
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
              />
            </div>
            <div className="mb-3">
              <label htmlFor="contactSubject" className="form-label">Subject</label>
              <input
                type="text"
                id="contactSubject"
                className="form-control"
                required
                value={formData.subject}
                onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
              />
            </div>
            <div className="mb-3">
              <label htmlFor="contactMessage" className="form-label">Message Details</label>
              <textarea
                id="contactMessage"
                rows="4"
                className="form-control"
                required
                value={formData.message}
                onChange={(e) => setFormData({ ...formData, message: e.target.value })}
              ></textarea>
            </div>
            <button type="submit" className="btn btn-brand-primary w-100">Send Message</button>
          </form>
        </div>

        <div className="col-lg-6">
          <div className="h-100 d-flex flex-column justify-content-between p-4 custom-card border bg-light">
            <div>
              <h4 className="fw-bold mb-4">Institutional Location</h4>
              <p className="d-flex align-items-start gap-3 text-muted">
                <i className="bi bi-geo-alt-fill text-primary fs-5"></i>
                <span>
                  100 Technology Plaza, University Center<br />
                  Academic Block IV, Suite 500<br />
                  New York, NY 10001
                </span>
              </p>
              <p className="d-flex align-items-center gap-3 text-muted mt-3">
                <i className="bi bi-telephone-fill text-primary fs-5"></i>
                <span>+1 (212) 555-0199</span>
              </p>
              <p className="d-flex align-items-center gap-3 text-muted mt-3">
                <i className="bi bi-envelope-fill text-primary fs-5"></i>
                <span>support@smartlearnportal.org</span>
              </p>
            </div>
            <div className="mt-4 border-top pt-4">
              <h5 className="fw-semibold text-dark mb-2">Office Hours</h5>
              <p className="text-muted small mb-0">Monday – Friday: 9:00 AM – 5:00 PM EST</p>
              <p className="text-muted small">Saturday &amp; Sunday: Closed</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Contact;
