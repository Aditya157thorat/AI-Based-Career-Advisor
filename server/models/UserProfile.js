const mongoose = require('mongoose');

const UserProfileSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
  phoneNumber: { type: String },
  dateOfBirth: { type: Date },
  onboarded: { type: Boolean, default: false },
  educationDetails: {
    highestQualification: { type: String },
    collegeName: { type: String },
    branch: { type: String },
    passingYear: { type: Number },
    cgpa: { type: Number },
  },
  skills: { type: [String], default: [] },
  careerGoals: { type: String },
}, { timestamps: true });

module.exports = mongoose.model('UserProfile', UserProfileSchema);
