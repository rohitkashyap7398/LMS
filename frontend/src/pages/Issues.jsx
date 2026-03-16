import { useState, useEffect, useCallback } from 'react';
import api from '../utils/api';
import Icon from '../components/Icon';
import Modal from '../components/Modal';
import toast from 'react-hot-toast';

const defaultDue = () => {
  const d = new Date(); d.setDate(d.getDate() + 14);
  return d.toISOString().split('T')[0];
};

const TABS = [
  { key:'all',      label:'All' },
  { key:'issued',   label:'Active' },
  { key:'overdue',  label:'Overdue' },
  { key:'returned', label:'Returned' },
];

export default function Issues() {
  const [issues, setIssues]   = useState([]);
  const [books, setBooks]     = useState([]);
  const [members, setMembers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [tab, setTab]         = useState('all');
  const [issueModal, setIssueModal] = useState(false);
  const [returnModal, setReturnModal] = useState(null);
  const [form, setForm]       = useState({ bookId:'', memberId:'', dueDate: defaultDue() });
  const [saving, setSaving]   = useState(false);

  const fetchAll = useCallback(async () => {
    try {
      const [ir, br, mr] = await Promise.all([api.get('/issues'), api.get('/books'), api.get('/members')]);
      setIssues(ir.data);
      setBooks(br.data.filter(b => b.available > 0));
      setMembers(mr.data.filter(m => m.status === 'active'));
    } catch { toast.error('Failed to load data'); }
    finally { setLoading(false); }
  }, []);

  useEffect(() => { fetchAll(); }, [fetchAll]);

  const filtered = issues.filter(i => {
    if (tab === 'issued')   return i.status === 'issued' && new Date(i.dueDate) >= new Date();
    if (tab === 'overdue')  return i.status === 'issued' && new Date(i.dueDate) < new Date();
    if (tab === 'returned') return i.status === 'returned';
    return true;
  });

  const counts = {
    all:      issues.length,
    issued:   issues.filter(i => i.status==='issued' && new Date(i.dueDate) >= new Date()).length,
    overdue:  issues.filter(i => i.status==='issued' && new Date(i.dueDate) < new Date()).length,
    returned: issues.filter(i => i.status==='returned').length,
  };

  const handleIssue = async e => {
    e.preventDefault(); setSaving(true);
    try {
      await api.post('/issues/issue', form);
      toast.success('Book issued successfully! 📤');
      setIssueModal(false);
      setForm({ bookId:'', memberId:'', dueDate: defaultDue() });
      fetchAll();
    } catch(err) { toast.error(err.response?.data?.message || 'Failed to issue book'); }
    finally { setSaving(false); }
  };

  const handleReturn = async id => {
    setSaving(true);
    try {
      const { data } = await api.post(`/issues/return/${id}`);
      if (data.fine > 0)
        toast.success(`Returned! Fine: ₹${data.fine} (${data.daysLate} days late) 💰`, { duration:5000 });
      else
        toast.success('Returned on time! ✅');
      setReturnModal(null); fetchAll();
    } catch(err) { toast.error(err.response?.data?.message || 'Failed to return'); }
    finally { setSaving(false); }
  };

  const statusInfo = issue => {
    if (issue.status === 'returned') return { label:'✓ Returned', color:'var(--green)', cls:'badge-green', border:'rgba(0,229,160,0.2)' };
    if (new Date(issue.dueDate) < new Date()) return { label:'⚠ Overdue', color:'var(--red)', cls:'badge-red', border:'rgba(255,77,109,0.2)' };
    return { label:'● Issued', color:'var(--amber)', cls:'badge-amber', border:'rgba(255,184,0,0.2)' };
  };

  return (
    <div style={{ padding:32, fontFamily:'var(--font-b)', animation:'fadeIn 0.4s ease' }}>

      {/* Header */}
      <div style={{ display:'flex', justifyContent:'space-between', alignItems:'flex-start', marginBottom:28, flexWrap:'wrap', gap:14 }}>
        <div>
          <h1 style={{ fontFamily:'var(--font-d)', fontSize:26, fontWeight:800, color:'var(--t1)', letterSpacing:'-0.5px', margin:0 }}>Issue & Return</h1>
          <p style={{ color:'var(--t3)', fontSize:13, marginTop:5 }}>Manage all book transactions</p>
        </div>
        <button className="btn btn-primary" onClick={() => { setForm({ bookId: books[0]?.id||'', memberId: members[0]?.id||'', dueDate: defaultDue() }); setIssueModal(true); }}>
          <Icon name="refresh" size={15} style={{ stroke:'white', fill:'none' }} />
          Issue Book
        </button>
      </div>

      {/* Filter Tabs */}
      <div style={{ display:'flex', gap:6, marginBottom:24, flexWrap:'wrap' }}>
        {TABS.map(({ key, label }) => (
          <button key={key} onClick={() => setTab(key)} style={{
            padding:'8px 16px', borderRadius:100, border:'none', cursor:'pointer',
            background: tab===key ? 'linear-gradient(135deg,var(--blue),var(--blue2))' : 'var(--bg2)',
            color: tab===key ? 'white' : 'var(--t2)',
            border: tab===key ? 'none' : '1px solid var(--b1)',
            fontSize:13, fontWeight:600, fontFamily:'var(--font-b)',
            transition:'all .2s',
            boxShadow: tab===key ? '0 4px 16px rgba(77,144,254,0.3)' : 'none',
            display:'flex', alignItems:'center', gap:7,
          }}>
            {label}
            <span style={{
              background: tab===key ? 'rgba(255,255,255,0.2)' : 'var(--bg3)',
              color: tab===key ? 'white' : 'var(--t3)',
              fontSize:11, fontWeight:700, padding:'1px 7px', borderRadius:100,
            }}>
              {counts[key]}
            </span>
          </button>
        ))}
      </div>

      {/* Issues List */}
      {loading ? (
        <div style={{ display:'flex', flexDirection:'column', gap:10 }}>
          {[...Array(4)].map((_,i) => <div key={i} className="skeleton" style={{ height:88 }} />)}
        </div>
      ) : filtered.length === 0 ? (
        <div className="empty-state card" style={{ padding:60 }}>
          <Icon name="refresh" size={52} style={{ stroke:'var(--t3)', fill:'none', strokeWidth:1.5 }} />
          <h3>No transactions found</h3>
          <p>Issue a book to start tracking</p>
        </div>
      ) : (
        <div style={{ display:'flex', flexDirection:'column', gap:10 }}>
          {filtered.map((issue, idx) => {
            const si = statusInfo(issue);
            const isOverdue = issue.status === 'issued' && new Date(issue.dueDate) < new Date();
            const daysLeft  = Math.ceil((new Date(issue.dueDate) - new Date()) / 86400000);
            return (
              <div key={issue.id} className="card" style={{
                padding:'16px 20px', display:'flex', alignItems:'center', gap:16, flexWrap:'wrap',
                borderColor: isOverdue ? 'rgba(255,77,109,0.2)' : 'var(--b1)',
                animation:`fadeUp 0.4s ${idx*0.04}s ease both`,
              }}>
                {/* Book icon */}
                <div style={{
                  width:44, height:44, borderRadius:11, flexShrink:0,
                  background: isOverdue ? 'rgba(255,77,109,0.1)' : issue.status==='returned' ? 'rgba(0,229,160,0.08)' : 'rgba(77,144,254,0.1)',
                  border:`1px solid ${isOverdue ? 'rgba(255,77,109,0.2)' : issue.status==='returned' ? 'rgba(0,229,160,0.15)' : 'rgba(77,144,254,0.2)'}`,
                  display:'flex', alignItems:'center', justifyContent:'center',
                }}>
                  <Icon name="book" size={18} style={{ stroke: isOverdue ? 'var(--red)' : issue.status==='returned' ? 'var(--green)' : 'var(--blue)', fill:'none' }} />
                </div>

                {/* Info */}
                <div style={{ flex:1, minWidth:200 }}>
                  <div style={{ fontWeight:700, fontSize:14, color:'var(--t1)', marginBottom:5 }}>
                    {issue.book?.title || 'Unknown Book'}
                  </div>
                  <div style={{ display:'flex', gap:14, flexWrap:'wrap' }}>
                    <span style={{ fontSize:11, color:'var(--t3)', display:'flex', alignItems:'center', gap:4 }}>
                      <Icon name="user" size={11} style={{ stroke:'currentColor', fill:'none' }} />
                      {issue.member?.name || 'Unknown'}
                    </span>
                    <span style={{ fontSize:11, color:'var(--t3)', display:'flex', alignItems:'center', gap:4 }}>
                      <Icon name="calendar" size={11} style={{ stroke:'currentColor', fill:'none' }} />
                      Issued: {issue.issueDate}
                    </span>
                    <span style={{ fontSize:11, color: isOverdue ? 'var(--red)' : 'var(--t3)', display:'flex', alignItems:'center', gap:4, fontWeight: isOverdue ? 700 : 400 }}>
                      <Icon name="clock" size={11} style={{ stroke:'currentColor', fill:'none' }} />
                      Due: {issue.dueDate}
                    </span>
                    {issue.status === 'issued' && (
                      <span style={{ fontSize:11, fontWeight:700, color: daysLeft < 0 ? 'var(--red)' : daysLeft <= 2 ? 'var(--amber)' : 'var(--green)' }}>
                        {daysLeft < 0 ? `${Math.abs(daysLeft)}d overdue` : `${daysLeft}d left`}
                      </span>
                    )}
                    {issue.returnDate && (
                      <span style={{ fontSize:11, color:'var(--t3)', display:'flex', alignItems:'center', gap:4 }}>
                        <Icon name="check" size={11} style={{ stroke:'currentColor', fill:'none' }} />
                        Returned: {issue.returnDate}
                      </span>
                    )}
                    {issue.fine > 0 && (
                      <span style={{ fontSize:11, fontWeight:700, color:'var(--red)' }}>
                        💰 Fine: ₹{issue.fine}
                      </span>
                    )}
                  </div>
                </div>

                {/* Right side */}
                <div style={{ display:'flex', alignItems:'center', gap:10, flexShrink:0 }}>
                  <span className={`badge ${si.cls}`}>{si.label}</span>
                  {issue.status === 'issued' && (
                    <button className="btn btn-success" style={{ fontSize:12, padding:'8px 16px' }} onClick={() => setReturnModal(issue)}>
                      <Icon name="return" size={13} style={{ stroke:'white', fill:'none' }} />
                      Return
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* ── Issue Modal ── */}
      {issueModal && (
        <Modal title="Issue a Book" onClose={() => setIssueModal(false)}>
          <form onSubmit={handleIssue}>
            <div className="input-group">
              <label className="input-label">Select Book *</label>
              <select className="select" value={form.bookId} onChange={e => setForm(f => ({ ...f, bookId:e.target.value }))} required>
                <option value="">— Choose a book —</option>
                {books.map(b => (
                  <option key={b.id} value={b.id}>
                    {b.title} — {b.author} ({b.available} available)
                  </option>
                ))}
              </select>
              {books.length === 0 && <p style={{ fontSize:11, color:'var(--red)', marginTop:5 }}>⚠ No books available right now</p>}
            </div>
            <div className="input-group">
              <label className="input-label">Select Member *</label>
              <select className="select" value={form.memberId} onChange={e => setForm(f => ({ ...f, memberId:e.target.value }))} required>
                <option value="">— Choose a member —</option>
                {members.map(m => (
                  <option key={m.id} value={m.id}>{m.name} ({m.membershipType})</option>
                ))}
              </select>
            </div>
            <div className="input-group">
              <label className="input-label">Due Date</label>
              <input className="input" type="date" value={form.dueDate} min={new Date().toISOString().split('T')[0]}
                onChange={e => setForm(f => ({ ...f, dueDate:e.target.value }))} />
            </div>
            <div style={{ background:'rgba(255,184,0,0.08)', border:'1px solid rgba(255,184,0,0.15)', borderRadius:10, padding:'10px 14px', marginBottom:4 }}>
              <p style={{ fontSize:12, color:'var(--amber)', margin:0, display:'flex', alignItems:'center', gap:6 }}>
                <Icon name="alert" size={13} style={{ stroke:'var(--amber)', fill:'none' }} />
                Late return fine: ₹2 per day after due date
              </p>
            </div>
            <div className="modal-footer">
              <button type="button" className="btn btn-ghost" onClick={() => setIssueModal(false)}>Cancel</button>
              <button type="submit" className="btn btn-primary" disabled={saving || books.length === 0}>
                {saving ? <span className="spinner" style={{ width:16, height:16 }} /> : 'Issue Book'}
              </button>
            </div>
          </form>
        </Modal>
      )}

      {/* ── Return Confirmation Modal ── */}
      {returnModal && (
        <Modal title="Return Book" onClose={() => setReturnModal(null)}>
          <div style={{ textAlign:'center', padding:'10px 0 20px' }}>
            <div style={{ width:64, height:64, borderRadius:16, background:'rgba(77,144,254,0.1)', border:'1px solid rgba(77,144,254,0.2)', display:'flex', alignItems:'center', justifyContent:'center', margin:'0 auto 16px' }}>
              <Icon name="book" size={28} style={{ stroke:'var(--blue)', fill:'none' }} />
            </div>
            <h3 style={{ fontFamily:'var(--font-d)', fontSize:18, color:'var(--t1)', marginBottom:6 }}>{returnModal.book?.title}</h3>
            <p style={{ color:'var(--t2)', fontSize:14, marginBottom:4 }}>Member: <strong>{returnModal.member?.name}</strong></p>
            <p style={{ color:'var(--t3)', fontSize:13, marginBottom:20 }}>Due date: {returnModal.dueDate}</p>

            {new Date(returnModal.dueDate) < new Date() && (() => {
              const days = Math.ceil((new Date() - new Date(returnModal.dueDate)) / 86400000);
              return (
                <div style={{ background:'rgba(255,77,109,0.08)', border:'1px solid rgba(255,77,109,0.18)', borderRadius:12, padding:16, marginBottom:20 }}>
                  <p style={{ color:'var(--red)', fontWeight:700, fontSize:14, margin:'0 0 4px' }}>
                    ⚠ Overdue by {days} day{days > 1 ? 's' : ''}
                  </p>
                  <p style={{ color:'#fca5a5', fontSize:13, margin:0 }}>
                    Fine to collect: <strong>₹{days * 2}</strong>
                  </p>
                </div>
              );
            })()}
          </div>
          <div className="modal-footer">
            <button className="btn btn-ghost" onClick={() => setReturnModal(null)}>Cancel</button>
            <button className="btn btn-success" disabled={saving} onClick={() => handleReturn(returnModal.id)}>
              {saving ? <span className="spinner" style={{ width:16, height:16 }} /> : (
                <><Icon name="check" size={14} style={{ stroke:'white', fill:'none' }} /> Confirm Return</>
              )}
            </button>
          </div>
        </Modal>
      )}
    </div>
  );
}
