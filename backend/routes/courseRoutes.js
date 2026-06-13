const express = require('express');
const router = express.Router();
const {
  getCourses,
  getCourseById,
  createCourse,
  updateCourse,
  deleteCourse,
  enrollInCourse,
  getEnrolledCourses,
  getTrainerCourses,
  uploadCourseMaterial
} = require('../controllers/courseController');
const { protect, authorize } = require('../middleware/authMiddleware');
const upload = require('../middleware/uploadMiddleware');

// Get enrolled courses (student) and created courses (trainer)
// These are placed BEFORE route '/:id' to prevent conflict
router.get('/my/enrolled', protect, authorize('student'), getEnrolledCourses);
router.get('/my/created', protect, authorize('trainer'), getTrainerCourses);

// Public course listing and course creation (Trainer/Admin)
router.route('/')
  .get(getCourses)
  .post(protect, authorize('trainer', 'admin'), createCourse);

// Course specific actions
router.route('/:id')
  .get(protect, getCourseById)
  .put(protect, authorize('trainer', 'admin'), updateCourse)
  .delete(protect, authorize('trainer', 'admin'), deleteCourse);

// Enroll in a course (Student)
router.post('/:id/enroll', protect, authorize('student'), enrollInCourse);

// Upload materials (Trainer/Admin)
router.post('/:id/material', protect, authorize('trainer', 'admin'), upload.single('material'), uploadCourseMaterial);

module.exports = router;
