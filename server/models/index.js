/* ── Course ── */
const mongoose = require('mongoose');

const courseSchema = new mongoose.Schema(
  {
    user:        { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    name:        { type: String, required: true, trim: true },
    code:        { type: String, required: true, trim: true, uppercase: true },
    instructor:  { type: String, default: '' },
    credits:     { type: Number, default: 3, min: 1, max: 12 },
    color:       { type: String, default: '#6366F1' },
    semester:    { type: String, default: '' },
    progress:    { type: Number, default: 0, min: 0, max: 100 },
    description: { type: String, default: '' },
  },
  { timestamps: true }
);

const Course = mongoose.model('Course', courseSchema);

/* ── Task ── */
const taskSchema = new mongoose.Schema(
  {
    user:           { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    course:         { type: mongoose.Schema.Types.ObjectId, ref: 'Course', required: true },
    title:          { type: String, required: true, trim: true },
    description:    { type: String, default: '' },
    dueDate:        { type: Date, required: true },
    priority:       { type: String, enum: ['low', 'medium', 'high'], default: 'medium' },
    status:         { type: String, enum: ['pending', 'in-progress', 'completed'], default: 'pending' },
    estimatedHours: { type: Number, default: 1, min: 0.5 },
    completedAt:    { type: Date },
    tags:           [{ type: String, trim: true }],
  },
  { timestamps: true }
);

const Task = mongoose.model('Task', taskSchema);

/* ── StudySession ── */
const sessionSchema = new mongoose.Schema(
  {
    user:             { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    course:           { type: mongoose.Schema.Types.ObjectId, ref: 'Course', required: true },
    task:             { type: mongoose.Schema.Types.ObjectId, ref: 'Task' },
    duration:         { type: Number, required: true },          // minutes
    type:             { type: String, enum: ['focus', 'review', 'practice'], default: 'focus' },
    date:             { type: Date, default: Date.now },
    notes:            { type: String, default: '' },
    pomodoroSessions: { type: Number, default: 1 },
  },
  { timestamps: true }
);

const StudySession = mongoose.model('StudySession', sessionSchema);

module.exports = { Course, Task, StudySession };
