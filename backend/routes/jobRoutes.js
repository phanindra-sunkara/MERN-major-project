const express = require('express');
const router = express.Router();
const {
  getJobs,
  getJobById,
  createJob,
  updateJob,
  deleteJob,
  applyForJob,
  getStudentApplications,
  getJobApplications,
  updateApplicationStatus
} = require('../controllers/jobController');
const { protect, authorize } = require('../middleware/authMiddleware');
const upload = require('../middleware/uploadMiddleware');

// Get student's job applications list
router.get('/my/applications', protect, authorize('student'), getStudentApplications);

// Base CRUD for jobs
router.route('/')
  .get(protect, getJobs)
  .post(protect, authorize('admin'), createJob);

router.route('/:id')
  .get(protect, getJobById)
  .put(protect, authorize('admin'), updateJob)
  .delete(protect, authorize('admin'), deleteJob);

// Apply for a job (Student)
router.post('/:id/apply', protect, authorize('student'), upload.single('resumeFile'), applyForJob);

// Get applications for a job (Admin)
router.get('/:id/applications', protect, authorize('admin'), getJobApplications);

// Update application status (Admin)
router.put('/applications/:applicationId/status', protect, authorize('admin'), updateApplicationStatus);

module.exports = router;
