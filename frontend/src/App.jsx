import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Landing from './pages/Landing';
import Login from './pages/Login';
import Signup from './pages/Signup';
import Dashboard from './pages/Dashboard';
import MyClasses from './pages/MyClasses';
import ClassroomView from './pages/ClassroomView';
import GlobalPrompt from './pages/GlobalPrompt';
import ClassroomPrompt from './pages/ClassroomPrompt';
import Profile from './pages/Profile';
import Settings from './pages/Settings'; // ← ✅ new import

// Public-only wrapper: redirects authenticated users to dashboard
function PublicOnly({ children }) {
  const token = localStorage.getItem('token');
  return token ? <Navigate to="/dashboard" replace /> : children;
}

// Protected wrapper: redirects unauthenticated users to landing
function Protected({ children }) {
  const token = localStorage.getItem('token');
  return token ? children : <Navigate to="/" replace />;
}

function App() {
  return (
    <Router>
      <Routes>
        {/* Public landing */}
        <Route
          path="/"
          element={
            <PublicOnly>
              <Landing />
            </PublicOnly>
          }
        />

        {/* Auth pages */}
        <Route
          path="/login"
          element={
            <PublicOnly>
              <Login />
            </PublicOnly>
          }
        />
        <Route
          path="/signup"
          element={
            <PublicOnly>
              <Signup />
            </PublicOnly>
          }
        />

        {/* Protected application routes */}
        <Route
          path="/dashboard"
          element={
            <Protected>
              <Dashboard />
            </Protected>
          }
        />
        <Route
          path="/classes"
          element={
            <Protected>
              <MyClasses />
            </Protected>
          }
        />
        <Route
          path="/class/:id"
          element={
            <Protected>
              <ClassroomView />
            </Protected>
          }
        />
        <Route
          path="/global"
          element={
            <Protected>
              <GlobalPrompt />
            </Protected>
          }
        />
        <Route
          path="/class/:classroom_id/prompts/:prompt_id"
          element={
            <Protected>
              <ClassroomPrompt />
            </Protected>
          }
        />
        <Route
          path="/profile"
          element={
            <Protected>
              <Profile />
            </Protected>
          }
        />
        <Route
          path="/settings"
          element={
            <Protected>
              <Settings />
            </Protected>
          }
        />

        {/* Catch-all */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Router>
  );
}

export default App;
