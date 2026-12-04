// ===== ابزارهای تاریخ شمسی (بدون کتابخانه، با کمک خود مرورگر) =====
const PERSIAN_MONTHS = [
  "فروردین", "اردیبهشت", "خرداد", "تیر", "مرداد", "شهریور",
  "مهر", "آبان", "آذر", "دی", "بهمن", "اسفند",
];

// هفته از شنبه شروع می‌شه
const WEEKDAY_NAMES = ["شنبه", "یکشنبه", "دوشنبه", "سه‌شنبه", "چهارشنبه", "پنجشنبه", "جمعه"];
const WEEKDAY_SHORT = ["ش", "ی", "د", "س", "چ", "پ", "ج"];

// عدد انگلیسی ← فارسی (مثلاً 1405 ← ۱۴۰۵)
function faNum(n) {
  return String(n).replace(/\d/g, digit => "۰۱۲۳۴۵۶۷۸۹"[digit]);
}

const persianFormatter = new Intl.DateTimeFormat("en-US-u-ca-persian-nu-latn", {
  year: "numeric",
  month: "numeric",
  day: "numeric",
});

// تاریخ میلادی ← شمسی
function toPersian(date) {
  const parts = persianFormatter.formatToParts(date);
  const get = types => Number(parts.find(p => types.includes(p.type)).value);
  return { y: get(["year", "relatedYear"]), m: get(["month"]), d: get(["day"]) };
}

// تاریخ شمسی ← میلادی (ساعت ۱۲ ظهر، تا ساعت تابستانی مشکل درست نکنه)
function toGregorian(y, m, d) {
  const dayOfYear = (m <= 6 ? (m - 1) * 31 : 186 + (m - 7) * 30) + d;
  const date = new Date(y + 621, 2, 20 + dayOfYear, 12);

  // حدس اولیه ممکنه یک روز اختلاف داشته باشه؛ اصلاحش می‌کنیم
  for (let i = 0; i < 5; i++) {
    const p = toPersian(date);
    const diff = (p.y - y) * 372 + (p.m - m) * 31 + (p.d - d);
    if (diff === 0) break;
    date.setDate(date.getDate() - Math.sign(diff));
  }
  return date;
}

// تعداد روزهای یک ماه شمسی
function daysInMonth(y, m) {
  if (m <= 6) return 31;
  if (m <= 11) return 30;
  // اسفند: ۲۹ یا ۳۰ روز (سال کبیسه)
  const next = toGregorian(y, 12, 29);
  next.setDate(next.getDate() + 1);
  return toPersian(next).m === 12 ? 30 : 29;
}

// بیشترین روز ممکن یک ماه (بدون توجه به سال)
function monthMaxDays(m) {
  return m <= 6 ? 31 : 30;
}

// شنبه = ۰ ... جمعه = ۶
function weekdayIndex(date) {
  return (date.getDay() + 1) % 7;
}