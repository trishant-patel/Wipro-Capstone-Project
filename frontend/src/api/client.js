const rawBaseUrl = (import.meta.env.VITE_API_BASE_URL || '/api').replace(/\/+$/, '');
const API_BASE_URL = rawBaseUrl.endsWith('/api') ? rawBaseUrl : `${rawBaseUrl}/api`;

export class ApiError extends Error {
  constructor(message, status, fieldErrors = null) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.fieldErrors = fieldErrors;
  }
}

function getStoredToken() {
  try {
    const raw = localStorage.getItem('skillconnect_auth');
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    return parsed?.token || null;
  } catch {
    return null;
  }
}

async function request(path, options = {}) {
  const token = getStoredToken();
  const headers = {
    'Content-Type': 'application/json',
    ...(options.headers || {}),
  };

  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  let response;
  try {
    response = await fetch(`${API_BASE_URL}${path}`, {
      ...options,
      headers,
    });
  } catch {
    throw new ApiError('Unable to reach server. Please check that the backend services are running.', 0);
  }

  const contentType = response.headers.get('content-type') || '';
  const data = contentType.includes('application/json')
    ? await response.json().catch(() => null)
    : null;

  if (!response.ok) {
    const message = data?.message || `Request failed with status ${response.status}`;
    throw new ApiError(message, response.status, data?.fieldErrors || null);
  }

  return data;
}

export const authApi = {
  login(credentials) {
    return request('/auth/login', {
      method: 'POST',
      body: JSON.stringify(credentials),
    });
  },
  register(payload) {
    return request('/auth/register', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },
  getCurrentUser() {
    return request('/auth/me');
  },
};

export const courseApi = {
  getAll({ search = '', category = '' } = {}) {
    const params = new URLSearchParams();
    if (search.trim()) params.set('search', search.trim());
    if (category && category !== 'All') params.set('category', category);
    const query = params.toString();
    return request(`/courses${query ? `?${query}` : ''}`);
  },
  getById(id) {
    return request(`/courses/${id}`);
  },
  getCategories() {
    return request('/courses/categories');
  },
  create(payload) {
    return request('/courses', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },
  update(id, payload) {
    return request(`/courses/${id}`, {
      method: 'PUT',
      body: JSON.stringify(payload),
    });
  },
  remove(id) {
    return request(`/courses/${id}`, {
      method: 'DELETE',
    });
  },
};

export const enrollmentApi = {
  enroll(studentId, courseId) {
    return request('/enrollments', {
      method: 'POST',
      body: JSON.stringify({ studentId, courseId }),
    });
  },
  getByStudent(studentId) {
    return request(`/enrollments/student/${studentId}`);
  },
  check(studentId, courseId) {
    const params = new URLSearchParams({
      studentId: String(studentId),
      courseId: String(courseId),
    });
    return request(`/enrollments/check?${params.toString()}`);
  },
  cancel(enrollmentId) {
    return request(`/enrollments/${enrollmentId}`, {
      method: 'DELETE',
    });
  },
};

export function formatFee(amount) {
  if (amount === null || amount === undefined) return 'N/A';
  const num = Number(amount);
  if (Number.isNaN(num)) return String(amount);
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(num);
}
