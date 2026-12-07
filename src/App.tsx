import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import { ProtectedRoute } from "@/components/auth/ProtectedRoute";
import { ToastContainer } from "@/components/shared/ToastContainer";
import { PlatformProvider } from "@/context/PlatformContext";
import { AccessDeniedPage } from "@/pages/AccessDeniedPage";
import { AdminDashboardPage } from "@/pages/AdminDashboardPage";
import { AssignmentsPage } from "@/pages/AssignmentsPage";
import { AuthCallbackPage } from "@/pages/AuthCallbackPage";
import { CommunityMembersPage } from "@/pages/CommunityMembersPage";
import { ForgotPasswordPage } from "@/pages/ForgotPasswordPage";
import { LandingPage } from "@/pages/LandingPage";
import { LoginPage } from "@/pages/LoginPage";
import { MyUploadsPage } from "@/pages/MyUploadsPage";
import { NotesLibraryPage } from "@/pages/NotesLibraryPage";
import { PendingApprovalPage } from "@/pages/PendingApprovalPage";
import { ProfilePage } from "@/pages/ProfilePage";
import { RegisterPage } from "@/pages/RegisterPage";
import { ResetPasswordPage } from "@/pages/ResetPasswordPage";
import { StudentDashboardPage } from "@/pages/StudentDashboardPage";
import { SubjectsPage } from "@/pages/SubjectsPage";
import { UploadResourcePage } from "@/pages/UploadResourcePage";

export function App() {
  return (
    <PlatformProvider>
      <BrowserRouter>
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
        <ToastContainer />
      </BrowserRouter>
    </PlatformProvider>
  );
}

export default App;
