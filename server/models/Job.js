const mongoose = require('mongoose');

const ApplicantSchema = new mongoose.Schema({
  applicant: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  resumeUrl: { type: String },
  status: { type: String, enum: ['applied','shortlisted','rejected','hired'], default: 'applied' },
  appliedAt: { type: Date, default: Date.now }
});

const JobSchema = new mongoose.Schema({
  title: { type: String, required: true },
  company: { type: String },
  description: { type: String },
  location: { type: String },
  postedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  applicants: [ApplicantSchema],
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Job', JobSchema);
