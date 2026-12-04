// ===== صفحه‌ی ایده‌ها =====
const IDEA_STATUSES = {
  new: "جدید",
  reviewing: "در حال بررسی",
  doing: "در حال انجام",
  paused: "متوقف شده",
  success: "اجرای موفق",
  rejected: "رد شده",
};

// اسم‌های قدیمی وضعیت‌ها به اسم‌های جدید تبدیل می‌شن
const OLD_STATUS_NAMES = { thinking: "reviewing", done: "success" };

let ideas = loadData("ideas", []).map(item => {
  // ایده‌های خیلی قدیمی فقط متن بودن
  if (typeof item === "string") {
    return { text: item, status: "new", createdAt: Date.now() };
  }
  if (OLD_STATUS_NAMES[item.status]) {
    item.status = OLD_STATUS_NAMES[item.status];
  }
  if (!IDEA_STATUSES[item.status]) {
    item.status = "new";
  }
  return item;
});
saveData("ideas", ideas);

const ideaInput = document.getElementById("idea-input");
const addIdeaBtn = document.getElementById("add-idea");
const ideaList = document.getElementById("idea-list");

function renderIdeas() {
  ideaList.innerHTML = "";

  if (ideas.length === 0) {
    const li = document.createElement("li");
    li.className = "empty";
    li.textContent = "هنوز ایده‌ای ثبت نشده.";
    ideaList.appendChild(li);
    return;
  }

  ideas.forEach((idea, index) => {
    const li = document.createElement("li");
    li.className = "item";

    const info = document.createElement("div");
    info.className = "item-info";
    const title = document.createElement("span");
    title.textContent = idea.text;
    const date = document.createElement("small");
    date.textContent = formatDate(idea.createdAt);
    info.append(title, date);

    const select = makeStatusSelect(IDEA_STATUSES, idea.status, newStatus => {
      idea.status = newStatus;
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
    actions.className = "item-actions";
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
function renderIdeasPreview() {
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
    li.append(text, makeBadge(IDEA_STATUSES[idea.status], idea.status));
    list.appendChild(li);
  });
}

homePreviews.ideas = renderIdeasPreview;
onPageShow.ideas = renderIdeas;