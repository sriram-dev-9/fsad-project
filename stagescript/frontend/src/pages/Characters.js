import React, { useEffect, useState } from 'react';
import { characterAPI, scriptAPI } from '../services/api';
import { useToast } from '../hooks/useToast';
import s from './Characters.module.css';

const COLORS = ['#8b1a1a','#2a4a6b','#2a5c3a','#4a2a6b','#c9a84c',
                '#b05a12','#1a5c5c','#5c3a1a','#5c1a5c','#1a3a5c'];
const TYPES  = ['PROTAGONIST','ANTAGONIST','SUPPORTING','COMIC_RELIEF','NARRATOR','MINOR'];

function initials(name) {
  return (name || '?').split(' ').map(w => w[0]).join('').slice(0,2).toUpperCase();
}

export default function Characters({ scriptId }) {
  const toast = useToast();
  const [chars, setChars]       = useState([]);
  const [scripts, setScripts]   = useState([]);
  const [activeScript, setActiveScript] = useState(scriptId || null);
  const [modal, setModal]       = useState(false);
  const [editing, setEditing]   = useState(null);
  const [loading, setLoading]   = useState(false);

  const blank = { name:'', type:'PROTAGONIST', description:'', actor:'', firstAppearance:'', color: COLORS[0] };
  const [form, setForm] = useState(blank);

  // Load scripts & characters
  useEffect(() => {
    scriptAPI.getAll()
      .then(r => {
        setScripts(r.data);
        if (!activeScript && r.data.length) setActiveScript(r.data[0].id);
      })
      .catch(() => toast('Could not reach backend — showing demo data', '⚠️'));
  }, []);

  useEffect(() => {
    if (!activeScript) return;
    setLoading(true);
    characterAPI.getByScript(activeScript)
      .then(r => setChars(r.data))
      .catch(() => {
        // Fall back to demo data if backend not running
        setChars([
          { id:1, name:'Helena', type:'PROTAGONIST', color:'#8b1a1a', actor:'Ananya Sharma', firstAppearance:'Act I, Scene 1', description:'A fierce young noblewoman driven by unrequited love.' },
          { id:2, name:'Lord Demetrius', type:'ANTAGONIST', color:'#2a4a6b', actor:'Rohan Kapoor', firstAppearance:'Act I, Scene 2', description:'Calculating and ambitious, he seeks power at any cost.' },
          { id:3, name:'Puck', type:'COMIC_RELIEF', color:'#2a5c3a', actor:'Meera Iyer', firstAppearance:'Act II, Scene 1', description:'A mischievous sprite who causes delightful chaos.' },
        ]);
      })
      .finally(() => setLoading(false));
  }, [activeScript]);

  function openAdd() {
    setEditing(null);
    setForm({ ...blank });
    setModal(true);
  }

  function openEdit(ch) {
    setEditing(ch.id);
    setForm({ name: ch.name, type: ch.type, description: ch.description || '',
              actor: ch.actor || '', firstAppearance: ch.firstAppearance || '',
              color: ch.color || COLORS[0] });
    setModal(true);
  }

  async function save() {
    if (!form.name.trim()) { toast('Name is required', '⚠️'); return; }
    try {
      if (editing) {
        const r = await characterAPI.update(editing, form);
        setChars(prev => prev.map(c => c.id === editing ? r.data : c));
        toast('Character updated', '✏️');
      } else {
        const r = await characterAPI.create(form, activeScript);
        setChars(prev => [...prev, r.data]);
        toast('Character added: ' + form.name, '🎭');
      }
    } catch {
      // Demo mode — mutate local state
      if (editing) {
        setChars(prev => prev.map(c => c.id === editing ? { ...c, ...form } : c));
        toast('Character updated (demo)', '✏️');
      } else {
        setChars(prev => [...prev, { id: Date.now(), ...form }]);
        toast('Character added (demo)', '🎭');
      }
    }
    setModal(false);
  }

  async function remove(id, name) {
    if (!window.confirm(`Delete "${name}"?`)) return;
    try {
      await characterAPI.delete(id);
    } catch { /* demo */ }
    setChars(prev => prev.filter(c => c.id !== id));
    toast('Character deleted', '🗑️');
  }

  const typeLabel = t => t.replace(/_/g,' ');

  return (
    <div className={s.page}>
      {/* Header row */}
      <div className={s.pageHeader}>
        <div>
          <h1 className={s.title}>Character Registry</h1>
          <p className={s.sub}>Manage all characters in your production</p>
        </div>
        <div className={s.headerActions}>
          {scripts.length > 0 && (
            <select className="form-select" style={{width:'auto'}}
              value={activeScript || ''} onChange={e => setActiveScript(Number(e.target.value))}>
              {scripts.map(sc => <option key={sc.id} value={sc.id}>{sc.title}</option>)}
            </select>
          )}
          <button className="btn btn-primary" onClick={openAdd}>+ Add Character</button>
        </div>
      </div>

      {/* Stats */}
      <div className={s.statsRow}>
        {[
          { n: chars.length,                                    l: 'Total' },
          { n: chars.filter(c=>c.type==='PROTAGONIST').length,  l: 'Protagonists' },
          { n: chars.filter(c=>c.type==='ANTAGONIST').length,   l: 'Antagonists' },
          { n: chars.filter(c=>c.actor).length,                 l: 'Cast' },
        ].map(s2 => (
          <div key={s2.l} className="stat-card">
            <div className="stat-num">{s2.n}</div>
            <div className="stat-label">{s2.l}</div>
          </div>
        ))}
      </div>

      {/* Grid */}
      {loading ? (
        <div className={s.empty}><div className={s.emptyIcon}>⏳</div><p>Loading characters…</p></div>
      ) : chars.length === 0 ? (
        <div className={s.empty}>
          <div className={s.emptyIcon}>🎭</div>
          <h3>No Characters Yet</h3>
          <p>Add your first character to begin casting your play.</p>
          <button className="btn btn-primary" style={{marginTop:16}} onClick={openAdd}>+ Add Character</button>
        </div>
      ) : (
        <div className={s.grid}>
          {chars.map(ch => (
            <div key={ch.id} className={s.card}>
              <div className={s.cardTop}>
                <div className={s.avatar} style={{background: ch.color}}>{initials(ch.name)}</div>
                <div>
                  <div className={s.charName}>{ch.name}</div>
                  <div className={s.charType}>{typeLabel(ch.type)}</div>
                  {ch.actor && <div className={s.charActor}>🎬 {ch.actor}</div>}
                </div>
              </div>
              {ch.description && <div className={s.cardDesc}>{ch.description}</div>}
              <div className={s.cardFooter}>
                <button className="btn btn-secondary btn-sm" onClick={() => openEdit(ch)}>✏️ Edit</button>
                <button className="btn btn-danger btn-sm" onClick={() => remove(ch.id, ch.name)}>Delete</button>
                {ch.firstAppearance && (
                  <span className={s.appears}>🎬 {ch.firstAppearance}</span>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Modal */}
      {modal && (
        <div className="modal-overlay" onClick={e => e.target === e.currentTarget && setModal(false)}>
          <div className="modal">
            <div className="modal-header">
              <div className="modal-title">{editing ? 'Edit Character' : 'Add Character'}</div>
              <button className="modal-close" onClick={() => setModal(false)}>×</button>
            </div>
            <div className="modal-body">
              <div className="form-row">
                <div className="form-group">
                  <label className="form-label">Name *</label>
                  <input className="form-input" value={form.name}
                    onChange={e => setForm(f=>({...f, name: e.target.value}))}
                    placeholder="e.g. Lady Macbeth" />
                </div>
                <div className="form-group">
                  <label className="form-label">Type</label>
                  <select className="form-select" value={form.type}
                    onChange={e => setForm(f=>({...f, type: e.target.value}))}>
                    {TYPES.map(t => <option key={t} value={t}>{typeLabel(t)}</option>)}
                  </select>
                </div>
              </div>
              <div className="form-group">
                <label className="form-label">Description</label>
                <textarea className="form-textarea" value={form.description}
                  onChange={e => setForm(f=>({...f, description: e.target.value}))}
                  placeholder="Personality, motivations, arc…" />
              </div>
              <div className="form-row">
                <div className="form-group">
                  <label className="form-label">Actor</label>
                  <input className="form-input" value={form.actor}
                    onChange={e => setForm(f=>({...f, actor: e.target.value}))}
                    placeholder="Actor's name" />
                </div>
                <div className="form-group">
                  <label className="form-label">First Appearance</label>
                  <input className="form-input" value={form.firstAppearance}
                    onChange={e => setForm(f=>({...f, firstAppearance: e.target.value}))}
                    placeholder="Act I, Scene 1" />
                </div>
              </div>
              <div className="form-group">
                <label className="form-label">Colour</label>
                <div className="color-row">
                  {COLORS.map(c => (
                    <div key={c} className={`color-swatch${form.color===c?' selected':''}`}
                      style={{background:c}} onClick={() => setForm(f=>({...f, color:c}))} />
                  ))}
                </div>
              </div>
            </div>
            <div className="modal-footer">
              <button className="btn btn-secondary" onClick={() => setModal(false)}>Cancel</button>
              <button className="btn btn-primary" onClick={save}>Save Character</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
