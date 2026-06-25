const express  = require('express');
const cors     = require('cors');
const morgan   = require('morgan');
const dotenv   = require('dotenv');
const connectDB = require('./config/db');

dotenv.config();
connectDB();

const app = express();

/* ── Middleware ── */
app.use(cors({
  origin: process.env.CLIENT_URL || 'http://localhost:3000',
  credentials: true,
}));
app.use(express.json({ limit: '10mb' }));
app.use(morgan('dev'));

/* ── API Routes ── */
app.use('/api/auth',      require('./routes/auth'));
app.use('/api/courses',   require('./routes/courses'));
app.use('/api/tasks',     require('./routes/tasks'));
app.use('/api/sessions',  require('./routes/sessions'));
app.use('/api/analytics', require('./routes/analytics'));

/* ── Health Check ── */
app.get('/api/health', (_req, res) =>
  res.json({ status: 'OK', message: 'StudyFlow API is running 🚀' })
);

/* ── 404 handler ── */
app.use((_req, res) => res.status(404).json({ message: 'Route not found' }));

/* ── Global Error Handler ── */
app.use((err, _req, res, _next) => {
  console.error('❌ Error:', err.message);
  res.status(err.statusCode || 500).json({
    message: err.message || 'Internal server error',
    ...(process.env.NODE_ENV === 'development' && { stack: err.stack }),
  });
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () =>
  console.log(`🚀 StudyFlow server running on http://localhost:${PORT}`)
);
