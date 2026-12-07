/* =========================================================================
   Credentialing Hub — route maps
   Hand-authored inline SVG. No libraries. Strokes and text use currentColor
   so the drawing follows the page; one accent hue marks the decision point.
   ========================================================================= */

const SVG_W = 920;

function esc(s){ return String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;'); }

/* A box with up to three centred lines of text. */
function box(x, y, w, h, lines, opts={}){
  const o = Object.assign({ accent:false, muted:false }, opts);
  const cls = o.accent ? 'dg-accent' : (o.muted ? 'dg-muted' : 'dg-box');
  const n = lines.length;
  const lh = 15;
  const startY = y + h/2 - ((n-1)*lh)/2 + 4;
  let t = `<text class="dg-t ${o.accent?'dg-t-accent':''}" x="${x+w/2}" y="${startY}" text-anchor="middle">`;
  lines.forEach((ln,i)=>{
    const strong = i===0 ? ' font-weight="600"' : ' class="dg-sub"';
    t += `<tspan x="${x+w/2}" dy="${i===0?0:lh}"${strong}>${esc(ln)}</tspan>`;
  });
  t += `</text>`;
  return `<rect class="${cls}" x="${x}" y="${y}" width="${w}" height="${h}" rx="9"/>${t}`;
}

function vArrow(x, y1, y2, label){
  const mid = (y1+y2)/2;
  return `<line class="dg-line" x1="${x}" y1="${y1}" x2="${x}" y2="${y2-8}" marker-end="url(#dgArrow)"/>` +
    (label ? `<text class="dg-lbl" x="${x+8}" y="${mid+4}">${esc(label)}</text>` : '');
}
function hArrow(x1, x2, y, label){
  const mid=(x1+x2)/2;
  return `<line class="dg-line" x1="${x1}" y1="${y}" x2="${x2-8}" y2="${y}" marker-end="url(#dgArrow)"/>` +
    (label ? `<text class="dg-lbl" x="${mid}" y="${y-7}" text-anchor="middle">${esc(label)}</text>` : '');
}

function svgWrap(h, inner, caption, aria){
  return `<figure class="dgfig">
    <svg viewBox="0 0 ${SVG_W} ${h}" role="img" aria-label="${esc(aria)}" class="dg">
      <defs><marker id="dgArrow" viewBox="0 0 10 10" refX="9" refY="5"
        markerWidth="7" markerHeight="7" orient="auto-start-reverse">
        <path d="M 0 0 L 10 5 L 0 10 z" fill="currentColor"/></marker></defs>
      ${inner}
    </svg>
    <figcaption>${esc(caption)}</figcaption>
  </figure>`;
}

/* ---------- Medicare: a gate, then two tracks that must BOTH exist ---------- */
function diagramMedicare(code, track){
  const S = STATES[code], ent = entityFor(code);
  if (track === 'new'){
    const H = 474;
    let g = '';
    g += box(240, 14, 440, 50, ['Does ' + S.n + ' need its own enrollment?', 'Medicare follows where the clinician sits'], {accent:true});
    g += box(730, 14, 180, 50, ['No — nothing', 'to file here'], {muted:true});
    g += hArrow(680, 730, 39, 'no');
    g += vArrow(460, 64, 112, 'yes');
    g += box(240, 112, 440, 50, ['CMS I&A — connect the clinician to ' + ent.short]);
    g += vArrow(460, 162, 214, 'clinician must ACCEPT');
    /* bus into two tracks */
    g += `<line class="dg-line" x1="460" y1="214" x2="460" y2="228"/>`;
    g += `<line class="dg-line" x1="285" y1="228" x2="635" y2="228"/>`;
    g += vArrow(285, 228, 252, '');
    g += vArrow(635, 228, 252, '');
    g += box(120, 252, 330, 62, ['855B — enroll the GROUP', 'supplier type: Clinic/Group Practice', 'needs a practice address in state']);
    g += box(470, 252, 330, 62, ['855I — enroll the CLINICIAN', 'only if they have no record', 'in this state yet']);
    /* converge */
    g += `<line class="dg-line" x1="285" y1="314" x2="285" y2="338"/>`;
    g += `<line class="dg-line" x1="635" y1="314" x2="635" y2="338"/>`;
    g += `<line class="dg-line" x1="285" y1="338" x2="635" y2="338"/>`;
    g += vArrow(460, 338, 362, 'BOTH must exist');
    g += box(240, 362, 440, 44, ['855R — reassign the clinician to ' + ent.short]);
    g += vArrow(460, 406, 430, '');
    g += box(240, 430, 440, 40, ['E-sign (Authorized Official + clinician) → submit']);
    return svgWrap(H, g,
      'Medicare in a new state: check the state is needed, connect in I&A, then run the group and clinician tracks — both must exist before benefits can be reassigned.',
      'Flowchart. First, does the state need its own enrollment? If no, nothing to file. If yes, connect the clinician in CMS I and A; the clinician must accept. That splits into two parallel tracks: form 855B enrolls the group, form 855I enrolls the clinician. Both must exist before form 855R reassigns the clinician to the group, which is then e-signed and submitted.');
  }
  const H = 330;
  let g = '';
  g += box(240, 14, 440, 50, ['Has the clinician ACCEPTED the I&A connection?', 'if not, they will not appear in PECOS'], {accent:true});
  g += vArrow(460, 64, 106, 'yes');
  g += box(240, 106, 440, 50, ['Check their existing ' + S.n + ' enrollment in PECOS', 'approved · deactivated · denied all mean different things']);
  g += vArrow(460, 156, 198, '');
  g += box(140, 198, 290, 44, ['No record → file 855I first']);
  g += box(490, 198, 290, 44, ['Record exists → go straight on']);
  g += `<line class="dg-line" x1="285" y1="242" x2="285" y2="258"/>`;
  g += `<line class="dg-line" x1="635" y1="242" x2="635" y2="258"/>`;
  g += `<line class="dg-line" x1="285" y1="258" x2="635" y2="258"/>`;
  g += vArrow(460, 258, 282, '');
  g += box(240, 282, 440, 40, ['855R — reassign to ' + ent.short + ' → e-sign → submit']);
  return svgWrap(H, g,
    'Adding a clinician to an existing ' + S.n + ' contract: the I&A acceptance gates everything, then it is 855I only if they have no record yet, followed by the 855R reassignment.',
    'Flowchart. First, has the clinician accepted the identity and access connection? If not they will not appear in PECOS. Then check their existing state enrollment. If there is no record, file form 855I first; if a record exists, go straight on. Either way, finish with form 855R to reassign, then e-sign and submit.');
}

/* ---------- Commercial payers: a linear pipeline ---------- */
function pipeline(stages, caption, aria){
  const n = stages.length, gap = 20;
  const w = (SVG_W - (n-1)*gap) / n;
  const H = 128;
  let g = '';
  stages.forEach((s,i)=>{
    const x = i*(w+gap);
    g += box(x, 20, w, 62, s.lines, { accent: !!s.accent });
    if (i < n-1) g += hArrow(x+w, x+w+gap, 51, '');
    if (s.note) g += `<text class="dg-lbl" x="${x+w/2}" y="${104}" text-anchor="middle">${esc(s.note)}</text>`;
  });
  return svgWrap(H, g, caption, aria);
}

function diagramAetna(code, track){
  return pipeline([
    { lines:['CAQH','authorize Aetna'], accent:true, note:'do this first' },
    { lines:['Aetna join form','NOT Availity'], accent:true },
    { lines:['Network-need','review'], note:'can be declined here' },
    { lines:['Contracting'] },
    { lines:['Credentialing'], note:'Aetna pulls from CAQH' },
    { lines:['Welcome pack'] }
  ],
  'Aetna: the request goes through Aetna\'s own form, not Availity, and Aetna can decline on network need before credentialing ever starts.',
  'Pipeline. Authorize Aetna on CAQH, submit Aetna\'s own join form rather than Availity, pass a network-need review which can be declined, then contracting, then credentialing, then a welcome pack.');
}

function diagramCigna(code, track){
  return pipeline([
    { lines:['Call','800-882-4462'], accent:true, note:'screens you first' },
    { lines:['Packet','emailed to you'] },
    { lines:['CAQH','attested + authorized'], accent:true },
    { lines:['Credentialing'], note:'45–60 days' },
    { lines:['Loaded to','directories'], note:'10 business days' }
  ],
  'Cigna: the phone call comes first and tells you whether the clinician qualifies before any paperwork is done.',
  'Pipeline. Call Cigna provider services, which screens you first. Receive the packet by email. Attest and authorize on CAQH. Credentialing takes 45 to 60 days. Details load into directories within 10 business days.');
}

function diagramUhc(code, track){
  const certify = STATES[code].uhc === 'certify';
  return pipeline([
    { lines:['One Healthcare ID'], note:'register first' },
    { lines: certify ? ['CertifyOS','or Onboard Pro'] : ['Onboard Pro'], accent:true, note: certify ? 'confirm which' : 'virtual-only route' },
    { lines:['Credentialing'], note:'up to 45 days' },
    { lines:['Contracting'], note:'starts automatically' },
    { lines:['Contract loads'], note:'up to 60 days' },
    { lines:['Can see','members'], accent:true }
  ],
  certify
    ? 'UnitedHealthcare: this is one of five CertifyOS states, but virtual-only and multistate providers use Onboard Pro regardless — confirm which applies before filing.'
    : 'UnitedHealthcare: Onboard Pro carries you from the request through credentialing into contracting, and only then can clinicians see members in network.',
  'Pipeline. Register a One Healthcare ID, submit through the onboarding platform, complete credentialing in up to 45 days, then contracting starts automatically, the contract loads in up to 60 days, and only then can the clinician see members in network.');
}

function diagramAnthem(code, track){
  const S = STATES[code];
  if (S.anthem){
    return pipeline([
      { lines:['Availity role','Provider Enrollment'], accent:true, note:'admin must grant it' },
      { lines:['CAQH','authorize Anthem'], accent:true },
      { lines:['Payer Spaces','→ Anthem tile'] },
      { lines:['Applications →','Provider Enrollment'] },
      { lines:['Credentialing'], note:'45–120 days by state' },
      { lines:['Loaded'] }
    ],
    'Anthem: Availity Essentials is the only route in, and the menu item is invisible until an administrator grants the Provider Enrollment role.',
    'Pipeline. An administrator grants the Provider Enrollment role in Availity. Authorize Anthem on CAQH. In Availity go to Payer Spaces, the Anthem tile, then Applications, then Provider Enrollment. Credentialing takes 45 to 120 days depending on state, then the record is loaded.');
  }
  return pipeline([
    { lines:['Identify the','local Blue plan'], accent:true, note:S.bcbs },
    { lines:['That plan\'s','own provider site'], accent:true, note:'NOT the Anthem tile' },
    { lines:['CAQH','authorize that plan'] },
    { lines:['Group contract','then clinician'] },
    { lines:['Credentialing'] }
  ],
  S.n + ' is not an Anthem state — the Anthem route in Availity will not reach ' + S.bcbs + ', so start from that plan\'s own provider site.',
  'Pipeline. Identify the local Blue plan for this state. Go to that plan\'s own provider site rather than the Anthem tile in Availity. Authorize that plan on CAQH. Establish the group contract, then the clinician. Then credentialing.');
}

const DIAGRAMS = {
  medicare: diagramMedicare,
  aetna: diagramAetna,
  cigna: diagramCigna,
  uhc: diagramUhc,
  anthem: diagramAnthem
};
function routeMap(code, payerKey, track){
  return DIAGRAMS[payerKey](code, track);
}

/* ---------- One-line answer to "where do I go?" ---------- */
function portalLine(code, payerKey){
  const S = STATES[code];
  switch (payerKey){
    case 'medicare': return { where:'PECOS', sub:MACS[S.mac].name + ' · ' + S.jur, url:'https://pecos.cms.hhs.gov/' };
    case 'aetna':    return { where:'Aetna\'s own join form', sub:'not Availity', url:'https://extaz-oci.aetna.com/pocui/join-the-aetna-network' };
    case 'cigna':    return { where:'Phone first', sub:'1 (800) 882-4462', url:null };
    case 'uhc':      return S.uhc === 'certify'
                       ? { where:'CertifyOS or Onboard Pro', sub:'confirm which — virtual-only uses Onboard Pro', url:'https://onboard-pro.uhcprovider.com/' }
                       : { where:'Onboard Pro', sub:'One Healthcare ID needed', url:'https://onboard-pro.uhcprovider.com/' };
    case 'anthem':   return S.anthem
                       ? { where:'Availity Essentials', sub:'Payer Spaces → Anthem → Provider Enrollment', url:'https://www.availity.com/' }
                       : { where:S.bcbs, sub:'its own site — not the Anthem tile', url:'https://www.bcbs.com/member-services/find-my-bcbs-company' };
  }
}
