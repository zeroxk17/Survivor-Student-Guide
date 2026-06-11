const API = '/restaurantes';

// DOM
const viewHome   = document.getElementById('view-home');
const viewDetail = document.getElementById('view-detail');

const homeStatus       = document.getElementById('home-status');
const restaurantsGrid  = document.getElementById('restaurants-grid');

const detailStatus     = document.getElementById('detail-status');
const restaurantDetail = document.getElementById('restaurant-detail');

const filterBtns        = document.querySelectorAll('.filter-btn');
const btnBack           = document.getElementById('btn-back');
const btnAddRestaurant  = document.getElementById('btn-add-restaurant');

const modalOverlay        = document.getElementById('modal-overlay');
const btnModalClose       = document.getElementById('btn-modal-close');
const btnCancelRestaurant = document.getElementById('btn-cancel-restaurant');
const formRestaurant      = document.getElementById('form-restaurant');
const formRestaurantError = document.getElementById('form-restaurant-error');

// Estado
let currentFilter       = '';
let currentRestaurantId = null;

// --- Mapa ---

const CAMPUS_COORDS = { lat: 21.152389, lng: -101.711806 };

const campusIcon = L.divIcon({
  className: 'map-marker-campus',
  html: '<div style="width:18px;height:18px;border-radius:50%;background:#2C3E50;border:3px solid #fff;box-shadow:0 0 0 2px #2C3E50"></div>',
  iconSize: [18, 18],
  iconAnchor: [9, 9],
});

const restaurantIcon = L.divIcon({
  className: 'map-marker-restaurant',
  html: '<div style="width:16px;height:16px;border-radius:50%;background:#E8602C;border:3px solid #fff;box-shadow:0 0 0 2px #E8602C"></div>',
  iconSize: [16, 16],
  iconAnchor: [8, 8],
});

const map = L.map('map').setView([CAMPUS_COORDS.lat, CAMPUS_COORDS.lng], 14);

L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
  attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
  maxZoom: 19,
}).addTo(map);

L.marker([CAMPUS_COORDS.lat, CAMPUS_COORDS.lng], { icon: campusIcon })
  .addTo(map)
  .bindPopup('<div class="map-popup-title">🏫 La Salle Bajío Campestre</div>');

// Botón para recentrar el mapa en el campus
const RecenterControl = L.Control.extend({
  options: { position: 'topleft' },
  onAdd: function (mapInstance) {
    const container = L.DomUtil.create('div', 'leaflet-bar leaflet-control map-recenter-control');
    const button = L.DomUtil.create('a', 'map-recenter-btn', container);
    button.innerHTML = '🎯';
    button.href = '#';
    button.title = 'Centrar mapa en el campus';
    L.DomEvent.on(button, 'click', (e) => {
      L.DomEvent.preventDefault(e);
      L.DomEvent.stopPropagation(e);
      mapInstance.setView([CAMPUS_COORDS.lat, CAMPUS_COORDS.lng], 14);
    });
    return container;
  },
});

map.addControl(new RecenterControl());

let restaurantMarkers = L.layerGroup().addTo(map);

function renderMapMarkers(list) {
  restaurantMarkers.clearLayers();

  (list || []).forEach(r => {
    if (!r.coordenadas) return;
    const { lat, lng } = r.coordenadas;
    if (typeof lat !== 'number' || typeof lng !== 'number') return;

    const marker = L.marker([lat, lng], { icon: restaurantIcon }).addTo(restaurantMarkers);
    const popupEl = document.createElement('div');
    popupEl.innerHTML = `
      <div class="map-popup-title">${escHtml(r.nombre)}</div>
      <div>${escHtml(r.tipo_comida)} · ${escHtml(r.precio)} · 📍 ${r.distancia} km</div>
      <div class="map-popup-hours">🕐 ${escHtml(r.horario_atencion)}</div>
      <a href="#" class="map-popup-link">Ver detalles →</a>`;
    popupEl.querySelector('.map-popup-link').addEventListener('click', (e) => {
      e.preventDefault();
      map.closePopup();
      showDetail(r._id);
    });
    marker.bindPopup(popupEl);
  });
}

// --- Navegación ---

function showHome() {
  viewHome.classList.remove('hidden');
  viewDetail.classList.add('hidden');
  currentRestaurantId = null;
  setTimeout(() => map.invalidateSize(), 0);
}

function showDetail(restaurantId) {
  viewHome.classList.add('hidden');
  viewDetail.classList.remove('hidden');
  currentRestaurantId = restaurantId;
  loadDetail(restaurantId);
}

// --- Listado ---

async function loadRestaurants(precio = '') {
  setHomeLoading();
  try {
    const url = precio ? `${API}?precio=${encodeURIComponent(precio)}` : API;
    const res  = await fetch(url);
    const json = await res.json();

    if (!res.ok || !json.success) {
      throw new Error(json.message || 'Error al cargar restaurantes');
    }

    renderRestaurants(json.data);
  } catch (err) {
    setHomeError(err.message);
  }
}

function setHomeLoading() {
  homeStatus.innerHTML = `
    <div class="loading-box">
      <div class="spinner"></div>
      <p>Cargando restaurantes…</p>
    </div>`;
  homeStatus.classList.remove('hidden');
  restaurantsGrid.innerHTML = '';
}

function setHomeError(msg) {
  homeStatus.innerHTML = `<p>⚠️ ${msg}</p>`;
  homeStatus.classList.remove('hidden');
}

function renderRestaurants(list) {
  homeStatus.classList.add('hidden');

  if (!list || list.length === 0) {
    homeStatus.innerHTML = '<p>No se encontraron restaurantes para este filtro.</p>';
    homeStatus.classList.remove('hidden');
    restaurantsGrid.innerHTML = '';
    renderMapMarkers([]);
    return;
  }

  renderMapMarkers(list);
  restaurantsGrid.innerHTML = list.map(r => cardHTML(r)).join('');

  restaurantsGrid.querySelectorAll('.restaurant-card').forEach(card => {
    card.addEventListener('click', () => showDetail(card.dataset.id));
  });
}

function cardHTML(r) {
  const priceClass = { '$': 'price-1', '$$': 'price-2', '$$$': 'price-3' }[r.precio] || 'price-1';
  const imgSection = r.imagen_restaurante
    ? `<img class="card-img" src="${escHtml(r.imagen_restaurante)}" alt="${escHtml(r.nombre)}" loading="lazy" onerror="this.style.display='none';this.nextElementSibling.style.display='flex'">`
    : '';
  const placeholder = `<div class="card-img-placeholder" ${r.imagen_restaurante ? 'style="display:none"' : ''}>🍽️</div>`;

  return `
    <article class="restaurant-card" data-id="${r._id}" role="button" tabindex="0" aria-label="Ver ${escHtml(r.nombre)}">
      <div class="card-img-wrap">
        ${imgSection}
        ${placeholder}
        <span class="badge-price ${priceClass}">${escHtml(r.precio)}</span>
        <span class="card-type-chip">${escHtml(r.tipo_comida)}</span>
      </div>
      <div class="card-body">
        <div class="card-header">
          <h2 class="card-name">${escHtml(r.nombre)}</h2>
        </div>
        <div class="card-meta">
          <span class="card-meta-item">📍 ${r.distancia} km</span>
          <span class="card-meta-item">🕐 ${escHtml(r.horario_atencion)}</span>
        </div>
      </div>
      <div class="card-footer">
        <button class="btn btn-ghost btn-sm">Ver detalles →</button>
      </div>
    </article>`;
}

let detailMap = null;

function renderDetailMap(r) {
  if (detailMap) {
    detailMap.remove();
    detailMap = null;
  }

  if (!r.coordenadas) return;
  const { lat, lng } = r.coordenadas;
  if (typeof lat !== 'number' || typeof lng !== 'number') return;

  detailMap = L.map('detail-map').fitBounds(
    [[lat, lng], [CAMPUS_COORDS.lat, CAMPUS_COORDS.lng]],
    { padding: [30, 30] }
  );

  L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
    attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
    maxZoom: 19,
  }).addTo(detailMap);

  L.marker([CAMPUS_COORDS.lat, CAMPUS_COORDS.lng], { icon: campusIcon })
    .addTo(detailMap)
    .bindPopup('<div class="map-popup-title">🏫 La Salle Bajío Campestre</div>');

  L.marker([lat, lng], { icon: restaurantIcon })
    .addTo(detailMap)
    .bindPopup(`<div class="map-popup-title">${escHtml(r.nombre)}</div>`)
    .openPopup();

  setTimeout(() => detailMap.invalidateSize(), 0);
}

// --- Detalle ---

async function loadDetail(id) {
  setDetailLoading();
  try {
    const [resRest, resReviews] = await Promise.all([
      fetch(`${API}/${id}`),
      fetch(`${API}/${id}/resenas`),
    ]);

    const jsonRest    = await resRest.json();
    const jsonReviews = await resReviews.json();

    if (!resRest.ok || !jsonRest.success) {
      throw new Error(jsonRest.message || 'Restaurante no encontrado');
    }

    const reviews = jsonReviews.success ? jsonReviews.data : [];
    renderDetail(jsonRest.data, reviews);
  } catch (err) {
    setDetailError(err.message);
  }
}

function setDetailLoading() {
  detailStatus.innerHTML = `
    <div class="loading-box">
      <div class="spinner"></div>
      <p>Cargando información…</p>
    </div>`;
  detailStatus.classList.remove('hidden');
  restaurantDetail.innerHTML = '';
}

function setDetailError(msg) {
  detailStatus.innerHTML = `<p>⚠️ ${msg}</p>`;
  detailStatus.classList.remove('hidden');
  restaurantDetail.innerHTML = '';
}

function renderDetail(r, reviews) {
  detailStatus.classList.add('hidden');

  const mapURL = `https://www.google.com/maps?q=${r.coordenadas.lat},${r.coordenadas.lng}`;

  const menuHTML = r.menu && r.menu.length > 0
    ? r.menu.map(item => `
        <div class="menu-item">
          <div class="menu-item-info">
            <p class="menu-item-name">${escHtml(item.platillo)}</p>
            ${item.descripcion ? `<p class="menu-item-desc">${escHtml(item.descripcion)}</p>` : ''}
          </div>
          <span class="menu-item-price">$${item.precio_platillo}</span>
        </div>`).join('')
    : '<p class="empty-menu">Este restaurante aún no tiene menú registrado.</p>';

  const reviewsHTML = reviews.length > 0
    ? reviews.map(rv => `
        <div class="review-item">
          <div class="review-header">
            <span class="review-user">👤 ${escHtml(rv.usuario)}</span>
            <span class="review-date">${formatDate(rv.fecha)}</span>
          </div>
          <p class="review-comment">${escHtml(rv.comentario)}</p>
        </div>`).join('')
    : '<div class="empty-reviews">Sé el primero en dejar una reseña 🌟</div>';

  restaurantDetail.innerHTML = `
    <div class="detail-hero">
      <img class="detail-hero-img"
           src="${escHtml(r.imagen_restaurante)}"
           alt="${escHtml(r.nombre)}"
           onerror="this.style.opacity=0">
      <div class="detail-hero-overlay">
        <h2 class="detail-name">${escHtml(r.nombre)}</h2>
        <div class="detail-badges">
          <span class="badge badge-accent">${escHtml(r.precio)}</span>
          <span class="badge">${escHtml(r.tipo_comida)}</span>
          <span class="badge">📍 ${r.distancia} km</span>
        </div>
      </div>
    </div>

    <div class="detail-grid">
      <div class="detail-card">
        <h3 class="section-title">ℹ️ Información</h3>
        <ul class="info-list">
          <li>
            <span class="info-icon">🕐</span>
            <div>
              <span class="info-label">Horario</span>
              ${escHtml(r.horario_atencion)}
            </div>
          </li>
          <li>
            <span class="info-icon">🍽️</span>
            <div>
              <span class="info-label">Tipo de comida</span>
              ${escHtml(r.tipo_comida)}
            </div>
          </li>
          <li>
            <span class="info-icon">💰</span>
            <div>
              <span class="info-label">Rango de precio</span>
              ${escHtml(r.precio)}
            </div>
          </li>
          <li>
            <span class="info-icon">📍</span>
            <div>
              <span class="info-label">Distancia</span>
              ${r.distancia} km del campus
            </div>
          </li>
          <li>
            <span class="info-icon">🗺️</span>
            <div>
              <span class="info-label">Ubicación</span>
              <a class="map-link" href="${mapURL}" target="_blank" rel="noopener">
                Ver en Google Maps ↗
              </a>
            </div>
          </li>
        </ul>
      </div>

      <div class="detail-card">
        <h3 class="section-title">📋 Menú</h3>
        <div class="menu-list">${menuHTML}</div>
      </div>

      <div class="detail-card detail-card-full">
        <h3 class="section-title">🗺️ Ubicación</h3>
        <div id="detail-map" class="map-container"></div>
        <p class="map-caption">
          <span class="map-legend-item"><span class="map-legend-dot map-legend-campus"></span> Campus La Salle Bajío Campestre</span>
          <span class="map-legend-item"><span class="map-legend-dot map-legend-restaurant"></span> ${escHtml(r.nombre)}</span>
        </p>
      </div>

      <div class="detail-card detail-card-full">
        <h3 class="section-title">💬 Comentarios del estudiante
          <span style="margin-left:auto;font-size:.8rem;font-weight:400;color:var(--text-muted)">
            ${reviews.length} reseña${reviews.length !== 1 ? 's' : ''}
          </span>
        </h3>
        <div class="reviews-list" id="reviews-container">${reviewsHTML}</div>

        <div class="review-form-box">
          <p class="review-form-title">✍️ Dejar una reseña</p>
          <form id="form-review" style="display:flex;flex-direction:column;gap:.75rem">
            <div class="form-group">
              <label class="form-label" for="inp-usuario">Tu nombre *</label>
              <input class="form-input" id="inp-usuario" type="text"
                     placeholder="Ej: Juan Pérez" required maxlength="80" />
            </div>
            <div class="form-group">
              <label class="form-label" for="inp-comentario">Comentario *</label>
              <textarea class="form-textarea" id="inp-comentario"
                        placeholder="¿Qué te pareció el lugar?" required maxlength="500"></textarea>
            </div>
            <div id="review-form-feedback" class="hidden"></div>
            <div class="form-actions">
              <button type="submit" class="btn btn-primary" id="btn-submit-review">
                Publicar reseña
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>`;

  renderDetailMap(r);

  document.getElementById('form-review').addEventListener('submit', async (e) => {
    e.preventDefault();
    const usuario    = document.getElementById('inp-usuario').value.trim();
    const comentario = document.getElementById('inp-comentario').value.trim();
    const feedback   = document.getElementById('review-form-feedback');
    const submitBtn  = document.getElementById('btn-submit-review');

    if (!usuario || !comentario) {
      showFeedback(feedback, 'error', 'Completa todos los campos antes de publicar.');
      return;
    }

    submitBtn.disabled = true;
    submitBtn.textContent = 'Publicando…';

    try {
      const res  = await fetch(`${API}/${currentRestaurantId}/resenas`, {
        method:  'POST',
        headers: { 'Content-Type': 'application/json' },
        body:    JSON.stringify({ usuario, comentario }),
      });
      const json = await res.json();

      if (!res.ok || !json.success) {
        const msgs = json.errores ? json.errores.join(', ') : (json.message || 'Error al publicar');
        throw new Error(msgs);
      }

      showFeedback(feedback, 'success', '¡Reseña publicada correctamente!');
      e.target.reset();
      prependReview(json.data);
    } catch (err) {
      showFeedback(feedback, 'error', err.message);
    } finally {
      submitBtn.disabled = false;
      submitBtn.textContent = 'Publicar reseña';
    }
  });
}

function prependReview(rv) {
  const container = document.getElementById('reviews-container');
  const empty = container.querySelector('.empty-reviews');
  if (empty) empty.remove();

  const div = document.createElement('div');
  div.className = 'review-item';
  div.style.animation = 'modal-in .3s ease';
  div.innerHTML = `
    <div class="review-header">
      <span class="review-user">👤 ${escHtml(rv.usuario)}</span>
      <span class="review-date">${formatDate(rv.fecha)}</span>
    </div>
    <p class="review-comment">${escHtml(rv.comentario)}</p>`;
  container.prepend(div);
}

// --- Modal agregar restaurante ---

function openModal()  { modalOverlay.classList.remove('hidden'); }
function closeModal() {
  modalOverlay.classList.add('hidden');
  formRestaurant.reset();
  hideEl(formRestaurantError);
}

formRestaurant.addEventListener('submit', async (e) => {
  e.preventDefault();
  hideEl(formRestaurantError);

  const submitBtn = document.getElementById('btn-submit-restaurant');
  submitBtn.disabled = true;
  submitBtn.textContent = 'Guardando…';

  const body = {
    nombre:             document.getElementById('inp-nombre').value.trim(),
    tipo_comida:        document.getElementById('inp-tipo').value.trim(),
    precio:             document.getElementById('inp-precio').value,
    distancia:          parseFloat(document.getElementById('inp-distancia').value),
    horario_atencion:   document.getElementById('inp-horario').value.trim(),
    coordenadas: {
      lat: parseFloat(document.getElementById('inp-lat').value),
      lng: parseFloat(document.getElementById('inp-lng').value),
    },
    imagen_restaurante: document.getElementById('inp-imagen').value.trim(),
  };

  try {
    const res  = await fetch(API, {
      method:  'POST',
      headers: { 'Content-Type': 'application/json' },
      body:    JSON.stringify(body),
    });
    const json = await res.json();

    if (!res.ok || !json.success) {
      const msg = json.errores ? json.errores.join('\n') : (json.message || 'Error al guardar');
      throw new Error(msg);
    }

    closeModal();
    loadRestaurants(currentFilter);
  } catch (err) {
    showEl(formRestaurantError);
    formRestaurantError.textContent = err.message;
  } finally {
    submitBtn.disabled = false;
    submitBtn.textContent = 'Guardar restaurante';
  }
});

// --- Filtros ---

filterBtns.forEach(btn => {
  btn.addEventListener('click', () => {
    filterBtns.forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    currentFilter = btn.dataset.precio;
    loadRestaurants(currentFilter);
  });
});

// --- Eventos globales ---

btnBack.addEventListener('click', () => {
  showHome();
  loadRestaurants(currentFilter);
});

document.getElementById('brand-home-1').addEventListener('click', () => {
  currentFilter = '';
  filterBtns.forEach(b => b.classList.toggle('active', b.dataset.precio === ''));
  showHome();
  loadRestaurants(currentFilter);
});

document.getElementById('brand-home-2').addEventListener('click', () => {
  currentFilter = '';
  filterBtns.forEach(b => b.classList.toggle('active', b.dataset.precio === ''));
  showHome();
  loadRestaurants(currentFilter);
});

btnAddRestaurant.addEventListener('click', openModal);
btnModalClose.addEventListener('click', closeModal);
btnCancelRestaurant.addEventListener('click', closeModal);

modalOverlay.addEventListener('click', (e) => {
  if (e.target === modalOverlay) closeModal();
});

document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') closeModal();
  if (e.key === 'Enter' && e.target.classList.contains('restaurant-card')) {
    showDetail(e.target.dataset.id);
  }
});

// --- Utilidades ---

function escHtml(str) {
  if (str == null) return '';
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function formatDate(iso) {
  if (!iso) return '';
  try {
    return new Intl.DateTimeFormat('es-MX', {
      day: '2-digit', month: 'short', year: 'numeric',
    }).format(new Date(iso));
  } catch { return iso; }
}

function showFeedback(el, type, msg) {
  el.className = type === 'success' ? 'form-success' : 'form-error';
  el.textContent = msg;
  el.classList.remove('hidden');
  setTimeout(() => el.classList.add('hidden'), 5000);
}

function showEl(el) { el.classList.remove('hidden'); }
function hideEl(el) { el.classList.add('hidden'); }

// --- Init ---

loadRestaurants();
