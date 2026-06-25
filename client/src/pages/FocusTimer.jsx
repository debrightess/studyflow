import { useState, useEffect, useRef, useCallback } from 'react';
import { Play, Pause, RotateCcw, Coffee, BookOpen } from 'lucide-react';
import { coursesAPI, sessionsAPI } from '../api/axios';

/* ── Timer config ── */
const MODES = {
  focus: { seconds: 25 * 60, label: 'FOCUS SESSION', btnLabel: 'Focus session' },
  short: { seconds:  5 * 60, label: 'SHORT BREAK',   btnLabel: 'Short break'   },
  long:  { seconds: 15 * 60, label: 'LONG BREAK',    btnLabel: 'Long break'    },
};

const MODE_COLORS = { focus: '#6366F1', short: '#10B981', long: '#F59E0B' };

const R          = 106;           // SVG circle radius
const CIRC       = 2 * Math.PI * R;

/* ── Circular timer ring ── */
function TimerRing({ progress, color, seconds, modeLabel, running }) {
  const dash = CIRC * Math.max(progress, 0);
  const mins = String(Math.floor(seconds / 60)).padStart(2, '0');
  const secs = String(seconds % 60).padStart(2, '0');

  return (
    <div className="timer-ring-wrap">
      <svg width={260} height={260} viewBox="0 0 260 260" aria-label="Timer ring" role="img">
        {/* Track */}
        <circle cx={130} cy={130} r={R} fill="none" stroke="var(--border)" strokeWidth={12} />
        {/* Glow layer */}
        {running && (
          <circle cx={130} cy={130} r={R} fill="none" stroke={color} strokeWidth={12}
            strokeOpacity={0.15} strokeDasharray={`${dash} ${CIRC}`}
            transform="rotate(-90 130 130)" />
        )}
        {/* Progress ring */}
        <circle
          cx={130} cy={130} r={R} fill="none"
          stroke={color} strokeWidth={12} strokeLinecap="round"
          strokeDasharray={`${dash} ${CIRC}`}
          transform="rotate(-90 130 130)"
          style={{
            transition: running ? 'none' : 'stroke-dasharray 0.5s ease',
            filter: running ? `drop-shadow(0 0 10px ${color}80)` : 'none',
          }}
        />
        {/* Inner accent ring */}
        <circle cx={130} cy={130} r={R - 18}
          fill={`${color}08`}
          stroke={`${color}18`} strokeWidth={1} />
      </svg>

      <div className="timer-display">
        <div className="timer-time">{mins}:{secs}</div>
        <div className="timer-mode-label" style={{ color }}>{modeLabel}</div>
      </div>
    </div>
  );
}

/* ── Stat card ── */
function TimerStat({ value, label, color }) {
  return (
    <div className="timer-stat-card">
      <div className="timer-stat-value" style={{ color }}>{value}</div>
      <div className="timer-stat-label">{label}</div>
    </div>
  );
}

/* ── Main Page ── */
export default function FocusTimer() {
  const [mode,      setModeKey] = useState('focus');
  const [timeLeft,  setTimeLeft] = useState(MODES.focus.seconds);
  const [running,   setRunning]  = useState(false);
  const [sessions,  setSessions] = useState(0);
  const [courses,   setCourses]  = useState([]);
  const [selCourse, setSelCourse]= useState('');
  const [saving,    setSaving]   = useState(false);

  const intervalRef = useRef(null);
  const startTime   = useRef(null);

  /* Load courses */
  useEffect(() => {
    coursesAPI.getAll()
      .then((r) => {
        setCourses(r.data);
        if (r.data.length > 0) setSelCourse(r.data[0]._id);
      })
      .catch(console.error);
  }, []);

  /* Switch mode */
  const switchMode = useCallback((key) => {
    clearInterval(intervalRef.current);
    setModeKey(key);
    setTimeLeft(MODES[key].seconds);
    setRunning(false);
  }, []);

  /* Tick */
  useEffect(() => {
    if (running) {
      startTime.current = startTime.current || Date.now();
      intervalRef.current = setInterval(() => {
        setTimeLeft((t) => {
          if (t <= 1) {
            clearInterval(intervalRef.current);
            setRunning(false);
            /* Auto-complete: log session if in focus mode */
            if (mode === 'focus') {
              setSessions((s) => s + 1);
              if (selCourse) logSession(MODES.focus.seconds / 60);
            }
            return 0;
          }
          return t - 1;
        });
      }, 1000);
    } else {
      clearInterval(intervalRef.current);
      startTime.current = null;
    }
    return () => clearInterval(intervalRef.current);
  }, [running, mode, selCourse]);

  const logSession = async (duration) => {
    if (!selCourse) return;
    setSaving(true);
    try {
      await sessionsAPI.create({ course: selCourse, duration, type: 'focus', pomodoroSessions: 1 });
    } catch (e) { /* silent */ } finally { setSaving(false); }
  };

  const togglePlay = () => setRunning((r) => !r);

  const reset = () => {
    clearInterval(intervalRef.current);
    setRunning(false);
    setTimeLeft(MODES[mode].seconds);
  };

  const color    = MODE_COLORS[mode];
  const progress = timeLeft / MODES[mode].seconds;
  const focusMins = sessions * 25;
  const course   = courses.find((c) => c._id === selCourse);

  return (
    <div className="page-content">
      <div className="timer-page">

        {/* Page intro */}
        <div style={{ textAlign: 'center' }}>
          <h1 style={{ fontSize: 22, fontWeight: 800, color: 'var(--t1)' }}>Focus timer</h1>
          <p style={{ fontSize: 14, color: 'var(--t2)', marginTop: 6 }}>
            One focused Pomodoro session at a time.
          </p>
        </div>

        {/* Mode tabs */}
        <div className="timer-modes">
          {Object.entries(MODES).map(([key, cfg]) => (
            <button
              key={key}
              className={`timer-mode-btn${mode === key ? ' active' : ''}`}
              onClick={() => switchMode(key)}
              style={{
                background: mode === key ? MODE_COLORS[key] : 'transparent',
                color:      mode === key ? '#fff' : 'var(--t2)',
              }}
            >
              {cfg.btnLabel}
            </button>
          ))}
        </div>

        {/* Ring */}
        <TimerRing
          progress={progress}
          color={color}
          seconds={timeLeft}
          modeLabel={MODES[mode].label}
          running={running}
        />

        {/* Controls */}
        <div className="timer-controls">
          {/* Reset */}
          <button
            className="btn btn-secondary btn-icon-round"
            onClick={reset}
            aria-label="Reset timer"
            style={{ width: 48, height: 48 }}
          >
            <RotateCcw size={18} />
          </button>

          {/* Play / Pause */}
          <button
            className="timer-play-btn"
            onClick={togglePlay}
            aria-label={running ? 'Pause timer' : 'Start timer'}
            style={{
              background: color,
              boxShadow: running ? `0 0 32px ${color}70` : `0 0 20px ${color}40`,
            }}
          >
            {running
              ? <Pause size={28} fill="#fff" color="#fff" />
              : <Play  size={28} fill="#fff" color="#fff" style={{ marginLeft: 3 }} />
            }
          </button>

          {/* Break shortcut */}
          <button
            className="btn btn-secondary btn-icon-round"
            onClick={() => switchMode(mode === 'focus' ? 'short' : 'focus')}
            aria-label="Toggle break"
            style={{ width: 48, height: 48 }}
          >
            <Coffee size={18} />
          </button>
        </div>

        {/* Stats row */}
        <div className="timer-stat-row">
          <TimerStat value={sessions}       label="Sessions today" color={color} />
          <TimerStat value={`${focusMins}m`} label="Total focused"  color="var(--amber)" />
          <TimerStat value="7"               label="Day streak"     color="var(--green)" />
        </div>

        {/* Course selector */}
        <div className="timer-course-select card">
          <BookOpen size={16} color={course?.color || 'var(--t2)'} />
          <span style={{ fontSize: 13, color: 'var(--t2)', flexShrink: 0 }}>Studying for:</span>

          {courses.length === 0 ? (
            <span style={{ fontSize: 13, color: 'var(--t3)' }}>No courses yet — add one first</span>
          ) : (
            <select
              className="form-select"
              value={selCourse}
              onChange={(e) => setSelCourse(e.target.value)}
              style={{
                flex: 1, border: `1px solid ${course?.color || 'var(--border)'}`,
                color: course?.color || 'var(--t1)', fontWeight: 700,
                background: `${course?.color}10` || 'var(--bg-input)',
                maxWidth: 320,
              }}
            >
              {courses.map((c) => (
                <option key={c._id} value={c._id}>{c.code} — {c.name}</option>
              ))}
            </select>
          )}

          {saving && (
            <span style={{ fontSize: 11, color: 'var(--t3)' }}>Logging…</span>
          )}
        </div>

        {/* Tips */}
        <div className="card" style={{ maxWidth: 520, width: '100%', background: 'var(--primary-dim)', border: '1px solid rgba(99,102,241,0.2)' }}>
          <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--primary)', marginBottom: 10 }}>
            💡 Pomodoro tips
          </div>
          <ul style={{ fontSize: 12, color: 'var(--t2)', paddingLeft: 16, display: 'flex', flexDirection: 'column', gap: 5 }}>
            <li>Focus for 25 minutes, then take a 5-minute break.</li>
            <li>After every 4 sessions, take a longer 15-minute break.</li>
            <li>Put your phone away and close unrelated browser tabs.</li>
            <li>Completed sessions are automatically logged to analytics.</li>
          </ul>
        </div>

      </div>
    </div>
  );
}
