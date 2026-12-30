// ===== CONFIGURAZIONE SALONE (UNICA FONTE DI DATI PER IL TEMPLATE VENDIBILE) =====

export const config = {
  // 1. Brand & Stile
  brand: {
    name: "Atelier Hair Studio",
    slogan: "Il tuo stile, senza attese.",
    logoText: "Atelier",
    logoSubtext: "Hair Studio",
    primaryColor: "#4a5d4e", // Verde salvia elegante
    accentColor: "#bfa588",   // Oro / Bronzo
    bgLight: "#f9f7f5"
  },

  // 2. Dati Fiscali & Legali (Obbligatori per legge in Italia)
  legal: {
    companyName: "Atelier Hair Studio di Mario Rossi",
    vatNumber: "IT 03919020242",
    taxCode: "RSSMRA80A01F205Z",
    privacyPolicyUrl: "#privacy-modal",
    cookiePolicyUrl: "#cookie-modal"
  },

  // 3. Banner Avvisi & Chiusura Ferie (Dinamico)
  notice: {
    enabled: true,
    type: "info", // "info", "warning", "closure"
    title: "✨ Promo Primavera:",
    message: "Prenota online il tuo Balayage e ricevi in omaggio il trattamento Gloss lucidante!",
    closable: true
  },

  // 4. Contatti & Social
  contacts: {
    address: "Via Giuseppe Mazzini, 23, 36040 Grisignano di Zocco (VI)",
    mapsLink: "https://maps.google.com/?q=Via+Giuseppe+Mazzini+23+Grisignano+di+Zocco",
    phone: "+39 348 098 1761",
    whatsapp: "3480981761",
    social: {
      instagram: "https://www.instagram.com/",
      facebook: "https://www.facebook.com/",
      tiktok: "https://www.tiktok.com/"
    }
  },

  // 5. Orari di Apertura
  hours: {
    monday: { open: false, label: "Chiuso" },
    tuesday: { open: true, start: "09:00", end: "19:00", label: "09:00 - 19:00" },
    wednesday: { open: true, start: "09:00", end: "19:00", label: "09:00 - 19:00" },
    thursday: { open: true, start: "09:00", end: "19:00", label: "09:00 - 19:00" },
    friday: { open: true, start: "09:00", end: "19:00", label: "09:00 - 19:00" },
    saturday: { open: true, start: "08:30", end: "17:00", label: "08:30 - 17:00" },
    sunday: { open: false, label: "Chiuso" }
  },

  // 6. Impostazioni Canali di Prenotazione
  booking: {
    slotDuration: 30, // minuti
    googleCalendarAvailabilityUrl: "https://script.google.com/macros/s/AKfycbzWsaaFfptb1267E_Rc6FjB8f6xxiaBmkwCoOys5RNKbivpvNCC5mqwLJiJ5JJ7NbMK_A/exec", // URL del deployment Google Apps Script
    enablePhoneCall: true,
    enableWhatsAppBooking: true,
    whatsappConfirmationMessage: "Ciao {salonName}, vorrei richiedere una prenotazione per {service} il giorno {date} alle {time}. Nome: {clientName}, Tel: {clientPhone}",
    salonWhatsAppMessage: "Nuova prenotazione da confermare: {clientName} per {service} il {date} alle {time}. Tel: {clientPhone}"
  },

  // 7. Catalogo Servizi Completo (Diviso per Categoria)
  services: [
    {
      id: "balayage-signature",
      category: "Colore & Luce",
      name: "Balayage Signature",
      duration: 180,
      price: 95,
      description: "Schiariture naturali a mano libera con sfumature sartoriali e tonalizzazione inclusa."
    },
    {
      id: "colore-gloss",
      category: "Colore & Luce",
      name: "Colore Base + Gloss",
      duration: 90,
      price: 55,
      description: "Copertura ricrescita al 100% con bagni di luce ravvivanti ad alta brillantezza."
    },
    {
      id: "taglio-donna",
      category: "Taglio & Stile",
      name: "Taglio Donna Personalizzato",
      duration: 60,
      price: 45,
      description: "Consulenza d'immagine, lavaggio curativo, taglio sartoriale e piega inclusa."
    },
    {
      id: "piega-trattamento",
      category: "Taglio & Stile",
      name: "Piega & Ritual Hair Spa",
      duration: 45,
      price: 25,
      description: "Lavaggio con massaggio cutaneo rilassante, maschera specifica e piega duratura."
    },
    {
      id: "ricostruzione-cheratina",
      category: "Trattamenti Spa",
      name: "Ricostruzione alla Cheratina",
      duration: 60,
      price: 65,
      description: "Trattamento intensivo rinvigorente per riparare e ripristinare la fibra capillare."
    },
    {
      id: "extension-su-misura",
      category: "Trattamenti Spa",
      name: "Applicazione Extension",
      duration: 120,
      price: "Su consulenza",
      description: "Integrazione ciocche naturali per volume e lunghezza da sogno."
    }
  ],

  // 8. Team Operatori
  staff: [
    {
      id: "silvia-b",
      name: "Silvia",
      role: "Art Director & Master Colorist",
      photo: "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=400&h=400&fit=crop&crop=face",
      bio: "Specializzata in tecniche di schiaritura Balayage e correzioni colore. Oltre 15 anni di esperienza nel settore.",
      services: ["balayage-signature", "colore-gloss", "taglio-donna", "ricostruzione-cheratina"]
    },
    {
      id: "marco-v",
      name: "Marco",
      role: "Senior Stylist",
      photo: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=400&h=400&fit=crop&crop=face",
      bio: "Esperto in tagli geometrici, pieghe mossa naturali e trattamenti curativi per cute e capello.",
      services: ["taglio-donna", "piega-trattamento", "ricostruzione-cheratina"]
    }
  ],

  // 9. Galleria Foto Lavori Reali (Showcase Prima / Dopo & Salone)
  gallery: [
    {
      title: "Balayage Biondo Sabbia",
      category: "Colorazione",
      image: "https://images.unsplash.com/photo-1562322140-8baeececf3df?w=600&h=600&fit=crop"
    },
    {
      title: "Taglio Bob & Piega Mossa",
      category: "Taglio",
      image: "https://images.unsplash.com/photo-1560066984-138dadb4c035?w=600&h=600&fit=crop"
    },
    {
      title: "Trattamento Gloss & Lucentezza",
      category: "Cura",
      image: "https://images.unsplash.com/photo-1522337360788-8b13dee7a37e?w=600&h=600&fit=crop"
    },
    {
      title: "Interno Salone & Area Spa",
      category: "Salone",
      image: "https://images.unsplash.com/photo-1521590832167-7bcbfaa6381f?w=600&h=600&fit=crop"
    }
  ],

  // 10. Recensioni Reali dei Clienti (Social Proof)
  reviews: [
    {
      name: "Marzia P.",
      rating: 5,
      text: "Ho avuto un'esperienza davvero positiva! Silvia è stata professionale e attenta fin dal primo momento. Il Balayage è venuto perfetto!",
      date: "Recensione Google 5.0 ★"
    },
    {
      name: "Fabiana P.",
      rating: 5,
      text: "Silvia e il suo team hanno una grande passione. Capelli lucidissimi e piega che dura giorni. Salone consigliatissimo!",
      date: "Recensione Google 5.0 ★"
    },
    {
      name: "Anna R.",
      rating: 5,
      text: "Ti senti coccolata dal primo istante: caffè di benvenuto, consulenza attenta e grande puntualità negli orari.",
      date: "Recensione Google 5.0 ★"
    }
  ],

  // 11. Tracciamento Analytics (opzionale)
  analytics: {
    googleAnalyticsId: "", // Es: "G-XXXXXXXXXX"
    facebookPixelId: ""    // Es: "1234567890"
  }
};

export default config;