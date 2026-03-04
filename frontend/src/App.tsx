import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import Dashboard from './pages/Dashboard';
import StockDetail from './pages/StockDetail';
import News from './pages/News';
import Login from './pages/Login';
import ProtectedRoute from './components/ProtectedRoute';
import Navbar from './components/Navbar';
import IndexBar from './components/IndexBar';

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <div className="h-screen flex flex-col bg-[#0f0f1a] text-[#e0e0e0] overflow-hidden">
          <IndexBar />
          <Navbar />
          <div className="flex-1 overflow-hidden">
            <Routes>
              <Route path="/login" element={<Login />} />
              <Route path="/" element={
                <ProtectedRoute><Dashboard /></ProtectedRoute>
              } />
              <Route path="/stock/:symbol" element={
                <ProtectedRoute><StockDetail /></ProtectedRoute>
              } />
              <Route path="/news" element={
                <ProtectedRoute><News /></ProtectedRoute>
              } />
            </Routes>
          </div>
        </div>
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;
