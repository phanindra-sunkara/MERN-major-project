const express = require('express');
const router = express.Router();
const {
  createAssignment,
  getCourseAssignments,
  getAssignmentById,
  updateAssignment,
  deleteAssignment,
  submitAssignment,
  getStudentSubmissions,
  getAssignmentSubmissions,
  gradeSubmission
} = require('../controllers/assignmentController');
const { protect, authorize } = require('../middleware/authMiddleware');
const upload = require('../middleware/uploadMiddleware');

// Get student submissions list
router.get('/my/submissions', protect, authorize('student'), getStudentSubmissions);

// Base CRUD for assignments
router.post('/', protect, authorize('trainer', 'admin'), createAssignment);

router.route('/:id')
  .get(protect, getAssignmentById)
  .put(protect, authorize('trainer', 'admin'), updateAssignment)
  .delete(protect, authorize('trainer', 'admin'), deleteAssignment);

// Fetch assignments per course
router.get('/course/:courseId', protect, getCourseAssignments);

// Submit an assignment (Student)
router.post('/:id/submit', protect, authorize('student'), upload.single('submissionFile'), submitAssignment);

// Get submissions for evaluation (Trainer/Admin)
router.get('/:id/submissions', protect, authorize('trainer', 'admin'), getAssignmentSubmissions);

// Grade a student submission (Trainer/Admin)
router.put('/submissions/:submissionId/grade', protect, authorize('trainer', 'admin'), gradeSubmission);

module.exports = router;
