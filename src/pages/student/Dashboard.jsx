import { Outlet } from 'react-router-dom';
import { useState } from 'react';
import { FiHome, FiBook, FiFileText, FiDownload, FiPlay, FiStar, FiUser, FiLogOut, FiMenu, FiX } from 'react-icons/fi';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../lib/hooks';

export default function StudentDashboard() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { logout, user } = useAuth();
  const navigate = useNavigate();

  const navItems = [
    { to: '/dashboard', icon: <FiHome className="w-5 h-5" />, label: 'Dashboard' },
    { to: '/courses', icon: <FiBook className="w-5 h-5" />, label: 'My Courses' },
    { to: '/assignments', icon: <FiFileText className="w-5 h-5" />, label: 'Assignments' },
    { to: '/notes', icon: <FiBook className="w-5 h-5" />, label: 'Notes' },
    { to: '/syllabus', icon: <FiFileText className="w-5 h-5" />, label: 'Syllabus' },
    { to: '/questions', icon: <FiDownload className="w-5 h-5" />, label: 'Question Papers' },
    { to: '/tutorials', icon: <FiPlay className="w-5 h-5" />, label: 'Tutorials' },
    { to: '/reviews', icon: <FiStar className="w-5 h-5" />, label: 'Reviews' },
    { to: '/profile', icon: <FiUser className="w-5 h-5" />, label: 'Profile' },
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
            <Link to="/student" className="flex items-center space-x-2">
              <img src="/logo.png" alt="Logo" className="h-10 w-10 rounded-full bg-white p-0.5" />
              <span className="text-xl font-bold">EduPortal</span>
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
            {user?.email && (
              <div className="mb-3 px-3 py-2 bg-indigo-900/40 rounded-md">
                <div className="flex items-center space-x-2">
                  <div className="h-7 w-7 rounded-full bg-indigo-600 flex items-center justify-center text-white text-xs font-semibold">
                    {String(user.email).charAt(0).toUpperCase()}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="text-[11px] text-indigo-100/70 leading-none">Signed in as</div>
                    <div className="text-xs text-white truncate" title={user.email}>{user.email}</div>
                  </div>
                </div>
              </div>
            )}
            <button
              onClick={handleLogout}
              className="flex items-center w-full px-4 py-2 text-sm font-medium text-white rounded-md hover:bg-indigo-600"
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
              <h1 className="text-xl font-semibold text-gray-900">Student Dashboard</h1>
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
