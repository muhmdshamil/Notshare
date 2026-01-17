import { useState, useEffect } from 'react';
import { FiSearch, FiFilter, FiFileText, FiUsers, FiCalendar, FiClock, FiCheckCircle, FiAlertCircle, FiUser } from 'react-icons/fi';
import { api, getFileUrl } from '../../lib/api';

export default function TeacherAssignments() {
  const [assignments, setAssignments] = useState([]);
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showManage, setShowManage] = useState(false);
  const [activeAssignment, setActiveAssignment] = useState(null);
  const [submissions, setSubmissions] = useState([]);
  const [loadingSubs, setLoadingSubs] = useState(false);
  const [subsError, setSubsError] = useState('');
  const [showPast, setShowPast] = useState(true);
  const [filters, setFilters] = useState({
    courseId: '',
    searchQuery: ''
  });
  const [showCreate, setShowCreate] = useState(false);
  const getLocalISOString = (date) => {
    const offset = date.getTimezoneOffset() * 60000;
    const localISOTime = new Date(date - offset).toISOString().slice(0, 16);
    return localISOTime;
  };

  const [form, setForm] = useState({ 
    title: '', 
    description: '', 
    dueDate: getLocalISOString(new Date(Date.now() + 86400000)), // Tomorrow local
    courseId: '' 
  });
  const [creating, setCreating] = useState(false);
  const [error, setError] = useState('');

  // Fetch teacher's assignments and courses
  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        const [assignmentsData, coursesData] = await Promise.all([
          api.getTeacherAssignments(),
          api.getTeacherCourses()
        ]);
        const normalizedAssignments = Array.isArray(assignmentsData)
          ? assignmentsData
          : (assignmentsData?.items || assignmentsData?.assignments || assignmentsData?.data || []);
        const normalizedCourses = Array.isArray(coursesData)
          ? coursesData
          : (coursesData?.items || coursesData?.courses || coursesData?.data || []);
        setAssignments(Array.isArray(normalizedAssignments) ? normalizedAssignments : []);
        setCourses(Array.isArray(normalizedCourses) ? normalizedCourses : []);
        
        // Set default course for the create form if not set
        if ((Array.isArray(normalizedCourses) && normalizedCourses.length > 0) && !form.courseId) {
          setForm(prev => ({ ...prev, courseId: String(normalizedCourses[0].id) }));
        }
      } catch (error) {
        console.error('Error fetching data:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  // Helper to reload assignments from API
  const reloadAssignments = async () => {
    try {
      const data = await api.getTeacherAssignments();
      const normalized = Array.isArray(data) ? data : (data?.items || data?.assignments || []);
      setAssignments(normalized);
    } catch (e) {
      // keep existing list on failure
    }
  };

  const openManage = async (assignment) => {
    setActiveAssignment(assignment);
    setShowManage(true);
    setLoadingSubs(true);
    setSubsError('');
    setSubmissions([]);
    try {
      const data = await api.getTeacherAssignmentSubmissions(assignment.id);
      const list = Array.isArray(data) ? data : (data?.items || []);
      setSubmissions(list);
    } catch (e) {
      setSubsError(e?.response?.message || e?.message || 'Failed to load submissions');
    } finally {
      setLoadingSubs(false);
    }
  };

  const filteredAssignments = assignments.filter(assignment => {
    const now = new Date();
    const due = new Date(assignment.dueDate);
    const isFuture = due >= now;
    const matchesCourse = !filters.courseId || assignment.courseId === Number(filters.courseId);
    const matchesSearch =
      !filters.searchQuery ||
      assignment.title.toLowerCase().includes(filters.searchQuery.toLowerCase()) ||
      assignment.course?.name.toLowerCase().includes(filters.searchQuery.toLowerCase());
    
    if (showPast) return matchesCourse && matchesSearch;
    return isFuture && matchesCourse && matchesSearch;
  });

  const handleFilterChange = (e) => {
    const { name, value } = e.target;
    setFilters(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  const getSubmissionStatus = (assignment) => {
    if (new Date(assignment.dueDate) < new Date()) {
      return (
        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-red-100 text-red-800">
          <FiAlertCircle className="mr-1" /> Overdue
        </span>
      );
    } else {
      return (
        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-yellow-100 text-yellow-800">
          <FiClock className="mr-1" /> Pending
        </span>
      );
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-indigo-500"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col space-y-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Assignments</h2>
          <p className="mt-1 text-sm text-gray-500">
            {showPast ? 'All assignments' : 'Active assignments'}
          </p>
        </div>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => setShowPast(!showPast)}
            className="inline-flex items-center px-4 py-2 border border-gray-300 text-sm font-medium rounded-md shadow-sm text-gray-700 bg-white hover:bg-gray-50"
          >
            {showPast ? 'Hide Overdue' : 'Show All'}
          </button>
          <button
            type="button"
            className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
            onClick={() => setShowCreate(true)}
          >
            Create Assignment
          </button>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white shadow overflow-hidden sm:rounded-lg">
        <div className="px-4 py-5 sm:p-6">
          <div className="grid grid-cols-1 gap-y-6 gap-x-4 sm:grid-cols-6">
            <div className="sm:col-span-4">
              <label htmlFor="search" className="sr-only">
                Search assignments
              </label>
              <div className="relative rounded-md shadow-sm">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <FiSearch className="h-5 w-5 text-gray-400" />
                </div>
                <input
                  type="text"
                  name="searchQuery"
                  id="search"
                  value={filters.searchQuery}
                  onChange={handleFilterChange}
                  className="focus:ring-indigo-500 focus:border-indigo-500 block w-full pl-10 sm:text-sm border-gray-300 rounded-md"
                  placeholder="Search by title or course"
                />
              </div>
            </div>

            <div className="sm:col-span-2">
              <div className="flex items-center">
                <FiFilter className="h-5 w-5 text-gray-400 mr-2" />
                <select
                  id="courseId"
                  name="courseId"
                  value={filters.courseId}
                  onChange={handleFilterChange}
                  className="block w-full pl-3 pr-10 py-2 text-base border-gray-300 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm rounded-md"
                >
                  <option value="">All Courses</option>
                  {courses.map((course) => (
                    <option key={course.id} value={String(course.id)}>
                      {course.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Assignments List */}
      <div className="bg-white shadow overflow-hidden sm:rounded-md">
        {filteredAssignments.length > 0 ? (
          <ul className="divide-y divide-gray-200">
            {filteredAssignments.map((assignment) => (
              <li key={assignment.id} className="hover:bg-gray-50">
                <div className="px-4 py-4 sm:px-6">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center">
                      <div className="flex-shrink-0 h-10 w-10 rounded-full bg-indigo-100 flex items-center justify-center">
                        <FiFileText className="h-5 w-5 text-indigo-600" />
                      </div>
                      <div className="ml-4">
                        <div className="flex items-center">
                          <h3 className="text-sm font-medium text-indigo-600">
                            {assignment.title}
                          </h3>
                          <span className="ml-2 text-xs text-gray-500">
                            {assignment.course?.name}
                          </span>
                        </div>
                        <div className="mt-1 flex flex-col sm:flex-row sm:flex-wrap sm:mt-0 sm:space-x-6">
                          <div className="mt-2 flex items-center text-sm text-gray-500">
                            <FiUsers className="flex-shrink-0 mr-1.5 h-4 w-4 text-gray-400" />
                            {assignment.submissions?.length || 0} submissions
                          </div>
                          <div className="mt-2 flex items-center text-sm text-gray-500">
                            <FiCalendar className="flex-shrink-0 mr-1.5 h-4 w-4 text-gray-400" />
                            Due {formatDate(assignment.dueDate)}
                          </div>
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center">
                      <div className="mr-4">
                        {getSubmissionStatus(assignment)}
                      </div>
                      <div className="text-right">
                        <button
                          type="button"
                          onClick={() => openManage(assignment)}
                          className="inline-flex items-center px-3 py-1.5 border border-gray-300 shadow-sm text-sm leading-4 font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
                        >
                          Manage
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              </li>
            ))}
          </ul>
        ) : (
          <div className="text-center py-12">
            <FiFileText className="mx-auto h-12 w-12 text-gray-400" />
            <h3 className="mt-2 text-sm font-medium text-gray-900">No assignments found</h3>
            <p className="mt-1 text-sm text-gray-500">
              {filters.searchQuery || filters.courseId
                ? 'Try adjusting your search or filter criteria.'
                : `You don't have any assignments at the moment.`}
            </p>
            <div className="mt-6">
              <button
                type="button"
                className="inline-flex items-center px-4 py-2 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
                onClick={() => setShowCreate(true)}
              >
                Create your first assignment
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Create Assignment Modal */}
      {showCreate && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
          <div className="bg-white rounded-lg shadow-lg w-full max-w-md p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold">Create Assignment</h3>
              <button onClick={() => setShowCreate(false)} className="text-gray-500 hover:text-gray-700">✕</button>
            </div>
            {error && <div className="mb-3 text-sm text-red-600">{error}</div>}
            <form
              onSubmit={async (e) => {
                e.preventDefault();
                setCreating(true);
                setError('');
                try {
                  if (!form.title || !form.dueDate || !form.courseId) {
                    throw new Error('Please fill all required fields');
                  }
                  
                  const dueObj = new Date(form.dueDate);
                  if (dueObj < new Date()) {
                    throw new Error('Due date cannot be in the past');
                  }

                  // Normalize due date from datetime-local (local time) to ISO (UTC)
                  const dueISO = dueObj.toISOString();
                  const created = await api.createAssignment({
                    title: form.title,
                    description: form.description || '',
                    dueDate: dueISO,
                    courseId: Number(form.courseId),
                  });
                  if (created && created.id) {
                    setAssignments(prev => [created, ...prev]);
                  }
                  // Ensure list is in sync with backend
                  await reloadAssignments();
                  // Auto-adjust filters so the newly created assignment is visible
                  setFilters(prev => ({
                    ...prev,
                    courseId: String(created.courseId || form.courseId),
                    searchQuery: '',
                  }));
                  // If the created assignment is in the past, show all assignments
                  if (new Date(created.dueDate) < new Date()) {
                    setShowPast(true);
                  }
                  setShowCreate(false);
                  setForm({ 
                    title: '', 
                    description: '', 
                    dueDate: getLocalISOString(new Date(Date.now() + 86400000)), 
                    courseId: '' 
                  });
                } catch (err) {
                  setError(err?.response?.message || err?.message || 'Failed to create assignment');
                } finally {
                  setCreating(false);
                }
              }}
              className="grid gap-3"
            >
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Title</label>
                <input
                  className="w-full px-3 py-2 border rounded-md"
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Description (optional)</label>
                <textarea
                  className="w-full px-3 py-2 border rounded-md"
                  rows={3}
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Due Date</label>
                <input
                  type="datetime-local"
                  className="w-full px-3 py-2 border rounded-md"
                  value={form.dueDate}
                  min={getLocalISOString(new Date())}
                  onChange={(e) => setForm({ ...form, dueDate: e.target.value })}
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Course</label>
                <select
                  className="w-full px-3 py-2 border rounded-md"
                  value={form.courseId}
                  onChange={(e) => setForm({ ...form, courseId: e.target.value })}
                  required
                >
                  <option value="">Select Course</option>
                  {courses.map((c) => (
                    <option key={c.id} value={String(c.id)}>{c.name}</option>
                  ))}
                </select>
              </div>
              <div className="mt-2 flex justify-end gap-2">
                <button type="button" onClick={() => setShowCreate(false)} className="px-4 py-2 rounded-md border">Cancel</button>
                <button type="submit" disabled={creating} className="px-4 py-2 rounded-md bg-indigo-600 text-white disabled:opacity-60">
                  {creating ? 'Creating...' : 'Create'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Manage Assignment Modal */}
      {showManage && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
          <div className="bg-white rounded-lg shadow-lg w-full max-w-md p-6 overflow-y-auto max-h-[90vh]">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold">Manage Assignment{activeAssignment ? `: ${activeAssignment.title}` : ''}</h3>
              <button onClick={() => setShowManage(false)} className="text-gray-500 hover:text-gray-700">✕</button>
            </div>
            {subsError && <div className="mb-3 text-sm text-red-600">{subsError}</div>}
            {loadingSubs ? (
              <div className="text-center py-12">
                <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-indigo-500 mx-auto" />
                <h3 className="mt-4 text-sm font-medium text-gray-900">Loading...</h3>
              </div>
            ) : (
              <div>
                <h4 className="text-sm font-medium text-gray-700 mb-4">Submissions ({submissions.length})</h4>
                {submissions.length === 0 ? (
                    <div className="text-center py-8 text-gray-500">No submissions yet</div>
                ) : (
                    <ul className="space-y-4">
                    {submissions.map((submission) => (
                        <li key={submission.id} className="p-3 border rounded-lg bg-gray-50">
                        <div className="flex items-center">
                            <div className="flex-shrink-0 h-10 w-10 rounded-full bg-indigo-100 flex items-center justify-center">
                            <FiUser className="h-5 w-5 text-indigo-600" />
                            </div>
                            <div className="ml-4">
                            <h5 className="text-sm font-medium text-gray-900">{submission.student?.name}</h5>
                            <p className="text-xs text-gray-500">{submission.student?.rollNo || submission.student?.email}</p>
                            </div>
                        </div>
                        <div className="mt-2 flex flex-col gap-1">
                            <div className="flex items-center text-xs text-gray-500">
                                <FiCalendar className="mr-1.5 h-3.5 w-3.5" />
                                Submitted {new Date(submission.submittedAt).toLocaleString()}
                            </div>
                            {submission.fileUrl && (
                                <a 
                                    href={getFileUrl(submission.fileUrl)} 
                                    target="_blank" 
                                    rel="noopener noreferrer" 
                                    className="inline-flex items-center text-xs font-medium text-indigo-600 hover:text-indigo-500 mt-1"
                                >
                                    <FiFileText className="mr-1.5 h-3.5 w-3.5" />
                                    View File
                                </a>
                            )}
                            {submission.note && (
                                <p className="mt-2 text-xs text-gray-600 italic border-l-2 border-gray-200 pl-2">
                                    "{submission.note}"
                                </p>
                            )}
                        </div>
                        </li>
                    ))}
                    </ul>
                )}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
