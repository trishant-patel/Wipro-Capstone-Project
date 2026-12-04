import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { courseApi, enrollmentApi, formatFee } from '../api/client';
import AlertBanner from '../components/AlertBanner';
import { useAuth } from '../context/AuthContext';

export default function CourseDetailsPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user, isAuthenticated, isAdmin } = useAuth();

  const [course, setCourse] = useState(null);
  const [enrolled, setEnrolled] = useState(false);
  const [loading, setLoading] = useState(true);
  const [enrolling, setEnrolling] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    let active = true;

    async function loadDetails() {
      setLoading(true);
      setError('');
      try {
        const courseData = await courseApi.getById(id);
        if (!active) return;
        setCourse(courseData);

        if (isAuthenticated && !isAdmin && user?.id) {
          try {
            const check = await enrollmentApi.check(user.id, id);
            if (active) {
              setEnrolled(Boolean(check?.enrolled));
            }
          } catch {
          }
        }
      } catch (err) {
        if (active) {
          setError(err.message || 'Unable to load course details.');
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    loadDetails();
    return () => {
      active = false;
    };
  }, [id, isAuthenticated, isAdmin, user?.id]);

  async function handleEnroll() {
    if (!isAuthenticated) {
      navigate('/login', { state: { from: `/courses/${id}` } });
      return;
    }

    setError('');
    setSuccess('');
    setEnrolling(true);
    try {
      await enrollmentApi.enroll(user.id, Number(id));
      setEnrolled(true);
      setSuccess(`You are now enrolled in "${course.title}".`);
    } catch (err) {
      setError(err.message || 'Enrollment could not be completed.');
    } finally {
      setEnrolling(false);
    }
  }

  if (loading) {
    return (
      <div className="panel">
        <div className="empty-state">
          <p style={{ margin: 0 }}>Loading course details...</p>
        </div>
      </div>
    );
  }

  if (!course) {
    return (
      <div>
        <Link to="/courses" className="breadcrumb">
          ← Back to courses
        </Link>
        <AlertBanner type="error" message={error || 'Course not found.'} />
      </div>
    );
  }

  return (
    <div>
      <Link to="/courses" className="breadcrumb">
        ← Back to course catalog
      </Link>

      <AlertBanner type="success" message={success} onClose={() => setSuccess('')} />
      <AlertBanner type="error" message={error} onClose={() => setError('')} />

      <div className="details-layout">
        <div className="panel">
          <div className="panel-body">
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '10px', flexWrap: 'wrap' }}>
              <span className="category-kicker">{course.category}</span>
              {enrolled && <span className="enrolled-badge">Enrolled</span>}
            </div>

            <h1 className="page-title" style={{ marginBottom: '14px' }}>{course.title}</h1>
            <p style={{ margin: '0 0 22px', color: 'var(--text-secondary)', fontSize: '15px', lineHeight: 1.65 }}>
              {course.description}
            </p>

            <div style={{ borderTop: '1px solid var(--border-color)', paddingTop: '18px' }}>
              <h2 style={{ margin: '0 0 10px', fontSize: '16px', fontWeight: 700 }}>What to expect</h2>
              <ul style={{ margin: 0, paddingLeft: '18px', color: 'var(--text-secondary)', lineHeight: 1.8 }}>
                <li>Led by instructor <strong>{course.trainer}</strong></li>
                <li>Training duration: <strong>{course.duration}</strong></li>
                <li>Recorded under <strong>My Enrollments</strong> once registered</li>
              </ul>
            </div>
          </div>
        </div>

        <aside className="panel" style={{ borderTop: '3px solid var(--brand-primary)' }}>
          <div className="panel-body">
            <div style={{ fontSize: '13px', color: 'var(--text-muted)', marginBottom: '4px' }}>Course Fee</div>
            <div style={{ fontFamily: 'var(--font-serif)', fontSize: '30px', fontWeight: 700, fontVariantNumeric: 'tabular-nums', marginBottom: '16px' }}>
              {formatFee(course.fee)}
            </div>

            <div style={{ marginBottom: '18px' }}>
              <div className="details-summary-row">
                <span className="summary-label">Category</span>
                <span className="summary-value">{course.category}</span>
              </div>
              <div className="details-summary-row">
                <span className="summary-label">Duration</span>
                <span className="summary-value">{course.duration}</span>
              </div>
              <div className="details-summary-row">
                <span className="summary-label">Trainer</span>
                <span className="summary-value">{course.trainer}</span>
              </div>
              <div className="details-summary-row">
                <span className="summary-label">Status</span>
                <span className="summary-value">{enrolled ? 'Enrolled' : 'Open'}</span>
              </div>
            </div>

            {isAdmin ? (
              <Link to="/admin/courses" className="btn btn-secondary btn-block">
                Edit in Manage Courses
              </Link>
            ) : enrolled ? (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                <button type="button" className="btn btn-secondary btn-block" disabled>
                  Already Enrolled
                </button>
                <Link to="/my-enrollments" className="btn btn-primary btn-block">
                  Go to My Enrollments
                </Link>
              </div>
            ) : (
              <button
                type="button"
                className="btn btn-primary btn-block"
                onClick={handleEnroll}
                disabled={enrolling}
              >
                {enrolling ? 'Enrolling...' : 'Enroll in Course'}
              </button>
            )}
          </div>
        </aside>
      </div>
    </div>
  );
}
