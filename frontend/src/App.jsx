import { Route, Routes } from 'react-router-dom';
import PublicLayout from './components/layout/PublicLayout.jsx';
import AdminLayout from './components/admin/AdminLayout.jsx';
import ProtectedRoute from './components/admin/ProtectedRoute.jsx';
import HomePage from './pages/HomePage.jsx';
import SubmitStoryPage from './pages/SubmitStoryPage.jsx';
import StoryPage from './pages/StoryPage.jsx';
import AdminLoginPage from './pages/AdminLoginPage.jsx';
import AdminDashboardPage from './pages/AdminDashboardPage.jsx';
import SubmissionDetailPage from './pages/SubmissionDetailPage.jsx';
import NotFoundPage from './pages/NotFoundPage.jsx';

// All application routes in one place.
export default function App() {
  return (
    <Routes>
      <Route element={<PublicLayout />}>
        <Route path="/" element={<HomePage />} />
        <Route path="/submit" element={<SubmitStoryPage />} />
        <Route path="/stories/:slug" element={<StoryPage />} />
        <Route path="*" element={<NotFoundPage />} />
      </Route>

      <Route path="/admin/login" element={<AdminLoginPage />} />

      <Route element={<ProtectedRoute />}>
        <Route element={<AdminLayout />}>
          <Route path="/admin" element={<AdminDashboardPage />} />
          <Route path="/admin/submissions/:id" element={<SubmissionDetailPage />} />
        </Route>
      </Route>
    </Routes>
  );
}
