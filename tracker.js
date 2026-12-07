/* =========================================================================
   Credentialing Hub — clinician tracker
   A work queue: one clinician, every state they are licensed in, every payer.

   Everything here lives in this browser's localStorage and is never sent
   anywhere. Clearing site data wipes it, so there is a JSON backup button.
   ========================================================================= */

const ROSTER_KEY = 'ch_roster_v1';

const STATUSES = {
  todo:    { label:'Not started', mark:'–',   cls:'s-todo'  },
  doing:   { label:'In progress', mark:'◐',   cls:'s-doing' },
  sent:    { label:'Submitted',   mark:'↗',   cls:'s-sent'  },
  done:    { label:'Approved',    mark:'✓',   cls:'s-done'  },
  blocked: { label:'Blocked',     mark:'!',   cls:'s-block' },
  na:      { label:'Not needed',  mark:'n/a', cls:'s-na'    }
};
const CYCLE = ['todo','doing','sent','done','blocked','na'];

/* ---------- storage ---------- */
function loadRoster(){
  try { const r = JSON.parse(localStorage.getItem(ROSTER_KEY)); return Array.isArray(r) ? r : []; }
  catch(e){ return []; }
}
function saveRoster(r){
  try { localStorage.setItem(ROSTER_KEY, JSON.stringify(r)); return true; }
  catch(e){ return false; }
}
let ROSTER = loadRoster();
let activeClinician = null;   // id
let editing = null;           // id being edited, or 'new'

function newId(){ return 'c' + Date.now().toString(36) + Math.random().toString(36).slice(2,6); }
function clinicianById(id){ return ROSTER.find(c=>c.id===id) || null; }
function cellKey(state, payer){ return state + '|' + payer; }

/* ---------- Medicare: is this state likely needed at all? ----------
   Medicare enrollment follows where the clinician or group is physically
   located, not where the patient lives. So for a state the clinician is
   licensed in but does not sit in, a Medicare enrollment is often
   unnecessary — worth checking before any work goes into it.            */
function medicareLikelyUnneeded(cl, state){
  return !!cl.homeState && state !== cl.homeState;
}

/* ---------- progress ---------- */
function clinicianProgress(cl){
  let total = 0, done = 0;
  (cl.states||[]).forEach(st=>{
    Object.keys(PAYERS).forEach(pk=>{
      const s = (cl.status||{})[cellKey(st,pk)] || 'todo';
      if (s === 'na') return;            // not counted either way
      total++;
      if (s === 'done') done++;
    });
  });
  return { total, done };
}

/* ---------- rendering ---------- */
function renderTracker(){
  const host = document.getElementById('trackerBody');
  if (!host) return;

  if (editing){ host.innerHTML = clinicianForm(); wireForm(); return; }

  if (!ROSTER.length){
    host.innerHTML = `<div class="empty">
      No clinicians yet. Add one to start tracking them across states and payers.
      <div style="margin-top:14px"><button class="btn pri" onclick="startAdd()">Add a clinician</button></div>
    </div>`;
    return;
  }

  if (!activeClinician || !clinicianById(activeClinician)) activeClinician = ROSTER[0].id;
  const cl = clinicianById(activeClinician);

  let h = '';

  /* clinician chips */
  h += `<div class="clinrow">`;
  ROSTER.forEach(c=>{
    const p = clinicianProgress(c);
    h += `<button class="clinchip${c.id===activeClinician?' on':''}" data-id="${c.id}">
      ${escapeHtml(c.name)}<span class="cp">${p.done}/${p.total}</span></button>`;
  });
  h += `<button class="clinchip add" onclick="startAdd()">+ Add</button></div>`;

  /* header */
  const prog = clinicianProgress(cl);
  const pct = prog.total ? Math.round(prog.done/prog.total*100) : 0;
  h += `<div class="clinhd">
    <div>
      <div class="clinname">${escapeHtml(cl.name)}</div>
      <div class="clinmeta">
        ${cl.npi?`NPI ${escapeHtml(cl.npi)} · `:''}
        ${cl.homeState?`sits in ${STATES[cl.homeState].e} ${STATES[cl.homeState].n} · `:'<b class="warnink">home state not set</b> · '}
        ${(cl.states||[]).length} licensed state${(cl.states||[]).length===1?'':'s'}
      </div>
    </div>
    <div class="clinacts">
      <button class="btn" onclick="startEdit('${cl.id}')">Edit</button>
      <button class="btn" onclick="removeClinician('${cl.id}')">Delete</button>
    </div>
  </div>
  <div class="pbar"><div class="pbarfill" style="width:${pct}%"></div></div>
  <div class="pbartxt">${prog.done} of ${prog.total} approved${prog.total?` · ${pct}%`:''}</div>`;

  if (!cl.homeState){
    h += `<div class="callout"><b>Set the home state to cut the work down</b>
      Medicare enrollment follows where the clinician physically sits, not where the patient lives. Once you set a home state, this grid will flag the Medicare cells that are probably unnecessary.</div>`;
  }

  if (!(cl.states||[]).length){
    h += `<div class="empty">No licensed states on this clinician yet — add some with Edit.</div>`;
  } else {
    /* the grid */
    h += `<div class="gridwrap"><table class="grid"><thead><tr><th class="sticky">State</th>`;
    Object.keys(PAYERS).forEach(pk=>{
      const p = PAYERS[pk];
      h += `<th><span class="glogo" style="background:${p.color}">${p.initials}</span><span class="gpn">${p.short}</span></th>`;
    });
    h += `</tr></thead><tbody>`;
    cl.states.slice().sort().forEach(st=>{
      const S = STATES[st];
      h += `<tr><th class="sticky rowh" title="Open ${S.n}"><button class="stbtn" data-st="${st}">${S.e} <b>${st}</b> <span>${S.n}</span></button></th>`;
      Object.keys(PAYERS).forEach(pk=>{
        const key = cellKey(st,pk);
        const val = (cl.status||{})[key] || 'todo';
        const S2 = STATUSES[val];
        const hint = (pk==='medicare' && medicareLikelyUnneeded(cl,st) && val==='todo');
        h += `<td><button class="cell ${S2.cls}${hint?' hint':''}" data-k="${key}"
            title="${S2.label} — click to change${hint?' · Medicare may not be needed in this state':''}">
            <span class="cm">${S2.mark}</span>${hint?'<span class="hintflag">?</span>':''}</button></td>`;
      });
      h += `</tr>`;
    });
    h += `</tbody></table></div>`;

    h += `<div class="keyrow">`;
    CYCLE.forEach(k=>{ h += `<span class="keyi"><span class="cell ${STATUSES[k].cls} mini"><span class="cm">${STATUSES[k].mark}</span></span>${STATUSES[k].label}</span>`; });
    h += `<span class="keyi"><span class="cell hint mini"><span class="hintflag">?</span></span>Medicare may not be needed</span></div>`;
    h += `<div class="keynote">Click a cell to move it on. Click a state to open its route.</div>`;
  }

  h += `<div class="bar">
    <button class="btn pri" onclick="exportCsv()">Export CSV</button>
    <button class="btn" onclick="copySummary(this)">Copy summary</button>
    <button class="btn" onclick="backupJson()">Back up (JSON)</button>
    <button class="btn" onclick="document.getElementById('importFile').click()">Restore</button>
    <input type="file" id="importFile" accept="application/json" style="display:none">
  </div>
  <div class="keynote">This list is stored in this browser only — it is never uploaded. Back it up before clearing site data or switching machines.</div>`;

  host.innerHTML = h;

  /* wiring */
  host.querySelectorAll('.clinchip[data-id]').forEach(b=>{
    b.onclick = ()=>{ activeClinician = b.dataset.id; renderTracker(); };
  });
  host.querySelectorAll('.cell[data-k]').forEach(b=>{
    b.onclick = ()=>{
      const cl2 = clinicianById(activeClinician);
      cl2.status = cl2.status || {};
      const cur = cl2.status[b.dataset.k] || 'todo';
      cl2.status[b.dataset.k] = CYCLE[(CYCLE.indexOf(cur)+1) % CYCLE.length];
      saveRoster(ROSTER); renderTracker();
    };
  });
  host.querySelectorAll('.stbtn').forEach(b=>{
    b.onclick = ()=>{ openRouteFor(b.dataset.st); };
  });
  const imp = document.getElementById('importFile');
  if (imp) imp.onchange = restoreJson;
}

/* ---------- add / edit form ---------- */
function clinicianForm(){
  const isNew = editing === 'new';
  const cl = isNew ? { name:'', npi:'', homeState:'', states:[] } : clinicianById(editing);
  let h = `<div class="form">
    <h3 class="fh">${isNew ? 'Add a clinician' : 'Edit ' + escapeHtml(cl.name)}</h3>
    <label class="fl">Name
      <input id="fName" type="text" value="${escapeHtml(cl.name||'')}" placeholder="e.g. Krista Haun"></label>
    <label class="fl">NPI <span class="opt">optional — it is public, from the NPPES registry</span>
      <input id="fNpi" type="text" inputmode="numeric" value="${escapeHtml(cl.npi||'')}" placeholder="10 digits"></label>
    <div class="fl">Home state <span class="opt">where they physically sit — this is what decides whether a Medicare enrollment is needed elsewhere</span>
      <select id="fHome"><option value="">— not set —</option>`;
  Object.keys(STATES).sort().forEach(c=>{
    h += `<option value="${c}"${cl.homeState===c?' selected':''}>${STATES[c].e} ${STATES[c].n}</option>`;
  });
  h += `</select></div>
    <div class="fl">Licensed states <span class="opt">click to toggle</span>
      <div class="pickgrid" id="fStates">`;
  Object.keys(STATES).sort().forEach(c=>{
    const on = (cl.states||[]).includes(c);
    h += `<button type="button" class="pick${on?' on':''}" data-c="${c}">${STATES[c].e} ${c}</button>`;
  });
  h += `</div></div>
    <div class="bar">
      <button class="btn pri" onclick="saveClinician()">${isNew?'Add clinician':'Save changes'}</button>
      <button class="btn" onclick="cancelEdit()">Cancel</button>
    </div>
    <div id="formErr" class="formerr"></div>
  </div>`;
  return h;
}
function wireForm(){
  document.querySelectorAll('#fStates .pick').forEach(b=>{
    b.onclick = ()=> b.classList.toggle('on');
  });
  const n = document.getElementById('fName'); if (n) n.focus();
}
function startAdd(){ editing = 'new'; renderTracker(); }
function startEdit(id){ editing = id; renderTracker(); }
function cancelEdit(){ editing = null; renderTracker(); }
function saveClinician(){
  const name = document.getElementById('fName').value.trim();
  if (!name){ document.getElementById('formErr').textContent = 'Give the clinician a name.'; return; }
  const npi  = document.getElementById('fNpi').value.trim();
  const home = document.getElementById('fHome').value;
  const states = Array.from(document.querySelectorAll('#fStates .pick.on')).map(b=>b.dataset.c);
  if (editing === 'new'){
    const id = newId();
    ROSTER.push({ id, name, npi, homeState:home, states, status:{} });
    activeClinician = id;
  } else {
    const cl = clinicianById(editing);
    cl.name = name; cl.npi = npi; cl.homeState = home; cl.states = states;
  }
  if (!saveRoster(ROSTER)){
    document.getElementById('formErr').textContent = 'Could not save — this browser is blocking local storage.';
    return;
  }
  editing = null; renderTracker();
}
function removeClinician(id){
  const cl = clinicianById(id);
  if (!cl) return;
  if (!confirm(`Remove ${cl.name} and their tracked progress? This cannot be undone.`)) return;
  ROSTER = ROSTER.filter(c=>c.id!==id);
  if (activeClinician === id) activeClinician = ROSTER.length ? ROSTER[0].id : null;
  saveRoster(ROSTER); renderTracker();
}

/* ---------- exports ---------- */
function exportCsv(){
  const cl = clinicianById(activeClinician); if(!cl) return;
  const rows = [['Clinician','NPI','Home state','State','State name','Payer','Where to go','Status','Medicare likely needed']];
  (cl.states||[]).slice().sort().forEach(st=>{
    Object.keys(PAYERS).forEach(pk=>{
      const pl = portalLine(st,pk);
      const val = (cl.status||{})[cellKey(st,pk)] || 'todo';
      rows.push([ cl.name, cl.npi||'', cl.homeState||'', st, STATES[st].n, PAYERS[pk].short,
        pl.where + (pl.sub?' — '+pl.sub:''), STATUSES[val].label,
        pk==='medicare' ? (medicareLikelyUnneeded(cl,st) ? 'check - probably not' : 'yes') : '' ]);
    });
  });
  const csv = rows.map(r=>r.map(c=>{
    const s = String(c==null?'':c);
    return /[",\n]/.test(s) ? '"'+s.replace(/"/g,'""')+'"' : s;
  }).join(',')).join('\n');
  downloadBlob(csv, `credentialing-${cl.name.replace(/\s+/g,'-').toLowerCase()}.csv`, 'text/csv');
}
function copySummary(btn){
  const cl = clinicianById(activeClinician); if(!cl) return;
  const p = clinicianProgress(cl);
  const L = [`${cl.name} — ${p.done} of ${p.total} approved`];
  if (cl.homeState) L.push(`Sits in ${STATES[cl.homeState].n}. Medicare is generally only needed there.`);
  L.push('');
  (cl.states||[]).slice().sort().forEach(st=>{
    const bits = Object.keys(PAYERS).map(pk=>{
      const v = (cl.status||{})[cellKey(st,pk)] || 'todo';
      return `${PAYERS[pk].short}: ${STATUSES[v].label}`;
    });
    L.push(`${STATES[st].n} — ${bits.join(' · ')}`);
  });
  const text = L.join('\n');
  const o = btn.textContent, flash = m=>{ btn.textContent=m; setTimeout(()=>btn.textContent=o,1500); };
  if (navigator.clipboard && window.isSecureContext)
    navigator.clipboard.writeText(text).then(()=>flash('Copied ✓')).catch(()=>fallbackCopy(text,flash));
  else fallbackCopy(text, flash);
}
function backupJson(){
  downloadBlob(JSON.stringify(ROSTER,null,2), 'credentialing-tracker-backup.json', 'application/json');
}
function restoreJson(e){
  const f = e.target.files && e.target.files[0]; if(!f) return;
  const rd = new FileReader();
  rd.onload = () => {
    try {
      const data = JSON.parse(rd.result);
      if (!Array.isArray(data)) throw new Error('not a list');
      if (!confirm(`Replace the current list with ${data.length} clinician(s) from this file?`)) return;
      ROSTER = data;
      activeClinician = ROSTER.length ? ROSTER[0].id : null;
      saveRoster(ROSTER); renderTracker();
    } catch(err){ alert('That file could not be read as a tracker backup.'); }
  };
  rd.readAsText(f);
  e.target.value = '';
}
function downloadBlob(text, filename, type){
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([text], {type}));
  a.download = filename; a.click(); URL.revokeObjectURL(a.href);
}

function escapeHtml(s){
  return String(s==null?'':s).replace(/&/g,'&amp;').replace(/</g,'&lt;')
    .replace(/>/g,'&gt;').replace(/"/g,'&quot;');
}
