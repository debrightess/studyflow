import { useState, useEffect } from 'react';
import {
  AlertCircle, Clock, CheckSquare, Target,
  Zap, ChevronRight, Flame,
} from 'lucide-react';
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid,
} from 'recharts';
import { tasksAPI, sessionsAPI, analyticsAPI } from '../api/axios';
import { useAuth } from '../context/AuthContext';

/* ── Custom Tooltip for Recharts ── */
function ChartTooltip({ active, payload, label }) {
  if (!active || !payload?.length) return null;
  return (
    <div style={{
      background: 'var(--bg-1)', border: '1px solid var(--border-2)',
      borderRadius: 'var(--r-sm)', padding: '8px 14px', fontSize: 12,
    }}>
      <div style={{ color: 'var(--t2)', marginBottom: 4 }}>{label}</div>
      <div style={{ color: 'var(--primary)', fontWeight: 700 }}>{payload[0].value}h studied</div>
    </div>
  );
}

/* ── Stat Card ── */
function StatCard({ Icon, label, value, sub, color, glow }) {
  return (
    <div className="stat-card" style={{ boxShadow: glow ? `0 0 28px ${glow}` : undefined }}>
      <div className="stat-icon" style={{ background: `${color}1E` }}>
        <Icon size={20} color={color} />
      </div>
      <div>
        <div className="stat-value" style={{ color }}>{value}</div>
        <div className="stat-label">{label}</div>
        {sub && <div className="stat-sub">{sub}</div>}
      </div>
    </div>
  );
}

/* ── Priority Badge ── */
function PBadge({ p }) {
  return <span className={`badge badge-${p}`}>{p}</span>;
}

/* ── Smart plan slot ── */
const AI_PLAN = [
  { time: '08:00 – 10:00', code: 'CS301', task: 'Binary Trees Assignment',  color: '#6366F1' },
  { time: '10:30 – 12:00', code: 'MTH202', task: 'Problem Set 7',            color: '#10B981' },
  { time: '14:00 – 17:00', code: 'PHY203', task: 'Exam Prep Session',        color: '#3B82F6' },
];

/* ── Default chart data while loading ── */
const DEFAULT_CHART = [
  { day: 'Mon', hours: 0 }, { day: 'Tue', hours: 0 }, { day: 'Wed', hours: 0 },
  { day: 'Thu', hours: 0 }, { day: 'Fri', hours: 0 }, { day: 'Sat', hours: 0 },
  { day: 'Sun', hours: 0 },
];

export default function Dashboard() {
  const { user } = useAuth();
  const [tasks,    setTasks]   = useState([]);
  const [summary,  setSummary] = useState(null);
  const [chartData, setChart]  = useState(DEFAULT_CHART);
  const [loading,  setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      tasksAPI.getAll(),
      analyticsAPI.summary(),
      sessionsAPI.weekly(),
    ])
      .then(([tRes, sRes, wRes]) => {
        setTasks(tRes.data);
        setSummary(sRes.data);
        // map weekly stats to chart format
        const labels = wRes.data.labels || DEFAULT_CHART.map(d => d.day);
        const data   = wRes.data.data   || DEFAULT_CHART.map(d => d.hours);
        setChart(labels.map((day, i) => ({ day, hours: data[i] ?? 0 })));
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  const pending    = tasks.filter((t) => t.status !== 'completed');
  const completed  = tasks.filter((t) => t.status === 'completed');
  const urgent     = pending.filter((t) => t.priority === 'high');
  const weekHours  = summary?.weeklyHours ?? 0;
  const weekGoal   = user?.weeklyGoal ?? 35;
  const goalPct    = Math.min(Math.round((weekHours / weekGoal) * 100), 100);

  const toggleTask = async (id, currentStatus) => {
    const newStatus = currentStatus === 'completed' ? 'pending' : 'completed';
    await tasksAPI.update(id, { status: newStatus });
    setTasks((ts) => ts.map((t) => (t._id === id ? { ...t, status: newStatus } : t)));
  };

  if (loading) return <div className="loading-center"><div className="spinner" /></div>;

  return (
    <div className="page-content">
      {/* ── Banner ── */}
      <div className="banner">
        <div>
          <div className="banner-title">
            Good {new Date().getHours() < 12 ? 'morning' : 'afternoon'}, {user?.name?.split(' ')[0] ?? 'Student'}! 👋
          </div>
          <div className="banner-sub">
            {urgent.length > 0
              ? <>You have <strong style={{ color: 'var(--amber)' }}>{urgent.length} urgent task{urgent.length > 1 ? 's' : ''}</strong> and <strong style={{ color: 'var(--primary)' }}>{pending.length} pending</strong> — keep the momentum going!</>
              : <>All caught up! <strong style={{ color: 'var(--green)' }}>{completed.length} tasks</strong> completed this semester. 🎉</>
            }
          </div>
        </div>
        <div style={{
          background: 'var(--amber-dim)', border: '1px solid rgba(245,158,11,0.25)',
          borderRadius: 'var(--r-md)', padding: '12px 20px', textAlign: 'center', flexShrink: 0,
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6, justifyContent: 'center' }}>
            <Flame size={18} color="var(--amber)" />
            <span style={{ fontSize: 28, fontWeight: 900, color: 'var(--amber)', lineHeight: 1 }}>
              {user?.streak ?? 7}
            </span>
          </div>
          <div style={{ fontSize: 11, color: 'var(--t2)', marginTop: 4 }}>day streak</div>
        </div>
      </div>

      {/* ── Stat cards ── */}
      <div className="stat-grid mb-24">
        <StatCard Icon={AlertCircle} label="Due today"     value={tasks.filter(t => {
          if (!t.dueDate) return false;
          const d = new Date(t.dueDate); const n = new Date();
          return d.toDateString() === n.toDateString() && t.status !== 'completed';
        }).length} sub="Need attention" color="var(--red)" glow="rgba(239,68,68,0.2)" />

        <StatCard Icon={Clock}       label="Study hours"   value={`${weekHours}h`}
          sub={`${goalPct}% of ${weekGoal}h goal`} color="var(--primary)" glow="var(--primary-glow)" />

        <StatCard Icon={CheckSquare} label="Tasks done"    value={completed.length}
          sub={`of ${tasks.length} total`} color="var(--green)" glow="rgba(16,185,129,0.2)" />

        <StatCard Icon={Target}      label="GPA target"    value="3.8"
          sub="On track ✓" color="var(--amber)" glow="rgba(245,158,11,0.2)" />
      </div>

      {/* ── Chart + Upcoming ── */}
      <div className="grid-2-1 mb-24">
        {/* Study Hours Chart */}
        <div className="card">
          <div className="flex-between mb-16">
            <div>
              <div className="card-title">Study hours this week</div>
              <div className="card-subtitle">{weekHours}h / {weekGoal}h goal — {goalPct}% achieved</div>
            </div>
            <span className="badge badge-info" style={{ fontSize: 12 }}>{goalPct}% of goal</span>
          </div>
          <div className="chart-wrap">
            <ResponsiveContainer width="100%" height={180}>
              <BarChart data={chartData} barSize={28} margin={{ top: 4, right: 0, left: -16, bottom: 0 }}>
                <CartesianGrid vertical={false} stroke="var(--border)" strokeDasharray="3 3" />
                <XAxis dataKey="day" tick={{ fill: 'var(--t3)', fontSize: 11 }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fill: 'var(--t3)', fontSize: 10 }} axisLine={false} tickLine={false} tickFormatter={(v) => `${v}h`} />
                <Tooltip content={<ChartTooltip />} cursor={{ fill: 'rgba(99,102,241,0.06)' }} />
                <Bar dataKey="hours" fill="var(--primary)" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Upcoming Tasks */}
        <div className="card flex-col">
          <div className="flex-between mb-16">
            <div>
              <div className="card-title">Upcoming tasks</div>
              <div className="card-subtitle">Next {Math.min(pending.length, 5)} deadlines</div>
            </div>
            <a href="/tasks" style={{ fontSize: 12, color: 'var(--primary)', display: 'flex', alignItems: 'center', gap: 3 }}>
              View all <ChevronRight size={13} />
            </a>
          </div>

          <div className="flex-col gap-8 flex-1">
            {pending.length === 0 ? (
              <div className="empty-state">
                <div className="empty-state-title">No pending tasks</div>
                <div className="empty-state-sub">You're all caught up!</div>
              </div>
            ) : pending.slice(0, 5).map((task) => {
              const due = task.dueDate ? new Date(task.dueDate).toLocaleDateString('en-GB', { day:'numeric', month:'short' }) : '—';
              const cc  = task.course?.color || 'var(--primary)';
              return (
                <div key={task._id} className="flex gap-10" style={{
                  padding: '9px 12px', background: 'var(--bg-1)',
                  border: '1px solid var(--border)', borderLeft: `3px solid ${cc}`,
                  borderRadius: 'var(--r-sm)', alignItems: 'center',
                }}>
                  <button
                    onClick={() => toggleTask(task._id, task.status)}
                    className="task-checkbox"
                    style={{ borderColor: cc }}
                    aria-label="Mark complete"
                  />
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div className="truncate" style={{ fontSize: 13, fontWeight: 600, color: 'var(--t1)' }}>
                      {task.title}
                    </div>
                    <div style={{ fontSize: 11, color: 'var(--t2)', marginTop: 2 }}>
                      <span style={{ color: cc, fontWeight: 700 }}>{task.course?.code}</span>
                      {' · '}Due {due}{' · '}{task.estimatedHours}h
                    </div>
                  </div>
                  <PBadge p={task.priority} />
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* ── Smart AI Study Plan ── */}
      <div className="card" style={{
        background: 'var(--primary-dim)',
        border: '1px solid rgba(99,102,241,0.28)',
      }}>
        <div className="flex gap-10 mb-16" style={{ alignItems: 'center' }}>
          <div style={{
            width: 30, height: 30, borderRadius: 'var(--r-xs)',
            background: 'var(--primary-dim)', display: 'flex', alignItems: 'center', justifyContent: 'center',
          }}>
            <Zap size={15} color="var(--primary)" />
          </div>
          <div>
            <div style={{ fontSize: 15, fontWeight: 700, color: 'var(--t1)' }}>Smart study plan — today</div>
            <div style={{ fontSize: 12, color: 'var(--t2)' }}>AI-suggested sessions based on your deadlines</div>
          </div>
          <span className="badge" style={{ background: 'rgba(99,102,241,0.2)', color: 'var(--primary)', marginLeft: 'auto' }}>
            AI suggested
          </span>
        </div>

        <div className="plan-grid">
          {AI_PLAN.map((slot, i) => (
            <div key={i} className="plan-slot" style={{
              background: `${slot.color}14`,
              borderColor: `${slot.color}35`,
            }}>
              <div className="plan-time"   style={{ color: slot.color }}>{slot.time}</div>
              <div className="plan-course" style={{ color: 'var(--t1)' }}>{slot.code}</div>
              <div className="plan-task"   style={{ color: slot.color }}>{slot.task}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
