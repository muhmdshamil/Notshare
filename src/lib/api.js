import { jwtDecode } from 'jwt-decode';

const BASE = import.meta.env.VITE_API_URL || 'http://localhost:4000/api';
const API_ORIGIN = BASE.replace(/\/?api$/, '');

// Helper function to get auth token from localStorage
const getToken = () => localStorage.getItem('token');

// Helper function to clear auth token
const clearToken = () => {
  localStorage.removeItem('token');
  window.dispatchEvent(new Event('storage'));
};

const getAuthHeaders = () => {
  const token = getToken();
  return token ? { 'Authorization': `Bearer ${token}` } : {};
};

const withAuthHeaders = (extra = {}) => ({
  ...getAuthHeaders(),
  ...extra
});

/**
 * Main request function to handle all API calls
 * @param {string} path - API endpoint path
 * @param {Object} options - Request options
 * @param {string} [options.method='GET'] - HTTP method
 * @param {Object} [options.body] - Request body
 * @param {Object} [options.headers={}] - Additional headers
 * @returns {Promise<any>} - Response data
 */
async function request(path, { method = 'GET', body, headers = {}, ...opts } = {}) {
  const url = path.startsWith('http') ? path : `${BASE}${path}`;

  const requestOptions = {
    method,
    headers: {
      'Content-Type': 'application/json',
      ...getAuthHeaders(),
      // Mitigate intermediary/browser caching for API calls
      'Cache-Control': 'no-cache',
      'Pragma': 'no-cache',
      ...headers,
    },
    // Ensure fresh data; helps avoid 304 Not Modified with empty body
    cache: 'no-store',
    ...opts,
  };

  // Handle different types of request bodies
  if (body) {
    if (body instanceof FormData) {
      // For FormData, let the browser set the Content-Type with boundary
      delete requestOptions.headers['Content-Type'];
      requestOptions.body = body;
    } else if (typeof body === 'object') {
      requestOptions.body = JSON.stringify(body);
    } else {
      requestOptions.body = body;
    }
  }

  try {
    const response = await fetch(url, requestOptions);

    // Handle 401 Unauthorized
    if (response.status === 401) {
      clearToken();
      window.dispatchEvent(new Event('auth:required'));
      const errorData = await response.json().catch(() => ({}));
      throw {
        status: 401,
        message: errorData.error || 'Unauthorized',
        response: errorData
      };
    }

    // Parse response as JSON if possible
    let responseData;
    const contentType = response.headers.get('content-type');
    if (contentType && contentType.includes('application/json')) {
      responseData = await response.json();
    } else {
      responseData = await response.text();
    }

    if (!response.ok) {
      const error = new Error(responseData.message || 'Something went wrong');
      error.status = response.status;
      error.response = responseData;
      throw error;
    }

    return responseData;
  } catch (error) {
    console.error('API Request Error:', {
      url,
      method,
      error: error.message,
      status: error.status,
      response: error.response
    });
    throw error;
  }
}

// Convenience HTTP helpers
const buildQuery = (params = {}) => {
  const qp = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) {
    if (value !== undefined && value !== null && value !== '') qp.append(key, value);
  }
  return qp.toString();
};
const get = (path, { params, headers, ...opts } = {}) => {
  const qstr = params ? buildQuery(params) : '';
  const q = qstr ? `?${qstr}` : '';
  return request(`${path}${q}`, { method: 'GET', headers, ...opts });
};
const post = (path, body, opts = {}) => request(path, { method: 'POST', body, ...opts });
const put = (path, body, opts = {}) => request(path, { method: 'PUT', body, ...opts });
const del = (path, opts = {}) => request(path, { method: 'DELETE', ...opts });
const upload = (path, formData, opts = {}) => request(path, { method: 'POST', body: formData, ...opts });

// API methods
const api = {
  // Auth
  login: (email, password) =>
    post('/auth/login', { email, password }),

  register: ({ name, email, password, rollNo, batch, departmentId, semesterId }) => {
    console.log('API Register:', { name, email, password: '***', rollNo, batch, departmentId, semesterId });
    return post('/auth/register', {
      name,
      email,
      password,
      rollNo,
      batch,
      departmentId,
      semesterId
    });
  },

  // Notes
  getNotes: (params = {}) => get('/notes', { params }),

  createNote: (noteData) => post('/notes', noteData),

  // Departments
  getDepartments: () => get('/departments'),

  createDepartment: (name) => post('/departments', { name }),

  // Semesters
  getSemesters: (departmentId) => get(`/departments/${departmentId}/semesters`),

  createSemester: (departmentId, name, year) => post(`/departments/${departmentId}/semesters`, { name, year }),

  // Question Papers
  getQuestionPapers: (params = {}) => get('/teacher/question-papers', { params }),
  getPublicQuestionPapers: (params = {}) => get('/question-papers', { params }),

  uploadQuestionPaper: (paperData) => upload('/teacher/question-papers', paperData),
  deleteQuestionPaper: (id) => del(`/teacher/question-papers/${id}`),

  // Upload file
  uploadFile: async (file) => {
    const formData = new FormData();
    formData.append('file', file);
    return upload('/upload', formData);
  },

  // User
  getProfile: () => get('/auth/me'),

  updateProfile: (userData) => put('/auth/me', userData),

  // Teacher Stats (dashboard)
  getTeacherStats: () => get('/teacher/stats'),
  getAllTeachers: () => get('/teacher/all'),

  // Teacher Courses
  getTeacherCourses: () => get('/teacher/courses'),
  createCourse: ({ name, code, departmentId, semesterId, videoUrl }) =>
    post('/teacher/courses', { name, code, departmentId, semesterId, ...(videoUrl ? { videoUrl } : {}) }),
  getTeacherCourse: (id) => get(`/teacher/courses/${id}`),

  // Public Courses (for students)
  getCourses: (params = {}) => get('/courses', { params }),

  // Reviews
  getReviews: () => get('/reviews'),
  createReview: ({ title, content, rating, teacherId }) => post('/reviews', { title, content, rating, teacherId }),

  // Assignments (Teacher)
  getTeacherAssignments: () => get('/teacher/assignments'),
  createAssignment: ({ title, description, dueDate, courseId }) => post('/teacher/assignments', { title, description, dueDate, courseId }),
  getTeacherAssignmentSubmissions: (assignmentId) => get(`/teacher/assignments/${assignmentId}/submissions`),

  // Assignments (Student)
  getStudentAssignments: () => get('/assignments'),
  submitAssignment: (assignmentId, { fileUrl, note }) => post(`/assignments/${assignmentId}/submissions`, { fileUrl, note }),
  // Student Stats
  getStudentStats: () => get('/students/stats'),

  // Admin
  getAdminStats: () => get('/admin/stats'),
  getAdminUsers: (role) => get(`/admin/users`, { params: { role } }),
  getAdminSemesters: () => get('/admin/semesters'),
  getAdminAssignments: () => get('/admin/assignments'),
  getAdminSubmissions: () => get('/admin/submissions'),
  adminCreateUser: (userData) => post('/admin/users', userData),
  getMyStudents: () => get('/teacher/students'),
  get: get,
};

// Export API and auth helpers
export { api, getToken, clearToken, getAuthHeaders, withAuthHeaders, get, post, put, del, upload };
export const getFileUrl = (path) => {
  if (!path) return '';
  if (/^https?:\/\//i.test(path)) return path;
  const normalized = path.startsWith('/') ? path : `/${path}`;
  return `${API_ORIGIN}${normalized}`;
};
