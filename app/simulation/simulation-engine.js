/* Interactive engine for the /simulation page. Plain JS on purpose: it drives markup
   rendered from simulation-markup.ts and returns a dispose function for React. */
export function initSimulation(root){

'use strict';
const eur = (n)=> '€' + Math.round(n).toLocaleString('en-IE');
const eurk = (n)=> n>=1000 ? '€'+(n/1000).toFixed(n%1000?1:0)+'M' : '€'+Math.round(n)+'k';
const $ = (sel,root=document)=>root.querySelector(sel);
const $$ = (sel,root=document)=>Array.from(root.querySelectorAll(sel));
let toastT; function toast(msg){ const t=$('#toast'); t.textContent=msg; t.classList.add('show'); clearTimeout(toastT); toastT=setTimeout(()=>t.classList.remove('show'),2600); }

/* ================= scenario ================= */
const S = {
  seller:'Veltmann Automation GmbH', buyer:'Lindqvist Cell Technologies AB', po:'4500-118-207',
  contractNo:'VA-2026-0117', signed:'12 Jan 2026', value:1850000, valueCO:1946000,
  ms:[
    {id:'M1',cl:'9.1',title:'Contract signature / advance',pct:20,amount:370000,trigger:'Payable on signature, against an advance-payment guarantee',
      ev:[{l:'Countersigned contract',o:'Sales · M. Kaltenbach',f:'VA-2026-0117_signed.pdf'},{l:'Advance-payment guarantee (bank)',o:'Finance · S. Brandl',f:'APG_Sparkasse_0117.pdf'},{l:'Customer purchase order 4500-118-207',o:'Sales · M. Kaltenbach',f:'PO_4500-118-207.pdf'}]},
    {id:'M2',cl:'9.2',title:'Factory acceptance (FAT)',pct:30,amount:555000,trigger:'Signed FAT protocol per Annex 4; open deviations closed or waived in writing',
      ev:[{l:'FAT protocol signed by both parties',o:'Project mgmt · T. Weber',f:'FAT_Protokoll_BML-4_signed.pdf'},{l:'FAT test report (Annex 4 checklist)',o:'Test engineering · L. Öztürk',f:'FAT_TestReport_v3.pdf'},{l:'Deviation list closed / waiver',o:'Project mgmt · T. Weber',f:'Deviations_FAT_closed.xlsx'}]},
    {id:'M3',cl:'9.3',title:'Delivery DAP Västerås',pct:25,amount:462500,amountCO:558500,trigger:'Delivery DAP (Incoterms 2020) Västerås; CMR consignment note signed by consignee',
      ev:[{l:'CMR consignment note, signed by consignee',o:'Logistics · P. Ndiaye',f:'CMR_88231_signed.pdf'},{l:'Packing list incl. CO-02 scope',o:'Logistics · P. Ndiaye',f:'PackingList_BML-4.pdf'},{l:'Transport insurance certificate',o:'Logistics · P. Ndiaye',f:'—'},{l:'Change order CO-02 countersigned',o:'Sales · M. Kaltenbach',f:'CO-02_countersigned.pdf'}]},
    {id:'M4',cl:'9.4',title:'Site acceptance (SAT) & commissioning',pct:20,amount:370000,trigger:'SAT protocol signed by Buyer; punch list closed or waived in writing; operator training completed',
      ev:[{l:'SAT protocol signed by customer',o:'Project mgmt · T. Weber',f:'—'},{l:'Punch list closed or waived',o:'Service · J. Ritter',f:'—'},{l:'Commissioning report',o:'Service · J. Ritter',f:'Commissioning_BML-4.pdf'},{l:'Operator training record (signed attendance)',o:'Service · J. Ritter',f:'Training_Attendance_2026-08-25.pdf'}]},
    {id:'M5',cl:'9.5',title:'Warranty retention',pct:5,amount:92500,trigger:'12 months after SAT, or earlier against a warranty bank guarantee',
      ev:[{l:'Warranty guarantee, or warranty period expired',o:'Finance · S. Brandl',f:'—'}]},
  ],
};

/* ================= chapters ================= */
const CH = [];

/* ---- 1. Today ---- */
CH.push({id:'today',title:'Where the money gets stuck',sub:'The problem, on one real invoice',
render:()=>`
<div class="narr"><div>
  <p class="eyebrow">Chapter 1 · Today</p>
  <h2>Work is finished. Cash is not.</h2>
  <p class="lede">Veltmann has built and installed a <b>€1.95M battery-module assembly line</b> for a customer in Sweden. The site-acceptance test happened on 26 August. The €370,000 milestone behind it is earned — but the invoice will not be paid for another <b>71 days</b>, because the proof the customer's accounts-payable team needs is not there when finance sends it.</p>
</div>
<div class="aside"><b>Why it matters</b>In project business, invoices are not paid because the work was done. They are paid because a <em>compliant</em> invoice with the right evidence reached the right system. Every gap between the two is working capital the exporter lends its customer for free.</div></div>

<div class="screen"><div class="screen-head"><div class="crumb"><b>Milestone M4</b><span class="sep">/</span>Site acceptance · €370,000<span class="sep">/</span>Lindqvist Cell Technologies AB</div><span class="tag">Days from acceptance to cash</span></div>
<div class="screen-body compare">
  <div class="track">
    <div class="th"><b>Without ClearMilestone — how it happens today</b><span>71 days · 1 rejection · 4 people chasing</span></div>
    <div class="bar" id="bar-without"></div>
    <div class="ticks"><span>26 Aug · SAT</span><span>Sep</span><span>Oct</span><span>5 Nov · paid</span></div>
    <div class="events">
      <div><span>28 Aug</span><span>Finance emails a PDF invoice. It does not quote the milestone code, and the SAT protocol attached is unsigned.</span></div>
      <div><span>15 Sep</span><span>Customer AP rejects it: "no signed acceptance, PO reference missing, submit via portal".</span></div>
      <div><span>16 Sep – 5 Oct</span><span>Project manager chases the customer for a signature; service closes two punch items nobody had listed.</span></div>
      <div><span>6 Oct</span><span>Invoice re-submitted through the supplier portal. 30-day clock starts now.</span></div>
      <div><span>5 Nov</span><span>Paid.</span></div>
    </div>
  </div>
  <div class="track">
    <div class="th"><b>With ClearMilestone — the same milestone</b><span>40 days · 0 rejections · blockers visible on day 0</span></div>
    <div class="bar" id="bar-with"></div>
    <div class="ticks"><span>26 Aug · SAT</span><span>Sep</span><span>Oct</span><span>5 Oct · paid</span></div>
    <div class="events">
      <div><span>26 Aug</span><span>Readiness check shows <b>blocked</b>: protocol unsigned, 2 punch items open, both assigned with owners and dates.</span></div>
      <div><span>4 Sep</span><span>Punch items closed, customer countersigns the SAT protocol.</span></div>
      <div><span>5 Sep</span><span>Invoice package assembled from the evidence and submitted via the portal — compliant first time.</span></div>
      <div><span>5 Oct</span><span>Paid.</span></div>
    </div>
  </div>
  <div class="delta">
    <div class="d"><b>31 days</b>earlier cash on this one milestone</div>
    <div class="d"><b>0</b>rejected invoices instead of 1</div>
    <div class="d"><b>~€1,900</b>financing cost avoided at 6% p.a. — the small number</div>
    <div class="d"><b>Predictable</b>the CFO knew on 26 Aug, not 15 Sep — the big number</div>
  </div>
</div></div>
<p class="hint">Illustrative timings. Dates are those of the fictional Veltmann–Lindqvist contract used through this whole simulation.</p>`,
mount:(el)=>{
  const w=$('#bar-without',el), v=$('#bar-with',el);
  const seg=(cls,from,to,label)=>`<div class="seg ${cls}" style="left:${from/71*100}%;width:${(to-from)/71*100}%">${label}</div>`;
  w.innerHTML = seg('work',0,2,'')+seg('wait',2,20,'Waiting · 18 d')+seg('reject',20,41,'Rejected → chasing · 21 d')+seg('pay',41,71,'Payment terms · 30 d');
  v.innerHTML = seg('fix',0,10,'Blockers closed · 10 d')+seg('pay',10,40,'Payment terms · 30 d')+`<div class="seg" style="left:${40/71*100}%;width:${31/71*100}%;color:var(--mint);background:repeating-linear-gradient(90deg,transparent 0 6px,rgba(110,242,189,.12) 6px 8px)">31 days earlier</div>`;
}});

/* ---- 2. Contract ---- */
const CONTRACT = `
<div class="dh">Supply Contract VA-2026-0117 — Battery-Module Assembly Line BML-4</div>
<div class="dm">between Veltmann Automation GmbH, Karlsruhe (the "Supplier") and Lindqvist Cell Technologies AB, Västerås (the "Buyer") · signed 12 January 2026 · Contract price EUR 1,850,000.00 net</div>
<h4>2. Scope of supply</h4>
<p>2.1 The Supplier shall design, manufacture, deliver, install and commission one automated battery-module assembly line, type BML-4, as specified in Annex 1 (Technical Specification) and Annex 2 (Layout).</p>
<p>2.2 Changes to the scope require a written change order signed by both parties (Clause 15).</p>
<h4>9. Payment schedule</h4>
<p><span class="cl" data-cl="M1">9.1 Twenty percent (20%) of the contract price, EUR 370,000.00, upon signature of this Contract, against presentation of an advance-payment guarantee issued by a German bank.</span></p>
<p><span class="cl" data-cl="M2">9.2 Thirty percent (30%), EUR 555,000.00, upon successful factory acceptance test (FAT) at the Supplier's works in Karlsruhe, evidenced by the FAT protocol pursuant to Annex 4 signed by both parties. Deviations recorded in the FAT protocol shall be closed or waived in writing before invoicing.</span></p>
<p><span class="cl" data-cl="M3">9.3 Twenty-five percent (25%), EUR 462,500.00, upon delivery DAP Västerås (Incoterms 2020), evidenced by the CMR consignment note signed by the Buyer's receiving personnel.</span></p>
<p><span class="cl" data-cl="M4">9.4 Twenty percent (20%), EUR 370,000.00, upon site acceptance (SAT) evidenced by the SAT protocol signed by the Buyer. Items on the punch list shall be closed or waived in writing prior to invoicing. Operator training pursuant to Clause 13 shall have been completed.</span></p>
<p><span class="cl" data-cl="M5">9.5 Five percent (5%), EUR 92,500.00, as warranty retention, payable twelve (12) months after site acceptance, or earlier against a warranty bank guarantee of equal amount.</span></p>
<p><span class="cl" data-cl="R1">9.6 Invoices shall be submitted exclusively through the Buyer's supplier portal, shall quote purchase order no. 4500-118-207 and the milestone reference (9.1–9.5), and shall be accompanied by the evidence named in the respective milestone. Invoices not meeting these requirements will be returned unprocessed.</span></p>
<p><span class="cl" data-cl="R2">9.7 Compliant invoices are payable within thirty (30) days of receipt.</span></p>
<h4>12. Acceptance</h4>
<p>12.1 FAT and SAT shall be performed in accordance with the test procedures of Annex 4. The Buyer shall attend the FAT with at least two representatives; non-attendance after 10 days' notice is deemed a waiver of attendance.</p>
<p>12.3 Minor deviations that do not impair the use of the line shall not entitle the Buyer to refuse acceptance; such deviations shall be recorded on the punch list.</p>
<h4>13. Training</h4>
<p>13.1 The Supplier shall train up to eight operators of the Buyer at the Buyer's site for three working days, documented by a signed attendance record.</p>
<h4>15. Change orders</h4>
<p>15.2 Each change order shall state its effect on price, delivery date and payment schedule, and shall be attached to the milestone it modifies.</p>
<h4>18. Warranty</h4>
<p>18.1 The warranty period is twenty-four (24) months from site acceptance.</p>
<h4>22. Governing law</h4>
<p>22.1 This Contract is governed by the laws of the Federal Republic of Germany, excluding the CISG. The provisions on contracts for work (Werkvertrag, §§ 631 ff. BGB) apply.</p>`;

const EXTRACT = [
  {k:'M1',cl:'9.1',t:'Contract signature / advance',amt:'€370,000 · 20%',conf:97,req:['Countersigned contract','Advance-payment guarantee','Customer PO']},
  {k:'M2',cl:'9.2',t:'Factory acceptance (FAT)',amt:'€555,000 · 30%',conf:94,req:['Signed FAT protocol (Annex 4)','FAT test report','Deviations closed / waiver']},
  {k:'M3',cl:'9.3',t:'Delivery DAP Västerås',amt:'€462,500 · 25%',conf:91,req:['CMR signed by consignee','Packing list','Transport insurance certificate (DAP · seller bears risk to destination)']},
  {k:'M4',cl:'9.4',t:'Site acceptance (SAT) & commissioning',amt:'€370,000 · 20%',conf:88,req:['Signed SAT protocol','Punch list closed / waived','Training attendance record (Cl. 13)','Commissioning report']},
  {k:'M5',cl:'9.5',t:'Warranty retention',amt:'€92,500 · 5%',conf:79,low:true,req:['Warranty guarantee OR 12-month expiry'],note:'Two alternative triggers — reviewer decides which one the team will pursue.'},
  {k:'R1',cl:'9.6 + 9.7',t:'Invoice submission rules',amt:'applies to every milestone',conf:93,req:['Supplier portal only','Quote PO 4500-118-207 + milestone ref','Attach milestone evidence','30 days after compliant receipt']},
];

CH.push({id:'contract',title:'The contract becomes obligations',sub:'Clauses → milestones → evidence, source-linked',
render:()=>`
<div class="narr"><div>
  <p class="eyebrow">Chapter 2 · The contract</p>
  <h2>Read the contract once. Never lose a condition again.</h2>
  <p class="lede">A signed contract, the customer's purchase order and later change orders go in. ClearMilestone extracts every <b>payment trigger</b>, the <b>evidence</b> it demands and the <b>invoicing rules</b> hidden in the fine print — and links each one back to the exact sentence it came from. A person confirms every extraction before it becomes an obligation.</p>
</div>
<div class="aside"><b>What is different here</b>The output is not a summary. It is a set of checkable obligations with a source, a confidence score and a reviewer. Low confidence stays visible instead of being hidden.</div></div>

<div class="screen"><div class="screen-head"><div class="crumb"><b>VA-2026-0117</b><span class="sep">/</span>Contract · 31 pages<span class="sep">/</span>Extraction</div><span class="tag">Illustrative extraction</span></div>
<div class="screen-body contract-layout">
  <div>
    <div style="display:flex;justify-content:space-between;align-items:center;gap:10px;margin-bottom:10px"><div><h3>Source document</h3><p class="sub">Highlights appear where an obligation was found</p></div><button class="btn primary small" id="extractBtn" type="button">Extract obligations</button></div>
    <div class="doc scan" id="doc">${CONTRACT}</div>
  </div>
  <div>
    <div style="display:flex;justify-content:space-between;align-items:center;gap:10px;margin-bottom:10px"><div><h3>Extracted obligations</h3><p class="sub" id="exSub">Nothing extracted yet</p></div><span class="pill neutral" id="exCount">0 / 6 reviewed</span></div>
    <div class="extract-list" id="exList"><div class="empty">Run the extraction to see how clauses become milestones, evidence requirements and invoicing rules.</div></div>
  </div>
</div></div>
<p class="hint">In the real prototype this step runs on a PDF, DOCX or pasted clause with a rule-based extractor plus human review. The simulation uses pre-computed results.</p>`,
mount:(el)=>{
  const btn=$('#extractBtn',el), doc=$('#doc',el), list=$('#exList',el), sub=$('#exSub',el), count=$('#exCount',el);
  let reviewed=new Set();
  const updateCount=()=>{ count.textContent=`${reviewed.size} / ${EXTRACT.length} reviewed`; count.className='pill '+(reviewed.size===EXTRACT.length?'ready':'neutral'); if(reviewed.size===EXTRACT.length){ sub.textContent='All obligations confirmed — the obligation graph is live'; toast('Obligation graph created · 5 milestones · 1 invoicing rule'); } };
  btn.addEventListener('click',()=>{
    btn.disabled=true; btn.textContent='Extracting…'; doc.classList.add('running'); list.innerHTML=''; reviewed=new Set(); updateCount();
    EXTRACT.forEach((x,i)=>{
      setTimeout(()=>{
        const span=doc.querySelector(`[data-cl="${x.k}"]`); if(span){ span.classList.add('hl'); if(x.low) span.classList.add('risk'); doc.scrollTo({top:Math.max(0,span.offsetTop-140),behavior:'smooth'}); }
        const card=document.createElement('div'); card.className='ex'; card.dataset.k=x.k;
        card.innerHTML=`<div class="top"><b>${x.t}</b><span class="amt">${x.amt}</span></div>
          <div class="src"><span>Clause ${x.cl}</span>·<button type="button" data-src="${x.k}">show source</button>·<span class="conf ${x.low?'low':''}" style="--c:${x.conf}%"><i></i>${x.conf}% confidence</span></div>
          <div class="req">${x.req.map(r=>`<span>${r}</span>`).join('')}</div>
          ${x.note?`<div class="src" style="color:var(--s-risk)">⚠ ${x.note}</div>`:''}
          <div class="review"><span>Reviewer: A. Reuter</span><button type="button" data-ok="${x.k}">Confirm</button><button type="button" data-edit="${x.k}">Edit</button></div>`;
        list.appendChild(card); requestAnimationFrame(()=>card.classList.add('in'));
        sub.textContent=`${i+1} of ${EXTRACT.length} found`;
        if(i===EXTRACT.length-1){ doc.classList.remove('running'); btn.textContent='Extraction complete'; sub.textContent='6 obligations found · review each one'; }
      }, 550*(i+1));
    });
  });
  list.addEventListener('click',(e)=>{
    const b=e.target.closest('button'); if(!b) return;
    if(b.dataset.src){ $$('.cl.focus',doc).forEach(s=>s.classList.remove('focus')); const s=doc.querySelector(`[data-cl="${b.dataset.src}"]`); s.classList.add('focus'); doc.scrollTo({top:Math.max(0,s.offsetTop-140),behavior:'smooth'}); setTimeout(()=>s.classList.remove('focus'),1800); }
    if(b.dataset.ok){ b.classList.add('ok'); b.textContent='Confirmed ✓'; b.disabled=true; b.nextElementSibling.disabled=true; reviewed.add(b.dataset.ok); updateCount(); }
    if(b.dataset.edit){ toast('In the product the reviewer edits title, amount, trigger or evidence here — the source link stays.'); }
  });
}});

/* ---- 3. Graph ---- */
const OWNERS=['Sales · M. Kaltenbach','Finance · S. Brandl','Project mgmt · T. Weber','Test engineering · L. Öztürk','Logistics · P. Ndiaye','Service · J. Ritter'];
const STATE={M1:'paid',M2:'paid',M3:'risk',M4:'blocked',M5:'pending'};
const STATE_LABEL={paid:'Paid',ready:'Ready to invoice',risk:'At risk',blocked:'Blocked',pending:'Not yet due'};
CH.push({id:'graph',title:'The obligation graph',sub:'One traceable chain from clause to cash',
render:()=>`
<div class="narr"><div>
  <p class="eyebrow">Chapter 3 · The obligation graph</p>
  <h2>Every euro has a chain of custody.</h2>
  <p class="lede">Once confirmed, the contract lives as a graph: <b>clause → milestone → obligation → owner → evidence → readiness</b>. Nothing is a free-floating task. When someone asks "why can't we invoice M4 yet?", the answer is a path through this graph, not a meeting.</p>
</div>
<div class="aside"><b>Try it</b>Click a milestone to light up its chain. The chain is what the invoice package will later be assembled from — and what an auditor, a factoring partner or a new project manager can read without asking anyone.</div></div>

<div class="screen"><div class="screen-head"><div class="crumb"><b>VA-2026-0117</b><span class="sep">/</span>Obligation graph<span class="sep">/</span>as of 8 Sep 2026</div><span class="tag">6 clauses · 5 milestones · 15 obligations</span></div>
<div class="screen-body">
  <div class="graph-wrap"><div class="graph" id="graph"></div></div>
  <div class="chain" id="chain">Select a milestone to trace its chain.</div>
  <div class="graph-legend"><span class="pill ready"><i></i>Ready / paid</span><span class="pill risk"><i></i>At risk — evidence incomplete</span><span class="pill blocked"><i></i>Blocked — condition failed</span><span class="pill pending"><i></i>Not yet due</span></div>
</div></div>`,
mount:(el)=>{
  const g=$('#graph',el), chain=$('#chain',el);
  const col=(h,items)=>`<div class="gcol"><div class="gh">${h}</div>${items}</div>`;
  const clauses = S.ms.map(m=>`<div class="node" data-m="${m.id}"><b>Clause ${m.cl}</b><small>${m.pct}% · ${eur(m.amountCO||m.amount)}</small></div>`).join('')+`<div class="node" data-m="all"><b>Clause 9.6–9.7</b><small>Portal · PO ref · 30 days</small></div>`;
  const miles = S.ms.map(m=>`<button type="button" class="node m" data-m="${m.id}" aria-pressed="false"><b>${m.id} · ${m.title}</b><small>${m.trigger}</small></button>`).join('');
  const obls = S.ms.flatMap(m=>m.ev.map(e=>`<div class="node" data-m="${m.id}"><b>${e.l}</b><small>${m.id}</small></div>`)).join('');
  const owners = OWNERS.map(o=>{ const ms=S.ms.filter(m=>m.ev.some(e=>e.o===o)).map(m=>m.id); return `<div class="node" data-m="${ms.join(' ')}"><b>${o.split(' · ')[1]}</b><small>${o.split(' · ')[0]} · ${ms.join(', ')}</small></div>`; }).join('');
  const evid = S.ms.flatMap(m=>m.ev.map(e=>`<div class="node" data-m="${m.id}"><b class="mono" style="font-size:11px;font-weight:500">${e.f==='—'?'<span style="color:var(--s-blocked)">missing</span>':e.f}</b><small>${e.l}</small></div>`)).join('');
  const states = S.ms.map(m=>`<div class="node st" data-m="${m.id}"><b>${m.id}</b><span class="pill ${STATE[m.id]==='paid'?'paid':STATE[m.id]}"><i></i>${STATE_LABEL[STATE[m.id]]}</span></div>`).join('');
  g.innerHTML = col('Clause',clauses)+col('Milestone',miles)+col('Obligation',obls)+col('Owner',owners)+col('Evidence',evid)+col('Readiness',states);
  const CHAINS={
    M1:'Clause 9.1 → M1 advance → 3 obligations (contract, guarantee, PO) → Sales + Finance → 3 files present → <b>Paid 24 Feb 2026</b>.',
    M2:'Clause 9.2 → M2 FAT → protocol + test report + deviations closed → Project mgmt + Test engineering → 3 files present → <b>Paid 15 Aug 2026</b>. The deviation waiver was the last file in; without it the FAT invoice would have been challenged.',
    M3:'Clause 9.3 (+ CO-02) → M3 delivery → CMR, packing list, insurance certificate, countersigned change order → Logistics + Sales → <b>1 of 4 files missing</b>: the transport insurance certificate. Under DAP the seller carries risk to Västerås — the customer will ask for it. <b>At risk.</b>',
    M4:'Clause 9.4 (+ Cl. 13) → M4 site acceptance → signed SAT protocol, punch list closed, commissioning report, training record → Project mgmt + Service → <b>2 of 4 missing</b>, and the protocol cannot be signed while punch items are open. <b>Blocked.</b>',
    M5:'Clause 9.5 → M5 retention → warranty guarantee OR 12-month expiry → Finance → nothing due yet. ClearMilestone will surface the guarantee option as soon as M4 is accepted, because it can pull €92,500 forward by a year.',
  };
  g.addEventListener('click',(e)=>{
    const b=e.target.closest('.node.m'); if(!b) return;
    const id=b.dataset.m; const was=b.getAttribute('aria-pressed')==='true';
    $$('.node.m',g).forEach(n=>n.setAttribute('aria-pressed','false')); $$('.node',g).forEach(n=>n.classList.remove('on'));
    if(was){ g.classList.remove('filtered'); chain.innerHTML='Select a milestone to trace its chain.'; return; }
    b.setAttribute('aria-pressed','true'); g.classList.add('filtered');
    $$('.node',g).forEach(n=>{ const ms=(n.dataset.m||'').split(' '); if(ms.includes(id)||ms.includes('all')) n.classList.add('on'); });
    const m=S.ms.find(x=>x.id===id);
    chain.innerHTML=`<b>${m.id} · ${m.title}</b> — ${CHAINS[id]}<div class="path"><span>Cl. ${m.cl}</span><em>→</em><span>${m.id}</span><em>→</em><span>${m.ev.length} obligations</span><em>→</em><span>${[...new Set(m.ev.map(x=>x.o.split(' · ')[0]))].join(' + ')}</span><em>→</em><span>${m.ev.filter(x=>x.f!=='—').length}/${m.ev.length} evidence</span><em>→</em><span>${STATE_LABEL[STATE[id]]}</span></div>`;
  });
}});

/* ---- 4. Execution ---- */
const EVENTS=[
  {d:'12 Jan',k:'ok',t:'Contract signed · 6 obligations confirmed by A. Reuter',s:'M1 advance-payment guarantee requested from the bank — M1 at risk until it arrives'},
  {d:'26 Jan',k:'ok',t:'Advance-payment guarantee filed by Finance',s:'M1 turns ready · invoice package assembled and submitted via portal on 27 Jan'},
  {d:'24 Feb',k:'ok',t:'M1 paid — €370,000 received',s:'28 days after a compliant invoice'},
  {d:'3 Apr',k:'co',t:'Change order CO-02 signed: second vision inspection station, +€96,000',s:'Attached to M3 per Clause 15.2 · M3 becomes €558,500 · new obligation "CO-02 countersigned" added · contract now €1,946,000'},
  {d:'18 Jun',k:'warn',t:'FAT performed in Karlsruhe · protocol signed with 3 deviations',s:'M2 at risk: Clause 9.2 requires deviations closed or waived before invoicing — owner T. Weber, due 15 Jul'},
  {d:'15 Jul',k:'ok',t:'Deviations closed, waiver countersigned by Lindqvist',s:'M2 ready · invoiced 16 Jul · paid 15 Aug (€555,000)'},
  {d:'24 Jul',k:'warn',t:'Line delivered DAP Västerås · CMR signed by consignee',s:'M3 at risk: transport insurance certificate not filed · P. Ndiaye assigned · packing list confirms CO-02 scope'},
  {d:'26 Aug',k:'bad',t:'SAT performed · 2 punch items open · protocol unsigned',s:'M4 blocked: safety-fence interlock (Service) and Swedish HMI language pack (Software) · both assigned with due dates · finance is told not to invoice yet'},
  {d:'8 Sep',k:'ok',t:'Today',s:'€925,000 paid · €558,500 at risk · €370,000 blocked · €92,500 not yet due'},
];
const MSTATE=[ // per event index: state for M1..M5
  ['risk','pending','pending','pending','pending'],
  ['ready','pending','pending','pending','pending'],
  ['paid','pending','pending','pending','pending'],
  ['paid','pending','pending','pending','pending'],
  ['paid','risk','pending','pending','pending'],
  ['paid','ready','pending','pending','pending'],
  ['paid','paid','risk','pending','pending'],
  ['paid','paid','risk','blocked','pending'],
  ['paid','paid','risk','blocked','pending'],
];
CH.push({id:'execution',title:'Eight months of execution',sub:'Change orders, tests, shipping — readiness updates live',
render:()=>`
<div class="narr"><div>
  <p class="eyebrow">Chapter 4 · Execution</p>
  <h2>The project moves. The graph moves with it.</h2>
  <p class="lede">From January to September the line is built, changed, tested, shipped and installed. Each event either <b>adds evidence</b>, <b>changes an obligation</b> (a change order) or <b>fails a condition</b> (open punch items). Finance never has to ask "can we invoice?" — the readiness state answers it, and every amber or red item already has an owner and a date.</p>
</div>
<div class="aside"><b>Try it</b>Drag the timeline. Watch M3 change value when the change order lands, and watch the same evidence gaps that cost 31 days in Chapter 1 show up the day they occur.</div></div>

<div class="screen"><div class="screen-head"><div class="crumb"><b>VA-2026-0117</b><span class="sep">/</span>Timeline</div><span class="tag">Drag to move through 2026</span></div>
<div class="screen-body">
  <div class="timeline-ctl"><div><input type="range" id="tl" min="0" max="8" value="0" step="1" aria-label="Project timeline"><div class="months"><span>Jan</span><span>Feb</span><span>Mar</span><span>Apr</span><span>May</span><span>Jun</span><span>Jul</span><span>Aug</span><span>Sep</span></div></div><div class="date-now" id="tlDate">12 Jan 2026</div></div>
  <div class="kpis" id="tlKpi"></div>
  <div class="ms-strip" id="msStrip" style="margin-top:12px"></div>
  <div class="panel feed" id="feed" style="margin-top:12px"></div>
</div></div>`,
mount:(el)=>{
  const tl=$('#tl',el), date=$('#tlDate',el), kpi=$('#tlKpi',el), strip=$('#msStrip',el), feed=$('#feed',el);
  const evGot=(mi,t)=>{ // which evidence present at t
    const m=S.ms[mi]; return m.ev.map((e,ei)=>{
      if(mi===0) return t>=1||ei!==1; // guarantee at t1
      if(mi===1) return t>=5 ? true : (t>=4 && ei<2);
      if(mi===2) return t>=6 ? (ei!==2) : (t>=3 && ei===3);
      if(mi===3) return t>=7 && ei>=2;
      return false; });
  };
  const draw=()=>{
    const t=+tl.value; date.textContent=EVENTS[t].d+' 2026';
    const st=MSTATE[t]; const co=t>=3;
    const amt=(i)=> i===2 ? (co?S.ms[2].amountCO:S.ms[2].amount) : S.ms[i].amount;
    const sum=(k)=> st.reduce((a,s,i)=> a+(s===k?amt(i):0),0);
    kpi.innerHTML=`<div class="kpi"><div class="v">${eur(co?S.valueCO:S.value)}</div><div class="l">Contract value${co?' · incl. CO-02':''}</div></div><div class="kpi"><div class="v" style="color:var(--mint)">${eur(sum('paid'))}</div><div class="l">Paid</div></div><div class="kpi ready"><div class="v">${eur(sum('ready'))}</div><div class="l">Ready to invoice</div></div><div class="kpi risk"><div class="v">${eur(sum('risk'))}</div><div class="l">At risk</div></div><div class="kpi blocked"><div class="v">${eur(sum('blocked'))}</div><div class="l">Blocked</div></div>`;
    strip.innerHTML=S.ms.map((m,i)=>{ const got=evGot(i,t); const s=st[i]; return `<div class="ms ${s==='paid'?'paid':''}"><div class="t"><span>${m.id}</span><span class="pill ${s==='paid'?'paid':s}"><i></i>${STATE_LABEL[s]}</span></div><div class="a">${m.title} · ${eur(amt(i))}${i===2&&co?' <span style="color:var(--mint)">+CO-02</span>':''}</div><div class="ev">${m.ev.map((e,ei)=>{ if(i===2&&ei===3&&!co) return ''; const bad=(s==='blocked'&&!got[ei])||(s==='risk'&&!got[ei]); return `<div class="${got[ei]?'got':bad?'bad':''}">${e.l}</div>`; }).join('')}</div></div>`; }).join('');
    feed.innerHTML=EVENTS.slice(0,t+1).reverse().map(e=>`<div class="f ${e.k}"><span class="d">${e.d}</span><span class="ic">${e.k==='ok'?'✓':e.k==='bad'?'!':e.k==='warn'?'!':'Δ'}</span><span>${e.t}<small>${e.s}</small></span></div>`).join('');
  };
  tl.addEventListener('input',draw); draw();
  // gentle autoplay once
  let i=0; const auto=setInterval(()=>{ if(!el.classList.contains('active')||i>=8){ clearInterval(auto); return; } i++; tl.value=i; draw(); },900);
  tl.addEventListener('pointerdown',()=>clearInterval(auto),{once:true});
}});

/* ---- 5. Readiness ---- */
CH.push({id:'readiness',title:'The pre-invoice readiness check',sub:'Green, amber, red — before finance presses send',
render:()=>`
<div class="narr"><div>
  <p class="eyebrow">Chapter 5 · Readiness check</p>
  <h2>Red means "don't invoice yet" — and says exactly why.</h2>
  <p class="lede">It is 26 August. The site-acceptance test just happened, and in Chapter 1 this is where finance sent an invoice that bounced. Here the readiness check for M4 shows <b>2 of 5 conditions unmet</b>, who owns each, and what closes it. When the last one turns green, the invoice package is assembled from the evidence already in the graph — <b>source-linked and audit-ready</b>.</p>
</div>
<div class="aside"><b>Try it</b>Walk the milestone from blocked to ready with the button on the right. Each step is something a real person on the Veltmann team does; ClearMilestone routes it, tracks it and proves it.</div></div>

<div class="screen"><div class="screen-head"><div class="crumb"><b>M4</b><span class="sep">/</span>Site acceptance & commissioning · €370,000<span class="sep">/</span>Readiness</div><span class="tag" id="rdDate">26 Aug 2026</span></div>
<div class="screen-body ready-layout">
  <div>
    <div class="panel"><div class="panel-head"><span>Obligations under Clause 9.4 + 13</span><span class="meta" id="rdMeta">3 / 5 met</span></div><div id="oblList"></div></div>
  </div>
  <div>
    <div class="panel"><div class="gauge"><svg width="84" height="84" viewBox="0 0 84 84" aria-hidden="true"><circle cx="42" cy="42" r="34" fill="none" stroke="rgba(255,255,255,.08)" stroke-width="9"/><circle id="gaugeArc" cx="42" cy="42" r="34" fill="none" stroke="var(--s-blocked)" stroke-width="9" stroke-linecap="round" stroke-dasharray="213.6" stroke-dashoffset="106.8" transform="rotate(-90 42 42)" style="transition:stroke-dashoffset .6s,stroke .6s"/></svg><div class="gt"><b id="gaugePct">50%</b><span id="gaugeState" class="pill blocked"><i></i>Blocked</span><br><small id="gaugeNote">Do not invoice. Protocol unsigned; punch list open.</small></div></div></div>
    <div style="margin-top:12px;display:flex;gap:8px;flex-wrap:wrap"><button class="btn primary" id="rdBtn" type="button">Send assignments to owners</button></div>
    <div class="panel" style="margin-top:12px"><div class="panel-head"><span>Invoice support package</span><span class="meta" id="mfMeta">not assembled</span></div><div id="manifest"><div class="locked"><b>Locked until readiness is 100%</b>The package is generated from the evidence graph — no drag-and-drop, no re-typing.</div></div></div>
  </div>
</div></div>`,
mount:(el)=>{
  const list=$('#oblList',el), btn=$('#rdBtn',el), arc=$('#gaugeArc',el), pct=$('#gaugePct',el), state=$('#gaugeState',el), note=$('#gaugeNote',el), meta=$('#rdMeta',el), mf=$('#manifest',el), mfMeta=$('#mfMeta',el), rdDate=$('#rdDate',el);
  const O=[
    {l:'SAT protocol signed by customer',s:'miss',who:'Project mgmt · T. Weber',sub:'Customer will not sign while punch items are open (Cl. 12.3 / 9.4)',due:'blocked by #2'},
    {l:'Punch list closed or waived in writing',s:'miss',who:'Service · J. Ritter',sub:'2 open: safety-fence interlock (Service) · Swedish HMI language pack (Software · D. Sato)',due:'due 3 Sep'},
    {l:'Commissioning report',s:'ok',who:'Service · J. Ritter',sub:'Commissioning_BML-4.pdf · 25 Aug · reviewed by A. Reuter'},
    {l:'Operator training record (signed attendance, Cl. 13)',s:'ok',who:'Service · J. Ritter',sub:'Training_Attendance_2026-08-25.pdf · 8 operators · reviewed'},
    {l:'Invoice rule 9.6: portal + PO 4500-118-207 + milestone ref',s:'ok',who:'Finance · S. Brandl',sub:'Prefilled from the graph · will be validated at submission'},
  ];
  let step=0;
  const draw=()=>{
    list.innerHTML=O.map(o=>`<div class="obl ${o.s}"><span class="st">${o.s==='ok'?'✓':o.s==='warn'?'…':'!'}</span><div><b>${o.l}</b><small>${o.sub}</small></div><div class="who">${o.who}${o.due?`<em>${o.due}</em>`:''}</div></div>`).join('');
    const met=O.filter(o=>o.s==='ok').length, total=O.length, p=Math.round(met/total*100);
    meta.textContent=`${met} / ${total} met`; pct.textContent=p+'%'; arc.style.strokeDashoffset=String(213.6*(1-p/100));
    const blocked=O.some(o=>o.s==='miss'), warn=O.some(o=>o.s==='warn');
    const cls=blocked?'blocked':warn?'risk':'ready';
    arc.style.stroke = cls==='ready'?'var(--s-ready)':cls==='risk'?'var(--s-risk)':'var(--s-blocked)';
    state.className='pill '+cls; state.innerHTML=`<i></i>${cls==='ready'?'Ready to invoice':cls==='risk'?'In progress':'Blocked'}`;
  };
  const STEPS=[
    {label:'Send assignments to owners',after:()=>{ O[1].s='warn'; O[1].sub='Assigned · interlock → J. Ritter (due 2 Sep) · HMI pack → D. Sato (due 3 Sep) · customer PM copied'; O[1].due='in progress'; O[0].due='waiting on #2'; note.textContent='Two owners notified with due dates. Finance sees the same status — no separate email thread.'; rdDate.textContent='26 Aug 2026'; toast('2 assignments sent · reminders scheduled'); }},
    {label:'Simulate: punch items closed',after:()=>{ O[1].s='ok'; O[1].sub='Punch_List_BML-4_closed.pdf · both items signed off by Lindqvist site lead · 3 Sep'; O[1].due=''; O[0].s='warn'; O[0].sub='Signature request sent to Lindqvist with the closed punch list attached'; O[0].due='requested 3 Sep'; note.textContent='Punch list closed with the customer\'s sign-off. Only the protocol signature is outstanding.'; rdDate.textContent='3 Sep 2026'; }},
    {label:'Simulate: customer signs SAT protocol',after:()=>{ O[0].s='ok'; O[0].sub='SAT_Protokoll_BML-4_signed.pdf · signed by E. Lindqvist, plant manager · 4 Sep · reviewed by A. Reuter'; O[0].due=''; note.textContent='All conditions under 9.4 and 13 are met and reviewed. Invoice may be issued.'; rdDate.textContent='4 Sep 2026'; toast('M4 is ready to invoice · €370,000'); }},
    {label:'Assemble invoice package',after:()=>{
      mfMeta.textContent='assembled 5 Sep · 6 files · manifest v1';
      mf.innerHTML=`<div class="mf">
<div class="mfrow"><span>package</span><b>VA-2026-0117 / M4 / v1 · assembled 5 Sep 2026</b></div>
<div class="mfrow"><span>counterparty</span><b>Lindqvist Cell Technologies AB · PO 4500-118-207</b></div>
<div class="mfrow"><span>milestone</span><b>9.4 Site acceptance & commissioning · EUR 370,000.00</b></div>
<div class="mfrow"><span>readiness</span><b class="ok">READY · 5 / 5 conditions · reviewed by A. Reuter</b></div>
<div class="mfrow"><span>tax note</span><b>Intra-EU B2B supply with installation · reverse charge, Art. 196 VAT Directive</b></div>
<div class="mfh">Conditions and evidence</div>
<div class="mfc"><span class="ok">✓</span><div><b>9.4 · SAT protocol signed</b><small>SAT_Protokoll_BML-4_signed.pdf · sha256 7f3a…c19e · p.2 signed E. Lindqvist · source §9.4 p.12</small></div></div>
<div class="mfc"><span class="ok">✓</span><div><b>9.4 · Punch list closed</b><small>Punch_List_BML-4_closed.pdf · sha256 b02d…44e7 · items 1–2 closed 3 Sep · source §12.3 p.14</small></div></div>
<div class="mfc"><span class="ok">✓</span><div><b>9.4 · Commissioning report</b><small>Commissioning_BML-4.pdf · sha256 91cc…0a51</small></div></div>
<div class="mfc"><span class="ok">✓</span><div><b>13.1 · Training attendance</b><small>Training_Attendance_2026-08-25.pdf · sha256 e8d1…77b0 · 8 operators · source §13.1 p.15</small></div></div>
<div class="mfc"><span class="ok">✓</span><div><b>9.6 · Submission rule</b><small>portal · PO ref · milestone ref — pre-validated, see Chapter 6</small></div></div>
</div>`;
      note.textContent='Package generated from the graph. Every line points at a file, a page and a reviewer.'; btn.disabled=true; btn.textContent='Package assembled ✓'; rdDate.textContent='5 Sep 2026'; toast('Invoice support package assembled');
    }},
  ];
  btn.addEventListener('click',()=>{ if(step>=STEPS.length) return; STEPS[step].after(); step++; draw(); if(step<STEPS.length) btn.textContent=STEPS[step].label; });
  draw();
}});

/* ---- 6. Transaction ---- */
CH.push({id:'transaction',title:'The B2B transaction',sub:'Portal submission, three-way match, cash',
render:()=>`
<div class="narr"><div>
  <p class="eyebrow">Chapter 6 · The transaction</p>
  <h2>A compliant invoice, first time, into the customer's system.</h2>
  <p class="lede">Large buyers do not process emailed PDFs. They run supplier portals with mandatory fields, attachment rules and a three-way match between <b>purchase order</b>, <b>acceptance evidence</b> and <b>invoice</b>. ClearMilestone fills the submission from the graph, attaches the package and checks the rules <b>before</b> the customer's accounts-payable team can reject anything.</p>
</div>
<div class="aside"><b>The transaction, made honest</b>The invoice is not "sent". It is validated against the contract's own rules (Clause 9.6), matched by the buyer, approved and paid 30 days after compliant receipt (Clause 9.7). Every stage is visible to Veltmann's CFO.</div></div>

<div class="screen"><div class="screen-head"><div class="crumb"><b>M4</b><span class="sep">/</span>Invoice VA-INV-2026-0412<span class="sep">/</span>Submission</div><span class="tag">Buyer-side portal, simulated</span></div>
<div class="screen-body">
  <div class="grid-2">
    <div class="portal">
      <div class="ph">Lindqvist Supplier Portal <span>Invoice submission · supplier 20881 Veltmann Automation GmbH</span></div>
      <div class="pf">
        <div class="field"><label>Purchase order</label><div>4500-118-207 <span class="chk">✓ matches</span></div></div>
        <div class="field"><label>Milestone reference</label><div>9.4 · Site acceptance <span class="chk">✓</span></div></div>
        <div class="field"><label>Invoice number</label><div>VA-INV-2026-0412</div></div>
        <div class="field"><label>Invoice date</label><div>05.09.2026</div></div>
        <div class="field"><label>Net amount</label><div>EUR 370,000.00 <span class="chk">✓ ≤ open PO</span></div></div>
        <div class="field"><label>VAT</label><div>0% · reverse charge (Art. 196 VAT Directive) <span class="chk">✓</span></div></div>
        <div class="field wide"><label>Acceptance evidence</label><div>SAT protocol signed 04.09.2026 · punch list closed <span class="chk">✓ required for 9.4</span></div></div>
      </div>
      <div class="att"><span>VA-INV-2026-0412.pdf</span><span>SAT_Protokoll_BML-4_signed.pdf</span><span>Punch_List_BML-4_closed.pdf</span><span>Commissioning_BML-4.pdf</span><span>Training_Attendance.pdf</span><span>manifest_M4_v1.json</span></div>
      <div class="pfoot"><span id="pfootMsg">Pre-check: <span class="ok">7 / 7 rules pass</span></span><button class="btn primary small" id="submitBtn" type="button" style="color:#061411">Submit invoice</button></div>
    </div>
    <div>
      <div class="panel" style="padding:14px"><h3>What the customer's system does next</h3><p class="sub">Each step is where a non-compliant invoice would have stalled.</p>
        <div class="steps" id="txSteps" style="grid-template-columns:1fr;gap:6px">
          <div class="step"><b>Received</b>Portal intake<small>5 Sep</small></div>
          <div class="step"><b>Format & field validation</b>PO, milestone ref, tax note, attachments<small>5 Sep</small></div>
          <div class="step"><b>Three-way match</b>PO 4500-118-207 ↔ SAT protocol ↔ invoice<small>8 Sep</small></div>
          <div class="step"><b>Approved for payment</b>Plant manager + AP<small>10 Sep</small></div>
          <div class="step"><b>Paid</b>EUR 370,000.00 · SEPA<small>5 Oct · day 30</small></div>
        </div>
      </div>
      <div class="cash-compare">
        <div class="cc"><div class="h">Without · Chapter 1</div><div class="v num">71<small>days SAT → cash</small></div><p>1 rejection · re-submitted 6 Oct · paid 5 Nov</p></div>
        <div class="cc good"><div class="h">With ClearMilestone</div><div class="v num">40<small>days SAT → cash</small></div><p>0 rejections · compliant on 5 Sep · paid 5 Oct</p></div>
      </div>
    </div>
  </div>
</div></div>
<p class="hint">The portal shown is a generic stand-in for the Coupa / Ariba / Basware-style systems large buyers use. Field rules are taken from Clause 9.6 of the fictional contract.</p>`,
mount:(el)=>{
  const btn=$('#submitBtn',el), steps=$$('.step',el), msg=$('#pfootMsg',el);
  btn.addEventListener('click',()=>{
    btn.disabled=true; btn.textContent='Submitted';
    steps.forEach((s,i)=>setTimeout(()=>{ steps.forEach(x=>x.classList.remove('now')); s.classList.add(i===steps.length-1?'done':'now'); if(i>0) steps[i-1].classList.add('done'); if(i===steps.length-1){ msg.innerHTML='<span class="ok">Paid 5 Oct 2026 · EUR 370,000.00</span> · matched to milestone M4 in ClearMilestone'; toast('€370,000 received · M4 closed · M5 retention now trackable'); } },700*(i+1)));
  });
}});

/* ---- 7. Portfolio ---- */
const PORT=[
  ['Lindqvist Cell Technologies AB','SE','BML-4 assembly line',0,558.5,370,'T. Weber'],
  ['Ostrava Powertrain s.r.o.','CZ','Rotor balancing cell',620,0,0,'K. Novak'],
  ['Marquette Solar Systems SAS','FR','Module lamination line',480,310,0,'T. Weber'],
  ['Haugen Maritime AS','NO','Propeller machining cell',0,0,540,'R. Fischer'],
  ['Bekaert-Lauwers NV','BE','Wire handling automation',750,0,0,'K. Novak'],
  ['Piemonte Robotics S.p.A.','IT','Welding cell ×2',390,420,0,'R. Fischer'],
  ['Zuidhaven Logistics BV','NL','Sorter retrofit',0,260,380,'T. Weber'],
  ['Rheinland Presswerk GmbH','DE','Press-line safety upgrade',310,0,0,'K. Novak'],
  ['Arden Composite Ltd','UK','Autoclave loading system',0,480,220,'R. Fischer'],
  ['Sønderborg Wind A/S','DK','Blade-root drilling',560,0,0,'K. Novak'],
  ['Tarragona Packaging SL','ES','End-of-line palletiser',0,370,0,'T. Weber'],
  ['Krakow Cell Assembly Sp. z o.o.','PL','Cell stacking line',420,0,350,'R. Fischer'],
  ['Helvetic Precision AG','CH','Micro-assembly cell',570,0,0,'K. Novak'],
  ['Aalto Battery Oy','FI','Formation & ageing line',0,801.5,640,'T. Weber'],
];
const FORECAST=[['Sep',1650,900,700],['Oct',1400,1100,900],['Nov',700,800,600],['Dec',350,400,300]];
const BLOCKERS=[['Unsigned acceptance protocol (FAT/SAT)',5,'€1.41M'],['Missing shipping / insurance documents (DAP/CIP)',4,'€0.92M'],['Open punch list before acceptance',3,'€0.86M'],['PO / portal reference mismatch',3,'€0.71M'],['Change order not countersigned',2,'€0.34M']];
CH.push({id:'portfolio',title:'The CFO view',sub:'Fourteen contracts, one question: what can we invoice?',
render:()=>`
<div class="narr"><div>
  <p class="eyebrow">Chapter 7 · Portfolio</p>
  <h2>Cash you can invoice, cash at risk, cash blocked — across every project.</h2>
  <p class="lede">Zoom out from one contract to Veltmann's whole order book: <b>14 active contracts, €24.6M contracted, €9.8M in open milestones</b>. Today that picture lives in a spreadsheet the controller rebuilds every month. Here it is live, and every blocked euro has a named reason and a named owner.</p>
</div>
<div class="aside"><b>Who this is for</b>The finance director sees the same evidence graph as the project managers — aggregated. Blockers become a management list, not a surprise at quarter end.</div></div>

<div class="screen"><div class="screen-head"><div class="crumb"><b>Veltmann Automation GmbH</b><span class="sep">/</span>Portfolio readiness<span class="sep">/</span>8 Sep 2026</div><span class="tag">Fictional portfolio</span></div>
<div class="screen-body">
  <div class="kpis"><div class="kpi"><div class="v">€24.6M</div><div class="l">Contracted · 14 active contracts</div></div><div class="kpi"><div class="v">€9.8M</div><div class="l">Open milestone value</div></div><div class="kpi ready"><div class="v">€4.1M</div><div class="l">Ready to invoice</div></div><div class="kpi risk"><div class="v">€3.2M</div><div class="l">At risk · evidence incomplete</div></div><div class="kpi blocked"><div class="v">€2.5M</div><div class="l">Blocked · condition failed</div></div></div>
  <div class="dash" style="margin-top:12px">
    <div class="panel chart" style="position:relative"><div class="ct"><b>Expected invoiceable value by month</b><span>€k · next four months · by readiness</span></div><div id="fcChart"></div><div class="legend"><span><i style="background:var(--s-ready)"></i>Ready</span><span><i style="background:var(--s-risk)"></i>At risk</span><span><i style="background:var(--s-blocked)"></i>Blocked</span></div><div class="tip" id="fcTip"></div>
      <details class="tableview"><summary>Show as table</summary><table class="tbl" style="margin-top:6px"><thead><tr><th>Month</th><th class="r">Ready</th><th class="r">At risk</th><th class="r">Blocked</th></tr></thead><tbody>${FORECAST.map(r=>`<tr><td>${r[0]}</td><td class="r">${r[1]}</td><td class="r">${r[2]}</td><td class="r">${r[3]}</td></tr>`).join('')}</tbody></table></details></div>
    <div class="panel blockers"><div class="panel-head"><span>Top blockers across the portfolio</span><span class="meta">contracts · value</span></div>${BLOCKERS.map(b=>`<div class="rowitem"><span class="cnt">${b[1]}</span><span class="name" style="font-weight:500">${b[0]}</span><span class="amt">${b[2]}</span></div>`).join('')}</div>
  </div>
  <div class="panel" style="margin-top:12px"><div class="panel-head"><span>Contracts</span><div class="filters" style="margin:0"><button class="chip" data-f="all" aria-pressed="true" type="button">All 14</button><button class="chip" data-f="ready" type="button">Has ready</button><button class="chip" data-f="risk" type="button">Has at-risk</button><button class="chip" data-f="blocked" type="button">Has blocked</button></div></div>
    <div style="overflow-x:auto"><table class="tbl" id="portTbl"><thead><tr><th>Customer</th><th>Project</th><th>Readiness split</th><th class="r">Ready</th><th class="r">At risk</th><th class="r">Blocked</th><th>Owner</th></tr></thead><tbody></tbody></table></div>
  </div>
</div></div>`,
mount:(el)=>{
  // chart
  const W=560,H=220,pl=44,pr=10,pt=10,pb=28; const max=3500; const gw=(W-pl-pr)/FORECAST.length;
  const y=(v)=>pt+(H-pt-pb)*(1-v/max);
  let svg=`<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Stacked bars of expected invoiceable value per month by readiness">`;
  [0,1000,2000,3000].forEach(v=>{ svg+=`<line class="grid" x1="${pl}" x2="${W-pr}" y1="${y(v)}" y2="${y(v)}"/><text x="${pl-6}" y="${y(v)+4}" text-anchor="end">${v?v/1000+'k':'0'}</text>`; });
  FORECAST.forEach((r,i)=>{ const x=pl+gw*i+gw*.22, bw=gw*.56; let acc=0; const cols=['var(--s-ready)','var(--s-risk)','var(--s-blocked)']; const names=['Ready','At risk','Blocked'];
    [r[1],r[2],r[3]].forEach((v,k)=>{ const y1=y(acc+v), y0=y(acc); svg+=`<rect x="${x}" y="${y1+1}" width="${bw}" height="${Math.max(0,y0-y1-2)}" fill="${cols[k]}" rx="${k===2?3:0}" data-tip="${r[0]} · ${names[k]}: €${v}k"/>`; acc+=v; });
    svg+=`<text x="${x+bw/2}" y="${H-8}" text-anchor="middle">${r[0]}</text><text x="${x+bw/2}" y="${y(acc)-5}" text-anchor="middle" style="fill:var(--screen-ink);font-weight:600">€${(acc/1000).toFixed(2).replace(/0+$/,'').replace(/\.$/,'')}M</text>`; });
  svg+=`<line class="axis" x1="${pl}" x2="${W-pr}" y1="${y(0)}" y2="${y(0)}"/></svg>`;
  $('#fcChart',el).innerHTML=svg;
  const tip=$('#fcTip',el), chartEl=$('#fcChart',el).parentElement;
  $('#fcChart',el).addEventListener('mousemove',(e)=>{ const r=e.target.closest('rect[data-tip]'); if(!r){ tip.classList.remove('show'); return; } const b=chartEl.getBoundingClientRect(); tip.textContent=r.dataset.tip; tip.style.left=(e.clientX-b.left+12)+'px'; tip.style.top=(e.clientY-b.top-30)+'px'; tip.classList.add('show'); });
  $('#fcChart',el).addEventListener('mouseleave',()=>tip.classList.remove('show'));
  // table
  const tb=$('#portTbl tbody',el);
  const drawT=(f)=>{ tb.innerHTML=PORT.filter(p=> f==='all' || (f==='ready'&&p[3]) || (f==='risk'&&p[4]) || (f==='blocked'&&p[5])).map(p=>{ const tot=p[3]+p[4]+p[5]; return `<tr><td><b style="font-weight:600">${p[0]}</b><br><span style="font-size:11px;color:var(--screen-muted)">${p[1]}</span></td><td style="color:var(--screen-muted)">${p[2]}</td><td><div class="stack" title="ready/at risk/blocked"><i style="width:${p[3]/tot*100}%;background:var(--s-ready)"></i><i style="width:${p[4]/tot*100}%;background:var(--s-risk)"></i><i style="width:${p[5]/tot*100}%;background:var(--s-blocked)"></i></div></td><td class="r">${p[3]?eurk(p[3]):'—'}</td><td class="r">${p[4]?eurk(p[4]):'—'}</td><td class="r">${p[5]?eurk(p[5]):'—'}</td><td style="font-family:var(--mono);font-size:11.5px;color:var(--screen-muted)">${p[6]}</td></tr>`; }).join(''); };
  drawT('all');
  $$('.chip',el).forEach(c=>c.addEventListener('click',()=>{ $$('.chip',el).forEach(x=>x.setAttribute('aria-pressed','false')); c.setAttribute('aria-pressed','true'); drawT(c.dataset.f); }));
}});

/* ---- 8. Fit ---- */
CH.push({id:'fit',title:'Where we fit — and what is different',sub:'The categories that touch this problem, and where each one stops',
render:()=>`
<div class="narr"><div>
  <p class="eyebrow">Chapter 8 · Where we fit</p>
  <h2>Others touch this problem. None of them stand where the invoice is born.</h2>
  <p class="lede">We are not claiming nobody has thought about evidence and payment. Several categories do — and we are happy to learn from them. The gap is specific: <b>on the seller's side, before the invoice exists, for milestone-based machinery and engineering contracts under European contract conventions.</b> That is where ClearMilestone stands.</p>
</div>
<div class="aside"><b>Reading this page</b>Each card names a category, what it does well, and the exact point where it stops. The public page stays at category level; the investor view adds named companies from our own research.</div></div>

<div class="paper">
<div class="fit">
  <div class="fitcard"><div class="who">Construction "pay-app" software</div><h3>Assembles billing packages before payment — for building sites</h3><p>Progress claims, lien waivers and compliance documents are collected before a payment application goes to the owner. The mechanism is the closest cousin to ours.</p><div class="stop"><b>Stops at:</b> US-style construction billing (AIA G702/G703, lien law). Not built for machinery contracts with FAT/SAT, Abnahmeprotokoll, bank guarantees or Werkvertrag acceptance.</div><div class="names investor-only"><b>Named:</b> Oracle Textura, Procore Pay, GCPay, Siteline ($18.4M, Menlo), Flashtract (acquired by Trimble), Payapps (acquired by Autodesk). <b>Sablono</b> (Berlin, €5.3M Series A with Nemetschek) captures verified progress and sells "automated payment valuation" with a renewables case study — the most dangerous name in a DACH room; it lives in construction progress tracking, not in the seller's contract-to-invoice chain.</div></div>
  <div class="fitcard"><div class="who">Contract lifecycle & obligation management</div><h3>Knows what the contract says. Does not know if you can prove it.</h3><p>CLM suites extract obligations and track milestones — a real advance over PDFs in folders.</p><div class="stop"><b>Stops at:</b> the contract. No evidence, no readiness state, no link to the outgoing invoice. Mostly bought for the buy side and for legal, not for the project team that has to collect proof.</div><div class="names investor-only"><b>Named:</b> Icertis (Obligation Management since 2018), Agiloft (launched Dec 2025). The category is consolidating around the same problem statement — none connect obligations to outgoing billing.</div></div>
  <div class="fitcard"><div class="who">Buy-side invoice validation</div><h3>The customer's tool that rejects your invoice</h3><p>Four-way matching of PO, receipt, acceptance and invoice on the buyer's side is exactly why non-compliant invoices bounce in Chapter 1.</p><div class="stop"><b>Stops at:</b> the buyer. It validates the invoices they receive. ClearMilestone produces the invoice you send so it passes that validation first time.</div><div class="names investor-only"><b>Named:</b> Sirion (~$171M raised; began as contract-performance / invoice validation, now obligation management and 4-way matching — buy-side). Rebuttal to prepare: Sirion checks the invoice you receive; we build the one you send.</div></div>
  <div class="fitcard"><div class="who">ERP milestone billing</div><h3>Holds the billing schedule. Someone still flips the switch by hand.</h3><p>Every serious ERP has a milestone billing plan. It knows the amount and the date.</p><div class="stop"><b>Stops at:</b> "Ready for invoice" is a manual flag. Nothing upstream checks whether the evidence exists — ERPs own the schedule, not the proof. ClearMilestone is the layer that sets that flag with evidence attached.</div><div class="names investor-only"><b>Named:</b> SAP S/4HANA milestone billing, Microsoft Dynamics 365 Project Operations (its own documentation shows the milestone set to "Ready for Invoice" by hand). We integrate here in phase 3; we do not replace it.</div></div>
  <div class="fitcard"><div class="who">AR automation, e-invoicing & collections</div><h3>Starts after the invoice exists</h3><p>Dunning, cash application, e-invoicing networks, factoring — a large and mature market.</p><div class="stop"><b>Stops at:</b> the invoice. If the invoice is wrong or unprovable, these tools chase faster; they cannot make it payable. We hand them a compliant invoice instead of a dispute.</div><div class="names investor-only"><b>Named:</b> the broad AR/collections and e-invoicing vendors. Not competitors — future distribution and financing partners (Chapter 9).</div></div>
  <div class="fitcard"><div class="who">Training and consulting</div><h3>How the market solves this today: people</h3><p>Industry associations sell certificate courses in contract and claims management for project managers. The problem is real enough that companies pay to train for it.</p><div class="stop"><b>Stops at:</b> knowledge in heads and checklists in Excel. It leaves with the person. ClearMilestone turns the checklist into a system the whole team and the CFO can see.</div><div class="names investor-only"><b>Named:</b> VDMA Academy and Maschinenbau-Institut certificate courses in Vertrags- und Claimsmanagement. No funded startup found in the exact wedge 2023–2026 (own research, Sept 2026).</div></div>
</div>
<div class="inv-banner">Investor view is on. Company names come from our own desk research (September 2026) and should be re-verified before being quoted externally.</div>
<button class="toggle-inv" id="invToggle" type="button">Show investor view (named companies)</button>

<div class="why">
  <div><b>Seller-side, pre-invoice</b><p>Every neighbouring tool acts on the buyer's side or after the invoice exists. We act where the invoice is created — the only place a rejection can be prevented rather than handled.</p></div>
  <div><b>Built on European project conventions</b><p>FAT/SAT protocols, punch lists, DAP/CIP evidence, advance-payment and warranty guarantees, change orders under Werkvertrag law. Not a port of US construction billing.</p></div>
  <div><b>A graph with sources, not a summary</b><p>Every obligation points at the clause it came from and the file that satisfies it. Confidence is shown, humans confirm. Auditors, factoring partners and new hires can read it.</p></div>
  <div><b>An overlay, live in weeks</b><p>Sits above ERP, DMS and CLM. First value from one contract and one folder of evidence — no integration project needed to start, integrations added as the second step.</p></div>
</div>
</div>`,
mount:(el)=>{
  const t=$('#invToggle',el);
  const sync=()=>{ t.textContent=root.classList.contains('investor')?'Hide investor view':'Show investor view (named companies)'; };
  t.addEventListener('click',()=>{ root.classList.toggle('investor'); try{ localStorage.setItem('cm-investor',root.classList.contains('investor')?'1':''); }catch{} sync(); });
  sync();
}});

/* ---- 9. Vision ---- */
CH.push({id:'vision',title:'From this simulation to the product',sub:'What exists, what is next, where it goes',
render:()=>`
<div class="narr"><div>
  <p class="eyebrow">Chapter 9 · Vision</p>
  <h2>The assurance layer for contract-to-cash.</h2>
  <p class="lede">Today ClearMilestone begins with technical payment milestones for project exporters. The same graph — <b>obligation, evidence, readiness</b> — is what a bank, a credit insurer or a factoring partner would need to trust a milestone receivable before it is invoiced. That is the end state: every complex B2B contract becomes an executable financial workflow, and the proof travels with the money.</p>
</div>
<div class="aside"><b>Why we show a simulation</b>We would rather show you the whole journey honestly than a thin feature and ask you to imagine the rest. Below is exactly what is real today and what is simulated, so you can judge the gap yourself.</div></div>

<div class="paper">
<div class="road">
  <div class="rc now"><div class="ph">Now · validating</div><h3>Milestone readiness</h3><ul><li>Contract & PO upload, obligation extraction with sources</li><li>Human review, evidence upload, readiness state</li><li>Invoice support package export</li><li>Paid readiness diagnostics with 2 design partners</li></ul></div>
  <div class="rc"><div class="ph">Next</div><h3>Team workflow</h3><ul><li>Owners, due dates, reminders, approvals</li><li>Change-order impact on obligations</li><li>Audit trail every step of the chain</li><li>Customer signature requests from the graph</li></ul></div>
  <div class="rc"><div class="ph">Later</div><h3>Integrations</h3><ul><li>ERP milestone billing (set "ready" with evidence)</li><li>DMS / CLM / e-mail evidence capture</li><li>Supplier-portal submission (Coupa, Ariba, Basware…)</li><li>Sector obligation templates (machinery, energy, engineering)</li></ul></div>
  <div class="rc"><div class="ph">Vision</div><h3>Contract-to-cash assurance</h3><ul><li>Portfolio cash forecast from readiness, not hope</li><li>Blocker analytics across customers and clauses</li><li>Readiness-backed factoring and credit-insurance partners</li><li>Cross-border, multilingual contracts by default</li></ul></div>
</div>
<div class="honest">
  <div class="hbox real"><h3>Real today — in the working prototype</h3><ul><li>Create a project, upload a PDF / DOCX / text contract</li><li>Extract milestone payment clauses (rule-based, in the browser)</li><li>Turn clauses into milestones and evidence requirements</li><li>Upload evidence, require a human review per item</li><li>Milestone and project readiness score</li><li>Download a source-linked JSON invoice-readiness manifest</li></ul></div>
  <div class="hbox sim"><h3>Simulated in these chapters — to be built in this order</h3><ul><li>Confidence scores and clause-level source highlighting (Ch. 2)</li><li>Owners, assignments, reminders and change-order impact (Ch. 4–5)</li><li>Customer signature requests and package hashing (Ch. 5)</li><li>Supplier-portal submission and payment tracking (Ch. 6)</li><li>Portfolio readiness, forecast and blocker analytics (Ch. 7)</li></ul></div>
</div>
<div class="cta-row">
  <a class="btn primary" href="/#design-partner">Become a design partner</a>
  <a class="btn" href="/workspace">Open the working prototype</a>
  <a class="btn" href="#ch-1" data-go="0">Replay the simulation</a>
</div>
<p class="hint" style="margin-top:18px">ClearMilestone · Karlsruhe, Germany · 2026. All companies, people, contracts, amounts and dates in this simulation are fictional. The product assesses evidence completeness; it does not provide legal advice, certify compliance, or guarantee that a customer will pay.</p>
</div>`,
mount:()=>{}});

/* ================= router ================= */
const stage=root.querySelector('#stage'), rail=$('#railList'), counter=$('#counter'), prog=$('#progress'), prev=$('#prevBtn'), next=$('#nextBtn');
const mounted=new Set(); let cur=0; const seen=new Set();
rail.innerHTML=CH.map((c,i)=>`<li><button type="button" data-i="${i}"><span class="n">${String(i+1).padStart(2,'0')}</span><span><span class="t">${c.title}</span><span class="s">${c.sub}</span></span></button></li>`).join('');
stage.innerHTML=CH.map((c,i)=>`<section class="chapter" id="ch-${i+1}" data-i="${i}" aria-labelledby="ch-${i+1}-h"></section>`).join('');
function show(i,push=true){
  i=Math.max(0,Math.min(CH.length-1,i)); cur=i; seen.add(i);
  $$('.chapter',stage).forEach((s,k)=>{ s.classList.toggle('active',k===i); });
  const sec=$$('.chapter',stage)[i];
  if(!mounted.has(i)){ sec.innerHTML=CH[i].render()+`<div class="foot-nav"><span class="next-hint">${i<CH.length-1?'Next: '+CH[i+1].title:'End of the simulation'}</span><div style="display:flex;gap:8px"><button class="btn small" type="button" data-nav="-1" ${i===0?'disabled':''}>← Previous</button><button class="btn primary small" type="button" data-nav="1" ${i===CH.length-1?'disabled':''}>Next chapter →</button></div></div>`; CH[i].mount(sec); mounted.add(i); }
  $$('button',rail).forEach((b,k)=>{ b.setAttribute('aria-current',k===i?'step':'false'); b.parentElement.classList.toggle('done',seen.has(k)&&k<i); });
  counter.textContent=`${i+1} / ${CH.length}`; prog.style.width=((i+1)/CH.length*100)+'%';
  prev.disabled=i===0; next.disabled=i===CH.length-1; next.textContent=i===CH.length-1?'End':'Next →';
  if(push){ try{ history.replaceState(null,'','#ch-'+(i+1)); }catch{} }
  window.scrollTo({top:0,behavior:'smooth'});
}
rail.addEventListener('click',(e)=>{ const b=e.target.closest('button[data-i]'); if(b) show(+b.dataset.i); });
stage.addEventListener('click',(e)=>{ const b=e.target.closest('[data-nav]'); if(b){ show(cur+(+b.dataset.nav)); return; } const g=e.target.closest('[data-go]'); if(g){ e.preventDefault(); show(+g.dataset.go); } });
prev.addEventListener('click',()=>show(cur-1)); next.addEventListener('click',()=>show(cur+1));
const onKey=(e)=>{ if(['INPUT','TEXTAREA','SELECT'].includes(document.activeElement.tagName)) return; if(e.key==='ArrowRight') show(cur+1); if(e.key==='ArrowLeft') show(cur-1); };
document.addEventListener('keydown',onKey);
const onHash=()=>{ const m=location.hash.match(/ch-(\d+)/); if(m) show(+m[1]-1,false); };
window.addEventListener('hashchange',onHash);
try{ if(localStorage.getItem('cm-investor')==='1'||new URLSearchParams(location.search).has('investor')) root.classList.add('investor'); }catch{}
const m0=location.hash.match(/ch-(\d+)/); show(m0?+m0[1]-1:0,false);

return ()=>{ document.removeEventListener('keydown',onKey); window.removeEventListener('hashchange',onHash); };
}
