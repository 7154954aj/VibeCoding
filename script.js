// ----- جابه‌جایی بین صفحه‌ها -----
const navButtons = document.querySelectorAll("nav button");
const pages = document.querySelectorAll(".page");

function showPage(name) {
  pages.forEach(p => p.classList.toggle("active", p.id === name));
  navButtons.forEach(b => b.classList.toggle("active", b.dataset.page === name));
}

navButtons.forEach(b => {
  b.addEventListener("click", () => showPage(b.dataset.page));
});

showPage("home");

// ----- صفحه‌ی ایده‌ها -----
const ideaInput = document.getElementById("idea-input");
const addIdeaBtn = document.getElementById("add-idea");
const ideaList = document.getElementById("idea-list");

// خواندن ایده‌های ذخیره‌شده (اگر چیزی نبود، لیست خالی)
let ideas = JSON.parse(localStorage.getItem("ideas")) || [];

function saveIdeas() {
  localStorage.setItem("ideas", JSON.stringify(ideas));
}

function renderIdeas() {
  ideaList.innerHTML = "";
  ideas.forEach((text, index) => {
    const li = document.createElement("li");

    const span = document.createElement("span");
    span.textContent = text;

    const delBtn = document.createElement("button");
    delBtn.textContent = "حذف";
    delBtn.addEventListener("click", () => {
      ideas.splice(index, 1);
      saveIdeas();
      renderIdeas();
    });

    li.append(span, delBtn);
    ideaList.appendChild(li);
  });
}

addIdeaBtn.addEventListener("click", () => {
  const text = ideaInput.value.trim();
  if (text === "") return;
  ideas.push(text);
  saveIdeas();
  renderIdeas();
  ideaInput.value = "";
});

renderIdeas();