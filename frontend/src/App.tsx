import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './contexts/AuthContext';
import { I18nProvider } from './components/I18nProvider';
import LandingPage from './pages/LandingPage';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import GarageRegisterPage from './pages/GarageRegisterPage';
import DashboardPage from './pages/DashboardPage';
import ScanPage from './pages/ScanPage';
import VehiclePage from './pages/VehiclePage';
import RegisterVehiclePage from './pages/RegisterVehiclePage';
import AddServicePage from './pages/AddServicePage';
import CustomerAddServicePage from './pages/CustomerAddServicePage';
import ServiceHistoryPage from './pages/ServiceHistoryPage';
import AdminDashboard from './pages/AdminDashboard';
import StickerPrintPage from './pages/StickerPrintPage';
import StickersPage from './pages/StickersPage';
import ActivatePage from './pages/ActivatePage';
import ProtectedRoute from './components/ProtectedRoute';
import LanguageSelector from './components/LanguageSelector';

export default function App() {
  return (
    <BrowserRouter>
      <I18nProvider>
        <AuthProvider>
          <LanguageSelector />
          <Routes>
            <Route path="/" element={<LandingPage />} />
            <Route path="/login" element={<LoginPage />} />
            <Route path="/register" element={<RegisterPage />} />

            <Route
              path="/dashboard"
              element={
                <ProtectedRoute>
                  <DashboardPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/garage/register"
              element={
                <ProtectedRoute>
                  <GarageRegisterPage />
                </ProtectedRoute>
              }
            />
            <Route path="/scan" element={<ScanPage />} />
            <Route
              path="/stickers"
              element={
                <ProtectedRoute requiredRole="ADMIN">
                  <StickersPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/activate/:publicId"
              element={
                <ProtectedRoute>
                  <ActivatePage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/vehicle/register"
              element={
                <ProtectedRoute>
                  <RegisterVehiclePage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/vehicle/:vehicleId/service/new"
              element={
                <ProtectedRoute>
                  <AddServicePage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/vehicle/:vehicleId/service/customer"
              element={
                <ProtectedRoute>
                  <CustomerAddServicePage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/vehicle/:vehicleId/sticker"
              element={
                <ProtectedRoute requiredRole="ADMIN">
                  <StickerPrintPage />
                </ProtectedRoute>
              }
            />

            <Route path="/vehicle/:publicId" element={<VehiclePage />} />
            <Route path="/vehicle/:publicId/history" element={<ServiceHistoryPage />} />

            <Route
              path="/admin"
              element={
                <ProtectedRoute requiredRole="ADMIN">
                  <AdminDashboard />
                </ProtectedRoute>
              }
            />

            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </AuthProvider>
      </I18nProvider>
    </BrowserRouter>
  );
}
