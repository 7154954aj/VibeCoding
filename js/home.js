// ===== صفحه‌ی خانه =====
// همه‌ی پیش‌نمایش‌هایی که صفحه‌ها ثبت کردن، یکی‌یکی اجرا می‌شن
function renderHome() {
  Object.values(homePreviews).forEach(render => render());
}

onPageShow.home = renderHome;