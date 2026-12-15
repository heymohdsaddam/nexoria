import { Route, Routes } from "react-router";

import AppShell from "@/layouts/app-shell";
import AuthLayout from "@/layouts/auth-layout";
import ProtectedLayout from "@/layouts/protected-layout";
import PublicLayout from "@/layouts/public-layout";
import AuthCallbackPage from "@/pages/auth-callback-page";
import ChatPage from "@/pages/chat-page";
import DashboardPage from "@/pages/dashboard-page";
import HomePage from "@/pages/home-page";
import LoginPage from "@/pages/login-page";
import NotFoundPage from "@/pages/not-found-page";
import OverviewPage from "@/pages/overview-page";
import SettingsPage from "@/pages/settings-page";

export default function AppRoutes() {
  return (
    <Routes>
      <Route element={<PublicLayout />}>
        <Route index element={<HomePage />} />
        <Route path="*" element={<NotFoundPage />} />
      </Route>

      <Route element={<AuthLayout />}>
        <Route path="login" element={<LoginPage />} />
        <Route path="auth/callback" element={<AuthCallbackPage />} />
      </Route>

      <Route element={<ProtectedLayout />}>
        <Route element={<AppShell />}>
          <Route path="dashboard" element={<DashboardPage />} />
          <Route path="dashboard/overview" element={<OverviewPage />} />
          <Route path="dashboard/settings" element={<SettingsPage />} />
          <Route path="chat/:repoId" element={<ChatPage />} />
        </Route>
      </Route>
    </Routes>
  );
}
