const express = require('express');
const router = express.Router();
const {
  registerUser,
  loginUser,
  getUserProfile,
  updateUserProfile,
  getUsers,
  updateUserStatus,
  updateUserRole
} = require('../controllers/authController');
const { protect, authorize } = require('../middleware/authMiddleware');
const upload = require('../middleware/uploadMiddleware');

// Public routes
router.post('/register', registerUser);
router.post('/login', loginUser);

// User profile routes
router.route('/profile')
  .get(protect, getUserProfile)
  .put(protect, upload.single('resume'), updateUserProfile);

// Admin-only user management routes
router.route('/users')
  .get(protect, authorize('admin'), getUsers);

router.route('/users/:id/status')
  .patch(protect, authorize('admin'), updateUserStatus);

router.route('/users/:id/role')
  .patch(protect, authorize('admin'), updateUserRole);

module.exports = router;
