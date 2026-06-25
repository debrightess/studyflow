/* ── sessions.js ── */
const express       = require('express');
const { StudySession } = require('../models/index');
const { protect }   = require('../middleware/auth');

const sRouter = express.Router();

/* GET /api/sessions */
sRouter.get('/', protect, async (req, res) => {
  try {
    const sessions = await StudySession.find({ user: req.user._id })
      .populate('course', 'name code color')
      .sort({ date: -1 })
      .limit(50);
    res.json(sessions);
  } catch (err) { res.status(500).json({ message: err.message }); }
});

/* POST /api/sessions */
sRouter.post('/', protect, async (req, res) => {
  try {
    const session = await StudySession.create({ user: req.user._id, ...req.body });
    await session.populate('course', 'name code color');
    res.status(201).json(session);
  } catch (err) { res.status(500).json({ message: err.message }); }
});

/* GET /api/sessions/weekly-stats */
sRouter.get('/weekly-stats', protect, async (req, res) => {
  try {
    const now   = new Date();
    const start = new Date(now);
    start.setDate(start.getDate() - 6);
    start.setHours(0, 0, 0, 0);

    const sessions = await StudySession.find({
      user: req.user._id,
      date: { $gte: start },
    });

    const labels = [];
    const data   = [];
    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const label = d.toLocaleDateString('en-GB', { weekday: 'short' });
      const hrs = sessions
        .filter((s) => new Date(s.date).toDateString() === d.toDateString())
        .reduce((sum, s) => sum + s.duration / 60, 0);
      labels.push(label);
      data.push(+hrs.toFixed(1));
    }

    res.json({ labels, data });
  } catch (err) { res.status(500).json({ message: err.message }); }
});

module.exports = sRouter;

/* ─────────────────────────────────────────── */

/* ── analytics.js ── */
const aExpress     = require('express');
const { Task, StudySession: SS, Course } = require('../models/index');
const { protect: aProtect } = require('../middleware/auth');

const aRouter = aExpress.Router();

/* GET /api/analytics/summary */
aRouter.get('/summary', aProtect, async (req, res) => {
  try {
    const uid = req.user._id;
    const [total, done, courses, sessions] = await Promise.all([
      Task.countDocuments({ user: uid }),
      Task.countDocuments({ user: uid, status: 'completed' }),
      Course.countDocuments({ user: uid }),
      SS.find({ user: uid }),
    ]);

    const totalHours = +(sessions.reduce((s, x) => s + x.duration / 60, 0).toFixed(1));

    const wkStart = new Date(); wkStart.setDate(wkStart.getDate() - 7);
    const weeklyHours = +(sessions
      .filter((s) => new Date(s.date) >= wkStart)
      .reduce((acc, x) => acc + x.duration / 60, 0).toFixed(1));

    res.json({
      totalTasks:     total,
      completedTasks: done,
      totalCourses:   courses,
      totalHours,
      weeklyHours,
      completionRate: total ? Math.round((done / total) * 100) : 0,
    });
  } catch (err) { res.status(500).json({ message: err.message }); }
});

/* GET /api/analytics/course-distribution */
aRouter.get('/course-distribution', aProtect, async (req, res) => {
  try {
    const uid  = req.user._id;
    const crs  = await Course.find({ user: uid });
    const sess = await SS.find({ user: uid });

    const dist = crs.map((c) => ({
      name:  c.code,
      color: c.color,
      hours: +(sess
        .filter((s) => String(s.course) === String(c._id))
        .reduce((sum, s) => sum + s.duration / 60, 0)
        .toFixed(1)),
    }));

    res.json(dist);
  } catch (err) { res.status(500).json({ message: err.message }); }
});

module.exports = aRouter;
