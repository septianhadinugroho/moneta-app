export const formatRupiah = (amount: number | string): string => {
  const numericAmount = typeof amount === 'string' ? parseFloat(amount) : amount;
  if (isNaN(numericAmount)) return 'Rp 0';

  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0,
  }).format(numericAmount);
};

export const formatLocalDateInput = (dateInput?: string | Date): string => {
  const d = dateInput ? new Date(dateInput) : new Date();
  if (isNaN(d.getTime())) return formatLocalDateInput();
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

export const getYesterdayLocalDateInput = (): string => {
  const yesterday = new Date();
  yesterday.setDate(yesterday.getDate() - 1);
  return formatLocalDateInput(yesterday);
};

/**
 * Combines a YYYY-MM-DD local date string with the time of referenceDate (if provided) or now,
 * returning a UTC ISO timestamp.
 */
export const combineLocalDateWithTime = (
  selectedDateStr: string,
  referenceDate?: string | Date
): string => {
  const ref = referenceDate ? new Date(referenceDate) : new Date();
  const timeSource = isNaN(ref.getTime()) ? new Date() : ref;
  if (!selectedDateStr) return timeSource.toISOString();

  const [year, month, day] = selectedDateStr.split('-').map(Number);
  return new Date(
    year,
    month - 1,
    day,
    timeSource.getHours(),
    timeSource.getMinutes(),
    timeSource.getSeconds(),
    timeSource.getMilliseconds()
  ).toISOString();
};

/**
 * Computes days until a monthly dueDay (1-31), handling end-of-month rollover
 * when the next month's due date falls within reminderDays.
 */
export const getDaysUntilDueDate = (
  dueDay: number,
  reminderDays = 3,
  today: Date = new Date()
): number => {
  const todayStart = new Date(today.getFullYear(), today.getMonth(), today.getDate());
  const daysInThisMonth = new Date(today.getFullYear(), today.getMonth() + 1, 0).getDate();
  const thisMonthTarget = new Date(
    today.getFullYear(),
    today.getMonth(),
    Math.min(dueDay, daysInThisMonth)
  );
  const msPerDay = 24 * 60 * 60 * 1000;
  const diffThisMonth = Math.round((thisMonthTarget.getTime() - todayStart.getTime()) / msPerDay);

  if (diffThisMonth >= 0) {
    return diffThisMonth;
  }

  const daysInNextMonth = new Date(today.getFullYear(), today.getMonth() + 2, 0).getDate();
  const nextMonthTarget = new Date(
    today.getFullYear(),
    today.getMonth() + 1,
    Math.min(dueDay, daysInNextMonth)
  );
  const diffNextMonth = Math.round((nextMonthTarget.getTime() - todayStart.getTime()) / msPerDay);

  return diffNextMonth <= reminderDays ? diffNextMonth : diffThisMonth;
};
