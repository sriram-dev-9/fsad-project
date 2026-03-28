import React, { useEffect, useState, useRef } from 'react';
import { scriptAPI, characterAPI } from '../services/api';
import { useToast } from '../hooks/useToast';
import s from './Editor.module.css';

const DEMO_CHARS = [
  { id:1, name:'Helena',        color:'#8b1a1a' },
  { id:2, name:'Lord Demetrius',color:'#2a4a6b' },
  { id:3, name:'Puck',          color:'#2a5c3a' },
];

const DEMO_BLOCKS = [
  { type:'scene',     id:'s1', label:'Act I · Scene 1', note:'The Palace Gardens at Dawn' },
  { type:'direction', id:'d1', text:'The stage is shrouded in mist. HELENA paces nervously among rose bushes.' },
  { type:'dialogue',  id:'l1', charId:1, text:"I know not where my heart has fled — only that it follows him through thorn and stone.", direction:'(pressing hands to chest)' },
  { type:'dialogue',  id:'l2', charId:3, text:"Ha! The foolish heart is its own best tormentor. Shall I help, my lady... or hinder?", direction:'(emerges from behind a hedge, grinning)' },
  { type:'scene',     id:'s2', label:'Act I · Scene 2', note:'The Court Antechamber' },
  { type:'direction', id:'d2', text:'LORD DEMETRIUS strides in, flanked by two guards. He dismisses them with a wave.' },
  { type:'dialogue',  id:'l3', charId:2, text:"The King grows weak. By nightfall, this court shall bow to a new name.", direction:'(checks over shoulder, voice low)' },
];

function initials(name='?') {
  return name.split(' ').map(w=>w[0]).join('').slice(0,2).toUpperCase();
}

export default function Editor() {
  const toast = useToast();
  const [scripts, setScripts]       = useState([]);
  const [active, setActive]         = useState(null);
  const [chars, setChars]           = useState(DEMO_CHARS);
  const [blocks, setBlocks]         = useState(DEMO_BLOCKS);
  const [inlineEdit, setInlineEdit] = useState(null);
  const [dlgModal, setDlgModal]     = useState(false);
  const [dlgForm, setDlgForm]       = useState({ charId:'', text:'', direction:'' });
  const paperRef = useRef();

  useEffect(() => {
    scriptAPI.getAll()
      .then(r => {
        setScripts(r.data);
        if (r.data.length) loadScript(r.data[0]);
      })
      .catch(() => {/* stay demo */});
  }, []);

  function loadScript(sc) {
    setActive(sc);
    characterAPI.getByScript(sc.id)
      .then(r => setChars(r.data.length ? r.data : DEMO_CHARS))
      .catch(() => setChars(DEMO_CHARS));
    // In a real app, fetch blocks from backend too
  }

  const wordCount = blocks
    .filter(b => b.type !== 'scene')
    .reduce((acc, b) => acc + (b.text || '').split(/\s+/).filter(Boolean).length, 0);

  /* ── Add blocks ── */
  function addScene() {
    const label = window.prompt('Scene label (e.g. Act II · Scene 1):');
    if (!label) return;
    const note = window.prompt('Setting:') || '';
    setBlocks(b => [...b, { type:'scene', id:'sc'+Date.now(), label, note }]);
    toast('Scene added', '🎬');
  }

  function addDirection() {
    const text = window.prompt('Stage direction:');
    if (!text) return;
    setBlocks(b => [...b, { type:'direction', id:'dir'+Date.now(), text }]);
    toast('Direction added', '📌');
  }

  function openDlgModal() {
    if (!chars.length) { toast('Add characters first', '⚠️'); return; }
    setDlgForm({ charId: String(chars[0].id), text:'', direction:'' });
    setDlgModal(true);
  }

  function addDialogue() {
    if (!dlgForm.text.trim()) { toast('Please enter a line', '⚠️'); return; }
    setBlocks(b => [...b, {
      type:'dialogue', id:'dl'+Date.now(),
      charId: Number(dlgForm.charId),
      text: dlgForm.text,
      direction: dlgForm.direction,
    }]);
    setDlgModal(false);
    toast('Dialogue added', '💬');
  }

  /* ── Inline edit ── */
  function startEdit(id) {
    const block = blocks.find(b => b.id === id);
    if (!block || block.type === 'scene') return;
    setInlineEdit({ id, text: block.text });
  }

  function commitEdit() {
    if (!inlineEdit) return;
    setBlocks(b => b.map(bl => bl.id === inlineEdit.id ? { ...bl, text: inlineEdit.text } : bl));
    setInlineEdit(null);
    toast('Line updated', '✏️');
  }

  /* ── Save ── */
  async function saveScript() {
    if (!active) return;
    const content = blocks.map(b => {
      if (b.type==='scene') return `[${b.label} — ${b.note}]`;
      if (b.type==='direction') return `(${b.text})`;
      const ch = chars.find(c=>c.id===b.charId);
      return `${ch?.name?.toUpperCase()}: ${b.text}`;
    }).join('\n');
    try {
      await scriptAPI.update(active.id, { ...active, content });
      toast('Script saved', '💾');
    } catch { toast('Saved locally (demo)', '💾'); }
  }

  /* ── Export ── */
  function exportTxt() {
    let out = (active?.title || 'Script') + '\n\n';
    blocks.forEach(b => {
      if (b.type==='scene')     out += `\n\n[ ${b.label} — ${b.note} ]\n\n`;
      else if (b.type==='direction') out += `  (${b.text})\n`;
      else { const ch=chars.find(c=>c.id===b.charId); out+=`${ch?.name?.toUpperCase()||'?'}:\n  ${b.text}\n\n`; }
    });
    const a = document.createElement('a');
    a.href = 'data:text/plain;charset=utf-8,'+encodeURIComponent(out);
    a.download = (active?.title||'script').replace(/\s+/g,'_')+'.txt';
    a.click();
    toast('Exported as .txt', '📄');
  }

  /* ── Render blocks ── */
  let sceneIdx = 0;
  const scenes = blocks.filter(b => b.type==='scene');

  return (
    <div className={s.wrap}>

      {/* Toolbar */}
      <div className={s.toolbar}>
        <div className={s.tGroup}>
          {scripts.length > 0 && (
            <select className="form-select" style={{width:'auto',fontSize:'0.8rem'}}
              value={active?.id||''} onChange={e => {
                const sc = scripts.find(x=>x.id===Number(e.target.value));
                if (sc) loadScript(sc);
              }}>
              {scripts.map(sc => <option key={sc.id} value={sc.id}>{sc.title}</option>)}
            </select>
          )}
        </div>
        <div className={s.tGroup}>
          <button className={s.tBtn} onClick={addScene}>+ Scene</button>
          <button className={s.tBtn} onClick={addDirection}>+ Direction</button>
          <button className={s.tBtn} onClick={openDlgModal}>+ Dialogue</button>
        </div>
        <div className={s.tGroup}>
          <button className={`${s.tBtn} ${s.primary}`} onClick={saveScript}>💾 Save</button>
          <button className={s.tBtn} onClick={exportTxt}>📄 Export</button>
        </div>
        <span className={s.wordCount}>{wordCount} words</span>
      </div>

      {/* Body */}
      <div className={s.body}>

        {/* Paper */}
        <div className={s.paper} ref={paperRef}>
          <div className={s.titleArea}>
            <h1>{active?.title || "A Midsummer's Dream"}</h1>
            <p>{active ? `${active.genre || 'Drama'} · ${active.numActs||1} Acts` : 'Written by the Troupe · Act I'}</p>
          </div>

          {blocks.map(block => {
            if (block.type === 'scene') {
              sceneIdx++;
              return (
                <div key={block.id} id={'blk-'+block.id} className={s.sceneHeading}>
                  <span className={s.sceneBadge}>SCENE {sceneIdx}</span>
                  {block.label}
                  <span className={s.sceneNote}>{block.note}</span>
                </div>
              );
            }
            if (block.type === 'direction') {
              if (inlineEdit?.id === block.id) {
                return (
                  <textarea key={block.id} className={s.inlineTextarea}
                    value={inlineEdit.text}
                    onChange={e => setInlineEdit(ie=>({...ie, text: e.target.value}))}
                    onBlur={commitEdit}
                    autoFocus />
                );
              }
              return (
                <div key={block.id} className={s.direction} onClick={() => startEdit(block.id)}>
                  {block.text}
                </div>
              );
            }
            if (block.type === 'dialogue') {
              const ch = chars.find(c => c.id === block.charId);
              if (inlineEdit?.id === block.id) {
                return (
                  <textarea key={block.id} className={s.inlineTextarea}
                    value={inlineEdit.text}
                    onChange={e => setInlineEdit(ie=>({...ie, text: e.target.value}))}
                    onBlur={commitEdit}
                    autoFocus />
                );
              }
              return (
                <div key={block.id} className={s.dialogueRow} onClick={() => startEdit(block.id)}>
                  <div className={s.charLabel} style={{color: ch?.color||'var(--muted)'}}>
                    {ch?.name?.toUpperCase() || '?'}
                  </div>
                  <div className={s.dialogueText}>
                    {block.direction && <em className={s.stageNote}>{block.direction}<br/></em>}
                    {block.text}
                  </div>
                </div>
              );
            }
            return null;
          })}
        </div>

        {/* Outline */}
        <div className={s.outline}>
          <div className={s.outlineTitle}>Outline</div>
          {scenes.map((sc, i) => (
            <div key={sc.id} className={s.outlineItem}
              onClick={() => document.getElementById('blk-'+sc.id)?.scrollIntoView({behavior:'smooth'})}>
              {sc.label}
            </div>
          ))}
          {scenes.length === 0 && <div className={s.outlineEmpty}>No scenes yet</div>}

          {/* Characters in script */}
          <div className={s.outlineTitle} style={{marginTop:20}}>Cast</div>
          {chars.map(c => (
            <div key={c.id} className={s.castItem}>
              <div className={s.castDot} style={{background:c.color}}>{initials(c.name)}</div>
              <span>{c.name}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Dialogue modal */}
      {dlgModal && (
        <div className="modal-overlay" onClick={e => e.target===e.currentTarget && setDlgModal(false)}>
          <div className="modal">
            <div className="modal-header">
              <div className="modal-title">Add Dialogue</div>
              <button className="modal-close" onClick={() => setDlgModal(false)}>×</button>
            </div>
            <div className="modal-body">
              <div className="form-group">
                <label className="form-label">Character Speaking</label>
                <select className="form-select" value={dlgForm.charId}
                  onChange={e => setDlgForm(f=>({...f, charId:e.target.value}))}>
                  {chars.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">Line *</label>
                <textarea className="form-textarea" value={dlgForm.text}
                  onChange={e => setDlgForm(f=>({...f, text:e.target.value}))}
                  placeholder="Enter the character's line…" />
              </div>
              <div className="form-group">
                <label className="form-label">Stage Direction (optional)</label>
                <input className="form-input" value={dlgForm.direction}
                  onChange={e => setDlgForm(f=>({...f, direction:e.target.value}))}
                  placeholder="(whispers, moving toward window)" />
              </div>
            </div>
            <div className="modal-footer">
              <button className="btn btn-secondary" onClick={() => setDlgModal(false)}>Cancel</button>
              <button className="btn btn-primary" onClick={addDialogue}>Add to Script</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
