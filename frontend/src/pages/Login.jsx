import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import Icon from '../components/Icon';
import toast from 'react-hot-toast';

export default function Login() {
  const [mode, setMode]     = useState('login');
  const [loading, setLoading] = useState(false);
  const [showPw, setShowPw] = useState(false);
  const [form, setForm]     = useState({ name:'', email:'admin@library.com', password:'admin123' });
  const { login, register } = useAuth();
  const navigate = useNavigate();

  const set = k => e => setForm(f => ({ ...f, [k]: e.target.value }));

  const submit = async e => {
    e.preventDefault();
    setLoading(true);
    try {
      if (mode === 'login') {
        await login(form.email, form.password);
        toast.success('Welcome back! 🎉');
      } else {
        if (!form.name.trim()) { toast.error('Name is required'); setLoading(false); return; }
        await register(form.name, form.email, form.password);
        toast.success('Account created! 🚀');
      }
      navigate('/');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Something went wrong');
    } finally { setLoading(false); }
  };

  return (
    <div style={{
      minHeight:'100vh', background:'var(--bg)', display:'flex', alignItems:'center', justifyContent:'center',
      fontFamily:'var(--font-b)', position:'relative', overflow:'hidden',
    }}>
      {/* Background orbs */}
      <div style={{ position:'absolute', width:500, height:500, borderRadius:'50%', background:'rgba(77,144,254,0.07)', filter:'blur(100px)', top:-100, left:-100, pointerEvents:'none' }} />
      <div style={{ position:'absolute', width:400, height:400, borderRadius:'50%', background:'rgba(0,212,255,0.05)', filter:'blur(80px)', bottom:0, right:-50, pointerEvents:'none' }} />

      {/* Grid bg */}
      <div style={{
        position:'absolute', inset:0, pointerEvents:'none',
        backgroundImage:'linear-gradient(rgba(77,144,254,0.04) 1px,transparent 1px),linear-gradient(90deg,rgba(77,144,254,0.04) 1px,transparent 1px)',
        backgroundSize:'50px 50px',
        maskImage:'radial-gradient(ellipse 70% 70% at 50% 50%, black 30%, transparent 100%)',
      }} />

      <div style={{ width:'100%', maxWidth:440, padding:'0 20px', position:'relative', zIndex:1, animation:'fadeUp 0.5s ease both' }}>

        {/* Brand */}
        <div style={{ textAlign:'center', marginBottom:36 }}>
          <div style={{ width:56, height:56, background:'linear-gradient(135deg,var(--blue),var(--cyan))', borderRadius:16, display:'flex', alignItems:'center', justifyContent:'center', margin:'0 auto 16px', boxShadow:'0 0 30px rgba(77,144,254,0.4)' }}>
            <Icon name="book" size={26} style={{ stroke:'white', fill:'none', strokeWidth:2 }} />
          </div>
          <h1 style={{ fontFamily:'var(--font-d)', fontSize:28, fontWeight:800, color:'var(--t1)', letterSpacing:'-0.5px' }}>
            Library<span style={{ background:'linear-gradient(90deg,var(--blue),var(--cyan))', WebkitBackgroundClip:'text', WebkitTextFillColor:'transparent' }}>MS</span>
          </h1>
          <p style={{ color:'var(--t3)', fontSize:13, marginTop:4 }}>Modern Library Management System</p>
        </div>

        {/* Card */}
        <div style={{ background:'var(--bg2)', border:'1px solid var(--b2)', borderRadius:24, padding:32, boxShadow:'0 30px 80px rgba(0,0,0,0.5)' }}>

          {/* Tabs */}
          <div style={{ display:'flex', gap:4, background:'var(--bg1)', borderRadius:10, padding:4, marginBottom:28 }}>
            {['login','register'].map(m => (
              <button key={m} onClick={() => setMode(m)} style={{
                flex:1, padding:'8px', borderRadius:7, border:'none', cursor:'pointer',
                background: mode===m ? 'linear-gradient(135deg,var(--blue),var(--blue2))' : 'transparent',
                color: mode===m ? 'white' : 'var(--t2)',
                fontSize:13, fontWeight:600, fontFamily:'var(--font-b)',
                transition:'all .2s', textTransform:'capitalize',
                boxShadow: mode===m ? '0 4px 12px rgba(77,144,254,0.3)' : 'none',
              }}>{m === 'login' ? 'Sign In' : 'Register'}</button>
            ))}
          </div>

          <form onSubmit={submit}>
            {mode === 'register' && (
              <div className="input-group" style={{ animation:'fadeUp 0.3s ease both' }}>
                <label className="input-label">Full Name</label>
                <input className="input" type="text" placeholder="Your full name" value={form.name} onChange={set('name')} required />
              </div>
            )}
            <div className="input-group">
              <label className="input-label">Email Address</label>
              <input className="input" type="email" placeholder="admin@library.com" value={form.email} onChange={set('email')} required />
            </div>
            <div className="input-group">
              <label className="input-label">Password</label>
              <div style={{ position:'relative' }}>
                <input className="input" type={showPw ? 'text' : 'password'} placeholder="••••••••" value={form.password} onChange={set('password')} required style={{ paddingRight:42 }} />
                <button type="button" onClick={() => setShowPw(!showPw)} style={{ position:'absolute', right:12, top:'50%', transform:'translateY(-50%)', background:'none', border:'none', cursor:'pointer', color:'var(--t3)', display:'flex' }}>
                  <Icon name="eye" size={15} style={{ stroke:'currentColor', fill:'none' }} />
                </button>
              </div>
            </div>

            {mode === 'login' && (
              <div style={{ background:'rgba(77,144,254,0.08)', border:'1px solid rgba(77,144,254,0.15)', borderRadius:10, padding:'10px 14px', marginBottom:20 }}>
                <p style={{ color:'#7ab4ff', fontSize:12, margin:0 }}>
                  Demo: <strong>admin@library.com</strong> / <strong>admin123</strong>
                </p>
              </div>
            )}

            <button type="submit" disabled={loading} className="btn btn-primary" style={{ width:'100%', padding:13, fontSize:15, justifyContent:'center' }}>
              {loading ? <span className="spinner" style={{ width:18, height:18 }} /> : (mode === 'login' ? 'Sign In →' : 'Create Account →')}
            </button>
          </form>

          <p style={{ textAlign:'center', marginTop:18, fontSize:13, color:'var(--t3)' }}>
            {mode === 'login' ? "Don't have an account? " : 'Already registered? '}
            <button onClick={() => setMode(mode === 'login' ? 'register' : 'login')} style={{ background:'none', border:'none', color:'var(--blue)', cursor:'pointer', fontSize:13, fontWeight:600 }}>
              {mode === 'login' ? 'Register' : 'Sign In'}
            </button>
          </p>
        </div>
      </div>
    </div>
  );
}
