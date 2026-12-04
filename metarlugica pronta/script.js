const D=[
{c:"R-01",s:"F",n:"Robô Solda Ponto KUKA KR-210",sec:"Solda Ponto",d:"Sobreaquecimento crítico no transformador de solda (94°C). Bloqueio automático acionado.",t:"94°C",o:"61.5%",v:"4.2",rt:1},
{c:"R-02",s:"A",n:"Robô Solda MIG ABB IRB-2600",sec:"Solda MIG",d:"Oscilação na vazão do gás de proteção e proximidade do limite térmico (76°C).",t:"76°C",o:"83%",v:"3.1"},
{c:"P-04",s:"F",n:"Prensa Hidráulica Schuler 800T",sec:"Estamparia",d:"Queda abrupta de pressão no circuito hidráulico secundário e vibração elevada.",t:"88°C",o:"54%",v:"6.8",rt:1},
{c:"R-05",s:"O",n:"Robô Solda Ponto FANUC R-2000iC",sec:"Solda Ponto",d:"Operando dentro dos parâmetros ideais.",t:"58°C",o:"94.8%",v:"1.4"},
{c:"PT-02",s:"O",n:"Cabine Pintura Eletrostática Dürr",sec:"Pintura",d:"Pressão positiva da cabine e exaustão estabilizadas.",t:"26°C",o:"91.5%",v:"0.9"},
{c:"R-08",s:"A",n:"Robô Solda MIG Yaskawa Motoman",sec:"Solda MIG",d:"Contador atingiu 98.6% de vida útil preventiva do redutor do eixo 3.",t:"71°C",o:"85.4%",v:"2.7"}];

const L={F:"● FALHA",A:"● ATENÇÃO",O:"● OK"};
let est="";

function draw(){
 const q=document.getElementById("q").value.toLowerCase();
 const sc=document.getElementById("sec").value;
 const r=D.filter(x=>(!est||x.s===est)&&(sc.startsWith("Todos")||x.sec===sc)&&(x.c+x.n+x.sec).toLowerCase().includes(q));
 document.getElementById("grid").innerHTML=r.length?r.map(x=>`<article class="c ${x.s}" data-code="${x.c}"><div class="ch"><span class="code mono">${x.c}</span><span class="st ${x.s}">${L[x.s]}</span></div><h4>${x.n}</h4><div class="s">Setor: <b>${x.sec}</b></div><div class="desc">${x.d}</div><div class="m"><div><i>TEMP.</i><b class="mono ${x.s===\"F\"?\"rd\":\"\"}">${x.t}</b></div><div><i>OEE</i><b class="mono">${x.o}</b></div><div><i>VIBRAÇÃO</i><b class="mono ${x.s===\"F\"?\"rd\":\"\"}">${x.v}</b></div></div><div class="acts"><button class="btn detail" data-code="${x.c}">▤ Detalhes</button><button class="btn os ${x.s===\"F\"?\"r\":\"bl\"}" data-code="${x.c}">🔧 Abrir OS</button></div></article>`).join(""):'<div class="empty">Nenhum ativo encontrado.</div>';
 bindCards();
}

function bindCards(){
 document.querySelectorAll(".detail").forEach(b=>b.onclick=()=>showDetails(b.dataset.code));
 document.querySelectorAll(".os").forEach(b=>b.onclick=()=>openOS(b.dataset.code));
}

function toast(msg){
 const el=document.getElementById("toast");el.textContent=msg;el.classList.add("show");clearTimeout(window.toastTimer);window.toastTimer=setTimeout(()=>el.classList.remove("show"),2600);
}

function closeModal(){const root=document.getElementById("modalRoot");root.innerHTML="";root.classList.remove("open");root.setAttribute("aria-hidden","true")}

function showModal(html){const root=document.getElementById("modalRoot");root.innerHTML=`<div class="modal-backdrop"></div><div class="modal" role="dialog" aria-modal="true">${html}</div>`;root.classList.add("open");root.setAttribute("aria-hidden","false");root.querySelector(".modal-backdrop").onclick=closeModal;root.querySelector(".modal-close")?.addEventListener("click",closeModal)}

function showDetails(code){
 const x=D.find(a=>a.c===code);if(!x)return;
 showModal(`<div class="modal-head"><div><small>CÓDIGO ${x.c}</small><h3>${x.n}</h3></div><button class="modal-close" aria-label="Fechar">×</button></div><div class="detail-grid"><div><span>Setor</span><b>${x.sec}</b></div><div><span>Estado</span><b class="${x.s===\"F\"?\"red\":x.s===\"A\"?\"amber\":\"green\"}">${L[x.s]}</b></div><div><span>Temperatura</span><b>${x.t}</b></div><div><span>OEE</span><b>${x.o}</b></div><div><span>Vibração</span><b>${x.v} mm/s</b></div></div><p class="modal-desc">${x.d}</p><div class="modal-actions"><button class="btn modal-close2">Fechar</button><button class="btn r" id="modalOS">🔧 Abrir Ordem de Serviço</button></div>`);
 document.querySelector(".modal-close2").onclick=closeModal;
 document.getElementById("modalOS").onclick=()=>openOS(code);
}

function openOS(code){
 const x=D.find(a=>a.c===code);if(!x)return;
 showModal(`<form id="osForm"><div class="modal-head"><div><small>ORDEN DE SERVIÇO</small><h3>OS — ${x.c} ${x.n}</h3></div><button type="button" class="modal-close" aria-label="Fechar">×</button></div><label>Tipo de manutenção<select id="osType" required><option>Corretiva urgente</option><option>Corretiva programada</option><option>Preventiva</option><option>Inspeção técnica</option></select></label><label>Responsável<input id="osName" required placeholder="Nome do técnico"></label><label>Observações<textarea id="osNote" rows="4" placeholder="Descreva o atendimento necessário">${x.d}</textarea></label><div class="modal-actions"><button type="button" class="btn modal-close2">Cancelar</button><button type="submit" class="btn r">Confirmar abertura</button></div></form>`);
 document.querySelector(".modal-close").onclick=closeModal;
 document.querySelector(".modal-close2").onclick=closeModal;
 document.getElementById("osForm").onsubmit=e=>{e.preventDefault();const name=document.getElementById("osName").value.trim();if(!name)return;closeModal();toast(`OS aberta para ${x.c} — técnico: ${name}`);document.querySelector("nav button:nth-child(3)").classList.add("pulse")};
}

document.querySelectorAll(".chip").forEach(b=>b.onclick=()=>{document.querySelectorAll(".chip").forEach(c=>c.classList.remove("act"));b.classList.add("act");est=b.dataset.s;draw()});
document.getElementById("q").oninput=draw;
document.getElementById("sec").onchange=draw;
document.getElementById("clr").onclick=()=>{document.getElementById("q").value="";document.getElementById("sec").selectedIndex=0;est="";document.querySelectorAll(".chip").forEach((c,i)=>c.classList.toggle("act",i===0));draw();toast("Filtros limpos")};

document.querySelectorAll("nav button").forEach((b,i)=>b.onclick=()=>{document.querySelectorAll("nav button").forEach(n=>n.classList.remove("act"));b.classList.add("act");if(i===0)window.scrollTo({top:0,behavior:"smooth"});if(i===1)showDetails("R-01");if(i===2)openOS("R-01");if(i===3)showModal(`<div class="modal-head"><div><small>COMUNICADOS</small><h3>Decisões da supervisão</h3></div><button class="modal-close">×</button></div><div class="notice"><b>Turno 02</b><p>Priorizar inspeção do transformador R-01 e liberar a prensa P-04 após verificação hidráulica.</p></div><div class="modal-actions"><button class="btn modal-close2">Fechar</button></div>`);document.querySelector(".modal-close")?.addEventListener("click",closeModal);document.querySelector(".modal-close2")?.addEventListener("click",closeModal)});

document.querySelectorAll(".mode").forEach((b,i)=>b.onclick=()=>{document.querySelectorAll(".mode").forEach(m=>m.classList.remove("act"));b.classList.add("act");document.querySelector(".vision b").textContent=i===0?"Visão: Técnico de Manutenção (Tablet Chão de Fábrica)":"Visão: Engenheiro de Produção (Gestão)";document.querySelector(".vision p").textContent=i===0?"Controles ampliados para toque (touch-friendly), alertas críticos em destaque e acesso direto à Ordem de Serviço.":"Indicadores consolidados, telemetria da planta e visão de desempenho para tomada de decisão.";toast(i===0?"Modo Técnico ativado":"Modo Engenheiro ativado")});

document.querySelector(".alert .ol").onclick=()=>showDetails("R-01");
document.querySelector(".alert .r").onclick=()=>openOS("R-01");
draw();
