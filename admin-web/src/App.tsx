import { lazy, Suspense } from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';
import { ProtectedRoute } from './components/ProtectedRoute';

const AuthPage = lazy(() => import('./pages/AuthPages').then((module) => ({ default: module.AuthPage })));
const LoginPage = lazy(() => import('./pages/AuthPages').then((module) => ({ default: module.LoginPage })));
const AdminDashboard = lazy(() => import('./pages/AdminDashboard').then((module) => ({ default: module.AdminDashboard })));
const BookManagement = lazy(() => import('./pages/BookManagement').then((module) => ({ default: module.BookManagement })));
const ChapterManagement = lazy(() => import('./pages/ChapterManagement').then((module) => ({ default: module.ChapterManagement })));
const UserManagement = lazy(() => import('./pages/UserManagement').then((module) => ({ default: module.UserManagement })));
const SubscriptionManagement = lazy(() => import('./pages/SubscriptionManagement').then((module) => ({ default: module.SubscriptionManagement })));
const ReportManagement = lazy(() => import('./pages/ReportManagement').then((module) => ({ default: module.ReportManagement })));
const AdminCommentsPage = lazy(() => import('./pages/AdminCommentsPage').then((module) => ({ default: module.AdminCommentsPage })));
const BookImportPage = lazy(() => import('./pages/BookImportPage').then((module) => ({ default: module.BookImportPage })));
const ReaderHome = lazy(() => import('./pages/ReaderHome').then((module) => ({ default: module.ReaderHome })));
const ReaderLibraryPage = lazy(() => import('./pages/ReaderLibraryPage').then((module) => ({ default: module.ReaderLibraryPage })));
const MyLibraryPage = lazy(() => import('./pages/MyLibraryPage').then((module) => ({ default: module.MyLibraryPage })));
const FavoritesPage = lazy(() => import('./pages/FavoritesPage').then((module) => ({ default: module.FavoritesPage })));
const SettingsPage = lazy(() => import('./pages/SettingsPage').then((module) => ({ default: module.SettingsPage })));
const ReadingHistoryPage = lazy(() => import('./pages/ReadingHistoryPage').then((module) => ({ default: module.ReadingHistoryPage })));
const ReaderBookPage = lazy(() => import('./pages/ReaderBookPage').then((module) => ({ default: module.ReaderBookPage })));
const ReaderSupportPage = lazy(() => import('./pages/ReaderSupportPage').then((module) => ({ default: module.ReaderSupportPage })));
const ChapterReaderPage = lazy(() => import('./pages/ChapterReaderPage').then((module) => ({ default: module.ChapterReaderPage })));
const BookReaderPage = lazy(() => import('./pages/BookReaderPage').then((module) => ({ default: module.BookReaderPage })));
const MembershipPage = lazy(() => import('./pages/MembershipPage').then((module) => ({ default: module.MembershipPage })));

export function App() {
  return <Suspense fallback={<div className="app-page-loading" role="status" style={{ minHeight: '50vh', display: 'grid', placeItems: 'center' }}>Đang tải trang…</div>}>
    <Routes>
      <Route element={<AuthPage />}>
        <Route path="/login" />
        <Route path="/register" />
      </Route>
      <Route path="/admin/login" element={<LoginPage admin />} />

      <Route path="/" element={<ReaderHome />} />
      <Route path="/catalog" element={<ReaderLibraryPage />} />
      <Route element={<ProtectedRoute />}>
        <Route path="/my-library" element={<MyLibraryPage />} />
        <Route path="/library" element={<ReaderLibraryPage />} />
        <Route path="/favorites" element={<FavoritesPage />} />
        <Route path="/history" element={<ReadingHistoryPage />} />
        <Route path="/settings" element={<SettingsPage />} />
        <Route path="/account" element={<SettingsPage />} />
        <Route path="/membership" element={<MembershipPage />} />
        <Route path="/books/:bookId" element={<ReaderBookPage />} />
        <Route path="/books/:bookId/read" element={<ChapterReaderPage />} />
        <Route path="/books/:bookId/read/:chapterId" element={<ChapterReaderPage />} />
        <Route path="/books/:bookId/pdf" element={<BookReaderPage />} />
      </Route>

      <Route path="/support" element={<ReaderSupportPage />} />
      <Route element={<ProtectedRoute requireAdmin />}>
        <Route path="/admin/dashboard" element={<AdminDashboard />} />
        <Route path="/admin" element={<Navigate replace to="/admin/dashboard" />} />
        <Route path="/admin/books" element={<BookManagement />} />
        <Route path="/admin/books/import" element={<BookImportPage />} />
        <Route path="/admin/chapters" element={<ChapterManagement />} />
        <Route path="/admin/users" element={<UserManagement />} />
        <Route path="/admin/subscriptions" element={<SubscriptionManagement />} />
        <Route path="/admin/reports" element={<ReportManagement />} />
        <Route path="/admin/comments" element={<AdminCommentsPage />} />
      </Route>

      <Route path="*" element={<Navigate replace to="/" />} />
    </Routes>
  </Suspense>;
}
