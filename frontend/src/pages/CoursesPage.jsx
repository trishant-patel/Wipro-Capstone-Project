import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { courseApi, enrollmentApi } from '../api/client';
import AlertBanner from '../components/AlertBanner';
import CourseCard from '../components/CourseCard';
import { useAuth } from '../context/AuthContext';

export default function CoursesPage() {
  const { user, isAuthenticated, isAdmin } = useAuth();

  const [courses, setCourses] = useState([]);
  const [categories, setCategories] = useState([]);
  const [enrolledIds, setEnrolledIds] = useState(new Set());
  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    courseApi.getCategories()
      .then((data) => {
        if (active && Array.isArray(data)) {
          setCategories(data);
        }
      })
      .catch(() => {
      });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    let active = true;
    const timer = setTimeout(async () => {
      setLoading(true);
      setError('');
      try {
        const data = await courseApi.getAll({ search, category: selectedCategory });
        if (active) {
          setCourses(Array.isArray(data) ? data : []);
        }
      } catch (err) {
        if (active) {
          setError(err.message || 'Failed to load courses.');
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }, 180);

    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [search, selectedCategory]);

  useEffect(() => {
    let active = true;
    if (!isAuthenticated || isAdmin || !user?.id) {
      setEnrolledIds(new Set());
      return;
    }

    enrollmentApi.getByStudent(user.id)
      .then((list) => {
        if (active && Array.isArray(list)) {
          setEnrolledIds(new Set(list.map((item) => item.courseId)));
        }
      })
      .catch(() => {
      });

    return () => {
      active = false;
    };
  }, [isAuthenticated, isAdmin, user?.id]);

  function handleResetFilters() {
    setSearch('');
    setSelectedCategory('All');
  }

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Course Catalog</h1>
          <p className="page-subtitle">
            Browse available training courses and enroll in a program.
          </p>
        </div>

        {isAdmin && (
          <Link to="/admin/courses" className="btn btn-primary">
            Manage Courses
          </Link>
        )}
      </div>

      <div className="catalog-toolbar">
        <div className="search-row">
          <div className="search-input-wrap">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
              <circle cx="11" cy="11" r="8" />
              <line x1="21" y1="21" x2="16.65" y2="16.65" />
            </svg>
            <input
              type="search"
              className="search-input"
              placeholder="Search by course title, category, or trainer..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              aria-label="Search courses"
            />
          </div>

          {(search || selectedCategory !== 'All') && (
            <button type="button" className="btn btn-secondary btn-sm" onClick={handleResetFilters}>
              Reset filters
            </button>
          )}
        </div>

        <div className="category-tabs" role="tablist" aria-label="Course categories">
          <button
            type="button"
            className={`category-tab${selectedCategory === 'All' ? ' active' : ''}`}
            onClick={() => setSelectedCategory('All')}
          >
            All Courses
          </button>
          {categories.map((cat) => (
            <button
              key={cat}
              type="button"
              className={`category-tab${selectedCategory === cat ? ' active' : ''}`}
              onClick={() => setSelectedCategory(cat)}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      <AlertBanner type="error" message={error} onClose={() => setError('')} />

      {loading ? (
        <div className="panel">
          <div className="empty-state">
            <p style={{ margin: 0 }}>Loading courses...</p>
          </div>
        </div>
      ) : courses.length === 0 ? (
        <div className="panel">
          <div className="empty-state">
            <h3>No courses found</h3>
            <p>
              {search || selectedCategory !== 'All'
                ? 'Try adjusting your search keyword or selected category.'
                : 'No training courses have been published yet.'}
            </p>
            {(search || selectedCategory !== 'All') && (
              <button type="button" className="btn btn-secondary" onClick={handleResetFilters}>
                Show all courses
              </button>
            )}
          </div>
        </div>
      ) : (
        <>
          <div style={{ marginBottom: '12px', fontSize: '13.5px', color: 'var(--text-muted)' }}>
            Showing {courses.length} {courses.length === 1 ? 'course' : 'courses'}
          </div>
          <div className="course-grid">
            {courses.map((course) => (
              <CourseCard
                key={course.id}
                course={course}
                isEnrolled={enrolledIds.has(course.id)}
              />
            ))}
          </div>
        </>
      )}
    </div>
  );
}
