export function normalizeFieldValue(field, value) {
  if (value === undefined || value === null || value === '') return null;
  if (field.type === 'number') {
    const number = Number(value);
    if (!Number.isFinite(number)) throw new Error(`${field.label} must be a valid number.`);
    return number;
  }
  if (field.key === 'weekday' || field.key === 'priority') {
    const number = Number(value);
    if (!Number.isInteger(number)) throw new Error(`${field.label} must be a whole number.`);
    return number;
  }
  return typeof value === 'string' ? value.trim() || null : value;
}

export function validateRow(table, row) {
  if (table === 'timetable_slots') {
    if (!Number.isInteger(row.weekday) || row.weekday < 0 || row.weekday > 6) {
      throw new Error('Choose a valid day of the week.');
    }
    if (!row.starts || !row.ends || row.starts >= row.ends) {
      throw new Error('The end time must be later than the start time.');
    }
  }
  if (table === 'semesters' && row.start_date && row.end_date && row.end_date < row.start_date) {
    throw new Error('The semester end date cannot be before its start date.');
  }
  if (table === 'tasks' && row.minutes !== null && row.minutes <= 0) {
    throw new Error('Minutes must be greater than zero.');
  }
  return row;
}

function timeToMinutes(value) {
  const [hours, minutes] = String(value).split(':').map(Number);
  return hours * 60 + minutes;
}

export function hasTimeOverlap(candidate, existing, ignoreId = null) {
  const start = timeToMinutes(candidate.starts);
  const end = timeToMinutes(candidate.ends);
  return existing.some(slot => {
    if (slot.id === ignoreId || Number(slot.weekday) !== Number(candidate.weekday)) return false;
    return start < timeToMinutes(slot.ends) && end > timeToMinutes(slot.starts);
  });
}
