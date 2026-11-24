/* Hotel name typeahead wireframe engine. Plain JS, no dependencies. */
(function(){
const RAW = `Hilton Chicago|Hilton|Hilton
Hilton Rosemont Chicago O'Hare|Hilton|Hilton
Hilton Chicago O'Hare Airport|Hilton|Hilton
Hilton Chicago/Northbrook|Hilton|Hilton
Hilton Chicago/Oak Lawn|Hilton|Hilton
Hilton Orrington / Evanston|Hilton|Hilton
Hilton Grand Vacations Chicago|Hilton|Hilton
Conrad Chicago|Hilton|Conrad
Waldorf Astoria Chicago|Hilton|Waldorf Astoria
Canopy by Hilton Chicago Central Loop|Hilton|Canopy
The Rose Chicago, Tapestry Collection by Hilton|Hilton|Tapestry
Claridge House Chicago, Tapestry Collection by Hilton|Hilton|Tapestry
LondonHouse Chicago, Curio Collection by Hilton|Hilton|Curio
Graduate by Hilton Evanston|Hilton|Graduate
Hilton Garden Inn Chicago Magnificent Mile|Hilton|Hilton Garden Inn
Hilton Garden Inn Chicago O'Hare Airport|Hilton|Hilton Garden Inn
Hilton Garden Inn Chicago Central Loop|Hilton|Hilton Garden Inn
Hampton Inn Chicago Downtown|Hilton|Hampton
Hampton Inn & Suites Chicago River North|Hilton|Hampton
Hampton Inn Chicago McCormick Place|Hilton|Hampton
DoubleTree by Hilton Chicago Magnificent Mile|Hilton|DoubleTree
DoubleTree by Hilton Chicago - Alsip|Hilton|DoubleTree
DoubleTree by Hilton Chicago - Schaumburg|Hilton|DoubleTree
Embassy Suites by Hilton Chicago Downtown|Hilton|Embassy Suites
Embassy Suites by Hilton Chicago Lombard|Hilton|Embassy Suites
Homewood Suites by Hilton Chicago Downtown|Hilton|Homewood Suites
Home2 Suites by Hilton Chicago River North|Hilton|Home2 Suites
Tru by Hilton Chicago Downtown|Hilton|Tru
Hyatt Regency Chicago|Hyatt|Hyatt Regency
Hyatt Place Chicago River North|Hyatt|Hyatt Place
Park Hyatt Chicago|Hyatt|Park Hyatt
Chicago Marriott Downtown Magnificent Mile|Marriott|Marriott
Marriott Marquis Chicago|Marriott|Marriott
Sheraton Grand Chicago Riverwalk|Marriott|Sheraton
The Langham, Chicago|Independent|Independent
Hotel Zachary|Independent|Independent`;
const H = RAW.split('\n').map((l,i)=>{const [n,fam,sub]=l.split('|');return{id:i,n,fam,sub}});
const RECENTS = [{k:'term',v:'Hilton'},{k:'hotel',v:'Hyatt Regency Chicago'},{k:'term',v:'Marriott'}];
const SVG = {
  bed:'M7 13c1.66 0 3-1.34 3-3S8.66 7 7 7s-3 1.34-3 3 1.34 3 3 3zm12-6h-8v7H3V5H1v15h2v-3h18v3h2v-9c0-2.21-1.79-4-4-4z',
  search:'M15.5 14h-.79l-.28-.27A6.471 6.471 0 0016 9.5 6.5 6.5 0 109.5 16c1.61 0 3.09-.59 4.23-1.57l.27.28v.79l5 4.99L20.49 19l-4.99-5zm-6 0C7.01 14 5 11.99 5 9.5S7.01 5 9.5 5 14 7.01 14 9.5 11.99 14 9.5 14z',
  chev:'M16.59 8.59L12 13.17 7.41 8.59 6 10l6 6 6-6z',
  close:'M19 6.41L17.59 5 12 10.59 6.41 5 5 6.41 10.59 12 5 17.59 6.41 19 12 13.41 17.59 19 19 17.59 13.41 12z',
  check:'M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41z',
  hist:'M13 3a9 9 0 00-9 9H1l3.89 3.89.07.14L9 12H6c0-3.87 3.13-7 7-7s7 3.13 7 7-3.13 7-7 7c-1.93 0-3.68-.79-4.94-2.06l-1.42 1.42A8.954 8.954 0 0013 21a9 9 0 000-18zm-1 5v5l4.28 2.54.72-1.21-3.5-2.08V8H12z',
  star:'M12 17.27L18.18 21l-1.64-7.03L22 9.24l-7.19-.61L12 2 9.19 8.63 2 9.24l5.46 4.73L5.82 21z',
  cup:'M20 3H4v10c0 2.21 1.79 4 4 4h6c2.21 0 4-1.79 4-4v-3h2c1.11 0 2-.9 2-2V5c0-1.11-.89-2-2-2zm0 5h-2V5h2v3zM4 19h16v2H4z'
};
const ic = (k,cls='')=>`<svg class="${cls}" viewBox="0 0 24 24" aria-hidden="true"><path d="${SVG[k]}"/></svg>`;
const esc = s=>s.replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const hi = (name,t)=>{ if(!t) return esc(name); const i=name.toLowerCase().indexOf(t.toLowerCase()); if(i<0) return esc(name);
  return esc(name.slice(0,i))+'<strong>'+esc(name.slice(i,i+t.length))+'</strong>'+esc(name.slice(i+t.length)); };
const plural=(n,w='hotel')=>`${n} ${w}${n===1?'':'s'}`;

window.Typeahead = function(cfg){
  cfg = Object.assign({searchFirst:true,counts:true,live:false,brands:false,multi:false,recents:false,max:8,initial:''},cfg);
  const $ = id=>document.getElementById(id);
  const root=$('ta'), pill=$('ta-pill'), pop=$('ta-pop'), list=$('ta-list'), input=$('ta-input'),
        applyBtn=$('ta-apply'), clearBtn=$('ta-clear'), tokensEl=$('ta-tokens'), clrX=$('ta-x'),
        pillLabel=$('ta-pill-label'), strip=$('ta-strip'), mini=$('ta-mini');
  const S = {term:cfg.initial, tokens:[], brandSel:new Set(), active:0, applied:null, rows:[]};

  // pins
  mini.innerHTML = H.map(h=>`<span class="pin on" data-p="${h.id}" style="left:${4+((h.id*37)%97)/97*92}%;top:${8+((h.id*53)%89)/89*84}%"></span>`).join('');

  const q = ()=>S.term.trim().toLowerCase();
  const nameHit = (h,t)=>h.n.toLowerCase().includes(t);
  const famHit = (h,t)=>cfg.brands && t.length>=3 && h.fam.toLowerCase().startsWith(t);
  const termSet = t=>{ if(!t) return []; return H.filter(h=>nameHit(h,t)||famHit(h,t)); };
  function pool(t){ // everything this term could mean, before brand narrowing
    return termSet(t);
  }
  function narrowed(t){
    let p=pool(t); if(cfg.brands && S.brandSel.size) p=p.filter(h=>S.brandSel.has(h.sub)); return p;
  }
  function resultSet(){ // what Apply would filter to right now
    const ids=new Set();
    S.tokens.forEach(k=>{ if(k.k==='hotel') ids.add(k.id); else termSet(k.v.toLowerCase()).forEach(h=>ids.add(h.id)); });
    if(q()) narrowed(q()).forEach(h=>ids.add(h.id));
    return ids;
  }
  const rank=(a,t)=>{const n=a.n.toLowerCase(); return n.startsWith(t)?0:n.includes(t)?1:2;};

  function build(){
    const t=q(); const rows=[]; const picked=new Set(S.tokens.filter(k=>k.k==='hotel').map(k=>k.id));
    if(!t){
      if(cfg.recents){ RECENTS.forEach(r=>rows.push({type:'recent',r})); }
      S.rows=rows; return;
    }
    const base = (cfg.brands? narrowed(t) : H.filter(h=>nameHit(h,t)));
    const sugg = base.filter(h=>!picked.has(h.id)).sort((a,b)=>rank(a,t)-rank(b,t)||a.id-b.id);
    const total = base.length;
    const hotels = sugg.slice(0,cfg.max).map(h=>({type:'hotel',h}));
    const search = {type:'search',total,shown:hotels.length};
    S.rows = cfg.searchFirst ? [search,...hotels] : [...hotels,search];
    S.total=total;
  }

  function render(){
    build();
    if(S.snap){ S.active = cfg.searchFirst?0:Math.max(0,S.rows.length-1); S.snap=false; }
    const t=q(), rows=S.rows; let html='';
    if(S.active>=rows.length) S.active=0;
    if(!t){
      if(cfg.recents){
        html+=`<li class="sec" role="presentation"><span>Recent</span></li>`;
      } else {
        html+=`<li class="empty" role="presentation"><b>Search by hotel name or brand</b>Type at least 2 characters, for example “Hilton” or “Hyatt Regency”.</li>`;
      }
    }
    let didLabel=false, didBrand=false;
    rows.forEach((r,i)=>{
      const act=i===S.active?' active':'';
      if(r.type==='recent'){
        html+=`<li id="ta-o${i}" role="option" data-i="${i}" class="row${act}" aria-selected="${i===S.active}">${ic(r.r.k==='term'?'hist':'bed')}<span class="t">${esc(r.r.v)}<small>${r.r.k==='term'?'Search term':'Hotel'}</small></span></li>`;
      }
      if(r.type==='search'){
        const n=r.total; const tt=esc(S.term.trim());
        const cnt = cfg.counts ? `<span class="cnt">${n?plural(n):'No matches'}</span>` : '';
        html+=`<li id="ta-o${i}" role="option" data-i="${i}" class="row search${act}" aria-selected="${i===S.active}">${ic('search')}<span class="t">Search for “<span class="sel">${tt}</span>”</span>${cnt}</li>`;
        if(cfg.brands && !didBrand){ didBrand=true; html+=brandRow(t); }
        if(cfg.searchFirst && r.shown && !didLabel){ didLabel=true; html+=`<li class="sec" role="presentation"><span>Matching hotels</span></li>`; }
      }
      if(r.type==='hotel'){
        if(!cfg.searchFirst && !didLabel){ didLabel=true; html+=`<li class="sec" role="presentation"><span>Matching hotels</span></li>`; }
        const cap = cfg.brands ? `<small>${esc(r.h.sub)}</small>` : '';
        html+=`<li id="ta-o${i}" role="option" data-i="${i}" class="row${act}" aria-selected="${i===S.active}">${ic('bed')}<span class="t">${hi(r.h.n,t)}${cap}</span></li>`;
      }
    });
    if(t){
      const search=rows.find(r=>r.type==='search');
      if(search && search.total===0){
        html+=`<li class="empty" role="presentation"><b>No hotels match “${esc(S.term.trim())}”</b>Check the spelling, or try a brand name like “Hyatt”.</li>`;
      } else if(search && search.total>search.shown){
        html+=`<li class="more" role="presentation">Showing ${search.shown} of ${search.total} matching hotels. ${cfg.searchFirst?'Choose “Search for” to see all of them.':''}</li>`;
      }
    }
    list.innerHTML=html;
    input.setAttribute('aria-activedescendant', rows.length?`ta-o${S.active}`:'');
    // tokens
    if(tokensEl){ tokensEl.innerHTML=S.tokens.map((k,i)=>`<span class="token ${k.k==='term'?'term':''}"><span>${k.k==='term'?'“'+esc(k.v)+'”':esc(k.v)}</span><button type="button" data-rm="${i}" aria-label="Remove ${esc(k.v)}">${ic('close')}</button></span>`).join(''); }
    clrX.style.display = (S.term||S.tokens.length)?'grid':'none';
    // buttons
    const set=resultSet(), n=set.size;
    const can = n>0;
    applyBtn.disabled = !can;
    applyBtn.textContent = cfg.live ? (can?`Show ${plural(n)}`:'Apply') : (cfg.multi&&S.tokens.length+(q()?1:0)>0?`Apply (${S.tokens.length+(q()?1:0)})`:'Apply');
    clearBtn.disabled = !(S.term||S.tokens.length||S.applied);
    if(cfg.live) paintStrip(can||S.term?set:null, true);
  }

  function brandRow(t){
    const fam=pool(t); const subs={}; fam.forEach(h=>subs[h.sub]=(subs[h.sub]||0)+1);
    const entries=Object.entries(subs).sort((a,b)=>b[1]-a[1]);
    if(entries.length<2) return '';
    return `<li class="sec" role="presentation"><span>Narrow by brand</span>${S.brandSel.size?'<button type="button" class="link" data-bclear>Reset</button>':''}</li><li role="presentation" class="brandchips">`+
      entries.map(([s,c])=>`<button type="button" class="bchip" data-b="${esc(s)}" aria-pressed="${S.brandSel.has(s)}">${esc(s)} <small>${c}</small></button>`).join('')+`</li>`;
  }

  function labelFor(){
    const parts=S.tokens.map(k=>k.k==='term'?k.v:k.v); if(q()) parts.push(S.term.trim()); return parts;
  }
  function paintStrip(set,preview){
    const all=!set; const ids=set||new Set(H.map(h=>h.id));
    mini.querySelectorAll('.pin').forEach(p=>p.classList.toggle('on',ids.has(+p.dataset.p)));
    const n=ids.size;
    const head = all ? `Showing all ${H.length} hotels` : `${preview?'Previewing':'Showing'} ${plural(n)} of ${H.length}`;
    let body;
    if(all) body='No hotel name filter applied. Every property in the search area is in the list and on the map.';
    else if(!n) body='Nothing matches yet.';
    else body=`${preview?'The list and map update as you type. ':''}All ${plural(n)} appear in the main results list and on the map, not only the ones in the suggestion list.`;
    strip.querySelector('b').textContent=head; strip.querySelector('p').textContent=body;
  }

  function open(){ pop.classList.add('open'); pill.setAttribute('aria-expanded','true'); document.querySelector('.filterbar').classList.add('allow'); render(); input.focus(); const l=input.value.length; input.setSelectionRange(l,l); }
  function close(ret){ pop.classList.remove('open'); pill.setAttribute('aria-expanded','false'); document.querySelector('.filterbar').classList.remove('allow');
    if(cfg.live) paintStrip(S.applied?S.applied.set:null,false); if(ret) pill.focus(); }

  function commit(set,label){
    S.applied={set,label}; 
    pill.classList.add('applied'); pillLabel.textContent=`Hotel name: ${label}`;
    paintStrip(set,false); close(true);
  }
  function applyNow(){
    const set=resultSet(); if(!set.size) return;
    const labels=labelFor(); const label = labels.length>2?`${labels.slice(0,2).join(', ')} +${labels.length-2}`:labels.join(', ');
    commit(set,label);
  }
  function clearAll(){
    S.term=''; S.tokens=[]; S.brandSel.clear(); S.applied=null; input.value='';
    pill.classList.remove('applied'); pillLabel.textContent='Hotel name'; paintStrip(null,false); render(); input.focus();
  }
  function activate(i){
    const r=S.rows[i]; if(!r) return;
    if(r.type==='search'){
      if(cfg.multi){ if(!r.total) return; S.tokens.push({k:'term',v:S.term.trim()}); S.term=''; input.value=''; S.active=0; render(); }
      else if(r.total){ applyNow(); }
    } else if(r.type==='hotel'){
      if(cfg.multi){ S.tokens.push({k:'hotel',v:r.h.n,id:r.h.id}); S.term=''; input.value=''; S.active=0; render(); }
      else { S.term=''; S.tokens=[{k:'hotel',v:r.h.n,id:r.h.id}]; S.brandSel.clear(); input.value=''; applyNow(); }
    } else if(r.type==='recent'){
      if(r.r.k==='term'){ S.term=r.r.v; input.value=S.term; S.active=0; render(); input.focus(); }
      else { const h=H.find(x=>x.n===r.r.v); if(cfg.multi){ S.tokens.push({k:'hotel',v:h.n,id:h.id}); render(); } else { S.tokens=[{k:'hotel',v:h.n,id:h.id}]; applyNow(); } }
    }
  }

  // events
  pill.addEventListener('click',()=>pop.classList.contains('open')?close():open());
  input.addEventListener('input',()=>{ S.term=input.value; S.snap=true; render(); });
  input.addEventListener('keydown',e=>{
    const n=S.rows.length;
    if(e.key==='ArrowDown'){e.preventDefault(); if(n){S.active=(S.active+1)%n; render(); scrollA();}}
    else if(e.key==='ArrowUp'){e.preventDefault(); if(n){S.active=(S.active-1+n)%n; render(); scrollA();}}
    else if(e.key==='Enter'){e.preventDefault(); if(n) activate(S.active); else if(cfg.multi) applyNow();}
    else if(e.key==='Escape'){e.preventDefault(); close(true);}
    else if(e.key==='Backspace' && !input.value && S.tokens.length){ S.tokens.pop(); render(); }
  });
  function scrollA(){ const el=$('ta-o'+S.active); if(el) el.scrollIntoView({block:'nearest'}); }
  list.addEventListener('mousedown',e=>{ if(!e.target.closest('input')) e.preventDefault(); });
  list.addEventListener('click',e=>{
    const b=e.target.closest('[data-b]'); if(b){ const s=b.dataset.b; S.brandSel.has(s)?S.brandSel.delete(s):S.brandSel.add(s); render(); return; }
    if(e.target.closest('[data-bclear]')){ S.brandSel.clear(); render(); return; }
    const li=e.target.closest('[data-i]'); if(li){ S.active=+li.dataset.i; activate(S.active); }
  });
  list.addEventListener('mousemove',e=>{ const li=e.target.closest('[data-i]'); if(li && +li.dataset.i!==S.active){ S.active=+li.dataset.i; list.querySelectorAll('.row').forEach(r=>r.classList.toggle('active',r===li)); } });
  tokensEl && tokensEl.addEventListener('click',e=>{ const b=e.target.closest('[data-rm]'); if(b){ S.tokens.splice(+b.dataset.rm,1); render(); input.focus(); } });
  clrX.addEventListener('click',()=>{ S.term=''; S.tokens=[]; input.value=''; S.brandSel.clear(); render(); input.focus(); });
  clearBtn.addEventListener('click',clearAll);
  applyBtn.addEventListener('click',applyNow);
  document.addEventListener('mousedown',e=>{ if(pop.classList.contains('open') && !root.contains(e.target)) close(); });

  // public api
  return {
    open, setTerm(v){ S.term=v; input.value=v; S.snap=true; S.brandSel.clear(); if(!pop.classList.contains('open')) open(); else render(); input.focus(); },
    setSearchFirst(v){ cfg.searchFirst=v; cfg.counts=v; S.snap=true; render(); },
    reset: clearAll
  };
};
})();
