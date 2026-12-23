import { Route, Routes } from 'react-router-dom';
import Layout from '@/components/Layout';
import ProtectedRoute from '@/components/ProtectedRoute';
import HomePage from '@/pages/HomePage';
import LoginPage from '@/pages/LoginPage';
import BukuListPage from '@/pages/BukuListPage';
import BukuDetailPage from '@/pages/BukuDetailPage';
import BukuFormPage from '@/pages/BukuFormPage';
import KategoriListPage from '@/pages/KategoriListPage';
import KategoriDetailPage from '@/pages/KategoriDetailPage';
import KategoriFormPage from '@/pages/KategoriFormPage';
import RegisterPage from '@/pages/RegisterPage';
import FormDataPage from '@/pages/FormDataPage';
import PeminjamanAdminPage from '@/pages/PeminjamanAdminPage';
import NotFoundPage from '@/pages/NotFoundPage';

export default function AppRoutes() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route path="/" element={<HomePage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />

        {/* Halaman yang wajib login */}
        <Route
          path="/buku"
          element={
            <ProtectedRoute>
              <BukuListPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/buku/tambah"
          element={
            <ProtectedRoute requireAdmin>
              <BukuFormPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/buku/:id"
          element={
            <ProtectedRoute>
              <BukuDetailPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/buku/:id/edit"
          element={
            <ProtectedRoute requireAdmin>
              <BukuFormPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/kategori"
          element={
            <ProtectedRoute>
              <KategoriListPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/kategori/tambah"
          element={
            <ProtectedRoute requireAdmin>
              <KategoriFormPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/kategori/:id"
          element={
            <ProtectedRoute>
              <KategoriDetailPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/kategori/:id/edit"
          element={
            <ProtectedRoute requireAdmin>
              <KategoriFormPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/form-data"
          element={
            <ProtectedRoute>
              <FormDataPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/peminjaman-admin"
          element={
            <ProtectedRoute requireAdmin>
              <PeminjamanAdminPage />
            </ProtectedRoute>
          }
        />

        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  );
}
