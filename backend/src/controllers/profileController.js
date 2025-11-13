const User = require('../models/User');
const bcrypt = require('bcryptjs');
const { getStorage } = require('../config/firebase');
const { emitToUser } = require('../config/socket');

// @desc    Update user profile
// @route   PUT /api/profile
// @access  Private
exports.updateProfile = async (req, res) => {
  try {
    const userId = req.user.id;
    const { name, phone, department, branch } = req.body;

    const updates = {};
    if (name) updates.name = name;
    if (phone) updates.phone = phone;
    if (department) updates.department = department;
    if (branch) updates.branch = branch;

    const user = await User.findByIdAndUpdate(
      userId,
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
    emitToUser(userId, 'profile_updated', { user });

    res.status(200).json({
      success: true,
      message: 'Profile updated successfully',
      user
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error updating profile',
      error: error.message
    });
  }
};

// @desc    Upload profile picture
// @route   POST /api/profile/picture
// @access  Private
exports.uploadProfilePicture = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: 'No file uploaded'
      });
    }

    const userId = req.user.id;
    const file = req.file;

    // Upload to Firebase Storage
    const bucket = getStorage().bucket();
    const fileName = `profile-pictures/${userId}/${Date.now()}_${file.originalname}`;
    const fileUpload = bucket.file(fileName);

    const stream = fileUpload.createWriteStream({
      metadata: {
        contentType: file.mimetype
      }
    });

    stream.on('error', (error) => {
      console.error('Upload error:', error);
      return res.status(500).json({
        success: false,
        message: 'Error uploading file',
        error: error.message
      });
    });

    stream.on('finish', async () => {
      // Make file public
      await fileUpload.makePublic();

      // Get public URL
      const publicUrl = `https://storage.googleapis.com/${bucket.name}/${fileName}`;

      // Update user profile
      const user = await User.findByIdAndUpdate(
        userId,
        { profilePicture: publicUrl },
        { new: true }
      );

      // Emit real-time update
      emitToUser(userId, 'profile_picture_updated', {
        profilePicture: publicUrl
      });

      res.status(200).json({
        success: true,
        message: 'Profile picture uploaded successfully',
        profilePicture: publicUrl,
        user
      });
    });

    stream.end(file.buffer);
  } catch (error) {
    console.error('Profile picture upload error:', error);
    res.status(500).json({
      success: false,
      message: 'Error uploading profile picture',
      error: error.message
    });
  }
};

// @desc    Change password
// @route   PUT /api/profile/password
// @access  Private
exports.changePassword = async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body;

    if (!currentPassword || !newPassword) {
      return res.status(400).json({
        success: false,
        message: 'Current password and new password are required'
      });
    }

    if (newPassword.length < 6) {
      return res.status(400).json({
        success: false,
        message: 'New password must be at least 6 characters'
      });
    }

    // Note: Password is managed by Firebase Auth
    // This endpoint should trigger Firebase password update
    res.status(200).json({
      success: true,
      message: 'Password change request received. Please update via Firebase Auth.'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error changing password',
      error: error.message
    });
  }
};

// @desc    Get user profile
// @route   GET /api/profile
// @access  Private
exports.getProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user.id)
      .populate('mentorId', 'name email profilePicture department phone')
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
      message: 'Error fetching profile',
      error: error.message
    });
  }
};