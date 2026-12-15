import { useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { ThemeProvider } from './context/ThemeContext';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import ProtectedRoute from './components/ProtectedRoute';
import Home from './pages/Home';
import Login from './pages/Login';
import Register from './pages/Register';
import Profile from './pages/Profile';
import Courses from './pages/Courses';
import CourseDetail from './pages/CourseDetail';
import LessonViewer from './pages/LessonViewer';
import MaterialViewer from './pages/MaterialViewer';
import Exercise from './pages/Exercise';
import Quiz from './pages/Quiz';
import Verify from './pages/Verify';
import About from './pages/About';
import StudentDashboard from './pages/dashboards/StudentDashboard';
import InstructorDashboard from './pages/dashboards/InstructorDashboard';
import AdminDashboard from './pages/dashboards/AdminDashboard';
import InstructorCourseManage from './pages/InstructorCourseManage';

function ScrollToTop() {
  const { pathname } = useLocation();

  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
  }, [pathname]);

  return null;
}

function AppLayout() {
  const { pathname } = useLocation();
  const isMaterialReader = pathname.startsWith('/materials/');
  const isAuthPage = pathname === '/login' || pathname === '/register';

  return (
    <div
      className={`${
        isMaterialReader ? 'h-dvh overflow-hidden' : 'min-h-screen'
      } flex flex-col overflow-x-clip bg-transparent text-slate-900 dark:text-slate-100 transition-colors duration-200 print:bg-white print:text-slate-900`}
    >
      <Navbar />
      <main className={`flex-1 ${isMaterialReader ? 'min-h-0 flex flex-col' : ''}`}>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />

          {/* About Pages */}
          <Route path="/about" element={<About section="story" />} />
          <Route path="/about/team" element={<About section="team" />} />
          <Route path="/about/methodology" element={<About section="methodology" />} />

          {/* Public Course Catalog, Course Detail & Certificate Verification */}
          <Route path="/courses" element={<Courses />} />
          <Route path="/courses/:id" element={<CourseDetail />} />
          <Route path="/verify" element={<Verify />} />
          <Route path="/verify/:code" element={<Verify />} />

          {/* Protected Lesson Viewer, Study Material Viewer, Exercise & Quiz */}
          <Route
            path="/courses/:courseId/lessons/:lessonId"
            element={
              <ProtectedRoute>
                <LessonViewer />
              </ProtectedRoute>
            }
          />
          <Route
            path="/materials/:materialId"
            element={
              <ProtectedRoute>
                <MaterialViewer />
              </ProtectedRoute>
            }
          />
          <Route
            path="/exercises/:id"
            element={
              <ProtectedRoute>
                <Exercise />
              </ProtectedRoute>
            }
          />
          <Route
            path="/quizzes/:id"
            element={
              <ProtectedRoute>
                <Quiz />
              </ProtectedRoute>
            }
          />

          {/* Profile Page — ለሁሉም የገቡ ተጠቃሚዎች */}
          <Route
            path="/profile"
            element={
              <ProtectedRoute>
                <Profile />
              </ProtectedRoute>
            }
          />

          {/* Role-Based Dashboards */}
          <Route
            path="/dashboard/student"
            element={
              <ProtectedRoute allowedRoles={['student']}>
                <StudentDashboard />
              </ProtectedRoute>
            }
          />
          <Route
            path="/dashboard/instructor"
            element={
              <ProtectedRoute allowedRoles={['instructor']}>
                <InstructorDashboard />
              </ProtectedRoute>
            }
          />
          <Route
            path="/instructor/courses/:courseId/manage"
            element={
              <ProtectedRoute allowedRoles={['instructor', 'admin']}>
                <InstructorCourseManage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/dashboard/admin"
            element={
              <ProtectedRoute allowedRoles={['admin']}>
                <AdminDashboard />
              </ProtectedRoute>
            }
          />

          {/* Fallback Route */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>
      {!isMaterialReader && !isAuthPage && <Footer />}
    </div>
  );
}

export default function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <BrowserRouter>
          <ScrollToTop />
          <AppLayout />
        </BrowserRouter>
      </AuthProvider>
    </ThemeProvider>
  );
}