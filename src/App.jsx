import { useEffect } from 'react';
import { Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import './App.css';
import StudentDashboard from './pages/student/Dashboard';
import Login from './pages/Login';
import ProtectedRoute from './components/ProtectedRoute';
import { useAuth } from './lib/hooks';

// Student Pages
import StudentHome from './pages/student/Home';
import Notes from './pages/student/Notes';
import StudentSyllabus from './pages/student/Syllabus';
import Questions from './pages/student/Questions';
import Tutorials from './pages/student/Tutorials';
import StudentCourses from './pages/student/Courses';
import StudentReviews from './pages/student/Reviews';
import Profile from './pages/student/Profile';
import StudentAssignments from './pages/student/Assignments';

// Teacher Pages
import TeacherDashboard from './pages/teacher/Dashboard';
import TeacherHome from './pages/teacher/Home';
import TeacherNotes from './pages/teacher/Notes';
import Courses from './pages/teacher/Courses';
import CourseDetails from './pages/teacher/CourseDetails';
import Students from './pages/teacher/Students';
import Assignments from './pages/teacher/Assignments';
import UploadMaterial from './pages/teacher/UploadMaterial';
import TeacherProfile from './pages/teacher/Profile';
import TeacherSyllabus from './pages/teacher/Syllabus';
import QuestionPapers from './pages/teacher/QuestionPapers';
import PracticeVideos from './pages/teacher/PracticeVideos';
import TeacherReviews from './pages/teacher/Reviews';
// Admin Pages
import AdminDashboard from './pages/admin/Dashboard';

function App() {
  const { user, isAuthenticated } = useAuth();
  const role = user?.role;
  
  // Redirect to login if not authenticated and not already on login page
  useEffect(() => {
    if (!isAuthenticated && !window.location.pathname.includes('/login')) {
      window.location.href = '/login';
    }
  }, [isAuthenticated]);

  return (
    <div className="min-h-screen bg-gray-50">
      <Toaster position="top-right" />
      <Routes>
        {/* Public Routes */}
        <Route path="/login" element={
          user ? (
            <Navigate
              to={role === 'teacher' ? '/teacher/dashboard' : role === 'admin' ? '/admin/dashboard' : '/dashboard'}
              replace
            />
          ) : (
            <Login />
          )
        } />
        
        {/* Student Routes */}
        <Route element={
          <ProtectedRoute>
            <StudentDashboard />
          </ProtectedRoute>
        }>
          <Route path="/dashboard" element={<StudentHome />} />
          <Route path="/notes" element={<Notes />} />
          <Route path="/syllabus" element={<StudentSyllabus />} />
          <Route path="/questions" element={<Questions />} />
          <Route path="/practice" element={<Tutorials />} />
          <Route path="/tutorials" element={<Tutorials />} />
          <Route path="/assignments" element={<StudentAssignments />} />
          <Route path="/courses" element={<StudentCourses />} />
          <Route path="/reviews" element={<StudentReviews />} />
          <Route path="/profile" element={<Profile />} />
          
          {/* Redirect root to dashboard */}
          <Route path="/" element={<Navigate to="/dashboard" replace />} />
        </Route>

        {/* Admin Routes */}
        <Route path="/admin/dashboard" element={
          <ProtectedRoute allowedRoles={['admin']}>
            <AdminDashboard />
          </ProtectedRoute>
        } />

        {/* Teacher Routes */}
        <Route path="/teacher" element={
          <ProtectedRoute allowedRoles={['teacher']}>
            <TeacherDashboard />
          </ProtectedRoute>
        }>
          <Route index element={<Navigate to="dashboard" replace />} />
          <Route path="dashboard" element={<TeacherHome />} />
          <Route path="notes" element={<TeacherNotes />} />
          <Route path="courses" element={<Courses />} />
          <Route path="courses/:id" element={<CourseDetails />} />
          <Route path="students" element={<Students />} />
          <Route path="assignments" element={<Assignments />} />
          <Route path="syllabus" element={<TeacherSyllabus />} />
          <Route path="question-papers" element={<QuestionPapers />} />
          <Route path="practice-videos" element={<PracticeVideos />} />
          <Route path="reviews" element={<TeacherReviews />} />
          <Route path="upload" element={<UploadMaterial />} />
          <Route path="profile" element={<TeacherProfile />} />
        </Route>

        {/* Catch all route */}
        <Route path="*" element={<Navigate to="/dashboard" replace />} />
      </Routes>
    </div>
  );
}

export default App;
