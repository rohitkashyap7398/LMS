import { useState, useEffect, useCallback } from 'react';
import api from '../utils/api';
import Icon from '../components/Icon';
import Modal from '../components/Modal';
import toast from 'react-hot-toast';

const TYPES = ['Standard', 'Premium', 'Student', 'Senior'];
const TYPE_COLORS = { Premium:'#ffb800', Standard:'#4d90fe', Student:'#00e5a0', Senior:'#8b6dff' };
const AVATAR_GRADIENTS = [
  'linear-gradient(135deg,#4d90fe,#00d4ff)',
  'linear-gradient(135deg,#00e5a0,#00d4ff)',
  'linear-gradient(135deg,#ffb800,#f97316)',
  'linear-gradient(135deg,#8b6dff,#f472b6)',
  'linear-gradient(135deg,#ff4d6d,#ff8c42)',
  'linear-gradient(135deg,#00d4ff,#8b6dff)',
];
const EMPTY = { name:'', email:'', phone:'', membershipType:'Standard' };

export default function Members() {
  const [members, setMembers]   = useState([]);
  const [loading, setLoading]   = useState(true);
  const [search, setSearch]     = useState('');
  const [modal, setModal]       = useState(null);
  const [form, setForm]         = useState(EMPTY);
  const [saving, setSaving]     = useState(false);

  const fetch = useCallback(async () => {
    try {
      const { data } = await api.get('/members', { params: search ? { search } : {} });
      setMembers(data);
    } catch { toast.error('Failed to load members'); }
    finally { setLoading(false); }
  }, [search]);

  useEffect(() => { fetch(); }, [fetch]);

  const openAdd  = () => { setForm(EMPTY); setModal('add'); };
  const openEdit = m  => { setForm({ name:m.name, email:m.email, phone:m.phone||'', membershipType:m.membershipType }); setModal(m); };
  const set = k => e => setForm(f => ({ ...f, [k]: e.target.value }));

  const submit = async e => {
    e.preventDefault(); setSaving(true);
    try {
      if (modal === 'add') { await api.post('/members', form); toast.success('Member added! 👤'); }
      else                 { await api.put(`/members/${modal.id}`, form); toast.success('Member updated! ✅'); }
      setModal(null); fetch();
    } catch(err) { toast.error(err.response?.data?.message || 'Error'); }
    finally { setSaving(false); }
  };

  const del = async (id, name) => {
    if (!window.confirm(`Remove "${name}" from the library?`)) return;
    try { await api.delete(`/members/${id}`); toast.success('Member removed'); fetch(); }
    catch { toast.error('Failed to remove member'); }
  };

  const toggleStatus = async m => {
    try {
      await api.put(`/members/${m.id}`, { status: m.status === 'active' ? 'inactive' : 'active' });
      toast.success('Status updated');
      fetch();
    } catch { toast.error('Failed to update status'); }
  };

  return (
    <div style={{ padding:32, fontFamily:'var(--font-b)', animation:'fadeIn 0.4s ease' }}>

      {/* Header */}
      <div style={{ display:'flex', justifyContent:'space-between', alignItems:'flex-start', marginBottom:28, flexWrap:'wrap', gap:14 }}>
        <div>
          <h1 style={{ fontFamily:'var(--font-d)', fontSize:26, fontWeight:800, color:'var(--t1)', letterSpacing:'-0.5px', margin:0 }}>Members</h1>
          <p style={{ color:'var(--t3)', fontSize:13, marginTop:5 }}>{members.length} registered members</p>
        </div>
        <button className="btn btn-success" onClick={openAdd}>
          <Icon name="plus" size={15} style={{ stroke:'white', fill:'none' }} />
          Add Member
        </button>
      </div>

      {/* Search */}
      <div style={{ display:'flex', gap:10, marginBottom:24, flexWrap:'wrap' }}>
        <div className="search-wrap" style={{ flex:1, minWidth:240 }}>
          <Icon name="search" size={16} style={{ stroke:'var(--t3)', fill:'none', position:'absolute', left:12, top:'50%', transform:'translateY(-50%)' }} />
          <input className="input" style={{ paddingLeft:38 }} placeholder="Search by name, email or phone…" value={search} onChange={e => setSearch(e.target.value)} />
        </div>
        <select className="select" style={{ minWidth:150 }} onChange={e => {}} >
          <option>All Types</option>
          {TYPES.map(t => <option key={t}>{t}</option>)}
        </select>
      </div>

      {/* Grid */}
      {loading ? (
        <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fill,minmax(300px,1fr))', gap:14 }}>
          {[...Array(4)].map((_,i) => <div key={i} className="skeleton" style={{ height:240 }} />)}
        </div>
      ) : members.length === 0 ? (
        <div className="empty-state card" style={{ padding:60 }}>
          <Icon name="users" size={52} style={{ stroke:'var(--t3)', fill:'none', strokeWidth:1.5 }} />
          <h3>No members found</h3>
          <p>Add your first library member to get started</p>
        </div>
      ) : (
        <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fill,minmax(300px,1fr))', gap:14 }}>
          {members.map((m, idx) => {
            const tc = TYPE_COLORS[m.membershipType] || '#4d90fe';
            const grad = AVATAR_GRADIENTS[idx % AVATAR_GRADIENTS.length];
            return (
              <div key={m.id} className="card" style={{ padding:22, animation:`fadeUp 0.5s ${idx*0.05}s ease both` }}
                onMouseEnter={e => e.currentTarget.style.transform='translateY(-3px)'}
                onMouseLeave={e => e.currentTarget.style.transform='translateY(0)'}
              >
                {/* Header */}
                <div style={{ display:'flex', alignItems:'center', gap:14, marginBottom:18 }}>
                  <div style={{ width:48, height:48, borderRadius:13, background:grad, display:'flex', alignItems:'center', justifyContent:'center', color:'white', fontWeight:800, fontSize:20, flexShrink:0, boxShadow:`0 4px 14px ${grad.includes('4d90fe') ? 'rgba(77,144,254,0.3)' : 'rgba(0,0,0,0.2)'}` }}>
                    {m.name.charAt(0).toUpperCase()}
                  </div>
                  <div style={{ flex:1, minWidth:0 }}>
                    <div style={{ fontWeight:700, fontSize:15, color:'var(--t1)', overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap' }}>{m.name}</div>
                    <div style={{ fontSize:11, color:'var(--t3)', overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap', marginTop:2 }}>{m.email}</div>
                  </div>
                  <span className="badge" style={{ background:`${tc}15`, color:tc, border:`1px solid ${tc}30`, fontSize:10, flexShrink:0 }}>
                    {m.membershipType}
                  </span>
                </div>

                {/* Info Grid */}
                <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:8, marginBottom:16 }}>
                  {[
                    { label:'PHONE',  value: m.phone || '—' },
                    { label:'JOINED', value: m.joinDate },
                  ].map(({ label, value }) => (
                    <div key={label} style={{ background:'var(--bg1)', borderRadius:9, padding:'10px 12px' }}>
                      <div style={{ fontSize:10, color:'var(--t3)', textTransform:'uppercase', letterSpacing:'0.07em', marginBottom:3 }}>{label}</div>
                      <div style={{ fontSize:12, color:'var(--t2)', fontWeight:500 }}>{value}</div>
                    </div>
                  ))}
                </div>

                {/* Actions */}
                <div style={{ display:'flex', gap:7, alignItems:'center' }}>
                  <button onClick={() => toggleStatus(m)} style={{
                    padding:'7px 12px', borderRadius:8, border:'none', cursor:'pointer',
                    background: m.status === 'active' ? 'rgba(0,229,160,0.12)' : 'rgba(255,77,109,0.1)',
                    color: m.status === 'active' ? 'var(--green)' : 'var(--red)',
                    fontSize:11, fontWeight:700, fontFamily:'var(--font-b)',
                    border: `1px solid ${m.status === 'active' ? 'rgba(0,229,160,0.2)' : 'rgba(255,77,109,0.2)'}`,
                    transition:'all .2s', flexShrink:0,
                  }}>
                    {m.status === 'active' ? '● Active' : '○ Inactive'}
                  </button>
                  <button className="btn btn-ghost" style={{ flex:1, fontSize:12, padding:'8px' }} onClick={() => openEdit(m)}>
                    <Icon name="edit" size={13} style={{ stroke:'currentColor', fill:'none' }} /> Edit
                  </button>
                  <button className="btn btn-danger" style={{ flex:1, fontSize:12, padding:'8px' }} onClick={() => del(m.id, m.name)}>
                    <Icon name="trash" size={13} style={{ stroke:'currentColor', fill:'none' }} /> Remove
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Modal */}
      {modal && (
        <Modal title={modal === 'add' ? 'Add New Member' : `Edit — ${modal.name}`} onClose={() => setModal(null)}>
          <form onSubmit={submit}>
            <div className="input-group">
              <label className="input-label">Full Name *</label>
              <input className="input" placeholder="Member's full name" value={form.name} onChange={set('name')} required />
            </div>
            <div className="input-group">
              <label className="input-label">Email Address *</label>
              <input className="input" type="email" placeholder="email@example.com" value={form.email} onChange={set('email')} required />
            </div>
            <div className="input-group">
              <label className="input-label">Phone Number</label>
              <input className="input" type="tel" placeholder="10-digit mobile number" value={form.phone} onChange={set('phone')} />
            </div>
            <div className="input-group">
              <label className="input-label">Membership Type</label>
              <select className="select" value={form.membershipType} onChange={set('membershipType')}>
                {TYPES.map(t => <option key={t}>{t}</option>)}
              </select>
            </div>
            <div className="modal-footer">
              <button type="button" className="btn btn-ghost" onClick={() => setModal(null)}>Cancel</button>
              <button type="submit" className="btn btn-success" disabled={saving}>
                {saving ? <span className="spinner" style={{ width:16, height:16 }} /> : (modal === 'add' ? 'Add Member' : 'Save Changes')}
              </button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
}
