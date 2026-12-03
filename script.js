// ===== ابزارهای کمکی برای خواندن و نوشتن داده =====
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

// ===== تم (روشن / تیره) =====
const themeBtn = document.getElementById("theme-toggle");

function applyTheme(theme) {
  document.documentElement.dataset.theme = theme;
  themeBtn.textContent = theme === "dark" ? "☀️" : "🌙";
  localStorage.setItem("theme", theme);
}

const savedTheme = localStorage.getItem("theme");
const systemPrefersDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
applyTheme(savedTheme || (systemPrefersDark ? "dark" : "light"));

themeBtn.addEventListener("click", () => {
  const current = document.documentElement.dataset.theme;
  applyTheme(current === "dark" ? "light" : "dark");
});

// ===== جابه‌جایی بین صفحه‌ها =====
const navButtons = document.querySelectorAll("nav [data-page]");
const pages = document.querySelectorAll(".page");

function showPage(name) {
  pages.forEach(p => p.classList.toggle("active", p.id === name));
  navButtons.forEach(b => b.classList.toggle("active", b.dataset.page === name));
  if (name === "home") renderHome();
}

navButtons.forEach(b => {
  b.addEventListener("click", () => showPage(b.dataset.page));
});

// کلیک روی کارت‌های خانه، به صفحه‌ی مربوطه می‌بره
document.querySelectorAll("[data-go]").forEach(card => {
  card.addEventListener("click", () => showPage(card.dataset.go));
});

// ===== ایده‌ها =====
const STATUSES = {
  new: "جدید",
  thinking: "در حال بررسی",
  done: "انجام‌شده",
};

// ایده‌های قدیمی فقط متن بودن؛ اینجا به شکل جدید تبدیل می‌شن
let ideas = loadData("ideas", []).map(item =>
  typeof item === "string"
    ? { text: item, status: "new", createdAt: Date.now() }
    : item
);
saveData("ideas", ideas);

const ideaInput = document.getElementById("idea-input");
const addIdeaBtn = document.getElementById("add-idea");
const ideaList = document.getElementById("idea-list");

function statusBadge(status) {
  const span = document.createElement("span");
  span.className = "badge badge-" + status;
  span.textContent = STATUSES[status];
  return span;
}

function renderIdeas() {
  ideaList.innerHTML = "";

  ideas.forEach((idea, index) => {
    const li = document.createElement("li");
    li.className = "idea";

    const info = document.createElement("div");
    info.className = "idea-info";
    const title = document.createElement("span");
    title.textContent = idea.text;
    const date = document.createElement("small");
    date.textContent = formatDate(idea.createdAt);
    info.append(title, date);

    const select = document.createElement("select");
    for (const [value, label] of Object.entries(STATUSES)) {
      const option = document.createElement("option");
      option.value = value;
      option.textContent = label;
      select.appendChild(option);
    }
    select.value = idea.status;
    select.addEventListener("change", () => {
      idea.status = select.value;
      saveData("ideas", ideas);
    });

    const delBtn = document.createElement("button");
    delBtn.className = "delete";
    delBtn.textContent = "حذف";
    delBtn.addEventListener("click", () => {
      ideas.splice(index, 1);
      saveData("ideas", ideas);
      renderIdeas();
    });

    const actions = document.createElement("div");
    actions.className = "idea-actions";
    actions.append(select, delBtn);

    li.append(info, actions);
    ideaList.appendChild(li);
  });
}

function addIdea() {
  const text = ideaInput.value.trim();
  if (text === "") return;
  ideas.push({ text, status: "new", createdAt: Date.now() });
  saveData("ideas", ideas);
  renderIdeas();
  ideaInput.value = "";
}

addIdeaBtn.addEventListener("click", addIdea);
ideaInput.addEventListener("keydown", e => {
  if (e.key === "Enter") addIdea();
});

// ===== پیش‌نمایش ایده‌ها در خانه =====
function renderHome() {
  const list = document.getElementById("home-ideas");
  list.innerHTML = "";

  const latest = ideas.slice(-3).reverse(); // سه تای آخر، تازه‌ترین اول

  if (latest.length === 0) {
    const li = document.createElement("li");
    li.className = "empty";
    li.textContent = "هنوز ایده‌ای ثبت نشده.";
    list.appendChild(li);
    return;
  }

  latest.forEach(idea => {
    const li = document.createElement("li");
    const text = document.createElement("span");
    text.textContent = idea.text;
    li.append(text, statusBadge(idea.status));
    list.appendChild(li);
  });
}

// ===== شروع =====
renderIdeas();
showPage("home");