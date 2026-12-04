// ===== ابزارهای مشترک =====
function loadData(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback; // اگر داده خراب بود، سایت از کار نیفته
  }
}

function saveData(key, value) {
  localStorage.setItem(key, JSON.stringify(value));
}

function formatDate(ms) {
  return new Intl.DateTimeFormat("fa-IR-u-ca-persian", {
    month: "long",
    day: "numeric",
  }).format(ms);
}

// هر صفحه، تابع پیش‌نمایش خودش برای صفحه‌ی خانه رو اینجا ثبت می‌کنه
const homePreviews = {};

// هر صفحه، تابعی ثبت می‌کنه که هر بار صفحه نشون داده شد اجرا بشه
const onPageShow = {};

// ساخت برچسب رنگی وضعیت
function makeBadge(label, key) {
  const span = document.createElement("span");
  span.className = "badge badge-" + key;
  span.textContent = label;
  return span;
}

// ساخت منوی کشویی برای انتخاب وضعیت
function makeStatusSelect(statuses, current, onChange) {
  const select = document.createElement("select");
  select.className = "status-select";
  for (const [value, label] of Object.entries(statuses)) {
    const option = document.createElement("option");
    option.value = value;
    option.textContent = label;
    select.appendChild(option);
  }
  select.value = current;
  select.addEventListener("change", () => onChange(select.value));
  return select;
}