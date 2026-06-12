const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const requireRole = require('../middleware/role');
const Job = require('../models/Job');

const { body, validationResult } = require('express-validator');

// Create job (trainer or admin)
router.post('/', auth, requireRole('trainer', 'admin'), [body('title').notEmpty().withMessage('Title required')], async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });
  try {
    const { title, company, description, location } = req.body;
    const job = new Job({ title, company, description, location, postedBy: req.user.id });
    await job.save();
    res.json(job);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server error');
  }
});

// List jobs
router.get('/', async (req, res) => {
  try {
    const jobs = await Job.find().populate('postedBy', 'name email');
    res.json(jobs);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server error');
  }
});

// Get job by id
router.get('/:id', async (req, res) => {
  try {
    const job = await Job.findById(req.params.id).populate('postedBy', 'name email').populate('applicants.applicant', 'name email');
    if (!job) return res.status(404).json({ msg: 'Job not found' });
    res.json(job);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server error');
  }
});

// Apply to job (student)
router.post('/:id/apply', auth, requireRole('student'), [body('resumeUrl').optional().isURL().withMessage('resumeUrl must be a valid URL')], async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });
  try {
    const { resumeUrl } = req.body;
    const job = await Job.findById(req.params.id);
    if (!job) return res.status(404).json({ msg: 'Job not found' });
    // prevent duplicate
    const already = job.applicants.find(a => String(a.applicant) === String(req.user.id));
    if (already) return res.status(400).json({ msg: 'Already applied' });
    job.applicants.push({ applicant: req.user.id, resumeUrl });
    await job.save();
    res.json(job);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server error');
  }
});

// Update applicant status (trainer or admin)
router.post('/:id/applicants/:applicantId/status', auth, requireRole('trainer', 'admin'), async (req, res) => {
  try {
    const { status } = req.body;
    const job = await Job.findById(req.params.id);
    if (!job) return res.status(404).json({ msg: 'Job not found' });
    const app = job.applicants.id(req.params.applicantId);
    if (!app) return res.status(404).json({ msg: 'Applicant not found' });
    app.status = status;
    await job.save();
    res.json(app);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server error');
  }
});

// Delete job (trainer owner or admin)
router.delete('/:id', auth, requireRole('trainer', 'admin'), async (req, res) => {
  try {
    const job = await Job.findById(req.params.id);
    if (!job) return res.status(404).json({ msg: 'Job not found' });

    if (req.user.role !== 'admin' && String(job.postedBy) !== String(req.user.id)) {
      return res.status(403).json({ msg: 'Not authorized to delete this job' });
    }

    await Job.findByIdAndDelete(req.params.id);
    res.json({ msg: 'Job deleted' });
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server error');
  }
});

module.exports = router;
