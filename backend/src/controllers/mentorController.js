const User = require('../models/User');
const { emitToUser, emitToAll } = require('../config/socket');

// @desc    Assign mentor to student
// @route   POST /api/mentors/assign
// @access  Private (Admin, Faculty)
exports.assignMentor = async (req, res) => {
  try {
    const { studentId, mentorId } = req.body;

    // Validate input
    if (!studentId || !mentorId) {
      return res.status(400).json({
        success: false,
        message: 'Student ID and Mentor ID are required'
      });
    }

    // Get student
    const student = await User.findById(studentId);
    if (!student || student.role !== 'student') {
      return res.status(404).json({
        success: false,
        message: 'Student not found'
      });
    }

    // Get mentor
    const mentor = await User.findById(mentorId);
    if (!mentor || mentor.role !== 'faculty') {
      return res.status(404).json({
        success: false,
        message: 'Mentor not found'
      });
    }

    // Remove old mentor if exists
    if (student.mentorId) {
      const oldMentor = await User.findById(student.mentorId);
      if (oldMentor) {
        oldMentor.mentees = oldMentor.mentees.filter(
          id => !id.equals(student._id)
        );
        await oldMentor.save();
      }
    }

    // Assign new mentor
    student.mentorId = mentorId;
    await student.save();

    // Add student to mentor's mentees
    if (!mentor.mentees.includes(studentId)) {
      mentor.mentees.push(studentId);
      await mentor.save();
    }

    // Populate data for response
    await student.populate('mentorId', 'name email profilePicture department');
    await mentor.populate('mentees', 'name email profilePicture department');

    // Emit real-time updates
    emitToUser(studentId, 'mentor_assigned', {
      mentor: {
        id: mentor._id,
        name: mentor.name,
        email: mentor.email,
        profilePicture: mentor.profilePicture
      }
    });

    emitToUser(mentorId, 'mentee_added', {
      student: {
        id: student._id,
        name: student.name,
        email: student.email,
        profilePicture: student.profilePicture
      }
    });

    emitToAll('assignment_updated', {
      studentId: student._id,
      mentorId: mentor._id
    });

    res.status(200).json({
      success: true,
      message: 'Mentor assigned successfully',
      student,
      mentor
    });
  } catch (error) {
    console.error('Assign mentor error:', error);
    res.status(500).json({
      success: false,
      message: 'Error assigning mentor',
      error: error.message
    });
  }
};

// @desc    Remove mentor from student
// @route   POST /api/mentors/remove
// @access  Private (Admin)
exports.removeMentor = async (req, res) => {
  try {
    const { studentId } = req.body;

    const student = await User.findById(studentId);
    if (!student || student.role !== 'student') {
      return res.status(404).json({
        success: false,
        message: 'Student not found'
      });
    }

    if (!student.mentorId) {
      return res.status(400).json({
        success: false,
        message: 'Student has no mentor assigned'
      });
    }

    const mentorId = student.mentorId;

    // Remove mentor
    await student.removeMentor();

    // Emit real-time updates
    emitToUser(studentId, 'mentor_removed', {});
    emitToUser(mentorId.toString(), 'mentee_removed', { studentId });
    emitToAll('assignment_updated', { studentId, mentorId: null });

    res.status(200).json({
      success: true,
      message: 'Mentor removed successfully',
      student
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error removing mentor',
      error: error.message
    });
  }
};

// @desc    Get mentor's mentees
// @route   GET /api/mentors/:mentorId/mentees
// @access  Private
exports.getMentorMentees = async (req, res) => {
  try {
    const { mentorId } = req.params;

    const mentor = await User.findById(mentorId)
      .populate('mentees', 'name email profilePicture department branch');

    if (!mentor || mentor.role !== 'faculty') {
      return res.status(404).json({
        success: false,
        message: 'Mentor not found'
      });
    }

    res.status(200).json({
      success: true,
      count: mentor.mentees.length,
      mentees: mentor.mentees
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error fetching mentees',
      error: error.message
    });
  }
};

// @desc    Get student's mentor
// @route   GET /api/mentors/student/:studentId
// @access  Private
exports.getStudentMentor = async (req, res) => {
  try {
    const { studentId } = req.params;

    const student = await User.findById(studentId)
      .populate('mentorId', 'name email profilePicture department branch phone');

    if (!student || student.role !== 'student') {
      return res.status(404).json({
        success: false,
        message: 'Student not found'
      });
    }

    res.status(200).json({
      success: true,
      mentor: student.mentorId
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error fetching mentor',
      error: error.message
    });
  }
};