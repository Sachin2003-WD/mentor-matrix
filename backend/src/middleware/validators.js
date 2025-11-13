const { body, validationResult } = require('express-validator');

// Validation middleware
exports.validate = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      errors: errors.array()
    });
  }
  next();
};

// User registration validation
exports.registerValidation = [
  body('email').isEmail().withMessage('Please provide a valid email'),
  body('name').trim().notEmpty().withMessage('Name is required'),
  body('role').isIn(['admin', 'faculty', 'student']).withMessage('Invalid role'),
  body('department').optional().trim(),
  body('branch').optional().trim()
];

// Message validation
exports.messageValidation = [
  body('recipientId').notEmpty().withMessage('Recipient ID is required'),
  body('content').trim().notEmpty().withMessage('Message content is required'),
  body('messageType').optional().isIn(['text', 'file', 'image', 'meeting_invite'])
];

// Profile update validation
exports.profileUpdateValidation = [
  body('name').optional().trim().notEmpty().withMessage('Name cannot be empty'),
  body('phone').optional().trim(),
  body('department').optional().trim(),
  body('branch').optional().trim()
];

// Password change validation
exports.passwordChangeValidation = [
  body('currentPassword').notEmpty().withMessage('Current password is required'),
  body('newPassword')
    .isLength({ min: 6 })
    .withMessage('New password must be at least 6 characters')
];

// Mentor assignment validation
exports.mentorAssignmentValidation = [
  body('studentId').notEmpty().withMessage('Student ID is required'),
  body('mentorId').notEmpty().withMessage('Mentor ID is required')
];