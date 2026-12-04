/* ---------- almacenamiento ---------- */
var K="mi-operacion-v2";
var S={tasks:{},txt:{},cables:{},paso:0,tema:{acc:"#4ea3ff",fondo:"oscuro"}};
try{
  var raw=localStorage.getItem(K);
  if(raw){ var p=JSON.parse(raw);
    if(p&&typeof p==="object"){
      S.tasks=p.tasks||{}; S.txt=p.txt||{}; S.cables=p.cables||{};
      S.paso=p.paso||0; if(p.tema) S.tema=p.tema;
    }}
}catch(e){}
function save(){ try{ localStorage.setItem(K,JSON.stringify(S)); }catch(e){} }
function esc(s){ return String(s==null?"":s).replace(/[&<>]/g,function(c){return {"&":"&amp;","<":"&lt;",">":"&gt;"}[c];}); }

/* ---------- tema ---------- */
var FONDOS=[
 {k:"oscuro",n:"Oscuro",d:"El de siempre, azulado"},
 {k:"medianoche",n:"Medianoche",d:"Más profundo y contrastado"},
 {k:"carbon",n:"Carbón",d:"Gris neutro, sin azul"},
 {k:"claro",n:"Claro",d:"Fondo blanco para el día"}
];
var ACENTOS=[
 {k:"#4ea3ff",n:"Azul"},{k:"#36d399",n:"Verde"},{k:"#a78bfa",n:"Morado"},
 {k:"#ffb020",n:"Ámbar"},{k:"#f87272",n:"Rojo"},{k:"#22d3ee",n:"Cian"},
 {k:"#fb7185",n:"Rosa"},{k:"#8ad94e",n:"Lima"}
];
function hexA(h,a){
  var n=parseInt(h.slice(1),16);
  return "rgba("+((n>>16)&255)+","+((n>>8)&255)+","+(n&255)+","+a+")";
}
function applyTheme(){
  var r=document.documentElement;
  r.setAttribute("data-fondo",S.tema.fondo||"oscuro");
  r.style.setProperty("--acc",S.tema.acc);
  r.style.setProperty("--acc-s",hexA(S.tema.acc,.14));
}
applyTheme();

/* ---------- barra superior ---------- */
var PAGES=[
 {h:"index.html",n:"Inicio"},
 {h:"actividad-1.html",n:"1 · Productos"},
 {h:"actividad-2.html",n:"2 · Publicidad"},
 {h:"actividad-3.html",n:"3 · Comercial"},
 {h:"actividad-4.html",n:"4 · Logística"},
 {h:"actividad-5.html",n:"5 · Finanzas"},
 {h:"analisis.html",n:"Análisis"},
 {h:"mentalidad.html",n:"Mentalidad"},
 {h:"colores.html",n:"Colores"}
];
function navbar(active){
  var links=PAGES.map(function(p){
    return '<a href="'+p.h+'"'+(p.h===active?' class="on"':'')+'>'+p.n+'</a>';
  }).join("");
  document.body.insertAdjacentHTML("afterbegin",
    '<div class="top"><div class="wrap"><a class="brand" href="index.html">MI OPERACIÓN</a><nav>'+links+'</nav></div></div>');
}

/* ---------- progreso ---------- */
function color(p){ return p>=80?"#36d399":(p>=50?"#ffb020":"#f87272"); }
function actPct(a){
  var n=a.tasks.length,d=0;
  for(var i=0;i<n;i++){ if(S.tasks[a.id+"-"+i]) d++; }
  return {n:n,d:d,p:n?Math.round(d*100/n):0};
}
function globalPct(){
  var t=0,d=0;
  ACTS.forEach(function(a){ var r=actPct(a); t+=r.n; d+=r.d; });
  return t?Math.round(d*100/t):0;
}

/* ---------- sistema (6 elementos + cables) ---------- */
function sysHTML(key,titulo,abierto){
  var blks=ELEM.map(function(el,i){
    var k=key+"."+el.k, v=S.txt[k]||"";
    return '<div class="blk b'+(i+1)+'">'+
      '<div class="q"><b>'+el.n+'</b>'+esc(el.q)+'</div>'+
      '<div class="v" contenteditable="true" data-k="'+k+'" data-ph="Escribe aquí">'+esc(v)+'</div></div>';
  }).join("");
  var n=cablesCount(key);
  return '<details class="sys"'+(abierto?" open":"")+' data-sys="'+key+'">'+
    '<summary>'+esc(titulo)+'<span class="cnt" data-cnt="'+key+'">'+(n?n+" cables":"sin cables")+'</span></summary>'+
    '<div class="sysbody">'+blks+
      '<div class="cables" data-cables="'+key+'"></div>'+
      '<button class="addc" data-add="'+key+'">+ Agregar cable de contexto</button>'+
    '</div></details>';
}
function cablesCount(key){ var c=S.cables[key]; return c?c.length:0; }
function cableRow(key,i,c){
  return '<div class="cable" data-c="'+key+'" data-i="'+i+'">'+
    '<div class="ck" contenteditable="true" data-ck="'+key+'|'+i+'">'+esc(c.k||"")+'</div>'+
    '<div class="cv" contenteditable="true" data-cv="'+key+'|'+i+'">'+esc(c.v||"")+'</div>'+
    '<button class="rm" data-rm="'+key+'|'+i+'" title="Quitar">×</button></div>';
}
function renderCables(key){
  var box=document.querySelector('[data-cables="'+key+'"]');
  if(!box) return;
  var list=S.cables[key]||[];
  box.innerHTML=list.map(function(c,i){ return cableRow(key,i,c); }).join("");
  var cnt=document.querySelector('[data-cnt="'+key+'"]');
  if(cnt) cnt.textContent=list.length?list.length+" cables":"sin cables";
}
function wireSystems(){
  document.querySelectorAll("[data-cables]").forEach(function(b){ renderCables(b.dataset.cables); });

  document.addEventListener("click",function(e){
    var add=e.target.closest("[data-add]");
    if(add){
      var key=add.dataset.add;
      if(!S.cables[key]) S.cables[key]=[];
      S.cables[key].push({k:"",v:""});
      save(); renderCables(key);
      var rows=document.querySelectorAll('[data-cables="'+key+'"] .ck');
      if(rows.length) rows[rows.length-1].focus();
      return;
    }
    var rm=e.target.closest("[data-rm]");
    if(rm){
      var parts=rm.dataset.rm.split("|"), key2=parts[0], i=+parts[1];
      if(S.cables[key2]){ S.cables[key2].splice(i,1); save(); renderCables(key2); }
    }
  });

  document.addEventListener("input",function(e){
    var t=e.target;
    if(t.dataset && t.dataset.k!==undefined && t.classList.contains("v")){
      S.txt[t.dataset.k]=t.innerText; save(); return;
    }
    if(t.dataset && t.dataset.ck!==undefined){
      var a=t.dataset.ck.split("|"); S.cables[a[0]][+a[1]].k=t.innerText; save();
      var c=document.querySelector('[data-cnt="'+a[0]+'"]');
      if(c){ var l=S.cables[a[0]].length; c.textContent=l+" cables"; }
      return;
    }
    if(t.dataset && t.dataset.cv!==undefined){
      var b=t.dataset.cv.split("|"); S.cables[b[0]][+b[1]].v=t.innerText; save();
    }
  });
}
