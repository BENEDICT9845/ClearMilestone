// Generated from the standalone simulation page. Markup + scoped styles for /simulation.
export const simulationMarkup = `<style>
.cm-sim{
  --paper:#f4f2ea; --paper-2:#ebe8dc; --paper-3:#fbfaf6;
  --ink:#102d26; --ink-2:#34534a; --muted:#5b6f68; --rule:rgba(16,45,38,.14); --rule-2:rgba(16,45,38,.08);
  --accent:#157654; --accent-soft:#dcefe6;
  --screen:#0b201c; --screen-2:#10291f; --screen-3:#163a2f; --screen-ink:#e7f0eb; --screen-muted:rgba(231,240,235,.56); --screen-faint:rgba(231,240,235,.34); --screen-rule:rgba(255,255,255,.09); --screen-rule-2:rgba(255,255,255,.05);
  --mint:#6ef2bd; --mint-ink:#061411;
  --ready:#1b8f68; --risk:#b8790a; --blocked:#c0323c;
  --ready-soft:#dff2e8; --risk-soft:#f6ead0; --blocked-soft:#f7dcdc;
  --s-ready:#34c48c; --s-risk:#d4a83a; --s-blocked:#ef6d6d;
  --sans:'Aptos','Segoe UI Variable','Segoe UI',system-ui,-apple-system,sans-serif;
  --mono:'IBM Plex Mono','Cascadia Code',Consolas,'SFMono-Regular',monospace;
  --radius:14px; --shadow:0 18px 50px rgba(21,49,42,.08);
  color-scheme:light;
}
.cm-sim{background:var(--paper);color:var(--ink);font-family:var(--sans);font-size:15px;line-height:1.55;-webkit-font-smoothing:antialiased;min-height:100vh}
::selection{background:var(--mint);color:var(--mint-ink)}
:where(.cm-sim) a{color:inherit}
:where(.cm-sim) button{font:inherit;color:inherit;cursor:pointer}
button:focus-visible,a:focus-visible,input:focus-visible,[tabindex]:focus-visible{outline:2px solid var(--accent);outline-offset:2px}
.mono{font-family:var(--mono)}
.num{font-variant-numeric:tabular-nums}
:where(.cm-sim) h1,:where(.cm-sim) h2,:where(.cm-sim) h3{text-wrap:balance;margin:0}
:where(.cm-sim) p{margin:0}

/* ---------- top bar ---------- */
.topbar{position:sticky;top:0;z-index:30;display:flex;align-items:center;justify-content:space-between;gap:12px;padding:10px 20px;background:var(--screen);color:var(--screen-ink);border-bottom:1px solid var(--screen-rule)}
.brand{display:flex;align-items:center;gap:10px;font-weight:650;letter-spacing:-.01em;text-decoration:none}
.brand .mark{display:grid;place-items:center;width:30px;height:30px;border-radius:9px;border:1px solid rgba(110,242,189,.35);background:rgba(110,242,189,.1);color:var(--mint)}
.brand small{font-weight:500;color:var(--screen-muted);font-size:12px;margin-left:4px}
.sim-badge{display:inline-flex;align-items:center;gap:7px;padding:5px 10px;border-radius:999px;border:1px solid rgba(212,168,58,.35);background:rgba(212,168,58,.1);color:#f1d27c;font-size:11.5px;font-weight:600;letter-spacing:.02em}
.sim-badge .txt-short{display:none}
.sim-badge .dot{width:6px;height:6px;border-radius:50%;background:#d4a83a;box-shadow:0 0 10px #d4a83a}
.topnav{display:flex;align-items:center;gap:8px}
.topnav .counter{font-family:var(--mono);font-size:12px;color:var(--screen-muted);margin-right:4px}
.btn{display:inline-flex;align-items:center;justify-content:center;gap:8px;height:38px;padding:0 14px;border-radius:10px;border:1px solid var(--rule);background:transparent;color:inherit;font-weight:600;font-size:13.5px;transition:transform .12s,background .12s,border-color .12s;white-space:nowrap}
.btn:hover{background:var(--paper-2)}
.btn:disabled{opacity:.4;cursor:default}
.btn.primary{background:var(--mint);color:var(--mint-ink);border-color:transparent}
.btn.primary:hover{background:#8bffcf;transform:translateY(-1px)}
.btn.ghost{border-color:var(--screen-rule);color:var(--screen-ink)}
.btn.ghost:hover{background:rgba(255,255,255,.06)}
.btn.small{height:32px;padding:0 11px;font-size:12.5px;border-radius:8px}
.btn.on-screen{border-color:var(--screen-rule);color:var(--screen-ink);background:rgba(255,255,255,.04)}
.btn.on-screen:hover{background:rgba(255,255,255,.09)}
.progress{position:sticky;top:57px;z-index:29;height:3px;background:var(--screen-2)}
.progress i{display:block;height:100%;width:11%;background:var(--mint);transition:width .35s ease}

/* ---------- layout ---------- */
.shell{display:grid;grid-template-columns:250px minmax(0,1fr);gap:0;max-width:1440px;margin:0 auto}
.rail{position:sticky;top:60px;align-self:start;height:calc(100vh - 60px);overflow:auto;padding:26px 14px 26px 20px;border-right:1px solid var(--rule)}
.rail .label{font-size:10.5px;font-weight:700;letter-spacing:.16em;text-transform:uppercase;color:var(--accent);padding:0 10px;margin-bottom:10px}
.rail ol{list-style:none;margin:0;padding:0;display:flex;flex-direction:column;gap:2px}
.rail li button{display:grid;grid-template-columns:22px 1fr;gap:10px;align-items:start;width:100%;text-align:left;padding:9px 10px;border:0;background:transparent;border-radius:9px;font-size:13px;line-height:1.35;color:var(--ink-2)}
.rail li button:hover{background:var(--paper-2)}
.rail li button .n{font-family:var(--mono);font-size:11px;color:var(--muted);padding-top:2px}
.rail li button .t{font-weight:600;color:var(--ink)}
.rail li button .s{display:block;font-size:11.5px;color:var(--muted);font-weight:400;margin-top:1px}
.rail li button[aria-current="step"]{background:var(--accent-soft)}
.rail li button[aria-current="step"] .n{color:var(--accent)}
.rail li.done button .n{color:var(--ready)}
.rail .actors{margin-top:22px;padding:14px 12px;border:1px dashed var(--rule);border-radius:12px;font-size:12px;color:var(--muted);line-height:1.5}
.rail .actors b{display:block;color:var(--ink);font-weight:600}
.rail .actors .row{display:grid;grid-template-columns:14px 1fr;gap:8px;margin-top:8px}
.rail .actors .row span:first-child{font-family:var(--mono);color:var(--accent);font-size:11px;padding-top:2px}
.stage{min-width:0;padding:34px 40px 80px}
.chapter{display:none;animation:rise .35s ease both}
.chapter.active{display:block}
@keyframes rise{from{opacity:.3;transform:translateY(6px)}to{opacity:1;transform:none}}
@media (prefers-reduced-motion:reduce){*{animation:none!important;transition:none!important}}

.eyebrow{font-size:11px;font-weight:700;letter-spacing:.16em;text-transform:uppercase;color:var(--accent)}
.chapter h2{font-size:clamp(1.7rem,3vw,2.35rem);font-weight:650;letter-spacing:-.035em;line-height:1.1;margin-top:10px;max-width:24ch}
.lede{font-size:16.5px;line-height:1.6;color:var(--ink-2);max-width:62ch;margin-top:14px}
.lede b{font-weight:650;color:var(--ink)}
.narr{display:grid;grid-template-columns:minmax(0,1.3fr) minmax(0,.7fr);gap:32px;align-items:end;margin-bottom:22px}
.aside{padding:16px 18px;border-left:2px solid var(--accent);background:var(--paper-3);border-radius:0 12px 12px 0;font-size:13.5px;line-height:1.55;color:var(--ink-2)}
.aside b{display:block;color:var(--ink);font-weight:650;margin-bottom:4px;font-size:12px;letter-spacing:.04em;text-transform:uppercase}
.hint{display:flex;align-items:center;gap:8px;margin:12px 0 0;font-size:12.5px;color:var(--muted)}
.hint .k{font-family:var(--mono);font-size:11px;padding:2px 6px;border:1px solid var(--rule);border-radius:5px;background:var(--paper-3)}

/* ---------- product screen ---------- */
.screen{background:var(--screen);color:var(--screen-ink);border:1px solid var(--screen-rule);border-radius:18px;box-shadow:var(--shadow);overflow:hidden}
.screen-head{display:flex;align-items:center;justify-content:space-between;gap:12px;padding:12px 18px;border-bottom:1px solid var(--screen-rule);background:var(--screen-2)}
.screen-head .crumb{display:flex;align-items:center;gap:8px;font-size:12.5px;color:var(--screen-muted)}
.screen-head .crumb b{color:var(--screen-ink);font-weight:600}
.screen-head .crumb .sep{opacity:.4}
.screen-head .tag{font-size:10px;letter-spacing:.12em;text-transform:uppercase;color:var(--screen-faint);white-space:nowrap}
.screen-body{padding:18px}
.screen h3{font-size:15px;font-weight:650;letter-spacing:-.01em}
.screen .sub{font-size:12.5px;color:var(--screen-muted);margin-top:3px}
.screen .btn{color:var(--screen-ink)}
.screen .btn.primary{color:var(--mint-ink)}
.panel{border:1px solid var(--screen-rule);border-radius:12px;background:rgba(255,255,255,.025)}
.panel-head{display:flex;align-items:center;justify-content:space-between;gap:10px;padding:11px 14px;border-bottom:1px solid var(--screen-rule);font-size:12.5px;font-weight:600}
.panel-head .meta{font-weight:400;color:var(--screen-muted);font-family:var(--mono);font-size:11px}
.pill{display:inline-flex;align-items:center;gap:6px;padding:3px 9px;border-radius:999px;font-size:11px;font-weight:650;letter-spacing:.02em;white-space:nowrap;border:1px solid transparent}
.pill i{width:7px;height:7px;border-radius:50%;background:currentColor;flex:none}
.pill.ready{color:var(--s-ready);background:rgba(52,196,140,.12);border-color:rgba(52,196,140,.25)}
.pill.risk{color:var(--s-risk);background:rgba(212,168,58,.12);border-color:rgba(212,168,58,.28)}
.pill.blocked{color:var(--s-blocked);background:rgba(239,109,109,.12);border-color:rgba(239,109,109,.28)}
.pill.paid{color:var(--mint);background:rgba(110,242,189,.1);border-color:rgba(110,242,189,.25)}
.pill.neutral{color:var(--screen-muted);background:rgba(255,255,255,.05);border-color:var(--screen-rule)}
.pill.pending{color:var(--screen-muted);background:transparent;border-color:var(--screen-rule);border-style:dashed}
.paper .pill.ready{color:var(--ready);background:var(--ready-soft);border-color:transparent}
.paper .pill.risk{color:var(--risk);background:var(--risk-soft);border-color:transparent}
.paper .pill.blocked{color:var(--blocked);background:var(--blocked-soft);border-color:transparent}
.kpis{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:1px;background:var(--screen-rule);border:1px solid var(--screen-rule);border-radius:12px;overflow:hidden}
.kpi{background:var(--screen);padding:14px 16px}
.kpi .v{font-size:22px;font-weight:650;letter-spacing:-.03em;font-variant-numeric:tabular-nums}
.kpi .l{font-size:11.5px;color:var(--screen-muted);margin-top:2px}
.kpi.ready .v{color:var(--s-ready)}.kpi.risk .v{color:var(--s-risk)}.kpi.blocked .v{color:var(--s-blocked)}
.grid-2{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:14px}
.grid-3{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:14px}
.list{list-style:none;margin:0;padding:0}
.rowitem{display:grid;grid-template-columns:1fr auto;gap:12px;align-items:center;padding:11px 14px;border-top:1px solid var(--screen-rule-2);font-size:13px}
.rowitem:first-child{border-top:0}
.rowitem .name{font-weight:600}
.rowitem .desc{font-size:12px;color:var(--screen-muted);margin-top:2px}
.rowitem .amt{font-family:var(--mono);font-size:12.5px;color:var(--screen-muted)}
.toast{position:fixed;left:50%;bottom:26px;transform:translate(-50%,20px);opacity:0;background:var(--screen-3);color:var(--screen-ink);border:1px solid var(--screen-rule);padding:10px 16px;border-radius:10px;font-size:13px;box-shadow:var(--shadow);pointer-events:none;transition:all .25s;z-index:50}
.toast.show{opacity:1;transform:translate(-50%,0)}
.foot-nav{display:flex;justify-content:space-between;align-items:center;gap:12px;margin-top:26px;padding-top:18px;border-top:1px solid var(--rule)}
.foot-nav .next-hint{font-size:12.5px;color:var(--muted)}

/* ---------- ch1: today ---------- */
.compare{display:grid;grid-template-columns:1fr;gap:12px}
.track{padding:14px 16px;border:1px solid var(--screen-rule);border-radius:12px}
.track .th{display:flex;justify-content:space-between;align-items:baseline;gap:12px;margin-bottom:10px}
.track .th b{font-size:13px}
.track .th span{font-family:var(--mono);font-size:12px;color:var(--screen-muted)}
.bar{position:relative;height:38px;border-radius:8px;background:rgba(255,255,255,.04);overflow:hidden}
.bar .seg{position:absolute;top:0;bottom:0;display:flex;align-items:center;padding:0 10px;font-size:11px;font-weight:600;white-space:nowrap;overflow:hidden;border-right:2px solid var(--screen)}
.seg.work{background:rgba(255,255,255,.08);color:var(--screen-muted)}
.seg.wait{background:rgba(212,168,58,.22);color:#f1d27c}
.seg.reject{background:rgba(239,109,109,.25);color:#ffb0b0}
.seg.pay{background:rgba(52,196,140,.22);color:var(--s-ready)}
.seg.fix{background:rgba(110,242,189,.18);color:var(--mint)}
.ticks{display:flex;justify-content:space-between;font-family:var(--mono);font-size:10.5px;color:var(--screen-faint);margin-top:6px}
.events{margin-top:10px;display:grid;gap:5px;font-size:12px;color:var(--screen-muted)}
.events div{display:grid;grid-template-columns:64px 1fr;gap:10px}
.events div span:first-child{font-family:var(--mono);color:var(--screen-faint)}
.delta{display:flex;flex-wrap:wrap;gap:10px;margin-top:14px}
.delta .d{padding:10px 14px;border-radius:10px;background:rgba(110,242,189,.08);border:1px solid rgba(110,242,189,.2);font-size:12.5px}
.delta .d b{display:block;font-size:18px;color:var(--mint);letter-spacing:-.02em;font-variant-numeric:tabular-nums}

/* ---------- ch2: contract ---------- */
.contract-layout{display:grid;grid-template-columns:minmax(0,1.05fr) minmax(0,.95fr);gap:14px;align-items:start}
.contract-layout>div:first-child{position:sticky;top:78px}
.doc{background:#fbfaf3;color:#1d2b27;border-radius:10px;padding:22px 24px;font-family:var(--mono);font-size:12px;line-height:1.7;max-height:520px;overflow:auto;border:1px solid rgba(0,0,0,.08)}
.doc .dh{font-family:var(--sans);font-weight:650;font-size:14px;letter-spacing:-.01em;margin-bottom:2px}
.doc .dm{font-size:11px;color:#6a7a74;margin-bottom:14px}
.doc h4{font-family:var(--sans);font-size:12px;margin:16px 0 6px;letter-spacing:.06em;text-transform:uppercase;color:#4c5f58}
.doc p{margin:0 0 8px}
.cl{border-radius:4px;transition:background .3s,box-shadow .3s;padding:0 2px}
.cl.hl{background:rgba(110,242,189,.45);box-shadow:0 0 0 2px rgba(110,242,189,.45)}
.cl.hl.risk{background:rgba(212,168,58,.4);box-shadow:0 0 0 2px rgba(212,168,58,.4)}
.cl.focus{background:#ffe9a3;box-shadow:0 0 0 2px #ffe9a3}
.extract-list{display:flex;flex-direction:column;gap:8px}
.ex{border:1px solid var(--screen-rule);border-radius:10px;padding:11px 13px;background:rgba(255,255,255,.025);opacity:0;transform:translateY(6px);transition:opacity .35s,transform .35s}
.ex.in{opacity:1;transform:none}
.ex .top{display:flex;justify-content:space-between;gap:10px;align-items:center}
.ex .top b{font-size:13px}
.ex .top .amt{font-family:var(--mono);font-size:12px;color:var(--screen-muted)}
.ex .src{display:flex;align-items:center;gap:8px;margin-top:6px;font-size:11.5px;color:var(--screen-muted)}
.ex .src button{background:none;border:0;padding:0;color:var(--mint);font-size:11.5px;text-decoration:underline dotted;text-underline-offset:3px}
.conf{display:inline-flex;align-items:center;gap:6px;font-family:var(--mono);font-size:10.5px;color:var(--screen-muted)}
.conf i{display:inline-block;width:46px;height:4px;border-radius:2px;background:rgba(255,255,255,.1);overflow:hidden;position:relative}
.conf i::after{content:'';position:absolute;inset:0;width:var(--c);background:var(--s-ready)}
.conf.low i::after{background:var(--s-risk)}
.ex .req{display:flex;flex-wrap:wrap;gap:5px;margin-top:8px}
.ex .req span{font-size:11px;padding:2px 8px;border-radius:6px;background:rgba(255,255,255,.06);color:var(--screen-muted)}
.review{display:flex;align-items:center;gap:8px;margin-top:9px;padding-top:8px;border-top:1px solid var(--screen-rule-2);font-size:11.5px;color:var(--screen-muted)}
.review button{height:26px;padding:0 9px;border-radius:6px;border:1px solid var(--screen-rule);background:transparent;color:var(--screen-ink);font-size:11.5px;font-weight:600}
.review button.ok{background:rgba(52,196,140,.15);border-color:rgba(52,196,140,.35);color:var(--s-ready)}
.empty{padding:34px 20px;text-align:center;color:var(--screen-muted);font-size:13px;border:1px dashed var(--screen-rule);border-radius:10px}
.scan{position:relative}
.scan.running::after{content:'';position:absolute;left:0;right:0;height:60px;top:0;background:linear-gradient(180deg,transparent,rgba(110,242,189,.18),transparent);animation:scan 1.4s linear infinite;pointer-events:none;border-radius:10px}
@keyframes scan{from{top:-60px}to{top:100%}}

/* ---------- ch3: graph ---------- */
.graph-wrap{overflow-x:auto}
.graph{display:grid;grid-template-columns:repeat(6,minmax(150px,1fr));gap:10px;min-width:920px;align-items:start}
.gcol{display:flex;flex-direction:column;gap:7px}
.gcol .gh{font-size:10.5px;letter-spacing:.14em;text-transform:uppercase;color:var(--screen-faint);padding:0 4px 4px;font-weight:700}
.node{padding:9px 11px;border:1px solid var(--screen-rule);border-radius:9px;background:rgba(255,255,255,.03);font-size:12px;line-height:1.35;transition:opacity .25s,border-color .25s,background .25s;cursor:default}
.node b{display:block;font-weight:600;font-size:12.5px}
.node small{display:block;color:var(--screen-muted);font-size:11px;margin-top:2px}
.node.m{cursor:pointer}
.node.m:hover{background:rgba(255,255,255,.07)}
.node.m[aria-pressed="true"]{border-color:var(--mint);background:rgba(110,242,189,.1)}
.graph.filtered .node:not(.on){opacity:.22}
.node.on{border-color:rgba(110,242,189,.5)}
.node.st{display:flex;align-items:center;justify-content:space-between;gap:8px}
.graph-legend{display:flex;flex-wrap:wrap;gap:14px;margin-top:12px;font-size:12px;color:var(--screen-muted)}
.chain{margin-top:12px;padding:12px 14px;border-radius:10px;background:rgba(110,242,189,.06);border:1px solid rgba(110,242,189,.18);font-size:12.5px;line-height:1.6}
.chain .path{display:flex;flex-wrap:wrap;gap:6px;align-items:center;margin-top:6px;font-family:var(--mono);font-size:11.5px}
.chain .path span{padding:3px 8px;border-radius:6px;background:rgba(255,255,255,.06)}
.chain .path em{font-style:normal;opacity:.4}

/* ---------- ch4: execution ---------- */
.timeline-ctl{display:grid;grid-template-columns:1fr auto;gap:14px;align-items:center;margin-bottom:14px}
input[type=range]{width:100%;accent-color:var(--mint);height:28px}
.months{display:flex;justify-content:space-between;font-family:var(--mono);font-size:10.5px;color:var(--screen-faint);margin-top:-4px}
.date-now{font-family:var(--mono);font-size:12.5px;color:var(--mint);white-space:nowrap}
.ms-strip{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:8px}
.ms{padding:11px 12px;border:1px solid var(--screen-rule);border-radius:10px;background:rgba(255,255,255,.025);transition:border-color .3s}
.ms .t{font-size:12.5px;font-weight:600;display:flex;justify-content:space-between;gap:6px;align-items:center}
.ms .a{font-family:var(--mono);font-size:11.5px;color:var(--screen-muted);margin-top:2px}
.ms .ev{margin-top:8px;display:flex;flex-direction:column;gap:4px}
.ms .ev div{display:flex;align-items:center;gap:6px;font-size:11px;color:var(--screen-muted)}
.ms .ev div::before{content:'';width:6px;height:6px;border-radius:50%;background:var(--screen-faint);flex:none;transition:background .3s}
.ms .ev div.got::before{background:var(--s-ready)}
.ms .ev div.got{color:var(--screen-ink)}
.ms .ev div.bad::before{background:var(--s-blocked)}
.ms .ev div.bad{color:var(--s-blocked)}
.ms.paid{border-color:rgba(110,242,189,.35)}
.feed{margin-top:14px;max-height:230px;overflow:auto}
.feed .f{display:grid;grid-template-columns:78px 20px 1fr;gap:10px;padding:8px 12px;border-top:1px solid var(--screen-rule-2);font-size:12.5px;align-items:start}
.feed .f:first-child{border-top:0}
.feed .f .d{font-family:var(--mono);font-size:11px;color:var(--screen-faint);padding-top:2px}
.feed .f .ic{width:16px;height:16px;border-radius:50%;margin-top:2px;background:var(--screen-3);display:grid;place-items:center;font-size:9px}
.feed .f.ok .ic{background:rgba(52,196,140,.2);color:var(--s-ready)}
.feed .f.warn .ic{background:rgba(212,168,58,.2);color:var(--s-risk)}
.feed .f.bad .ic{background:rgba(239,109,109,.2);color:var(--s-blocked)}
.feed .f.co .ic{background:rgba(110,242,189,.18);color:var(--mint)}
.feed .f small{display:block;color:var(--screen-muted);font-size:11.5px;margin-top:1px}

/* ---------- ch5: readiness ---------- */
.ready-layout{display:grid;grid-template-columns:minmax(0,1.1fr) minmax(0,.9fr);gap:14px}
.obl{display:grid;grid-template-columns:22px 1fr auto;gap:10px;align-items:start;padding:11px 13px;border-top:1px solid var(--screen-rule-2);font-size:12.5px}
.obl:first-child{border-top:0}
.obl .st{width:18px;height:18px;border-radius:50%;display:grid;place-items:center;font-size:10px;font-weight:700;margin-top:1px}
.obl.ok .st{background:rgba(52,196,140,.2);color:var(--s-ready)}
.obl.miss .st{background:rgba(239,109,109,.2);color:var(--s-blocked)}
.obl.warn .st{background:rgba(212,168,58,.2);color:var(--s-risk)}
.obl b{font-weight:600}
.obl small{display:block;color:var(--screen-muted);font-size:11.5px;margin-top:2px}
.obl .who{font-family:var(--mono);font-size:11px;color:var(--screen-muted);text-align:right;white-space:nowrap}
.obl .who em{font-style:normal;display:block;color:var(--s-risk)}
.obl .fix{margin-top:6px}
.gauge{display:flex;align-items:center;gap:16px;padding:14px}
.gauge svg{flex:none}
.gauge .gt{font-size:13px}
.gauge .gt b{display:block;font-size:22px;letter-spacing:-.03em;font-variant-numeric:tabular-nums}
.gauge .gt small{color:var(--screen-muted);font-size:12px}
.manifest{font-family:var(--mono);font-size:11.5px;line-height:1.6;color:var(--screen-muted);padding:12px 14px;max-height:330px;overflow:auto;white-space:pre-wrap}
.manifest .k{color:var(--mint)}
.manifest .ok{color:var(--s-ready)}
.manifest .no{color:var(--s-blocked)}
.mf{padding:8px 14px 12px;font-size:12.5px}
.mfrow{display:grid;grid-template-columns:96px 1fr;gap:8px;padding:5px 0;border-bottom:1px solid var(--screen-rule-2)}
.mfrow span{color:var(--screen-faint);font-family:var(--mono);font-size:11px;padding-top:1px}
.mfrow b{font-weight:500}
.mfrow b.ok,.mfc .ok{color:var(--s-ready)}
.mfh{font-size:10.5px;letter-spacing:.12em;text-transform:uppercase;color:var(--screen-faint);font-weight:700;margin:10px 0 2px}
.mfc{display:grid;grid-template-columns:16px 1fr;gap:8px;padding:6px 0;border-top:1px solid var(--screen-rule-2)}
.mfc:nth-child(7){border-top:0}
.mfc b{font-weight:600}
.mfc small{display:block;font-family:var(--mono);font-size:10.5px;color:var(--screen-muted);overflow-wrap:anywhere;margin-top:1px}
.locked{padding:26px 16px;text-align:center;color:var(--screen-muted);font-size:12.5px}
.locked b{display:block;color:var(--screen-ink);margin-bottom:4px}

/* ---------- ch6: transaction ---------- */
.portal{background:#f6f7fb;color:#1c2530;border-radius:10px;border:1px solid rgba(0,0,0,.08);overflow:hidden;font-family:var(--sans)}
.portal .ph{display:flex;align-items:center;justify-content:space-between;padding:10px 14px;background:#e9edf5;border-bottom:1px solid rgba(0,0,0,.08);font-size:12px;font-weight:600;color:#2a3a52}
.portal .ph span{font-weight:400;color:#6b7891;font-size:11px}
.portal .pf{padding:14px;display:grid;grid-template-columns:1fr 1fr;gap:10px 14px;font-size:12px}
.portal .field{display:flex;flex-direction:column;gap:3px}
.portal .field label{font-size:10.5px;color:#6b7891;letter-spacing:.04em;text-transform:uppercase;font-weight:600}
.portal .field div{padding:7px 9px;border:1px solid #cdd5e3;border-radius:6px;background:#fff;font-family:var(--mono);font-size:11.5px;min-height:31px;display:flex;align-items:center;justify-content:space-between;gap:8px}
.portal .field div .chk{font-size:10px;font-weight:700;color:#1b8f68}
.portal .field div .chk.bad{color:#c0323c}
.portal .field.wide{grid-column:1/-1}
.portal .att{display:flex;flex-wrap:wrap;gap:6px;padding:0 14px 14px}
.portal .att span{font-size:11px;padding:3px 8px;border-radius:6px;background:#fff;border:1px solid #cdd5e3;font-family:var(--mono);color:#2a3a52}
.portal .pfoot{display:flex;align-items:center;justify-content:space-between;gap:10px;padding:10px 14px;border-top:1px solid rgba(0,0,0,.08);font-size:12px;color:#6b7891}
.portal .pfoot .ok{color:#1b8f68;font-weight:600}
.portal .pfoot .bad{color:#c0323c;font-weight:600}
.steps{display:grid;grid-template-columns:repeat(5,1fr);gap:6px;margin-top:14px}
.step{padding:10px 10px;border-radius:9px;border:1px solid var(--screen-rule);font-size:11.5px;color:var(--screen-muted);background:rgba(255,255,255,.02);transition:all .3s}
.step b{display:block;font-size:12px;color:var(--screen-ink);font-weight:600}
.step small{display:block;font-family:var(--mono);font-size:10.5px;margin-top:3px}
.step.done{border-color:rgba(52,196,140,.4);background:rgba(52,196,140,.08)}
.step.done b{color:var(--s-ready)}
.step.now{border-color:var(--mint);background:rgba(110,242,189,.08)}
.cash-compare{margin-top:14px;display:grid;grid-template-columns:1fr 1fr;gap:10px}
.cc{padding:12px 14px;border-radius:10px;border:1px solid var(--screen-rule)}
.cc .h{font-size:11px;letter-spacing:.1em;text-transform:uppercase;color:var(--screen-faint);font-weight:700}
.cc .v{font-size:24px;font-weight:650;letter-spacing:-.03em;margin-top:4px;font-variant-numeric:tabular-nums}
.cc .v small{font-size:12px;font-weight:500;color:var(--screen-muted);letter-spacing:0;margin-left:4px}
.cc.good{border-color:rgba(110,242,189,.3);background:rgba(110,242,189,.06)}
.cc.good .v{color:var(--mint)}
.cc p{font-size:12px;color:var(--screen-muted);margin-top:4px}

/* ---------- ch7: portfolio ---------- */
.dash{display:grid;grid-template-columns:minmax(0,1.25fr) minmax(0,.75fr);gap:14px}
.chart{padding:14px}
.chart .ct{display:flex;justify-content:space-between;align-items:baseline;gap:10px;margin-bottom:8px}
.chart .ct b{font-size:13px}
.chart .ct span{font-size:11.5px;color:var(--screen-muted)}
.chart svg{width:100%;height:auto;display:block;overflow:visible}
.chart text{font-family:var(--sans);font-size:11px;fill:var(--screen-muted)}
.chart .axis{stroke:var(--screen-rule);stroke-width:1}
.chart .grid{stroke:var(--screen-rule-2);stroke-width:1}
.legend{display:flex;flex-wrap:wrap;gap:12px;font-size:11.5px;color:var(--screen-muted);margin-top:8px}
.legend span{display:inline-flex;align-items:center;gap:6px}
.legend i{width:10px;height:10px;border-radius:3px}
.tip{position:absolute;pointer-events:none;background:var(--screen-3);border:1px solid var(--screen-rule);padding:6px 9px;border-radius:7px;font-size:11.5px;white-space:nowrap;opacity:0;transition:opacity .12s;z-index:5}
.tip.show{opacity:1}
.tip b{display:block;font-weight:600}
.blockers .rowitem{grid-template-columns:auto 1fr auto}
.blockers .cnt{font-family:var(--mono);font-size:12px;width:26px;height:26px;border-radius:7px;display:grid;place-items:center;background:rgba(239,109,109,.15);color:var(--s-blocked);font-weight:600}
.tbl{width:100%;border-collapse:collapse;font-size:12.5px}
.tbl th{font-size:10.5px;letter-spacing:.1em;text-transform:uppercase;color:var(--screen-faint);text-align:left;padding:8px 12px;border-bottom:1px solid var(--screen-rule);font-weight:700}
.tbl td{padding:9px 12px;border-bottom:1px solid var(--screen-rule-2);vertical-align:middle}
.tbl td.r,.tbl th.r{text-align:right;font-family:var(--mono);font-variant-numeric:tabular-nums}
.tbl tr:last-child td{border-bottom:0}
.tbl .stack{display:flex;height:8px;border-radius:4px;overflow:hidden;gap:2px;min-width:120px}
.tbl .stack i{display:block;height:100%}
.filters{display:flex;gap:6px;flex-wrap:wrap;margin-bottom:12px}
.chip{height:28px;padding:0 11px;border-radius:999px;border:1px solid var(--screen-rule);background:transparent;color:var(--screen-muted);font-size:12px;font-weight:600}
.chip[aria-pressed="true"]{background:rgba(110,242,189,.12);border-color:rgba(110,242,189,.4);color:var(--mint)}
details.tableview{margin-top:10px;font-size:12px;color:var(--screen-muted)}
details.tableview summary{cursor:pointer;font-weight:600}

/* ---------- ch8: fit ---------- */
.fit{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:12px}
.fitcard{padding:16px 18px;border:1px solid var(--rule);border-radius:var(--radius);background:var(--paper-3)}
.fitcard .who{font-size:11px;letter-spacing:.12em;text-transform:uppercase;color:var(--muted);font-weight:700}
.fitcard h3{font-size:15px;font-weight:650;margin-top:8px;letter-spacing:-.01em}
.fitcard p{font-size:13px;color:var(--ink-2);margin-top:6px;line-height:1.5}
.fitcard .stop{margin-top:10px;padding:8px 10px;border-radius:8px;background:var(--paper-2);font-size:12px;color:var(--ink-2)}
.fitcard .stop b{color:var(--blocked);font-weight:650}
.fitcard .names{margin-top:10px;padding-top:10px;border-top:1px dashed var(--rule);font-size:12px;color:var(--ink-2);line-height:1.55}
.fitcard .names b{color:var(--ink);font-weight:650}
.investor-only{display:none}
.cm-sim.investor .investor-only{display:block}
.inv-banner{display:none;margin:14px 0 0;padding:12px 16px;border-radius:10px;background:var(--risk-soft);border:1px solid rgba(184,121,10,.25);font-size:12.5px;color:var(--ink-2)}
.cm-sim.investor .inv-banner{display:block}
.why{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:12px;margin-top:22px}
.why div{padding:14px 16px;border-radius:12px;background:var(--screen);color:var(--screen-ink);border:1px solid var(--screen-rule)}
.why div b{display:block;font-size:13px;color:var(--mint);margin-bottom:5px}
.why div p{font-size:12.5px;color:var(--screen-muted);line-height:1.5}
.toggle-inv{display:inline-flex;align-items:center;gap:8px;margin-top:14px;font-size:12.5px;color:var(--muted);background:none;border:0;padding:0;text-decoration:underline dotted;text-underline-offset:3px}

/* ---------- ch9: vision ---------- */
.road{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:10px}
.rc{padding:16px;border-radius:12px;border:1px solid var(--rule);background:var(--paper-3)}
.rc .ph{font-size:10.5px;letter-spacing:.14em;text-transform:uppercase;font-weight:700;color:var(--muted)}
.rc.now{border-color:var(--accent);background:var(--accent-soft)}
.rc.now .ph{color:var(--accent)}
.rc h3{font-size:14.5px;margin-top:8px;font-weight:650}
.rc ul{margin:8px 0 0;padding-left:16px;font-size:12.5px;color:var(--ink-2);line-height:1.55}
.honest{margin-top:18px;display:grid;grid-template-columns:1fr 1fr;gap:12px}
.hbox{padding:16px 18px;border-radius:12px;border:1px solid var(--rule)}
.hbox h3{font-size:13px;letter-spacing:.04em;text-transform:uppercase;font-weight:700}
.hbox ul{margin:8px 0 0;padding-left:16px;font-size:13px;color:var(--ink-2);line-height:1.6}
.hbox.real{border-color:var(--ready);background:var(--ready-soft)}
.hbox.real h3{color:var(--ready)}
.hbox.sim{border-color:var(--risk);background:var(--risk-soft)}
.hbox.sim h3{color:var(--risk)}
.cta-row{display:flex;flex-wrap:wrap;gap:10px;margin-top:22px}

/* ---------- responsive ---------- */
@media (max-width:1080px){
  .shell{grid-template-columns:1fr}
  .rail{position:static;height:auto;border-right:0;border-bottom:1px solid var(--rule);padding:14px 16px}
  .rail ol{flex-direction:row;overflow-x:auto;gap:4px;padding-bottom:4px}
  .rail li button{grid-template-columns:auto;min-width:150px;padding:7px 9px}
  .rail li button .s{display:none}
  .rail .actors{display:none}
  .stage{padding:22px 18px 60px}
  .contract-layout>div:first-child{position:static}
  .narr,.contract-layout,.ready-layout,.dash,.grid-2,.grid-3,.honest{grid-template-columns:1fr}
  .why,.fit,.road{grid-template-columns:repeat(2,minmax(0,1fr))}
  .ms-strip{grid-template-columns:repeat(2,minmax(0,1fr))}
  .steps{grid-template-columns:repeat(2,1fr)}
  .portal .pf{grid-template-columns:1fr}
}
@media (max-width:640px){
  .why,.fit,.road,.ms-strip,.cash-compare{grid-template-columns:1fr}
  .topbar .sim-badge span.txt{display:none}
  .topbar .sim-badge span.txt-short{display:inline}
  .brand small{display:none}
  .chapter h2{font-size:1.55rem}
  .topbar{padding:8px 12px;gap:8px}
  .topnav .counter{display:none}
  .topnav .btn.small{padding:0 9px}
  .kpis{grid-template-columns:repeat(2,1fr)}
}
@media (max-width:460px){
  .topbar .sim-badge span.txt-short{display:none}
  .topbar .sim-badge{padding:5px 7px}
}
</style>

<div class="topbar">
  <a class="brand" href="/"><span class="mark" aria-hidden="true"><svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3 2 8l10 5 10-5-10-5z"/><path d="m2 13 10 5 10-5"/><path d="m2 18 10 5 10-5"/></svg></span>ClearMilestone <small>Simulation</small></a>
  <span class="sim-badge"><span class="dot" aria-hidden="true"></span><span class="txt">Fictional companies and data · nothing here is a live system</span><span class="txt-short">Simulated</span></span>
  <div class="topnav">
    <span class="counter num" id="counter">1 / 9</span>
    <button class="btn ghost small" id="prevBtn" type="button" aria-label="Previous chapter">← Prev</button>
    <button class="btn primary small" id="nextBtn" type="button">Next →</button>
  </div>
</div>
<div class="progress" aria-hidden="true"><i id="progress"></i></div>

<div class="shell">
  <nav class="rail" aria-label="Chapters">
    <div class="label">Contract to cash</div>
    <ol id="railList"></ol>
    <div class="actors">
      <b>Who is in this story</b>
      <div class="row"><span>SEL</span><span><b style="display:inline">Veltmann Automation GmbH</b>, Karlsruhe — builds battery-module assembly lines. 180 people. The seller.</span></div>
      <div class="row"><span>BUY</span><span><b style="display:inline">Lindqvist Cell Technologies AB</b>, Västerås (SE) — the customer. Pays via a supplier portal.</span></div>
      <div class="row"><span>CFO</span><span>Dr. Anke Reuter, finance director at Veltmann — the economic buyer.</span></div>
    </div>
  </nav>

  <main class="stage" id="stage"></main>
</div>
<div class="toast" id="toast" role="status" aria-live="polite"></div>

`;
