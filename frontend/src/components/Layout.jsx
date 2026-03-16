import { useState } from 'react';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import Icon from './Icon';
import toast from 'react-hot-toast';

const NAV = [
  { to: '/',        label: 'Dashboard',     icon: 'dashboard', end: true },
  { to: '/books',   label: 'Books',         icon: 'book'  },
  { to: '/members', label: 'Members',       icon: 'users' },
  { to: '/issues',  label: 'Issue & Return',icon: 'refresh' },
];

export default function Layout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [collapsed, setCollapsed] = useState(false);

  const handleLogout = () => {
    logout();
    toast.success('Logged out successfully');
    navigate('/login');
  };

  return (
    <div style={{ display:'flex', height:'100vh', overflow:'hidden', background:'var(--bg)' }}>

      {/* ── SIDEBAR ── */}
      <aside style={{
        width: collapsed ? 68 : 230,
        minWidth: collapsed ? 68 : 230,
        transition: 'width 0.3s ease, min-width 0.3s ease',
        background: 'var(--bg1)',
        borderRight: '1px solid var(--b1)',
        display: 'flex', flexDirection: 'column',
        overflow: 'hidden',
      }}>

        {/* Logo */}
        <div style={{ padding:'18px 14px', borderBottom:'1px solid var(--b1)', display:'flex', alignItems:'center', gap:10 }}>
          <div style={{
            width:38, height:38, borderRadius:10, flexShrink:0,
            background:'linear-gradient(135deg,var(--blue),var(--cyan))',
            display:'flex', alignItems:'center', justifyContent:'center',
            boxShadow:'0 0 18px rgba(77,144,254,0.35)',
          }}>
            <Icon name="book" size={18} style={{ stroke:'white', fill:'none' }} />
          </div>
          {!collapsed && (
            <div style={{ overflow:'hidden' }}>
              <div style={{ fontFamily:'var(--font-d)', fontWeight:800, fontSize:16, color:'var(--t1)', letterSpacing:'-0.3px', whiteSpace:'nowrap' }}>
                Library<span style={{ background:'linear-gradient(90deg,var(--blue),var(--cyan))', WebkitBackgroundClip:'text', WebkitTextFillColor:'transparent' }}>MS</span>
              </div>
              <div style={{ fontSize:10, color:'var(--t3)' }}>Management System</div>
            </div>
          )}
          <button
            onClick={() => setCollapsed(!collapsed)}
            style={{ marginLeft:'auto', background:'none', border:'none', cursor:'pointer', color:'var(--t3)', padding:4, borderRadius:6, flexShrink:0, display:'flex', transition:'color .2s' }}
            onMouseEnter={e => e.currentTarget.style.color='var(--t1)'}
            onMouseLeave={e => e.currentTarget.style.color='var(--t3)'}
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
              {collapsed ? <><polyline points="9 18 15 12 9 6"/></> : <><polyline points="15 18 9 12 15 6"/></>}
            </svg>
          </button>
        </div>

        {/* Nav */}
        {!collapsed && <div style={{ padding:'14px 12px 4px', fontSize:10, fontWeight:600, color:'var(--t3)', textTransform:'uppercase', letterSpacing:'0.09em' }}>Navigation</div>}
        <nav style={{ flex:1, padding:'8px' }}>
          {NAV.map(({ to, label, icon, end }) => (
            <NavLink key={to} to={to} end={end} style={({ isActive }) => ({
              display:'flex', alignItems:'center', gap:10,
              padding: collapsed ? '10px 14px' : '10px 12px',
              justifyContent: collapsed ? 'center' : 'flex-start',
              borderRadius:10, textDecoration:'none', marginBottom:3,
              background: isActive ? 'rgba(77,144,254,0.12)' : 'transparent',
              color: isActive ? '#7ab4ff' : 'var(--t2)',
              border: `1px solid ${isActive ? 'rgba(77,144,254,0.2)' : 'transparent'}`,
              fontSize:13, fontWeight: isActive ? 600 : 400,
              transition:'all .2s', position:'relative', overflow:'hidden',
            })}>
              {({ isActive }) => (
                <>
                  {isActive && <div style={{ position:'absolute', left:0, top:'20%', height:'60%', width:3, background:'linear-gradient(var(--blue),var(--cyan))', borderRadius:'0 2px 2px 0' }} />}
                  <Icon name={icon} size={16} style={{ flexShrink:0, stroke:'currentColor', fill:'none' }} />
                  {!collapsed && <span>{label}</span>}
                </>
              )}
            </NavLink>
          ))}
        </nav>

        {/* User + Logout */}
        <div style={{ padding:'10px', borderTop:'1px solid var(--b1)' }}>
          {!collapsed && (
            <div style={{ display:'flex', alignItems:'center', gap:10, padding:'10px 12px', borderRadius:10, background:'var(--glass)', marginBottom:8 }}>
              <div style={{ width:32, height:32, borderRadius:9, background:'linear-gradient(135deg,var(--purple),var(--blue))', display:'flex', alignItems:'center', justifyContent:'center', color:'white', fontWeight:700, fontSize:13, flexShrink:0 }}>
                {user?.name?.charAt(0).toUpperCase()}
              </div>
              <div style={{ overflow:'hidden' }}>
                <div style={{ fontSize:13, fontWeight:600, color:'var(--t1)', whiteSpace:'nowrap', overflow:'hidden', textOverflow:'ellipsis' }}>{user?.name}</div>
                <div style={{ fontSize:10, color:'var(--t3)', textTransform:'capitalize' }}>{user?.role}</div>
              </div>
            </div>
          )}
          <button onClick={handleLogout} className="btn btn-danger" style={{ width:'100%', justifyContent: collapsed ? 'center' : 'flex-start', fontSize:13, padding:'10px 12px' }}>
            <Icon name="logout" size={15} style={{ stroke:'var(--red)', fill:'none', flexShrink:0 }} />
            {!collapsed && 'Sign Out'}
          </button>
        </div>
      </aside>

      {/* ── MAIN ── */}
      <main style={{ flex:1, overflow:'auto', background:'var(--bg)' }}>
        <Outlet />
      </main>
    </div>
  );
}
