/* ---------- almacenamiento ---------- */
var K="mi-operacion-v2";
var S={tasks:{},txt:{},cables:{},tab:{},paso:0,tema:{acc:"#5b9dff",fondo:"oscuro",font:"archivo",size:"m",radio:"suave",densidad:"comoda"}};
try{
  var raw=localStorage.getItem(K);
  if(raw){ var p=JSON.parse(raw);
    if(p&&typeof p==="object"){
      S.tasks=p.tasks||{}; S.txt=p.txt||{}; S.cables=p.cables||{}; S.tab=p.tab||{};
      S.paso=p.paso||0; if(p.tema) for(var kk in p.tema) S.tema[kk]=p.tema[kk];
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


/* ---------- apariencia ---------- */
var FONDOS=[
 {k:"oscuro",n:"Oscuro",d:"Azulado, el de siempre",c:"#0f1419"},
 {k:"medianoche",n:"Medianoche",d:"Más profundo, para la noche",c:"#070b12"},
 {k:"carbon",n:"Carbón",d:"Gris neutro, sin azul",c:"#121313"},
 {k:"pizarra",n:"Pizarra",d:"Gris con algo de verde",c:"#141719"},
 {k:"claro",n:"Claro",d:"Para revisar de día",c:"#f3f5f8"},
 {k:"papel",n:"Papel",d:"Claro cálido, menos brillo",c:"#efece6"}
];
var ACENTOS=[
 {k:"#5b9dff",n:"Azul"},{k:"#3fbf7f",n:"Verde"},{k:"#a78bfa",n:"Morado"},{k:"#e8a33d",n:"Ámbar"},
 {k:"#e2605a",n:"Rojo"},{k:"#22d3ee",n:"Cian"},{k:"#fb7185",n:"Rosa"},{k:"#8ad94e",n:"Lima"},
 {k:"#f0883e",n:"Naranja"},{k:"#c0cad6",n:"Acero"}
];
var FUENTES=[
 {k:"archivo",n:"Archivo",d:"Compacta y técnica",g:"Archivo:wght@400;500;600;700;800"},
 {k:"inter",n:"Inter",d:"Neutra, muy legible",g:"Inter:wght@400;500;600;700;800"},
 {k:"sora",n:"Sora",d:"Geométrica, moderna",g:"Sora:wght@400;500;600;700;800"},
 {k:"mono",n:"Plex Sans",d:"Seria, de panel",g:"IBM+Plex+Sans:wght@400;500;600;700"},
 {k:"serif",n:"Source Serif",d:"Con remates, para leer",g:"Source+Serif+4:opsz,wght@8..60,400;8..60,600;8..60,700"},
 {k:"sistema",n:"Del sistema",d:"La del dispositivo",g:""}
];
var TAMANOS=[{k:"s",n:"Pequeño"},{k:"m",n:"Normal"},{k:"l",n:"Grande"}];
var RADIOS=[{k:"recto",n:"Recto"},{k:"suave",n:"Suave"},{k:"redondo",n:"Redondo"}];
var DENSIDADES=[{k:"compacta",n:"Compacta",d:"Cabe más en pantalla"},
                {k:"comoda",n:"Cómoda",d:"El equilibrio"},
                {k:"amplia",n:"Amplia",d:"Más aire entre bloques"}];
function hexA(h,a){ var n=parseInt(h.slice(1),16);
  return "rgba("+((n>>16)&255)+","+((n>>8)&255)+","+(n&255)+","+a+")"; }
function loadFont(k){
  var f=FUENTES.filter(function(x){return x.k===k;})[0];
  if(!f||!f.g) return;
  var id="gf-"+k;
  if(document.getElementById(id)) return;
  var l=document.createElement("link");
  l.id=id; l.rel="stylesheet";
  l.href="https://fonts.googleapis.com/css2?family="+f.g+"&display=swap";
  document.head.appendChild(l);
}
function applyTheme(){
  var r=document.documentElement, t=S.tema;
  r.setAttribute("data-fondo",t.fondo||"oscuro");
  r.setAttribute("data-font",t.font||"archivo");
  r.setAttribute("data-size",t.size||"m");
  r.setAttribute("data-radio",t.radio||"suave");
  r.setAttribute("data-densidad",t.densidad||"comoda");
  r.style.setProperty("--acc",t.acc);
  r.style.setProperty("--acc-s",hexA(t.acc,.14));
  r.style.setProperty("--acc-b",hexA(t.acc,.45));
  loadFont(t.font||"archivo");
}
applyTheme();

/* ---------- armazón lateral ---------- */
var PAGES=[
 {h:"index.html",n:"Panel",ic:"\u25E7",g:"Operación"},
 {h:"actividad-1.html",n:"Productos",ic:"1",g:"Actividades",a:0},
 {h:"actividad-2.html",n:"Publicidad",ic:"2",g:"Actividades",a:1},
 {h:"actividad-3.html",n:"Comercial",ic:"3",g:"Actividades",a:2},
 {h:"actividad-4.html",n:"Logística",ic:"4",g:"Actividades",a:3},
 {h:"actividad-5.html",n:"Finanzas",ic:"5",g:"Actividades",a:4},
 {h:"analisis.html",n:"Cómo analizar",ic:"\u25C7",g:"Guías"},
 {h:"mentalidad.html",n:"Mentalidad y ruta",ic:"\u25C6",g:"Guías"},
 {h:"apariencia.html",n:"Apariencia",ic:"\u25C9",g:"Ajustes"}
];
function navbar(active){
  var html="", grp=null;
  PAGES.forEach(function(p){
    if(p.g!==grp){ if(grp) html+="</div>"; html+='<div class="rgrp"><p class="lb">'+p.g+"</p>"; grp=p.g; }
    var pct = p.a!==undefined ? '<span class="pct" data-rp="'+ACTS[p.a].id+'"></span>' : "";
    html+='<a class="ritem'+(p.h===active?" on":"")+'" href="'+p.h+'">'+
      '<span class="ic">'+p.ic+'</span><span class="nm">'+p.n+'</span>'+pct+'</a>';
  });
  html+="</div>";
  var g=globalPct();
  document.getElementById("rail").innerHTML=
    '<a class="rbrand" href="index.html"><span class="dot"></span>Mi operación</a>'+html+
    '<div class="rfoot"><p class="k">Salud de la operación</p><p class="n" id="rg">'+g+'%</p>'+
    segsHTML(12,"sm")+'</div>';
  var cur=PAGES.filter(function(p){return p.h===active;})[0];
  document.body.insertAdjacentHTML("afterbegin",
    '<div class="mtop"><button class="burger" id="burger" aria-label="Abrir menú"><span></span></button>'+
    '<span class="t">'+(cur?cur.n:"Mi operación")+'</span><span class="g" id="mg">'+g+'%</span></div>'+
    '<div class="scrim" id="scrim"></div>');
  document.getElementById("burger").addEventListener("click",function(){ document.body.classList.toggle("menu"); });
  document.getElementById("scrim").addEventListener("click",function(){ document.body.classList.remove("menu"); });
  refreshRail();
}
function refreshRail(){
  ACTS.forEach(function(a){
    var e=document.querySelector('[data-rp="'+a.id+'"]');
    if(e){ var r=actPct(a); e.textContent=r.p+"%"; e.style.color=r.p>0?color(r.p):"var(--tx3)"; }
  });
  var g=globalPct();
  var rg=document.getElementById("rg"); if(rg){ rg.textContent=g+"%"; rg.style.color=color(g); }
  var mg=document.getElementById("mg"); if(mg){ mg.textContent=g+"%"; mg.style.color=color(g); }
  var f=document.querySelector(".rfoot .segs"); if(f) fillSegs(f,g,0);
}
function pagenav(prev,next){
  var h='<div class="pagenav">';
  h+= prev?'<a href="'+prev.h+'"><span>Anterior</span>'+prev.n+'</a>':'<span></span>';
  h+= next?'<a href="'+next.h+'" style="text-align:right"><span>Siguiente</span>'+next.n+'</a>':'<span></span>';
  return h+'</div>';
}
function pendientes(){
  var out=[];
  ACTS.forEach(function(a){
    a.tasks.forEach(function(t,i){ if(!S.tasks[a.id+"-"+i]) out.push({a:a,t:t,i:i}); });
  });
  return out;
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
function segCount(n){
  var w=(window.innerWidth||1200);
  if(w<520) return Math.max(8,Math.round(n*0.5));
  if(w<900) return Math.max(10,Math.round(n*0.7));
  return n;
}
function segsHTML(n,cls){
  n=segCount(n);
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
