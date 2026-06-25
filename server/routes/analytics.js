// The analytics router is defined inside routes/sessions.js
// and exported as aRouter. Re-export it here so server.js can require('./routes/analytics').

const { aRouter } = (() => {
  // We inline the analytics router to keep the file count clean.
  const express = require('express');
  const { Task, StudySession, Course } = require('../models/index');
  const { protect } = require('../middleware/auth');
  const router = express.Router();

  router.get('/summary', protect, async (req, res) => {
    try {
      const uid = req.user._id;
      const [total, done, courses, sessions] = await Promise.all([
        Task.countDocuments({ user: uid }),
        Task.countDocuments({ user: uid, status: 'completed' }),
        Course.countDocuments({ user: uid }),
        StudySession.find({ user: uid }),
      ]);
      const totalHours   = +(sessions.reduce((s, x) => s + x.duration / 60, 0).toFixed(1));
      const wkStart      = new Date(); wkStart.setDate(wkStart.getDate() - 7);
      const weeklyHours  = +(sessions.filter(s => new Date(s.date) >= wkStart)
        .reduce((acc, x) => acc + x.duration / 60, 0).toFixed(1));
      res.json({
        totalTasks: total, completedTasks: done, totalCourses: courses,
        totalHours, weeklyHours,
        completionRate: total ? Math.round((done / total) * 100) : 0,
      });
    } catch (err) { res.status(500).json({ message: err.message }); }
  });

  router.get('/course-distribution', protect, async (req, res) => {
    try {
      const uid  = req.user._id;
      const crs  = await Course.find({ user: uid });
      const sess = await StudySession.find({ user: uid });
      const dist = crs.map(c => ({
        name:  c.code,
        color: c.color,
        hours: +(sess.filter(s => String(s.course) === String(c._id))
          .reduce((sum, s) => sum + s.duration / 60, 0).toFixed(1)),
      }));
      res.json(dist);
    } catch (err) { res.status(500).json({ message: err.message }); }
  });

  return { aRouter: router };
})();

module.exports = aRouter;
