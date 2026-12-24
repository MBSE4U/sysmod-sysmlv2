/* sysml-check.js: the <sysml-check> web component of the SYSMOD Checker and of mbse4u.com.
   Source: checker/src/ of MBSE4U/sysmod-sysmlv2. mbse4u.com takes over an unchanged copy (its SYSMOD sync): change it there, not on the website.
   Engine: sysml-toolkit by Open-MBEE (@sysml/wasm), loaded on demand through sysml-engine.js next to this file. */
/* <sysml-check> web component: SysML v2 / KerML checker running the sysml-toolkit WebAssembly engine.
   Usage: <script src=".../sysml-check.js" defer><\/script>
          <sysml-check example="valid"></sysml-check>
          <sysml-check compact height="22rem"><script type="text/sysml">package P { part def A; }<\/script></sysml-check>
   Attributes: example, theme (light|dark|auto), compact, height, no-live, language (sysml|kerml),
               share-base (URL of the full tool page), engine-src (URL of sysml-engine.js),
               engine-base (folder of the engine files, if they are not next to sysml-engine.js), url-params,
               lazy (load the engine only on click), load-label, load-hint,
               learn-href + learn-label (a "learn more" link under the findings, e.g. to a book),
               sysmod-library (URL of the manifest.json of the SYSMOD library: a model that refers to SYSMOD
               packages, e.g. private import SYSMOD::*, is checked together with the library files of role "library"
               (relative to the manifest, or to its optional "dir"),
               but only with those whose packages the model does not declare itself, the same rule as in the SYSMOD viewer;
               a switch "SYSMOD library" turns this off, with url-params also ?sysmod-library=off),
               sysmod-checks (URL of sysmod-viewer-core.js: shows the switch "SYSMOD checks"; if it is on, the SYSMOD project of the model is
               also checked with the completeness rules SYSMOD-001 …, the same as in the SYSMOD viewer; findings are warnings at the project;
               with url-params also ?sysmod-checks=on).
   Single file: window.sysmlCheckEmbedded = {adapter, kernel, core, files:{<name>: data URL}, library:{version, files:[{name,text}]}}
               provides everything in the page, nothing is loaded (checker/tools/build.mjs).
   Events: sysml-checked {source, response}, sysml-files-opened {names}. */
(function(){
"use strict";
if (window.customElements && customElements.get("sysml-check")) return;
const SCRIPT_SRC=(document.currentScript&&document.currentScript.src)||"";
const BASE=SCRIPT_SRC?new URL(".",SCRIPT_SRC).href:location.href.split(/[?#]/)[0];
const EMBEDDED=window.sysmlCheckEmbedded||null;

/* Tab in the editor: without a selection across lines it inserts four spaces; with a selection across lines it
   indents every selected line; Shift+Tab outdents the current or selected lines (up to four spaces or one tab each).
   The selection keeps covering the same text. The edit goes through execCommand where possible, so Ctrl+Z undoes it. */
const INDENT="    ";
function replaceText(ta,from,to,text){
  ta.focus(); ta.setSelectionRange(from,to);
  let ok=false; try{ ok=document.execCommand("insertText",false,text); }catch(_){}
  if(!ok || ta.value.slice(from,from+text.length)!==text){ ta.setRangeText(text,from,to,"end"); ta.dispatchEvent(new Event("input")); }
}
function indentKey(ta,outdent){
  const v=ta.value, s=ta.selectionStart, e=ta.selectionEnd;
  const multi=v.slice(s,e).includes("\n");
  if(!outdent && !multi){ replaceText(ta,s,e,INDENT); return; }
  const from=v.lastIndexOf("\n",s-1)+1;
  /* a selection that ends at the start of a line does not include that line */
  let endAt=e>s && v[e-1]==="\n" ? e-1 : e;
  let to=v.indexOf("\n",endAt); if(to<0) to=v.length;
  const lines=v.slice(from,to).split("\n");
  let ns=s, ne=e, pos=from;
  const out=lines.map((line,i)=>{
    const lineStart=pos; pos+=line.length+1;
    if(outdent){
      const m=line.match(/^( {1,4}|\t)/); if(!m) return line;
      const rm=m[0].length;
      if(i===0) ns-=Math.min(rm,s-lineStart);
      ne-=Math.min(rm,Math.max(0,e-lineStart));
      return line.slice(rm);
    }
    if(!line.length && lines.length>1) return line; /* empty lines stay empty */
    if(i===0) ns+=INDENT.length;
    ne+=INDENT.length;
    return INDENT+line;
  });
  const text=out.join("\n");
  if(text===v.slice(from,to)) return;
  replaceText(ta,from,to,text);
  ta.setSelectionRange(Math.max(from,ns),Math.max(from,ne));
}

const EXAMPLES = {
"valid": {label:"Valid: delivery drone", src:`package DeliveryDrone {
    private import ScalarValues::*;
    private import ISQ::*;
    private import SI::*;

    part def Drone {
        attribute maxPayload : MassValue = 2.5 [kg];
        attribute flightTime : DurationValue;
        part airframe : Airframe;
        part rotors : Rotor[4];
        part battery : Battery;
        port delivery : ParcelPort;
    }

    part def Airframe;
    part def Rotor {
        attribute maxThrust : ForceValue;
    }
    part def Battery {
        attribute capacity : Real;
    }

    port def ParcelPort {
        out item parcel : Parcel;
    }
    item def Parcel {
        attribute weight : MassValue;
    }

    requirement def PayloadRequirement {
        subject drone : Drone;
        attribute requiredPayload : MassValue;
        require constraint { drone.maxPayload >= requiredPayload }
    }

    part myDrone : Drone;
}
`},
"syntax": {label:"Syntax error: missing semicolon", src:`package DeliveryDrone {
    part def Drone {
        part rotors : Rotor[4]
        part battery : Battery;
    }
    part def Rotor;
    part def Battery;
}
`},
"unresolved": {label:"Warning: unresolved references", src:`package DeliveryDrone {
    private import ScalarValues::*;

    part def Drone {
        attribute capacity : Rael;
        part rotors : Rotr[4];
    }
    part def Rotor;
}
`},
"keyword": {label:"Error: keyword used as a name", src:`package DeliveryDrone {
    part def Drone {
        part frame : Airframe;
    }
    part def Airframe;
}
`},
"duplicate": {label:"Error: duplicate member names", src:`package DeliveryDrone {
    part def Drone {
        part battery : Battery;
        part battery : Battery;
    }
    part def Battery;
}
`}
};

const KW=new Set(("about abstract accept action actor after alias all allocate allocation analysis and as assert assign assume at attribute bind binding by calc case comment concern connect connection constant constraint crosses decide def default defined dependency derived do doc else end entry enum event exhibit exit expose false filter first flow for fork frame from hastype if implies import in include individual inout interface istype item join language library locale loop merge message meta metadata new nonunique not null objective occurrence of or ordered out package parallel part perform port private protected public readonly redefines ref references render rendering rep require requirement return satisfy send snapshot specializes stakeholder standard state subject subsets succession terminate then timeslice to transition true until use variant variation verification verify via view viewpoint when while xor"
 +" classifier feature type class struct assoc behavior function predicate interaction metaclass datatype connector step expr bool inv conjugates chains featured typed disjoint unions intersects differences member namespace subclassifier subtype specialization conjugation inverse disjoining featuring typing redefinition subset").split(" "));
const TOKEN=/(\/\/[^\n]*)|(\/\*[\s\S]*?(?:\*\/|$))|('(?:[^'\\\n]|\\.)*'?)|("(?:[^"\\]|\\.)*"?)|(\b\d+(?:\.\d+)?(?:[eE][+-]?\d+)?\b)|([A-Za-z_][A-Za-z0-9_]*)/g;
const CLS=["","t-cmt","t-cmt","t-qn","t-str","t-num","t-kw"];
const LINE_PX=24;

/* ---------- shared engine: one download and one instance per page ---------- */
let enginePromise=null;
const progressListeners=new Set();
function report(p){progressListeners.forEach(f=>{try{f(p);}catch(_){}});}
/* Downloads a file (gzipped) and returns its bytes, decompressed. Reports progress through the shared listeners. */
const progress={loaded:{},total:{}};
function reportDownload(){if(EMBEDDED) return;let l=0,t=0,known=true;for(const k in progress.loaded){l+=progress.loaded[k];if(progress.total[k]) t+=progress.total[k]; else known=false;}report({stage:"download",loaded:l,total:known&&t>=l?t:0});}
async function fetchBytes(url){
  const r=await fetch(url);
  if(!r.ok) throw new Error(url+" could not be loaded (HTTP "+r.status+")");
  const total=+(r.headers.get("Content-Length")||0); let raw;
  progress.loaded[url]=0; progress.total[url]=total;
  if(r.body && r.body.getReader){
    const reader=r.body.getReader(), chunks=[]; let got=0;
    for(;;){ const {done,value}=await reader.read(); if(done) break; chunks.push(value); got+=value.length; progress.loaded[url]=got; reportDownload(); }
    raw=new Uint8Array(got); let o=0; for(const c of chunks){raw.set(c,o);o+=c.length;}
  } else raw=new Uint8Array(await r.arrayBuffer());
  if(raw[0]!==0x1f||raw[1]!==0x8b) return raw;   /* the server already decompressed it */
  if(typeof DecompressionStream==="undefined") throw new Error("this browser cannot decompress the engine; use a current Chrome, Edge, Firefox or Safari");
  return new Uint8Array(await new Response(new Blob([raw]).stream().pipeThrough(new DecompressionStream("gzip"))).arrayBuffer());
}
/* The engine: sysml-engine.js (an ES module next to this script) loads the WebAssembly kernel; we fetch its three files.
   base: the folder of the engine files, if they are not next to sysml-engine.js. */
function engine(src,base){
  if(!enginePromise){ document.dispatchEvent(new Event("sysml-engine-requested")); }
  if(!enginePromise) enginePromise=(async()=>{
    const query=SCRIPT_SRC?new URL(SCRIPT_SRC).search:"";   /* ?v=<hash>: a changed adapter gets a new address */
    const adapterUrl=new URL(src||BASE+"sysml-engine.js",location.href);
    if(!adapterUrl.search) adapterUrl.search=query;
    const baseUrl=base?new URL(base,location.href):adapterUrl;
    const at=n=>EMBEDDED?EMBEDDED.files[n]:new URL(n,baseUrl).href;
    const mod=EMBEDDED?EMBEDDED.adapter:await import(adapterUrl.href);
    const kernel=EMBEDDED?EMBEDDED.kernel:await import(at("sysmlv2.js"));
    const [wasm,bundle,snapshot]=await Promise.all([fetchBytes(at(mod.FILES.wasm)),fetchBytes(at(mod.FILES.bundle)),fetchBytes(at(mod.FILES.snapshot))]);
    report({stage:"start"});
    await new Promise(r=>setTimeout(r,30));   /* let the browser paint "Preparing…" before the library is prepared */
    return mod.startEngine({wasm,bundle:new TextDecoder().decode(bundle),snapshot,kernel});
  })();
  enginePromise.catch(()=>{enginePromise=null;});   /* a failed start can be retried */
  return enginePromise;
}

/* ---------- share links: #code=<base64url(deflate-raw(utf-8))> ---------- */
function toB64url(bytes){let s="";for(let i=0;i<bytes.length;i+=0x8000) s+=String.fromCharCode.apply(null,bytes.subarray(i,i+0x8000));return btoa(s).replace(/\+/g,"-").replace(/\//g,"_").replace(/=+$/,"");}
function fromB64url(t){t=t.replace(/-/g,"+").replace(/_/g,"/");while(t.length%4) t+="=";return b64ToBytes(t);}
async function encodeCode(src){
  const data=new TextEncoder().encode(src);
  if(typeof CompressionStream==="undefined") return "src="+encodeURIComponent(src);
  const buf=new Uint8Array(await new Response(new Blob([data]).stream().pipeThrough(new CompressionStream("deflate-raw"))).arrayBuffer());
  return "code="+toB64url(buf);
}
async function decodeHash(hash){
  const h=(hash||"").replace(/^#/,"");
  if(h.startsWith("src=")) return decodeURIComponent(h.slice(4));
  if(!h.startsWith("code=")) return null;
  const bytes=fromB64url(h.slice(5));
  const buf=await new Response(new Blob([bytes]).stream().pipeThrough(new DecompressionStream("deflate-raw"))).arrayBuffer();
  return new TextDecoder().decode(buf);
}

/* ---------- helpers ---------- */
function esc(s){return String(s).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;");}
function lineStarts(s){const a=[0];for(let i=0;i<s.length;i++) if(s.charCodeAt(i)===10) a.push(i+1);return a;}
/* Columns are 1-based and counted in UTF-16 code units (sysml-engine.js converts the engine's byte columns). */
function toOffset(src,starts,line,col){
  const l=Math.min(Math.max(line,1),starts.length)-1;
  const ls=starts[l], le=(l+1<starts.length?starts[l+1]-1:src.length);
  return ls+Math.min(Math.max(col-1,0),le-ls);
}
function dedent(s){
  const lines=s.replace(/\t/g,"    ").split("\n");
  while(lines.length&&!lines[0].trim()) lines.shift();
  while(lines.length&&!lines[lines.length-1].trim()) lines.pop();
  const ind=Math.min(...lines.filter(l=>l.trim()).map(l=>l.match(/^ */)[0].length));
  return lines.map(l=>l.slice(isFinite(ind)?ind:0)).join("\n")+"\n";
}
function plural(n,w){return n+" "+w+(n===1?"":"s");}

const DARK=`--vellum:#151B1F;--sheet:#1B2328;--ink:#DCE3E4;--graphite:#8E9AA0;--rule:#2E393F;--valid:#4FB394;--error:#F07167;--warn:#E0A93B;--accent:#7FA9D6;--kw:#8DB6E2;--str:#E2B36B;--cmt:#6F7C82;--num:#C7A0E6;--qn:#6FCBA9;color-scheme:dark;`;
const CSS=`
:host{--vellum:#EDF0EA;--sheet:#F8F9F5;--ink:#1C2833;--graphite:#5E6A72;--rule:#C9CFC6;--valid:#1D6B57;--error:#B42318;--warn:#9A6200;--accent:#2F5D8A;--kw:#2F5D8A;--str:#7A4E12;--cmt:#7C8780;--num:#6A3D8C;--qn:#1D6B57;
  --ui:"Schibsted Grotesk","Segoe UI",system-ui,-apple-system,sans-serif;--mono:"JetBrains Mono",ui-monospace,"SF Mono",Menlo,Consolas,monospace;
  color-scheme:light;display:block;container-type:inline-size;letter-spacing:normal;word-spacing:normal;text-transform:none;white-space:normal;font-style:normal;background:var(--vellum);color:var(--ink);font:400 16px/1.5 var(--ui);text-align:left;border-radius:10px}
@media (prefers-color-scheme:dark){:host(:not([theme="light"])){${DARK}}}
:host([theme="dark"]){${DARK}}
:host([hidden]){display:none}
[hidden]{display:none!important}
.lazybox{margin:0 0 1rem}
.lazybox p{margin:.5rem 0 0;font-size:.875rem;color:var(--graphite);max-width:40ch}
*,*::before,*::after{box-sizing:border-box}
button,select,input{font:inherit;color:inherit}
:focus-visible{outline:2px solid var(--accent);outline-offset:2px}
.wrap{padding:1rem}
header{display:flex;flex-direction:column;gap:.75rem;margin-bottom:.75rem}
.top{display:flex;flex-wrap:wrap;align-items:center;gap:.75rem 1.25rem}
h2{font-size:1.25rem;line-height:1.3;font-weight:700;letter-spacing:-.01em;margin:0;margin-right:auto;color:var(--ink)}
h2 small{display:block;font-size:.875rem;font-weight:400;color:var(--graphite);letter-spacing:0}
:host([fullsize]){position:fixed;inset:0;z-index:2147483000;border-radius:0;overflow:auto;overscroll-behavior:contain}
.full svg{width:1.05em;height:1.05em}
:host([compact]) h2{display:none}
:host([compact]) .controls{justify-content:flex-start}
.controls{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:.5rem 1rem;width:100%}
.group{display:flex;flex-wrap:wrap;align-items:center;gap:.5rem}
.group.act{margin-left:auto}
#example{max-width:14rem}
.icon{display:inline-flex;align-items:center;justify-content:center;padding:.4rem .55rem}
.icon svg{width:1.05em;height:1.05em}
.btn:hover{background:color-mix(in srgb,var(--ink) 6%,transparent)}
.primary:not(:disabled):hover{background:color-mix(in srgb,var(--ink) 85%,var(--accent))}
.result>*:not(.diags){flex:none}
.result.has-diags .note{display:none}
.chips{display:flex;flex-wrap:wrap;gap:.375rem;margin:0 0 .75rem}
.chips:empty{display:none}
.chip{display:inline-flex;align-items:center;gap:.35rem;border:1px solid var(--rule);background:var(--sheet);border-radius:999px;padding:.15rem .65rem;font-size:.8125rem;font-weight:600;cursor:pointer;line-height:1.5}
.chip b{font-weight:700}
.chip.error{color:var(--error);border-color:color-mix(in srgb,var(--error) 45%,var(--rule))}
.chip.warning{color:var(--warn);border-color:color-mix(in srgb,var(--warn) 45%,var(--rule))}
.chip.info{color:var(--accent);border-color:color-mix(in srgb,var(--accent) 45%,var(--rule))}
.chip[aria-pressed="true"]{background:currentColor}
.chip[aria-pressed="true"] span{color:var(--sheet)}
.chips .hint{font-size:.75rem;color:var(--graphite);align-self:center}
.learn{font-size:.875rem;margin:.75rem 0 0}
.learn a{color:var(--accent);font-weight:500;text-decoration:none}
.learn a:hover{text-decoration:underline}
:host([compact]) .learn{display:none}
select{background:var(--sheet);border:1px solid var(--rule);border-radius:6px;padding:.35rem .55rem;max-width:100%}
label.toggle{display:inline-flex;align-items:center;gap:.4rem;font-size:.9375rem;color:var(--graphite);cursor:pointer}
label.toggle input{accent-color:var(--accent);width:1rem;height:1rem;margin:0}
.btn{background:transparent;border:1px solid var(--rule);border-radius:6px;padding:.4rem .8rem;cursor:pointer}
.primary{background:var(--ink);color:var(--vellum);border:0;border-radius:6px;padding:.45rem 1rem;font-weight:500;cursor:pointer}
.primary:disabled{opacity:.45;cursor:default}
.primary kbd{font:inherit;font-size:.75rem;opacity:.7;margin-left:.4rem}
@media (hover:none){.primary kbd{display:none}}
.share{display:none;align-items:center;gap:.5rem;margin:-.25rem 0 .75rem;font-size:.875rem;color:var(--graphite)}
.share.on{display:flex}
.share input{flex:1;min-width:0;background:var(--sheet);border:1px solid var(--rule);border-radius:6px;padding:.3rem .5rem;font:400 .8125rem var(--mono)}
.grid{display:grid;grid-template-columns:minmax(0,1.7fr) minmax(16rem,1fr);gap:1rem}
@container (max-width:760px){.grid{grid-template-columns:1fr}.diags{max-height:18rem}}
.editor{position:relative;display:flex;background:var(--sheet);border:1px solid var(--rule);border-radius:8px;overflow:hidden;height:var(--sc-editor-height,28rem);min-height:12rem}
.gutter{flex:none;padding:.875rem .5rem .875rem .75rem;text-align:right;color:var(--graphite);font:400 13px/24px var(--mono);user-select:none;overflow:hidden;border-right:1px solid var(--rule);min-width:3.25rem}
.gutter div{position:relative;height:24px}
.gutter .e{color:var(--error);font-weight:600}.gutter .w{color:var(--warn);font-weight:600}
.gutter .e::before,.gutter .w::before{content:"";position:absolute;left:-.75rem;top:4px;bottom:4px;width:3px;border-radius:0 2px 2px 0;background:currentColor}
.code{position:relative;flex:1;min-width:0}
.code pre,.code textarea{position:absolute;inset:0;margin:0;padding:.875rem 1rem;border:0;font:400 13px/24px var(--mono);white-space:pre;tab-size:4;-moz-tab-size:4;overflow:auto;letter-spacing:0;word-spacing:0;text-transform:none;text-indent:0}
.code pre{overflow:hidden;pointer-events:none;color:var(--ink);background:none}
.code textarea{resize:none;background:transparent;color:transparent;caret-color:var(--ink);outline:none;-webkit-text-fill-color:transparent;box-shadow:none;border-radius:0;width:100%;height:100%;max-width:none}
.code textarea::selection{background:color-mix(in srgb,var(--accent) 24%,transparent);-webkit-text-fill-color:transparent}
.code textarea::placeholder{color:var(--graphite);-webkit-text-fill-color:var(--graphite)}
.t-kw{color:var(--kw);font-weight:600}.t-str{color:var(--str)}.t-cmt{color:var(--cmt);font-style:italic}.t-num{color:var(--num)}.t-qn{color:var(--qn)}
.m-e{text-decoration:underline wavy var(--error);text-decoration-skip-ink:none;text-underline-offset:3px;background:color-mix(in srgb,var(--error) 10%,transparent)}
.m-w{text-decoration:underline wavy var(--warn);text-decoration-skip-ink:none;text-underline-offset:3px;background:color-mix(in srgb,var(--warn) 10%,transparent)}
.result{display:flex;flex-direction:column;min-height:0;max-height:var(--sc-editor-height,28rem);border-left:3px solid var(--rule);padding-left:1rem}
@container (max-width:760px){.result{max-height:none}}
.result.ok{border-left-color:var(--valid)}.result.bad{border-left-color:var(--error)}.result.meh{border-left-color:var(--warn)}
.verdict{font:600 1rem/1.5 var(--mono);margin:0 0 .25rem;overflow-wrap:anywhere;color:var(--ink)}
.ok-t{color:var(--valid)}.bad-t{color:var(--error)}.meh-t{color:var(--warn)}
.summary{color:var(--graphite);margin:0 0 1rem;font-size:.9375rem}
.stale{color:var(--warn)}
.diags{list-style:none;margin:0;padding:0;overflow:auto;flex:1;min-height:0}
.diags li{margin:0;padding:0}
.diags li+li{border-top:1px solid var(--rule)}
.diags button{all:unset;box-sizing:border-box;display:grid;grid-template-columns:1.25rem 1fr;gap:.125rem .5rem;width:100%;padding:.625rem .25rem;cursor:pointer;border-radius:4px}
.diags button:hover{background:color-mix(in srgb,var(--ink) 5%,transparent)}
.diags button:focus-visible{outline:2px solid var(--accent)}
.sev{font-weight:700;line-height:1.4}.sev.error{color:var(--error)}.sev.warning{color:var(--warn)}.sev.info{color:var(--accent)}
.msg{font-size:.9375rem;line-height:1.4;overflow-wrap:anywhere}
.where{grid-column:2;font-size:.8125rem;color:var(--graphite)}
.where code{font-family:var(--mono);font-size:.75rem;background:color-mix(in srgb,var(--ink) 7%,transparent);padding:.05rem .35rem;border-radius:3px;margin-left:.35rem}
.note{font-size:.875rem;color:var(--graphite);margin-top:1rem;padding-top:.75rem;border-top:1px solid var(--rule)}
.note p{margin:.25rem 0}
:host([compact]) .note{display:none}
.credit{font-size:.8125rem;color:var(--graphite);margin-top:.75rem}
.credit a{color:inherit}
.loading{display:inline-flex;align-items:center;gap:.5rem}
.dot{width:.5rem;height:.5rem;border-radius:50%;background:var(--warn);animation:pulse 1.2s ease-in-out infinite}
@keyframes pulse{50%{opacity:.3}}
@media (prefers-reduced-motion:reduce){.dot{animation:none}}
.filebtn{display:inline-flex;align-items:center;gap:.35em}
.filebtn svg{width:1em;height:1em}
:host([compact]) .filebtn{display:none}
.editor.drop{outline:2px dashed var(--accent);outline-offset:-4px}
.filebar{grid-column:1/-1;display:flex;flex-wrap:wrap;gap:.25rem .375rem;margin-bottom:-.375rem}
.ftab{all:unset;box-sizing:border-box;cursor:pointer;display:inline-flex;align-items:center;gap:.4rem;padding:.15rem .6rem;border:1px solid var(--rule);border-radius:6px;font:400 .8125rem/1.6 var(--mono);color:var(--graphite)}
.ftab:hover{background:color-mix(in srgb,var(--ink) 6%,transparent)}
.ftab:focus-visible{outline:2px solid var(--accent);outline-offset:1px}
.ftab[aria-selected="true"]{background:var(--sheet);color:var(--ink);border-color:var(--accent);box-shadow:inset 0 -2px 0 var(--accent);font-weight:600}
.ftab .fe{color:var(--error);font-weight:700}.ftab .fw{color:var(--warn);font-weight:700}
.sr{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap}
`;

const TEMPLATE=`<style>${CSS}</style>
<div class="wrap">
<header>
  <div class="top">
    <h2>SysML v2 model check<small>Paste textual notation. The sysml-toolkit engine checks it in your browser.</small></h2>
    <div class="group act">
      <button class="btn icon full" id="full" type="button" aria-pressed="false" title="Full size (Esc to return)"><svg viewBox="0 0 16 16" aria-hidden="true" focusable="false"><path id="fullicon" d="M2 6V2h4M10 2h4v4M14 10v4h-4M6 14H2v-4" fill="none" stroke="currentColor" stroke-width="1.6"/></svg><span class="sr" id="fulltext">Full size</span></button>
      <button class="btn icon" id="copy" type="button" title="Copy a link to this model"><svg viewBox="0 0 16 16" aria-hidden="true" focusable="false"><path d="M6.5 9.5l3-3M7 4.5l1.2-1.2a2.5 2.5 0 013.5 3.5L10.5 8M9 11.5l-1.2 1.2a2.5 2.5 0 01-3.5-3.5L5.5 8" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/></svg><span class="sr">Copy link</span></button>
      <button class="primary" id="run" type="button" disabled>Check model<kbd>Ctrl ↵</kbd></button>
    </div>
  </div>
  <div class="controls">
    <div class="group src">
      <label class="sr" for="example">Load an example</label>
      <select id="example"><option value="">Load an example…</option></select>
      <button class="btn filebtn" id="files" type="button" title="Open .sysml or .kerml files from your computer. They stay in your browser."><svg viewBox="0 0 16 16" aria-hidden="true" focusable="false"><path d="M2 4.5V13h12V6H8L6.5 4.5z" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"/></svg>Your files</button>
      <input type="file" id="fileinput" accept=".sysml,.kerml,.txt,text/plain" multiple hidden>
      <label class="sr" for="lang">Language</label>
      <select id="lang"><option value="sysml">SysML</option><option value="kerml">KerML</option></select>
    </div>
    <div class="group">
      <label class="toggle" id="libtoggle" hidden title="Packages of the SYSMOD library that your model refers to but does not declare itself are added from the library. Your own packages are used as they are."><input type="checkbox" id="uselib" checked> Add missing SYSMOD packages</label>
      <label class="toggle" id="chktoggle" hidden title="Also check the SYSMOD project of your model with the SYSMOD completeness rules: problem statement, project owner, stakeholders, system idea, specification, architectures, verification."><input type="checkbox" id="usechk"> SYSMOD checks</label>
      <label class="toggle"><input type="checkbox" id="live" checked> Check while typing</label>
    </div>
  </div>
</header>
<div class="share" id="share"><span id="share-msg">Link copied.</span><label class="sr" for="share-url">Link to this model</label><input id="share-url" readonly></div>
<div class="grid">
  <div class="filebar" id="filebar" role="tablist" aria-label="Your files: the findings of the file shown are listed" hidden></div>
  <div class="editor">
    <div class="gutter" id="gutter" aria-hidden="true"></div>
    <div class="code">
      <pre id="hl" aria-hidden="true"></pre>
      <textarea id="src" spellcheck="false" autocapitalize="off" autocomplete="off" wrap="off" aria-label="SysML v2 textual notation" aria-describedby="kbdhint" placeholder="package MyModel {&#10;    part def Vehicle;&#10;}"></textarea>
      <span class="sr" id="kbdhint">Tab inserts four spaces or indents the selected lines, Shift plus Tab outdents them. Press Escape, then Tab, to leave the editor. Control plus Enter checks the model.</span>
    </div>
  </div>
  <section class="result" id="result" aria-live="polite">
    <p class="verdict" id="verdict"><span class="loading"><span class="dot"></span>Loading the engine</span></p>
    <p class="summary" id="summary">The checker downloads once, about 5 MB, then runs offline.</p>
    <div class="lazybox" id="lazybox" hidden><button class="primary" id="load" type="button"></button><p id="loadhint"></p></div>
    <div class="chips" id="chips" role="group" aria-label="Show findings by severity"></div>
    <ol class="diags" id="diags"></ol>
    <p class="learn" id="learn" hidden></p>
    <div class="note">
      <p>Checks syntax, name resolution and the validation rules against the SysML v2 standard library. References and semantics are checked once the model parses. It does not run the model.</p>
      <p>Your text stays on this device.</p>
    </div>
  </section>
</div>
<div class="credit">Engine: <a href="https://github.com/Open-MBEE/sysml-toolkit" target="_blank" rel="noopener">sysml-toolkit</a><span id="ver"></span>, Apache License 2.0. Standard library: OMG, EPL-2.0.</div>
</div>`;

/* Several files: joined (for links and the event) as one text, each after a comment line with its name; such a text is
   split into its files again when it is loaded (link, source property). */
const FILE_MARK=/^\/\/ --- File: (.+?) ---[ \t]*$/gm;
function joinFiles(files){ return files.map(f=>"// --- File: "+f.name.replace(/[\r\n]/g," ")+" ---\n"+f.text.replace(/\s*$/,"")+"\n").join("\n"); }
function splitJoined(src){
  const ms=[...src.matchAll(FILE_MARK)];
  if(ms.length<2 || src.slice(0,ms[0].index).trim()) return null;
  return uniqueNames(ms.map((m,i)=>({name:m[1].trim(),text:src.slice(m.index+m[0].length,i+1<ms.length?ms[i+1].index:src.length).replace(/^\n/,"").replace(/\s*$/,"")+"\n"})));
}
function uniqueNames(files){ const seen={}; return files.map(f=>{ let n=f.name||"file.sysml"; if(seen[n]){ const k=++seen[n]; n=n.replace(/(\.[^.]*)?$/,m=>" ("+k+")"+m); } else seen[n]=1; return {name:n,text:f.text}; }); }
/* the unit name of a file for the engine, which tells the language by the extension */
const unitName=(name,lang)=>/\.(sysml|kerml)$/i.test(name)?name:name+"."+lang;
const LIB_UNIT="sysmod-library/";

/* SYSMOD library: package names before the library is loaded (afterwards: the top-level packages of its files) */
const SYSMOD_PACKAGES=["MBSEMethodology","SYSMOD","SYSMODMethodology","SYSMOD4AI","SYSMODRequirementsBoilerplates","DTFA","SECapability","SECompetency","ISO15288","ISO15288Processes"];
const reEsc=s=>s.replace(/[.*+?^${}()|[\]\\]/g,"\\$&");
/* comments and strings removed, so that "package X" in a doc text does not count */
const stripComments=src=>src.replace(/\/\*[\s\S]*?\*\//g," ").replace(/\/\/.*$/gm,"").replace(/"(?:[^"\\]|\\.)*"/g,'""');
const unq=n=>n.replace(/^'(.*)'$/,"$1");
const PKG=/\bpackage\s+(?:<\s*(?:'[^']*'|[\w$]+)\s*>\s*)?('[^']*'|[A-Za-z_$][\w$]*)/g;
/* all packages a text declares (at any depth), e.g. "library package <S> SYSMOD {" -> SYSMOD */
function declaredPackages(src){ const s=new Set(); for(const m of stripComments(src).matchAll(PKG)) s.add(unq(m[1])); return s; }
/* the packages a library file declares at its top level (brace depth 0) */
function topPackages(src){
  const code=stripComments(src).replace(/'[^']*'/g,m=>m.replace(/[{}]/g," ")), out=[]; let depth=0, last=0;
  const visit=upto=>{ if(depth===0) for(const m of code.slice(last,upto).matchAll(PKG)) out.push(unq(m[1])); };
  for(let i=0;i<code.length;i++){ const c=code[i]; if(c==="{"||c==="}"){ visit(i); last=i+1; depth+=c==="{"?1:-1; if(depth<0) depth=0; } }
  visit(code.length); return out;
}
class SysmlCheck extends HTMLElement{
  static get observedAttributes(){return ["height"];}
  constructor(){
    super();
    this._root=this.attachShadow({mode:"open"});
    this._root.innerHTML=TEMPLATE;
    this._q=s=>this._root.getElementById(s);
    this._api=null; this._timer=0; this._last=null; this._escapeTab=false; this._pending=null;
  }
  attributeChangedCallback(name,_,v){ if(name==="height" && !this.hasAttribute("fullsize")) this.style.setProperty("--sc-editor-height",v||""); }
  /* Full size: the checker covers the whole browser window; the editor and the findings take its height. */
  _fullsize(on){
    const q=this._q, root=document.documentElement;
    if(on===this.hasAttribute("fullsize")) return;
    if(on){
      this._savedHeight=this.style.getPropertyValue("--sc-editor-height");
      this._savedOverflow=root.style.overflow; root.style.overflow="hidden";
      this.setAttribute("fullsize","");
      this._fit=()=>{ const ed=this._root.querySelector(".editor"), cr=this._root.querySelector(".credit");
        const top=ed.getBoundingClientRect().top-this.getBoundingClientRect().top+this.scrollTop;
        const h=Math.max(240, window.innerHeight-top-(cr?cr.offsetHeight:0)-32);
        this.style.setProperty("--sc-editor-height",h+"px"); };
      this._fit(); window.addEventListener("resize",this._fit);
      q("fulltext").textContent="Exit full size"; q("full").title="Exit full size (Esc)"; q("full").setAttribute("aria-pressed","true");
      q("fullicon").setAttribute("d","M6 2v4H2M14 6h-4V2M10 14v-4h4M2 10h4v4");
      q("src").focus();
    }else{
      this.removeAttribute("fullsize");
      window.removeEventListener("resize",this._fit);
      root.style.overflow=this._savedOverflow||"";
      if(this._savedHeight) this.style.setProperty("--sc-editor-height",this._savedHeight); else this.style.removeProperty("--sc-editor-height");
      q("fulltext").textContent="Full size"; q("full").title="Full size (Esc to return)"; q("full").setAttribute("aria-pressed","false");
      q("fullicon").setAttribute("d","M2 6V2h4M10 2h4v4M14 10v4h-4M6 14H2v-4");
      q("full").focus();
    }
    this._sync&&this._sync();
  }
  get source(){return this._files?joinFiles(this._files):this._q("src").value;}
  set source(v){ this._pending=String(v); this._fileNote=""; if(this._wired) this._setSource(this._pending); }
  get value(){return this.source;}
  connectedCallback(){
    if(this._started) return; this._started=true;
    const go=()=>this._init();
    if(document.readyState==="loading") document.addEventListener("DOMContentLoaded",go,{once:true}); else go();
  }
  async _init(){
    const q=this._q, ta=q("src");
    if(this.hasAttribute("height")) this.style.setProperty("--sc-editor-height",this.getAttribute("height"));
    if(this.hasAttribute("no-live")) q("live").checked=false;
    if(this.getAttribute("language")==="kerml") q("lang").value="kerml";
    if(this.hasAttribute("sysmod-library")) q("libtoggle").hidden=false;
    if(this.hasAttribute("sysmod-checks")) q("chktoggle").hidden=false;
    const sel=q("example");
    for(const [k,e] of Object.entries(EXAMPLES)){const o=document.createElement("option");o.value=k;o.textContent=e.label;sel.appendChild(o);}

    /* initial source: property > URL hash > ?example > example attribute > inline <script type="text/sysml"> */
    let src=this._pending, fromUrl=false;
    if(this.hasAttribute("url-params")){
      const p=new URLSearchParams(location.search);
      const th=p.get("theme"); if(th==="light"||th==="dark"||th==="auto") this.setAttribute("theme",th);
      if(p.has("compact") && p.get("compact")!=="0" && p.get("compact")!=="false") this.setAttribute("compact","");
      if(p.get("language")==="kerml") q("lang").value="kerml";
      if(/^(off|0|false|no)$/i.test(p.get("sysmod-library")||"")) q("uselib").checked=false;
      if(/^(on|1|true|yes)$/i.test(p.get("sysmod-checks")||"")) q("usechk").checked=true;
      if(src==null){ try{ const h=await decodeHash(location.hash); if(h!=null){src=h;fromUrl=true;} }catch(e){ this._hashError=String(e&&e.message||e); } }
      if(src==null && EXAMPLES[p.get("example")]) src=EXAMPLES[p.get("example")].src;
    }
    if(src==null && EXAMPLES[this.getAttribute("example")]) src=EXAMPLES[this.getAttribute("example")].src;
    if(src==null){ const s=this.querySelector('script[type="text/sysml"],template'); if(s) src=dedent(s.tagName==="TEMPLATE"?s.content.textContent:s.textContent); }
    this._setSource(src||"");
    this._wired=true;

    ta.addEventListener("scroll",()=>this._sync());
    ta.addEventListener("input",()=>{
      if(this._files) this._files[this._active].text=ta.value;
      this._render(ta.value,null);
      if(this._last) q("summary").innerHTML='<span class="stale">Edited since the last check.'+(this._chkOn()&&q("live").checked?' With SYSMOD checks on, press Check model (Ctrl+Enter) to check again.':'')+'</span>';
      q("share").classList.remove("on");
      /* the SYSMOD checks export the whole model (a few seconds): with them on, only "Check model" runs them */
      if(q("live").checked && this._api && !this._chkOn()){clearTimeout(this._timer);this._timer=setTimeout(()=>this.check(),600);}
    });
    ta.addEventListener("keydown",e=>{
      if(e.key==="Escape"){this._escapeTab=true;return;}
      if(e.key==="Tab" && !e.ctrlKey && !e.metaKey && !e.altKey && !this._escapeTab){
        e.preventDefault(); indentKey(ta,e.shiftKey);
      }
      this._escapeTab=false;
      if(e.key==="Enter" && (e.ctrlKey||e.metaKey)){e.preventDefault();this._api?this.check():this._start();}
    });
    q("run").addEventListener("click",()=>{this._api?this.check():this._start();});
    q("load").addEventListener("click",()=>this._start());
    q("lang").addEventListener("change",()=>{if(ta.value.trim()) this.check();});
    q("uselib").addEventListener("change",()=>{if(this._api && ta.value.trim()) this.check();});
    q("usechk").addEventListener("change",()=>{if(this._api && ta.value.trim()) this.check();});
    q("copy").addEventListener("click",()=>this._copyLink());
    q("files").addEventListener("click",()=>q("fileinput").click());
    q("fileinput").addEventListener("change",()=>{ const f=q("fileinput"); this._openFiles(f.files); f.value=""; });
    /* files dropped onto the editor are opened like "Your files" */
    const ed=this._root.querySelector(".editor"), isFiles=e=>e.dataTransfer&&[...e.dataTransfer.types].includes("Files");
    ed.addEventListener("dragover",e=>{ if(!isFiles(e)) return; e.preventDefault(); e.dataTransfer.dropEffect="copy"; ed.classList.add("drop"); });
    ed.addEventListener("dragleave",()=>ed.classList.remove("drop"));
    ed.addEventListener("drop",e=>{ ed.classList.remove("drop"); if(!isFiles(e)) return; e.preventDefault(); this._openFiles(e.dataTransfer.files); });
    q("full").addEventListener("click",()=>this._fullsize(!this.hasAttribute("fullsize")));
    /* Esc returns from full size, except inside the editor, where Esc then Tab leaves the editor */
    this.addEventListener("keydown",e=>{ if(e.key==="Escape" && this.hasAttribute("fullsize") && e.composedPath()[0]!==ta){ e.preventDefault(); this._fullsize(false); } });
    sel.addEventListener("change",()=>{
      const e=EXAMPLES[sel.value]; if(!e) return;
      q("lang").value="sysml"; this._setSource(e.src); sel.value=""; if(this._api) this.check();
    });

    if(this.hasAttribute("lazy") && !enginePromise){
      this._showLazy();
      this._onRequested=()=>this._start();
      document.addEventListener("sysml-engine-requested",this._onRequested,{once:true});
    } else this._start();
  }
  _showLazy(){
    const q=this._q;
    q("result").classList.remove("ok","bad","meh");
    q("verdict").textContent=this.getAttribute("load-title")||"SysML v2 checker not loaded yet";
    q("summary").hidden=true;
    q("load").textContent=this.getAttribute("load-label")||"Load SysML v2 checker";
    q("loadhint").textContent=this.getAttribute("load-hint")||"The SysML v2 engine and its standard library are about 5 MB. Loading takes a few seconds the first time; afterwards your browser usually has it cached.";
    q("lazybox").hidden=false;
    q("run").disabled=false;
  }
  async _start(){
    if(this._starting) return; this._starting=true;
    const q=this._q;
    if(this._onRequested) document.removeEventListener("sysml-engine-requested",this._onRequested);
    q("lazybox").hidden=true; q("summary").hidden=false; q("run").disabled=true;
    q("verdict").innerHTML='<span class="loading"><span class="dot"></span>Loading the SysML v2 parser</span>';
    q("summary").textContent="This takes a few seconds the first time.";
    const mb=n=>(n/1048576).toFixed(1);
    const onProgress=p=>{
      if(p.stage==="download") q("summary").textContent="Downloading: "+mb(p.loaded)+(p.total?" of "+mb(p.total):"")+" MB";
      else if(p.stage==="start") q("summary").textContent="Preparing the standard library…";
    };
    progressListeners.add(onProgress);
    try{
      this._api=await engine(this.getAttribute("engine-src"),this.getAttribute("engine-base"));
      q("run").disabled=false; q("ver").textContent=" "+this._api.version;
      if(this._hashError) this._fail("The shared link could not be read",this._hashError);
      else if(q("src").value.trim()) this.check(); else this._empty();
    }catch(e){
      const msg=String(e&&e.message||e);
      this._fail("The engine could not start",(/CompileError|unsafe-eval|Content Security/i.test(msg)?"This site's security policy blocks WebAssembly: its script-src needs 'wasm-unsafe-eval'. ":"")+"Reason: "+msg);
      q("run").disabled=true;
    }finally{ progressListeners.delete(onProgress); }
  }
  /* "Your files": one file goes into the editor as it is; several files stay separate files (a tab each above the editor),
     are checked together (references across the files resolve), and the findings of the file shown are listed. Nothing is uploaded. */
  async _openFiles(list){
    const q=this._q, files=[...(list||[])].filter(f=>f&&f.size>=0).sort((a,b)=>a.name.localeCompare(b.name));
    if(!files.length) return;
    const MAX=5*1048576, total=files.reduce((n,f)=>n+f.size,0);
    if(total>MAX){ this._fail("The files are too large","Together they have "+(total/1048576).toFixed(1)+" MB; the checker in the browser takes up to 5 MB."); return; }
    let texts;
    try{ texts=await Promise.all(files.map(f=>f.text())); }
    catch(e){ this._fail("The files could not be read",String(e&&e.message||e)); return; }
    q("lang").value=files.every(f=>/\.kerml$/i.test(f.name))?"kerml":"sysml";
    q("share").classList.remove("on");
    const nl=t=>t.replace(/\r\n?/g,"\n");
    if(files.length===1) this._setText(nl(texts[0]));
    else { this._useFiles(uniqueNames(files.map((f,i)=>({name:f.name,text:nl(texts[i])})))); this._pickFirst=true; }
    this._fileNote=files.length===1?"Opened "+files[0].name+".":"Opened "+files.length+" files.";
    if(this._api) this.check();
    else { q("summary").hidden=false; q("summary").textContent=this._fileNote+" Load the checker to check them."; }
    this.dispatchEvent(new CustomEvent("sysml-files-opened",{bubbles:true,composed:true,detail:{names:files.map(f=>f.name)}}));
  }
  /* a text: one file, or several files joined with "// --- File: name ---" lines (as a link of several files has them) */
  _setSource(v){ const files=splitJoined(v); this._fileNote=""; if(files) this._useFiles(files); else this._setText(v); }
  _setText(v){ this._files=null; this._filebar(); this._show1(v); }
  _show1(v){ const ta=this._q("src"); ta.value=v; ta.scrollTop=0; ta.scrollLeft=0; this._last=null; this._render(v,null); }
  _useFiles(files,active=0){ this._files=files; this._active=active; this._counts=null; this._pickFirst=false; this._show1(files[active].text); this._filebar(); }
  /* shows another of the files; the findings of the last check, if the file has not changed since */
  _switch(i){
    if(!this._files || i===this._active || !this._files[i]) return;
    this._active=i; const ta=this._q("src"), f=this._files[i];
    ta.value=f.text; ta.scrollTop=0; ta.scrollLeft=0;
    if(this._last && this._last.env.files) this._show(this._last.env,this._last.src,this._last.ms);
    else { this._render(f.text,null); this._filebar(); }
  }
  _filebar(){
    const bar=this._q("filebar"); bar.innerHTML="";
    if(!this._files){ bar.hidden=true; return; }
    bar.hidden=false;
    this._files.forEach((f,i)=>{
      const b=document.createElement("button"), c=this._counts&&this._counts[i];
      b.type="button"; b.className="ftab"; b.setAttribute("role","tab"); b.setAttribute("aria-selected",String(i===this._active));
      b.innerHTML='<span>'+esc(f.name)+'</span>'+(c&&c.e?'<span class="fe">✗ '+c.e+'</span>':'')+(c&&c.w?'<span class="fw">! '+c.w+'</span>':'');
      b.title=f.name+(c?": "+(c.e||c.w?[c.e?plural(c.e,"error"):"",c.w?plural(c.w,"warning"):""].filter(Boolean).join(", "):"no errors or warnings"):"");
      b.addEventListener("click",()=>this._switch(i));
      bar.appendChild(b);
    });
  }
  _fail(title,detail){
    const q=this._q; q("result").classList.remove("ok","meh"); q("result").classList.add("bad"); q("chips").innerHTML=""; q("result").classList.remove("has-diags"); q("learn").hidden=true;
    q("verdict").innerHTML='<span class="bad-t">✗ '+esc(title)+"</span>"; q("summary").textContent=detail;
  }
  _sync(){const q=this._q,ta=q("src");q("hl").scrollTop=ta.scrollTop;q("hl").scrollLeft=ta.scrollLeft;q("gutter").scrollTop=ta.scrollTop;}
  _render(src,diags){
    const n=src.length, cls=new Uint8Array(n), mark=new Uint8Array(n);
    TOKEN.lastIndex=0; let m;
    while((m=TOKEN.exec(src))){
      if(m[0].length===0){TOKEN.lastIndex++;continue;}
      let k=0; for(let g=1;g<=6;g++) if(m[g]!==undefined){k=g;break;}
      if(k===6 && !KW.has(m[0])) continue;
      cls.fill(k,m.index,m.index+m[0].length);
    }
    const lineSev={};
    if(diags){
      const starts=lineStarts(src);
      for(const d of diags){
        const sp=d.span||{}; if(!sp.startLine) continue;
        let a=toOffset(src,starts,sp.startLine,sp.startCol||1), b=toOffset(src,starts,sp.endLine||sp.startLine,sp.endCol||sp.startCol||1);
        if(b<=a){ b=a+1; if(a>=n||src[a]==="\n"){a=Math.max(0,a-1);b=a+1;} }
        a=Math.min(a,n); b=Math.min(b,n);
        const v=d.severity==="error"?2:1;
        for(let i=a;i<b;i++) if(mark[i]<v) mark[i]=v;
        for(let L=sp.startLine;L<=(sp.endLine||sp.startLine);L++) lineSev[L]=Math.max(lineSev[L]||0,v);
      }
    }
    let out="", i=0;
    while(i<n){
      const c=cls[i], k=mark[i]; let j=i+1;
      while(j<n && cls[j]===c && mark[j]===k) j++;
      const text=esc(src.slice(i,j)), names=[];
      if(c) names.push(CLS[c]); if(k) names.push(k===2?"m-e":"m-w");
      out+=names.length?'<span class="'+names.join(" ")+'">'+text+"</span>":text;
      i=j;
    }
    this._q("hl").innerHTML=out+"\n ";
    const lines=src.split("\n").length; let g="";
    for(let L=1;L<=lines;L++){const s=lineSev[L];g+=s?'<div class="'+(s===2?"e":"w")+'">'+L+"</div>":"<div>"+L+"</div>";}
    this._q("gutter").innerHTML=g;
    this._sync();
  }
  _empty(){
    const q=this._q; q("result").classList.remove("ok","bad","meh");
    q("verdict").textContent="Nothing to check yet";
    q("summary").textContent="Paste SysML v2 textual notation into the editor, open your files, or load an example from the menu.";
    q("result").classList.remove("has-diags");     q("diags").innerHTML=""; q("chips").innerHTML=""; q("learn").hidden=true; this._render(q("src").value,null);
  }
  /* The SYSMOD library (attribute sysmod-library = its manifest.json): loaded once, on the first model that needs it.
     Resolves to { files:[{name,text,roots:[package names]}], roots:[all package names], version }. */
  _sysmodLib(){
    if(this._libPromise) return this._libPromise;
    const build=(files,version)=>{ files=files.map(f=>({name:f.name,text:f.text,roots:topPackages(f.text)})); return {files,roots:files.flatMap(f=>f.roots),version:version||""}; };
    if(EMBEDDED) return this._libPromise=Promise.resolve(build(EMBEDDED.library.files,EMBEDDED.library.version));
    const url=new URL(this.getAttribute("sysmod-library"),location.href);
    return this._libPromise=(async()=>{
      const m=await (await fetch(url)).json(), dir=new URL(m.dir||".",url);
      const files=await Promise.all(m.files.filter(f=>f.role==="library").map(async f=>{
        const r=await fetch(new URL(f.name,dir)); if(!r.ok) throw new Error(f.name+": HTTP "+r.status);
        return {name:f.name,text:await r.text()};
      }));
      return build(files,m.version);
    })();
  }
  /* What the model needs from the SYSMOD library: null if nothing (switch off, KerML, no reference to a SYSMOD package
     that the model does not declare itself), otherwise {own:[library packages the model declares itself]}.
     Rule (the same as in the SYSMOD viewer): the model's own packages win; the library fills in only the packages that are missing. */
  _sysmodNeed(src,ignoreSwitch){
    if(!this.hasAttribute("sysmod-library") || (!ignoreSwitch && !this._q("uselib").checked) || this._q("lang").value!=="sysml" || !this._api || !this._api.check) return null;
    const names=(this._lib&&this._lib.roots.length)?this._lib.roots:SYSMOD_PACKAGES;
    const declared=declaredPackages(src), code=stripComments(src);
    const missing=names.filter(n=>!declared.has(n) && new RegExp("(?:^|[^\\w'])"+reEsc(n)+"\\s*::").test(code));
    return missing.length?{own:names.filter(n=>declared.has(n))}:null;
  }
  /* SYSMOD checks (attribute sysmod-checks = sysmod-viewer-core.js): the completeness rules SYSMOD-001 … of the SYSMOD viewer, for the
     SYSMOD project of the model. The rules live in sysmod-viewer-core.js (checksOf), not here. A failed rule is a warning at the project. */
  _chkOn(){ return this.hasAttribute("sysmod-checks") && this._q("usechk").checked && this._q("lang").value==="sysml" && !!this._api && !!this._api.elements; }
  _sysmodCore(){
    if(this._corePromise) return this._corePromise;
    return this._corePromise=EMBEDDED?Promise.resolve(EMBEDDED.core):import(new URL(this.getAttribute("sysmod-checks"),location.href).href);
  }
  /* units: everything handed to the engine (the library units start with LIB_UNIT); own: the names of the model's units.
     Returns {diags, projects:[{name,passed,total}]}; only projects declared in the model's own units are checked. */
  _sysmodFindings(units,own){
    const core=this._core, M=core.createModel(this._api.elements(units)), found=[], diags=[], projects=[];
    for(const p of core.findProjects(M)){
      const re=new RegExp("(?<![\\w'])'?"+reEsc(p.name)+"'?(?![\\w'])");
      let at=null;
      for(const u of units){ if(!own.includes(u.name)) continue; const ls=u.text.split("\n");
        for(let i=0;i<ls.length&&!at;i++){ const m=re.exec(ls[i]); if(m) at={unit:u.name,line:i+1,from:m.index+1,to:m.index+m[0].length+1}; } if(at) break; }
      if(at) found.push({p,at});
    }
    for(const {p,at} of found){
      const checks=core.readProject(M,p.id).checks, failed=checks.filter(c=>c.status!=="passed");
      projects.push({name:p.name,passed:checks.length-failed.length,total:checks.length});
      for(const c of failed) diags.push({severity:c.severity||"warning",code:c.id,stage:"sysmod",unit:at.unit,
        message:(found.length>1?p.name+": ":"")+c.title+": "+c.text,span:{startLine:at.line,startCol:at.from,endLine:at.line,endCol:at.to}});
    }
    if(!found.length) diags.push({severity:"info",code:"SYSMOD",stage:"sysmod",unit:own[0],message:"No SYSMOD project found, so there is nothing to check. A project is a part marked #project, or a specialization of SYSMOD::Project, in your model.",span:{startLine:1,startCol:1,endLine:1,endCol:1}});
    return {diags,projects};
  }
  check(){
    const q=this._q; clearTimeout(this._timer);
    if(!this._api) return;
    const files=this._files, src=files?joinFiles(files):q("src").value;
    if(!src.trim()){this._last=null;this._empty();return;}
    if(this._sysmodNeed(src) && !this._lib){
      q("run").disabled=true;
      q("verdict").innerHTML='<span class="loading"><span class="dot"></span>Loading the SYSMOD library</span>';
      q("summary").hidden=false; q("summary").textContent="Your model refers to SYSMOD packages that it does not contain, so they are added from the SYSMOD library. Loaded once.";
      this._sysmodLib().then(lib=>{ this._lib=lib; this.check(); },e=>{
        q("run").disabled=false; this._libPromise=null;
        this._fail("The SYSMOD library could not be loaded",String(e&&e.message||e));
      });
      return;
    }
    if(this._chkOn() && !this._core){
      q("run").disabled=true;
      q("verdict").innerHTML='<span class="loading"><span class="dot"></span>Loading the SYSMOD checks</span>';
      this._sysmodCore().then(c=>{ this._core=c; this.check(); },e=>{
        q("run").disabled=false; this._corePromise=null;
        this._fail("The SYSMOD checks could not be loaded",String(e&&e.message||e));
      });
      return;
    }
    q("run").disabled=true; q("summary").textContent=this._chkOn()?"Checking, with the SYSMOD checks (a few seconds)…":"Checking…";
    setTimeout(()=>{
      const t0=performance.now(); let env;
      try{
        const need=this._lib && this._sysmodNeed(src);
        if(files){
          /* several files: one check of all of them (with the missing SYSMOD packages), findings per file */
          const own=new Set(need?need.own:[]), add=need?this._lib.files.filter(f=>!f.roots.some(n=>own.has(n))):[];
          const lang=q("lang").value, units=files.map(f=>({name:unitName(f.name,lang),text:f.text}));
          const all=[...add.map(f=>({name:LIB_UNIT+f.name,text:f.text})),...units], r=this._api.check(all);
          const sc=this._chkOn()&&r.parsed?this._sysmodFindings(all,units.map(u=>u.name)):null; if(sc) r.diagnostics.push(...sc.diags);
          const isLib=d=>String(d.unit||"").startsWith(LIB_UNIT), mine=r.diagnostics.filter(d=>!isLib(d)), added=new Set(add.flatMap(f=>f.roots));
          env={result:{diagnostics:mine,root:{childIds:r.roots.filter(n=>!added.has(n))},parsed:r.parsed},
               files:files.map((f,i)=>({name:f.name,text:f.text,diagnostics:mine.filter(d=>d.unit===units[i].name)})),
               sysmod:need?{version:this._lib.version,added:[...added],own:need.own,libraryFindings:r.diagnostics.length-mine.length}:null,sysmodChecks:sc&&sc.projects};
          if(!need && !q("uselib").checked && this._sysmodNeed(src,true)) env.sysmodOff=true;
        } else if(need){
          const own=new Set(need.own), add=this._lib.files.filter(f=>!f.roots.some(n=>own.has(n)));
          const OWN="model.sysml", all=[...add.map(({name,text})=>({name:LIB_UNIT+name,text})),{name:OWN,text:src}], r=this._api.check(all);
          const sc=this._chkOn()&&r.parsed?this._sysmodFindings(all,[OWN]):null; if(sc) r.diagnostics.push(...sc.diags);
          const added=new Set(add.flatMap(f=>f.roots)), inLib=r.diagnostics.filter(d=>d.unit!==OWN).length;
          env={result:{diagnostics:r.diagnostics.filter(d=>d.unit===OWN),root:{childIds:r.roots.filter(n=>!added.has(n))},parsed:r.parsed},
               sysmod:{version:this._lib.version,added:[...added],own:need.own,libraryFindings:inLib},sysmodChecks:sc&&sc.projects};
        } else {
          env=JSON.parse(this._api.call("ParseFile",JSON.stringify({content:src,language:q("lang").value})));
          if(!q("uselib").checked && this._sysmodNeed(src,true)) env.sysmodOff=true;
          if(this._chkOn() && env.result && env.result.parsed){ const sc=this._sysmodFindings([{name:"model.sysml",text:src}],["model.sysml"]); env.result.diagnostics.push(...sc.diags); env.sysmodChecks=sc.projects; }
        }
      }
      catch(e){ env={error:{message:"The engine stopped: "+(e&&e.message||e)+". Reload the page to restart it."}}; }
      const ms=performance.now()-t0;
      this._last={src,env,ms}; q("run").disabled=false;
      this._show(env,src,ms);
      this.dispatchEvent(new CustomEvent("sysml-checked",{bubbles:true,composed:true,detail:{source:src,response:env,files:files?files.map(f=>f.name):null}}));
    },16);
  }
  _show(env,src,ms){
    const q=this._q, res=q("result"), list=q("diags");
    res.classList.remove("ok","bad","meh"); list.innerHTML="";
    if(env.error){ this._fail("The engine refused the request",env.error.message||String(env.error)); this._render(src,null); return; }
    const r=env.result||{}, at=d=>d.span||{};
    let multi=null;
    if(env.files && this._files){
      const sev=d=>d.severity==="error"?"e":d.severity==="warning"?"w":"i";
      const counts=env.files.map(f=>{ const c={e:0,w:0,i:0}; for(const d of f.diagnostics) c[sev(d)]++; return c; });
      if(this._pickFirst){ this._pickFirst=false; let k=counts.findIndex(c=>c.e); if(k<0) k=counts.findIndex(c=>c.w); if(k>0){ this._active=k; const ta=this._q("src"); ta.value=this._files[k].text; ta.scrollTop=0; } }
      const i=this._active, f=env.files[i], fresh=f && this._files[i] && f.text===this._files[i].text;
      const tot={e:0,w:0,i:0}; counts.forEach(c=>{tot.e+=c.e;tot.w+=c.w;tot.i+=c.i;});
      const inFiles=k=>counts.filter(c=>c[k]).length;
      multi={counts,tot,inFiles,name:this._files[i].name,fresh,src:this._files[i].text,diags:fresh?f.diagnostics:[]};
      this._counts=counts; this._filebar();
    }
    const diags=(multi?multi.diags:(r.diagnostics||[])).slice().sort((a,b)=>(at(a).startLine-at(b).startLine)||(at(a).startCol-at(b).startCol));
    const errs=diags.filter(d=>d.severity==="error").length, warns=diags.filter(d=>d.severity==="warning").length, other=diags.length-errs-warns;
    const roots=((r.root||{}).childIds||[]);
    const kind=multi?(multi.tot.e?"bad":multi.tot.w?"meh":"ok"):errs?"bad":warns?"meh":"ok";
    res.classList.add(kind);
    const parts=[]; if(errs) parts.push(plural(errs,"error")); if(warns) parts.push(plural(warns,"warning")); if(other) parts.push(plural(other,"note"));
    let lead;
    if(multi){
      const t=multi.tot, all=[]; if(t.e) all.push(plural(t.e,"error")+(this._files.length>1?" in "+plural(multi.inFiles("e"),"file"):"")); if(t.w) all.push(plural(t.w,"warning")+" in "+plural(multi.inFiles("w"),"file"));
      q("verdict").innerHTML='<span class="'+kind+'-t">'+(t.e?"✗":"✓")+" "+plural(this._files.length,"file")+(all.length?": "+esc(all.join(", ")):", no errors or warnings")+"</span>";
      const others=(t.e-errs)+(t.w-warns);
      lead=(multi.fresh?"Shown: "+multi.name+", "+(parts.length?parts.join(", "):"no findings")+"."+(others?" Pick a file marked ✗ or ! above for the others.":"")+" ":"Shown: "+multi.name+", edited since the last check. ")+(t.e||t.w||t.i?"":"The model is valid. ");
    } else {
      q("verdict").innerHTML='<span class="'+kind+'-t">'+(errs?"✗":"✓")+" "+(roots.length?"package "+roots.map(esc).join(", "):"model")+"</span>";
      lead=parts.length?"":"No findings. The model is valid. ";
    }
    q("summary").textContent=lead+"Checked in "+Math.round(ms)+" ms."+(r.parsed===false?" Fix the syntax first: references and semantics are checked once the model parses.":"")+(r.error?" "+r.error:"")+(env.sysmod?" Added from the SYSMOD library"+(env.sysmod.version?" "+env.sysmod.version:"")+": "+env.sysmod.added.join(", ")+"."+(env.sysmod.own.length?" Your own: "+env.sysmod.own.join(", ")+".":"")+(env.sysmod.libraryFindings?" "+plural(env.sysmod.libraryFindings,"finding")+" in the library not shown.":"")+" Switch off “Add missing SYSMOD packages” to check your text alone.":"")+(env.sysmodOff?" Checked without the SYSMOD library (switched off).":"")+(env.sysmodChecks&&env.sysmodChecks.length?" SYSMOD checks: "+env.sysmodChecks.map(p=>p.name+", "+p.passed+" of "+p.total+" rules passed").join("; ")+".":"")+(this._fileNote?" "+this._fileNote:"");
    for(const d of diags){
      const sp=at(d), li=document.createElement("li"), b=document.createElement("button");
      const sev=d.severity||"info", g=sev==="error"?"✗":sev==="warning"?"!":"i";
      b.type="button";
      b.innerHTML='<span class="sev '+esc(sev)+'" aria-label="'+esc(sev)+'">'+g+'</span><span class="msg">'+esc(d.message||"")+'</span><span class="where">'+(sp.startLine?"Line "+sp.startLine+", column "+sp.startCol:"No location")+(d.code?"<code>"+esc(d.code)+"</code>":"")+"</span>";
      b.addEventListener("click",()=>this._jump(sp));
      li.dataset.sev=sev; li.appendChild(b); list.appendChild(li);
    }
    this._chips({error:errs,warning:warns,info:other});
    res.classList.toggle("has-diags",diags.length>0);
    const lh=this.getAttribute("learn-href"), learn=q("learn");
    if(lh && diags.length){
      learn.innerHTML=""; const a=document.createElement("a"); a.href=lh;
      a.textContent=(this.getAttribute("learn-label")||"Why? The rules explained")+" →"; learn.appendChild(a); learn.hidden=false;
    } else learn.hidden=true;
    this._render(multi?multi.src:src,diags);
  }
  /* Counts as chips; a click shows only that severity, a second click shows all again. */
  _chips(n){
    const q=this._q, box=q("chips"), names={error:["error","✗"],warning:["warning","!"],info:["note","i"]};
    box.innerHTML="";
    if(this._only && !n[this._only]) this._only=null;
    for(const k of ["error","warning","info"]){
      if(!n[k]) continue;
      const b=document.createElement("button"); b.type="button"; b.className="chip "+k;
      b.setAttribute("aria-pressed",String(this._only===k));
      b.innerHTML='<span aria-hidden="true">'+names[k][1]+'</span><span>'+plural(n[k],names[k][0])+"</span>";
      b.title=this._only===k?"Show all findings":"Show only "+names[k][0]+"s";
      b.addEventListener("click",()=>{ this._only=this._only===k?null:k; this._chips(n); });
      box.appendChild(b);
    }
    for(const li of q("diags").children) li.hidden=!!this._only && li.dataset.sev!==this._only;
  }
  _jump(sp){
    if(!sp.startLine) return;
    const ta=this._q("src"), v=ta.value, s=lineStarts(v);
    const a=toOffset(v,s,sp.startLine,sp.startCol||1), e=Math.max(a+1,toOffset(v,s,sp.endLine||sp.startLine,sp.endCol||1));
    ta.focus({preventScroll:true}); ta.setSelectionRange(a,e);
    const top=(sp.startLine-1)*LINE_PX; if(top<ta.scrollTop||top>ta.scrollTop+ta.clientHeight-2*LINE_PX) ta.scrollTop=Math.max(0,top-ta.clientHeight/3);
    this._sync();
  }
  async _copyLink(){
    const q=this._q, src=this.source, box=q("share"), input=q("share-url");
    const base=this.getAttribute("share-base")||(this.hasAttribute("url-params")?location.href.split("#")[0]:BASE);
    const url=new URL(base,location.href); url.hash=await encodeCode(src);
    input.value=url.href; box.classList.add("on");
    try{ await navigator.clipboard.writeText(url.href); q("share-msg").textContent="Link copied."; }
    catch(_){ q("share-msg").textContent="Copy this link:"; input.focus(); input.select(); }
  }
}
customElements.define("sysml-check",SysmlCheck);
window.SysmlCheck={examples:EXAMPLES,encodeCode,decodeHash,engine};
})();
