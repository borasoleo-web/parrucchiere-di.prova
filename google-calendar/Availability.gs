const CALENDAR_ID = 'd1cfefcebcb1603037ee5225c1e9c9ccc2e98ca0627b14bb5b6c9874426d5904@group.calendar.google.com';

function doGet(e) {
  const callback = e && e.parameter && e.parameter.callback;
  if (!callback || !/^availabilityCallback_[A-Za-z0-9_]+$/.test(callback)) {
    return jsonp_('availabilityCallback_invalid', { error: 'Callback non valido.' });
  }

  const dateValue = e.parameter.date || '';
  if (!/^\d{4}-\d{2}-\d{2}$/.test(dateValue)) {
    return jsonp_(callback, { error: 'Data non valida.' });
  }

  const parts = dateValue.split('-').map(Number);
  const dayStart = new Date(parts[0], parts[1] - 1, parts[2]);
  if (
    dayStart.getFullYear() !== parts[0] ||
    dayStart.getMonth() !== parts[1] - 1 ||
    dayStart.getDate() !== parts[2]
  ) {
    return jsonp_(callback, { error: 'Data non valida.' });
  }
  const dayEnd = new Date(parts[0], parts[1] - 1, parts[2] + 1);

  try {
    const calendar = CalendarApp.getCalendarById(CALENDAR_ID);
    if (!calendar) {
      return jsonp_(callback, { error: 'Calendario non trovato. Controlla il CALENDAR_ID nello script.' });
    }

    const timezone = Session.getScriptTimeZone();
    const busy = calendar.getEvents(dayStart, dayEnd).map(event => {
      if (event.isAllDayEvent()) {
        return { start: 0, end: 1440 };
      }

      const start = Math.max(event.getStartTime().getTime(), dayStart.getTime());
      const end = Math.min(event.getEndTime().getTime(), dayEnd.getTime());
      return {
        start: minuteOfDay_(new Date(start), dayStart, dayEnd, timezone),
        end: minuteOfDay_(new Date(end), dayStart, dayEnd, timezone)
      };
    }).filter(interval => interval.start < interval.end);

    return jsonp_(callback, { date: dateValue, busy: busy });
  } catch (error) {
    console.error(error);
    return jsonp_(callback, { error: 'Errore nella lettura del calendario. Controlla autorizzazioni e impostazioni dello script.' });
  }
}

function minuteOfDay_(date, dayStart, dayEnd, timezone) {
  if (date.getTime() <= dayStart.getTime()) return 0;
  if (date.getTime() >= dayEnd.getTime()) return 1440;
  const time = Utilities.formatDate(date, timezone, 'HH:mm').split(':').map(Number);
  return time[0] * 60 + time[1];
}

function jsonp_(callback, payload) {
  return ContentService
    .createTextOutput(callback + '(' + JSON.stringify(payload) + ');')
    .setMimeType(ContentService.MimeType.JAVASCRIPT);
}
