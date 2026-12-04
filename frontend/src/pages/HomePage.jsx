import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { courseApi, formatFee } from '../api/client';
import { useAuth } from '../context/AuthContext';

export default function HomePage() {
  const { isAuthenticated, isAdmin } = useAuth();
  const [featuredCourses, setFeaturedCourses] = useState([]);
  const [totalCourses, setTotalCourses] = useState(0);

  useEffect(() => {
    let active = true;
    courseApi.getAll()
      .then((data) => {
        if (active && Array.isArray(data)) {
          setTotalCourses(data.length);
          setFeaturedCourses(data.slice(0, 4));
        }
      })
      .catch(() => {
      });
    return () => {
      active = false;
    };
  }, []);

  return (
    <div className="home-page">
      <section className="home-hero">
        <div className="home-hero-copy">
          <div className="home-kicker">Online Training &amp; Course Portal</div>
          <h1 className="home-title">
            Structured technical courses, built for focused skill building.
          </h1>
          <p className="home-lead">
            <strong>SkillConnect</strong> is an online training platform where students can
            discover courses, review syllabi and fees, and enroll in batches—while
            administrators manage the course catalog in one place.
          </p>

          <div className="home-actions">
            {isAuthenticated ? (
              <>
                <Link to={isAdmin ? '/admin/courses' : '/courses'} className="btn btn-primary">
                  {isAdmin ? 'Open Admin Dashboard' : 'Browse Course Catalog'}
                </Link>
                {!isAdmin && (
                  <Link to="/my-enrollments" className="btn btn-secondary">
                    View My Enrollments
                  </Link>
                )}
              </>
            ) : (
              <>
                <Link to="/login" className="btn btn-primary">
                  Sign in to Continue
                </Link>
                <Link to="/register" className="btn btn-secondary">
                  Register as Student
                </Link>
              </>
            )}
          </div>
        </div>

        <div className="home-preview-box">
          <div className="home-preview-head">
            <span>Available Programs</span>
            <span className="home-preview-count">
              {totalCourses > 0 ? `${totalCourses} courses` : 'Course directory'}
            </span>
          </div>

          {featuredCourses.length > 0 ? (
            <ul className="home-preview-list">
              {featuredCourses.map((course) => (
                <li key={course.id} className="home-preview-item">
                  <div>
                    <div className="home-preview-title">{course.title}</div>
                    <div className="home-preview-meta">
                      {course.category} · {course.duration} · {course.trainer}
                    </div>
                  </div>
                  <div className="home-preview-fee">{formatFee(course.fee)}</div>
                </li>
              ))}
            </ul>
          ) : (
            <div className="home-preview-empty">
              Sign in or register to view live training courses, trainer details, and enrollment options.
            </div>
          )}

          <div className="home-preview-foot">
            {isAuthenticated ? (
              <Link to="/courses">View full catalog →</Link>
            ) : (
              <Link to="/login">Sign in to view full details &amp; enroll →</Link>
            )}
          </div>
        </div>
      </section>

      <section className="home-roles-section" aria-label="How SkillConnect works">
        <div className="home-section-head">
          <h2 className="home-section-title">How SkillConnect Works</h2>
          <p className="home-section-subtitle">
            Designed around two clear workflows for learners and training coordinators.
          </p>
        </div>

        <div className="home-roles-grid">
          <div className="home-role-card">
            <div className="home-role-label">For Students</div>
            <h3 className="home-role-heading">Discover &amp; Enroll in Courses</h3>
            <ol className="home-step-list">
              <li>
                <span className="step-num">01</span>
                <span>Register a student account or sign in with your credentials.</span>
              </li>
              <li>
                <span className="step-num">02</span>
                <span>Search courses by title, category, or trainer and read course details.</span>
              </li>
              <li>
                <span className="step-num">03</span>
                <span>Enroll with duplicate-registration protection and track courses under My Enrollments.</span>
              </li>
            </ol>
          </div>

          <div className="home-role-card">
            <div className="home-role-label">For Administrators</div>
            <h3 className="home-role-heading">Manage the Training Catalog</h3>
            <ol className="home-step-list">
              <li>
                <span className="step-num">01</span>
                <span>Sign in using your administrator credentials for role-protected access.</span>
              </li>
              <li>
                <span className="step-num">02</span>
                <span>Publish new training programs with category, duration, trainer, and fee.</span>
              </li>
              <li>
                <span className="step-num">03</span>
                <span>Update course details or remove outdated courses from the catalog anytime.</span>
              </li>
            </ol>
          </div>
        </div>
      </section>
    </div>
  );
}
