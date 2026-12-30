import supabaseConfig from '../config/supabaseConfig.js';

function getProjectUrl() {
  const url = supabaseConfig.url.trim().replace(/\/+$/, '');
  if (!url || !supabaseConfig.anonKey.trim()) {
    throw new Error('Configurazione Supabase mancante.');
  }
  return url;
}

export async function getAppointmentsForDate(date) {
  const url = new URL(`${getProjectUrl()}/rest/v1/appointments`);
  url.searchParams.set('select', 'staff_id,start_time,duration_minutes');
  url.searchParams.set('appointment_date', `eq.${date}`);

  const response = await fetch(url, {
    headers: {
      apikey: supabaseConfig.anonKey,
      Authorization: `Bearer ${supabaseConfig.anonKey}`
    }
  });

  if (!response.ok) {
    throw new Error(`Supabase ha restituito l’errore ${response.status}.`);
  }

  const appointments = await response.json();
  if (!Array.isArray(appointments)) {
    throw new Error('Risposta non valida dal database.');
  }
  return appointments;
}
