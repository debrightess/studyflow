const express = require('express');
const { Course } = require('../models/index');
const { protect } = require('../middleware/auth');

const router = express.Router();

/* GET /api/courses */
router.get('/', protect, async (req, res) => {
  try {
    const courses = await Course.find({ user: req.user._id }).sort({ createdAt: -1 });
    res.json(courses);
  } catch (err) { res.status(500).json({ message: err.message }); }
});

/* POST /api/courses */
router.post('/', protect, async (req, res) => {
  try {
    const course = await Course.create({ user: req.user._id, ...req.body });
    res.status(201).json(course);
  } catch (err) { res.status(500).json({ message: err.message }); }
});

/* PUT /api/courses/:id */
router.put('/:id', protect, async (req, res) => {
  try {
    const course = await Course.findOne({ _id: req.params.id, user: req.user._id });
    if (!course) return res.status(404).json({ message: 'Course not found' });
    Object.assign(course, req.body);
    await course.save();
    res.json(course);
  } catch (err) { res.status(500).json({ message: err.message }); }
});

/* DELETE /api/courses/:id */
router.delete('/:id', protect, async (req, res) => {
  try {
    const course = await Course.findOneAndDelete({ _id: req.params.id, user: req.user._id });
    if (!course) return res.status(404).json({ message: 'Course not found' });
    res.json({ message: 'Course deleted' });
  } catch (err) { res.status(500).json({ message: err.message }); }
});

module.exports = router;
