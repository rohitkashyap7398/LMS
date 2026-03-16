import { useState, useEffect, useCallback } from 'react';
import api from '../utils/api';
import Icon from '../components/Icon';
import Modal from '../components/Modal';
import toast from 'react-hot-toast';

const GENRES = ['Fiction','Non-Fiction','Technology','Science','History','Biography','Fantasy','Mystery','Romance','Self-Help','Business','Philosophy','Dystopian','General'];
const GENRE_COLORS = { Fiction:'#4d90fe', Technology:'#8b6dff', Fantasy:'#00e5a0', Dystopian:'#ff4d6d', 'Self-Help':'#00d4ff', Business:'#ffb800', Philosophy:'#f472b6', Default:'#4d90fe' };

const EMPTY = { title:'', author:'', isbn:'', genre:'General', total:1, year:new Date().getFullYear() };

export default function Books() {
  const [books, setBooks]     = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch]   = useState('');
  const [genre, setGenre]     = useState('');
  const [modal, setModal]     = useState(null); // null | 'add' | book-obj
  const [form, setForm]       = useState(EMPTY);
  const [saving, setSaving]   = useState(false);

  const fetch = useCallback(async () => {
    try {
      const p = {};
      if (search) p.search = search;
      if (genre)  p.genre  = genre;
      const { data } = await api.get('/books', { params: p });
      setBooks(data);
    } catch { toast.error('Failed to load books'); }
    finally { setLoading(false); }
  }, [search, genre]);

  useEffect(() => { fetch(); }, [fetch]);

  const openAdd  = () => { setForm(EMPTY); setModal('add'); };
  const openEdit = b  => { setForm({ title:b.title, author:b.author, isbn:b.isbn, genre:b.genre, total:b.total, year:b.year }); setModal(b); };
  const set = k => e => setForm(f => ({ ...f, [k]: e.target.value }));

  const submit = async e => {
    e.preventDefault(); setSaving(true);
    try {
      if (modal === 'add') { await api.post('/books', { ...form, total:+form.total, year:+form.year }); toast.success('Book added! 📚'); }
      else                 { await api.put(`/books/${modal.id}`, { ...form, total:+form.total, year:+form.year }); toast.success('Book updated! ✅'); }
      setModal(null); fetch();
    } catch(err) { toast.error(err.response?.data?.message || 'Error'); }
    finally { setSaving(false); }
  };

  const del = async (id, title) => {
    if (!window.confirm(`Delete "${title}"? This cannot be undone.`)) return;
    try { await api.delete(`/books/${id}`); toast.success('Book deleted'); fetch(); }
    catch { toast.error('Failed to delete book'); }
  };

  const availColor = b => {
    const p = b.available / b.total;
    return p === 0 ? 'var(--red)' : p < 0.4 ? 'var(--amber)' : 'var(--green)';
  };

  return (
    <div style={{ padding:32, fontFamily:'var(--font-b)', animation:'fadeIn 0.4s ease' }}>

      {/* Header */}
      <div style={{ display:'flex', justifyContent:'space-between', alignItems:'flex-start', marginBottom:28, flexWrap:'wrap', gap:14 }}>
        <div>
          <h1 style={{ fontFamily:'var(--font-d)', fontSize:26, fontWeight:800, color:'var(--t1)', letterSpacing:'-0.5px', margin:0 }}>Books Catalog</h1>
          <p style={{ color:'var(--t3)', fontSize:13, marginTop:5 }}>{books.length} books in library</p>
        </div>
        <button className="btn btn-primary" onClick={openAdd}>
          <Icon name="plus" size={15} style={{ stroke:'white', fill:'none' }} />
          Add Book
        </button>
      </div>

      {/* Filters */}
      <div style={{ display:'flex', gap:10, marginBottom:24, flexWrap:'wrap' }}>
        <div className="search-wrap" style={{ flex:1, minWidth:240 }}>
          <Icon name="search" size={16} style={{ stroke:'var(--t3)', fill:'none', position:'absolute', left:12, top:'50%', transform:'translateY(-50%)' }} />
          <input className="input" style={{ paddingLeft:38 }} placeholder="Search by title, author or ISBN…" value={search} onChange={e => setSearch(e.target.value)} />
        </div>
        <select className="select" style={{ minWidth:150 }} value={genre} onChange={e => setGenre(e.target.value)}>
          <option value="">All Genres</option>
          {GENRES.map(g => <option key={g}>{g}</option>)}
        </select>
      </div>

      {/* Grid */}
      {loading ? (
        <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fill,minmax(280px,1fr))', gap:14 }}>
          {[...Array(6)].map((_,i) => <div key={i} className="skeleton" style={{ height:220 }} />)}
        </div>
      ) : books.length === 0 ? (
        <div className="empty-state card" style={{ padding:60 }}>
          <Icon name="book" size={52} style={{ stroke:'var(--t3)', fill:'none', strokeWidth:1.5 }} />
          <h3>No books found</h3>
          <p>Try a different search or add a new book</p>
        </div>
      ) : (
        <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fill,minmax(280px,1fr))', gap:14 }}>
          {books.map((b, idx) => {
            const gc = GENRE_COLORS[b.genre] || GENRE_COLORS.Default;
            const avail = availColor(b);
            const pct = Math.round((b.available / b.total) * 100);
            return (
              <div key={b.id} className="card" style={{ padding:20, animation:`fadeUp 0.5s ${idx*0.04}s ease both` }}
                onMouseEnter={e => e.currentTarget.style.transform='translateY(-3px)'}
                onMouseLeave={e => e.currentTarget.style.transform='translateY(0)'}
              >
                <div style={{ display:'flex', justifyContent:'space-between', alignItems:'flex-start', marginBottom:12 }}>
                  <span className="badge" style={{ background:`${gc}15`, color:gc, border:`1px solid ${gc}30`, fontSize:10 }}>{b.genre}</span>
                  <span style={{ fontSize:11, color:'var(--t3)' }}>{b.year}</span>
                </div>
                <h3 style={{ fontSize:15, fontWeight:700, color:'var(--t1)', marginBottom:4, lineHeight:1.3 }}>{b.title}</h3>
                <p style={{ fontSize:12, color:'var(--t2)', marginBottom:3 }}>by {b.author}</p>
                <p style={{ fontSize:10, color:'var(--t3)', fontFamily:'monospace', marginBottom:14 }}>ISBN: {b.isbn}</p>

                {/* Availability */}
                <div>
                  <div style={{ display:'flex', justifyContent:'space-between', fontSize:11, marginBottom:5 }}>
                    <span style={{ color:'var(--t3)' }}>Availability</span>
                    <span style={{ color:avail, fontWeight:700 }}>{b.available}/{b.total} copies</span>
                  </div>
                  <div style={{ height:5, background:'var(--b1)', borderRadius:3, overflow:'hidden', marginBottom:14 }}>
                    <div style={{ height:'100%', width:`${pct}%`, background:avail, borderRadius:3, transition:'width 0.6s ease' }} />
                  </div>
                </div>

                <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:7 }}>
                  <button className="btn btn-ghost" style={{ fontSize:12, padding:'8px' }} onClick={() => openEdit(b)}>
                    <Icon name="edit" size={13} style={{ stroke:'currentColor', fill:'none' }} /> Edit
                  </button>
                  <button className="btn btn-danger" style={{ fontSize:12, padding:'8px' }} onClick={() => del(b.id, b.title)}>
                    <Icon name="trash" size={13} style={{ stroke:'currentColor', fill:'none' }} /> Delete
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Modal */}
      {modal && (
        <Modal title={modal === 'add' ? 'Add New Book' : `Edit — ${modal.title}`} onClose={() => setModal(null)}>
          <form onSubmit={submit}>
            <div className="input-group">
              <label className="input-label">Book Title *</label>
              <input className="input" placeholder="e.g. The Great Gatsby" value={form.title} onChange={set('title')} required />
            </div>
            <div className="input-group">
              <label className="input-label">Author *</label>
              <input className="input" placeholder="Author's full name" value={form.author} onChange={set('author')} required />
            </div>
            <div className="input-group">
              <label className="input-label">ISBN *</label>
              <input className="input" placeholder="ISBN number" value={form.isbn} onChange={set('isbn')} required />
            </div>
            <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:12 }}>
              <div className="input-group">
                <label className="input-label">Genre</label>
                <select className="select" value={form.genre} onChange={set('genre')}>
                  {GENRES.map(g => <option key={g}>{g}</option>)}
                </select>
              </div>
              <div className="input-group">
                <label className="input-label">Year</label>
                <input className="input" type="number" min="1800" max={new Date().getFullYear()} value={form.year} onChange={set('year')} />
              </div>
            </div>
            <div className="input-group">
              <label className="input-label">Total Copies</label>
              <input className="input" type="number" min="1" value={form.total} onChange={set('total')} />
            </div>
            <div className="modal-footer">
              <button type="button" className="btn btn-ghost" onClick={() => setModal(null)}>Cancel</button>
              <button type="submit" className="btn btn-primary" disabled={saving}>
                {saving ? <span className="spinner" style={{ width:16, height:16 }} /> : (modal === 'add' ? 'Add Book' : 'Save Changes')}
              </button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
}
