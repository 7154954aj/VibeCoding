// ===== جابه‌جایی بین صفحه‌ها و شروع برنامه =====
const navButtons = document.querySelectorAll("nav [data-page]");
const pages = document.querySelectorAll(".page");

function showPage(name) {
  pages.forEach(p => p.classList.toggle("active", p.id === name));
  navButtons.forEach(b => b.classList.toggle("active", b.dataset.page === name));
  // اگر صفحه تابع به‌روزرسانی ثبت کرده، اجراش کن
  if (onPageShow[name]) onPageShow[name]();
}

navButtons.forEach(b => {
  b.addEventListener("click", () => showPage(b.dataset.page));
});

// کلیک روی کارت‌های خانه، به صفحه‌ی مربوطه می‌بره
document.querySelectorAll("[data-go]").forEach(card => {
  card.addEventListener("click", () => showPage(card.dataset.go));
});

showPage("home");