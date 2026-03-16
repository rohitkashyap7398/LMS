import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../utils/api';
import Icon from '../components/Icon';
import toast from 'react-hot-toast';

const StatCard = ({ icon, label, value, color, sub, delay, onClick }) => (
  <div onClick={onClick} className="card" style={{
    padding:22, cursor: onClick ? 'pointer' : 'default',
    borderColor:`${color}22`, position:'relative', overflow:'hidden',
    animation:`fadeUp 0.5s ${delay}s ease both`,
    transition:'transform 0.2s, border-color 0.2s',
  }}
    onMouseEnter={e => onClick && (e.currentTarget.style.transform='translateY(-3px)')}
    onMouseLeave={e => onClick && (e.currentTarget.style.transform='translateY(0)')}
  >
    <div style={{ position:'absolute', top:-15, right:-15, width:70, height:70, borderRadius:'50%', background:color, opacity:0.07, filter:'blur(20px)' }} />
    <div style={{ display:'flex', justifyContent:'space-between', alignItems:'flex-start', marginBottom:14 }}>
      <div style={{ width:40, height:40, borderRadius:10, background:`${color}18`, display:'flex', alignItems:'center', justifyContent:'center' }}>
        <Icon name={icon} size={18} style={{ stroke:color, fill:'none', strokeWidth:2 }} />
      </div>
    </div>
    <div style={{ fontFamily:'var(--font-d)', fontSize:26, fontWeight:800, color:'var(--t1)', letterSpacing:'-0.5px', lineHeight:1 }}>{value}</div>
    <div style={{ fontSize:12, color:'var(--t3)', marginTop:5 }}>{label}</div>
    {sub && <div style={{ fontSize:11, color, marginTop:5, fontWeight:600 }}>{sub}</div>}
  </div>
);

export default function Dashboard() {
  const [stats, setStats]   = useState(null);
  const [issues, setIssues] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    (async () => {
      try {
        const [s, i] = await Promise.all([api.get('/issues/stats/summary'), api.get('/issues')]);
        setStats(s.data);
        setIssues(i.data.slice(-6).reverse());
      } catch { toast.error('Failed to load dashboard'); }
      finally { setLoading(false); }
    })();
  }, []);

  const today = new Date().toLocaleDateString('en-IN', { weekday:'long', year:'numeric', month:'long', day:'numeric' });

  if (loading) return (
    <div style={{ display:'flex', flexDirection:'column', gap:20, padding:32 }}>
      {[1,2,3].map(i => <div key={i} className="skeleton" style={{ height: i===1 ? 40 : 180 }} />)}
    </div>
  );

  return (
    <div style={{ padding:32, fontFamily:'var(--font-b)', animation:'fadeIn 0.4s ease' }}>

      {/* Header */}
      <div style={{ display:'flex', justifyContent:'space-between', alignItems:'flex-start', marginBottom:32, flexWrap:'wrap', gap:14 }}>
        <div>
          <h1 style={{ fontFamily:'var(--font-d)', fontSize:26, fontWeight:800, color:'var(--t1)', letterSpacing:'-0.5px', margin:0 }}>Dashboard</h1>
          <p style={{ color:'var(--t3)', fontSize:13, marginTop:5 }}>{today}</p>
        </div>
        <button className="btn btn-primary" onClick={() => navigate('/issues')}>
          <Icon name="plus" size={15} style={{ stroke:'white', fill:'none' }} />
          New Issue
        </button>
      </div>

      {/* Stat Cards */}
      <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fill,minmax(180px,1fr))', gap:14, marginBottom:28 }}>
        <StatCard icon="book"    label="Total Books"   value={stats?.totalBooks||0}   color="#4d90fe" sub={`${stats?.availableBooks||0} available`} delay={0}    onClick={() => navigate('/books')} />
        <StatCard icon="users"   label="Total Members" value={stats?.totalMembers||0} color="#00e5a0" sub="All active"                               delay={0.05} onClick={() => navigate('/members')} />
        <StatCard icon="refresh" label="Active Issues" value={stats?.activeIssues||0} color="#ffb800" sub="Currently out"                            delay={0.1}  onClick={() => navigate('/issues')} />
        <StatCard icon="alert"   label="Overdue"       value={stats?.overdueIssues||0}color="#ff4d6d" sub="Need attention"                          delay={0.15} onClick={() => navigate('/issues')} />
        <StatCard icon="book"    label="Issued Books"  value={stats?.issuedBooks||0}  color="#8b6dff" sub="Out of library"                           delay={0.2} />
        <StatCard icon="dollar"  label="Total Fines"   value={`₹${stats?.totalFines||0}`} color="#f472b6" sub="Collected"                          delay={0.25} />
      </div>

      {/* Recent Transactions */}
      <div className="card" style={{ padding:24, animation:'fadeUp 0.5s 0.3s ease both' }}>
        <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:20 }}>
          <div>
            <h2 style={{ fontFamily:'var(--font-d)', fontSize:16, fontWeight:700, color:'var(--t1)', margin:0 }}>Recent Transactions</h2>
            <p style={{ fontSize:12, color:'var(--t3)', marginTop:3 }}>Latest activity across the library</p>
          </div>
          <span className="badge badge-green" style={{ animation:'pulse 2s infinite' }}>● Live</span>
        </div>

        {issues.length === 0 ? (
          <div className="empty-state">
            <Icon name="refresh" size={48} style={{ stroke:'var(--t3)', fill:'none' }} />
            <h3>No transactions yet</h3>
            <p>Issue a book to get started</p>
          </div>
        ) : (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Book</th><th>Member</th>
                  <th>Issue Date</th><th>Due Date</th>
                  <th>Status</th><th>Fine</th>
                </tr>
              </thead>
              <tbody>
                {issues.map(issue => {
                  const overdue = issue.status==='issued' && new Date(issue.dueDate) < new Date();
                  const statusBadge = issue.status==='returned'
                    ? <span className="badge badge-green">✓ Returned</span>
                    : overdue ? <span className="badge badge-red">⚠ Overdue</span>
                    : <span className="badge badge-amber">● Issued</span>;
                  return (
                    <tr key={issue.id}>
                      <td>
                        <div className="td-main">{issue.book?.title || '—'}</div>
                        <div className="td-sub">{issue.book?.author}</div>
                      </td>
                      <td>{issue.member?.name || '—'}</td>
                      <td style={{ fontSize:12 }}>{issue.issueDate}</td>
                      <td style={{ fontSize:12, color: overdue ? 'var(--red)' : 'var(--t2)' }}>{issue.dueDate}</td>
                      <td>{statusBadge}</td>
                      <td style={{ color: issue.fine>0 ? 'var(--red)' : 'var(--t3)', fontWeight: issue.fine>0 ? 700 : 400 }}>
                        {issue.fine > 0 ? `₹${issue.fine}` : '—'}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
