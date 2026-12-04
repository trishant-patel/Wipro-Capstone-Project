import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { courseApi, formatFee } from '../api/client';
import AlertBanner from '../components/AlertBanner';
import ConfirmDialog from '../components/ConfirmDialog';

const EMPTY_FORM = {
  title: '',
  category: '',
  description: '',
  duration: '',
  trainer: '',
  fee: '',
};

export default function AdminCoursesPage() {
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');

  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [fieldErrors, setFieldErrors] = useState({});
  const [saving, setSaving] = useState(false);

  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const [successMessage, setSuccessMessage] = useState('');
  const [errorMessage, setErrorMessage] = useState('');

  async function loadCourses() {
    setLoading(true);
    setErrorMessage('');
    try {
      const data = await courseApi.getAll();
      setCourses(Array.isArray(data) ? data : []);
    } catch (err) {
      setErrorMessage(err.message || 'Unable to load courses.');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadCourses();
  }, []);

  const filteredCourses = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    if (!q) return courses;
    return courses.filter(
      (c) =>
        c.title.toLowerCase().includes(q) ||
        c.category.toLowerCase().includes(q) ||
        c.trainer.toLowerCase().includes(q)
    );
  }, [courses, searchTerm]);

  const stats = useMemo(() => {
    const categories = new Set(courses.map((c) => c.category));
    const avgFee =
      courses.length > 0
        ? courses.reduce((sum, c) => sum + Number(c.fee || 0), 0) / courses.length
        : 0;
    return {
      total: courses.length,
      categoryCount: categories.size,
      avgFee,
    };
  }, [courses]);

  function openAddForm() {
    setEditingId(null);
    setForm(EMPTY_FORM);
    setFieldErrors({});
    setErrorMessage('');
    setShowForm(true);
  }

  function openEditForm(course) {
    setEditingId(course.id);
    setForm({
      title: course.title,
      category: course.category,
      description: course.description,
      duration: course.duration,
      trainer: course.trainer,
      fee: String(course.fee),
    });
    setFieldErrors({});
    setErrorMessage('');
    setShowForm(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function closeForm() {
    setShowForm(false);
    setEditingId(null);
    setForm(EMPTY_FORM);
    setFieldErrors({});
  }

  function validateForm() {
    const errors = {};
    if (!form.title.trim() || form.title.trim().length < 3) {
      errors.title = 'Course title must be at least 3 characters.';
    }
    if (!form.category.trim() || form.category.trim().length < 2) {
      errors.category = 'Category is required.';
    }
    if (!form.description.trim() || form.description.trim().length < 10) {
      errors.description = 'Description must be at least 10 characters.';
    }
    if (!form.duration.trim()) {
      errors.duration = 'Duration is required (e.g., 8 Weeks).';
    }
    if (!form.trainer.trim() || form.trainer.trim().length < 2) {
      errors.trainer = 'Trainer name is required.';
    }
    const feeNum = Number(form.fee);
    if (form.fee === '' || Number.isNaN(feeNum) || feeNum < 0) {
      errors.fee = 'Please enter a valid non-negative course fee.';
    }
    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  }

  async function handleSaveCourse(e) {
    e.preventDefault();
    setErrorMessage('');
    setSuccessMessage('');
    if (!validateForm()) return;

    const payload = {
      title: form.title.trim(),
      category: form.category.trim(),
      description: form.description.trim(),
      duration: form.duration.trim(),
      trainer: form.trainer.trim(),
      fee: Number(form.fee),
    };

    setSaving(true);
    try {
      if (editingId) {
        const updated = await courseApi.update(editingId, payload);
        setCourses((prev) => prev.map((c) => (c.id === editingId ? updated : c)));
        setSuccessMessage(`Course "${updated.title}" updated successfully.`);
      } else {
        const created = await courseApi.create(payload);
        setCourses((prev) => [...prev, created]);
        setSuccessMessage(`Course "${created.title}" added successfully.`);
      }
      closeForm();
    } catch (err) {
      setErrorMessage(err.message || 'Unable to save course.');
      if (err.fieldErrors) {
        setFieldErrors((prev) => ({ ...prev, ...err.fieldErrors }));
      }
    } finally {
      setSaving(false);
    }
  }

  async function handleConfirmDelete() {
    if (!deleteTarget) return;
    setDeleting(true);
    setErrorMessage('');
    setSuccessMessage('');
    try {
      await courseApi.remove(deleteTarget.id);
      setCourses((prev) => prev.filter((c) => c.id !== deleteTarget.id));
      setSuccessMessage(`Course "${deleteTarget.title}" deleted.`);
      if (editingId === deleteTarget.id) {
        closeForm();
      }
      setDeleteTarget(null);
    } catch (err) {
      setErrorMessage(err.message || 'Unable to delete course.');
    } finally {
      setDeleting(false);
    }
  }

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Manage Courses</h1>
          <p className="page-subtitle">Add, update, and remove courses from the SkillConnect catalog.</p>
        </div>

        {!showForm && (
          <button type="button" className="btn btn-primary" onClick={openAddForm}>
            + Add New Course
          </button>
        )}
      </div>

      <AlertBanner type="success" message={successMessage} onClose={() => setSuccessMessage('')} />
      <AlertBanner type="error" message={errorMessage} onClose={() => setErrorMessage('')} />

      <div className="ledger-strip">
        <div className="ledger-cell">
          <div className="ledger-label">Published Courses</div>
          <div className="ledger-value">{stats.total}</div>
        </div>
        <div className="ledger-cell">
          <div className="ledger-label">Categories</div>
          <div className="ledger-value">{stats.categoryCount}</div>
        </div>
        <div className="ledger-cell">
          <div className="ledger-label">Average Fee</div>
          <div className="ledger-value">{formatFee(stats.avgFee)}</div>
        </div>
      </div>

      {showForm && (
        <div className="panel" style={{ marginBottom: '22px', borderTop: '3px solid var(--brand-primary)' }}>
          <div className="panel-body">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
              <h2 style={{ margin: 0, fontFamily: 'var(--font-serif)', fontSize: '20px', fontWeight: 700 }}>
                {editingId ? 'Edit Course' : 'Add New Course'}
              </h2>
              <button type="button" className="btn btn-secondary btn-sm" onClick={closeForm}>
                Cancel
              </button>
            </div>

            <form onSubmit={handleSaveCourse} noValidate>
              <div className="form-grid-2">
                <div className="form-group">
                  <label htmlFor="course-title" className="form-label">Course title</label>
                  <input
                    id="course-title"
                    type="text"
                    className={`form-control${fieldErrors.title ? ' invalid' : ''}`}
                    value={form.title}
                    onChange={(e) => setForm({ ...form, title: e.target.value })}
                    placeholder="e.g., Java Full Stack Engineering"
                  />
                  {fieldErrors.title && <div className="field-error">{fieldErrors.title}</div>}
                </div>

                <div className="form-group">
                  <label htmlFor="course-category" className="form-label">Category</label>
                  <input
                    id="course-category"
                    type="text"
                    className={`form-control${fieldErrors.category ? ' invalid' : ''}`}
                    value={form.category}
                    onChange={(e) => setForm({ ...form, category: e.target.value })}
                    placeholder="e.g., Backend Development"
                  />
                  {fieldErrors.category && <div className="field-error">{fieldErrors.category}</div>}
                </div>
              </div>

              <div className="form-grid-2">
                <div className="form-group">
                  <label htmlFor="course-trainer" className="form-label">Trainer</label>
                  <input
                    id="course-trainer"
                    type="text"
                    className={`form-control${fieldErrors.trainer ? ' invalid' : ''}`}
                    value={form.trainer}
                    onChange={(e) => setForm({ ...form, trainer: e.target.value })}
                    placeholder="e.g., Arjun Nair"
                  />
                  {fieldErrors.trainer && <div className="field-error">{fieldErrors.trainer}</div>}
                </div>

                <div className="form-grid-2" style={{ gap: '12px' }}>
                  <div className="form-group">
                    <label htmlFor="course-duration" className="form-label">Duration</label>
                    <input
                      id="course-duration"
                      type="text"
                      className={`form-control${fieldErrors.duration ? ' invalid' : ''}`}
                      value={form.duration}
                      onChange={(e) => setForm({ ...form, duration: e.target.value })}
                      placeholder="e.g., 8 Weeks"
                    />
                    {fieldErrors.duration && <div className="field-error">{fieldErrors.duration}</div>}
                  </div>

                  <div className="form-group">
                    <label htmlFor="course-fee" className="form-label">Fee (INR)</label>
                    <input
                      id="course-fee"
                      type="number"
                      min="0"
                      step="1"
                      className={`form-control${fieldErrors.fee ? ' invalid' : ''}`}
                      value={form.fee}
                      onChange={(e) => setForm({ ...form, fee: e.target.value })}
                      placeholder="e.g., 9500"
                    />
                    {fieldErrors.fee && <div className="field-error">{fieldErrors.fee}</div>}
                  </div>
                </div>
              </div>

              <div className="form-group">
                <label htmlFor="course-description" className="form-label">Description</label>
                <textarea
                  id="course-description"
                  rows={3}
                  className={`form-control${fieldErrors.description ? ' invalid' : ''}`}
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                  placeholder="Describe the syllabus, prerequisites, and learning outcomes..."
                />
                {fieldErrors.description && <div className="field-error">{fieldErrors.description}</div>}
              </div>

              <div style={{ display: 'flex', gap: '10px', justifyContent: 'flex-end' }}>
                <button type="button" className="btn btn-secondary" onClick={closeForm}>
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary" disabled={saving}>
                  {saving ? 'Saving...' : editingId ? 'Update Course' : 'Create Course'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <div className="panel">
        <div style={{ padding: '14px 16px', borderBottom: '1px solid var(--border-color)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '12px', flexWrap: 'wrap' }}>
          <h2 style={{ margin: 0, fontSize: '16px', fontWeight: 700 }}>All Courses</h2>
          <input
            type="search"
            className="form-control"
            style={{ maxWidth: '280px' }}
            placeholder="Filter table..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            aria-label="Filter admin courses table"
          />
        </div>

        {loading ? (
          <div className="empty-state">
            <p style={{ margin: 0 }}>Loading courses...</p>
          </div>
        ) : filteredCourses.length === 0 ? (
          <div className="empty-state">
            <h3>No matching courses</h3>
            <p>Try clearing your filter or add a new course.</p>
          </div>
        ) : (
          <div className="table-responsive">
            <table className="data-table">
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Title</th>
                  <th>Category</th>
                  <th>Trainer</th>
                  <th>Duration</th>
                  <th>Fee</th>
                  <th style={{ textAlign: 'right' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredCourses.map((course) => (
                  <tr key={course.id}>
                    <td style={{ color: 'var(--text-muted)', fontVariantNumeric: 'tabular-nums' }}>#{course.id}</td>
                    <td>
                      <Link to={`/courses/${course.id}`} style={{ fontWeight: 600 }}>
                        {course.title}
                      </Link>
                    </td>
                    <td className="category-tag-plain">{course.category}</td>
                    <td>{course.trainer}</td>
                    <td>{course.duration}</td>
                    <td style={{ fontVariantNumeric: 'tabular-nums' }}>{formatFee(course.fee)}</td>
                    <td>
                      <div className="table-actions">
                        <button
                          type="button"
                          className="btn btn-secondary btn-sm"
                          onClick={() => openEditForm(course)}
                        >
                          Edit
                        </button>
                        <button
                          type="button"
                          className="btn btn-danger-outline btn-sm"
                          onClick={() => setDeleteTarget(course)}
                        >
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete course?"
        message={
          deleteTarget
            ? `This will permanently remove "${deleteTarget.title}" from the course catalog.`
            : ''
        }
        confirmLabel="Delete Course"
        busy={deleting}
        onConfirm={handleConfirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
