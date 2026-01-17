import { useEffect, useState } from 'react';
import { FiFileText, FiCalendar, FiClock, FiCheckCircle, FiUpload } from 'react-icons/fi';
import { api } from '../../lib/api';

export default function StudentAssignments() {
  const [assignments, setAssignments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showSubmit, setShowSubmit] = useState(false);
  const [activeAssignment, setActiveAssignment] = useState(null);
  const [file, setFile] = useState(null);
  const [note, setNote] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [showPast, setShowPast] = useState(true);

  const load = async () => {
    setLoading(true);
    try {
      setError('');
      const response = await api.getStudentAssignments();
      console.log('DEBUG: Student Assignments API Response:', response);
      
      let list = [];
      if (Array.isArray(response)) {
        list = response;
      } else if (response && typeof response === 'object') {
        list = response.items || response.assignments || response.data || response.result || [];
      }

      console.log('DEBUG: Normalized list length:', list.length);

      const mapped = list.map((it) => ({
        id: it.id || it._id || Math.random(),
        title: it.title || it.name || 'Untitled Assignment',
        description: it.description || '',
        dueDate: it.dueDate || it.due_date || it.due_at,
        course: it.course || { name: 'Unknown Course' },
        submissions: it.submissions || [],
      }));
      
      console.log('DEBUG: Final mapped assignments:', mapped);
      setAssignments(mapped);
    } catch (e) {
      setError(e?.response?.message || e?.message || 'Failed to load assignments');
      setAssignments([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const formatDate = (dateString) => new Date(dateString).toLocaleString();

  const openSubmit = (assignment) => {
    setActiveAssignment(assignment);
    setFile(null);
    setNote('');
    setError('');
    setShowSubmit(true);
  };

  const onSubmit = async (e) => {
    e.preventDefault();
    if (!file) { setError('Please choose a file'); return; }
    try {
      setSubmitting(true);
      setError('');
      const uploaded = await api.uploadFile(file);
      const targetId = activeAssignment.id || activeAssignment._id;
      const res = await api.submitAssignment(targetId, { fileUrl: uploaded.fileUrl, note });
      setAssignments(prev => prev.map(a => (a.id || a._id) === targetId
        ? { ...a, submissions: [{ ...res }] }
        : a
      ));
      setShowSubmit(false);
    } catch (err) {
      setError(err?.response?.message || err?.message || 'Failed to submit');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-indigo-500" />
      </div>
    );
  }

  const now = new Date();
  const visibleAssignments = assignments.filter(a => {
    const due = a?.dueDate ? new Date(a.dueDate) : null;
    if (!due) return true;
    return showPast ? true : (due >= now);
  });

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold text-gray-900">Assignments</h2>
        <button
          type="button"
          onClick={load}
          className="inline-flex items-center px-3 py-1.5 border border-gray-300 shadow-sm text-sm leading-4 font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50"
        >
          Refresh
        </button>
      </div>

      {error && (
        <div className="rounded-md bg-red-50 p-3 text-sm text-red-700 border border-red-200">
          {error}
        </div>
      )}

      <div className="bg-white shadow overflow-hidden sm:rounded-md">
        <div className="px-4 pt-4 flex items-center justify-end">
          <button
            type="button"
            onClick={() => setShowPast(v => !v)}
            className="text-sm text-indigo-600 hover:text-indigo-700"
          >
            {showPast ? 'Hide past' : 'Show past'}
          </button>
        </div>
        {visibleAssignments.length > 0 ? (
          <ul className="divide-y divide-gray-200">
            {visibleAssignments.map((a) => {
              const submitted = a.submissions && a.submissions.length > 0;
              const overdue = !submitted && new Date(a.dueDate) < new Date();
              return (
                <li key={a.id || a._id} className="hover:bg-gray-50">
                  <div className="px-4 py-4 sm:px-6">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center">
                        <div className="flex-shrink-0 h-10 w-10 rounded-full bg-indigo-100 flex items-center justify-center">
                          <FiFileText className="h-5 w-5 text-indigo-600" />
                        </div>
                        <div className="ml-4">
                          <div className="flex items-center">
                            <h3 className="text-sm font-medium text-indigo-600">{a.title}</h3>
                            <span className="ml-2 text-xs text-gray-500">{a.course?.name}</span>
                          </div>
                          {a.description && (
                            <p className="mt-1 text-sm text-gray-600 line-clamp-2">{a.description}</p>
                          )}
                          <div className="mt-1 flex flex-col sm:flex-row sm:flex-wrap sm:mt-0 sm:space-x-6">
                            <div className="mt-2 flex items-center text-sm text-gray-500">
                              <FiCalendar className="flex-shrink-0 mr-1.5 h-4 w-4 text-gray-400" />
                              Due {formatDate(a.dueDate)}
                            </div>
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center gap-3">
                        {submitted ? (
                          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
                            <FiCheckCircle className="mr-1" /> Submitted
                          </span>
                        ) : overdue ? (
                          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-red-100 text-red-800">
                            Overdue
                          </span>
                        ) : (
                          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-yellow-100 text-yellow-800">
                            <FiClock className="mr-1" /> Pending
                          </span>
                        )}
                        <button
                          type="button"
                          onClick={() => openSubmit(a)}
                          className="inline-flex items-center px-3 py-1.5 border border-gray-300 shadow-sm text-sm leading-4 font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50"
                        >
                          <FiUpload className="mr-2" /> {submitted ? 'Resubmit' : 'Submit'}
                        </button>
                      </div>
                    </div>
                  </div>
                </li>
              );
            })}
          </ul>
        ) : (
          <div className="text-center py-12">
            <FiFileText className="mx-auto h-12 w-12 text-gray-400" />
            <h3 className="mt-2 text-sm font-medium text-gray-900">No assignments available</h3>
            <p className="mt-1 text-sm text-gray-500">Assignments from your department/semester will appear here.</p>
            <div className="mt-4">
              <button
                type="button"
                onClick={load}
                className="inline-flex items-center px-4 py-2 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-indigo-600 hover:bg-indigo-700"
              >
                Refresh
              </button>
            </div>
          </div>
        )}
      </div>

      {showSubmit && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
          <div className="bg-white rounded-lg shadow-lg w-full max-w-md p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold">Submit Assignment</h3>
              <button onClick={() => setShowSubmit(false)} className="text-gray-500 hover:text-gray-700">✕</button>
            </div>
            {error && <div className="mb-3 text-sm text-red-600">{error}</div>}
            <form onSubmit={onSubmit} className="grid gap-3">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">File</label>
                <input type="file" onChange={(e) => setFile(e.target.files?.[0] || null)} required />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Note (optional)</label>
                <textarea className="w-full px-3 py-2 border rounded-md" rows={3} value={note} onChange={(e) => setNote(e.target.value)} />
              </div>
              <div className="mt-2 flex justify-end gap-2">
                <button type="button" onClick={() => setShowSubmit(false)} className="px-4 py-2 rounded-md border">Cancel</button>
                <button type="submit" disabled={submitting} className="px-4 py-2 rounded-md bg-indigo-600 text-white disabled:opacity-60">
                  {submitting ? 'Submitting...' : 'Submit'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
