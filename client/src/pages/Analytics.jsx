import { useState, useEffect } from 'react';
import {
  Flame, Award, TrendingUp, BookOpen, Clock,
  CheckSquare, BarChart3,
} from 'lucide-react';
import {
  AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer,
  CartesianGrid, PieChart, Pie, Cell, Legend,
} from 'recharts';
import { analyticsAPI, sessionsAPI, coursesAPI, tasksAPI } from '../api/axios';

/* ── Custom chart tooltip ── */
function ChartTip({ active, payload, label }) {
  if (!active || !payload?.length) return null;
  return (
    <div style={{
      background: 'var(--bg-1)', border: '1px solid var(--border-2)',
      borderRadius: 'var(--r-sm)', padding: '9px 14px', fontSize: 12,
    }}>
      <div style={{ color: 'var(--t2)', marginBottom: 4 }}>{label}</div>
      <div style={{ color: 'var(--primary)', fontWeight: 700 }}>{payload[0].value}h</div>
    </div>
  );
}

/* ── Stat card ── */
function KpiCard({ Icon, label, value, sub, color }) {
  return (
    <div className="stat-card">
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

/* ── Donut chart legend ── */
function DonutLegend({ data }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 9, flex: 1 }}>
      {data.map((item) => (
        <div key={item.name} className="legend-row">
          <div className="legend-dot" style={{ background: item.color }} />
          <span style={{ flex: 1 }}>{item.name}</span>
          <span style={{ fontWeight: 700, color: item.color }}>{item.hours}h</span>
        </div>
      ))}
    </div>
  );
}

/* ── Default data ── */
const DEF_WEEK = [
  { day:'Mon',hours:0},{ day:'Tue',hours:0},{ day:'Wed',hours:0},
  { day:'Thu',hours:0},{ day:'Fri',hours:0},{ day:'Sat',hours:0},{ day:'Sun',hours:0},
];

export default function Analytics() {
  const [summary,  setSummary]  = useState(null);
  const [weekly,   setWeekly]   = useState(DEF_WEEK);
  const [dist,     setDist]     = useState([]);
  const [courses,  setCourses]  = useState([]);
  const [loading,  setLoading]  = useState(true);

  useEffect(() => {
    Promise.all([
      analyticsAPI.summary(),
      sessionsAPI.weekly(),
      analyticsAPI.distribution(),
      coursesAPI.getAll(),
      tasksAPI.getAll(),
    ])
      .then(([sRes, wRes, dRes, cRes]) => {
        setSummary(sRes.data);

        const labels = wRes.data.labels || DEF_WEEK.map(d => d.day);
        const data   = wRes.data.data   || DEF_WEEK.map(d => d.hours);
        setWeekly(labels.map((day, i) => ({ day, hours: data[i] ?? 0 })));

        setDist(dRes.data);
        setCourses(cRes.data);
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="loading-center"><div className="spinner" /></div>;

  const totalHours = summary?.totalHours   ?? 0;
  const weekHours  = summary?.weeklyHours  ?? 0;
  const compRate   = summary?.completionRate ?? 0;

  /* Ensure donut has data */
  const donutData = dist.length > 0 ? dist : courses.slice(0, 5).map((c, i) => ({
    name:  c.code,
    color: c.color || '#6366F1',
    hours: 0,
  }));

  return (
    <div className="page-content">
      <div className="section-header">
        <div>
          <div className="section-title">Analytics</div>
          <div className="section-subtitle">Semester 2, 2026 · Study performance overview</div>
        </div>
      </div>

      {/* ── KPI Row ── */}
      <div className="stat-grid mb-24">
        <KpiCard Icon={Flame}      label="Current streak"   value={`7 days`}         sub="Keep it going!"                color="var(--amber)"  />
        <KpiCard Icon={Award}      label="Tasks completed"  value={summary?.completedTasks ?? 0} sub={`of ${summary?.totalTasks ?? 0} total`} color="var(--primary)" />
        <KpiCard Icon={Clock}      label="Total study time" value={`${totalHours}h`}  sub="This semester"                 color="var(--blue)"   />
        <KpiCard Icon={TrendingUp} label="Completion rate"  value={`${compRate}%`}    sub="Tasks finished on time"        color="var(--green)"  />
      </div>

      {/* ── Charts row ── */}
      <div className="grid-2-col mb-24">
        {/* Weekly area chart */}
        <div className="card analytics-chart-card">
          <div className="card-title mb-4">Weekly study hours</div>
          <div className="card-subtitle mb-16">{weekHours}h this week</div>
          <ResponsiveContainer width="100%" height={200}>
            <AreaChart data={weekly} margin={{ top: 4, right: 0, left: -16, bottom: 0 }}>
              <defs>
                <linearGradient id="areaGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%"   stopColor="var(--primary)" stopOpacity={0.3} />
                  <stop offset="100%" stopColor="var(--primary)" stopOpacity={0}   />
                </linearGradient>
              </defs>
              <CartesianGrid vertical={false} stroke="var(--border)" strokeDasharray="3 3" />
              <XAxis dataKey="day" tick={{ fill:'var(--t3)', fontSize:11 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fill:'var(--t3)', fontSize:10 }} axisLine={false} tickLine={false} tickFormatter={(v) => `${v}h`} />
              <Tooltip content={<ChartTip />} cursor={{ stroke:'var(--border-2)', strokeWidth:1 }} />
              <Area type="monotone" dataKey="hours" stroke="var(--primary)" strokeWidth={2.5} fill="url(#areaGrad)" dot={{ fill:'var(--primary)', r:4 }} activeDot={{ r:6, fill:'var(--primary)' }} />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        {/* Donut chart */}
        <div className="card analytics-chart-card">
          <div className="card-title mb-4">Study time by course</div>
          <div className="card-subtitle mb-16">{totalHours}h total this semester</div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 20 }}>
            {donutData.length > 0 ? (
              <>
                <PieChart width={150} height={150}>
                  <Pie
                    data={donutData} cx={70} cy={70}
                    innerRadius={46} outerRadius={68}
                    dataKey="hours" paddingAngle={3} strokeWidth={0}
                  >
                    {donutData.map((entry, i) => (
                      <Cell key={i} fill={entry.color} />
                    ))}
                  </Pie>
                </PieChart>
                <DonutLegend data={donutData} />
              </>
            ) : (
              <div className="empty-state" style={{ padding: '20px 0', width: '100%' }}>
                <div className="empty-state-sub">No session data yet — start the timer!</div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* ── Course Progress ── */}
      <div className="card mb-24 analytics-chart-card">
        <div className="card-title mb-16">Course progress overview</div>
        {courses.length === 0 ? (
          <div className="empty-state">
            <BookOpen size={36} className="empty-state-icon" />
            <div className="empty-state-sub">Add courses to see progress here.</div>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            {courses.map((c) => (
              <div key={c._id}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <div style={{ width: 10, height: 10, borderRadius: '50%', background: c.color, flexShrink: 0 }} />
                    <span style={{ fontSize: 13, fontWeight: 600, color: 'var(--t1)' }}>{c.code}</span>
                    <span style={{ fontSize: 12, color: 'var(--t2)' }}>— {c.name}</span>
                  </div>
                  <span style={{ fontSize: 13, fontWeight: 700, color: c.color }}>{c.progress || 0}%</span>
                </div>
                <div className="progress-wrap">
                  <div className="progress-fill" style={{ width: `${c.progress || 0}%`, background: c.color }} />
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* ── Achievement grid ── */}
      <div>
        <div className="card-title mb-16">Achievements</div>
        <div className="grid-2-col">
          {[
            { icon: '🔥', label: 'Streak master', desc: '7-day study streak maintained', color: 'var(--amber)', unlocked: true  },
            { icon: '✅', label: 'Task crusher',  desc: '10+ tasks completed in a week',  color: 'var(--green)', unlocked: true  },
            { icon: '⏱',  label: 'Time keeper',   desc: 'Logged 50+ study hours',         color: 'var(--primary)', unlocked: totalHours >= 50 },
            { icon: '🎯', label: 'Deadline hero', desc: '5 tasks submitted before due date', color: 'var(--blue)', unlocked: false },
          ].map((a, i) => (
            <div key={i} className="card flex gap-14" style={{
              opacity: a.unlocked ? 1 : 0.4,
              filter: a.unlocked ? 'none' : 'grayscale(0.6)',
              alignItems: 'center',
            }}>
              <div style={{
                width: 48, height: 48, borderRadius: 'var(--r-md)',
                background: `${a.color}1A`, display: 'flex', alignItems: 'center',
                justifyContent: 'center', fontSize: 22, flexShrink: 0,
              }}>
                {a.icon}
              </div>
              <div>
                <div style={{ fontSize: 14, fontWeight: 700, color: a.unlocked ? 'var(--t1)' : 'var(--t2)' }}>
                  {a.label}
                  {a.unlocked && <span style={{ marginLeft: 6, fontSize: 11, color: a.color, fontWeight: 600 }}>✓ Unlocked</span>}
                </div>
                <div style={{ fontSize: 12, color: 'var(--t2)', marginTop: 3 }}>{a.desc}</div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
