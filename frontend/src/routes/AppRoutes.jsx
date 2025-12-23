import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from '../context/AuthContext'; // Import these
import Login from '../pages/Login/Login';
import SignUp from "../pages/SignUp/SignUp";
import Dashboard from '../pages/Dashboard/Dashboard';
import ForgotPassword from '../pages/Fogot-Password/Forgot-Password';
import UsersListPage from '../pages/Users-List/Users-List';
import MyProfile from '../pages/MyProfile/MyProfile';
import Reels from '../pages/Reels/Reels';
import Settings from '../pages/Setting/Setting';
import PrivacySafety from '../pages/PrivacySafety/PrivacySafety';
import HelpCenter from '../pages/HelpCenter/HelpCenter';
import GoPremium from '../pages/GoPremium/Gopremium';
import CallOverlay from "../components/call/CallOverlay";
import { useCallNotifications } from "../hooks/useCallNotifications";

// Protected Route using REAL Firebase auth
const ProtectedRoute = ({ children }) => {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-100">
        <div className="text-xl">Loading...</div>
      </div>
    );
  }

  return user ? children : <Navigate to="/login" replace />;
};

// Public route: redirect logged-in users away from login/signup
const PublicRoute = ({ children }) => {
  const { user, loading } = useAuth();

  if (loading) {
    return <div className="min-h-screen flex items-center justify-center">Loading...</div>;
  }

  return user ? <Navigate to="/dashboard" replace /> : children;
};
const AppRoutes = () => {
    useCallNotifications(); // ✅ RIGHT PLACE

  return (
    <BrowserRouter>
       <CallOverlay />
      <Routes>
        <Route path="/" element={<Navigate to="/login" replace />} />
        <Route path="/login" element={<Login />} />
        <Route path="/signup" element={<SignUp />} />
        <Route path="/dashboard" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
        <Route path="/forgot-password" element={<ForgotPassword />} />
        <Route path="/userList" element={<ProtectedRoute><UsersListPage /></ProtectedRoute>} />
        <Route path="/myprofile" element={<ProtectedRoute><MyProfile /></ProtectedRoute>} />
        <Route path="/profile" element={<ProtectedRoute><MyProfile /></ProtectedRoute>} />
        <Route path="/reels" element={<ProtectedRoute><Reels /></ProtectedRoute>} />
        <Route path="/setting" element={<ProtectedRoute><Settings /></ProtectedRoute>} />
        <Route path="/privacysafety" element={<ProtectedRoute><PrivacySafety /></ProtectedRoute>} />
        <Route path="/helpcenter" element={<ProtectedRoute><HelpCenter /></ProtectedRoute>} />
        <Route path="/gopremium" element={<ProtectedRoute><GoPremium /></ProtectedRoute>} />
        <Route path="/premium" element={<ProtectedRoute><GoPremium /></ProtectedRoute>} />
        <Route path="*" element={<Navigate to="/login" replace />} />
      </Routes>
    </BrowserRouter>
  );
};

export default AppRoutes;