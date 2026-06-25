import { useState, useEffect } from 'react';
import { Plus, Pencil, Trash2, BookOpen, X, Loader } from 'lucide-react';
import { coursesAPI } from '../api/axios';

const PALETTE = ['#6366F1','#10B981','#F59E0B','#EF4444','#3B82F6','#EC4899','#8B5CF6','#14B8A6','#F97316','#06B6D4'];

const EMPTY = { name:'', code:'', instructor:'', credits:3, color:'#6366F1', semester:'', description:'' };

/* ── Colour Picker ── */
function ColorPicker({ value, onChange }) {
  return (
    <div className="flex gap-6 flex-wrap">
      {PALETTE.map((c) => (
        <button
          key={c} type="button"
          onClick={() => onChange(c)}
          style={{
            width: 24, height: 24, borderRadius: '50%', background: c,
            border: value === c ? `2px solid var(--t1)` : '2px solid transparent',
            outline: value === c ? `2px solid ${c}` : 'none',
            outlineOffset: 2, cursor: 'pointer', transition: 'all 0.15s',
          }}
          aria-label={`Select colour ${c}`}
        />
      ))}
    </div>
  );
}

/* ── Add / Edit Modal ── */
function CourseModal({ initial, onSave, onClose, saving }) {
  const [form, setForm] = useState(initial || EMPTY);
  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));

  return (
    <div className="modal-overlay" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="modal">
        <div className="modal-header">
          <div className="modal-title">{initial ? 'Edit course' : 'Add new course'}</div>
          <button className="modal-close" onClick={onClose} aria-label="Close"><X size={15} /></button>
        </div>

        <form onSubmit={(e) => { e.preventDefault(); onSave(form); }}>
          <div className="modal-body">
            <div className="form-row">
              <div className="form-group">
                <label className="form-label">Course name *</label>
                <input className="form-input" placeholder="e.g. Data Structures" value={form.name} onChange={set('name')} required />
              </div>
              <div className="form-group">
                <label className="form-label">Course code *</label>
                <input className="form-input" placeholder="e.g. CS301" value={form.code} onChange={set('code')} required />
              </div>
            </div>

            <div className="form-row">
              <div className="form-group">
                <label className="form-label">Instructor</label>
                <input className="form-input" placeholder="Dr. Okafor" value={form.instructor} onChange={set('instructor')} />
              </div>
              <div className="form-group">
                <label className="form-label">Credits</label>
                <select className="form-select" value={form.credits} onChange={set('credits')}>
                  {[1,2,3,4,5,6].map((n) => <option key={n} value={n}>{n} credit{n !== 1 ? 's' : ''}</option>)}
                </select>
              </div>
            </div>

            <div className="form-row">
              <div className="form-group">
                <label className="form-label">Semester</label>
                <input className="form-input" placeholder="Semester 2, 2026" value={form.semester} onChange={set('semester')} />
              </div>
              <div className="form-group">
                <label className="form-label">Progress (%)</label>
                <input className="form-input" type="number" min={0} max={100} value={form.progress || 0}
                  onChange={(e) => setForm((f) => ({ ...f, progress: +e.target.value }))} />
              </div>
            </div>

            <div className="form-group">
              <label className="form-label">Course colour</label>
              <ColorPicker value={form.color} onChange={(c) => setForm((f) => ({ ...f, color: c }))} />
            </div>

            <div className="form-group">
              <label className="form-label">Description</label>
              <textarea className="form-textarea" placeholder="Brief notes about this course…" value={form.description} onChange={set('description')} />
            </div>
          </div>

          <div className="modal-footer">
            <button type="button" className="btn btn-secondary" onClick={onClose}>Cancel</button>
            <button type="submit" className="btn btn-primary" disabled={saving}>
              {saving ? <><Loader size={14} style={{ animation: 'spin 0.7s linear infinite' }} /> Saving…</> : initial ? 'Save changes' : 'Add course'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

/* ── Delete Confirm ── */
function DeleteConfirm({ course, onConfirm, onClose, loading }) {
  return (
    <div className="modal-overlay" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="modal" style={{ maxWidth: 380 }}>
        <div className="modal-header">
          <div className="modal-title">Delete course</div>
          <button className="modal-close" onClick={onClose}><X size={15} /></button>
        </div>
        <p style={{ fontSize: 14, color: 'var(--t2)', marginBottom: 24 }}>
          Are you sure you want to delete <strong style={{ color: course.color }}>{course.name}</strong>?
          This will also remove all associated tasks.
        </p>
        <div className="modal-footer">
          <button className="btn btn-secondary" onClick={onClose}>Cancel</button>
          <button className="btn btn-danger" onClick={onConfirm} disabled={loading}>
            {loading ? 'Deleting…' : 'Delete course'}
          </button>
        </div>
      </div>
    </div>
  );
}

/* ── Main Page ── */
export default function Courses() {
  const [courses,  setCourses]  = useState([]);
  const [loading,  setLoading]  = useState(true);
  const [modal,    setModal]    = useState(null);   // null | 'add' | course object
  const [deleting, setDeleting] = useState(null);
  const [saving,   setSaving]   = useState(false);

  useEffect(() => {
    coursesAPI.getAll()
      .then((r) => setCourses(r.data))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  const handleSave = async (form) => {
    setSaving(true);
    try {
      if (modal?._id) {
        const { data } = await coursesAPI.update(modal._id, form);
        setCourses((cs) => cs.map((c) => (c._id === modal._id ? data : c)));
      } else {
        const { data } = await coursesAPI.create(form);
        setCourses((cs) => [data, ...cs]);
      }
      setModal(null);
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to save course');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    setSaving(true);
    try {
      await coursesAPI.remove(deleting._id);
      setCourses((cs) => cs.filter((c) => c._id !== deleting._id));
      setDeleting(null);
    } catch (err) {
      alert('Failed to delete course');
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <div className="loading-center"><div className="spinner" /></div>;

  return (
    <div className="page-content">
      <div className="section-header">
        <div>
          <div className="section-title">My courses</div>
          <div className="section-subtitle">{courses.length} active · Semester 2, 2026</div>
        </div>
        <button className="btn btn-primary" onClick={() => setModal(true)}>
          <Plus size={16} /> Add course
        </button>
      </div>

      {courses.length === 0 ? (
        <div className="card empty-state">
          <BookOpen size={40} className="empty-state-icon" />
          <div className="empty-state-title">No courses yet</div>
          <div className="empty-state-sub">Add your first course to get started.</div>
          <button className="btn btn-primary mt-16" onClick={() => setModal(true)}>
            <Plus size={15} /> Add course
          </button>
        </div>
      ) : (
        <div className="course-grid">
          {courses.map((course) => (
            <div key={course._id} className="course-card" style={{ borderTopColor: course.color }}>
              {/* Header */}
              <div className="flex-between mb-4">
                <span className="course-code" style={{ color: course.color }}>{course.code}</span>
                <span style={{
                  background: `${course.color}20`, color: course.color,
                  fontSize: 11, fontWeight: 700, padding: '3px 8px', borderRadius: 'var(--r-xs)',
                }}>
                  {course.credits} cr
                </span>
              </div>

              <div className="course-name">{course.name}</div>
              {course.instructor && <div className="course-inst">{course.instructor}</div>}
              {course.semester   && <div style={{ fontSize: 11, color: 'var(--t3)', marginTop: 2 }}>{course.semester}</div>}

              {/* Progress */}
              <div className="mt-16">
                <div className="flex-between mb-4">
                  <span style={{ fontSize: 12, color: 'var(--t2)' }}>Progress</span>
                  <span style={{ fontSize: 12, fontWeight: 700, color: course.color }}>{course.progress || 0}%</span>
                </div>
                <div className="progress-wrap">
                  <div className="progress-fill" style={{ width: `${course.progress || 0}%`, background: course.color }} />
                </div>
              </div>

              {/* Actions */}
              <div className="course-footer">
                <button
                  className="btn btn-secondary"
                  onClick={() => setModal(course)}
                  style={{ flex: 1, justifyContent: 'center' }}
                >
                  <Pencil size={13} /> Edit
                </button>
                <button
                  className="btn btn-danger btn-icon"
                  onClick={() => setDeleting(course)}
                  aria-label="Delete course"
                >
                  <Trash2 size={14} />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {modal && (
        <CourseModal
          initial={modal === true ? null : modal}
          onSave={handleSave}
          onClose={() => setModal(null)}
          saving={saving}
        />
      )}

      {deleting && (
        <DeleteConfirm
          course={deleting}
          onConfirm={handleDelete}
          onClose={() => setDeleting(null)}
          loading={saving}
        />
      )}
    </div>
  );
}
