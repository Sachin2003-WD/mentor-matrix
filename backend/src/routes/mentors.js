const express = require('express');
const router = express.Router();
const {
  assignMentor,
  removeMentor,
  getMentorMentees,
  getStudentMentor
} = require('../controllers/mentorController');
const { protect, authorize } = require('../middleware/auth');

router.use(protect);

router.post('/assign', authorize('admin', 'faculty'), assignMentor);
router.post('/remove', authorize('admin'), removeMentor);
router.get('/:mentorId/mentees', getMentorMentees);
router.get('/student/:studentId', getStudentMentor);

module.exports = router;