import { useEffect, useState } from 'react';
import { api } from '../../lib/api';
import { useAuth } from '../../lib/hooks';
import { FiUsers, FiUser, FiLayers, FiCalendar, FiBookOpen, FiFileText, FiCheckCircle, FiTrendingUp, FiRefreshCw, FiLogOut } from 'react-icons/fi';

export default function AdminDashboard() {
  const { logout } = useAuth();
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [modalData, setModalData] = useState({ title: '', items: [], loading: false });
  const [createForm, setCreateForm] = useState({ name: '', email: '', password: '', role: 'teacher' });
  const [creating, setCreating] = useState(false);
  const [createError, setCreateError] = useState('');

  useEffect(() => {
    const load = async () => {
      try {
        setLoading(true);
        const data = await api.getAdminStats();
        setStats(data);
      } catch (e) {
        setError(e?.response?.message || e?.message || 'Failed to load stats');
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  const handleCardClick = async (type) => {
    setShowModal(true);
    setModalData({ title: type, items: [], loading: true });
    try {
      let items = [];
      switch(type) {
        case 'Students':
          items = await api.getAdminUsers('student');
          break;
        case 'Teachers':
          items = await api.getAdminUsers('teacher');
          break;
        case 'Departments':
          items = await api.getDepartments();
          break;
        case 'Semesters':
          items = await api.getAdminSemesters();
          break;
        case 'Courses':
          items = await api.getCourses ? await api.getCourses() : [];
          break;
        case 'Assignments':
          items = await api.getAdminAssignments();
          break;
        case 'Submissions':
          items = await api.getAdminSubmissions();
          break;
        default:
          items = [];
      }
      setModalData({ title: type, items: Array.isArray(items) ? items : [], loading: false });
    } catch (e) {
      setModalData({ title: type, items: [], loading: false });
    }
  };
  const handleCreateUser = async (e) => {
    e.preventDefault();
    setCreating(true);
    setCreateError('');
    try {
      await api.adminCreateUser(createForm);
      setShowCreateModal(false);
      setCreateForm({ name: '', email: '', password: '', role: 'teacher' });
      // Refresh stats
      const d = await api.getAdminStats();
      setStats(d);
    } catch (e) {
      setCreateError(e?.response?.message || e?.message || 'Failed to create user');
    } finally {
      setCreating(false);
    }
  };


  if (loading) {
    return (
      <div className="flex flex-col justify-center items-center h-screen">
        <div className="animate-spin rounded-full h-16 w-16 border-4 border-indigo-200 border-t-indigo-600"></div>
        <p className="mt-4 text-sm text-gray-500 font-medium">Loading dashboard...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="rounded-xl bg-gradient-to-r from-red-50 to-red-100 p-4 text-sm text-red-800 border border-red-200 shadow-sm">
        <div className="flex items-center gap-2">
          <svg className="h-5 w-5" fill="currentColor" viewBox="0 0 20 20">
            <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
          </svg>
          {error}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8 p-6 bg-gradient-to-br from-gray-50 to-gray-100 min-h-screen">
      <div className="flex items-center justify-between bg-white rounded-2xl shadow-lg p-6 border border-gray-200">
        <div className="flex items-center gap-4">
          <div className="h-14 w-14 rounded-xl bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center shadow-lg">
            <FiTrendingUp className="h-7 w-7 text-white" />
          </div>
          <div>
            <h2 className="text-3xl font-bold text-gray-900">Admin Dashboard</h2>
            <p className="mt-1 text-sm text-gray-600">Real-time platform analytics and insights</p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <div className="hidden sm:flex items-center gap-2 bg-gradient-to-r from-green-50 to-emerald-50 px-4 py-2 rounded-xl border border-green-200">
            <div className="h-2 w-2 rounded-full bg-green-500 animate-pulse"></div>
            <span className="text-sm font-medium text-green-700">Live</span>
          </div>
          <button 
            onClick={() => window.location.reload()} 
            className="p-2 rounded-xl bg-gray-100 hover:bg-gray-200 transition-colors"
            title="Refresh"
          >
            <FiRefreshCw className="h-5 w-5 text-gray-600" />
          </button>
          <button 
            onClick={() => setShowCreateModal(true)} 
            className="flex items-center gap-2 px-4 py-2 rounded-xl bg-gradient-to-r from-indigo-500 to-purple-600 text-white hover:from-indigo-600 hover:to-purple-700 transition-all shadow-md hover:shadow-lg"
          >
            <FiUser className="h-5 w-5" />
            <span className="hidden sm:inline font-medium">Add User</span>
          </button>
          <button 
            onClick={logout} 
            className="flex items-center gap-2 px-4 py-2 rounded-xl bg-gradient-to-r from-red-500 to-rose-600 text-white hover:from-red-600 hover:to-rose-700 transition-all shadow-md hover:shadow-lg"
            title="Logout"
          >
            <FiLogOut className="h-5 w-5" />
            <span className="hidden sm:inline font-medium">Logout</span>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        <StatCard title="Students" value={stats?.users?.students ?? 0} icon={<FiUsers />} gradient="from-indigo-500 to-indigo-600" onClick={() => handleCardClick('Students')} />
        <StatCard title="Teachers" value={stats?.users?.teachers ?? 0} icon={<FiUser />} gradient="from-pink-500 to-rose-600" onClick={() => handleCardClick('Teachers')} />
        <StatCard title="Departments" value={stats?.departments ?? 0} icon={<FiLayers />} gradient="from-emerald-500 to-teal-600" onClick={() => handleCardClick('Departments')} />
        <StatCard title="Semesters" value={stats?.semesters ?? 0} icon={<FiCalendar />} gradient="from-amber-500 to-orange-600" onClick={() => handleCardClick('Semesters')} />
        <StatCard title="Courses" value={stats?.courses ?? 0} icon={<FiBookOpen />} gradient="from-cyan-500 to-blue-600" onClick={() => handleCardClick('Courses')} />
        <StatCard title="Assignments" value={stats?.assignments ?? 0} icon={<FiFileText />} gradient="from-violet-500 to-purple-600" onClick={() => handleCardClick('Assignments')} />
        <StatCard title="Submissions" value={stats?.submissions ?? 0} icon={<FiCheckCircle />} gradient="from-rose-500 to-pink-600" onClick={() => handleCardClick('Submissions')} />
      </div>

      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4" onClick={() => setShowModal(false)}>
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-3xl max-h-[80vh] overflow-hidden" onClick={(e) => e.stopPropagation()}>
            <div className="bg-gradient-to-r from-indigo-500 to-purple-600 p-6 text-white">
              <div className="flex items-center justify-between">
                <h3 className="text-2xl font-bold">{modalData.title}</h3>
                <button onClick={() => setShowModal(false)} className="text-white hover:bg-white/20 rounded-lg p-2 transition">
                  <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>
            </div>
            <div className="p-6 overflow-y-auto max-h-[calc(80vh-120px)]">
              {modalData.loading ? (
                <div className="flex justify-center items-center py-12">
                  <div className="animate-spin rounded-full h-12 w-12 border-4 border-indigo-200 border-t-indigo-600"></div>
                </div>
              ) : modalData.items.length > 0 ? (
                <div className="space-y-3">
                  {modalData.items.map((item, idx) => (
                    <div key={idx} className="bg-gray-50 rounded-xl p-4 border border-gray-200 hover:border-indigo-300 transition">
                      <div className="font-medium text-gray-900">{item.name || item.title || item.student?.name || item.assignment?.title || `Item ${idx + 1}`}</div>
                      {item.email && <div className="text-sm text-gray-600 mt-1">{item.email}</div>}
                      {item.student?.email && <div className="text-sm text-gray-600 mt-1">{item.student.email}</div>}
                      {item.code && <div className="text-sm text-gray-500 mt-1">Code: {item.code}</div>}
                      {item.submittedAt && <div className="text-xs text-gray-500 mt-1">Submitted: {new Date(item.submittedAt).toLocaleString()}</div>}
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-12 text-gray-500">
                  <p>No {modalData.title.toLowerCase()} found</p>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {showCreateModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4" onClick={() => setShowCreateModal(false)}>
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md overflow-hidden" onClick={(e) => e.stopPropagation()}>
            <div className="bg-gradient-to-r from-indigo-500 to-purple-600 p-6 text-white text-center">
              <h3 className="text-2xl font-bold italic tracking-tight">Create New User</h3>
              <p className="text-indigo-100 text-sm mt-1">Add a new teacher or student account</p>
            </div>
            <form onSubmit={handleCreateUser} className="p-6 space-y-4">
              {createError && (
                <div className="p-3 bg-red-50 text-red-600 text-sm rounded-xl border border-red-100">
                  {createError}
                </div>
              )}
              <div>
                <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1">Full Name</label>
                <input 
                  type="text" 
                  required
                  className="w-full px-4 py-2.5 rounded-xl border border-gray-200 focus:ring-2 focus:ring-indigo-500 outline-none transition-all placeholder-gray-400"
                  placeholder="e.g. John Doe"
                  value={createForm.name}
                  onChange={e => setCreateForm({...createForm, name: e.target.value})}
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1">Email Address</label>
                <input 
                  type="email" 
                  required
                  className="w-full px-4 py-2.5 rounded-xl border border-gray-200 focus:ring-2 focus:ring-indigo-500 outline-none transition-all placeholder-gray-400"
                  placeholder="teacher@example.com"
                  value={createForm.email}
                  onChange={e => setCreateForm({...createForm, email: e.target.value})}
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1">Password</label>
                <input 
                  type="password" 
                  required
                  className="w-full px-4 py-2.5 rounded-xl border border-gray-200 focus:ring-2 focus:ring-indigo-500 outline-none transition-all placeholder-gray-400"
                  placeholder="Min 6 characters"
                  value={createForm.password}
                  onChange={e => setCreateForm({...createForm, password: e.target.value})}
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1">Account Type</label>
                <select 
                  className="w-full px-4 py-2.5 rounded-xl border border-gray-200 focus:ring-2 focus:ring-indigo-500 outline-none transition-all appearance-none bg-white font-medium text-gray-700"
                  value={createForm.role}
                  onChange={e => setCreateForm({...createForm, role: e.target.value})}
                >
                  <option value="teacher">Teacher</option>
                  <option value="student">Student</option>
                  <option value="admin">Admin</option>
                </select>
              </div>
              <div className="flex gap-3 pt-4">
                <button 
                  type="button"
                  onClick={() => setShowCreateModal(false)}
                  className="flex-1 px-4 py-2.5 rounded-xl border border-gray-200 text-gray-600 font-semibold hover:bg-gray-50 transition-all"
                >
                  Cancel
                </button>
                <button 
                  type="submit"
                  disabled={creating}
                  className="flex-1 px-4 py-2.5 rounded-xl bg-gradient-to-r from-indigo-500 to-purple-600 text-white font-semibold hover:from-indigo-600 hover:to-purple-700 transition-all shadow-md disabled:opacity-50"
                >
                  {creating ? 'Creating...' : 'Create User'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

function StatCard({ title, value, icon, gradient = 'from-gray-500 to-gray-600', onClick }) {
  return (
    <div onClick={onClick} className="group relative bg-white rounded-2xl p-6 shadow-lg hover:shadow-2xl transition-all duration-300 border border-gray-200 hover:border-gray-300 overflow-hidden cursor-pointer">
      <div className="absolute inset-0 bg-gradient-to-br from-transparent to-gray-50 opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
      <div className="relative">
        <div className="flex items-center justify-between mb-4">
          <div className={`h-14 w-14 flex items-center justify-center rounded-xl bg-gradient-to-br ${gradient} shadow-lg transform group-hover:scale-110 transition-transform duration-300`}>
            <span className="text-2xl text-white">{icon}</span>
          </div>
          <div className="text-right">
            <div className="text-sm font-medium text-gray-500 uppercase tracking-wide">{title}</div>
            <div className="mt-1 text-3xl font-bold text-gray-900">{value}</div>
          </div>
        </div>
        <div className="h-1 w-full bg-gray-100 rounded-full overflow-hidden">
          <div className={`h-full bg-gradient-to-r ${gradient} rounded-full transform origin-left group-hover:scale-x-100 scale-x-75 transition-transform duration-500`}></div>
        </div>
      </div>
    </div>
  );
}
