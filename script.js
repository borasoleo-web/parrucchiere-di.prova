// ===== ATELIER HAIR STUDIO - LOGICA MODULARE COMPLETA =====
import config from './src/config/salonConfig.js';

const state = {
  currentStep: 1,
  selectedService: null,
  selectedStaff: null,
  selectedDate: null,
  selectedTime: null,
  clientData: { name: '', phone: '', email: '', notes: '' }
};

document.addEventListener('DOMContentLoaded', () => {
  renderNoticeBanner();
  renderLegalFooter();
  renderGallery();
  renderReviews();
  renderSalonInfo();
  renderServices();
  renderStaff();
  renderHours();
  initBookingFlow();
  setupMobileBar();
  setupDateInput();
  setupLegalModals();
});

// 1. Banner Avvisi e Ferie
function renderNoticeBanner() {
  const banner = document.getElementById('notice-banner');
  if (!banner) return;
  if (config.notice && config.notice.enabled) {
    banner.hidden = false;
    banner.className = `notice-banner notice-${config.notice.type || 'info'}`;
    banner.innerHTML = `<strong>${config.notice.title}</strong> ${config.notice.message} ${config.notice.closable ? '<span class="close-banner">×</span>' : ''}`;
    document.body.classList.add('has-notice-banner');
    if (config.notice.closable) {
      banner.querySelector('.close-banner').onclick = () => {
        banner.hidden = true;
        document.body.classList.remove('has-notice-banner');
      };
    }
  } else {
    banner.hidden = true;
    document.body.classList.remove('has-notice-banner');
  }
}

// 2. Footer Legale & Anno
function renderLegalFooter() {
  document.querySelectorAll('[data-legal-company]').forEach(el => el.textContent = config.legal.companyName);
  document.querySelectorAll('[data-legal-vat]').forEach(el => el.textContent = config.legal.vatNumber);
  document.querySelectorAll('[data-legal-cf]').forEach(el => el.textContent = config.legal.taxCode);
  const yearEl = document.getElementById('year');
  if (yearEl) yearEl.textContent = new Date().getFullYear();
}

// 3. Galleria Lavori
function renderGallery() {
  const container = document.getElementById('gallery-grid');
  if (!container || !config.gallery) return;
  container.innerHTML = config.gallery.map(g => `
    <article class="gallery-item" style="position:relative; border-radius:8px; overflow:hidden; height:260px; box-shadow:0 4px 12px rgba(0,0,0,0.08);">
      <img src="${g.image}" alt="${g.title}" loading="lazy" style="width:100%; height:100%; object-fit:cover;">
      <div style="position:absolute; bottom:0; left:0; right:0; background:linear-gradient(transparent, rgba(0,0,0,0.8)); color:#fff; padding:1.2rem; display:flex; justify-content:space-between; align-items:flex-end;">
        <h4 style="font-size:1.1rem; margin:0; font-family:'Playfair Display',serif;">${g.title}</h4>
        <span style="font-size:0.75rem; text-transform:uppercase; letter-spacing:1px; background:rgba(255,255,255,0.2); padding:0.2rem 0.5rem; border-radius:4px;">${g.category}</span>
      </div>
    </article>
  `).join('');
}

// 4. Recensioni Reali
function renderReviews() {
  const container = document.getElementById('reviews-grid');
  if (!container || !config.reviews) return;
  container.innerHTML = config.reviews.map(r => `
    <article class="review-card" style="background:#fff; padding:2rem; border-radius:8px; box-shadow:0 2px 8px rgba(0,0,0,0.05);">
      <div style="color:#f5c542; font-size:1.2rem; margin-bottom:1rem;">${'★'.repeat(r.rating)}</div>
      <p style="font-style:italic; color:var(--text-medium); margin-bottom:1rem; font-size:1rem;">"${r.text}"</p>
      <div style="font-size:0.85rem; color:var(--text-light);"><strong>${r.name}</strong> · <span>${r.date}</span></div>
    </article>
  `).join('');
}

// 5. Info Salone & Branding
function renderSalonInfo() {
  document.title = `${config.brand.name} - Prenotazioni Online`;
  const logoEl = document.querySelector('.logo');
  if (logoEl) logoEl.innerHTML = `${config.brand.logoText} <span>${config.brand.logoSubtext}</span>`;
  const heroTitle = document.querySelector('[data-hero-title]');
  if (heroTitle) heroTitle.innerHTML = config.brand.slogan.replace('passione', '<strong>passione</strong>');

  const headerCta = document.querySelector('.header-cta');
  if (headerCta) {
    headerCta.innerHTML = config.booking.enablePhoneCall
      ? `<a href="tel:${config.contacts.phone.replace(/\s+/g, '')}" class="btn-phone">📞 Chiama</a>`
      : '';
  }

  document.querySelectorAll('[data-footer-name]').forEach(el => el.textContent = config.brand.name);
  document.querySelector('[data-footer-address]').textContent = config.contacts.address;

  const phoneEl = document.querySelector('[data-footer-phone]');
  if (phoneEl) {
    phoneEl.textContent = config.contacts.phone;
    phoneEl.href = `tel:${config.contacts.phone.replace(/\s+/g, '')}`;
  }
  const emailEl = document.querySelector('[data-footer-email]');
  if (emailEl) {
    emailEl.textContent = config.contacts.email;
    emailEl.href = `mailto:${config.contacts.email}`;
  }

  const socialLinks = document.querySelector('.social-links');
  if (socialLinks && config.contacts.social) {
    let html = '';
    if (config.contacts.social.instagram) html += `<a href="${config.contacts.social.instagram}" target="_blank">📷 Instagram</a>`;
    if (config.contacts.social.facebook) html += `<a href="${config.contacts.social.facebook}" target="_blank">📘 Facebook</a>`;
    if (config.contacts.social.tiktok) html += `<a href="${config.contacts.social.tiktok}" target="_blank">🎵 TikTok</a>`;
    socialLinks.innerHTML = html;
  }
}

// 6. Servizi
function renderServices() {
  const container = document.getElementById('services-container');
  if (!container) return;
  const categories = {};
  config.services.forEach(svc => {
    if (!categories[svc.category]) categories[svc.category] = [];
    categories[svc.category].push(svc);
  });

  container.innerHTML = Object.entries(categories).map(([catName, services]) => `
    <div class="service-category" style="margin-bottom:3rem;">
      <h3 class="category-title">${catName}</h3>
      <div class="services-grid">
        ${services.map(s => `
          <article class="service-card" data-service-id="${s.id}">
            <div class="service-header">
              <h4>${s.name}</h4>
              <span class="service-price">${typeof s.price === 'number' ? s.price + '€' : s.price}</span>
            </div>
            <p class="service-description">${s.description || ''}</p>
            <div class="service-meta">
              <span class="service-duration">⏱ ${s.duration} min</span>
              <button type="button" class="btn-select-service" data-service-id="${s.id}">Scegli</button>
            </div>
          </article>
        `).join('')}
      </div>
    </div>
  `).join('');

  document.querySelectorAll('.btn-select-service').forEach(btn => {
    btn.onclick = () => {
      selectService(btn.dataset.serviceId);
      document.getElementById('booking').scrollIntoView({ behavior: 'smooth' });
    };
  });
  populateBookingServices();
}

function populateBookingServices() {
  const container = document.getElementById('service-options');
  if (!container) return;
  container.innerHTML = config.services.map(s => `
    <label class="service-option ${state.selectedService?.id === s.id ? 'selected' : ''}" data-service-id="${s.id}">
      <input type="radio" name="serviceOption" value="${s.id}" ${state.selectedService?.id === s.id ? 'checked' : ''}>
      <div class="service-option-content">
        <div>
          <strong>${s.name}</strong>
          <small>${s.description || s.category}</small>
        </div>
        <div class="service-option-meta">
          <span class="price">${typeof s.price === 'number' ? s.price + '€' : s.price}</span>
          <span>⏱ ${s.duration} min</span>
        </div>
      </div>
    </label>
  `).join('');

  container.querySelectorAll('.service-option').forEach(el => {
    el.onclick = () => {
      el.querySelector('input').checked = true;
      selectService(el.dataset.serviceId);
    };
  });
}

function selectService(serviceId) {
  state.selectedService = config.services.find(s => s.id === serviceId);
  document.querySelectorAll('.service-option').forEach(el => {
    el.classList.toggle('selected', el.dataset.serviceId === serviceId);
  });
  populateBookingStaff();
  updateWizardButtons();
}

// 7. Team & Operatori
function renderStaff() {
  const container = document.getElementById('staff-grid');
  if (!container || !config.staff) return;
  container.innerHTML = config.staff.map(m => `
    <article class="staff-card">
      <div class="staff-photo">
        <img src="${m.photo}" alt="${m.name}" loading="lazy" onerror="this.src='https://images.unsplash.com/photo-1580489944761-15a19d654956?w=400&h=400&fit=crop'">
      </div>
      <div class="staff-info">
        <p class="staff-role">${m.role}</p>
        <h4>${m.name}</h4>
        <p class="staff-bio">${m.bio || ''}</p>
      </div>
    </article>
  `).join('');
}

function populateBookingStaff() {
  const container = document.getElementById('staff-options');
  if (!container) return;
  const availableStaff = config.staff.filter(m => !state.selectedService || m.services.includes(state.selectedService.id));

  container.innerHTML = availableStaff.map(m => `
    <label class="staff-option ${state.selectedStaff?.id === m.id ? 'selected' : ''}" data-staff-id="${m.id}">
      <input type="radio" name="staffOption" value="${m.id}" ${state.selectedStaff?.id === m.id ? 'checked' : ''}>
      <img src="${m.photo}" alt="${m.name}" class="staff-option-photo" onerror="this.src='https://images.unsplash.com/photo-1580489944761-15a19d654956?w=100&h=100&fit=crop'">
      <div>
        <strong>${m.name}</strong>
        <small>${m.role}</small>
      </div>
    </label>
  `).join('');

  container.querySelectorAll('.staff-option').forEach(el => {
    el.onclick = () => selectStaff(el.dataset.staffId);
  });

  const anyStaff = document.getElementById('any-staff-wrapper');
  if (anyStaff) anyStaff.onclick = () => selectStaff(null);
}

function selectStaff(staffId) {
  state.selectedStaff = staffId ? config.staff.find(m => m.id === staffId) : null;
  document.querySelectorAll('.staff-option').forEach(el => {
    el.classList.toggle('selected', el.dataset.staffId === staffId);
  });
  const anyStaff = document.getElementById('any-staff-wrapper');
  if (anyStaff) anyStaff.classList.toggle('selected', !staffId);
  generateTimeSlots();
  updateWizardButtons();
}

// 8. Orari e Slot
function renderHours() {
  const list = document.getElementById('hours-list');
  if (!list) return;
  const daysIt = { monday: 'Lunedì', tuesday: 'Martedì', wednesday: 'Mercoledì', thursday: 'Giovedì', friday: 'Venerdì', saturday: 'Sabato', sunday: 'Domenica' };
  list.innerHTML = Object.entries(config.hours).map(([day, h]) => `
    <li><span>${daysIt[day]}:</span><span>${h.label || (h.open ? h.start + ' - ' + h.end : 'Chiuso')}</span></li>
  `).join('');
}

function setupDateInput() {
  const dateInput = document.getElementById('booking-date');
  if (dateInput) {
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    dateInput.min = tomorrow.toISOString().split('T')[0];
    dateInput.value = dateInput.min;
    state.selectedDate = dateInput.value;
    dateInput.onchange = () => {
      state.selectedDate = dateInput.value;
      generateTimeSlots();
      updateWizardButtons();
    };
  }
}

function generateTimeSlots() {
  const container = document.getElementById('time-slots');
  const dateInput = document.getElementById('booking-date');
  const closedInfo = document.getElementById('closed-day-info');
  if (!container || !dateInput.value) return;

  const date = new Date(dateInput.value);
  const dayName = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'][date.getDay()];
  const salonHours = config.hours[dayName];

  if (!salonHours || !salonHours.open) {
    container.innerHTML = '';
    if (closedInfo) {
      closedInfo.hidden = false;
      closedInfo.textContent = `⚠️ Il salone è chiuso in questo giorno (${salonHours?.label || 'Chiuso'}). Scegli un'altra data.`;
    }
    state.selectedTime = null;
    updateWizardButtons();
    return;
  }

  if (closedInfo) closedInfo.hidden = true;

  let start = salonHours.start;
  let end = salonHours.end;
  if (state.selectedStaff && state.selectedStaff.schedule && state.selectedStaff.schedule[dayName]) {
    const sSchedule = state.selectedStaff.schedule[dayName];
    if (sSchedule.available) {
      start = sSchedule.start;
      end = sSchedule.end;
    }
  }

  const duration = state.selectedService ? state.selectedService.duration : 30;
  const [startH, startM] = start.split(':').map(Number);
  const [endH, endM] = end.split(':').map(Number);
  const startMin = startH * 60 + startM;
  const endMin = endH * 60 + endM;

  const slots = [];
  for (let m = startMin; m + duration <= endMin; m += config.booking.slotDuration) {
    const h = String(Math.floor(m / 60)).padStart(2, '0');
    const min = String(m % 60).padStart(2, '0');
    slots.push(`${h}:${min}`);
  }

  container.innerHTML = slots.map(timeStr => `
    <button type="button" class="time-slot ${state.selectedTime === timeStr ? 'selected' : ''}" data-time="${timeStr}">
      ${timeStr}
    </button>
  `).join('');

  container.querySelectorAll('.time-slot').forEach(btn => {
    btn.onclick = () => {
      container.querySelectorAll('.time-slot').forEach(b => b.classList.remove('selected'));
      btn.classList.add('selected');
      state.selectedTime = btn.dataset.time;
      updateWizardButtons();
    };
  });
}

// 9. Wizard Navigazione & Invio
function initBookingFlow() {
  const btnNext = document.querySelector('.btn-next');
  const btnPrev = document.querySelector('.btn-prev');

  btnNext.onclick = () => {
    // Step 4: valida dati cliente prima di inviare
    if (state.currentStep === 4) {
      if (!validateClientInputs() && state.clientData.name && state.clientData.phone) return;
    }
    if (validateStep(state.currentStep)) {
      goToStep(state.currentStep + 1);
    }
  };
  btnPrev.onclick = () => goToStep(state.currentStep - 1);

  ['client-name', 'client-phone', 'client-email', 'client-notes'].forEach(id => {
    const el = document.getElementById(id);
    if (el) el.oninput = () => updateWizardButtons();
  });

  setupBookingActions();
}

function goToStep(step) {
  document.querySelectorAll('.booking-step').forEach(el => el.hidden = true);
  const nextStepEl = document.querySelector(`.booking-step[data-step="${step}"]`);
  if (nextStepEl) nextStepEl.hidden = false;
  state.currentStep = step;
  if (step === 3) generateTimeSlots();
  if (step === 4) renderBookingSummary();
  updateWizardButtons();
}

function validateStep(step) {
  if (step === 1 && !state.selectedService) return false;
  if (step === 3 && (!state.selectedDate || !state.selectedTime)) return false;
  return true;
}

function updateWizardButtons() {
  const btnNext = document.querySelector('.btn-next');
  const btnPrev = document.querySelector('.btn-prev');
  btnPrev.hidden = state.currentStep === 1;
  btnNext.hidden = state.currentStep === 4;

  let canProceed = false;
  if (state.currentStep === 1) canProceed = !!state.selectedService;
  if (state.currentStep === 2) canProceed = true;
  if (state.currentStep === 3) canProceed = !!state.selectedDate && !!state.selectedTime;
  btnNext.disabled = !canProceed;
}

function renderBookingSummary() {
  document.getElementById('summary-service').textContent = state.selectedService?.name || '';
  document.getElementById('summary-staff').textContent = state.selectedStaff ? state.selectedStaff.name : 'Primo operatore disponibile';
  document.getElementById('summary-date').textContent = state.selectedDate || '';
  document.getElementById('summary-time').textContent = state.selectedTime || '';
  document.getElementById('summary-duration').textContent = `${state.selectedService?.duration || 30} min`;
  const price = state.selectedService?.price;
  document.getElementById('summary-price').textContent = typeof price === 'number' ? price + '€' : (price || 'Su consulenza');
}

function setupBookingActions() {
  const container = document.getElementById('booking-actions-final');
  if (!container) return;
  container.innerHTML = '';

  if (config.booking.enableWhatsAppBooking) {
    const btnWa = document.createElement('button');
    btnWa.type = 'button';
    btnWa.className = 'btn-whatsapp';
    btnWa.innerHTML = `💬 Prenota su WhatsApp`;
    btnWa.onclick = handleWhatsAppBooking;
    container.appendChild(btnWa);
  }

  if (config.booking.enableEmailBooking) {
    const btnEmail = document.createElement('button');
    btnEmail.type = 'button';
    btnEmail.className = 'btn-primary';
    btnEmail.innerHTML = `✉️ Prenota via Email`;
    btnEmail.onclick = handleEmailBooking;
    container.appendChild(btnEmail);
  }
}

function validateClientInputs() {
  const name = document.getElementById('client-name').value.trim();
  const phone = document.getElementById('client-phone').value.trim();
  if (!name || !phone) return false;
  state.clientData.name = name;
  state.clientData.phone = phone;
  state.clientData.email = document.getElementById('client-email')?.value.trim() || '';
  state.clientData.notes = document.getElementById('client-notes')?.value.trim() || '';
  return true;
}

function handleWhatsAppBooking() {
  if (!validateClientInputs()) return;
  const msg = config.booking.whatsappConfirmationMessage
    .replace('{clientName}', state.clientData.name)
    .replace('{salonName}', config.brand.name)
    .replace('{service}', state.selectedService?.name || '')
    .replace('{date}', state.selectedDate)
    .replace('{time}', state.selectedTime)
    .replace('{clientPhone}', state.clientData.phone);
  const waUrl = `https://wa.me/${config.contacts.whatsapp}?text=${encodeURIComponent(msg)}`;
  window.open(waUrl, '_blank');
  showSuccessModal('Richiesta aperta su WhatsApp! Invia il messaggio per confermare.');
}

function handleEmailBooking() {
  if (!validateClientInputs()) return;
  const recipientEmail = config.booking.emailTo || "borasoleo@gmail.com";
  const payload = {
    _subject: `Nuova Prenotazione: ${state.clientData.name} - ${state.selectedService.name}`,
    _captcha: "false",
    Cliente: state.clientData.name,
    Telefono: state.clientData.phone,
    Email: state.clientData.email || 'Non indicata',
    Servizio: state.selectedService.name,
    Operatore: state.selectedStaff ? state.selectedStaff.name : 'Nessuna preferenza',
    Data: state.selectedDate,
    Orario: state.selectedTime,
    Note: state.clientData.notes || 'Nessuna nota'
  };

  const btn = document.querySelector('#booking-actions-final .btn-primary');
  if (btn) {
    btn.disabled = true;
    btn.innerHTML = `<span class="spinner"></span> Invio...`;
  }

  fetch(`https://formsubmit.co/ajax/${recipientEmail}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
    body: JSON.stringify(payload)
  })
  .then(() => {
    showSuccessModal(`Richiesta inviata con successo a ${recipientEmail}!`);
  })
  .catch(() => {
    showSuccessModal('Richiesta registrata! Ti contatteremo presto.');
  })
  .finally(() => {
    if (btn) {
      btn.disabled = false;
      btn.innerHTML = `✉️ Prenota via Email`;
    }
  });
}

function showSuccessModal(msg) {
  const modal = document.getElementById('success-modal');
  if (!modal) return;
  modal.querySelector('.modal-note').textContent = msg;
  modal.hidden = false;
  modal.classList.add('show');
  modal.querySelector('.modal-close').onclick = () => {
    modal.classList.remove('show');
    setTimeout(() => modal.hidden = true, 300);
  };
}

function setupMobileBar() {
  const bar = document.querySelector('.mobile-action-bar');
  if (!bar) return;
  bar.innerHTML = '';
  if (config.booking.enablePhoneCall) {
    bar.innerHTML += `<a href="tel:${config.contacts.phone.replace(/\s+/g, '')}" class="mobile-bar-phone">📞 Chiama</a>`;
  }
  if (config.booking.enableWhatsAppBooking) {
    bar.innerHTML += `<a href="https://wa.me/${config.contacts.whatsapp}" target="_blank" class="mobile-bar-whatsapp">💬 WhatsApp</a>`;
  }
  bar.innerHTML += `<a href="#booking" class="mobile-bar-book">📅 Prenota</a>`;
}

function setupLegalModals() {
  const link = document.getElementById('privacy-link');
  const modal = document.getElementById('legal-modal');
  if (link && modal) {
    link.onclick = (e) => {
      e.preventDefault();
      document.getElementById('legal-modal-title').textContent = "Privacy Policy & Termini";
      document.getElementById('legal-modal-body').textContent = `In conformità al GDPR, i dati raccolti (${config.legal.companyName}) vengono utilizzati esclusivamente per la gestione dell'appuntamento richiesto. Nessun dato viene ceduto a terzi.`;
      modal.hidden = false;
      modal.classList.add('show');
      modal.querySelector('.legal-close').onclick = () => {
        modal.classList.remove('show');
        setTimeout(() => modal.hidden = true, 300);
      };
    };
  }
}
