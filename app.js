/* ═══════════════════════════════════════════════
   OSINT INTELLIGENCE SUITE — FRONTEND APP
═══════════════════════════════════════════════ */

const API = 'http://localhost:3000/api';

/* ── STATE ── */
let investigationData = null;
let socialChart = null;
let sourcesChart = null;
let chatContext = '';

/* ── DOM READY ── */
document.addEventListener('DOMContentLoaded', () => {
  initTabs();
  initSectionToggles();
  initSocialProfiles();
  initUploadZone();
  initChat();
  initCollapse();
  initModals();
  initNavBtns();
  document.getElementById('startInvestigation').addEventListener('click', startInvestigation);
  document.getElementById('generatePDF').addEventListener('click', generatePDF);
  document.getElementById('goSocial').addEventListener('click', () => switchTab('social'));
  document.getElementById('goTimeline').addEventListener('click', () => switchTab('timeline'));
  document.getElementById('goBreaches').addEventListener('click', () => switchTab('breach'));
  document.getElementById('goRelationships').addEventListener('click', () => switchTab('relationships'));
});

/* ═══════════════════════════════════════════════
   TABS
═══════════════════════════════════════════════ */
function initTabs() {
  document.querySelectorAll('.tab-btn').forEach(btn => {
    btn.addEventListener('click', () => switchTab(btn.dataset.tab));
  });
}
function switchTab(tabId) {
  document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
  document.querySelectorAll('.tab-content').forEach(c => c.classList.remove('active'));
  const btn = document.querySelector(`.tab-btn[data-tab="${tabId}"]`);
  const content = document.getElementById(`tab-${tabId}`);
  if (btn) btn.classList.add('active');
  if (content) content.classList.add('active');
}

/* ═══════════════════════════════════════════════
   SECTION TOGGLES
═══════════════════════════════════════════════ */
function initSectionToggles() {
  document.querySelectorAll('.section-header').forEach(header => {
    header.addEventListener('click', () => {
      const body = header.nextElementSibling;
      const icon = header.querySelector('.section-toggle i');
      body.classList.toggle('collapsed');
      icon.className = body.classList.contains('collapsed') ? 'fas fa-chevron-down' : 'fas fa-chevron-up';
    });
  });
}

/* ═══════════════════════════════════════════════
   COLLAPSE PANEL
═══════════════════════════════════════════════ */
function initCollapse() {
  const btn = document.getElementById('collapsePanel');
  const panel = document.getElementById('inputPanel');
  btn.addEventListener('click', () => {
    panel.classList.toggle('collapsed');
    btn.querySelector('i').className = panel.classList.contains('collapsed')
      ? 'fas fa-chevron-right' : 'fas fa-chevron-left';
  });
}

/* ═══════════════════════════════════════════════
   NAV BUTTONS
═══════════════════════════════════════════════ */
function initNavBtns() {
  document.querySelectorAll('.nav-btn').forEach((btn, i) => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.nav-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
    });
  });
}

/* ═══════════════════════════════════════════════
   SOCIAL PROFILES
═══════════════════════════════════════════════ */
function initSocialProfiles() {
  document.querySelectorAll('.social-remove').forEach(btn => {
    btn.addEventListener('click', () => btn.closest('.social-entry').remove());
  });
}

/* ═══════════════════════════════════════════════
   MODALS
═══════════════════════════════════════════════ */
function initModals() {
  document.getElementById('addPlatformBtn').addEventListener('click', () => {
    document.getElementById('addPlatformModal').style.display = 'flex';
  });
  document.getElementById('closeModal').addEventListener('click', () => {
    document.getElementById('addPlatformModal').style.display = 'none';
  });
  document.querySelectorAll('.platform-option').forEach(opt => {
    opt.addEventListener('click', () => {
      addSocialEntry(opt.dataset.platform, opt.dataset.icon, opt.dataset.color, opt.textContent.trim());
      document.getElementById('addPlatformModal').style.display = 'none';
    });
  });
  document.getElementById('addPlatformModal').addEventListener('click', e => {
    if (e.target === e.currentTarget) e.currentTarget.style.display = 'none';
  });
}

function addSocialEntry(platform, iconClass, color, label) {
  const container = document.getElementById('socialProfiles');
  const addBtn = document.getElementById('addPlatformBtn');
  const entry = document.createElement('div');
  entry.className = 'social-entry';
  entry.dataset.platform = platform;
  entry.innerHTML = `
    <div class="social-icon" style="color:${color}">
      <i class="${iconClass}"></i><span>${label}</span>
    </div>
    <input type="text" placeholder="@username / URL" class="social-input" />
    <button class="social-verify"><i class="fas fa-check"></i></button>
    <button class="social-remove"><i class="fas fa-times"></i></button>
  `;
  entry.querySelector('.social-remove').addEventListener('click', () => entry.remove());
  container.insertBefore(entry, addBtn);
}

/* ═══════════════════════════════════════════════
   UPLOAD ZONE
═══════════════════════════════════════════════ */
function initUploadZone() {
  const zone = document.getElementById('uploadZone');
  const input = document.getElementById('photoInput');

  zone.addEventListener('click', () => input.click());
  zone.addEventListener('dragover', e => { e.preventDefault(); zone.classList.add('dragover'); });
  zone.addEventListener('dragleave', () => zone.classList.remove('dragover'));
  zone.addEventListener('drop', e => {
    e.preventDefault(); zone.classList.remove('dragover');
    handleFiles(e.dataTransfer.files);
  });
  input.addEventListener('change', () => handleFiles(input.files));
}

function handleFiles(files) {
  const container = document.getElementById('uploadedPhotos');
  [...files].forEach(file => {
    if (!file.type.startsWith('image/')) return;
    const reader = new FileReader();
    reader.onload = e => {
      const img = document.createElement('img');
      img.src = e.target.result;
      img.title = file.name;
      container.appendChild(img);
    };
    reader.readAsDataURL(file);
  });
}

/* ═══════════════════════════════════════════════
   CHAT
═══════════════════════════════════════════════ */
function initChat() {
  const input = document.getElementById('chatInput');
  const sendBtn = document.getElementById('chatSend');
  const suggestedBtn = document.getElementById('suggestedBtn');
  const suggestedDiv = document.getElementById('suggestedQueries');

  sendBtn.addEventListener('click', sendChatMessage);
  input.addEventListener('keydown', e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); sendChatMessage(); } });

  suggestedBtn.addEventListener('click', () => {
    const visible = suggestedDiv.style.display !== 'none';
    suggestedDiv.style.display = visible ? 'none' : 'flex';
  });

  document.querySelectorAll('.sq-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      document.getElementById('chatInput').value = btn.textContent;
      suggestedDiv.style.display = 'none';
      sendChatMessage();
    });
  });
}

async function sendChatMessage() {
  const input = document.getElementById('chatInput');
  const text = input.value.trim();
  if (!text) return;
  input.value = '';

  appendMessage('user', text);
  const loading = appendMessage('assistant', '...', true);

  try {
    const res = await fetch(`${API}/chat`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ message: text, context: chatContext })
    });
    const data = await res.json();
    loading.remove();
    const bubble = appendMessage('assistant', data.reply);

    // add PDF button inside the reply
    const pdfBtn = document.createElement('button');
    pdfBtn.className = 'msg-pdf-btn';
    pdfBtn.innerHTML = '<i class="fas fa-file-pdf"></i> Generar PDF con esta respuesta';
    pdfBtn.addEventListener('click', () => generateChatPDF(data.reply));
    bubble.appendChild(pdfBtn);

  } catch (err) {
    loading.remove();
    appendMessage('assistant', 'Error al conectar con el servidor. Asegúrate de que el backend esté ejecutándose en el puerto 3000.');
  }
}

function appendMessage(role, text, loading = false) {
  const container = document.getElementById('chatMessages');
  const div = document.createElement('div');
  div.className = `msg ${role}`;

  const icon = role === 'assistant' ? 'fas fa-brain' : 'fas fa-user';
  const formattedText = loading ? '<em>Analizando...</em>' : formatText(text);

  div.innerHTML = `
    <div class="msg-avatar"><i class="${icon}"></i></div>
    <div class="msg-bubble${loading ? ' loading' : ''}">${formattedText}</div>
  `;
  container.appendChild(div);
  container.scrollTop = container.scrollHeight;
  return loading ? div.querySelector('.msg-bubble') : div;
}

function formatText(text) {
  return text
    .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
    .replace(/\n\n/g, '</p><p>')
    .replace(/\n/g, '<br>')
    .replace(/^/, '<p>').replace(/$/, '</p>');
}

/* ═══════════════════════════════════════════════
   INVESTIGATION — MAIN FLOW
═══════════════════════════════════════════════ */
async function startInvestigation() {
  const firstName  = document.getElementById('firstName').value.trim();
  const lastName   = document.getElementById('lastName').value.trim();
  const additional = document.getElementById('additionalInfo').value.trim();
  const city       = document.getElementById('cityCountry').value.trim();
  const jobTitle   = document.getElementById('jobTitle').value.trim();
  const company    = document.getElementById('company').value.trim();
  const assocRaw   = document.getElementById('associations').value.trim();

  if (!firstName && !lastName) {
    alert('Por favor, introduce al menos un nombre para iniciar la investigación.');
    return;
  }

  const socialProfiles = [];
  document.querySelectorAll('.social-entry').forEach(entry => {
    const platform = entry.dataset.platform;
    const value = entry.querySelector('.social-input').value.trim();
    if (value) socialProfiles.push({ platform, value });
  });

  const associations = assocRaw ? assocRaw.split('\n').filter(Boolean) : [];
  const query = { firstName, lastName, additional, city, jobTitle, company, socialProfiles, associations };

  showLoading(true);
  switchTab('overview');

  const steps = [
    'Buscando en registros públicos...',
    'Analizando redes sociales...',
    'Consultando bases de datos OSINT...',
    'Buscando artículos y noticias...',
    'Verificando filtraciones de datos...',
    'Analizando relaciones y conexiones...',
    'Compilando resultados...'
  ];
  await animateLoaderSteps(steps);

  try {
    const res = await fetch(`${API}/investigate`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(query)
    });
    const data = await res.json();
    investigationData = data;
    chatContext = JSON.stringify(data).slice(0, 3000);
    renderResults(data);
    document.getElementById('pdfExportRow').style.display = 'flex';
    switchTab('overview');
    appendMessage('assistant', `✅ Investigación completada para **${firstName} ${lastName}**. Encontré información en ${data.totalSources || 0} fuentes. Puedes hacerme preguntas específicas o generar un informe PDF.`);
  } catch (err) {
    appendMessage('assistant', `❌ Error al realizar la investigación: ${err.message}. Verifica que el backend esté corriendo.`);
  } finally {
    showLoading(false);
  }
}

function showLoading(show) {
  document.getElementById('loadingOverlay').style.display = show ? 'flex' : 'none';
}

async function animateLoaderSteps(steps) {
  const container = document.getElementById('loaderSteps');
  container.innerHTML = '';
  for (let i = 0; i < steps.length; i++) {
    await new Promise(resolve => setTimeout(resolve, 400));
    const div = document.createElement('div');
    div.className = 'loader-step active';
    div.innerHTML = `<i class="fas fa-circle-notch fa-spin"></i> ${steps[i]}`;
    container.appendChild(div);
    if (i > 0) {
      const prev = container.children[i - 1];
      prev.className = 'loader-step done';
      prev.querySelector('i').className = 'fas fa-check-circle';
    }
  }
  await new Promise(resolve => setTimeout(resolve, 300));
}

/* ═══════════════════════════════════════════════
   RENDER RESULTS
═══════════════════════════════════════════════ */
function renderResults(data) {
  renderHero(data);
  renderStats(data);
  renderDetailContent(data);
  renderLocations(data);
  renderAssociations(data);
  renderDataSources(data);
  renderSocialTab(data);
  renderLocationsTab(data);
  renderRelationshipsTab(data);
  renderTimelineTab(data);
  renderDocumentsTab(data);
  renderBreachTab(data);
}

/* ── HERO ── */
function renderHero(data) {
  const info = data.identityInfo || {};
  document.getElementById('heroName').textContent = info.fullName || '—';
  document.getElementById('heroLocation').innerHTML = `<i class="fas fa-map-marker-alt"></i> ${info.location || '—'}`;
  document.getElementById('heroAge').innerHTML = `<i class="fas fa-birthday-cake"></i> Age Range: ${info.ageRange || '—'}`;
  const conf = info.confidenceScore || 0;
  document.getElementById('confidenceFill').style.width = conf + '%';
  document.getElementById('confidenceVal').textContent = conf + '%';
}

/* ── STATS CARDS ── */
function renderStats(data) {
  const sm = data.socialSummary || {};
  const act = data.activitySummary || {};
  const risk = data.riskIndicators || {};

  // Donut chart
  const platforms = sm.platforms || [];
  const donutCtx = document.getElementById('socialDonut').getContext('2d');
  if (socialChart) socialChart.destroy();
  const colors = ['#1da1f2','#1877f2','#e1306c','#0a66c2','#FF4500','#9146FF','#010101','#FF0000'];
  if (platforms.length > 0) {
    socialChart = new Chart(donutCtx, {
      type: 'doughnut',
      data: {
        labels: platforms.map(p => p.name),
        datasets: [{ data: platforms.map(p => p.count), backgroundColor: colors.slice(0, platforms.length), borderWidth: 0 }]
      },
      options: { responsive: false, plugins: { legend: { display: false }, tooltip: { enabled: true } }, cutout: '72%' }
    });
    document.getElementById('socialDonutCenter').innerHTML = `${sm.total || 0}<br><small>Profiles Found</small>`;
    const legend = document.getElementById('socialLegend');
    legend.innerHTML = platforms.map((p, i) => `
      <div class="legend-item">
        <div style="display:flex;align-items:center;gap:4px">
          <div class="legend-dot" style="background:${colors[i]}"></div>
          ${p.name}
        </div>
        <strong>${p.count}</strong>
      </div>`).join('');
  }

  // Activity
  const al = document.getElementById('activityList');
  al.innerHTML = `
    <li><i class="fas fa-image"></i> Posts Analyzed <span>${act.postsAnalyzed ?? '—'}</span></li>
    <li><i class="fas fa-photo-video"></i> Photos Identified <span>${act.photosIdentified ?? '—'}</span></li>
    <li><i class="fas fa-user-friends"></i> Connections Found <span>${act.connectionsFound ?? '—'}</span></li>
    <li><i class="fas fa-map-pin"></i> Locations Detected <span>${act.locationsDetected ?? '—'}</span></li>
  `;

  // Risk
  const rl = document.getElementById('riskList');
  rl.innerHTML = Object.entries(risk).map(([k, v]) =>
    `<li><span class="risk-label">${k}</span><span class="risk-badge ${v.level}">${v.label}</span></li>`
  ).join('');
}

/* ── DETAIL CONTENT ── */
function renderDetailContent(data) {
  const container = document.getElementById('detailContent');
  const sections = data.detailedInfo || [];
  if (!sections.length) { container.innerHTML = '<p class="empty-small">No se encontró información detallada.</p>'; return; }

  container.innerHTML = sections.map(s => `
    <div class="detail-section">
      <h4><i class="${s.icon || 'fas fa-info-circle'}"></i> ${s.title}</h4>
      ${(s.rows || []).map(r => `
        <div class="detail-row">
          <span class="detail-key">${r.key}:</span>
          <span class="detail-val">${Array.isArray(r.value) ? r.value.map(v => `<span class="detail-tag">${v}</span>`).join('') : r.value}</span>
        </div>`).join('')}
    </div>`).join('');
}

/* ── LOCATIONS ── */
function renderLocations(data) {
  const locs = data.locations || [];
  const list = document.getElementById('locationList');
  if (!locs.length) { list.innerHTML = '<li class="empty-small">—</li>'; return; }
  const colors = ['var(--accent2)', '#00c851', '#ffbb33', '#ff4444'];
  list.innerHTML = locs.slice(0, 5).map((l, i) => `
    <li class="location-item">
      <div class="loc-name"><span>${l.name}</span><strong>${l.confidence}%</strong></div>
      <div class="loc-bar"><div class="loc-fill" style="width:${l.confidence}%;background:${colors[i] || 'var(--accent)'}"></div></div>
    </li>`).join('');
}

/* ── ASSOCIATIONS ── */
function renderAssociations(data) {
  const assocs = data.associations || [];
  const list = document.getElementById('assocList');
  if (!assocs.length) { list.innerHTML = '<li class="empty-small">—</li>'; return; }
  list.innerHTML = assocs.slice(0, 4).map(a => `
    <li class="assoc-item">
      <div class="assoc-avatar"><i class="fas fa-user"></i></div>
      <div class="assoc-info">
        <div class="assoc-name">${a.name}</div>
        <div class="assoc-role">${a.role || ''}</div>
      </div>
      <span class="assoc-pct">${a.confidence}%</span>
    </li>`).join('');
}

/* ── DATA SOURCES DONUT ── */
function renderDataSources(data) {
  const sources = data.dataSources || {};
  const sl = document.getElementById('sourcesList');
  sl.innerHTML = Object.entries(sources).map(([k, v]) => `<li><span>${k}</span><span>${v}</span></li>`).join('');

  const total = Object.values(sources).reduce((a, b) => a + (b || 0), 0);
  document.getElementById('totalSources').innerHTML = `${total}<br><small>Total Sources</small>`;

  const ctx = document.getElementById('sourcesDonut').getContext('2d');
  if (sourcesChart) sourcesChart.destroy();
  const vals = Object.values(sources);
  if (vals.some(v => v > 0)) {
    sourcesChart = new Chart(ctx, {
      type: 'doughnut',
      data: {
        datasets: [{ data: vals, backgroundColor: ['#1a6bff','#00d4ff','#00c851','#ffbb33','#ff4444'], borderWidth: 0 }]
      },
      options: { responsive: false, plugins: { legend: { display: false } }, cutout: '65%' }
    });
  }
}

/* ── SOCIAL TAB ── */
function renderSocialTab(data) {
  const grid = document.getElementById('profilesGrid');
  const profiles = data.socialProfiles || [];
  if (!profiles.length) { grid.innerHTML = '<p class="empty-state"><i class="fas fa-search"></i>No se encontraron perfiles de redes sociales.</p>'; return; }

  const colorMap = { twitter:'#1da1f2', facebook:'#1877f2', instagram:'#e1306c', linkedin:'#0a66c2', youtube:'#FF0000', reddit:'#FF4500', github:'#333', tiktok:'#010101', telegram:'#0088CC' };
  const iconMap  = { twitter:'fab fa-twitter', facebook:'fab fa-facebook-f', instagram:'fab fa-instagram', linkedin:'fab fa-linkedin-in', youtube:'fab fa-youtube', reddit:'fab fa-reddit-alien', github:'fab fa-github', tiktok:'fab fa-tiktok', telegram:'fab fa-telegram' };

  grid.innerHTML = profiles.map(p => {
    const color = colorMap[p.platform] || '#888';
    const icon  = iconMap[p.platform]  || 'fas fa-globe';
    return `
      <div class="profile-card">
        <div class="profile-card-header">
          <div class="profile-card-icon" style="background:${color}22;color:${color}">
            <i class="${icon}"></i>
          </div>
          <div class="profile-card-info">
            <h4>${p.username || p.platform}</h4>
            <span style="color:${color}">${p.platform.toUpperCase()}</span>
          </div>
        </div>
        <div class="profile-card-detail">
          ${p.bio ? `<p><strong>Bio:</strong> ${p.bio}</p>` : ''}
          ${p.followers != null ? `<p><strong>Seguidores:</strong> ${p.followers.toLocaleString()}</p>` : ''}
          ${p.posts != null ? `<p><strong>Posts:</strong> ${p.posts}</p>` : ''}
          ${p.joined ? `<p><strong>Registrado:</strong> ${p.joined}</p>` : ''}
          ${p.location ? `<p><strong>Ubicación:</strong> ${p.location}</p>` : ''}
          ${(p.tags || []).length ? `<p>${p.tags.map(t => `<span class="detail-tag">${t}</span>`).join('')}</p>` : ''}
        </div>
        ${p.url ? `<a class="profile-card-link" href="${p.url}" target="_blank"><i class="fas fa-external-link-alt"></i> Ver perfil</a>` : ''}
      </div>`;
  }).join('');
}

/* ── LOCATIONS TAB ── */
function renderLocationsTab(data) {
  const container = document.getElementById('locationsContent');
  const locs = data.locations || [];
  if (!locs.length) { container.innerHTML = '<p class="empty-state"><i class="fas fa-map"></i>No se detectaron ubicaciones.</p>'; return; }

  container.innerHTML = `
    <div class="profiles-grid">
      ${locs.map(l => `
        <div class="profile-card">
          <div class="profile-card-header">
            <div class="profile-card-icon" style="background:rgba(26,107,255,0.1);color:var(--accent2)">
              <i class="fas fa-map-marker-alt"></i>
            </div>
            <div class="profile-card-info">
              <h4>${l.name}</h4>
              <span>Confianza: ${l.confidence}%</span>
            </div>
          </div>
          <div class="profile-card-detail">
            ${l.source ? `<p><strong>Fuente:</strong> ${l.source}</p>` : ''}
            ${l.date   ? `<p><strong>Fecha:</strong> ${l.date}</p>` : ''}
            ${l.context? `<p>${l.context}</p>` : ''}
          </div>
        </div>`).join('')}
    </div>`;
}

/* ── RELATIONSHIPS TAB ── */
function renderRelationshipsTab(data) {
  const container = document.getElementById('relationshipsContent');
  const assocs = data.associations || [];
  if (!assocs.length) { container.innerHTML = '<p class="empty-state"><i class="fas fa-user-friends"></i>No se encontraron relaciones.</p>'; return; }

  container.innerHTML = `
    <div class="profiles-grid">
      ${assocs.map(a => `
        <div class="profile-card">
          <div class="profile-card-header">
            <div class="profile-card-icon" style="background:rgba(0,212,255,0.1);color:var(--accent2)">
              <i class="fas fa-user"></i>
            </div>
            <div class="profile-card-info">
              <h4>${a.name}</h4>
              <span>${a.role || 'Contacto'}</span>
            </div>
          </div>
          <div class="profile-card-detail">
            ${a.relationship ? `<p><strong>Relación:</strong> ${a.relationship}</p>` : ''}
            ${a.source       ? `<p><strong>Fuente:</strong> ${a.source}</p>` : ''}
            ${a.notes        ? `<p>${a.notes}</p>` : ''}
          </div>
        </div>`).join('')}
    </div>`;
}

/* ── TIMELINE TAB ── */
function renderTimelineTab(data) {
  const container = document.getElementById('timelineContent');
  const events = data.timeline || [];
  if (!events.length) { container.innerHTML = '<p class="empty-state"><i class="fas fa-history"></i>No se encontró actividad en la línea de tiempo.</p>'; return; }

  container.innerHTML = `
    <div class="timeline-list">
      ${events.map(e => `
        <div class="timeline-item">
          <div class="timeline-dot"></div>
          <time>${e.date || ''}</time>
          <h4>${e.title}</h4>
          <p>${e.description || ''}</p>
          ${e.source ? `<span class="detail-tag">${e.source}</span>` : ''}
        </div>`).join('')}
    </div>`;
}

/* ── DOCUMENTS TAB ── */
function renderDocumentsTab(data) {
  const container = document.getElementById('documentsContent');
  const docs = data.documents || [];
  if (!docs.length) { container.innerHTML = '<p class="empty-state"><i class="fas fa-folder-open"></i>No se encontraron documentos ni artículos.</p>'; return; }

  container.innerHTML = `
    <div class="profiles-grid">
      ${docs.map(d => `
        <div class="profile-card">
          <div class="profile-card-header">
            <div class="profile-card-icon" style="background:rgba(0,200,81,0.1);color:var(--success)">
              <i class="${d.type === 'article' ? 'fas fa-newspaper' : 'fas fa-file-alt'}"></i>
            </div>
            <div class="profile-card-info">
              <h4>${d.title}</h4>
              <span>${d.type?.toUpperCase() || 'DOCUMENTO'} · ${d.date || ''}</span>
            </div>
          </div>
          <div class="profile-card-detail">
            ${d.summary  ? `<p>${d.summary}</p>` : ''}
            ${d.source   ? `<p><strong>Fuente:</strong> ${d.source}</p>` : ''}
          </div>
          ${d.url ? `<a class="profile-card-link" href="${d.url}" target="_blank"><i class="fas fa-external-link-alt"></i> Ver documento</a>` : ''}
        </div>`).join('')}
    </div>`;
}

/* ── BREACH TAB ── */
function renderBreachTab(data) {
  const container = document.getElementById('breachContent');
  const breaches = data.breaches || [];
  if (!breaches.length) { container.innerHTML = '<p class="empty-state"><i class="fas fa-shield-alt"></i>No se encontraron filtraciones de datos.</p>'; return; }

  container.innerHTML = `
    <div class="profiles-grid">
      ${breaches.map(b => `
        <div class="profile-card" style="border-color:rgba(255,68,68,0.3)">
          <div class="profile-card-header">
            <div class="profile-card-icon" style="background:rgba(255,68,68,0.1);color:#ff6b6b">
              <i class="fas fa-exclamation-triangle"></i>
            </div>
            <div class="profile-card-info">
              <h4>${b.name}</h4>
              <span style="color:#ff6b6b">${b.date || ''}</span>
            </div>
          </div>
          <div class="profile-card-detail">
            ${b.description ? `<p>${b.description}</p>` : ''}
            ${b.dataTypes   ? `<p><strong>Datos expuestos:</strong> ${b.dataTypes.join(', ')}</p>` : ''}
            ${b.affected    ? `<p><strong>Afectados:</strong> ${b.affected.toLocaleString()}</p>` : ''}
          </div>
        </div>`).join('')}
    </div>`;
}

/* ═══════════════════════════════════════════════
   PDF GENERATION
═══════════════════════════════════════════════ */
function generatePDF() {
  if (!investigationData) { alert('Realiza una investigación primero.'); return; }
  buildPDF(investigationData, null);
}

function generateChatPDF(chatText) {
  buildPDF(investigationData, chatText);
}

function buildPDF(data, extraChat) {
  const { jsPDF } = window.jspdf;
  const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });

  const W = 210; const MARGIN = 15;
  let y = 0;

  // ── helpers ──
  function addPage() { doc.addPage(); y = 20; }
  function checkY(needed = 10) { if (y + needed > 275) addPage(); }
  function line(color = '#1e3a5f') { doc.setDrawColor(color); doc.setLineWidth(0.3); doc.line(MARGIN, y, W - MARGIN, y); y += 4; }
  function h1(text) { checkY(12); doc.setFontSize(18); doc.setTextColor('#00d4ff'); doc.setFont('helvetica','bold'); doc.text(text, MARGIN, y); y += 8; }
  function h2(text) { checkY(10); doc.setFontSize(13); doc.setTextColor('#1a6bff'); doc.setFont('helvetica','bold'); doc.text(text, MARGIN, y); y += 6; line(); }
  function h3(text) { checkY(8); doc.setFontSize(11); doc.setTextColor('#8899bb'); doc.setFont('helvetica','bold'); doc.text(text, MARGIN, y); y += 5; }
  function bodyText(text, indent = 0) {
    doc.setFontSize(9); doc.setTextColor('#e8edf5'); doc.setFont('helvetica','normal');
    const lines = doc.splitTextToSize(text, W - MARGIN * 2 - indent);
    checkY(lines.length * 4.5);
    doc.text(lines, MARGIN + indent, y);
    y += lines.length * 4.5;
  }
  function kvRow(key, val) {
    checkY(5);
    doc.setFontSize(9); doc.setFont('helvetica','bold'); doc.setTextColor('#8899bb');
    doc.text(key + ':', MARGIN + 2, y);
    doc.setFont('helvetica','normal'); doc.setTextColor('#e8edf5');
    const lines = doc.splitTextToSize(String(val), W - MARGIN * 2 - 48);
    doc.text(lines, MARGIN + 50, y);
    y += Math.max(lines.length * 4.5, 5);
  }

  // ── COVER ──
  doc.setFillColor('#0a0e1a'); doc.rect(0, 0, W, 297, 'F');
  doc.setFillColor('#0d1224'); doc.rect(0, 0, W, 60, 'F');
  doc.setFontSize(22); doc.setTextColor('#00d4ff'); doc.setFont('helvetica','bold');
  doc.text('OSINT INTELLIGENCE REPORT', W / 2, 25, { align: 'center' });
  doc.setFontSize(12); doc.setTextColor('#8899bb');
  doc.text('Confidential — For authorized use only', W / 2, 34, { align: 'center' });
  y = 45;
  const info = data.identityInfo || {};
  doc.setFontSize(16); doc.setTextColor('#e8edf5'); doc.setFont('helvetica','bold');
  doc.text(info.fullName || 'Unknown Subject', W / 2, y, { align: 'center' });
  y += 8;
  doc.setFontSize(10); doc.setTextColor('#8899bb'); doc.setFont('helvetica','normal');
  doc.text(`Generated: ${new Date().toLocaleString('es-ES')}  |  Confidence: ${info.confidenceScore || 0}%`, W / 2, y, { align: 'center' });
  y += 16;

  // ── IDENTITY ──
  h2('1. IDENTITY INFORMATION');
  if (info.fullName)        kvRow('Full Name',        info.fullName);
  if (info.location)        kvRow('Location',         info.location);
  if (info.ageRange)        kvRow('Age Range',        info.ageRange);
  if (info.jobTitle)        kvRow('Job Title',        info.jobTitle);
  if (info.company)         kvRow('Company',          info.company);
  if (info.emails?.length)  kvRow('Emails',           info.emails.join(', '));
  if (info.phones?.length)  kvRow('Phones',           info.phones.join(', '));
  y += 4;

  // ── SOCIAL ──
  const profiles = data.socialProfiles || [];
  if (profiles.length) {
    h2('2. SOCIAL MEDIA PROFILES');
    profiles.forEach(p => {
      h3(`${p.platform.toUpperCase()} — ${p.username || ''}`);
      if (p.bio)       bodyText('Bio: ' + p.bio, 4);
      if (p.followers) kvRow('Followers', p.followers.toLocaleString());
      if (p.url)       kvRow('URL', p.url);
      y += 2;
    });
  }

  // ── RISK ──
  const risk = data.riskIndicators || {};
  if (Object.keys(risk).length) {
    h2('3. RISK INDICATORS');
    Object.entries(risk).forEach(([k, v]) => kvRow(k, v.label));
    y += 4;
  }

  // ── BREACHES ──
  const breaches = data.breaches || [];
  if (breaches.length) {
    h2('4. DATA BREACHES');
    breaches.forEach(b => {
      h3(b.name + (b.date ? ' (' + b.date + ')' : ''));
      if (b.description) bodyText(b.description, 4);
      if (b.dataTypes)   kvRow('Data Exposed', b.dataTypes.join(', '));
      if (b.affected)    kvRow('Affected', b.affected.toLocaleString());
      y += 2;
    });
  }

  // ── LOCATIONS ──
  const locs = data.locations || [];
  if (locs.length) {
    h2('5. POTENTIAL LOCATIONS');
    locs.forEach(l => kvRow(l.name, `${l.confidence}% confidence${l.source ? ' — ' + l.source : ''}`));
    y += 4;
  }

  // ── DOCS ──
  const docs = data.documents || [];
  if (docs.length) {
    h2('6. DOCUMENTS & ARTICLES');
    docs.forEach(d => {
      h3(d.title);
      if (d.summary) bodyText(d.summary, 4);
      if (d.source)  kvRow('Source', d.source);
      if (d.url)     kvRow('URL', d.url);
      y += 2;
    });
  }

  // ── ASSOCIATIONS ──
  const assocs = data.associations || [];
  if (assocs.length) {
    h2('7. ASSOCIATIONS & RELATIONSHIPS');
    assocs.forEach(a => { kvRow(a.name, `${a.role || ''} · ${a.confidence}% confidence`); });
    y += 4;
  }

  // ── CHAT ANALYSIS ──
  if (extraChat) {
    addPage();
    h2('8. AI ANALYST RESPONSE');
    bodyText(extraChat.replace(/<[^>]*>/g, '').replace(/&amp;/g,'&'));
    y += 4;
  }

  // ── TIMELINE ──
  const timeline = data.timeline || [];
  if (timeline.length) {
    checkY(20);
    h2('9. ACTIVITY TIMELINE');
    timeline.forEach(e => {
      h3((e.date || '') + ' — ' + e.title);
      if (e.description) bodyText(e.description, 4);
      y += 2;
    });
  }

  // ── FOOTER on each page ──
  const pages = doc.getNumberOfPages();
  for (let i = 1; i <= pages; i++) {
    doc.setPage(i);
    doc.setFontSize(8); doc.setTextColor('#4a6080');
    doc.text(`OSINT Intelligence Suite — Confidential — Page ${i}/${pages}`, W / 2, 292, { align: 'center' });
    doc.setDrawColor('#1e3a5f'); doc.setLineWidth(0.2); doc.line(MARGIN, 288, W - MARGIN, 288);
  }

  const name = (data.identityInfo?.fullName || 'report').replace(/\s+/g, '_');
  doc.save(`OSINT_Report_${name}_${Date.now()}.pdf`);
}
