/* ============================================================
   routes/auth.js
   ============================================================ */
const express   = require('express');
const jwt       = require('jsonwebtoken');
const { body, validationResult } = require('express-validator');
const User      = require('../models/User');   // works because User.js exports the model
const { protect } = require('../middleware/auth');

const router = express.Router();

const sign = (id) =>
  jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: '30d' });

const safe = (user, token) => ({
  _id:        user._id,
  name:       user.name,
  email:      user.email,
  university: user.university,
  year:       user.year,
  program:    user.program,
  weeklyGoal: user.weeklyGoal,
  streak:     user.streak,
  token,
});

/* POST /api/auth/register */
router.post(
  '/register',
  [
    body('name').notEmpty().withMessage('Name is required'),
    body('email').isEmail().withMessage('Valid email required'),
    body('password').isLength({ min: 6 }).withMessage('Password must be ≥ 6 characters'),
  ],
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });

    try {
      const { name, email, password, university, year, program } = req.body;
      if (await User.findOne({ email }))
        return res.status(400).json({ message: 'Email already in use' });

      const user = await User.create({ name, email, password, university, year, program });
      res.status(201).json(safe(user, sign(user._id)));
    } catch (err) {
      res.status(500).json({ message: err.message });
    }
  }
);

/* POST /api/auth/login */
router.post(
  '/login',
  [
    body('email').isEmail().withMessage('Valid email required'),
    body('password').notEmpty().withMessage('Password required'),
  ],
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });

    try {
      const { email, password } = req.body;
      const user = await User.findOne({ email });
      if (!user || !(await user.comparePassword(password)))
        return res.status(401).json({ message: 'Invalid email or password' });

      res.json(safe(user, sign(user._id)));
    } catch (err) {
      res.status(500).json({ message: err.message });
    }
  }
);

/* GET /api/auth/me */
router.get('/me', protect, (req, res) => res.json(req.user));

/* PUT /api/auth/profile */
router.put('/profile', protect, async (req, res) => {
  try {
    const fields = ['name', 'university', 'year', 'program', 'weeklyGoal'];
    fields.forEach((f) => { if (req.body[f] !== undefined) req.user[f] = req.body[f]; });
    if (req.body.password) req.user.password = req.body.password;
    await req.user.save();
    res.json(req.user);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
