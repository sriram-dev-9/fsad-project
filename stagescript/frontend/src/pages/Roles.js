import React, { useEffect, useState } from 'react';
import { roleAPI, characterAPI, scriptAPI } from '../services/api';
import { useToast } from '../hooks/useToast';
import s from './Roles.module.css';

const ROLE_TYPES = ['LEAD','SUPPORTING','UNDERSTUDY','WALK_ON'];
const ROLE_COLORS = { LEAD:'#8b1a1a', SUPPORTING:'#2a4a6b', UNDERSTUDY:'#2a5c3a', WALK_ON:'#7a6e62' };

function initials(name='?') {
  return name.split(' ').map(w=>w[0]).join('').slice(0,2).toUpperCase();
}

const DEMO_ROLES = [
  { id:1, character:{id:1,name:'Helena',color:'#8b1a1a'}, actor:'Ananya Sharma', scene:'Act I, Scene 1', roleType:'LEAD', notes:'Crimson gown' },
  { id:2, character:{id:2,name:'Lord Demetrius',color:'#2a4a6b'}, actor:'Rohan Kapoor', scene:'Act I, Scene 2', roleType:'LEAD', notes:'Dark velvet cloak' },
  { id:3, character:{id:3,name:'Puck',color:'#2a5c3a'}, actor:'Meera Iyer', scene:'Act II, Scene 1', roleType:'SUPPORTING', notes:'Leaf costume, pointed ears' },
];

export default function Roles() {
  const toast = useToast();
  const [roles, setRoles]         = useState([]);
  const [chars, setChars]         = useState([]);
  const [scripts, setScripts]     = useState([]);
  const [activeScript, setScript] = useState(null);
  const [modal, setModal]         = useState(false);
  const [editing, setEditing]     = useState(null);
  const [loading, setLoading]     = useState(false);

  const blank = { actor:'', scene:'', roleType:'LEAD', notes:'', characterId:'' };
  const [form, setForm] = useState(blank);

  useEffect(() => {
    scriptAPI.getAll()
      .then(r => { setScripts(r.data); if (r.data.length) setScript(r.data[0].id); })
      .catch(() => {});
  }, []);

  useEffect(() => {
    if (!activeScript) return;
    setLoading(true);
    Promise.all([
      roleAPI.getByScript(activeScript),
      characterAPI.getByScript(activeScript),
    ])
      .then(([r, c]) => { setRoles(r.data); setChars(c.data); })
      .catch(() => { setRoles(DEMO_ROLES); setChars(DEMO_ROLES.map(r=>r.character)); })
      .finally(() => setLoading(false));
  }, [activeScript]);

  function openAdd() {
    setEditing(null);
    setForm({ ...blank, characterId: chars[0]?.id || '' });
    setModal(true);
  }

  function openEdit(role) {
    setEditing(role.id);
    setForm({ actor: role.actor, scene: role.scene, roleType: role.roleType,
              notes: role.notes || '', characterId: role.character?.id || '' });
    setModal(true);
  }

  async function save() {
    if (!form.actor.trim() || !form.scene.trim()) { toast('Actor and scene are required', '⚠️'); return; }
    const payload = { actor: form.actor, scene: form.scene, roleType: form.roleType, notes: form.notes };
    try {
      if (editing) {
        const r = await roleAPI.update(editing, payload);
        setRoles(prev => prev.map(ro => ro.id === editing ? r.data : ro));
        toast('Role updated', '✏️');
      } else {
        const r = await roleAPI.create(payload, form.characterId, activeScript);
        setRoles(prev => [...prev, r.data]);
        toast('Role assigned!', '🎪');
      }
    } catch {
      const char = chars.find(c => String(c.id) === String(form.characterId));
      if (editing) {
        setRoles(prev => prev.map(ro => ro.id === editing ? { ...ro, ...payload, character: char } : ro));
        toast('Role updated (demo)', '✏️');
      } else {
        setRoles(prev => [...prev, { id: Date.now(), ...payload, character: char }]);
        toast('Role assigned (demo)', '🎪');
      }
    }
    setModal(false);
  }

  async function remove(id) {
    if (!window.confirm('Remove this role assignment?')) return;
    try { await roleAPI.delete(id); } catch { /* demo */ }
    setRoles(prev => prev.filter(r => r.id !== id));
    toast('Role removed', '🗑️');
  }

  const typeLabel = t => t?.replace(/_/g,' ') || '';

  return (
    <div className={s.page}>
      <div className={s.pageHeader}>
        <div>
          <h1 className={s.title}>Role Assignments</h1>
          <p className={s.sub}>Assign troupe members to characters across scenes</p>
        </div>
        <div className={s.headerActions}>
          {scripts.length > 0 && (
            <select className="form-select" style={{width:'auto'}}
              value={activeScript||''} onChange={e => setScript(Number(e.target.value))}>
              {scripts.map(sc => <option key={sc.id} value={sc.id}>{sc.title}</option>)}
            </select>
          )}
          <button className="btn btn-primary" onClick={openAdd}>+ Assign Role</button>
        </div>
      </div>

      {/* Stats */}
      <div className={s.statsRow}>
        {[
          { n: roles.length,                                   l: 'Total Roles' },
          { n: roles.filter(r=>r.roleType==='LEAD').length,    l: 'Leads' },
          { n: roles.filter(r=>r.roleType==='SUPPORTING').length, l: 'Supporting' },
          { n: new Set(roles.map(r=>r.actor)).size,            l: 'Actors' },
        ].map(s2 => (
          <div key={s2.l} className="stat-card">
            <div className="stat-num">{s2.n}</div>
            <div className="stat-label">{s2.l}</div>
          </div>
        ))}
      </div>

      {/* Table */}
      {loading ? (
        <div className={s.empty}><div className={s.emptyIcon}>⏳</div><p>Loading roles…</p></div>
      ) : (
        <div className={s.tableWrap}>
          <table className={s.table}>
            <thead>
              <tr>
                <th>Character</th><th>Actor / Member</th><th>Scene</th>
                <th>Role Type</th><th>Notes</th><th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {roles.length === 0 ? (
                <tr><td colSpan={6} className={s.empty2}>No roles assigned yet — click "+ Assign Role" to begin.</td></tr>
              ) : roles.map(r => {
                const ch = r.character;
                const tc = ROLE_COLORS[r.roleType] || '#7a6e62';
                return (
                  <tr key={r.id}>
                    <td>
                      <div className={s.charCell}>
                        <div className={s.miniAvatar} style={{background: ch?.color||'#ccc'}}>{initials(ch?.name)}</div>
                        <span>{ch?.name || '—'}</span>
                      </div>
                    </td>
                    <td><strong>{r.actor}</strong></td>
                    <td><span className={s.sceneText}>{r.scene}</span></td>
                    <td>
                      <span className="badge" style={{background:`${tc}22`, color: tc}}>
                        {typeLabel(r.roleType)}
                      </span>
                    </td>
                    <td className={s.notesCell}>{r.notes || <span className={s.noNotes}>—</span>}</td>
                    <td>
                      <div style={{display:'flex',gap:6}}>
                        <button className="btn btn-secondary btn-sm" onClick={() => openEdit(r)}>Edit</button>
                        <button className="btn btn-danger btn-sm" onClick={() => remove(r.id)}>Remove</button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {/* Modal */}
      {modal && (
        <div className="modal-overlay" onClick={e => e.target===e.currentTarget && setModal(false)}>
          <div className="modal">
            <div className="modal-header">
              <div className="modal-title">{editing ? 'Edit Role' : 'Assign Role'}</div>
              <button className="modal-close" onClick={() => setModal(false)}>×</button>
            </div>
            <div className="modal-body">
              {!editing && (
                <div className="form-group">
                  <label className="form-label">Character</label>
                  <select className="form-select" value={form.characterId}
                    onChange={e => setForm(f=>({...f, characterId: e.target.value}))}>
                    {chars.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                  </select>
                </div>
              )}
              <div className="form-row">
                <div className="form-group">
                  <label className="form-label">Actor *</label>
                  <input className="form-input" value={form.actor}
                    onChange={e => setForm(f=>({...f, actor: e.target.value}))}
                    placeholder="Full name" />
                </div>
                <div className="form-group">
                  <label className="form-label">Scene *</label>
                  <input className="form-input" value={form.scene}
                    onChange={e => setForm(f=>({...f, scene: e.target.value}))}
                    placeholder="Act I, Scene 1" />
                </div>
              </div>
              <div className="form-group">
                <label className="form-label">Role Type</label>
                <select className="form-select" value={form.roleType}
                  onChange={e => setForm(f=>({...f, roleType: e.target.value}))}>
                  {ROLE_TYPES.map(t => <option key={t} value={t}>{typeLabel(t)}</option>)}
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">Notes</label>
                <textarea className="form-textarea" value={form.notes}
                  onChange={e => setForm(f=>({...f, notes: e.target.value}))}
                  placeholder="Costume, blocking, special instructions…" />
              </div>
            </div>
            <div className="modal-footer">
              <button className="btn btn-secondary" onClick={() => setModal(false)}>Cancel</button>
              <button className="btn btn-primary" onClick={save}>Save</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
