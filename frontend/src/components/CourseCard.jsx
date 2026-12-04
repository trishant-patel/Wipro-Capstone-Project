import { Link } from 'react-router-dom';
import { formatFee } from '../api/client';

export default function CourseCard({ course, isEnrolled = false }) {
  return (
    <article className="course-card">
      <div className="course-card-body">
        <div className="course-card-top">
          <span className="category-kicker">{course.category}</span>
          {isEnrolled && <span className="enrolled-badge">Enrolled</span>}
        </div>

        <h2 className="course-card-title">{course.title}</h2>
        <p className="course-card-desc">{course.description}</p>

        <div className="course-meta-line">
          <span>Trainer: <strong>{course.trainer}</strong></span>
          <span> · </span>
          <span>{course.duration}</span>
        </div>
      </div>

      <div className="course-card-footer">
        <span className="price-text">{formatFee(course.fee)}</span>
        <Link to={`/courses/${course.id}`} className="btn btn-secondary btn-sm">
          View Details
        </Link>
      </div>
    </article>
  );
}
