import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Route, Routes, Navigate } from "react-router-dom";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { AuthProvider } from "@/contexts/AuthContext";
import ProtectedRoute from "@/components/ProtectedRoute";
import AppLayout from "@/components/layout/AppLayout";

// Public pages
import LandingPage from "@/pages/LandingPage";
import LoginPage from "@/pages/auth/LoginPage";
import RegisterPage from "@/pages/auth/RegisterPage";
import ForgotPasswordPage from "@/pages/auth/ForgotPasswordPage";
import NotFound from "@/pages/NotFound";

// Candidate pages
import CandidateDashboard from "@/pages/candidate/CandidateDashboard";
import ResumePage from "@/pages/candidate/ResumePage";
import BrowseJobsPage from "@/pages/candidate/BrowseJobsPage";
import MatchedJobsPage from "@/pages/candidate/MatchedJobsPage";
import JobDetailsPage from "@/pages/candidate/JobDetailsPage";
import ApplicationsPage from "@/pages/candidate/ApplicationsPage";

// Recruiter pages
import RecruiterDashboard from "@/pages/recruiter/RecruiterDashboard";
import JobsManagementPage from "@/pages/recruiter/JobsManagementPage";
import CreateEditJobPage from "@/pages/recruiter/CreateEditJobPage";
import RecruiterJobDetailsPage from "@/pages/recruiter/RecruiterJobDetailsPage";
import ApplicantsPage from "@/pages/recruiter/ApplicantsPage";

// Shared pages
import ProfilePage from "@/pages/ProfilePage";
import SettingsPage from "@/pages/SettingsPage";

const queryClient = new QueryClient();

const CandidateLayout = ({ children }: { children: React.ReactNode }) => (
  <ProtectedRoute allowedRole="candidate"><AppLayout>{children}</AppLayout></ProtectedRoute>
);
const RecruiterLayout = ({ children }: { children: React.ReactNode }) => (
  <ProtectedRoute allowedRole="recruiter"><AppLayout>{children}</AppLayout></ProtectedRoute>
);
const AuthLayout = ({ children }: { children: React.ReactNode }) => (
  <ProtectedRoute><AppLayout>{children}</AppLayout></ProtectedRoute>
);

const App = () => (
  <QueryClientProvider client={queryClient}>
    <AuthProvider>
      <TooltipProvider>
        <Toaster />
        <Sonner />
        <BrowserRouter>
          <Routes>
            {/* Public */}
            <Route path="/" element={<LandingPage />} />
            <Route path="/login" element={<LoginPage />} />
            <Route path="/register" element={<RegisterPage />} />
            <Route path="/forgot-password" element={<ForgotPasswordPage />} />

            {/* Candidate */}
            <Route path="/candidate/dashboard" element={<CandidateLayout><CandidateDashboard /></CandidateLayout>} />
            <Route path="/candidate/resume" element={<CandidateLayout><ResumePage /></CandidateLayout>} />
            <Route path="/candidate/jobs" element={<CandidateLayout><BrowseJobsPage /></CandidateLayout>} />
            <Route path="/candidate/jobs/:id" element={<CandidateLayout><JobDetailsPage /></CandidateLayout>} />
            <Route path="/candidate/matched" element={<CandidateLayout><MatchedJobsPage /></CandidateLayout>} />
            <Route path="/candidate/applications" element={<CandidateLayout><ApplicationsPage /></CandidateLayout>} />

            {/* Recruiter */}
            <Route path="/recruiter/dashboard" element={<RecruiterLayout><RecruiterDashboard /></RecruiterLayout>} />
            <Route path="/recruiter/jobs" element={<RecruiterLayout><JobsManagementPage /></RecruiterLayout>} />
            <Route path="/recruiter/jobs/create" element={<RecruiterLayout><CreateEditJobPage /></RecruiterLayout>} />
            <Route path="/recruiter/jobs/:id" element={<RecruiterLayout><RecruiterJobDetailsPage /></RecruiterLayout>} />
            <Route path="/recruiter/jobs/:id/edit" element={<RecruiterLayout><CreateEditJobPage /></RecruiterLayout>} />
            <Route path="/recruiter/applicants" element={<RecruiterLayout><ApplicantsPage /></RecruiterLayout>} />

            {/* Shared authenticated */}
            <Route path="/profile" element={<AuthLayout><ProfilePage /></AuthLayout>} />
            <Route path="/settings" element={<AuthLayout><SettingsPage /></AuthLayout>} />

            <Route path="*" element={<NotFound />} />
          </Routes>
        </BrowserRouter>
      </TooltipProvider>
    </AuthProvider>
  </QueryClientProvider>
);

export default App;
