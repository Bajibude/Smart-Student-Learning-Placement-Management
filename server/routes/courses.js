const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const requireRole = require('../middleware/role');
const Course = require('../models/Course');
const Assignment = require('../models/Assignment');

const { body, validationResult } = require('express-validator');

// Create a course (trainer or admin)
router.post(
  '/',
  auth,
  requireRole('trainer', 'admin'),
  [body('title').notEmpty().withMessage('Title required')],
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });
    try {
      const { title, description } = req.body;
      const course = new Course({ title, description, trainer: req.user.id });
      await course.save();
      res.json(course);
    } catch (err) {
      console.error(err.message);
      res.status(500).send('Server error');
    }
  }
);

// List courses
router.get('/', async (req, res) => {
  try {
    const courses = await Course.find().populate('trainer', 'name email');
    res.json(courses);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server error');
  }
});

// List trainer-managed courses
router.get('/managed', auth, requireRole('trainer', 'admin'), async (req, res) => {
  try {
    const courses = await Course.find({ trainer: req.user.id }).populate('trainer', 'name email');
    res.json(courses);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server error');
  }
});

// List student-enrolled courses
router.get('/enrolled', auth, requireRole('student'), async (req, res) => {
  try {
    const courses = await Course.find({ students: req.user.id }).populate('trainer', 'name email');
    res.json(courses);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server error');
  }
});

// Get course by id
router.get('/:id', async (req, res) => {
  try {
    const course = await Course.findById(req.params.id)
      .populate('trainer', 'name email')
      .populate('students', 'name email')
      .populate('assignments');
    if (!course) return res.status(404).json({ msg: 'Course not found' });
    res.json(course);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server error');
  }
});

// Delete course (trainer owner or admin)
router.delete('/:id', auth, async (req, res) => {
  try {
    const course = await Course.findById(req.params.id);
    if (!course) return res.status(404).json({ msg: 'Course not found' });

    if (req.user.role !== 'admin' && String(course.trainer) !== String(req.user.id)) {
      return res.status(403).json({ msg: 'Not authorized to delete this course' });
    }

    // Delete associated assignments
    await Assignment.deleteMany({ course: req.params.id });
    await Course.findByIdAndDelete(req.params.id);

    res.json({ msg: 'Course deleted' });
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server error');
  }
});

// Enroll in course (student)
router.post('/:id/enroll', auth, requireRole('student'), async (req, res) => {
  try {
    const course = await Course.findById(req.params.id);
    if (!course) return res.status(404).json({ msg: 'Course not found' });
    if (!course.students.includes(req.user.id)) course.students.push(req.user.id);
    await course.save();
    res.json(course);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server error');
  }
});

// Add assignment to course (trainer)
router.post('/:id/assignments', auth, requireRole('trainer'), async (req, res) => {
  try {
    const course = await Course.findById(req.params.id);
    if (!course) return res.status(404).json({ msg: 'Course not found' });
    const { title, description, dueDate } = req.body;
    const assignment = new Assignment({ title, description, course: course._id, dueDate });
    await assignment.save();
    course.assignments.push(assignment._id);
    await course.save();
    res.json(assignment);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server error');
  }
});

module.exports = router;
