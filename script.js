// ===== ATELIER BRERA HAIR & SPA - MAIN JAVASCRIPT =====

// --- STATE ---
const state = {
  salon: null,
  services: null,
  staff: null,
  reviews: null,
  booking: {
    currentStep: 1,
    serviceId: null,
    staffId: null,
    date: null,
    time: null,
    clientName: '',
    clientPhone: '',
    clientEmail: '',
    clientNotes: ''
  }
};

// --- DOM ELEMENTS ---
const els = {};

// --- INIT ---
document.addEventListener('DOMContentLoaded', async () => {
  cacheElements();
  await loadAllData();
  renderAll();
  initBookingFlow();
  initLazyImages();
  initSmoothScroll();
  setMinBookingDate();
});

function cacheElements() {
  els.heroTitle = document.querySelector('[data-hero-title]');
  els.heroSubtitle = document.querySelector('[data-hero-subtitle]');
  els.aboutText = document.querySelector('[data-about-text]');
  els.servicesContainer = document.getElementById('services-container');
  els.staffGrid = document.getElementById('staff-grid');
  els.reviewsGrid = document.getElementById('reviews-grid');
  els.bookingForm = document.getElementById('booking-form');
  els.serviceOptions = document.getElementById('service-options');
  els.staffOptions = document.getElementById('staff-options');
  els.bookingDate = document.getElementById('booking-date');
  els.timeSlots = document.getElementById('time-slots');
  els.dateError = document.getElementById('date-error');
  els.timeError = document.getElementById('time-error');
  els.clientName = document.getElementById('client-name');
  els.clientPhone = document.getElementById('client-phone');
  els.clientEmail = document.getElementById('client-email');
  els.clientNotes = document.getElementById('client-notes');
  els.bookingSummary = document.getElementById('booking-summary');
  els.summaryService = document.getElementById('summary-service');
  els.summaryStaff = document.getElementById('summary-staff');
  els.summaryDate = document.getElementById('summary-date');
  els.summaryTime = document.getElementById('summary-time');
  els.summaryDuration = document.getElementById('summary-duration');
  els.summaryPrice = document.getElementById('summary-price');
  els.btnPrev = document.querySelector('.btn-prev');
  els.btnNext = document.querySelector('.btn-next');
  els.btnSubmit = document.querySelector('.btn-submit');
  els.footerName = document.querySelector('[data-footer-name]');
  els.footerAddress = document.querySelector('[data-footer-address]');
  els.footerPhone = document.querySelector('[data-footer-phone]');
  els.footerEmail = document.querySelector('[data-footer-email]');
  els.hoursList = document.getElementById('hours-list');
  els.successModal = document.getElementById('success-modal');
  els.modalClientName = document.getElementById('modal-client-name');
  els.modalClientPhone = document.getElementById('modal-client-phone');
  els.modalDetails = document.getElementById('modal-details');
  els.modalClose = document.querySelector('.modal-close');
  els.modalOverlay = document.querySelector('.modal-overlay');
}

// --- DEFAULT DATA (FALLBACK) ---
const MOCK_DATA = {
  salon: {
    "name": "Atelier Brera Hair & Spa",
    "slogan": "Il tuo stile, senza attese.",
    "address": { "full": "Via Fiori Chiari 28, 20121 Milano (MI)" },
    "phone": "+39 02 5550 1984",
    "email": "info@atelierbrera-fake.it",
    "hours": {
      "monday": { "open": false },
      "tuesday": { "open": true, "start": "09:00", "end": "19:30" },
      "wednesday": { "open": true, "start": "09:00", "end": "19:30" },
      "thursday": { "open": true, "start": "09:00", "end": "19:30" },
      "friday": { "open": true, "start": "09:00", "end": "19:30" },
      "saturday": { "open": true, "start": "08:30", "end": "18:00" },
      "sunday": { "open": false }
    },
    "hero": {
      "title": "Dimentica le attese al telefono. Prenota il tuo momento di bellezza in 30 secondi.",
      "subtitle": "Scegli il trattamento, il tuo stilista preferito e l'orario più comodo per te. Conferma immediata via SMS ed email."
    },
    "about": "Nel cuore di Milano, Atelier Brera unisce tecniche di taglio contemporanee e prodotti botanici sostenibili. Crediamo che prendersi cura dei propri capelli debba essere un piacere semplice, fin dal momento della prenotazione."
  },
  services: {
    "categories": [
      {
        "id": "taglio-piega",
        "name": "Taglio & Piega",
        "icon": "✂️",
        "services": [
          { "id": "taglio-donna-piega", "name": "Taglio Donna + Piega", "duration": 60, "price": 55, "description": "Taglio personalizzato + piega professionale inclusa" },
          { "id": "taglio-uomo-shampoo", "name": "Taglio Uomo + Shampoo", "duration": 30, "price": 28, "description": "Taglio maschile moderno con shampoo incluso" },
          { "id": "piega-classica", "name": "Piega Classica / Mossa", "duration": 45, "price": 30, "description": "Piega liscia o mossa a scelta" }
        ]
      },
      {
        "id": "colore-schiariture",
        "name": "Colore & Schiariture",
        "icon": "🎨",
        "services": [
          { "id": "colore-base", "name": "Colore Base (Ricrescita)", "duration": 90, "price": 50, "description": "Copertura ricrescita con colore professionale" },
          { "id": "balayage-tonalizzazione", "name": "Balayage & Tonalizzazione", "duration": 180, "price": 130, "description": "Schiariture naturali effetto sole + tonalizzazione personalizzata" },
          { "id": "gloss-bagno-luce", "name": "Gloss / Bagno di Luce", "duration": 45, "price": 35, "description": "Trattamento lucidante e ravvivante del colore" }
        ]
      },
      {
        "id": "trattamenti-spa",
        "name": "Trattamenti Spa",
        "icon": "💆",
        "services": [
          { "id": "ricostruzione-cheratina", "name": "Ricostruzione alla Cheratina", "duration": 60, "price": 65, "description": "Trattamento rigenerante profondo per capelli danneggiati" },
          { "id": "rituale-cute-detox", "name": "Rituale Cute Detox + Massaggio", "duration": 30, "price": 25, "description": "Purificazione cute + massaggio rilassante" }
        ]
      }
    ]
  },
  staff: {
    "staff": [
      {
        "id": "giulia-marchetti",
        "name": "Giulia Marchetti",
        "role": "Art Director & Founder",
        "photo": "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=400&h=400&fit=crop&crop=face",
        "specialties": ["Tagli geometrici", "Consulenza d'immagine", "Balayage"],
        "services": ["taglio-donna-piega", "piega-classica", "balayage-tonalizzazione"],
        "schedule": {
          "monday": { "available": false },
          "tuesday": { "available": true, "start": "09:00", "end": "19:30" },
          "wednesday": { "available": true, "start": "09:00", "end": "19:30" },
          "thursday": { "available": true, "start": "09:00", "end": "19:30" },
          "friday": { "available": true, "start": "09:00", "end": "19:30" },
          "saturday": { "available": true, "start": "08:30", "end": "18:00" },
          "sunday": { "available": false }
        },
        "bio": "Fondatrice di Atelier Brera, porta avanti una visione di bellezza che unisce tecnica e sostenibilità."
      },
      {
        "id": "lorenzo-conti",
        "name": "Lorenzo Conti",
        "role": "Senior Colorist",
        "photo": "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=400&h=400&fit=crop&crop=face",
        "specialties": ["Biondi freddi", "Correzioni colore", "Tonalizzazioni"],
        "services": ["colore-base", "balayage-tonalizzazione", "gloss-bagno-luce"],
        "schedule": {
          "monday": { "available": false },
          "tuesday": { "available": false },
          "wednesday": { "available": true, "start": "09:00", "end": "19:30" },
          "thursday": { "available": true, "start": "09:00", "end": "19:30" },
          "friday": { "available": true, "start": "09:00", "end": "19:30" },
          "saturday": { "available": true, "start": "08:30", "end": "18:00" },
          "sunday": { "available": false }
        },
        "bio": "Specialista del colore con 15 anni di esperienza internazionale."
      },
      {
        "id": "sofia-de-luca",
        "name": "Sofia De Luca",
        "role": "Stylist & Barber",
        "photo": "https://images.unsplash.com/photo-1580489944761-15a19d654956?w=400&h=400&fit=crop&crop=face",
        "specialties": ["Taglio uomo", "Pieghe volume", "Trattamenti Spa"],
        "services": ["taglio-donna-piega", "taglio-uomo-shampoo", "piega-classica", "ricostruzione-cheratina", "rituale-cute-detox"],
        "schedule": {
          "monday": { "available": false },
          "tuesday": { "available": true, "start": "09:00", "end": "19:30" },
          "wednesday": { "available": false },
          "thursday": { "available": true, "start": "14:00", "end": "19:30" },
          "friday": { "available": true, "start": "14:00", "end": "19:30" },
          "saturday": { "available": true, "start": "08:30", "end": "18:00" },
          "sunday": { "available": false }
        },
        "bio": "Esperta in barbering moderno e trattamenti curativi per capelli e cute."
      }
    ]
  },
  reviews: {
    "reviews": [
      { "id": 1, "author": "Elena R.", "rating": 5, "text": "Prenotare il balayage con Lorenzo è stato facilissimo. Ho scelto l'orario in pausa pranzo e non ho aspettato nemmeno un minuto!", "service": "Balayage & Tonalizzazione", "staff": "Lorenzo Conti" },
      { "id": 2, "author": "Marco T.", "rating": 5, "text": "Finalmente un sito dove vedi subito i prezzi e la durata del taglio. Giulia è una garanzia.", "service": "Taglio Donna + Piega", "staff": "Giulia Marchetti" },
      { "id": 3, "author": "Chiara B.", "rating": 5, "text": "Comodissimo il promemoria su WhatsApp il giorno prima. Salone stupendo e personale super puntuale.", "service": "Colore Base (Ricrescita)", "staff": "Lorenzo Conti" }
    ]
  }
};

// --- DATA LOADING WITH FALLBACK ---
async function loadAllData() {
  try {
    const [salonRes, servicesRes, staffRes, reviewsRes] = await Promise.all([
      fetch('data/salon.json'),
      fetch('data/services.json'),
      fetch('data/staff.json'),
      fetch('data/reviews.json')
    ]);

    if (!salonRes.ok || !servicesRes.ok || !staffRes.ok || !reviewsRes.ok) {
      throw new Error('Un file JSON non è stato trovato, uso fallback');
    }

    state.salon = await salonRes.json();
    state.services = await servicesRes.json();
    state.staff = await staffRes.json();
    state.reviews = await reviewsRes.json();
  } catch (error) {
    console.warn('Uso dati MOCK integrati per evitare errori di caricamento:', error);
    state.salon = MOCK_DATA.salon;
    state.services = MOCK_DATA.services;
    state.staff = MOCK_DATA.staff;
    state.reviews = MOCK_DATA.reviews;
  }
}

function showGlobalError(message) {
  const div = document.createElement('div');
  div.style.cssText = 'position:fixed;top:20px;right:20px;background:#e74c3c;color:white;padding:1rem 1.5rem;border-radius:8px;z-index:9999;box-shadow:0 4px 12px rgba(0,0,0,0.2);';
  div.textContent = message;
  document.body.appendChild(div);
  setTimeout(() => div.remove(), 10000);
}

// --- RENDER FUNCTIONS ---
function renderAll() {
  if (!state.salon || !state.services || !state.staff || !state.reviews) return;

  renderHero();
  renderAbout();
  renderServices();
  renderStaff();
  renderReviews();
  renderFooter();
  populateServiceOptions();
  populateStaffOptions();
}

function renderHero() {
  els.heroTitle.innerHTML = state.salon.hero.title.replace('30 secondi', '<strong>30 secondi</strong>');
  els.heroSubtitle.textContent = state.salon.hero.subtitle;
}

function renderAbout() {
  els.aboutText.textContent = state.salon.about;
}

function renderServices() {
  els.servicesContainer.innerHTML = state.services.categories.map(category => `
    <div class="service-category">
      <h3 class="category-title">${category.icon} ${category.name}</h3>
      <div class="services-grid">
        ${category.services.map(service => `
          <article class="service-card" data-service-id="${service.id}">
            <div class="service-header">
              <h4>${service.name}</h4>
              <span class="service-price">${service.price}€</span>
            </div>
            <p class="service-description">${service.description}</p>
            <div class="service-meta">
              <span class="service-duration">⏱ ${service.duration} min</span>
              <button type="button" class="btn-select-service" data-service-id="${service.id}">Prenota</button>
            </div>
          </article>
        `).join('')}
      </div>
    </div>
  `).join('');

  document.querySelectorAll('.btn-select-service').forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      const serviceId = e.target.dataset.serviceId;
      selectService(serviceId);
      scrollToBooking();
    });
  });

  // Click su card intera
  document.querySelectorAll('.service-card').forEach(card => {
    card.addEventListener('click', () => {
      const serviceId = card.dataset.serviceId;
      selectService(serviceId);
      scrollToBooking();
    });
  });
}

function renderStaff() {
  els.staffGrid.innerHTML = state.staff.staff.map(member => `
    <article class="staff-card" data-staff-id="${member.id}">
      <div class="staff-photo">
        <img src="${member.photo}" alt="${member.name}" loading="lazy">
      </div>
      <div class="staff-info">
        <h4>${member.name}</h4>
        <p class="staff-role">${member.role}</p>
        <p class="staff-bio">${member.bio}</p>
        <div class="staff-specialties">
          ${member.specialties.map(s => `<span class="specialty-tag">${s}</span>`).join('')}
        </div>
        <div class="staff-schedule">
          <small>Disponibile: ${getAvailableDaysLabel(member.schedule)}</small>
        </div>
      </div>
    </article>
  `).join('');
}

function getAvailableDaysLabel(schedule) {
  const daysIt = { monday: 'Lun', tuesday: 'Mar', wednesday: 'Mer', thursday: 'Gio', friday: 'Ven', saturday: 'Sab', sunday: 'Dom' };
  return Object.entries(schedule)
    .filter(([_, v]) => v.available)
    .map(([k]) => daysIt[k])
    .join(', ');
}

function renderReviews() {
  els.reviewsGrid.innerHTML = state.reviews.reviews.map(review => `
    <article class="review-card">
      <div class="review-stars">${'★'.repeat(review.rating)}${'☆'.repeat(5 - review.rating)}</div>
      <p class="review-text">"${review.text}"</p>
      <div class="review-meta">
        <strong>${review.author}</strong>
        <span>· ${review.service} con ${review.staff}</span>
      </div>
    </article>
  `).join('');
}

function renderFooter() {
  els.footerName.textContent = state.salon.name;
  els.footerAddress.textContent = state.salon.address.full;
  els.footerPhone.textContent = state.salon.phone;
  els.footerPhone.href = `tel:${state.salon.phone.replace(/\s/g, '')}`;
  els.footerEmail.textContent = state.salon.email;
  els.footerEmail.href = `mailto:${state.salon.email}`;

  const daysIt = {
    monday: 'Lunedì', tuesday: 'Martedì', wednesday: 'Mercoledì',
    thursday: 'Giovedì', friday: 'Venerdì', saturday: 'Sabato', sunday: 'Domenica'
  };

  els.hoursList.innerHTML = Object.entries(state.salon.hours).map(([day, hours]) => `
    <li>
      <span>${daysIt[day]}:</span>
      <span>${hours.open ? `${hours.start} - ${hours.end}` : 'Chiuso'}</span>
    </li>
  `).join('');
}

// --- SERVICE/STAFF HELPERS ---
function findServiceById(id) {
  if (!state.services) return null;
  for (const cat of state.services.categories) {
    const svc = cat.services.find(s => s.id === id);
    if (svc) return { ...svc, category: cat.name };
  }
  return null;
}

function findStaffById(id) {
  if (!state.staff) return null;
  return state.staff.staff.find(m => m.id === id);
}

function getAvailableStaffForService(serviceId) {
  if (!state.staff) return [];
  return state.staff.staff.filter(member => member.services.includes(serviceId));
}

// --- BOOKING FLOW ---
function populateServiceOptions() {
  if (!state.services) return;

  els.serviceOptions.innerHTML = state.services.categories.flatMap(category =>
    category.services.map(service => `
      <label class="service-option ${state.booking.serviceId === service.id ? 'selected' : ''}" data-service-id="${service.id}">
        <input type="radio" name="service" value="${service.id}" ${state.booking.serviceId === service.id ? 'checked' : ''}>
        <div class="service-option-content">
          <div>
            <strong>${service.name}</strong>
            <small>${service.description}</small>
          </div>
          <div class="service-option-meta">
            <span class="price">${service.price}€</span>
            <span>⏱ ${service.duration} min</span>
          </div>
        </div>
      </label>
    `)
  ).join('');

  document.querySelectorAll('.service-option').forEach(opt => {
    opt.addEventListener('click', function() {
      document.querySelectorAll('.service-option').forEach(el => el.classList.remove('selected'));
      this.classList.add('selected');
      const radio = this.querySelector('input');
      radio.checked = true;
      selectService(radio.value);
    });
  });
}

function populateStaffOptions() {
  if (!state.staff || !state.booking.serviceId) {
    els.staffOptions.innerHTML = '';
    return;
  }

  const availableStaff = getAvailableStaffForService(state.booking.serviceId);

  if (availableStaff.length === 0) {
    els.staffOptions.innerHTML = '<p class="no-staff">Nessuno stilista disponibile per questo servizio</p>';
    return;
  }

  els.staffOptions.innerHTML = availableStaff.map(member => `
    <label class="staff-option ${state.booking.staffId === member.id ? 'selected' : ''}" data-staff-id="${member.id}">
      <input type="radio" name="staff" value="${member.id}" ${state.booking.staffId === member.id ? 'checked' : ''}>
      <img src="${member.photo}" alt="${member.name}" class="staff-option-photo">
      <div class="staff-option-info">
        <strong>${member.name}</strong>
        <small>${member.role}</small>
      </div>
    </label>
  `).join('');

  document.querySelectorAll('.staff-option').forEach(opt => {
    opt.addEventListener('click', function() {
      document.querySelectorAll('.staff-option').forEach(el => el.classList.remove('selected'));
      this.classList.add('selected');
      const radio = this.querySelector('input');
      radio.checked = true;
      selectStaff(radio.value);
    });
  });

  const anyStaffRadio = document.getElementById('any-staff');
  if (anyStaffRadio) {
    anyStaffRadio.checked = !state.booking.staffId;
  }
}

function selectService(serviceId) {
  state.booking.serviceId = serviceId;
  state.booking.staffId = null; // Reset staff quando cambia servizio
  state.booking.date = null;
  state.booking.time = null;
  updateBookingHiddenFields();
  populateStaffOptions();
  updateStepUI();
}

function selectStaff(staffId) {
  state.booking.staffId = staffId;
  document.getElementById('any-staff').checked = false;
  updateBookingHiddenFields();
  updateStepUI();
}

function updateBookingHiddenFields() {
  const service = findServiceById(state.booking.serviceId);
  if (service) {
    document.getElementById('booking-service-id').value = service.id;
    document.getElementById('booking-duration').value = service.duration;
    document.getElementById('booking-price').value = service.price;
  }
  document.getElementById('booking-staff-id').value = state.booking.staffId || 'any';
}

function initBookingFlow() {
  // Step navigation
  els.btnNext.addEventListener('click', () => goToStep(state.booking.currentStep + 1));
  els.btnPrev.addEventListener('click', () => goToStep(state.booking.currentStep - 1));
  els.bookingForm.addEventListener('submit', handleBookingSubmit);

  // Date change -> generate time slots
  els.bookingDate.addEventListener('change', () => {
    state.booking.date = els.bookingDate.value;
    state.booking.time = null;
    generateTimeSlots();
    updateStepUI();
  });

  // Time slot selection (event delegation)
  els.timeSlots.addEventListener('click', (e) => {
    const slot = e.target.closest('.time-slot');
    if (slot && !slot.classList.contains('disabled') && !slot.classList.contains('booked')) {
      document.querySelectorAll('.time-slot').forEach(s => s.classList.remove('selected'));
      slot.classList.add('selected');
      state.booking.time = slot.dataset.time;
      hideError(els.timeError);
      updateStepUI();
    }
  });

  // Any staff option
  const anyStaffRadio = document.getElementById('any-staff');
  if (anyStaffRadio) {
    anyStaffRadio.addEventListener('change', (e) => {
      if (e.target.checked) {
        state.booking.staffId = null;
        document.querySelectorAll('.staff-option input').forEach(r => r.checked = false);
        updateBookingHiddenFields();
        updateStepUI();
      }
    });
  }

  // Client data inputs
  ['client-name', 'client-phone', 'client-email', 'client-notes'].forEach(id => {
    const el = document.getElementById(id);
    if (el) {
      el.addEventListener('input', () => {
        state.booking[id.replace('client-', '')] = el.value.trim();
        updateStepUI();
      });
      el.addEventListener('blur', () => validateField(el));
    }
  });

  // Initial UI state
  updateStepUI();
}

function goToStep(step) {
  // Validate current step before leaving
  if (!validateStep(state.booking.currentStep)) return;

  // Hide current step
  const currentStepEl = document.querySelector(`.booking-step[data-step="${state.booking.currentStep}"]`);
  if (currentStepEl) currentStepEl.hidden = true;

  // Show new step
  state.booking.currentStep = step;
  const newStepEl = document.querySelector(`.booking-step[data-step="${step}"]`);
  if (newStepEl) newStepEl.hidden = false;

  updateStepUI();

  // Generate slots when entering step 3
  if (step === 3) {
    if (!state.booking.date) {
      els.bookingDate.value = els.bookingDate.min || '';
      state.booking.date = els.bookingDate.value;
    }
    generateTimeSlots();
  }

  // Update summary when entering step 3 or 4
  if (step >= 3) updateBookingSummary();

  // Scroll to form
  els.bookingForm.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

function validateStep(step) {
  clearStepErrors(step);

  switch (step) {
    case 1:
      if (!state.booking.serviceId) {
        showError(els.serviceOptions, 'Seleziona un servizio');
        return false;
      }
      break;
    case 2:
      // Staff is optional
      break;
    case 3:
      if (!state.booking.date) {
        showError(els.dateError, 'Seleziona una data');
        return false;
      }
      if (!state.booking.time) {
        showError(els.timeError, 'Seleziona un orario');
        return false;
      }
      break;
    case 4:
      return validateClientData();
  }
  return true;
}

function validateClientData() {
  let valid = true;
  const name = els.clientName.value.trim();
  const phone = els.clientPhone.value.trim();
  const email = els.clientEmail.value.trim();

  if (!name) { showError(els.clientName, 'Inserisci il tuo nome'); valid = false; }
  if (!phone || !isValidPhone(phone)) { showError(els.clientPhone, 'Inserisci un telefono valido (es. +39 3XX XXXXXXX)'); valid = false; }
  if (!email || !isValidEmail(email)) { showError(els.clientEmail, 'Inserisci un email valida'); valid = false; }

  if (valid) {
    state.booking.clientName = name;
    state.booking.clientPhone = phone;
    state.booking.clientEmail = email;
    state.booking.clientNotes = els.clientNotes.value.trim();
  }
  return valid;
}

function validateField(field) {
  const value = field.value.trim();
  let valid = true;

  if (field.hasAttribute('required') && !value) {
    showError(field, 'Questo campo è obbligatorio');
    valid = false;
  } else if (field.type === 'email' && value && !isValidEmail(value)) {
    showError(field, 'Inserisci un indirizzo email valido');
    valid = false;
  } else if (field.type === 'tel' && value && !isValidPhone(value)) {
    showError(field, 'Inserisci un telefono valido');
    valid = false;
  } else {
    hideError(field);
  }
  return valid;
}

function clearStepErrors(step) {
  const stepEl = document.querySelector(`.booking-step[data-step="${step}"]`);
  if (stepEl) {
    stepEl.querySelectorAll('.error').forEach(el => el.classList.remove('error'));
    stepEl.querySelectorAll('.error-message').forEach(el => el.hidden = true);
  }
}

function updateStepUI() {
  // Navigation buttons
  els.btnPrev.hidden = state.booking.currentStep === 1;
  els.btnNext.hidden = state.booking.currentStep === 4;
  els.btnSubmit.hidden = state.booking.currentStep !== 4;

  // Enable/disable next based on validity
  const canProceed = {
    1: !!state.booking.serviceId,
    2: true,
    3: !!state.booking.date && !!state.booking.time,
    4: !!state.booking.clientName && !!state.booking.clientPhone && !!state.booking.clientEmail
  };
  els.btnNext.disabled = !canProceed[state.booking.currentStep];
  els.btnSubmit.disabled = !canProceed[4];

  // Summary visibility
  els.bookingSummary.hidden = state.booking.currentStep < 3;
  if (state.booking.currentStep >= 3) updateBookingSummary();
}

function updateBookingSummary() {
  const service = findServiceById(state.booking.serviceId);
  const staff = state.booking.staffId ? findStaffById(state.booking.staffId) : null;

  if (service) {
    els.summaryService.textContent = service.name;
    els.summaryDuration.textContent = `${service.duration} min`;
    els.summaryPrice.textContent = `${service.price}€`;
  }
  els.summaryStaff.textContent = staff ? staff.name : 'Da assegnare (il primo disponibile)';
  els.summaryDate.textContent = state.booking.date ? formatDateDisplay(state.booking.date) : '-';
  els.summaryTime.textContent = state.booking.time || '-';
}

function generateTimeSlots() {
  const dateStr = els.bookingDate.value;
  if (!dateStr || !state.booking.serviceId) {
    els.timeSlots.innerHTML = '<p class="no-slots">Seleziona prima un servizio</p>';
    return;
  }

  const service = findServiceById(state.booking.serviceId);
  const staff = state.booking.staffId ? findStaffById(state.booking.staffId) : null;
  const duration = service.duration;

  const date = new Date(dateStr + 'T00:00:00');
  const dayName = ['sunday','monday','tuesday','wednesday','thursday','friday','saturday'][date.getDay()];

  // Salon hours
  const salonHours = state.salon?.hours?.[dayName];
  if (!salonHours || !salonHours.open) {
    els.timeSlots.innerHTML = '<p class="no-slots">Il salone è chiuso in questo giorno</p>';
    return;
  }

  // Staff hours (if selected)
  let workStart = salonHours.start;
  let workEnd = salonHours.end;

  if (staff && staff.schedule[dayName]?.available) {
    workStart = staff.schedule[dayName].start;
    workEnd = staff.schedule[dayName].end;
  } else if (staff && !staff.schedule[dayName]?.available) {
    els.timeSlots.innerHTML = '<p class="no-slots">Lo stilista selezionato non è disponibile in questo giorno</p>';
    return;
  }

  // Generate slots every 30 min
  const slots = generateSlots(workStart, workEnd, duration, dateStr, staff?.id);

  if (slots.length === 0) {
    els.timeSlots.innerHTML = '<p class="no-slots">Nessun orario disponibile per la durata del servizio</p>';
    return;
  }

  els.timeSlots.innerHTML = slots.map(slot => `
    <button type="button"
      class="time-slot ${slot.past ? 'disabled' : ''} ${slot.booked ? 'booked' : ''} ${slot.time === state.booking.time ? 'selected' : ''}"
      data-time="${slot.time}"
      ${slot.past || slot.booked ? 'disabled' : ''}
      aria-label="${slot.time} ${slot.booked ? 'occupato' : 'disponibile'}">
      ${slot.time}
    </button>
  `).join('');
}

function generateSlots(startStr, endStr, serviceDuration, dateStr, staffId) {
  const [startH, startM] = startStr.split(':').map(Number);
  const [endH, endM] = endStr.split(':').map(Number);

  const startMinutes = startH * 60 + startM;
  const endMinutes = endH * 60 + endM;
  const slotInterval = 30;

  const now = new Date();
  const selectedDate = new Date(dateStr + 'T00:00:00');
  const isToday = selectedDate.toDateString() === now.toDateString();
  const currentMinutes = now.getHours() * 60 + now.getMinutes();

  // Mock booked times
  const bookedTimes = getMockBookedTimes(dateStr, staffId);

  const slots = [];
  for (let m = startMinutes; m + serviceDuration <= endMinutes; m += slotInterval) {
    const h = Math.floor(m / 60).toString().padStart(2, '0');
    const min = (m % 60).toString().padStart(2, '0');
    const time = `${h}:${min}`;

    const isPast = isToday && m < currentMinutes;
    const isBooked = bookedTimes.includes(time);

    slots.push({ time, past: isPast, booked: isBooked });
  }
  return slots;
}

function getMockBookedTimes(dateStr, staffId) {
  const mockBookings = {
    '2025-01-15': { 'giulia-marchetti': ['10:00', '14:30'], 'lorenzo-conti': ['11:00'] },
    '2025-01-16': { 'sofia-de-luca': ['09:30', '15:00'] },
    '2025-01-17': { 'giulia-marchetti': ['09:00'], 'lorenzo-conti': ['14:00', '16:30'] }
  };
  if (!staffId) return [];
  return mockBookings[dateStr]?.[staffId] || [];
}

function formatDateDisplay(dateStr) {
  const date = new Date(dateStr + 'T00:00:00');
  return date.toLocaleDateString('it-IT', {
    weekday: 'long',
    day: 'numeric',
    month: 'long'
  });
}

function setMinBookingDate() {
  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);
  const minDate = tomorrow.toISOString().split('T')[0];
  els.bookingDate.min = minDate;
  els.bookingDate.value = minDate;
  state.booking.date = minDate;
}

// --- FORM SUBMIT ---
async function handleBookingSubmit(e) {
  e.preventDefault();

  if (!validateStep(4)) return;

  const submitBtn = els.btnSubmit;
  const originalText = submitBtn.innerHTML;
  submitBtn.innerHTML = '<span class="spinner"></span> Conferma in corso...';
  submitBtn.disabled = true;

  // Simula chiamata API
  await new Promise(r => setTimeout(r, 1500));

  // Successo
  showSuccessModal();
  resetBookingForm();

  submitBtn.innerHTML = originalText;
  submitBtn.disabled = false;
}

function resetBookingForm() {
  state.booking = {
    currentStep: 1,
    serviceId: null,
    staffId: null,
    date: null,
    time: null,
    clientName: '',
    clientPhone: '',
    clientEmail: '',
    clientNotes: ''
  };

  els.bookingForm.reset();

  // Reset steps visibility
  document.querySelectorAll('.booking-step').forEach((step, i) => {
    step.hidden = i !== 0;
  });

  els.bookingSummary.hidden = true;

  // Reset date to tomorrow
  setMinBookingDate();

  // Repopulate options
  populateServiceOptions();
  populateStaffOptions();

  updateStepUI();
  clearAllErrors();
}

// --- SUCCESS MODAL ---
function showSuccessModal() {
  const service = findServiceById(state.booking.serviceId);
  const staff = state.booking.staffId ? findStaffById(state.booking.staffId) : null;

  els.modalClientName.textContent = state.booking.clientName;
  els.modalClientPhone.textContent = state.booking.clientPhone;

  els.modalDetails.innerHTML = `
    <p><strong>Servizio:</strong> ${service?.name || '-'}</p>
    <p><strong>Stilista:</strong> ${staff?.name || 'Da assegnare'}</p>
    <p><strong>Data:</strong> ${formatDateDisplay(state.booking.date)}</p>
    <p><strong>Orario:</strong> ${state.booking.time}</p>
    <p><strong>Durata:</strong> ${service?.duration || '-'} min</p>
    <p><strong>Prezzo:</strong> ${service?.price || '-'}€</p>
  `;

  els.successModal.hidden = false;
  // Force reflow then show
  requestAnimationFrame(() => {
    els.successModal.classList.add('show');
  });

  // Close handlers
  const closeModal = () => {
    els.successModal.classList.remove('show');
    setTimeout(() => { els.successModal.hidden = true; }, 300);
    els.modalClose.removeEventListener('click', closeModal);
    els.modalOverlay.removeEventListener('click', closeModal);
    document.removeEventListener('keydown', handleEsc);
  };

  const handleEsc = (e) => { if (e.key === 'Escape') closeModal(); };

  els.modalClose.addEventListener('click', closeModal);
  els.modalOverlay.addEventListener('click', closeModal);
  document.addEventListener('keydown', handleEsc);

  els.modalClose.focus();
}

// --- UTILS ---
function scrollToBooking() {
  document.getElementById('booking').scrollIntoView({ behavior: 'smooth' });
}

function isValidEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

function isValidPhone(phone) {
  const cleaned = phone.replace(/[\s\-\(\)]/g, '');
  return /^(\+39|0039)?3\d{9}$/.test(cleaned) || /^(\+39|0039)?0\d{9,10}$/.test(cleaned);
}

function showError(element, message) {
  if (!element) return;

  if (element.classList.contains('error-message')) {
    element.textContent = message;
    element.hidden = false;
  } else {
    element.classList.add('error');
    let errorEl = element.parentNode?.querySelector('.error-message');
    if (!errorEl) {
      errorEl = document.createElement('span');
      errorEl.className = 'error-message';
      element.parentNode?.appendChild(errorEl);
    }
    errorEl.textContent = message;
    errorEl.hidden = false;
  }
}

function hideError(element) {
  if (!element) return;
  if (element.classList.contains('error-message')) {
    element.hidden = true;
  } else {
    element.classList.remove('error');
    const errorEl = element.parentNode?.querySelector('.error-message');
    if (errorEl) errorEl.hidden = true;
  }
}

function clearAllErrors() {
  document.querySelectorAll('.error').forEach(el => el.classList.remove('error'));
  document.querySelectorAll('.error-message').forEach(el => el.hidden = true);
}

/* ===== LAZY LOADING IMAGES ===== */
function initLazyImages() {
  const images = document.querySelectorAll('img[loading="lazy"]');
  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('loaded');
          observer.unobserve(entry.target);
        }
      });
    }, { rootMargin: '50px', threshold: 0.01 });
    images.forEach(img => observer.observe(img));
  } else {
    images.forEach(img => img.classList.add('loaded'));
  }
}

/* ===== SMOOTH SCROLL ===== */
function initSmoothScroll() {
  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function(e) {
      const targetId = this.getAttribute('href');
      if (targetId === '#') return;
      const target = document.querySelector(targetId);
      if (target) {
        e.preventDefault();
        const headerHeight = document.querySelector('header').offsetHeight;
        const targetPosition = target.getBoundingClientRect().top + window.pageYOffset - headerHeight;
        window.scrollTo({ top: targetPosition, behavior: 'smooth' });
        history.pushState(null, null, targetId);
      }
    });
  });
}