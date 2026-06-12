const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const requireRole = require('../middleware/role');
const Assignment = require('../models/Assignment');

// Get assignment
router.get('/:id', auth, async (req, res) => {
  try {
    const assignment = await Assignment.findById(req.params.id)
      .populate('course')
      .populate('submissions.student', 'name email');
    
    if (!assignment) return res.status(404).json({ msg: 'Assignment not found' });
    
    let assignmentObj = assignment.toObject();
    
    // Students should only see their own submissions
    if (req.user.role === 'student') {
      assignmentObj.submissions = assignmentObj.submissions.filter(
        sub => String(sub.student?._id || sub.student) === String(req.user.id)
      );
    }
    
    res.json(assignmentObj);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server error');
  }
});

const { body, validationResult } = require('express-validator');

// Submit assignment (student)
router.post('/:id/submit', auth, requireRole('student'), [body('content').notEmpty().withMessage('Content required')], async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });
  try {
    const { content, fileUrl } = req.body;
    const assignment = await Assignment.findById(req.params.id);
    if (!assignment) return res.status(404).json({ msg: 'Assignment not found' });
    
    // Check if user already submitted
    const existingIndex = assignment.submissions.findIndex(
      sub => String(sub.student) === String(req.user.id)
    );
    
    if (existingIndex !== -1) {
      assignment.submissions[existingIndex].content = content;
      assignment.submissions[existingIndex].fileUrl = fileUrl;
      assignment.submissions[existingIndex].submittedAt = new Date();
      assignment.submissions[existingIndex].grade = undefined;
      assignment.submissions[existingIndex].feedback = undefined;
    } else {
      assignment.submissions.push({ student: req.user.id, content, fileUrl });
    }
    
    await assignment.save();
    
    // Retrieve populated assignment to return
    const updatedAssignment = await Assignment.findById(req.params.id)
      .populate('course')
      .populate('submissions.student', 'name email');
      
    let assignmentObj = updatedAssignment.toObject();
    if (req.user.role === 'student') {
      assignmentObj.submissions = assignmentObj.submissions.filter(
        sub => String(sub.student?._id || sub.student) === String(req.user.id)
      );
    }
    
    res.json(assignmentObj);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server error');
  }
});

// Grade submission (trainer)
router.post('/:id/grade', auth, requireRole('trainer'), async (req, res) => {
  try {
    const { submissionId, grade, feedback } = req.body;
    const assignment = await Assignment.findById(req.params.id);
    if (!assignment) return res.status(404).json({ msg: 'Assignment not found' });
    const sub = assignment.submissions.id(submissionId);
    if (!sub) return res.status(404).json({ msg: 'Submission not found' });
    
    sub.grade = Number(grade);
    sub.feedback = feedback;
    await assignment.save();
    res.json(sub);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server error');
  }
});

module.exports = router;
