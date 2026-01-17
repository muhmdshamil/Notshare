import { Outlet } from 'react-router-dom';
import { useState } from 'react';
import { 
  FiHome, 
  FiBook, 
  FiUsers, 
  FiFileText, 
  FiLogOut, 
  FiMenu, 
  FiX, 
  FiFile, 
  FiVideo,
  FiBookOpen,
  FiStar
} from 'react-icons/fi';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../lib/hooks';

export default function TeacherDashboard() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { logout, user } = useAuth();
  const navigate = useNavigate();

  const navItems = [
    { to: '/teacher/dashboard', icon: <FiHome className="w-5 h-5" />, label: 'Dashboard' },
    { to: '/teacher/notes', icon: <FiFileText className="w-5 h-5" />, label: 'My Notes' },
    { to: '/teacher/courses', icon: <FiBook className="w-5 h-5" />, label: 'My Courses' },
    { to: '/teacher/students', icon: <FiUsers className="w-5 h-5" />, label: 'Students' },
    { to: '/teacher/assignments', icon: <FiFileText className="w-5 h-5" />, label: 'Assignments' },
    { to: '/teacher/syllabus', icon: <FiBookOpen className="w-5 h-5" />, label: 'Syllabus' },
    { to: '/teacher/question-papers', icon: <FiFile className="w-5 h-5" />, label: 'Question Papers' },
    { to: '/teacher/practice-videos', icon: <FiVideo className="w-5 h-5" />, label: 'Practice Videos' },
    { to: '/teacher/reviews', icon: <FiStar className="w-5 h-5" />, label: 'Reviews' },
  ];

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <div className="flex h-screen bg-gray-50">
      {/* Mobile sidebar backdrop */}
      <div
        className={`fixed inset-0 bg-gray-900 bg-opacity-50 z-20 lg:hidden ${sidebarOpen ? 'block' : 'hidden'}`}
        onClick={() => setSidebarOpen(false)}
      />

      {/* Sidebar */}
      <div
        className={`fixed inset-y-0 left-0 z-30 w-64 bg-indigo-700 text-white transform ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        } transition-transform duration-300 ease-in-out lg:translate-x-0 lg:static lg:inset-0`}
      >
        <div className="flex flex-col h-full">
          {/* Logo */}
          <div className="flex items-center justify-between h-16 px-4 bg-indigo-800">
            <Link to="/teacher" className="flex items-center space-x-2">
              <img src="/logo.png" alt="Logo" className="h-10 w-10 rounded-full bg-white p-0.5" />
              <span className="text-xl font-bold">Teacher Portal</span>
            </Link>
            <button
              className="lg:hidden p-2 rounded-md text-white hover:bg-indigo-600"
              onClick={() => setSidebarOpen(false)}
            >
              <FiX className="w-6 h-6" />
            </button>
          </div>

          {/* Navigation */}
          <nav className="flex-1 px-2 py-4 space-y-1 overflow-y-auto">
            {navItems.map((item) => (
              <Link
                key={item.to}
                to={item.to}
                className="flex items-center px-4 py-3 text-sm font-medium rounded-md text-indigo-100 hover:bg-indigo-600 hover:bg-opacity-50 group"
                onClick={() => setSidebarOpen(false)}
              >
                <span className="mr-3">{item.icon}</span>
                {item.label}
              </Link>
            ))}
          </nav>

          {/* User profile and logout */}
          <div className="p-4 border-t border-indigo-600">
            <div className="flex items-center px-4 py-2 text-sm text-white">
              <div className="flex items-center">
                <div className="h-8 w-8 rounded-full bg-white text-indigo-700 flex items-center justify-center font-medium mr-3">
                  {user?.name?.charAt(0) || 'T'}
                </div>
                <div>
                  <p className="font-medium">{user?.name || 'Teacher'}</p>
                  <p className="text-xs text-indigo-200">{user?.email || 'teacher@example.com'}</p>
                </div>
              </div>
            </div>
            <button
              onClick={handleLogout}
              className="flex items-center w-full px-4 py-2 mt-2 text-sm font-medium text-white rounded-md hover:bg-indigo-600"
            >
              <FiLogOut className="w-5 h-5 mr-3" />
              Sign out
            </button>
          </div>
        </div>
      </div>

      {/* Main content */}
      <div className="flex flex-col flex-1 overflow-hidden">
        {/* Top navigation */}
        <header className="bg-white shadow-sm z-10">
          <div className="flex items-center justify-between h-16 px-4 sm:px-6 lg:px-8">
            <button
              className="p-2 text-gray-500 rounded-md lg:hidden hover:bg-gray-100"
              onClick={() => setSidebarOpen(true)}
            >
              <FiMenu className="w-6 h-6" />
            </button>
            <div className="flex items-center space-x-4">
              <h1 className="text-xl font-semibold text-gray-900">Teacher Dashboard</h1>
            </div>
          </div>
        </header>

        {/* Page content */}
        <main className="flex-1 overflow-y-auto bg-gray-50">
          <div className="p-4 sm:p-6 lg:p-8">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
}
