// ===== ATELIER HAIR STUDIO - LOGICA MODULARE OTTIMIZZATA PER MOBILE =====
import config from './src/config/salonConfig.js';

const state = {
  currentStep: 1,
  maxReachedStep: 1,
  activeCategory: 'all',
  selectedService: null,
  selectedStaff: null,
  selectedDate: null,
  selectedTime: null,
  clientData: { name: '', phone: '', notes: '' }
};

const ICONS = {
  phone: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"/></svg>`,
  whatsapp: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z"/></svg>`,
  calendar: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="4" width="18" height="18" rx="2" ry="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>`,
  clock: `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>`,
  instagram: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="2" y="2" width="20" height="20" rx="5" ry="5"/><path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"/><line x1="17.5" y1="6.5" x2="17.51" y2="6.5"/></svg>`,
  facebook: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z"/></svg>`,
  tiktok: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 12a4 4 0 1 0 4 4V4a5 5 0 0 0 5 5"/></svg>`
};

const DAY_KEYS = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'];
const DAY_SHORT_IT = ['Dom', 'Lun', 'Mar', 'Mer', 'Gio', 'Ven', 'Sab'];
const MONTH_SHORT_IT = ['Gen', 'Feb', 'Mar', 'Apr', 'Mag', 'Giu', 'Lug', 'Ago', 'Set', 'Ott', 'Nov', 'Dic'];

let noticeResizeObserver = null;
let availabilityRequestId = 0;

document.addEventListener('DOMContentLoaded', () => {
  renderNoticeBanner();
  setupHeaderScroll();
  setupMobileMenu();
  renderLegalFooter();
  renderSalonInfo();
  renderServices();
  renderGallery();
  renderStaff();
  renderReviews();
  renderHours();
  setupDateInput();
  initBookingFlow();
  setupMobileBar();
  setupModals();
});

// Helper: escape testo per evitare XSS accidentali da config
function escapeHtml(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function formatPrice(price) {
  return typeof price === 'number' ? `${price}€` : (price || 'Su consulenza');
}

function parseLocalDate(isoDate) {
  if (!isoDate) return null;
  const [y, m, d] = isoDate.split('-').map(Number);
  if (!y || !m || !d) return null;
  return new Date(y, m - 1, d);
}

function formatIsoDate(date) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function formatDateIt(isoDate) {
  const date = parseLocalDate(isoDate);
  if (!date) return isoDate || '';
  try {
    const formatted = date.toLocaleDateString('it-IT', {
      weekday: 'long',
      day: 'numeric',
      month: 'long',
      year: 'numeric'
    });
    return formatted.charAt(0).toUpperCase() + formatted.slice(1);
  } catch {
    return isoDate;
  }
}

function getNextOpenDates(count = 6) {
  const dates = [];
  const cursor = new Date();
  cursor.setHours(0, 0, 0, 0);
  cursor.setDate(cursor.getDate() + 1); // Da domani in poi

  let guard = 0;
  while (dates.length < count && guard < 45) {
    const dayKey = DAY_KEYS[cursor.getDay()];
    if (config.hours[dayKey]?.open) {
      dates.push(new Date(cursor));
    }
    cursor.setDate(cursor.getDate() + 1);
    guard++;
  }
  return dates;
}

// 1. Banner Avvisi e Ferie (con calcolo dinamico dell'altezza reale)
function updateBannerHeightOffset() {
  const banner = document.getElementById('notice-banner');
  if (!banner || banner.hidden) {
    document.documentElement.style.setProperty('--notice-banner-height', '0px');
    document.body.classList.remove('has-notice-banner');
    return;
  }
  const height = Math.ceil(banner.getBoundingClientRect().height);
  document.documentElement.style.setProperty('--notice-banner-height', `${height}px`);
  document.body.classList.add('has-notice-banner');
}

function renderNoticeBanner() {
  const banner = document.getElementById('notice-banner');
  if (!banner) return;

  if (noticeResizeObserver) {
    noticeResizeObserver.disconnect();
    noticeResizeObserver = null;
  }

  if (config.notice && config.notice.enabled) {
    const closable = Boolean(config.notice.closable);
    banner.hidden = false;
    banner.className = `notice-banner notice-${config.notice.type || 'info'}${closable ? ' has-close' : ''}`;
    banner.innerHTML = `
      <span class="notice-banner-text"><strong>${escapeHtml(config.notice.title)}</strong> ${escapeHtml(config.notice.message)}</span>
      ${closable ? '<button type="button" class="close-banner" aria-label="Chiudi avviso">×</button>' : ''}
    `;

    updateBannerHeightOffset();

    if ('ResizeObserver' in window) {
      noticeResizeObserver = new ResizeObserver(updateBannerHeightOffset);
      noticeResizeObserver.observe(banner);
    }
    window.addEventListener('resize', updateBannerHeightOffset, { passive: true });

    if (closable) {
      banner.querySelector('.close-banner')?.addEventListener('click', () => {
        banner.hidden = true;
        updateBannerHeightOffset();
      });
    }
  } else {
    banner.hidden = true;
    updateBannerHeightOffset();
  }
}

// 2. Header shadow & Mobile Drawer Menu
function setupHeaderScroll() {
  const header = document.getElementById('main-header');
  if (!header) return;
  const onScroll = () => header.classList.toggle('scrolled', window.scrollY > 12);
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();
}

function setupMobileMenu() {
  const toggle = document.getElementById('mobile-menu-toggle');
  const drawer = document.getElementById('mobile-nav-drawer');
  const backdrop = document.getElementById('mobile-nav-backdrop');
  const footer = document.getElementById('mobile-nav-footer');
  if (!toggle || !drawer || !backdrop) return;

  // Popola azioni rapide nel drawer
  if (footer) {
    const actions = [];
    if (config.booking.enablePhoneCall) {
      const tel = config.contacts.phone.replace(/\s+/g, '');
      actions.push(`<a href="tel:${escapeHtml(tel)}" class="drawer-call">${ICONS.phone}<span>Chiama</span></a>`);
    }
    if (config.booking.enableWhatsAppBooking) {
      actions.push(`<a href="https://wa.me/${escapeHtml(config.contacts.whatsapp)}" target="_blank" rel="noopener noreferrer" class="drawer-wa">${ICONS.whatsapp}<span>WhatsApp</span></a>`);
    }
    footer.innerHTML = actions.join('');
    footer.hidden = actions.length === 0;
  }

  let isOpen = false;
  const setOpen = (open) => {
    isOpen = open;
    toggle.setAttribute('aria-expanded', String(open));
    toggle.setAttribute('aria-label', open ? 'Chiudi menu' : 'Apri menu');
    drawer.setAttribute('aria-hidden', String(!open));
    drawer.classList.toggle('open', open);
    document.body.classList.toggle('menu-open', open);

    if (open) {
      backdrop.hidden = false;
      requestAnimationFrame(() => backdrop.classList.add('open'));
    } else {
      backdrop.classList.remove('open');
      setTimeout(() => {
        if (!isOpen) backdrop.hidden = true;
      }, 240);
    }
  };

  toggle.addEventListener('click', () => setOpen(!isOpen));
  backdrop.addEventListener('click', () => setOpen(false));
  drawer.querySelectorAll('a').forEach(link => {
    link.addEventListener('click', () => setOpen(false));
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && isOpen) setOpen(false);
  });
  window.addEventListener('resize', () => {
    if (window.innerWidth > 768 && isOpen) setOpen(false);
  }, { passive: true });
}

// 3. Footer Legale & Anno
function renderLegalFooter() {
  document.querySelectorAll('[data-legal-company]').forEach(el => { el.textContent = config.legal.companyName; });
  document.querySelectorAll('[data-legal-vat]').forEach(el => { el.textContent = config.legal.vatNumber; });
  document.querySelectorAll('[data-legal-cf]').forEach(el => { el.textContent = config.legal.taxCode; });
  const yearEl = document.getElementById('year');
  if (yearEl) yearEl.textContent = new Date().getFullYear();
}

// 4. Info Salone & Branding
function renderSalonInfo() {
  document.title = `${config.brand.name} - Prenotazioni Online`;
  const logoEl = document.querySelector('.logo');
  if (logoEl) {
    logoEl.innerHTML = `${escapeHtml(config.brand.logoText)} <span>${escapeHtml(config.brand.logoSubtext)}</span>`;
  }

  const heroTitle = document.querySelector('[data-hero-title]');
  if (heroTitle) {
    const safeSlogan = escapeHtml(config.brand.slogan);
    heroTitle.innerHTML = safeSlogan.replace('passione', '<strong>passione</strong>');
  }

  const headerCta = document.querySelector('.header-cta');
  if (headerCta) {
    const tel = config.contacts.phone.replace(/\s+/g, '');
    headerCta.innerHTML = config.booking.enablePhoneCall
      ? `<a href="tel:${escapeHtml(tel)}" class="btn-phone" aria-label="Chiama ${escapeHtml(config.contacts.phone)}">${ICONS.phone}<span class="btn-phone-label">Chiama</span></a>`
      : '';
  }

  document.querySelectorAll('[data-footer-name]').forEach(el => { el.textContent = config.brand.name; });

  const addressEl = document.querySelector('[data-footer-address]');
  if (addressEl) addressEl.textContent = config.contacts.address;

  const addressLink = document.querySelector('[data-footer-address-link]');
  if (addressLink) {
    addressLink.href = config.contacts.mapsLink || `https://maps.google.com/?q=${encodeURIComponent(config.contacts.address)}`;
  }

  const phoneEl = document.querySelector('[data-footer-phone]');
  if (phoneEl) {
    phoneEl.textContent = config.contacts.phone;
    phoneEl.href = `tel:${config.contacts.phone.replace(/\s+/g, '')}`;
  }

  const socialLinks = document.querySelector('.social-links');
  if (socialLinks && config.contacts.social) {
    let html = '';
    if (config.contacts.social.instagram) {
      html += `<a href="${escapeHtml(config.contacts.social.instagram)}" target="_blank" rel="noopener noreferrer" class="social-link">${ICONS.instagram}<span>Instagram</span></a>`;
    }
    if (config.contacts.social.facebook) {
      html += `<a href="${escapeHtml(config.contacts.social.facebook)}" target="_blank" rel="noopener noreferrer" class="social-link">${ICONS.facebook}<span>Facebook</span></a>`;
    }
    if (config.contacts.social.tiktok) {
      html += `<a href="${escapeHtml(config.contacts.social.tiktok)}" target="_blank" rel="noopener noreferrer" class="social-link">${ICONS.tiktok}<span>TikTok</span></a>`;
    }
    socialLinks.innerHTML = html;
  }
}

// 5. Galleria Lavori + Carosello mobile
function renderGallery() {
  const container = document.getElementById('gallery-grid');
  if (!container || !config.gallery) return;
  container.innerHTML = config.gallery.map(g => `
    <article class="gallery-item">
      <img src="${escapeHtml(g.image)}" alt="${escapeHtml(g.title)}" loading="lazy">
      <div class="gallery-overlay">
        <h4>${escapeHtml(g.title)}</h4>
        <span class="gallery-badge">${escapeHtml(g.category)}</span>
      </div>
    </article>
  `).join('');
  setupCarouselDots(container, document.getElementById('gallery-dots'));
}

// 6. Recensioni Reali + Carosello mobile
function renderReviews() {
  const container = document.getElementById('reviews-grid');
  if (!container || !config.reviews) return;
  container.innerHTML = config.reviews.map(r => `
    <article class="review-card">
      <div class="review-stars" aria-label="${r.rating} stelle su 5">${'★'.repeat(r.rating)}</div>
      <p class="review-text">"${escapeHtml(r.text)}"</p>
      <div class="review-meta"><strong>${escapeHtml(r.name)}</strong> · <span>${escapeHtml(r.date)}</span></div>
    </article>
  `).join('');
  setupCarouselDots(container, document.getElementById('reviews-dots'));
}

function setupCarouselDots(track, dotsContainer) {
  if (!track || !dotsContainer) return;
  const items = Array.from(track.children);
  if (items.length <= 1) {
    dotsContainer.innerHTML = '';
    return;
  }

  dotsContainer.innerHTML = items.map((_, idx) =>
    `<button type="button" class="carousel-dot${idx === 0 ? ' active' : ''}" data-slide="${idx}" aria-label="Vai alla scheda ${idx + 1}"></button>`
  ).join('');

  const dots = Array.from(dotsContainer.querySelectorAll('.carousel-dot'));
  dots.forEach((dot, idx) => {
    dot.addEventListener('click', () => {
      items[idx].scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' });
    });
  });

  let rafId = null;
  track.addEventListener('scroll', () => {
    if (rafId) return;
    rafId = requestAnimationFrame(() => {
      rafId = null;
      const trackCenter = track.scrollLeft + track.clientWidth / 2;
      let closestIdx = 0;
      let closestDist = Infinity;
      items.forEach((item, idx) => {
        const itemCenter = item.offsetLeft + item.offsetWidth / 2;
        const dist = Math.abs(trackCenter - itemCenter);
        if (dist < closestDist) {
          closestDist = dist;
          closestIdx = idx;
        }
      });
      dots.forEach((d, idx) => d.classList.toggle('active', idx === closestIdx));
    });
  }, { passive: true });
}

// 7. Servizi con filtri categoria mobile-friendly
function getServiceCategories() {
  const categories = {};
  config.services.forEach(svc => {
    if (!categories[svc.category]) categories[svc.category] = [];
    categories[svc.category].push(svc);
  });
  return categories;
}

function renderServiceFilters(categories) {
  const bar = document.getElementById('service-filter-bar');
  if (!bar) return;
  const names = Object.keys(categories);
  if (names.length <= 1) {
    bar.hidden = true;
    return;
  }
  bar.hidden = false;
  const pills = [
    { key: 'all', label: 'Tutti' },
    ...names.map(name => ({ key: name, label: name }))
  ];
  bar.innerHTML = pills.map(p => `
    <button type="button" class="filter-pill${state.activeCategory === p.key ? ' active' : ''}" role="tab" aria-selected="${state.activeCategory === p.key}" data-category="${escapeHtml(p.key)}">
      ${escapeHtml(p.label)}
    </button>
  `).join('');

  bar.querySelectorAll('.filter-pill').forEach(btn => {
    btn.addEventListener('click', () => {
      state.activeCategory = btn.dataset.category;
      renderServices();
    });
  });
}

function renderServices() {
  const container = document.getElementById('services-container');
  if (!container) return;
  const categories = getServiceCategories();
  renderServiceFilters(categories);

  const visibleEntries = Object.entries(categories).filter(([catName]) =>
    state.activeCategory === 'all' || state.activeCategory === catName
  );

  container.innerHTML = visibleEntries.map(([catName, services]) => `
    <div class="service-category">
      <h3 class="category-title">${escapeHtml(catName)}</h3>
      <div class="services-grid">
        ${services.map(s => {
          const isConsult = typeof s.price !== 'number';
          return `
            <article class="service-card" data-service-id="${escapeHtml(s.id)}">
              <div class="service-header">
                <h4>${escapeHtml(s.name)}</h4>
                <span class="service-price${isConsult ? ' is-consult' : ''}">${escapeHtml(formatPrice(s.price))}</span>
              </div>
              <p class="service-description">${escapeHtml(s.description || '')}</p>
              <div class="service-meta">
                <span class="service-duration">${ICONS.clock} ${escapeHtml(s.duration)} min</span>
                <button type="button" class="btn-select-service" data-service-id="${escapeHtml(s.id)}">Scegli</button>
              </div>
            </article>
          `;
        }).join('')}
      </div>
    </div>
  `).join('');

  container.querySelectorAll('.btn-select-service').forEach(btn => {
    btn.addEventListener('click', () => {
      selectService(btn.dataset.serviceId);
      goToStep(2, true, true);
    });
  });

  populateBookingServices();
}

function populateBookingServices() {
  const container = document.getElementById('service-options');
  if (!container) return;
  container.innerHTML = config.services.map(s => {
    const selected = state.selectedService?.id === s.id;
    const isConsult = typeof s.price !== 'number';
    return `
      <label class="service-option${selected ? ' selected' : ''}" data-service-id="${escapeHtml(s.id)}">
        <input type="radio" name="serviceOption" value="${escapeHtml(s.id)}"${selected ? ' checked' : ''}>
        <div class="service-option-content">
          <div class="service-option-text">
            <strong>${escapeHtml(s.name)}</strong>
            <small>${escapeHtml(s.description || s.category)}</small>
          </div>
          <div class="service-option-meta">
            <span class="price${isConsult ? ' is-consult' : ''}">${escapeHtml(formatPrice(s.price))}</span>
            <span class="duration-label">${ICONS.clock} ${escapeHtml(s.duration)} min</span>
          </div>
        </div>
        <span class="option-check" aria-hidden="true"></span>
      </label>
    `;
  }).join('');

  container.querySelectorAll('input[name="serviceOption"]').forEach(radio => {
    radio.addEventListener('change', () => {
      if (radio.checked) selectService(radio.value);
    });
  });
}

function selectService(serviceId) {
  const newService = config.services.find(s => s.id === serviceId) || null;
  state.selectedService = newService;

  // Se l'operatore precedentemente scelto non offre questo servizio, torna a "any"
  if (state.selectedStaff && newService && !state.selectedStaff.services.includes(newService.id)) {
    state.selectedStaff = null;
  }

  document.querySelectorAll('.service-option').forEach(el => {
    const isMatch = el.dataset.serviceId === serviceId;
    el.classList.toggle('selected', isMatch);
    const input = el.querySelector('input[type="radio"]');
    if (input) input.checked = isMatch;
  });

  if (state.selectedService) {
    state.maxReachedStep = Math.max(state.maxReachedStep, 2);
  }

  populateBookingStaff();
  renderSelectionBar();
  updateStepperUI();
  updateWizardButtons();
}

// 8. Team & Operatori
function renderStaff() {
  const container = document.getElementById('staff-grid');
  if (!container || !config.staff) return;
  container.innerHTML = config.staff.map(m => `
    <article class="staff-card">
      <div class="staff-photo">
        <img src="${escapeHtml(m.photo)}" alt="${escapeHtml(m.name)}" loading="lazy" onerror="this.src='https://images.unsplash.com/photo-1580489944761-15a19d654956?w=400&h=400&fit=crop'">
      </div>
      <div class="staff-info">
        <p class="staff-role">${escapeHtml(m.role)}</p>
        <h4>${escapeHtml(m.name)}</h4>
        <p class="staff-bio">${escapeHtml(m.bio || '')}</p>
      </div>
    </article>
  `).join('');
}

function populateBookingStaff() {
  const container = document.getElementById('staff-options');
  const emptyNote = document.getElementById('staff-empty-note');
  const anyStaffWrapper = document.getElementById('any-staff-wrapper');
  if (!container) return;

  const availableStaff = config.staff.filter(m =>
    !state.selectedService || m.services.includes(state.selectedService.id)
  );

  if (emptyNote) {
    emptyNote.hidden = availableStaff.length > 0;
  }

  if (state.selectedStaff && !availableStaff.some(m => m.id === state.selectedStaff.id)) {
    state.selectedStaff = null;
  }

  container.innerHTML = availableStaff.map(m => {
    const isSelected = state.selectedStaff?.id === m.id;
    return `
      <label class="staff-option${isSelected ? ' selected' : ''}" data-staff-id="${escapeHtml(m.id)}">
        <input type="radio" name="staffOption" value="${escapeHtml(m.id)}"${isSelected ? ' checked' : ''}>
        <img src="${escapeHtml(m.photo)}" alt="${escapeHtml(m.name)}" class="staff-option-photo" onerror="this.src='https://images.unsplash.com/photo-1580489944761-15a19d654956?w=100&h=100&fit=crop'">
        <div class="staff-option-text">
          <strong>${escapeHtml(m.name)}</strong>
          <small>${escapeHtml(m.role)}</small>
        </div>
        <span class="option-check" aria-hidden="true"></span>
      </label>
    `;
  }).join('');

  container.querySelectorAll('input[name="staffOption"]').forEach(radio => {
    radio.addEventListener('change', () => {
      if (radio.checked) selectStaff(radio.value);
    });
  });

  if (anyStaffWrapper) {
    const anyRadio = anyStaffWrapper.querySelector('input[type="radio"]');
    const isAny = !state.selectedStaff;
    anyStaffWrapper.classList.toggle('selected', isAny);
    if (anyRadio) {
      anyRadio.checked = isAny;
      anyRadio.onchange = () => {
        if (anyRadio.checked) selectStaff(null);
      };
    }
  }
}

function selectStaff(staffId) {
  state.selectedStaff = staffId ? (config.staff.find(m => m.id === staffId) || null) : null;
  document.querySelectorAll('.staff-option').forEach(el => {
    const isMatch = el.dataset.staffId === staffId;
    el.classList.toggle('selected', isMatch);
    const input = el.querySelector('input[type="radio"]');
    if (input) input.checked = isMatch;
  });
  const anyStaffWrapper = document.getElementById('any-staff-wrapper');
  if (anyStaffWrapper) {
    const isAny = !state.selectedStaff;
    anyStaffWrapper.classList.toggle('selected', isAny);
    const anyRadio = anyStaffWrapper.querySelector('input[type="radio"]');
    if (anyRadio) anyRadio.checked = isAny;
  }
  generateTimeSlots();
  updateWizardButtons();
}

// 9. Orari Footer (evidenzia giorno corrente), Quick Dates & Slot Mattina/Pomeriggio
function renderHours() {
  const list = document.getElementById('hours-list');
  if (!list) return;
  const daysIt = {
    monday: 'Lunedì',
    tuesday: 'Martedì',
    wednesday: 'Mercoledì',
    thursday: 'Giovedì',
    friday: 'Venerdì',
    saturday: 'Sabato',
    sunday: 'Domenica'
  };
  const todayKey = DAY_KEYS[new Date().getDay()];
  list.innerHTML = Object.entries(config.hours).map(([day, h]) => {
    const isToday = day === todayKey;
    const hoursLabel = h.label || (h.open ? `${h.start} - ${h.end}` : 'Chiuso');
    return `
      <li class="${isToday ? 'is-today' : ''}">
        <span>${daysIt[day]}${isToday ? '<span class="today-badge">Oggi</span>' : ''}</span>
        <span>${escapeHtml(hoursLabel)}</span>
      </li>
    `;
  }).join('');
}

function renderQuickDates() {
  const container = document.getElementById('quick-dates');
  const dateInput = document.getElementById('booking-date');
  if (!container) return;

  const openDates = getNextOpenDates(6);
  const tomorrow = new Date();
  tomorrow.setHours(0, 0, 0, 0);
  tomorrow.setDate(tomorrow.getDate() + 1);
  const tomorrowIso = formatIsoDate(tomorrow);

  container.innerHTML = openDates.map(d => {
    const iso = formatIsoDate(d);
    const isSelected = state.selectedDate === iso;
    const dayLabel = iso === tomorrowIso ? 'Domani' : DAY_SHORT_IT[d.getDay()];
    return `
      <button type="button" class="quick-date-pill${isSelected ? ' selected' : ''}" data-date="${iso}" aria-pressed="${isSelected}">
        <span class="qd-day">${dayLabel}</span>
        <span class="qd-num">${d.getDate()}</span>
        <span class="qd-month">${MONTH_SHORT_IT[d.getMonth()]}</span>
      </button>
    `;
  }).join('');

  container.querySelectorAll('.quick-date-pill').forEach(btn => {
    btn.addEventListener('click', () => {
      state.selectedDate = btn.dataset.date;
      if (dateInput) dateInput.value = state.selectedDate;
      container.querySelectorAll('.quick-date-pill').forEach(p => {
        const active = p === btn;
        p.classList.toggle('selected', active);
        p.setAttribute('aria-pressed', String(active));
      });
      generateTimeSlots();
      updateWizardButtons();
    });
  });
}

function syncQuickDatesSelection() {
  document.querySelectorAll('.quick-date-pill').forEach(p => {
    const active = p.dataset.date === state.selectedDate;
    p.classList.toggle('selected', active);
    p.setAttribute('aria-pressed', String(active));
  });
}

function setupDateInput() {
  const dateInput = document.getElementById('booking-date');
  if (!dateInput) return;

  const tomorrow = new Date();
  tomorrow.setHours(0, 0, 0, 0);
  tomorrow.setDate(tomorrow.getDate() + 1);
  dateInput.min = formatIsoDate(tomorrow);

  // Preseleziona il prossimo giorno di apertura effettivo
  const nextOpen = getNextOpenDates(1)[0] || tomorrow;
  state.selectedDate = formatIsoDate(nextOpen);
  dateInput.value = state.selectedDate;

  dateInput.addEventListener('change', () => {
    state.selectedDate = dateInput.value;
    syncQuickDatesSelection();
    generateTimeSlots();
    updateWizardButtons();
  });

  renderQuickDates();
}

function fetchBookedTimes(date) {
  return new Promise((resolve, reject) => {
    const endpoint = config.booking.googleCalendarAvailabilityUrl.trim();
    const callbackName = `availabilityCallback_${Date.now()}_${Math.random().toString(36).slice(2)}`;
    const script = document.createElement('script');
    let timeoutId;

    const cleanup = () => {
      window.clearTimeout(timeoutId);
      delete window[callbackName];
      script.remove();
    };

    window[callbackName] = result => {
      cleanup();
      if (!result || result.error) {
        reject(new Error(result?.error || 'Risposta non valida dal calendario.'));
        return;
      }

      const validIntervals = Array.isArray(result.busy) && result.busy.every(interval =>
        Number.isInteger(interval.start) &&
        Number.isInteger(interval.end) &&
        interval.start >= 0 &&
        interval.end <= 1440 &&
        interval.start < interval.end
      );
      if (!validIntervals) {
        reject(new Error('Il calendario ha restituito intervalli non validi.'));
        return;
      }
      resolve(result.busy);
    };

    script.onerror = () => {
      cleanup();
      reject(new Error('Impossibile raggiungere il calendario.'));
    };

    timeoutId = window.setTimeout(() => {
      cleanup();
      reject(new Error('Il calendario non ha risposto in tempo.'));
    }, 10000);

    try {
      const url = new URL(endpoint);
      if (url.protocol !== 'https:') {
        throw new Error('L’indirizzo del calendario deve usare HTTPS.');
      }
      url.searchParams.set('date', date);
      url.searchParams.set('callback', callbackName);
      script.src = url.toString();
      script.async = true;
      document.head.appendChild(script);
    } catch (error) {
      cleanup();
      reject(error);
    }
  });
}

function isSlotBooked(time, duration, busyIntervals) {
  const [hours, minutes] = time.split(':').map(Number);
  const start = hours * 60 + minutes;
  return busyIntervals.some(interval =>
    start < interval.end && start + duration > interval.start
  );
}

function generateTimeSlots() {
  const container = document.getElementById('time-slots');
  const dateInput = document.getElementById('booking-date');
  const closedInfo = document.getElementById('closed-day-info');
  const availabilityInfo = document.getElementById('availability-info');
  if (!container || !dateInput) return;
  const requestId = ++availabilityRequestId;
  const previouslySelectedTime = state.selectedTime;
  state.selectedTime = null;

  if (!dateInput.value) {
    container.innerHTML = '';
    if (closedInfo) closedInfo.hidden = true;
    if (availabilityInfo) availabilityInfo.hidden = true;
    updateWizardButtons();
    return;
  }

  const date = parseLocalDate(dateInput.value);
  if (!date) return;

  const dayName = DAY_KEYS[date.getDay()];
  const salonHours = config.hours[dayName];

  if (!salonHours || !salonHours.open) {
    container.innerHTML = '';
    if (availabilityInfo) availabilityInfo.hidden = true;
    if (closedInfo) {
      closedInfo.hidden = false;
      closedInfo.textContent = `Il salone è chiuso in questo giorno (${salonHours?.label || 'Chiuso'}). Scegli una delle date disponibili qui sopra.`;
    }
    updateWizardButtons();
    return;
  }

  if (closedInfo) closedInfo.hidden = true;

  let start = salonHours.start;
  let end = salonHours.end;
  if (state.selectedStaff?.schedule?.[dayName]) {
    const sSchedule = state.selectedStaff.schedule[dayName];
    if (sSchedule.available) {
      start = sSchedule.start;
      end = sSchedule.end;
    } else {
      container.innerHTML = `<p class="time-slots-empty">${escapeHtml(state.selectedStaff.name)} non è disponibile in questa giornata. Prova un'altra data o scegli "Primo operatore disponibile".</p>`;
      if (availabilityInfo) availabilityInfo.hidden = true;
      updateWizardButtons();
      return;
    }
  }

  const duration = state.selectedService ? state.selectedService.duration : 30;
  const [startH, startM] = start.split(':').map(Number);
  const [endH, endM] = end.split(':').map(Number);
  const startMin = startH * 60 + startM;
  const endMin = endH * 60 + endM;

  const morning = [];
  const afternoon = [];
  for (let m = startMin; m + duration <= endMin; m += config.booking.slotDuration) {
    const h = String(Math.floor(m / 60)).padStart(2, '0');
    const min = String(m % 60).padStart(2, '0');
    const timeStr = `${h}:${min}`;
    if (m < 13 * 60) {
      morning.push(timeStr);
    } else {
      afternoon.push(timeStr);
    }
  }

  const allSlots = [...morning, ...afternoon];
  if (allSlots.length === 0) {
    container.innerHTML = `<p class="time-slots-empty">Nessun orario disponibile per la durata selezionata (${duration} min) in questo giorno.</p>`;
    if (availabilityInfo) availabilityInfo.hidden = true;
    updateWizardButtons();
    return;
  }

  const endpoint = config.booking.googleCalendarAvailabilityUrl.trim();
  if (!endpoint) {
    container.innerHTML = '<p class="time-slots-empty">La verifica delle prenotazioni non è ancora configurata.</p>';
    setAvailabilityMessage('Collega il calendario per mostrare gli orari realmente disponibili.', true);
    updateWizardButtons();
    return;
  }

  container.innerHTML = '<p class="time-slots-empty">Controllo gli orari sul calendario…</p>';
  setAvailabilityMessage('Verifica disponibilità in corso.');
  updateWizardButtons();

  fetchBookedTimes(dateInput.value)
    .then(busyIntervals => {
      if (requestId !== availabilityRequestId || dateInput.value !== formatIsoDate(date)) return;

      const renderGroup = (title, items) => {
        if (!items.length) return '';
        return `
          <div class="slot-group">
            <p class="slot-group-title">${title}</p>
            <div class="time-slots-grid">
              ${items.map(timeStr => {
                const booked = isSlotBooked(timeStr, duration, busyIntervals);
                const selected = !booked && previouslySelectedTime === timeStr;
                if (selected) state.selectedTime = timeStr;
                return `
                  <button type="button" class="time-slot${selected ? ' selected' : ''}${booked ? ' disabled' : ''}" data-time="${timeStr}" aria-pressed="${selected}"${booked ? ` disabled aria-label="${timeStr}, già prenotato" title="Già prenotato"` : ''}>
                    ${timeStr}
                  </button>
                `;
              }).join('')}
            </div>
          </div>
        `;
      };

      container.innerHTML = renderGroup('Mattina', morning) + renderGroup('Pomeriggio', afternoon);
      container.querySelectorAll('.time-slot:not(:disabled)').forEach(btn => {
        btn.addEventListener('click', () => {
          container.querySelectorAll('.time-slot').forEach(slot => {
            slot.classList.remove('selected');
            slot.setAttribute('aria-pressed', 'false');
          });
          btn.classList.add('selected');
          btn.setAttribute('aria-pressed', 'true');
          state.selectedTime = btn.dataset.time;
          state.maxReachedStep = Math.max(state.maxReachedStep, 4);
          updateStepperUI();
          updateWizardButtons();
        });
      });

      const availableCount = container.querySelectorAll('.time-slot:not(:disabled)').length;
      setAvailabilityMessage(availableCount
        ? 'Disponibilità aggiornata dal calendario.'
        : 'Non ci sono orari liberi per questo servizio nella data scelta.');
      updateWizardButtons();
    })
    .catch(error => {
      if (requestId !== availabilityRequestId) return;
      console.error('Errore durante la verifica del calendario:', error);
      container.innerHTML = '<p class="time-slots-empty">Non posso verificare gli orari. Riprova tra poco o contatta il salone.</p>';
      setAvailabilityMessage('Verifica del calendario non riuscita. Nessun orario è selezionabile finché non viene ripristinato il collegamento.', true);
      updateWizardButtons();
    });
}

function setAvailabilityMessage(message, isError = false) {
  const info = document.getElementById('availability-info');
  if (!info) return;
  info.textContent = message;
  info.classList.toggle('is-error', isError);
  info.hidden = !message;
}

// 10. Wizard Navigazione, Stepper, Riepilogo & Invio
function initBookingFlow() {
  const btnNext = document.querySelector('.btn-next');
  const btnPrev = document.querySelector('.btn-prev');

  btnNext?.addEventListener('click', () => {
    if (validateStep(state.currentStep)) {
      goToStep(state.currentStep + 1, true);
    }
  });

  btnPrev?.addEventListener('click', () => {
    goToStep(state.currentStep - 1, true);
  });

  // Stepper interattivo
  document.querySelectorAll('.stepper-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const target = Number(btn.dataset.goStep);
      if (target <= state.maxReachedStep && target !== state.currentStep) {
        if (target > 1 && !state.selectedService) return;
        if (target > 3 && (!state.selectedDate || !state.selectedTime)) return;
        goToStep(target, true);
      }
    });
  });

  // Pulizia errori live mentre l'utente scrive
  const nameInput = document.getElementById('client-name');
  const phoneInput = document.getElementById('client-phone');
  if (nameInput) {
    nameInput.addEventListener('input', () => clearFieldError(nameInput, 'client-name-error'));
  }
  if (phoneInput) {
    phoneInput.addEventListener('input', () => clearFieldError(phoneInput, 'client-phone-error'));
  }

  setupBookingActions();
  updateStepperUI();
  updateWizardButtons();
}

function renderSelectionBar() {
  const bar = document.getElementById('booking-selection-bar');
  if (!bar) return;
  if (!state.selectedService || state.currentStep === 1) {
    bar.hidden = true;
    return;
  }
  bar.hidden = false;
  bar.innerHTML = `
    <div class="booking-selection-info">
      <strong>${escapeHtml(state.selectedService.name)}</strong>
      <span>${escapeHtml(formatPrice(state.selectedService.price))} · ${escapeHtml(state.selectedService.duration)} min</span>
    </div>
    <button type="button" class="booking-selection-change">Cambia</button>
  `;
  bar.querySelector('.booking-selection-change')?.addEventListener('click', () => goToStep(1, true));
}

function updateStepperUI() {
  document.querySelectorAll('.stepper-item').forEach(item => {
    const stepNum = Number(item.dataset.stepIndicator);
    const btn = item.querySelector('.stepper-btn');
    const circle = item.querySelector('.stepper-circle');
    const isActive = stepNum === state.currentStep;
    const isCompleted = stepNum < state.currentStep;

    item.classList.toggle('active', isActive);
    item.classList.toggle('completed', isCompleted);

    if (circle) {
      circle.textContent = isCompleted ? '✓' : String(stepNum);
    }

    if (btn) {
      const canReach = stepNum <= state.maxReachedStep &&
        (stepNum === 1 || !!state.selectedService) &&
        (stepNum <= 3 || (!!state.selectedDate && !!state.selectedTime));
      btn.disabled = !canReach;
      if (isActive) {
        btn.setAttribute('aria-current', 'step');
      } else {
        btn.removeAttribute('aria-current');
      }
    }
  });
}

function scrollToBookingTop(toSection = false) {
  const target = toSection
    ? (document.getElementById('booking') || document.getElementById('booking-form-wrapper'))
    : (document.getElementById('booking-form-wrapper') || document.getElementById('booking'));
  if (!target) return;
  const headerH = document.getElementById('main-header')?.getBoundingClientRect().height || 64;
  const bannerEl = document.getElementById('notice-banner');
  const bannerH = bannerEl && !bannerEl.hidden ? bannerEl.getBoundingClientRect().height : 0;
  const targetY = target.getBoundingClientRect().top + window.scrollY - headerH - bannerH - (toSection ? 0 : 12);
  window.scrollTo({ top: Math.max(0, targetY), behavior: 'smooth' });
}

function goToStep(step, shouldScroll = false, scrollToSection = false) {
  const clamped = Math.max(1, Math.min(4, step));
  document.querySelectorAll('.booking-step').forEach(el => { el.hidden = true; });
  const nextStepEl = document.querySelector(`.booking-step[data-step="${clamped}"]`);
  if (nextStepEl) nextStepEl.hidden = false;

  state.currentStep = clamped;
  state.maxReachedStep = Math.max(state.maxReachedStep, clamped);

  if (clamped === 2) populateBookingStaff();
  if (clamped === 3) {
    renderQuickDates();
    generateTimeSlots();
  }
  if (clamped === 4) renderBookingSummary();

  renderSelectionBar();
  updateStepperUI();
  updateWizardButtons();

  if (shouldScroll) {
    scrollToBookingTop(scrollToSection);
  }
}

function validateStep(step) {
  if (step === 1 && !state.selectedService) return false;
  if (step === 3 && (!state.selectedDate || !state.selectedTime)) return false;
  return true;
}

function updateWizardButtons() {
  const btnNext = document.querySelector('.btn-next');
  const btnPrev = document.querySelector('.btn-prev');
  if (!btnNext || !btnPrev) return;

  btnPrev.hidden = state.currentStep === 1;
  btnNext.hidden = state.currentStep === 4;

  let canProceed = false;
  if (state.currentStep === 1) canProceed = !!state.selectedService;
  if (state.currentStep === 2) canProceed = true;
  if (state.currentStep === 3) canProceed = !!state.selectedDate && !!state.selectedTime;
  btnNext.disabled = !canProceed;

  btnNext.textContent = state.currentStep === 3 ? 'Riepilogo' : 'Avanti';
}

function renderBookingSummary() {
  document.getElementById('summary-service').textContent = state.selectedService?.name || '';
  document.getElementById('summary-staff').textContent = state.selectedStaff ? state.selectedStaff.name : 'Primo operatore disponibile';
  document.getElementById('summary-date').textContent = formatDateIt(state.selectedDate);
  document.getElementById('summary-time').textContent = state.selectedTime || '';
  document.getElementById('summary-duration').textContent = `${state.selectedService?.duration || 30} min`;
  document.getElementById('summary-price').textContent = formatPrice(state.selectedService?.price);
}

function setupBookingActions() {
  const container = document.getElementById('booking-actions-final');
  const hint = document.getElementById('booking-hint');
  if (!container) return;
  container.innerHTML = '';

  if (config.booking.enableWhatsAppBooking) {
    const btnWa = document.createElement('button');
    btnWa.type = 'button';
    btnWa.className = 'btn-whatsapp';
    btnWa.innerHTML = `${ICONS.whatsapp}<span>Prenota su WhatsApp</span>`;
    btnWa.addEventListener('click', handleWhatsAppBooking);
    container.appendChild(btnWa);
    if (hint) hint.hidden = false;
  } else if (hint) {
    hint.hidden = true;
  }
}

function setFieldError(input, errorId, message) {
  if (!input) return;
  input.classList.add('input-error');
  input.setAttribute('aria-invalid', 'true');
  const errEl = document.getElementById(errorId);
  if (errEl) {
    errEl.textContent = message;
    errEl.hidden = false;
  }
}

function clearFieldError(input, errorId) {
  if (!input) return;
  input.classList.remove('input-error');
  input.removeAttribute('aria-invalid');
  const errEl = document.getElementById(errorId);
  if (errEl) {
    errEl.textContent = '';
    errEl.hidden = true;
  }
}

function validateClientInputs() {
  const nameInput = document.getElementById('client-name');
  const phoneInput = document.getElementById('client-phone');
  const notesInput = document.getElementById('client-notes');

  const name = nameInput?.value.trim() || '';
  const phone = phoneInput?.value.trim() || '';
  const phoneDigits = phone.replace(/\D/g, '');

  let firstInvalid = null;

  if (name.length < 2) {
    setFieldError(nameInput, 'client-name-error', 'Inserisci il tuo nome e cognome.');
    firstInvalid = firstInvalid || nameInput;
  } else {
    clearFieldError(nameInput, 'client-name-error');
  }

  if (phoneDigits.length < 7) {
    setFieldError(phoneInput, 'client-phone-error', 'Inserisci un numero di telefono valido.');
    firstInvalid = firstInvalid || phoneInput;
  } else {
    clearFieldError(phoneInput, 'client-phone-error');
  }

  if (firstInvalid) {
    firstInvalid.focus({ preventScroll: true });
    firstInvalid.scrollIntoView({ behavior: 'smooth', block: 'center' });
    return false;
  }

  state.clientData.name = name;
  state.clientData.phone = phone;
  state.clientData.notes = notesInput?.value.trim() || '';
  return true;
}

function handleWhatsAppBooking() {
  if (!validateClientInputs()) return;
  const staffLabel = state.selectedStaff ? state.selectedStaff.name : 'Primo operatore disponibile';
  let msg = config.booking.whatsappConfirmationMessage
    .replace('{clientName}', state.clientData.name)
    .replace('{salonName}', config.brand.name)
    .replace('{service}', state.selectedService?.name || '')
    .replace('{date}', formatDateIt(state.selectedDate))
    .replace('{time}', state.selectedTime)
    .replace('{clientPhone}', state.clientData.phone);

  msg += `\nOperatore: ${staffLabel}`;
  if (state.clientData.notes) {
    msg += `\nNote: ${state.clientData.notes}`;
  }

  const waUrl = `https://wa.me/${config.contacts.whatsapp}?text=${encodeURIComponent(msg)}`;
  window.open(waUrl, '_blank', 'noopener,noreferrer');
  showSuccessModal('Richiesta pronta su WhatsApp! Premi "Invia" in chat per confermare il tuo appuntamento.');
}

// 11. Barra Fissa Mobile
function setupMobileBar() {
  const bar = document.querySelector('.mobile-action-bar');
  if (!bar) return;
  bar.innerHTML = '';
  if (config.booking.enablePhoneCall) {
    const tel = config.contacts.phone.replace(/\s+/g, '');
    bar.innerHTML += `<a href="tel:${escapeHtml(tel)}" class="mobile-bar-phone">${ICONS.phone}<span>Chiama</span></a>`;
  }
  if (config.booking.enableWhatsAppBooking) {
    bar.innerHTML += `<a href="https://wa.me/${escapeHtml(config.contacts.whatsapp)}" target="_blank" rel="noopener noreferrer" class="mobile-bar-whatsapp">${ICONS.whatsapp}<span>WhatsApp</span></a>`;
  }
  bar.innerHTML += `<a href="#booking" class="mobile-bar-book">${ICONS.calendar}<span>Prenota</span></a>`;
}

// 12. Modali (Successo, Privacy Policy, Cookie Policy)
function openModal(modal) {
  if (!modal) return;
  modal.hidden = false;
  document.body.classList.add('modal-open');
  requestAnimationFrame(() => modal.classList.add('show'));
}

function closeModal(modal) {
  if (!modal || modal.hidden) return;
  modal.classList.remove('show');
  document.body.classList.remove('modal-open');
  setTimeout(() => { modal.hidden = true; }, 260);
}

function showSuccessModal(msg) {
  const modal = document.getElementById('success-modal');
  if (!modal) return;
  modal.querySelector('.modal-note').textContent = msg;
  openModal(modal);
}

function setupModals() {
  const successModal = document.getElementById('success-modal');
  const legalModal = document.getElementById('legal-modal');

  [successModal, legalModal].forEach(modal => {
    if (!modal) return;
    modal.querySelector('.modal-overlay')?.addEventListener('click', () => closeModal(modal));
    modal.querySelector('.modal-close')?.addEventListener('click', () => closeModal(modal));
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      closeModal(successModal);
      closeModal(legalModal);
    }
  });

  const privacyLink = document.getElementById('privacy-link');
  const cookieLink = document.getElementById('cookie-link');

  if (privacyLink && legalModal) {
    privacyLink.addEventListener('click', (e) => {
      e.preventDefault();
      document.getElementById('legal-modal-title').textContent = 'Privacy Policy';
      document.getElementById('legal-modal-body').textContent =
        `In conformità al GDPR (Reg. UE 2016/679), i dati raccolti da ${config.legal.companyName} (P.IVA ${config.legal.vatNumber}) vengono utilizzati esclusivamente per la gestione dell'appuntamento richiesto tramite WhatsApp o contatto telefonico. Nessun dato viene ceduto a terzi né salvato su server esterni da questa pagina.`;
      openModal(legalModal);
    });
  }

  if (cookieLink && legalModal) {
    cookieLink.addEventListener('click', (e) => {
      e.preventDefault();
      document.getElementById('legal-modal-title').textContent = 'Cookie Policy';
      document.getElementById('legal-modal-body').textContent =
        `Questo sito utilizza esclusivamente risorse tecniche essenziali per la visualizzazione dei font e delle immagini. Non vengono utilizzati cookie di profilazione né tracciamenti pubblicitari di terze parti senza il tuo esplicito consenso.`;
      openModal(legalModal);
    });
  }
}