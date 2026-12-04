// ===== صفحه‌ی پروژه‌ها =====
const PROJECT_STATUSES = {
  planned: "برنامه‌ریزی‌شده",
  doing: "در حال انجام",
  paused: "متوقف شده",
  done: "تمام‌شده",
};

let projects = loadData("projects", []);

const projectInput = document.getElementById("project-input");
const addProjectBtn = document.getElementById("add-project");
const projectList = document.getElementById("project-list");
const miniProjectList = document.getElementById("mini-project-list");

// ----- پروژه‌های اصلی -----
function renderMainProjects() {
  projectList.innerHTML = "";

  if (projects.length === 0) {
    const li = document.createElement("li");
    li.className = "empty";
    li.textContent = "هنوز پروژه‌ی اصلی‌ای ثبت نشده.";
    projectList.appendChild(li);
    return;
  }

  projects.forEach((project, index) => {
    const li = document.createElement("li");
    li.className = "item";

    const info = document.createElement("div");
    info.className = "item-info";
    const title = document.createElement("span");
    title.textContent = project.title;
    const date = document.createElement("small");
    date.textContent = formatDate(project.createdAt);
    info.append(title, date);

    const select = makeStatusSelect(PROJECT_STATUSES, project.status, newStatus => {
      project.status = newStatus;
      saveData("projects", projects);
    });

    const delBtn = document.createElement("button");
    delBtn.className = "delete";
    delBtn.textContent = "حذف";
    delBtn.addEventListener("click", () => {
      projects.splice(index, 1);
      saveData("projects", projects);
      renderMainProjects();
    });

    const actions = document.createElement("div");
    actions.className = "item-actions";
    actions.append(select, delBtn);

    li.append(info, actions);
    projectList.appendChild(li);
  });
}

function addProject() {
  const title = projectInput.value.trim();
  if (title === "") return;
  projects.push({ title, status: "planned", createdAt: Date.now() });
  saveData("projects", projects);
  renderMainProjects();
  projectInput.value = "";
}

addProjectBtn.addEventListener("click", addProject);
projectInput.addEventListener("keydown", e => {
  if (e.key === "Enter") addProject();
});

// ----- مینی‌پروژه‌ها (نگاهی به ایده‌ها، نه لیست جدا) -----
function getMiniProjects() {
  return ideas.filter(idea => idea.status === "reviewing" || idea.status === "doing");
}

function renderMiniProjects() {
  miniProjectList.innerHTML = "";

  const minis = getMiniProjects();

  if (minis.length === 0) {
    const li = document.createElement("li");
    li.className = "empty";
    li.textContent = "فعلاً ایده‌ای در حال بررسی یا انجام نیست. وضعیت یک ایده رو عوض کن تا اینجا بیاد.";
    miniProjectList.appendChild(li);
    return;
  }

  minis.forEach(idea => {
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
      renderMiniProjects(); // اگه وضعیت از «بررسی/انجام» خارج شد، از این لیست می‌ره
    });

    li.append(info, select);
    miniProjectList.appendChild(li);
  });
}

// ----- پیش‌نمایش پروژه‌ها در خانه -----
function renderProjectsPreview() {
  const list = document.getElementById("home-projects");
  list.innerHTML = "";

  const items = [];

  projects.forEach(project => {
    if (project.status === "doing") {
      items.push({
        text: project.title,
        label: PROJECT_STATUSES[project.status],
        key: project.status,
      });
    }
  });

  getMiniProjects().forEach(idea => {
    items.push({
      text: idea.text,
      label: IDEA_STATUSES[idea.status],
      key: idea.status,
    });
  });

  const firstThree = items.slice(0, 3);

  if (firstThree.length === 0) {
    const li = document.createElement("li");
    li.className = "empty";
    li.textContent = "پروژه‌ی فعالی نیست.";
    list.appendChild(li);
    return;
  }

  firstThree.forEach(item => {
    const li = document.createElement("li");
    const text = document.createElement("span");
    text.textContent = item.text;
    li.append(text, makeBadge(item.label, item.key));
    list.appendChild(li);
  });
}

homePreviews.projects = renderProjectsPreview;
onPageShow.projects = function () {
  renderMainProjects();
  renderMiniProjects();
};