const User = require('../models/User');
const { emitToAll, emitToRole } = require('../config/socket');

// @desc    Get all users with filters
// @route   GET /api/users
// @access  Private (Admin, Faculty)
exports.getAllUsers = async (req, res) => {
  try {
    const { role, branch, department, search } = req.query;
    
    let query = { isActive: true };
    
    if (role) query.role = role;
    if (branch) query.branch = branch;
    if (department) query.department = department;
    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } }
      ];
    }

    const users = await User.find(query)
      .populate('mentorId', 'name email profilePicture')
      .populate('mentees', 'name email profilePicture')
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: users.length,
      users
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error fetching users',
      error: error.message
    });
  }
};

// @desc    Get user by ID
// @route   GET /api/users/:id
// @access  Private
exports.getUserById = async (req, res) => {
  try {
    const user = await User.findById(req.params.id)
      .populate('mentorId', 'name email profilePicture department')
      .populate('mentees', 'name email profilePicture department');

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    res.status(200).json({
      success: true,
      user
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error fetching user',
      error: error.message
    });
  }
};

// @desc    Get users by role
// @route   GET /api/users/role/:role
// @access  Private
exports.getUsersByRole = async (req, res) => {
  try {
    const { role } = req.params;
    const { branch, department } = req.query;

    let query = { role, isActive: true };
    if (branch) query.branch = branch;
    if (department) query.department = department;

    const users = await User.find(query)
      .populate('mentorId', 'name email profilePicture')
      .populate('mentees', 'name email profilePicture')
      .sort({ name: 1 });

    res.status(200).json({
      success: true,
      count: users.length,
      users
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error fetching users by role',
      error: error.message
    });
  }
};

// @desc    Get unassigned students
// @route   GET /api/users/unassigned/students
// @access  Private (Admin, Faculty)
exports.getUnassignedStudents = async (req, res) => {
  try {
    const { branch, department } = req.query;
    
    let query = {
      role: 'student',
      mentorId: null,
      isActive: true
    };
    
    if (branch) query.branch = branch;
    if (department) query.department = department;

    const students = await User.find(query).sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: students.length,
      students
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error fetching unassigned students',
      error: error.message
    });
  }
};

// @desc    Get user statistics
// @route   GET /api/users/stats
// @access  Private (Admin)
exports.getUserStats = async (req, res) => {
  try {
    const stats = await User.getStats();

    res.status(200).json({
      success: true,
      stats
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error fetching statistics',
      error: error.message
    });
  }
};

// @desc    Update user
// @route   PUT /api/users/:id
// @access  Private (Admin or Self)
exports.updateUser = async (req, res) => {
  try {
    const { id } = req.params;
    const updates = req.body;

    // Check if user can update
    if (req.user.role !== 'admin' && req.user.id !== id) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to update this user'
      });
    }

    // Prevent role change unless admin
    if (updates.role && req.user.role !== 'admin') {
      delete updates.role;
    }

    const user = await User.findByIdAndUpdate(
      id,
      { $set: updates },
      { new: true, runValidators: true }
    ).populate('mentorId mentees');

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    // Emit real-time update
    emitToAll('user_updated', { user });

    res.status(200).json({
      success: true,
      message: 'User updated successfully',
      user
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error updating user',
      error: error.message
    });
  }
};

// @desc    Delete user
// @route   DELETE /api/users/:id
// @access  Private (Admin only)
exports.deleteUser = async (req, res) => {
  try {
    const user = await User.findById(req.params.id);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    // Soft delete
    user.isActive = false;
    await user.save();

    // Emit real-time update
    emitToAll('user_deleted', { userId: user._id });

    res.status(200).json({
      success: true,
      message: 'User deleted successfully'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error deleting user',
      error: error.message
    });
  }
};