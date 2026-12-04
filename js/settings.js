// ===== صفحه‌ی تنظیمات: تولدها و مناسبت‌های شخصی =====
const EVENT_TYPES = { birthday: "تولد", occasion: "مناسبت" };
const EVENT_ICONS = { birthday: "🎂", occasion: "🎉" };

let personalEvents = loadData("personalEvents", []);

const evType = document.getElementById("ev-type");
const evTitle = document.getElementById("ev-title");
const evMonth = document.getElementById("ev-month");
const evDay = document.getElementById("ev-day");
const evAdd = document.getElementById("ev-add");
const evError = document.getElementById("ev-error");
const evList = document.getElementById("ev-list");

// پر کردن منوهای کشویی
for (const [value, label] of Object.entries(EVENT_TYPES)) {
  const option = document.createElement("option");
  option.value = value;
  option.textContent = label;
  evType.appendChild(option);
}

PERSIAN_MONTHS.forEach((name, index) => {
  const option = document.createElement("option");
  option.value = index + 1;
  option.textContent = name;
  evMonth.appendChild(option);
});

function renderPersonalEvents() {
  evList.innerHTML = "";

  if (personalEvents.length === 0) {
    const li = document.createElement("li");
    li.className = "empty";
    li.textContent = "هنوز چیزی ثبت نشده.";
    evList.appendChild(li);
    return;
  }

  // مرتب‌سازی بر اساس ماه و روز (روی یک کپی، تا لیست اصلی به هم نخوره)
  const sorted = personalEvents.slice().sort((a, b) => a.month - b.month || a.day - b.day);

  sorted.forEach(ev => {
    const li = document.createElement("li");
    li.className = "item";

    const info = document.createElement("div");
    info.className = "item-info";
    const title = document.createElement("span");
    title.textContent = EVENT_ICONS[ev.type] + " " + ev.title;
    const date = document.createElement("small");
    date.textContent = faNum(ev.day) + " " + PERSIAN_MONTHS[ev.month - 1];
    info.append(title, date);

    const delBtn = document.createElement("button");
    delBtn.className = "delete";
    delBtn.textContent = "حذف";
    delBtn.addEventListener("click", () => {
      personalEvents = personalEvents.filter(e => e.id !== ev.id);
      saveData("personalEvents", personalEvents);
      renderPersonalEvents();
    });

    li.append(info, delBtn);
    evList.appendChild(li);
  });
}

function addPersonalEvent() {
  const title = evTitle.value.trim();
  const month = Number(evMonth.value);
  const day = Number(evDay.value);

  if (title === "") {
    evError.textContent = "یک عنوان بنویس.";
    return;
  }
  if (!Number.isInteger(day) || day < 1 || day > monthMaxDays(month)) {
    evError.textContent = "روز باید بین ۱ تا " + faNum(monthMaxDays(month)) + " باشد.";
    return;
  }

  evError.textContent = "";
  personalEvents.push({ id: Date.now(), type: evType.value, title, month, day });
  saveData("personalEvents", personalEvents);
  evTitle.value = "";
  evDay.value = "";
  renderPersonalEvents();
}

evAdd.addEventListener("click", addPersonalEvent);
evTitle.addEventListener("keydown", e => {
  if (e.key === "Enter") addPersonalEvent();
});

onPageShow.settings = renderPersonalEvents;