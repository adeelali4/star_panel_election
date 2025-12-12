import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import Login from './pages/Login';
import Home from './pages/Home';
import Dashboard from './pages/Dashboard';
import Users from './pages/Users';
import Wards from './pages/Wards';
import Voters from './pages/Voters';
import Elections from './pages/Elections';
import PotentialVoters from './pages/PotentialVoters';
import MyCastedVoters from './pages/MyCastedVoters';
import Settings from './pages/Settings';
import ProtectedRoute from './components/ProtectedRoute';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import './App.css';

// Component to handle root redirect
const RootRedirect = () => {
  const { isAuthenticated } = useAuth();
  return <Navigate to={isAuthenticated() ? "/dashboard" : "/login"} replace />;
};

function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <ToastContainer
          position="top-right"
          autoClose={3000}
          hideProgressBar={false}
          newestOnTop={false}
          closeOnClick
          rtl={false}
          pauseOnFocusLoss
          draggable
          pauseOnHover
          theme="light"
        />
        <Routes>
          <Route path="/" element={<RootRedirect />} />
          <Route path="/login" element={<Login />} />
          <Route 
            path="/" 
            element={
              <ProtectedRoute>
                <Home />
              </ProtectedRoute>
            }
          >
            <Route path="dashboard" element={
              <ProtectedRoute><Dashboard /></ProtectedRoute>}
              />
            <Route path="users" element={
              <ProtectedRoute><Users /></ProtectedRoute>}
              />
            <Route path="wards" element={
              <ProtectedRoute><Wards /></ProtectedRoute>}
              />
            <Route path="voters" element={
              <ProtectedRoute><Voters /></ProtectedRoute>}
              />
            <Route path="elections" element={
              <ProtectedRoute><Elections /></ProtectedRoute>}
              />
            <Route path="potential-voters" element={
              <ProtectedRoute><PotentialVoters /></ProtectedRoute>}
              />
            <Route path="my-casted-voters" element={
              <ProtectedRoute><MyCastedVoters /></ProtectedRoute>}
              />
            <Route path="settings" element={
              <ProtectedRoute><Settings /></ProtectedRoute>}
              />
          </Route>
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;
