import config from './config/salonConfig.js';
import supabaseConfig from './config/supabaseConfig.js';

const loginPanel = document.getElementById('admin-login-panel');
const dashboard = document.getElementById('admin-dashboard');
const loginForm = document.getElementById('admin-login-form');
const appointmentForm = document.getElementById('admin-appointment-form');
const appointmentRows = document.getElementById('admin-appointment-rows');
const statusMessage = document.getElementById('admin-status');
const sessionStorageKey = 'salon-admin-session';
let session = readSession();
let appointments = [];

function isConfigured() {
  return Boolean(supabaseConfig.url.trim() && supabaseConfig.anonKey.trim());
}

function getProjectUrl() {
  if (!isConfigured()) {
    throw new Error('Configurazione Supabase non completata.');
  }
  return supabaseConfig.url.trim().replace(/\/+$/, '');
}

function setStatus(message, isError = false) {
  statusMessage.textContent = message;
  statusMessage.classList.toggle('is-error', isError);
  statusMessage.hidden = !message;
}

function readSession() {
  try {
    const stored = sessionStorage.getItem(sessionStorageKey);
    return stored ? JSON.parse(stored) : null;
  } catch {
    sessionStorage.removeItem(sessionStorageKey);
    return null;
  }
}

function saveSession(nextSession) {
  session = nextSession;
  sessionStorage.setItem(sessionStorageKey, JSON.stringify(nextSession));
}

function clearSession() {
  session = null;
  sessionStorage.removeItem(sessionStorageKey);
}

async function request(path, { method = 'GET', body, token = supabaseConfig.anonKey, prefer } = {}) {
  const headers = {
    apikey: supabaseConfig.anonKey,
    Authorization: `Bearer ${token}`
  };
  if (body !== undefined) headers['Content-Type'] = 'application/json';
  if (prefer) headers.Prefer = prefer;

  const response = await fetch(`${getProjectUrl()}${path}`, {
    method,
    headers,
    body: body === undefined ? undefined : JSON.stringify(body)
  });
  const responseText = await response.text();
  let payload = null;
  if (responseText) {
    try {
      payload = JSON.parse(responseText);
    } catch {
      throw new Error('Risposta non valida dal servizio Supabase.');
    }
  }

  if (!response.ok) {
    throw new Error(payload?.message || payload?.msg || payload?.error_description || `Errore Supabase (${response.status}).`);
  }
  return payload;
}

async function getAccessToken() {
  if (!session) throw new Error('Effettua di nuovo l’accesso.');
  if (session.expiresAt > Date.now() + 60000) return session.access_token;

  const refreshed = await request('/auth/v1/token?grant_type=refresh_token', {
    method: 'POST',
    body: { refresh_token: session.refresh_token }
  });
  saveSession({
    ...refreshed,
    expiresAt: Date.now() + refreshed.expires_in * 1000
  });
  return session.access_token;
}

async function databaseRequest(path, options = {}) {
  const token = await getAccessToken();
  return request(`/rest/v1/appointments${path}`, { ...options, token });
}

function setAuthenticated(isAuthenticated) {
  loginPanel.hidden = isAuthenticated;
  dashboard.hidden = !isAuthenticated;
  if (!isAuthenticated) return;

  document.getElementById('admin-email').value = session.user.email;
  setStatus('');
  loadAppointments().catch(error => setStatus(error.message, true));
}

function renderStaffOptions() {
  const select = document.getElementById('appointment-staff');
  config.staff.forEach(member => {
    const option = document.createElement('option');
    option.value = member.id;
    option.textContent = member.name;
    select.appendChild(option);
  });
}

function todayIso() {
  const today = new Date();
  const year = today.getFullYear();
  const month = String(today.getMonth() + 1).padStart(2, '0');
  const day = String(today.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function staffName(staffId) {
  return config.staff.find(member => member.id === staffId)?.name || 'Tutto il salone';
}

function renderAppointments() {
  appointmentRows.replaceChildren();
  appointments.forEach(appointment => {
    const row = document.createElement('tr');
    const dateCell = document.createElement('td');
    const timeCell = document.createElement('td');
    const durationCell = document.createElement('td');
    const staffCell = document.createElement('td');
    const actionCell = document.createElement('td');
    const deleteButton = document.createElement('button');

    dateCell.textContent = appointment.appointment_date;
    timeCell.textContent = appointment.start_time.slice(0, 5);
    durationCell.textContent = `${appointment.duration_minutes} min`;
    staffCell.textContent = staffName(appointment.staff_id);
    deleteButton.type = 'button';
    deleteButton.className = 'admin-secondary-button';
    deleteButton.textContent = 'Elimina';
    deleteButton.setAttribute('aria-label', `Elimina appuntamento del ${appointment.appointment_date} alle ${appointment.start_time.slice(0, 5)}`);
    deleteButton.addEventListener('click', () => deleteAppointment(appointment.id));
    actionCell.appendChild(deleteButton);
    row.append(dateCell, timeCell, durationCell, staffCell, actionCell);
    appointmentRows.appendChild(row);
  });

  if (!appointments.length) {
    const row = document.createElement('tr');
    const cell = document.createElement('td');
    cell.colSpan = 5;
    cell.textContent = 'Nessun appuntamento futuro inserito.';
    row.appendChild(cell);
    appointmentRows.appendChild(row);
  }
}

async function loadAppointments() {
  const query = new URLSearchParams({
    select: 'id,appointment_date,start_time,duration_minutes,staff_id',
    appointment_date: `gte.${todayIso()}`,
    order: 'appointment_date.asc,start_time.asc',
    limit: '200'
  });
  appointments = await databaseRequest(`?${query}`);
  renderAppointments();
}

function toMinutes(time) {
  const [hours, minutes] = time.split(':').map(Number);
  return hours * 60 + minutes;
}

function appointmentConflicts(date, time, duration, staffId) {
  const start = toMinutes(time);
  const end = start + duration;
  return appointments.some(appointment => {
    if (appointment.appointment_date !== date) return false;
    if (staffId && appointment.staff_id && appointment.staff_id !== staffId) return false;

    const bookedStart = toMinutes(appointment.start_time);
    const bookedEnd = bookedStart + appointment.duration_minutes;
    return start < bookedEnd && end > bookedStart;
  });
}

async function deleteAppointment(id) {
  if (!window.confirm('Vuoi eliminare questo appuntamento?')) return;
  try {
    await databaseRequest(`?id=eq.${encodeURIComponent(id)}`, { method: 'DELETE' });
    await loadAppointments();
    setStatus('Appuntamento eliminato.');
  } catch (error) {
    setStatus(error.message, true);
  }
}

loginForm.addEventListener('submit', async event => {
  event.preventDefault();
  setStatus('Accesso in corso.');
  const formData = new FormData(loginForm);
  try {
    const result = await request('/auth/v1/token?grant_type=password', {
      method: 'POST',
      body: {
        email: formData.get('email'),
        password: formData.get('password')
      }
    });
    saveSession({
      ...result,
      expiresAt: Date.now() + result.expires_in * 1000
    });
    loginForm.reset();
    setAuthenticated(true);
  } catch (error) {
    setStatus(error.message, true);
  }
});

appointmentForm.addEventListener('submit', async event => {
  event.preventDefault();
  if (!appointmentForm.reportValidity()) return;

  const formData = new FormData(appointmentForm);
  const appointment = {
    appointment_date: formData.get('date'),
    start_time: formData.get('time'),
    duration_minutes: Number(formData.get('duration')),
    staff_id: formData.get('staff') || null
  };
  if (appointmentConflicts(
    appointment.appointment_date,
    appointment.start_time,
    appointment.duration_minutes,
    appointment.staff_id
  )) {
    setStatus('Questo orario si sovrappone a un appuntamento già inserito per lo stesso operatore.', true);
    return;
  }

  try {
    await databaseRequest('', {
      method: 'POST',
      body: appointment,
      prefer: 'return=minimal'
    });
    appointmentForm.reset();
    document.getElementById('appointment-date').min = todayIso();
    document.getElementById('appointment-date').value = todayIso();
    document.getElementById('appointment-duration').value = '60';
    await loadAppointments();
    setStatus('Appuntamento salvato: l’orario ora risulta occupato sul sito.');
  } catch (error) {
    setStatus(error.message, true);
  }
});

document.getElementById('admin-logout').addEventListener('click', () => {
  clearSession();
  setAuthenticated(false);
  setStatus('Sei uscito.');
});

function initialize() {
  if (!isConfigured()) {
    setStatus('Prima di usare il pannello configura URL e chiave anonima di Supabase in src/config/supabaseConfig.js.', true);
    loginForm.querySelectorAll('input, button').forEach(element => { element.disabled = true; });
    return;
  }

  renderStaffOptions();
  document.getElementById('appointment-date').min = todayIso();
  document.getElementById('appointment-date').value = todayIso();
  if (!config.staff.length) {
    document.getElementById('appointment-staff').disabled = true;
  }

  if (session) {
    setAuthenticated(true);
  } else {
    setAuthenticated(false);
  }
}

initialize();
