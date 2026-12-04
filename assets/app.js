/* ---------- almacenamiento ---------- */
var K="mi-operacion-v2";
var S={tasks:{},txt:{},cables:{},tab:{},paso:0,tema:{acc:"#5b9dff",fondo:"oscuro"}};
try{
  var raw=localStorage.getItem(K);
  if(raw){ var p=JSON.parse(raw);
    if(p&&typeof p==="object"){
      S.tasks=p.tasks||{}; S.txt=p.txt||{}; S.cables=p.cables||{}; S.tab=p.tab||{};
      S.paso=p.paso||0; if(p.tema) S.tema=p.tema;
    }}
}catch(e){}
var savedEl=null,savedT=null;
function flash(){
  if(!savedEl){
    savedEl=document.createElement("div");
    savedEl.className="saved"; savedEl.innerHTML='<b>&#10003;</b> Guardado';
    document.body.appendChild(savedEl);
  }
  savedEl.classList.add("on");
  clearTimeout(savedT); savedT=setTimeout(function(){ savedEl.classList.remove("on"); },1200);
}
function save(quiet){ try{ localStorage.setItem(K,JSON.stringify(S)); }catch(e){} if(!quiet) flash(); }
function esc(s){ return String(s==null?"":s).replace(/[&<>]/g,function(c){return {"&":"&amp;","<":"&lt;",">":"&gt;"}[c];}); }

/* ---------- tema ---------- */
var FONDOS=[
 {k:"oscuro",n:"Oscuro",d:"Azulado, el de siempre",c:"#0f1419"},
 {k:"medianoche",n:"Medianoche",d:"Más profundo, para la noche",c:"#080c14"},
 {k:"carbon",n:"Carbón",d:"Gris neutro, sin azul",c:"#121313"},
 {k:"claro",n:"Claro",d:"Para revisar de día",c:"#f4f6f8"}
];
var ACENTOS=[
 {k:"#5b9dff",n:"Azul"},{k:"#3fbf7f",n:"Verde"},{k:"#a78bfa",n:"Morado"},{k:"#e8a33d",n:"Ámbar"},
 {k:"#e2605a",n:"Rojo"},{k:"#22d3ee",n:"Cian"},{k:"#fb7185",n:"Rosa"},{k:"#8ad94e",n:"Lima"}
];
function hexA(h,a){ var n=parseInt(h.slice(1),16);
  return "rgba("+((n>>16)&255)+","+((n>>8)&255)+","+(n&255)+","+a+")"; }
function applyTheme(){
  var r=document.documentElement;
  r.setAttribute("data-fondo",S.tema.fondo||"oscuro");
  r.style.setProperty("--acc",S.tema.acc);
  r.style.setProperty("--acc-s",hexA(S.tema.acc,.14));
  r.style.setProperty("--acc-b",hexA(S.tema.acc,.45));
}
applyTheme();

/* ---------- barra superior ---------- */
var PAGES=[
 {h:"index.html",n:"Inicio"},
 {h:"actividad-1.html",n:"Productos"},
 {h:"actividad-2.html",n:"Publicidad"},
 {h:"actividad-3.html",n:"Comercial"},
 {h:"actividad-4.html",n:"Logística"},
 {h:"actividad-5.html",n:"Finanzas"},
 {h:"analisis.html",n:"Análisis"},
 {h:"mentalidad.html",n:"Mentalidad"},
 {h:"colores.html",n:"Colores"}
];
function navbar(active){
  var links=PAGES.map(function(p){
    return '<a href="'+p.h+'"'+(p.h===active?' class="on" aria-current="page"':'')+'>'+p.n+'</a>';
  }).join("");
  document.body.insertAdjacentHTML("afterbegin",
    '<div class="top"><div class="wrap">'+
    '<a class="brand" href="index.html"><span class="dot"></span>Mi operación</a>'+
    '<nav aria-label="Secciones">'+links+'</nav></div></div>');
}
function pagenav(prev,next){
  var h='<div class="pagenav">';
  h+= prev?'<a href="'+prev.h+'"><span>Anterior</span>'+prev.n+'</a>':'<span></span>';
  h+= next?'<a href="'+next.h+'" style="text-align:right"><span>Siguiente</span>'+next.n+'</a>':'<span></span>';
  return h+'</div>';
}

/* ---------- progreso ---------- */
function color(p){ return p>=80?"var(--ok)":(p>=50?"var(--warn)":"var(--bad)"); }
function actPct(a){
  var n=a.tasks.length,d=0;
  for(var i=0;i<n;i++){ if(S.tasks[a.id+"-"+i]) d++; }
  return {n:n,d:d,p:n?Math.round(d*100/n):0};
}
function globalPct(){
  var t=0,d=0; ACTS.forEach(function(a){ var r=actPct(a); t+=r.n; d+=r.d; });
  return t?Math.round(d*100/t):0;
}
function segsHTML(n,cls){
  var s='<div class="segs'+(cls?" "+cls:"")+'" aria-hidden="true">';
  for(var i=0;i<n;i++) s+="<i></i>";
  return s+"</div>";
}
function fillSegs(el,pct,delay){
  var segs=el.querySelectorAll("i"), n=segs.length, on=Math.round(pct/100*n), c=color(pct);
  segs.forEach(function(s,i){
    setTimeout(function(){ s.style.background = i<on ? c : "var(--line)"; }, delay? i*(delay):0);
  });
}

/* ---------- sistema: 6 elementos en pestañas + cables ---------- */
function filled(key,k){ var v=S.txt[key+"."+k]; return v&&v.trim().length>2; }
function sysHTML(key,titulo){
  var cur=S.tab[key]||ELEM[0].k;
  var tabs=ELEM.map(function(e){
    return '<button type="button" role="tab" data-tab="'+key+'|'+e.k+'" aria-selected="'+(e.k===cur)+'">'+
      '<span class="d'+(filled(key,e.k)?" f":"")+'" data-dot="'+key+'|'+e.k+'"></span>'+esc(e.n)+'</button>';
  }).join("");
  var panes=ELEM.map(function(e){
    var k=key+"."+e.k;
    return '<div class="pane'+(e.k===cur?" on":"")+'" data-pane="'+key+'|'+e.k+'" role="tabpanel">'+
      '<p class="q">'+esc(e.q)+'</p>'+
      '<div class="v" contenteditable="true" data-k="'+k+'" data-ph="Escribe lo que pasa hoy, sin adornos.">'+esc(S.txt[k]||"")+'</div></div>';
  }).join("");
  var mini=ELEM.map(function(e){ return '<i class="'+(filled(key,e.k)?"f":"")+'" data-mini="'+key+'|'+e.k+'"></i>'; }).join("");
  return '<div class="sys" data-sys="'+key+'">'+
    '<div class="syshead"><b>'+esc(titulo)+'</b><span class="mini">'+mini+'</span>'+
      '<span class="meta" data-cnt="'+key+'"></span></div>'+
    '<div class="tabs" role="tablist">'+tabs+'</div>'+
    '<div class="panes">'+panes+'</div>'+
    '<div class="cablebox"><p class="ct">Cables de contexto</p>'+
      '<div class="cables" data-cables="'+key+'"></div>'+
      '<button type="button" class="addc" data-add="'+key+'">Agregar cable</button></div>'+
  '</div>';
}
function cableRow(key,i,c){
  return '<div class="cable">'+
    '<div class="ck" contenteditable="true" data-ck="'+key+'|'+i+'">'+esc(c.k||"")+'</div>'+
    '<div class="cv" contenteditable="true" data-cv="'+key+'|'+i+'">'+esc(c.v||"")+'</div>'+
    '<button type="button" class="rm" data-rm="'+key+'|'+i+'" aria-label="Quitar cable">&times;</button></div>';
}
function renderCables(key){
  var box=document.querySelector('[data-cables="'+key+'"]'); if(!box) return;
  var list=S.cables[key]||[];
  box.innerHTML=list.map(function(c,i){ return cableRow(key,i,c); }).join("");
  var cnt=document.querySelector('[data-cnt="'+key+'"]');
  if(cnt){
    var f=ELEM.filter(function(e){ return filled(key,e.k); }).length;
    cnt.textContent=f+" de 6 respondidos"+(list.length?" · "+list.length+(list.length===1?" cable":" cables"):"");
  }
}
function refreshDots(key){
  ELEM.forEach(function(e){
    var on=filled(key,e.k);
    var d=document.querySelector('[data-dot="'+key+'|'+e.k+'"]'); if(d) d.classList.toggle("f",on);
    var m=document.querySelector('[data-mini="'+key+'|'+e.k+'"]'); if(m) m.classList.toggle("f",on);
  });
  renderCables(key);
}
function wireSystems(){
  document.querySelectorAll("[data-cables]").forEach(function(b){ renderCables(b.dataset.cables); });

  document.addEventListener("click",function(e){
    var tab=e.target.closest("[data-tab]");
    if(tab){
      var a=tab.dataset.tab.split("|"), key=a[0], k=a[1];
      S.tab[key]=k; save(true);
      document.querySelectorAll('[data-tab^="'+key+'|"]').forEach(function(b){
        b.setAttribute("aria-selected", b.dataset.tab===tab.dataset.tab ? "true":"false"); });
      document.querySelectorAll('[data-pane^="'+key+'|"]').forEach(function(p){
        p.classList.toggle("on", p.dataset.pane===key+"|"+k); });
      return;
    }
    var add=e.target.closest("[data-add]");
    if(add){
      var ka=add.dataset.add;
      if(!S.cables[ka]) S.cables[ka]=[];
      S.cables[ka].push({k:"",v:""}); save();
      renderCables(ka);
      var rows=document.querySelectorAll('[data-cables="'+ka+'"] .ck');
      if(rows.length) rows[rows.length-1].focus();
      return;
    }
    var rm=e.target.closest("[data-rm]");
    if(rm){
      var b=rm.dataset.rm.split("|");
      if(S.cables[b[0]]){ S.cables[b[0]].splice(+b[1],1); save(); renderCables(b[0]); }
    }
  });

  var t=null;
  document.addEventListener("input",function(e){
    var el=e.target, key=null;
    if(el.dataset && el.dataset.k!==undefined && el.classList.contains("v")){
      S.txt[el.dataset.k]=el.innerText;
      key=el.dataset.k.split(".").slice(0,-1).join(".");
    } else if(el.dataset && el.dataset.ck!==undefined){
      var a=el.dataset.ck.split("|"); S.cables[a[0]][+a[1]].k=el.innerText;
    } else if(el.dataset && el.dataset.cv!==undefined){
      var c=el.dataset.cv.split("|"); S.cables[c[0]][+c[1]].v=el.innerText;
    } else return;
    clearTimeout(t);
    t=setTimeout(function(){ save(); if(key) refreshDots(key); },600);
  });
}
