import { lazy, Suspense } from "react";
import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import { Loader2 } from "lucide-react";
import { ProtectedRoute } from "@/components/auth/ProtectedRoute";
import { ToastContainer } from "@/components/shared/ToastContainer";
import { PlatformProvider } from "@/context/PlatformContext";
import { LandingPage } from "@/pages/LandingPage";

const AccessDeniedPage = lazy(() =>
  import("@/pages/AccessDeniedPage").then((m) => ({
    default: m.AccessDeniedPage,
  }))
);
const AdminDashboardPage = lazy(() =>
  import("@/pages/AdminDashboardPage").then((m) => ({
    default: m.AdminDashboardPage,
  }))
);
const AdminLoginPage = lazy(() =>
  import("@/pages/AdminLoginPage").then((m) => ({
    default: m.AdminLoginPage,
  }))
);
const AssignmentsPage = lazy(() =>
  import("@/pages/AssignmentsPage").then((m) => ({
    default: m.AssignmentsPage,
  }))
);
const AuthCallbackPage = lazy(() =>
  import("@/pages/AuthCallbackPage").then((m) => ({
    default: m.AuthCallbackPage,
  }))
);
const CommunityMembersPage = lazy(() =>
  import("@/pages/CommunityMembersPage").then((m) => ({
    default: m.CommunityMembersPage,
  }))
);
const ForgotPasswordPage = lazy(() =>
  import("@/pages/ForgotPasswordPage").then((m) => ({
    default: m.ForgotPasswordPage,
  }))
);
const LoginPage = lazy(() =>
  import("@/pages/LoginPage").then((m) => ({ default: m.LoginPage }))
);
const MyUploadsPage = lazy(() =>
  import("@/pages/MyUploadsPage").then((m) => ({ default: m.MyUploadsPage }))
);
const NotesLibraryPage = lazy(() =>
  import("@/pages/NotesLibraryPage").then((m) => ({
    default: m.NotesLibraryPage,
  }))
);
const PendingApprovalPage = lazy(() =>
  import("@/pages/PendingApprovalPage").then((m) => ({
    default: m.PendingApprovalPage,
  }))
);
const ProfilePage = lazy(() =>
  import("@/pages/ProfilePage").then((m) => ({ default: m.ProfilePage }))
);
const RegisterPage = lazy(() =>
  import("@/pages/RegisterPage").then((m) => ({ default: m.RegisterPage }))
);
const ResetPasswordPage = lazy(() =>
  import("@/pages/ResetPasswordPage").then((m) => ({
    default: m.ResetPasswordPage,
  }))
);
const StudentDashboardPage = lazy(() =>
  import("@/pages/StudentDashboardPage").then((m) => ({
    default: m.StudentDashboardPage,
  }))
);
const SubjectsPage = lazy(() =>
  import("@/pages/SubjectsPage").then((m) => ({ default: m.SubjectsPage }))
);
const UploadResourcePage = lazy(() =>
  import("@/pages/UploadResourcePage").then((m) => ({
    default: m.UploadResourcePage,
  }))
);

function RouteFallback() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-[#050505] text-white">
      <Loader2 className="h-6 w-6 animate-spin text-[#B6FF00]" />
    </div>
  );
}

export function App() {
  return (
    <PlatformProvider>
      <BrowserRouter>
        <Suspense fallback={<RouteFallback />}>
          <Routes>
            {/* Public Landing & Auth Routes */}
            <Route path="/" element={<LandingPage />} />
            <Route path="/login" element={<LoginPage />} />
            <Route path="/register" element={<RegisterPage />} />
            <Route path="/forgot-password" element={<ForgotPasswordPage />} />
            <Route path="/reset-password" element={<ResetPasswordPage />} />
            <Route path="/auth/callback" element={<AuthCallbackPage />} />
            <Route path="/pending-approval" element={<PendingApprovalPage />} />
            <Route path="/access-denied" element={<AccessDeniedPage />} />

            {/* Approved Student & Admin Protected Routes */}
            <Route
              path="/dashboard"
              element={
                <ProtectedRoute>
                  <StudentDashboardPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/notes"
              element={
                <ProtectedRoute>
                  <NotesLibraryPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/subjects"
              element={
                <ProtectedRoute>
                  <SubjectsPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/assignments"
              element={
                <ProtectedRoute>
                  <AssignmentsPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/upload"
              element={
                <ProtectedRoute>
                  <UploadResourcePage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/my-uploads"
              element={
                <ProtectedRoute>
                  <MyUploadsPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/community"
              element={
                <ProtectedRoute>
                  <CommunityMembersPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/profile"
              element={
                <ProtectedRoute allowAuthenticated>
                  <ProfilePage />
                </ProtectedRoute>
              }
            />

            {/* Administrator Control Center */}
            <Route path="/admin/login" element={<AdminLoginPage />} />
            <Route
              path="/admin"
              element={
                <ProtectedRoute requireAdmin>
                  <AdminDashboardPage />
                </ProtectedRoute>
              }
            />

            {/* Fallback */}
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </Suspense>
        <ToastContainer />
      </BrowserRouter>
    </PlatformProvider>
  );
}

export default App;
