import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { enrollmentApi, formatFee } from '../api/client';
import AlertBanner from '../components/AlertBanner';
import ConfirmDialog from '../components/ConfirmDialog';
import { useAuth } from '../context/AuthContext';

export default function MyEnrollmentsPage() {
  const { user } = useAuth();

  const [enrollments, setEnrollments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [withdrawTarget, setWithdrawTarget] = useState(null);
  const [withdrawing, setWithdrawing] = useState(false);

  async function loadEnrollments() {
    if (!user?.id) return;
    setLoading(true);
    setError('');
    try {
      const data = await enrollmentApi.getByStudent(user.id);
      setEnrollments(Array.isArray(data) ? data : []);
    } catch (err) {
      setError(err.message || 'Unable to load your enrollments.');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadEnrollments();
  }, [user?.id]);

  async function handleConfirmWithdraw() {
    if (!withdrawTarget) return;
    setWithdrawing(true);
    setError('');
    setSuccess('');
    try {
      await enrollmentApi.cancel(withdrawTarget.id);
      setEnrollments((prev) => prev.filter((item) => item.id !== withdrawTarget.id));
      setSuccess(`Withdrawn from "${withdrawTarget.courseTitle}".`);
      setWithdrawTarget(null);
    } catch (err) {
      setError(err.message || 'Failed to withdraw enrollment.');
    } finally {
      setWithdrawing(false);
    }
  }

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">My Enrollments</h1>
          <p className="page-subtitle">
            Registered courses for {user?.fullName}.
          </p>
        </div>
        <Link to="/courses" className="btn btn-primary">
          Browse Courses
        </Link>
      </div>

      <AlertBanner type="success" message={success} onClose={() => setSuccess('')} />
      <AlertBanner type="error" message={error} onClose={() => setError('')} />

      <div className="panel">
        {loading ? (
          <div className="empty-state">
            <p style={{ margin: 0 }}>Loading enrollments...</p>
          </div>
        ) : enrollments.length === 0 ? (
          <div className="empty-state">
            <h3>No enrollments yet</h3>
            <p>Browse the course catalog and enroll in a training course.</p>
            <Link to="/courses" className="btn btn-primary">
              Browse Courses
            </Link>
          </div>
        ) : (
          <div className="table-responsive">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Course</th>
                  <th>Category</th>
                  <th>Trainer</th>
                  <th>Duration</th>
                  <th>Fee</th>
                  <th>Enrolled On</th>
                  <th>Status</th>
                  <th style={{ textAlign: 'right' }}>Action</th>
                </tr>
              </thead>
              <tbody>
                {enrollments.map((item) => (
                  <tr key={item.id}>
                    <td>
                      <Link to={`/courses/${item.courseId}`} style={{ fontWeight: 600 }}>
                        {item.courseTitle}
                      </Link>
                    </td>
                    <td className="category-tag-plain">{item.courseCategory}</td>
                    <td>{item.trainer}</td>
                    <td>{item.duration}</td>
                    <td style={{ fontVariantNumeric: 'tabular-nums' }}>{formatFee(item.fee)}</td>
                    <td style={{ fontVariantNumeric: 'tabular-nums' }}>{item.enrollmentDate}</td>
                    <td>
                      <span className="enrolled-badge">{item.status}</span>
                    </td>
                    <td style={{ textAlign: 'right' }}>
                      <button
                        type="button"
                        className="btn btn-danger-outline btn-sm"
                        onClick={() => setWithdrawTarget(item)}
                      >
                        Withdraw
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <ConfirmDialog
        open={Boolean(withdrawTarget)}
        title="Withdraw from course?"
        message={
          withdrawTarget
            ? `Are you sure you want to withdraw from "${withdrawTarget.courseTitle}"?`
            : ''
        }
        confirmLabel="Withdraw"
        busy={withdrawing}
        onConfirm={handleConfirmWithdraw}
        onCancel={() => setWithdrawTarget(null)}
      />
    </div>
  );
}
