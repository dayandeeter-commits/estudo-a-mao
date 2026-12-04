const assets = [
  {code:"R-01",status:"F",name:"Robô Solda Ponto KUKA KR-210",sector:"Solda Ponto",description:"Sobreaquecimento crítico no transformador de solda (94°C). Bloqueio automático acionado.",temperature:"94°C",oee:"61.5%",vibration:"4.2 mm/s"},
  {code:"R-02",status:"A",name:"Robô Solda MIG ABB IRB-2600",sector:"Solda MIG",description:"Oscilação na vazão do gás de proteção e proximidade do limite térmico (76°C).",temperature:"76°C",oee:"83%",vibration:"3.1 mm/s"},
  {code:"P-04",status:"F",name:"Prensa Hidráulica Schuler 800T",sector:"Estamparia",description:"Queda abrupta de pressão no circuito hidráulico secundário e vibração elevada.",temperature:"88°C",oee:"54%",vibration:"6.8 mm/s"},
  {code:"R-05",status:"O",name:"Robô Solda Ponto FANUC R-2000iC",sector:"Solda Ponto",description:"Operando dentro dos parâmetros ideais.",temperature:"58°C",oee:"94.8%",vibration:"1.4 mm/s"},
  {code:"PT-02",status:"O",name:"Cabine Pintura Eletrostática Dürr",sector:"Pintura",description:"Pressão positiva da cabine e exaustão estabilizadas.",temperature:"26°C",oee:"91.5%",vibration:"0.9 mm/s"},
  {code:"R-08",status:"A",name:"Robô Solda MIG Yaskawa Motoman",sector:"Solda MIG",description:"Contador atingiu 98.6% de vida útil preventiva do redutor do eixo 3.",temperature:"71°C",oee:"85.4%",vibration:"2.7 mm/s"}
];

const statusLabels = {F:"● FALHA",A:"● ATENÇÃO",O:"● OK"};
let statusFilter = "";

function render() {
  const query = document.querySelector("#search").value.trim().toLowerCase();
  const sector = document.querySelector("#sector").value;
  const filtered = assets.filter(asset =>
    (!statusFilter || asset.status === statusFilter) &&
    (sector.startsWith("Todos") || asset.sector === sector) &&
    (asset.code + asset.name + asset.sector).toLowerCase().includes(query)
  );

  document.querySelector("#assetGrid").innerHTML = filtered.length ? filtered.map(asset => `
    <article class="asset ${asset.status}">
      <div class="asset-head"><span class="code">${asset.code}</span><span class="status ${asset.status}">${statusLabels[asset.status]}</span></div>
      <h3>${asset.name}</h3>
      <p class="sector">Setor: <b>${asset.sector}</b></p>
      <p class="description">${asset.description}</p>
      <div class="metrics">
        <div><span>TEMP.</span><b class="${asset.status === "F" ? "danger-text" : ""}">${asset.temperature}</b></div>
        <div><span>OEE</span><b>${asset.oee}</b></div>
        <div><span>VIBRAÇÃO</span><b class="${asset.status === "F" ? "danger-text" : ""}">${asset.vibration}</b></div>
      </div>
      <div class="asset-actions"><button class="button detail" data-code="${asset.code}" type="button">▤ Detalhes</button><button class="button ${asset.status === "F" ? "danger" : "primary"}" data-os="${asset.code}" type="button">🔧 Abrir OS</button></div>
    </article>`).join("") : '<p class="empty">Nenhum ativo encontrado.</p>';

  document.querySelectorAll(".detail").forEach(button => button.onclick = () => showDetails(button.dataset.code));
  document.querySelectorAll("[data-os]").forEach(button => button.onclick = () => openOS(button.dataset.os));
}

function showModal(content) {
  const root = document.querySelector("#modalRoot");
  root.innerHTML = `<div class="modal-backdrop"></div><div class="modal" role="dialog" aria-modal="true">${content}</div>`;
  root.classList.add("open"); root.setAttribute("aria-hidden", "false");
  root.querySelector(".modal-backdrop").onclick = closeModal;
  root.querySelectorAll(".modal-close").forEach(button => button.onclick = closeModal);
}

function closeModal() {
  const root = document.querySelector("#modalRoot");
  root.classList.remove("open"); root.setAttribute("aria-hidden", "true"); root.innerHTML = "";
}

function showDetails(code) {
  const asset = assets.find(item => item.code === code);
  showModal(`<div class="modal-head"><div><small>CÓDIGO ${asset.code}</small><h2>${asset.name}</h2></div><button class="modal-close" type="button" aria-label="Fechar">×</button></div>
    <div class="detail-grid"><div><span>Setor</span><b>${asset.sector}</b></div><div><span>Estado</span><b class="${asset.status === "F" ? "danger-text" : asset.status === "A" ? "amber-text" : "green-text"}">${statusLabels[asset.status]}</b></div><div><span>Temperatura</span><b>${asset.temperature}</b></div><div><span>OEE</span><b>${asset.oee}</b></div><div><span>Vibração</span><b>${asset.vibration}</b></div></div>
    <p class="modal-description">${asset.description}</p><div class="modal-actions"><button class="button modal-close" type="button">Fechar</button><button class="button danger" id="detailOS" type="button">🔧 Abrir Ordem de Serviço</button></div>`);
  document.querySelector("#detailOS").onclick = () => openOS(asset.code);
}

function openOS(code) {
  const asset = assets.find(item => item.code === code);
  showModal(`<form id="osForm"><div class="modal-head"><div><small>ORDEM DE SERVIÇO</small><h2>OS — ${asset.code} ${asset.name}</h2></div><button class="modal-close" type="button" aria-label="Fechar">×</button></div>
    <label>Tipo de manutenção<select required><option>Corretiva urgente</option><option>Corretiva programada</option><option>Preventiva</option><option>Inspeção técnica</option></select></label>
    <label>Responsável<input id="technician" required placeholder="Nome do técnico"></label>
    <label>Observações<textarea rows="4">${asset.description}</textarea></label>
    <div class="modal-actions"><button class="button modal-close" type="button">Cancelar</button><button class="button danger" type="submit">Confirmar abertura</button></div></form>`);
  document.querySelector("#osForm").onsubmit = event => {
    event.preventDefault();
    const name = document.querySelector("#technician").value.trim();
    if (!name) return;
    closeModal(); toast(`OS aberta para ${asset.code} — técnico: ${name}`);
  };
}

function toast(message) {
  const element = document.querySelector("#toast"); element.textContent = message; element.classList.add("show");
  clearTimeout(window.toastTimer); window.toastTimer = setTimeout(() => element.classList.remove("show"), 2600);
}

document.querySelector("#search").oninput = render;
document.querySelector("#sector").onchange = render;
document.querySelectorAll(".chip").forEach(button => button.onclick = () => {
  document.querySelectorAll(".chip").forEach(chip => chip.classList.remove("active"));
  button.classList.add("active"); statusFilter = button.dataset.status; render();
});
document.querySelector("#clearFilters").onclick = () => {
  document.querySelector("#search").value = ""; document.querySelector("#sector").selectedIndex = 0; statusFilter = "";
  document.querySelectorAll(".chip").forEach((chip, index) => chip.classList.toggle("active", index === 0)); render(); toast("Filtros limpos");
};
document.querySelector("#inspectMain").onclick = () => showDetails("R-01");
document.querySelector("#openMainOS").onclick = () => openOS("R-01");

document.querySelectorAll(".mode").forEach((button, index) => button.onclick = () => {
  document.querySelectorAll(".mode").forEach(mode => mode.classList.remove("active")); button.classList.add("active");
  const technician = index === 0;
  document.querySelector("#visionTitle").textContent = technician ? "Visão: Técnico de Manutenção (Tablet Chão de Fábrica)" : "Visão: Engenheiro de Produção (Gestão)";
  document.querySelector("#visionText").textContent = technician ? "Controles ampliados para toque (touch-friendly), alertas críticos em destaque e acesso direto à Ordem de Serviço." : "Indicadores consolidados, telemetria da planta e visão de desempenho para tomada de decisão.";
  toast(technician ? "Modo Técnico ativado" : "Modo Engenheiro ativado");
});

document.querySelectorAll("nav button").forEach((button, index) => button.onclick = () => {
  document.querySelectorAll("nav button").forEach(item => item.classList.remove("active")); button.classList.add("active");
  if (index === 0) window.scrollTo({top: 0, behavior: "smooth"});
  if (index === 1) showDetails("R-01");
  if (index === 2) openOS("R-01");
  if (index === 3) showModal(`<div class="modal-head"><div><small>COMUNICADOS</small><h2>Decisões da supervisão</h2></div><button class="modal-close" type="button">×</button></div><div class="notice"><b>Turno 02</b><p>Priorizar inspeção do transformador R-01 e liberar a prensa P-04 após verificação hidráulica.</p></div><div class="modal-actions"><button class="button modal-close" type="button">Fechar</button></div>`);
});

render();
