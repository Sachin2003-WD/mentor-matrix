const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema({
  firebaseUid: {
    type: String,
    required: true,
    unique: true,
    index: true
  },
  email: {
    type: String,
    required: true,
    unique: true,
    lowercase: true,
    trim: true
  },
  name: {
    type: String,
    required: true,
    trim: true
  },
  role: {
    type: String,
    enum: ['admin', 'faculty', 'student'],
    required: true,
    index: true
  },
  department: {
    type: String,
    trim: true
  },
  branch: {
    type: String,
    trim: true,
    index: true
  },
  phone: {
    type: String,
    trim: true
  },
  profilePicture: {
    type: String,
    default: null
  },
  // For students
  mentorId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    default: null,
    index: true
  },
  // For faculty
  mentees: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  }],
  // Additional fields
  isActive: {
    type: Boolean,
    default: true
  },
  lastLogin: {
    type: Date,
    default: Date.now
  },
  metadata: {
    type: Map,
    of: String
  }
}, {
  timestamps: true
});

// Indexes for better query performance
userSchema.index({ role: 1, branch: 1 });
userSchema.index({ role: 1, mentorId: 1 });
userSchema.index({ email: 1, role: 1 });

// Virtual for unassigned students
userSchema.virtual('isUnassigned').get(function() {
  return this.role === 'student' && !this.mentorId;
});

// Method to get user stats
userSchema.statics.getStats = async function() {
  const stats = await this.aggregate([
    {
      $group: {
        _id: '$role',
        count: { $sum: 1 }
      }
    }
  ]);
  
  const unassignedStudents = await this.countDocuments({
    role: 'student',
    mentorId: null
  });
  
  const result = {
    totalUsers: 0,
    totalAdmins: 0,
    totalFaculty: 0,
    totalStudents: 0,
    unassignedStudents
  };
  
  stats.forEach(stat => {
    result.totalUsers += stat.count;
    if (stat._id === 'admin') result.totalAdmins = stat.count;
    if (stat._id === 'faculty') result.totalFaculty = stat.count;
    if (stat._id === 'student') result.totalStudents = stat.count;
  });
  
  return result;
};

// Method to assign mentor
userSchema.methods.assignMentor = async function(mentorId) {
  if (this.role !== 'student') {
    throw new Error('Only students can be assigned mentors');
  }
  
  const mentor = await this.constructor.findById(mentorId);
  if (!mentor || mentor.role !== 'faculty') {
    throw new Error('Invalid mentor');
  }
  
  this.mentorId = mentorId;
  await this.save();
  
  // Add student to mentor's mentees
  if (!mentor.mentees.includes(this._id)) {
    mentor.mentees.push(this._id);
    await mentor.save();
  }
  
  return this;
};

// Method to remove mentor
userSchema.methods.removeMentor = async function() {
  if (this.role !== 'student' || !this.mentorId) {
    throw new Error('No mentor assigned');
  }
  
  const mentor = await this.constructor.findById(this.mentorId);
  if (mentor) {
    mentor.mentees = mentor.mentees.filter(id => !id.equals(this._id));
    await mentor.save();
  }
  
  this.mentorId = null;
  await this.save();
  
  return this;
};

module.exports = mongoose.model('User', userSchema);