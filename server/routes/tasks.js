const express = require('express');
const { Task } = require('../models/index');
const { protect } = require('../middleware/auth');

const router = express.Router();

/* GET /api/tasks */
router.get('/', protect, async (req, res) => {
  try {
    const { status, priority, course } = req.query;
    const filter = { user: req.user._id };
    if (status)   filter.status   = status;
    if (priority) filter.priority = priority;
    if (course)   filter.course   = course;

    const tasks = await Task.find(filter)
      .populate('course', 'name code color')
      .sort({ dueDate: 1 });
    res.json(tasks);
  } catch (err) { res.status(500).json({ message: err.message }); }
});

/* POST /api/tasks */
router.post('/', protect, async (req, res) => {
  try {
    const task = await Task.create({ user: req.user._id, ...req.body });
    await task.populate('course', 'name code color');
    res.status(201).json(task);
  } catch (err) { res.status(500).json({ message: err.message }); }
});

/* PUT /api/tasks/:id */
router.put('/:id', protect, async (req, res) => {
  try {
    const task = await Task.findOne({ _id: req.params.id, user: req.user._id });
    if (!task) return res.status(404).json({ message: 'Task not found' });

    if (req.body.status === 'completed' && task.status !== 'completed') {
      req.body.completedAt = new Date();
    }
    Object.assign(task, req.body);
    await task.save();
    await task.populate('course', 'name code color');
    res.json(task);
  } catch (err) { res.status(500).json({ message: err.message }); }
});

/* DELETE /api/tasks/:id */
router.delete('/:id', protect, async (req, res) => {
  try {
    const task = await Task.findOneAndDelete({ _id: req.params.id, user: req.user._id });
    if (!task) return res.status(404).json({ message: 'Task not found' });
    res.json({ message: 'Task deleted' });
  } catch (err) { res.status(500).json({ message: err.message }); }
});

module.exports = router;
