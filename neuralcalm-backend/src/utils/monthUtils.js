export const formatMonthLong = (date = new Date()) => {
  // "February 2026"
  return date.toLocaleString('en-US', { month: 'long', year: 'numeric' });
};

export const toMonthStart = (date = new Date()) => {
  const d = new Date(date);
  d.setDate(1);
  d.setHours(0, 0, 0, 0);
  return d;
};

export const getMonthKeyFromDate = (date) => formatMonthLong(date);

export const getMonthKeyFromMonthIndex = (year, monthIndexZeroBased) => {
  // monthIndexZeroBased: 0..11
  const d = new Date(year, monthIndexZeroBased, 1, 0, 0, 0, 0);
  return formatMonthLong(d);
};

export const getMonthNumbersForMonthKey = (monthKey) => {
  // monthKey expected: "February 2026"
  // Convert it to YYYY-MM boundaries.
  const [monthName, yearStr] = monthKey.split(' ');
  const year = Number(yearStr);

  const monthIndex = [
    'january', 'february', 'march', 'april', 'may', 'june',
    'july', 'august', 'september', 'october', 'november', 'december'
  ].indexOf(monthName.toLowerCase());

  if (monthIndex < 0 || !Number.isFinite(year)) {
    throw new Error(`Invalid month key: ${monthKey}`);
  }

  const start = new Date(year, monthIndex, 1, 0, 0, 0, 0);
  const end = new Date(year, monthIndex + 1, 1, 0, 0, 0, 0); // exclusive

  const ym = `${year}-${String(monthIndex + 1).padStart(2, '0')}`;

  return { year, monthIndex, monthKey, start, end, ym };
};

export const getPrevMonthKey = (monthKey) => {
  const { start } = getMonthNumbersForMonthKey(monthKey);
  const prev = new Date(start);
  prev.setMonth(prev.getMonth() - 1);
  return formatMonthLong(prev);
};

