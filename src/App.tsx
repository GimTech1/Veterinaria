import { lazy, Suspense } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { AppLayout } from '@/layouts/AppLayout';
import { ProtectedRoute } from '@/features/auth/ProtectedRoute';

// Auth: parte pequena, carrega imediato (não vale lazy)
import { LoginPage } from '@/features/auth/LoginPage';
import { SignupPage } from '@/features/auth/SignupPage';

// Páginas internas: lazy
const DashboardPage      = lazy(() => import('@/features/dashboard/DashboardPage').then((m) => ({ default: m.DashboardPage })));
const TutorsPage         = lazy(() => import('@/features/tutors/TutorsPage').then((m) => ({ default: m.TutorsPage })));
const TutorDetailPage    = lazy(() => import('@/features/tutors/TutorDetailPage').then((m) => ({ default: m.TutorDetailPage })));
const PetsPage           = lazy(() => import('@/features/pets/PetsPage').then((m) => ({ default: m.PetsPage })));
const PetDetailPage      = lazy(() => import('@/features/pets/PetDetailPage').then((m) => ({ default: m.PetDetailPage })));
const AppointmentsPage   = lazy(() => import('@/features/appointments/AppointmentsPage').then((m) => ({ default: m.AppointmentsPage })));
const MedicalRecordsPage = lazy(() => import('@/features/medical-records/MedicalRecordsPage').then((m) => ({ default: m.MedicalRecordsPage })));
const VaccinesPage       = lazy(() => import('@/features/vaccines/VaccinesPage').then((m) => ({ default: m.VaccinesPage })));
const ServicesPage       = lazy(() => import('@/features/service-catalog/ServicesPage').then((m) => ({ default: m.ServicesPage })));
const InventoryPage      = lazy(() => import('@/features/inventory/InventoryPage').then((m) => ({ default: m.InventoryPage })));
const FinancePage        = lazy(() => import('@/features/finance/FinancePage').then((m) => ({ default: m.FinancePage })));
const POSPage            = lazy(() => import('@/features/finance/POSPage').then((m) => ({ default: m.POSPage })));
const SettingsPage       = lazy(() => import('@/features/settings/SettingsPage').then((m) => ({ default: m.SettingsPage })));
const PrintMedicalRecordPage = lazy(() => import('@/features/medical-records/PrintMedicalRecordPage').then((m) => ({ default: m.PrintMedicalRecordPage })));
const PrintInvoicePage   = lazy(() => import('@/features/finance/PrintInvoicePage').then((m) => ({ default: m.PrintInvoicePage })));

function PageFallback() {
  return (
    <div className="min-h-[60vh] flex items-center justify-center">
      <div className="h-8 w-8 rounded-full border-2 border-brand-500 border-t-transparent animate-spin" />
    </div>
  );
}

export function App() {
  return (
    <Suspense fallback={<PageFallback />}>
      <Routes>
        <Route path="/entrar" element={<LoginPage />} />
        <Route path="/cadastrar" element={<SignupPage />} />

        {/* Páginas de impressão — sem AppLayout (folha A4 limpa) */}
        <Route
          path="/imprimir/prontuario/:id"
          element={
            <ProtectedRoute>
              <PrintMedicalRecordPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/imprimir/fatura/:id"
          element={
            <ProtectedRoute>
              <PrintInvoicePage />
            </ProtectedRoute>
          }
        />

        <Route
          element={
            <ProtectedRoute>
              <AppLayout />
            </ProtectedRoute>
          }
        >
          <Route path="/" element={<DashboardPage />} />
          <Route path="/agendamentos" element={<AppointmentsPage />} />
          <Route path="/tutores" element={<TutorsPage />} />
          <Route path="/tutores/:id" element={<TutorDetailPage />} />
          <Route path="/pets" element={<PetsPage />} />
          <Route path="/pets/:id" element={<PetDetailPage />} />
          <Route path="/prontuarios" element={<MedicalRecordsPage />} />
          <Route path="/vacinas" element={<VaccinesPage />} />
          <Route path="/servicos" element={<ServicesPage />} />
          <Route path="/estoque" element={<InventoryPage />} />
          <Route path="/financeiro" element={<FinancePage />} />
          <Route path="/financeiro/nova-venda" element={<POSPage />} />
          <Route path="/configuracoes" element={<SettingsPage />} />
        </Route>

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Suspense>
  );
}
