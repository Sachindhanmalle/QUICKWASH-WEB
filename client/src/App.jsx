import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from './context/AuthContext.jsx';
import Navbar from './components/Navbar.jsx';
import Home from './pages/Home.jsx';
import Login from './pages/Login.jsx';
import Signup from './pages/Signup.jsx';
import ShopDetail from './pages/ShopDetail.jsx';
import Orders from './pages/Orders.jsx';
import OrderTrack from './pages/OrderTrack.jsx';
import AdminDashboard from './pages/AdminDashboard.jsx';

function PrivateRoute({ children }) {
  const { user, loading } = useAuth();
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center text-wash-700">
        Loading…
      </div>
    );
  }
  if (!user) return <Navigate to="/login" replace />;
  return children;
}

function ShopRoute({ children }) {
  const { user, loading } = useAuth();
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center text-wash-700">
        Loading…
      </div>
    );
  }
  if (!user || !['shop_owner', 'admin'].includes(user.role)) {
    return <Navigate to="/" replace />;
  }
  return children;
}

export default function App() {
  return (
    <div className="min-h-screen bg-gradient-to-b from-wash-50 to-slate-100">
      <Navbar />
      <main className="max-w-6xl mx-auto px-4 pb-16 pt-6">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/login" element={<Login />} />
          <Route path="/signup" element={<Signup />} />
          <Route path="/shops/:id" element={<ShopDetail />} />
          <Route
            path="/orders"
            element={
              <PrivateRoute>
                <Orders />
              </PrivateRoute>
            }
          />
          <Route
            path="/orders/:orderId"
            element={
              <PrivateRoute>
                <OrderTrack />
              </PrivateRoute>
            }
          />
          <Route
            path="/admin"
            element={
              <ShopRoute>
                <AdminDashboard />
              </ShopRoute>
            }
          />
        </Routes>
      </main>
    </div>
  );
}
