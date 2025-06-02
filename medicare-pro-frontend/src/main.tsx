import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter, Routes, Route, Navigate } from "react-router";
import { ThemeProvider } from "./components/providers/theme-provider";
import { AuthProvider } from "./context/AuthContext";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Dashboard from "./pages/Dashboard";
import Appointments from "./pages/Appointments";
import Layout from "./components/layout/Layout";
import ProtectedRoute from "./pages/ProtectedRoute";
import NotFound from "./pages/404";
import Unauthorized from "./pages/Unauthorized";
import PatientPage from "./pages/PatientPage";
import Profile from "./pages/Profile";
import Blog from "./pages/Blog";
import "./styles/globals.css";
import Patients from "./pages/Patients";
import Payments from "./pages/PaymentsMethod";
import "react-credit-cards-2/dist/es/styles-compiled.css";
import Messages from "./pages/Messages";
import PatientChatPage from "./pages/messages/PatientChatPage";

const App = () => {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Navigate to="/login" replace />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/unauthorized" element={<Unauthorized />} />

        <Route
          element={
            <ProtectedRoute>
              <Layout />
            </ProtectedRoute>
          }
        >
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/appointments" element={<Appointments />} />
          <Route path="/patients" element={<Patients />} />
          <Route path="/payments" element={<Payments />} />
          <Route path="/patients/:userId" element={<PatientPage />} />
          <Route path="/blog" element={<Blog />} />
          <Route path="/messages" element={<Messages />} />

          <Route path="/profile" element={<Profile />} />
          <Route path="/chat/:userId" element={<PatientChatPage />} />
        </Route>

        <Route path="*" element={<NotFound />} />
      </Routes>
    </BrowserRouter>
  );
};

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <ThemeProvider defaultTheme="system" storageKey="vite-ui-theme">
      <AuthProvider>
        <App />
      </AuthProvider>
    </ThemeProvider>
  </StrictMode>
);
