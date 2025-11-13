const express = require('express');
const router = express.Router();
const {
  getAllUsers,
  getUserById,
  getUsersByRole,
  getUnassignedStudents,
  getUserStats,
  updateUser,
  deleteUser
} = require('../controllers/userController');
const { protect, authorize } = require('../middleware/auth');

router.use(protect);

router.get('/', authorize('admin', 'faculty'), getAllUsers);
router.get('/stats', authorize('admin'), getUserStats);
router.get('/role/:role', getUsersByRole);
router.get('/unassigned/students', authorize('admin', 'faculty'), getUnassignedStudents);
router.get('/:id', getUserById);
router.put('/:id', updateUser);
router.delete('/:id', authorize('admin'), deleteUser);

module.exports = router;