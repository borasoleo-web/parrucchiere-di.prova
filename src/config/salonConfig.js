// ===== CONFIGURAZIONE SALONE (UNICA FONTE DI DATI) =====

// ⚙️ Impostazioni generali
export const config = {
  // Brand & Stile
  brand: {
    name: "Salone Demo Hair Studio",
    slogan: "La tua bellezza, la nostra passione.",
    logo: "/images/logo.png",
    primaryColor: "#4a5d4e", // Verde salvia
    accentColor: "#bfa588",   // Oro/bronzo
    favicon: "/images/favicon.png"
  },

  // Contatti
  contacts: {
    address: "Via Giuseppe Mazzini, 23, 36040 Grisignano di Zocco VI",
    mapsLink: "https://maps.app.goo.gl/YOUR_MAPS_LINK",
    phone: "+39 348 098 1761",
    whatsapp: "3480981761",
    email: "info@salonedemo.it",
    social: {
      instagram: "https://www.instagram.com/salonedemo",
      facebook: "https://www.facebook.com/salonedemo",
      tiktok: "https://www.tiktok.com/@salonedemo"
    }
  },

  // Orari e disponibilità
  hours: {
    monday: { open: false, start: "09:00", end: "19:00" },
    tuesday: { open: true, start: "09:00", end: "19:00" },
    wednesday: { open: true, start: "09:00", end: "19:00" },
    thursday: { open: true, start: "09:00", end: "19:00" },
    friday: { open: true, start: "09:00", end: "19:00" },
    saturday: { open: true, start: "08:30", end: "17:00" },
    sunday: { open: false }
  },

  // Impostazioni di prenotazione
  booking: {
    slotDuration: 30, // minuti
    enablePhoneCall: true,
    enableWhatsAppBooking: true,
    enableEmailBooking: true,
    // Email form (Web3Forms)
    emailFormAccessKey: "YOUR_WEB3FORMS_ACCESS_KEY",
    // Messaggio WhatsApp di conferma per il cliente
    whatsappConfirmationMessage: "Ciao {clientName}, ti confermiamo l'appuntamento da {salonName} per {service} il {date} alle {time}. A presto!",
    // Messaggio WhatsApp per il salone (inviato via email)
    salonWhatsAppMessage: "Nuova prenotazione: {clientName}, {service}, {date} {time}. Tel: {clientPhone}"
  },

  // Catalogo servizi (demo)
  services: [
    {
      id: "balayage",
      category: "Colore & Luce",
      name: "Balayage Signature",
      duration: 180,
      price: 95,
      description: "Schiariture naturali e sfumature sartoriali"
    },
    {
      id: "taglio-donna",
      category: "Taglio & Stile",
      name: "Taglio Donna Personalizzato",
      duration: 60,
      price: 45,
      description: "Consulenza inclusa per un look perfetto"
    },
    {
      id: "piega",
      category: "Taglio & Stile",
      name: "Piega & Trattamento",
      duration: 45,
      price: 25,
      description: "Lavaggio curativo + massaggio cutaneo"
    }
  ],

  // Team (demo)
  staff: [
    {
      id: "silvia",
      name: "Silvia Bonfiglioli",
      role: "Parrucchiera - Fondatrice",
      photo: "/images/staff/silvia.jpg",
      specialties: ["Balayage", "Colorazione luminosa"],
      services: ["balayage", "taglio-donna"],
      schedule: {
        monday: { available: false },
        tuesday: { available: true, start: "09:00", end: "19:00" },
        wednesday: { available: true, start: "09:00", end: "19:00" },
        thursday: { available: true, start: "09:00", end: "19:00" },
        friday: { available: true, start: "09:00", end: "19:00" },
        saturday: { available: true, start: "08:30", end: "17:00" },
        sunday: { available: false }
      },
      bio: "Fondatrice dello studio, esperta in Balayage e colorazioni naturali. 20+ anni di esperienza."
    }
  ],

  // SEO e meta
  seo: {
    title: "Salone Demo Hair Studio - Prenota il tuo appuntamento",
    description: "Parrucchiere professionale a Grisignano di Zocco. Balayage, tagli personalizzati, piega. Prenota online in 30 secondi.",
    keywords: "parrucchiere, balayage, taglio donna, piega, Grisignano di Zocco, prenotazione online",
    image: "https://salonedemo.it/og-image.jpg"
  }
};

// Funzione per ottenere un servizio specifico
export function getService(serviceId) {
  for (const cat of config.services) {
    const svc = cat.find(s => s.id === serviceId);
    if (svc) return { ...svc, category: cat.category };
  }
  return null;
}

// Funzione per ottenere lo staff disponibile per un servizio
export function getAvailableStaff(serviceId) {
  return config.staff.filter(member =>
    member.services.includes(serviceId)
  );
}

// Funzione per formattare gli orari
export function formatTime(timeStr) {
  return timeStr.replace(/\s+/g, '');
}

// Funzione per generare il messaggio WhatsApp dinamico
export function generateWhatsAppMessage(bookingData) {
  const {
    clientName, phone, serviceId, staffId, date, time, notes
  } = bookingData;
  const service = getService(serviceId);
  const staff = staffId ? config.staff.find(s => s.id === staffId) : null;

  const msg = config.booking.whatsappConfirmationMessage
    .replace('{clientName}', clientName)
    .replace('{salonName}', config.brand.name)
    .replace('{service}', service?.name || 'Servizio')
    .replace('{date}', date)
    .replace('{time}', time)
    .replace('{notes}', notes || '');

  return encodeURIComponent(msg);
}

// Funzione per il messaggio al salone (inviato via email)
export function generateSalonMessage(bookingData) {
  const {
    clientName, phone, serviceId, date, time, notes
  } = bookingData;
  const service = getService(serviceId);

  const msg = config.booking.salonWhatsAppMessage
    .replace('{clientName}', clientName)
    .replace('{service}', service?.name || 'Servizio')
    .replace('{date}', date)
    .replace('{time}', time)
    .replace('{clientPhone}', phone)
    .replace('{notes}', notes || '');

  return msg;
}

// Funzione per generare slot orari disponibili
export function generateTimeSlots(date, serviceId, staffId) {
  const day = new Date(date).toLocaleDateString('en-US', { weekday: 'long' }).toLowerCase();
  const service = getService(serviceId);
  const staff = staffId ? config.staff.find(s => s.id === staffId) : null;

  // Orari salone
  const salonHours = config.hours[day];
  if (!salonHours || !salonHours.open) return [];

  // Orari staff (se selezionato)
  let workStart = salonHours.start;
  let workEnd = salonHours.end;
  if (staff && staff.schedule[day]?.available) {
    workStart = staff.schedule[day].start;
    workEnd = staff.schedule[day].end;
  }

  const slotDuration = config.booking.slotDuration;
  const slots = [];
  let current = new Date(`${date}T${workStart}:00`);
  const end = new Date(`${date}T${workEnd}:00`);

  while (current < end) {
    const next = new Date(current.getTime() + slotDuration * 60000);
    if (next <= end) {
      const h = current.getHours().toString().padStart(2, '0');
      const m = current.getMinutes().toString().padStart(2, '0');
      const timeStr = `${h}:${m}`;

      // Verifica se è un orario passato (se è oggi)
      const isPast = new Date().toDateString() === current.toDateString() && current < new Date();

      slots.push({ time: timeStr, past: isPast });
    }
    current = next;
  }

  return slots;
}

// Funzione per verificare disponibilità oraria
export function isSlotAvailable(slot, date, serviceId, staffId) {
  const day = new Date(date).toLocaleDateString('en-US', { weekday: 'long' }).toLowerCase();
  // Qui potresti aggiungere logiche di prenotazione (es. database mock)
  return true; // Per ora, tutti gli slot sono disponibili
}

// Esporta l'intera configurazione
export default config;