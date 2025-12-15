/* ======= DATOS INICIALES ======= */
/* 15 plantas con icono, temporada y cuidados básicos */
const PLANTS = [
  {id:'p1', name:'Menta', icon:'🌿', season:'Primavera/Otoño', care:'Luz parcial, suelo húmedo'},
  {id:'p2', name:'Hierbabuena', icon:'🍃', season:'Primavera/Verano', care:'Riego regular'},
  {id:'p3', name:'Tomate', icon:'🍅', season:'Primavera/Verano', care:'Sol directo, riego frecuente'},
  {id:'p4', name:'Chile', icon:'🫑', season:'Primavera/Verano', care:'Suelo nutrido, sol'},
  {id:'p5', name:'Suculenta', icon:'🪴', season:'Todo el año', care:'Poca agua, mucha luz'},
  {id:'p6', name:'Caléndula', icon:'🌼', season:'Primavera/Verano', care:'Riego moderado'},
  {id:'p7', name:'Cactus', icon:'🌵', season:'Todo el año', care:'Riego escaso'},
  {id:'p8', name:'Fresa', icon:'🍓', season:'Primavera', care:'Suelo rico, riego frecuente'},
  {id:'p9', name:'Ajo', icon:'🧄', season:'Otoño/Invierno', care:'Suelo suelto'},
  {id:'p10', name:'Cebolla', icon:'🧅', season:'Otoño/Invierno', care:'Riego moderado'},
  {id:'p11', name:'Albahaca', icon:'🌿', season:'Primavera/Verano', care:'Sol parcial, riego regular'},
  {id:'p12', name:'Lavanda', icon:'🪻', season:'Primavera/Verano', care:'Suelo seco a moderado'},
  {id:'p13', name:'Maíz', icon:'🌽', season:'Primavera/Verano', care:'Espacio, sol, agua'},
  {id:'p14', name:'Zanahoria', icon:'🥕', season:'Otoño/Primavera', care:'Suelo profundo'},
  {id:'p15', name:'Planta genérica', icon:'🪴', season:'Variable', care:'Cuidados básicos'}
];

/* 8 abonos */
const FERTS = [
  {id:'f1', name:'Abono orgánico', when:'Cada 2 meses', desc:'Mejora estructura y nutrientes'},
  {id:'f2', name:'Compost', when:'Cada estación', desc:'Rico en materia orgánica'},
  {id:'f3', name:'Humus de lombriz', when:'Cada mes', desc:'Alta retención de nutrientes'},
  {id:'f4', name:'Fertilizante nitrogenado', when:'Crecimiento', desc:'Favorece hojas'},
  {id:'f5', name:'Fósforo (P)', when:'Floración', desc:'Estimula raíces y flores'},
  {id:'f6', name:'Potasio (K)', when:'Fructificación', desc:'Mejora frutos y resistencia'},
  {id:'f7', name:'Cáscara plátano', when:'Cada 2 semanas', desc:'Fuente de potasio casero'},
  {id:'f8', name:'Cáscara huevo', when:'Cada 2 semanas', desc:'Fuente de calcio casero'}
];

/* estado de la app (persistido en localStorage) */
let state = loadState();

/* ======= INICIALIZACIÓN ======= */
document.addEventListener('DOMContentLoaded', ()=>{
  initTheme();
  renderPlantCards();
  hookButtons();
  renderFerts();
  renderAllPlants();
  renderNeedWater();
  renderCalendar();
  renderSensors();  
  renderProjects();
});

/* ======= FUNCIONES DE UI ======= */

function initTheme(){
  const sel = document.getElementById('themeSelect');
  const theme = localStorage.getItem('garden_theme') || 'theme-a';
  document.getElementById('app').className = theme;
  sel.value = theme;
  sel.onchange = (e)=>{
    const t = e.target.value;
    document.getElementById('app').className = t;
    localStorage.setItem('garden_theme', t);
  };
}

/* RENDER TARJETAS PLANTAS (3 destacadas + scroll con todas) */
function renderPlantCards(){
  const container = document.getElementById('plantCards');
  container.innerHTML = '';
  PLANTS.slice(0,15).forEach((p,i)=>{
    // quick status from state or randomized for demo
    const stObj = state.plants[p.id] || {status: randomStatus(), age: Math.floor(Math.random()*60)+3, health: Math.floor(Math.random()*40)+60};
    const card = document.createElement('div');
    card.className='card';
    card.innerHTML = `<div class="plant-icon">${p.icon}</div>
                      <h3>${p.name}</h3>
                      <p class="muted">${p.season}</p>
                      <div class="status ${statusClass(stObj.status)}">${stObj.status}</div>`;
    card.onclick = ()=> openPlant(p.id);
    container.appendChild(card);
  });
}

/* STATUS helpers */
function randomStatus(){
  const arr=['Bien','Necesita agua','Lista para cosecha'];
  return arr[Math.floor(Math.random()*arr.length)];
}
function statusClass(s){
  if(/agua/i.test(s)) return 'red';
  if(/lista|cosecha/i.test(s)) return 'yellow';
  return 'green';
}

/* HOOKS para botones */
function hookButtons(){
  document.querySelectorAll('.action').forEach(b=>b.onclick = ()=> openSection(b.dataset.section));
  document.querySelectorAll('.navbtn').forEach(b=>b.onclick = ()=> openSection(b.dataset.section));
  document.getElementById('btnUser').onclick = ()=> showScreen('screenUser');
  document.getElementById('btnSettings').onclick = ()=> showScreen('screenSettings');
  document.getElementById('overlay').onclick = closeScreens;
  document.getElementById('langSelect').onchange = setLanguage;

  // add type change
  document.getElementById('addType').onchange = buildAddForm;
  buildAddForm();
}

/* OPEN SECTION */
function openSection(name){
  if(name==='platas') showScreen('screenPlatas');
  if(name==='abonos') showScreen('screenAbonos');
  if(name==='regar') showScreen('screenRegar');
  if(name==='calendario') showScreen('screenCalendario');
  if(name==='sensores') showScreen('screenSensores');
  if(name==='proyectos') showScreen('screenProyectos');
  if(name==='add') showScreen('screenAdd');
}

/* SHOW/CLOSE SCREEN */
function showScreen(id){
  document.getElementById('overlay').style.display='block';
  document.querySelectorAll('.screen').forEach(s=>s.style.display='none');
  document.getElementById(id).style.display='block';
}
function closeScreens(){
  document.getElementById('overlay').style.display='none';
  document.querySelectorAll('.screen').forEach(s=>s.style.display='none');
  saveState();
}

/* PROFILE */
function saveProfile(){
  const name = document.getElementById('userName').value;
  const group = document.getElementById('userGroup').value;
  const avatar = document.getElementById('avatarSelect').value;
  state.user = {name,group,avatar,progress: document.getElementById('userProgress').value};
  document.getElementById('avatarPreview').innerText = avatar;
  alert('Perfil guardado');
  closeScreens();
}

/* LOGOUT */
function logout(){
  if(confirm('¿Cerrar sesión?')) {
    // reset demo state
    localStorage.removeItem('garden_state');
    location.reload();
  }
}

/* OPEN FICHA PLANTA */
function openPlant(pid){
  const p = PLANTS.find(x=>x.id===pid);
  if(!p) return;
  showScreen('screenPlant');
  document.getElementById('plantTitle').innerText = p.name;
  document.getElementById('plantIcon').innerText = p.icon;
  const st = state.plants[pid] || {status: randomStatus(), age: Math.floor(Math.random()*60), health: 80, history:[], notes:[], problems:[]};
  document.getElementById('plantSpecies').innerText = `${p.season} • ${p.care}`;
  document.getElementById('plantAge').innerText = `Edad: ${st.age} días`;
  document.getElementById('plantHealth').innerText = `Salud: ${st.health}%`;
  document.getElementById('plantQuickStatus').innerText = `Estado: ${st.status}`;
  renderPlantHistory(pid);
  renderPlantNotes(pid);
}

/* PLANT ACTIONS: regar/abonar */
function plantAction(type){
  // get current plant from title
  const name = document.getElementById('plantTitle').innerText;
  const pid = PLANTS.find(p=>p.name===name).id;
  const now = new Date().toLocaleString();
  if(!state.plants[pid]) state.plants[pid] = {status:'Bien', age:10, health:85, history:[], notes:[], problems:[]};
  const rec = {type, at: now};
  state.plants[pid].history.unshift(rec);
  if(type==='regar') {
    state.plants[pid].status = 'Bien';
    state.plants[pid].health = Math.min(100, state.plants[pid].health + 5);
    alert('Se registró riego');
  } else if(type==='abonar'){
    state.plants[pid].health = Math.min(100, state.plants[pid].health + 8);
    alert('Se registró abono');
  }
  renderPlantHistory(pid);
  renderPlantCards();
  saveState();
}

/* HISTORY & NOTES */
function renderPlantHistory(pid){
  const ul = document.getElementById('plantHistoryList');
  ul.innerHTML='';
  const hist = (state.plants[pid] && state.plants[pid].history) || [];
  if(hist.length===0) ul.innerHTML='<li class="muted">Sin historial</li>';
  hist.forEach(h=>{
    const li = document.createElement('li'); li.innerText = `${h.type} • ${h.at}`; ul.appendChild(li);
  });
}
function renderPlantNotes(pid){
  const ul = document.getElementById('plantNotesList');
  ul.innerHTML='';
  const notes = (state.plants[pid] && state.plants[pid].notes) || [];
  if(notes.length===0) ul.innerHTML='<li class="muted">Sin notas</li>';
  notes.forEach(n=>{
    const li = document.createElement('li'); li.innerText = `${n.text} • ${n.at}`; ul.appendChild(li);
  });
}
function openNote(){
  const txt = prompt('Escribe una nota para la planta:');
  if(!txt) return;
  const name = document.getElementById('plantTitle').innerText;
  const pid = PLANTS.find(p=>p.name===name).id;
  if(!state.plants[pid]) state.plants[pid] = {history:[],notes:[],problems:[],age:10,health:80};
  state.plants[pid].notes.unshift({text:txt,at:new Date().toLocaleString()});
  renderPlantNotes(pid);
  saveState();
}
function markProblem(){
  const problem = prompt('Describe el problema (ej. plagas, hojas caídas):');
  if(!problem) return;
  const name = document.getElementById('plantTitle').innerText;
  const pid = PLANTS.find(p=>p.name===name).id;
  if(!state.plants[pid]) state.plants[pid] = {history:[],notes:[],problems:[],age:10,health:80};
  state.plants[pid].problems.unshift({text:problem,at:new Date().toLocaleString()});
  alert('Problema registrado');
  saveState();
}

/* PLATAS - lista completa */
function renderAllPlants(){
  const container = document.getElementById('allPlantsList');
  container.innerHTML='';
  PLANTS.forEach(p=>{
    const st = (state.plants[p.id] && state.plants[p.id].status) || randomStatus();
    const div = document.createElement('div'); div.className='item';
    div.innerHTML = `<div><strong>${p.icon} ${p.name}</strong><div class="muted">${p.season} • ${p.care}</div></div>
                     <div><div class="status ${statusClass(st)}">${st}</div><button onclick="openPlant('${p.id}')">Abrir</button></div>`;
    container.appendChild(div);
  });
}

/* ABONOS */
function renderFerts(){
  const container = document.getElementById('fertList');
  container.innerHTML='';
  FERTS.forEach(f=>{
    const div = document.createElement('div'); div.className='item';
    div.innerHTML = `<div><strong>${f.name}</strong><div class="muted">${f.when} • ${f.desc}</div></div>
                     <div><button onclick="registerFert('${f.id}')">Registrar</button></div>`;
    container.appendChild(div);
  });
}
function registerFert(fid){
  const f = FERTS.find(x=>x.id===fid);
  const when = new Date().toLocaleString();
  // store in a simple log
  state.fertsLog.unshift({fert: f.name, at: when});
  alert(`Se registró aplicación: ${f.name}`);
  saveState();
}

/* REGAR - mostrar plantas que necesitan agua (demo: status contains 'agua') */
function renderNeedWater(){
  const container = document.getElementById('needWaterList');
  container.innerHTML='';
  PLANTS.forEach(p=>{
    const st = (state.plants[p.id] && state.plants[p.id].status) || randomStatus();
    if(/agua/i.test(st) || Math.random()<0.15){
      const div = document.createElement('div'); div.className='item';
      div.innerHTML = `<div>${p.icon} <strong>${p.name}</strong><div class="muted">${p.season}</div></div>
                       <div><button onclick="openPlant('${p.id}')">Abrir</button><button onclick="quickWater('${p.id}')">Regar ahora</button></div>`;
      container.appendChild(div);
    }
  });
  if(container.children.length===0) container.innerHTML='<div class="muted">Ninguna planta necesita riego hoy</div>';
}
function quickWater(pid){
  if(!state.plants[pid]) state.plants[pid] = {history:[],notes:[],problems:[],age:10,health:80,status:'Bien'};
  state.plants[pid].history.unshift({type:'regar',at:new Date().toLocaleString()});
  state.plants[pid].status='Bien';
  alert('Regada ✔️');
  renderNeedWater(); renderPlantCards(); saveState();
}

/* CALENDARIO - muestra tareas programadas (simple demo) */
function renderCalendar(){
  const container = document.getElementById('calendarList');
  container.innerHTML='';
  // Demo tasks: revisar riego y abono en próximos días
  const tasks = [
    {day:'Hoy',task:'Regar Tomate'},
    {day:'Mañana',task:'Aplicar compost en Macetas'},
    {day:'Próx. semana',task:'Podar Caléndula'},
  ];
  tasks.forEach(t=>{
    const div = document.createElement('div'); div.className='item';
    div.innerHTML = `<div><strong>${t.day}</strong><div class="muted">${t.task}</div></div><div><button>Hecho</button></div>`;
    container.appendChild(div);
  });
}

/* SENSORES - demo values */
function renderSensors(){
  const container = document.getElementById('sensorsGrid');
  container.innerHTML='';
  PLANTS.slice(0,4).forEach(p=>{
    const hum = Math.floor(Math.random()*60)+20;
    const light = Math.floor(Math.random()*1000)+200;
    const temp = (Math.random()*10+18).toFixed(1);
    const div = document.createElement('div'); div.className='item';
    div.innerHTML = `<div><strong>${p.icon} ${p.name}</strong><div class="muted">Humedad: ${hum}% • Luz: ${light} lx • Temp: ${temp}°C</div></div>`;
    container.appendChild(div);
  });
}

/* PROYECTOS - demo */
function renderProjects(){
  const container = document.getElementById('projectsList');
  container.innerHTML='';
  const projects = [
    {title:'Haz compost casero',desc:'Recolecta restos orgánicos y haz un pequeño compostador'},
    {title:'Diario de huerto',desc:'Sube una foto cada semana'},
    {title:'Sembrando flores',desc:'Actividad para atraer polinizadores'}
  ];
  projects.forEach(pr=>{
    const div = document.createElement('div'); div.className='item';
    div.innerHTML = `<div><strong>${pr.title}</strong><div class="muted">${pr.desc}</div></div><div><button>Ver</button></div>`;
    container.appendChild(div);
  });
}

/* AÑADIR - construir formulario dinámico */
function buildAddForm(){
  const t = document.getElementById('addType').value;
  const container = document.getElementById('addForm');
  container.innerHTML='';
  if(t==='plant'){
    container.innerHTML = `<label>Nombre planta</label><input id="newPlantName"><label>Icono (emoji)</label><input id="newPlantIcon" value="🪴"><label>Temporada</label><input id="newPlantSeason" placeholder="Primavera/Verano"><label>Cuidados</label><input id="newPlantCare">`;
  } else if(t==='harvest'){
    container.innerHTML = `<label>Planta</label><select id="harvestPlant">${PLANTS.map(p=>`<option value="${p.id}">${p.name}</option>`).join('')}</select><label>Cantidad</label><input id="harvestQty" type="number" value="1">`;
  } else if(t==='problem'){
    container.innerHTML = `<label>Planta</label><select id="problemPlant">${PLANTS.map(p=>`<option value="${p.id}">${p.name}</option>`).join('')}</select><label>Descripción</label><textarea id="problemDesc"></textarea>`;
  } else if(t==='note'){
    container.innerHTML = `<label>Nota general</label><textarea id="globalNote"></textarea>`;
  }
}

/* HANDLE ADD */
function handleAdd(){
  const t = document.getElementById('addType').value;
  if(t==='plant'){
    const name = document.getElementById('newPlantName').value || 'Planta nueva';
    const icon = document.getElementById('newPlantIcon').value || '🪴';
    const season = document.getElementById('newPlantSeason').value || 'Variable';
    const care = document.getElementById('newPlantCare').value || 'Cuidados básicos';
    const id = 'p' + (PLANTS.length+1);
    PLANTS.push({id,name,icon,season,care});
    renderPlantCards(); renderAllPlants();
    alert('Planta añadida');
  } else if(t==='harvest'){
    const pid = document.getElementById('harvestPlant').value;
    const qty = document.getElementById('harvestQty').value;
    if(!state.harvest) state.harvest=[];
    state.harvest.unshift({plant:pid,qty,at:new Date().toLocaleString()});
    alert('Cosecha registrada');
  } else if(t==='problem'){
    const pid = document.getElementById('problemPlant').value;
    const desc = document.getElementById('problemDesc').value;
    if(!state.plants[pid]) state.plants[pid] = {history:[],notes:[],problems:[],age:10,health:80};
    state.plants[pid].problems.unshift({text:desc,at:new Date().toLocaleString()});
    alert('Problema reportado');
    renderAllPlants();
  } else if(t==='note'){
    const txt = document.getElementById('globalNote').value;
    if(!state.notes) state.notes=[];
    state.notes.unshift({text:txt,at:new Date().toLocaleString()});
    alert('Nota añadida al huerto');
  }
  saveState();
  closeScreens();
}

/* REGISTRAR ABONO/LOGS y persitencia */
function saveState(){
  try {
    localStorage.setItem('garden_state', JSON.stringify(state));
  } catch(e){}
}
function loadState(){
  try {
    const s = JSON.parse(localStorage.getItem('garden_state') || '{}');
    // ensure basic structure
    s.plants = s.plants || {};
    s.fertsLog = s.fertsLog || [];
    s.user = s.user || {name:'Sofía',group:'3°A',avatar:'👩‍🌾',progress:72};
    s.notes = s.notes || [];
    s.harvest = s.harvest || [];
    return s;
  } catch(e){
    return {plants:{},fertsLog:[],user:{name:'Sofía',group:'3°A',avatar:'👩‍🌾',progress:72},notes:[],harvest:[]};
  }
}

/* Simple language switcher (ES/EN) */
function setLanguage(){
  const lang = document.getElementById('langSelect').value;
  const dict = {
    en:{
      'Mi Huerto':'My Garden','Perfil':'Profile','Ajustes':'Settings','Idioma':'Language',
      'Nombre':'Name','Grupo':'Class','Progreso':'Progress','Cambiar avatar':'Change avatar'
    },
    es:{ /* mantiene original */ }
  };
  const trans = dict[lang] || {};
  // quick replace titles
  document.getElementById('title').innerText = trans['Mi Huerto'] || 'Mi Huerto';
  document.querySelectorAll('[data-i18n]').forEach(el=>{
    const key = el.getAttribute('data-i18n');
    const map = {perfil:'Perfil',ajustes:'Ajustes',language:'Idioma'};
    const text = map[key];
    el.innerText = (lang==='en' && trans[text]) ? trans[text] : text;
  });
}

/* small helpers */
function renderPlantCardsDebounced(){ renderPlantCards(); renderNeedWater(); renderAllPlants(); }

/* INITIAL SAVE */
saveState();