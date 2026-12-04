// ===== صفحه‌ی تقویم =====
// ساختار داده: calendarDays = { "1405-09-13": { note: "..." } }
let calendarDays = loadData("calendarDays", {});

let today = toPersian(new Date());
let viewYear = today.y;
let viewMonth = today.m;

const calGrid = document.getElementById("cal-grid");
const calTitle = document.getElementById("cal-title");
const dayDialog = document.getElementById("day-dialog");
const dayDialogBody = document.getElementById("day-dialog-body");

function dayKey(y, m, d) {
  return y + "-" + String(m).padStart(2, "0") + "-" + String(d).padStart(2, "0");
}

function getDayNote(y, m, d) {
  const day = calendarDays[dayKey(y, m, d)];
  return day && day.note ? day.note : "";
}

function setDayNote(key, text) {
  const day = calendarDays[key] || {};
  if (text.trim() === "") {
    delete day.note;
  } else {
    day.note = text;
  }
  // اگر چیزی برای اون روز نمونده، کلیدش رو هم پاک کن
  if (Object.keys(day).length === 0) {
    delete calendarDays[key];
  } else {
    calendarDays[key] = day;
  }
  saveData("calendarDays", calendarDays);
}

// همه‌ی مناسبت‌های یک روز: تعطیلات، تولدها، مناسبت‌های شخصی و میلادی
function getOccasions(y, m, d, gDate) {
  const list = [];
  const key = m + "-" + d;

  if (FIXED_HOLIDAYS[key]) {
    list.push({ kind: "holiday", name: FIXED_HOLIDAYS[key] });
  }
  const lunar = LUNAR_HOLIDAYS[y];
  if (lunar && lunar[key]) {
    list.push({ kind: "holiday", name: lunar[key] });
  }

  personalEvents.forEach(ev => {
    if (ev.month === m && ev.day === d) {
      list.push({ kind: ev.type, name: ev.title, icon: EVENT_ICONS[ev.type] });
    }
  });

  const gKey = (gDate.getMonth() + 1) + "-" + gDate.getDate();
  const greg = GREGORIAN_OCCASIONS[gKey];
  if (greg) {
    list.push({ kind: "occasion", name: greg.name, icon: greg.icon });
  }

  return list;
}

function makeIcon(emoji) {
  const span = document.createElement("span");
  span.textContent = emoji;
  return span;
}

// ----- رسم ماه -----
function renderCalendar() {
  calTitle.textContent = PERSIAN_MONTHS[viewMonth - 1] + " " + faNum(viewYear);
  calGrid.innerHTML = "";

  // ردیف اسم روزهای هفته
  WEEKDAY_SHORT.forEach((name, i) => {
    const div = document.createElement("div");
    div.className = "cal-weekday" + (i === 6 ? " friday" : "");
    div.textContent = name;
    div.title = WEEKDAY_NAMES[i];
    calGrid.appendChild(div);
  });

  // خانه‌های خالی قبل از روز اول ماه
  const firstDate = toGregorian(viewYear, viewMonth, 1);
  const offset = weekdayIndex(firstDate);
  for (let i = 0; i < offset; i++) {
    calGrid.appendChild(document.createElement("div"));
  }

  const count = daysInMonth(viewYear, viewMonth);

  for (let d = 1; d <= count; d++) {
    const gDate = new Date(firstDate);
    gDate.setDate(firstDate.getDate() + d - 1);

    const occ = getOccasions(viewYear, viewMonth, d, gDate);
    const isHoliday = occ.some(o => o.kind === "holiday");
    const hasSpecial = occ.some(o => o.kind !== "holiday");

    const btn = document.createElement("button");
    btn.className = "day";
    if (weekdayIndex(gDate) === 6) btn.classList.add("friday");
    if (isHoliday) btn.classList.add("holiday");
    if (hasSpecial) btn.classList.add("has-special");
    if (viewYear === today.y && viewMonth === today.m && d === today.d) {
      btn.classList.add("today");
    }
    btn.title = occ.map(o => o.name).join(" / ");

    const num = document.createElement("span");
    num.className = "day-num";
    num.textContent = faNum(d);

    // ایکون‌ها (هر ایکون فقط یک بار)
    const icons = document.createElement("div");
    icons.className = "day-icons";
    const seen = new Set();
    occ.forEach(o => {
      if (o.icon && !seen.has(o.icon)) {
        seen.add(o.icon);
        icons.appendChild(makeIcon(o.icon));
      }
    });
    if (getDayNote(viewYear, viewMonth, d)) {
      icons.appendChild(makeIcon("📝"));
    }

    btn.append(num, icons);

    if (occ.length > 0) {
      const label = document.createElement("span");
      label.className = "day-label";
      label.textContent = occ[0].name;
      btn.appendChild(label);
    }

    const dayNumber = d;
    btn.addEventListener("click", () => openDay(viewYear, viewMonth, dayNumber));
    calGrid.appendChild(btn);
  }
}

// ----- پنل یک روز -----
function openDay(y, m, d) {
  const gDate = toGregorian(y, m, d);
  const key = dayKey(y, m, d);
  const occ = getOccasions(y, m, d, gDate);

  dayDialogBody.innerHTML = "";

  const header = document.createElement("header");
  header.className = "dialog-header";
  const title = document.createElement("h2");
  title.textContent =
    WEEKDAY_NAMES[weekdayIndex(gDate)] + " " + faNum(d) + " " + PERSIAN_MONTHS[m - 1] + " " + faNum(y);
  const closeBtn = document.createElement("button");
  closeBtn.className = "icon-btn";
  closeBtn.textContent = "✕";
  closeBtn.setAttribute("aria-label", "بستن");
  closeBtn.addEventListener("click", () => dayDialog.close());
  header.append(title, closeBtn);
  dayDialogBody.appendChild(header);

  // مناسبت‌های اون روز
  if (occ.length > 0) {
    const ul = document.createElement("ul");
    ul.className = "occ-list";
    occ.forEach(o => {
      const li = document.createElement("li");
      li.className = "occ-item";
      const text = document.createElement("span");
      text.textContent = (o.icon ? o.icon + " " : "") + o.name;
      li.appendChild(text);
      if (o.kind === "holiday") {
        const tag = document.createElement("span");
        tag.className = "tag-holiday";
        tag.textContent = "تعطیل";
        li.appendChild(tag);
      }
      ul.appendChild(li);
    });
    dayDialogBody.appendChild(ul);
  }

  // توضیحات (ذخیره‌ی خودکار موقع نوشتن)
  const label = document.createElement("label");
  label.htmlFor = "day-note";
  label.textContent = "توضیحات";
  const textarea = document.createElement("textarea");
  textarea.id = "day-note";
  textarea.placeholder = "هر چیزی که برای این روز می‌خوای بنویس...";
  textarea.value = getDayNote(y, m, d);
  textarea.addEventListener("input", () => setDayNote(key, textarea.value));
  dayDialogBody.append(label, textarea);

  dayDialog.showModal();
}

// با بسته شدن پنل، ماه دوباره رسم می‌شه (تا ایکون 📝 به‌روز بشه)
dayDialog.addEventListener("close", renderCalendar);

// کلیک بیرون از پنل، اون رو می‌بنده
dayDialog.addEventListener("click", e => {
  if (e.target === dayDialog) dayDialog.close();
});

// ----- جابه‌جایی بین ماه‌ها -----
function changeMonth(delta) {
  viewMonth += delta;
  if (viewMonth > 12) {
    viewMonth = 1;
    viewYear++;
  }
  if (viewMonth < 1) {
    viewMonth = 12;
    viewYear--;
  }
  renderCalendar();
}

function goToCurrentMonth() {
  today = toPersian(new Date());
  viewYear = today.y;
  viewMonth = today.m;
  renderCalendar();
}

document.getElementById("cal-prev").addEventListener("click", () => changeMonth(-1));
document.getElementById("cal-next").addEventListener("click", () => changeMonth(1));
document.getElementById("cal-today").addEventListener("click", goToCurrentMonth);

// ----- پیش‌نمایش در خانه: امروز، فردا و پس‌فردا -----
const PREVIEW_LABELS = ["امروز", "فردا", "پس‌فردا"];

function renderCalendarPreview() {
  const list = document.getElementById("home-calendar");
  list.innerHTML = "";

  const now = new Date();

  for (let i = 0; i < 3; i++) {
    const gDate = new Date(now.getFullYear(), now.getMonth(), now.getDate() + i, 12);
    const p = toPersian(gDate);
    const occ = getOccasions(p.y, p.m, p.d, gDate);
    const note = getDayNote(p.y, p.m, p.d);

    const parts = [];
    occ.forEach(o => parts.push((o.icon ? o.icon + " " : "") + o.name));
    if (note) parts.push("📝 " + note.split("\n")[0].slice(0, 30));

    const li = document.createElement("li");

    const name = document.createElement("span");
    name.className = "preview-day";
    name.textContent = PREVIEW_LABELS[i] + " · " + faNum(p.d) + " " + PERSIAN_MONTHS[p.m - 1];

    const summary = document.createElement("span");
    summary.className = "preview-summary";
    summary.textContent = parts.length > 0 ? parts.join(" • ") : "برنامه‌ای ثبت نشده";

    li.append(name, summary);
    list.appendChild(li);
  }
}

homePreviews.calendar = renderCalendarPreview;
onPageShow.calendar = goToCurrentMonth;