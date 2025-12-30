const storageKey = "workoutDiaryEntries";
const intensityLabels = {
  low: "낮음",
  medium: "보통",
  high: "높음",
  "rpe-1": "RPE 1",
  "rpe-2": "RPE 2",
  "rpe-3": "RPE 3",
  "rpe-4": "RPE 4",
  "rpe-5": "RPE 5",
  "rpe-6": "RPE 6",
  "rpe-7": "RPE 7",
  "rpe-8": "RPE 8",
  "rpe-9": "RPE 9",
  "rpe-10": "RPE 10"
};
const typeLabels = {
  running: "러닝",
  pilates: "필라테스",
  stretching: "스트레칭",
  other: "기타"
};

const form = document.getElementById("entryForm");
const dateInput = document.getElementById("date");
const typeInput = document.getElementById("type");
const durationInput = document.getElementById("duration");
const intensityInput = document.getElementById("intensity");
const distanceInput = document.getElementById("distance");
const paceInput = document.getElementById("pace");
const memoInput = document.getElementById("memo");
const runningFields = document.getElementById("runningFields");
const entriesContainer = document.getElementById("entries");
const emptyState = document.getElementById("emptyState");
const filterType = document.getElementById("filterType");
const filterRange = document.getElementById("filterRange");
const summaryDays = document.getElementById("summaryDays");
const summaryCount = document.getElementById("summaryCount");
const summaryMinutes = document.getElementById("summaryMinutes");
const summaryDistance = document.getElementById("summaryDistance");
const calendarTitle = document.getElementById("calendarTitle");
const calendarGrid = document.getElementById("calendarGrid");
const prevMonthBtn = document.getElementById("prevMonth");
const nextMonthBtn = document.getElementById("nextMonth");
const selectedDateLabel = document.getElementById("selectedDateLabel");
const clearDateBtn = document.getElementById("clearDate");

const today = new Date();
const todayValue = today.toISOString().split("T")[0];
dateInput.value = todayValue;
let currentMonth = new Date(today.getFullYear(), today.getMonth(), 1);
let selectedDate = null;

const getEntries = () => {
  try {
    const raw = localStorage.getItem(storageKey);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch (error) {
    return [];
  }
};

const saveEntries = (entries) => {
  localStorage.setItem(storageKey, JSON.stringify(entries));
};

const daysAgo = (days) => {
  const anchor = new Date();
  anchor.setHours(0, 0, 0, 0);
  anchor.setDate(anchor.getDate() - (days - 1));
  return anchor;
};

const withinDays = (dateValue, days) => {
  const start = daysAgo(days);
  const entryDate = new Date(`${dateValue}T00:00`);
  return entryDate >= start;
};

const renderSummary = (entries) => {
  const recentEntries = entries.filter((entry) => withinDays(entry.date, 7));
  const totalCount = recentEntries.length;
  const totalMinutes = recentEntries.reduce((sum, entry) => sum + Number(entry.duration || 0), 0);
  const runningDistance = recentEntries
    .filter((entry) => entry.type === "running" && entry.distance)
    .reduce((sum, entry) => sum + Number(entry.distance), 0);

  summaryDays.textContent = `${totalCount}회 · ${totalMinutes}분`;
  summaryCount.textContent = totalCount;
  summaryMinutes.textContent = `${totalMinutes}분`;
  summaryDistance.textContent = runningDistance > 0 ? `${runningDistance.toFixed(1)}km` : "-";
};

const formatDateValue = (dateObj) => {
  const year = dateObj.getFullYear();
  const month = String(dateObj.getMonth() + 1).padStart(2, "0");
  const day = String(dateObj.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
};

const renderCalendar = (entries) => {
  const year = currentMonth.getFullYear();
  const month = currentMonth.getMonth();
  calendarTitle.textContent = `${year}년 ${month + 1}월`;
  selectedDateLabel.textContent = selectedDate ? selectedDate : "선택 없음";

  const entryDates = new Set(entries.map((entry) => entry.date));
  calendarGrid.innerHTML = "";

  const firstDay = new Date(year, month, 1);
  const startWeekday = firstDay.getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const totalCells = Math.ceil((startWeekday + daysInMonth) / 7) * 7;

  for (let i = 0; i < totalCells; i += 1) {
    const dayNumber = i - startWeekday + 1;
    if (dayNumber < 1 || dayNumber > daysInMonth) {
      const blank = document.createElement("div");
      blank.className = "calendar-day is-outside";
      calendarGrid.append(blank);
      continue;
    }

    const dayDate = new Date(year, month, dayNumber);
    const dateValue = formatDateValue(dayDate);
    const button = document.createElement("button");
    button.type = "button";
    button.className = "calendar-day";
    button.textContent = dayNumber;

    if (entryDates.has(dateValue)) {
      button.classList.add("has-entry");
    }
    if (dateValue === todayValue) {
      button.classList.add("is-today");
    }
    if (selectedDate === dateValue) {
      button.classList.add("is-selected");
    }

    button.addEventListener("click", () => {
      selectedDate = selectedDate === dateValue ? null : dateValue;
      renderEntries();
    });

    calendarGrid.append(button);
  }
};

const applyFilters = (entries) => {
  let filtered = [...entries];
  if (filterType.value !== "all") {
    filtered = filtered.filter((entry) => entry.type === filterType.value);
  }
  if (selectedDate) {
    return filtered.filter((entry) => entry.date === selectedDate);
  }
  if (filterRange.value !== "all") {
    const days = Number(filterRange.value);
    filtered = filtered.filter((entry) => withinDays(entry.date, days));
  }
  return filtered;
};

const renderEntries = () => {
  const entries = getEntries();
  renderSummary(entries);
  renderCalendar(entries);
  const visibleEntries = applyFilters(entries).sort((a, b) => {
    const dateDiff = new Date(b.date) - new Date(a.date);
    return dateDiff !== 0 ? dateDiff : b.createdAt - a.createdAt;
  });

  entriesContainer.innerHTML = "";
  if (visibleEntries.length === 0) {
    emptyState.style.display = "block";
    return;
  }

  emptyState.style.display = "none";
  visibleEntries.forEach((entry, index) => {
    const card = document.createElement("div");
    card.className = "entry-card";
    card.style.animationDelay = `${index * 0.05}s`;

    const top = document.createElement("div");
    top.className = "entry-top";

    const badge = document.createElement("span");
    badge.className = "badge";
    badge.textContent = typeLabels[entry.type] || "기타";

    const date = document.createElement("strong");
    date.textContent = entry.date;

    const delBtn = document.createElement("button");
    delBtn.className = "delete-btn";
    delBtn.type = "button";
    delBtn.textContent = "삭제";
    delBtn.addEventListener("click", () => handleDelete(entry.id));

    top.append(date, badge, delBtn);

    const meta = document.createElement("div");
    meta.className = "entry-meta";

    const duration = document.createElement("span");
    duration.textContent = `${entry.duration}분`;

    const intensity = document.createElement("span");
    intensity.textContent = intensityLabels[entry.intensity] || entry.intensity;

    meta.append(duration, intensity);

    if (entry.type === "running" && entry.distance) {
      const distance = document.createElement("span");
      distance.textContent = `${Number(entry.distance).toFixed(1)}km`;
      meta.append(distance);
    }

    if (entry.pace) {
      const pace = document.createElement("span");
      pace.textContent = `페이스 ${entry.pace}`;
      meta.append(pace);
    }

    card.append(top, meta);

    if (entry.memo) {
      const memo = document.createElement("div");
      memo.className = "memo";
      memo.textContent = `“${entry.memo}”`;
      card.append(memo);
    }

    entriesContainer.append(card);
  });
};

const handleDelete = (id) => {
  if (!confirm("이 기록을 삭제할까요?")) {
    return;
  }
  const entries = getEntries().filter((entry) => entry.id !== id);
  saveEntries(entries);
  renderEntries();
};

const resetRunningFields = () => {
  const isRunning = typeInput.value === "running";
  runningFields.style.display = isRunning ? "grid" : "none";
  if (!isRunning) {
    distanceInput.value = "";
    paceInput.value = "";
  }
};

form.addEventListener("submit", (event) => {
  event.preventDefault();
  const entry = {
    id: crypto.randomUUID(),
    date: dateInput.value,
    type: typeInput.value,
    duration: Number(durationInput.value),
    intensity: intensityInput.value,
    distance: distanceInput.value ? Number(distanceInput.value) : null,
    pace: paceInput.value.trim(),
    memo: memoInput.value.trim(),
    createdAt: Date.now()
  };

  const entries = getEntries();
  entries.push(entry);
  saveEntries(entries);
  form.reset();
  dateInput.value = todayValue;
  intensityInput.value = "medium";
  resetRunningFields();
  renderEntries();
});

typeInput.addEventListener("change", resetRunningFields);
filterType.addEventListener("change", renderEntries);
filterRange.addEventListener("change", renderEntries);
prevMonthBtn.addEventListener("click", () => {
  currentMonth = new Date(currentMonth.getFullYear(), currentMonth.getMonth() - 1, 1);
  renderEntries();
});
nextMonthBtn.addEventListener("click", () => {
  currentMonth = new Date(currentMonth.getFullYear(), currentMonth.getMonth() + 1, 1);
  renderEntries();
});
clearDateBtn.addEventListener("click", () => {
  selectedDate = null;
  renderEntries();
});

resetRunningFields();
renderEntries();
