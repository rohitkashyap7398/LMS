import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider, useAuth } from './context/AuthContext';
import Layout   from './components/Layout';
import Login    from './pages/Login';
import Dashboard from './pages/Dashboard';
import Books    from './pages/Books';
import Members  from './pages/Members';
import Issues   from './pages/Issues';
import './styles/globals.css';

const PrivateRoute = ({ children }) => {
  const { user, loading } = useAuth();
  if (loading) return (
    <div style={{ minHeight:'100vh', display:'flex', alignItems:'center', justifyContent:'center', background:'var(--bg)' }}>
      <div style={{ textAlign:'center' }}>
        <div className="spinner" style={{ width:32, height:32, margin:'0 auto 16px' }} />
        <p style={{ color:'var(--t3)', fontSize:14 }}>Loading…</p>
      </div>
    </div>
  );
  return user ? children : <Navigate to="/login" replace />;
};

function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Toaster
          position="top-right"
          toastOptions={{
            style: { background:'var(--bg2)', color:'var(--t1)', border:'1px solid var(--b2)', fontFamily:'var(--font-b)', fontSize:14 },
            success: { iconTheme: { primary:'var(--green)', secondary:'var(--bg2)' } },
            error:   { iconTheme: { primary:'var(--red)',   secondary:'var(--bg2)' } },
          }}
        />
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/" element={<PrivateRoute><Layout /></PrivateRoute>}>
            <Route index         element={<Dashboard />} />
            <Route path="books"   element={<Books />} />
            <Route path="members" element={<Members />} />
            <Route path="issues"  element={<Issues />} />
          </Route>
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;
