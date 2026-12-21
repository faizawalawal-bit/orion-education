
/* =====================================
   ORION — INTERACTIVE DASHBOARD
===================================== */

document.addEventListener("DOMContentLoaded", () => {

  // ELEMENTS
  const themeToggle = document.getElementById("themeToggle");
  const calendar = document.getElementById("calendar");

  // NAVIGATION TARGETS
  const sections = {
    home: document.querySelector(".dashboard"),
    goals: document.querySelector(".goals-card"),
    quiz: document.querySelector(".quiz-card"),
    flashcards: document.querySelector(".flashcard-card"),
    analytics: document.querySelector(".analytics-card")
  };

  const navLinks = document.querySelectorAll(".floating-nav a");

  // ADD SECTION IDS
  Object.entries(sections).forEach(([id, section]) => {
    if (section) section.id = id;
  });

  // FIX NAVIGATION LINKS
  const navTargets = [
    "home",
    "goals",
    "quiz",
    "flashcards",
    "analytics"
  ];

  navLinks.forEach((link, index) => {
    if (navTargets[index]) {
      link.href = "#" + navTargets[index];
    }
  });

  // DARK MODE
  const darkStyles = document.createElement("style");

  darkStyles.textContent = `    
body.dark-mode {
body.dark-mode {
  --text: #c0e6fd;
  --muted: #80aad3;

  background:
    radial-gradient(circle at 10% 10%, #3f6593 0%, transparent 35%),
    radial-gradient(circle at 90% 30%, #5b86b6 0%, transparent 35%),
    linear-gradient(135deg, #000f22, #1b3554, #3f6593);

  color: #c0e6fd;
}

    body.dark-mode .glass-card {
  background: rgba(27, 53, 84, 0.18);
  border: 1px solid rgba(192, 230, 253, 0.28);
  backdrop-filter: blur(28px) saturate(180%);
  -webkit-backdrop-filter: blur(28px) saturate(180%);
  box-shadow:
    0 8px 32px rgba(0, 15, 34, 0.18),
    inset 0 1px 1px rgba(255, 255, 255, 0.22);
}

    body.dark-mode .brand h1,
    body.dark-mode .theme-button {
      color: #ffffff;
    }

    body.dark-mode .theme-button,
    body.dark-mode .floating-nav {
      background: rgba(0, 15, 34, 0.65);
      color: #ffffff;
    }

    body.dark-mode .goal-stats div,
    body.dark-mode .chart-placeholder,
    body.dark-mode #calendar {
      background: rgba(255,255,255,0.10);
    }

    body.dark-mode .activity-list p {
      color: #f5edff;
    }

    #calendar {
      display: grid;
      grid-template-columns: repeat(7, 1fr);
      gap: 5px;
      padding: 12px;
    }

    .calendar-heading {
      grid-column: span 7;
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 5px;
      font-weight: 600;
    }

    .calendar-day {
      text-align: center;
      padding: 9px 2px;
      border-radius: 10px;
      font-size: 12px;
      background: rgba(255,255,255,0.25);
    }

    .calendar-day.today {
      background: #ec4c9c;
      color: white;
      font-weight: bold;
    }

    .calendar-weekday {
      text-align: center;
      font-size: 11px;
      padding: 5px 0;
      color: var(--muted);
    }

    .activity-list label {
      display: flex;
      align-items: center;
      gap: 10px;
      font-size: 13px;
      cursor: pointer;
    }

    .activity-list input {
      accent-color: #ec4c9c;
      width: 17px;
      height: 17px;
    }

    .activity-list input:checked + span {
      text-decoration: line-through;
      opacity: 0.65;
    }
  `;

  document.head.appendChild(darkStyles);

  // RESTORE THEME
  function applyTheme(isDark) {
    document.body.classList.toggle("dark-mode", isDark);

    if (themeToggle) {
      themeToggle.textContent = isDark
        ? "☀ Light Mode"
        : "☾ Dark Mode";
    }
  }

  
const savedTheme = localStorage.getItem("orion-theme-v2");
applyTheme(savedTheme !== "light");

  if (themeToggle) {
    themeToggle.addEventListener("click", () => {
      const isDark = !document.body.classList.contains("dark-mode");

      applyTheme(isDark);

      localStorage.setItem(
        "orion-theme",
        isDark ? "dark" : "light"
      );
    });
  }

  // AUTOMATIC CALENDAR
  function renderCalendar() {
    if (!calendar) return;

    const now = new Date();
    const year = now.getFullYear();
    const month = now.getMonth();

    const monthName = now.toLocaleDateString("id-ID", {
      month: "long",
      year: "numeric"
    });

    const firstDay = new Date(year, month, 1).getDay();
    const totalDays = new Date(year, month + 1, 0).getDate();

    const offset = (firstDay + 6) % 7;

    calendar.innerHTML = `
      <div class="calendar-heading">
        <span>${monthName}</span>
        <span>📅</span>
      </div>
    `;

    ["Sen", "Sel", "Rab", "Kam", "Jum", "Sab", "Min"]
      .forEach(day => {
        const item = document.createElement("div");
        item.className = "calendar-weekday";
        item.textContent = day;
        calendar.appendChild(item);
      });

    for (let i = 0; i < offset; i++) {
      const empty = document.createElement("div");
      calendar.appendChild(empty);
    }

    for (let day = 1; day <= totalDays; day++) {
      const item = document.createElement("div");

      item.className = "calendar-day";
      item.textContent = day;

      if (day === now.getDate()) {
        item.classList.add("today");
      }

      calendar.appendChild(item);
    }
  }

  renderCalendar();

  // DAILY LEARNING CHECKLIST
  const activityList = document.querySelector(".activity-list");

  if (activityList) {
    const tasks = Array.from(activityList.querySelectorAll("p"));

    const savedTasks = JSON.parse(
      localStorage.getItem("orion-daily-tasks") || "[]"
    );

    tasks.forEach((task, index) => {
      const label = document.createElement("label");
      const checkbox = document.createElement("input");
      const text = document.createElement("span");

      checkbox.type = "checkbox";
      checkbox.checked = savedTasks[index] === true;

      text.textContent = task.textContent
        .replace(/^○\s*/, "");

      checkbox.addEventListener("change", updateTasks);

      label.appendChild(checkbox);
      label.appendChild(text);

      task.replaceWith(label);
    });

    function updateTasks() {
      const checkboxes = activityList.querySelectorAll(
        'input[type="checkbox"]'
      );

      const completed = Array.from(checkboxes)
        .filter(item => item.checked).length;

      const total = checkboxes.length;
      const percentage = total
        ? (completed / total) * 100
        : 0;

      const saved = Array.from(checkboxes)
        .map(item => item.checked);

      localStorage.setItem(
        "orion-daily-tasks",
        JSON.stringify(saved)
      );

      const dailyCard = document.querySelector(".daily-card");

      if (dailyCard) {
        const progress = dailyCard.querySelector(".progress-fill");
        const description = dailyCard.querySelector("p");

        if (progress) {
          progress.style.width = percentage + "%";
        }

        if (description) {
          description.textContent =
            `${completed} dari ${total} aktivitas selesai`;
        }
      }
    }

    updateTasks();
  }

  // ACTIVE NAVIGATION
  navLinks.forEach(link => {
    link.addEventListener("click", () => {
      navLinks.forEach(item => item.classList.remove("active"));
      link.classList.add("active");
    });
  });

  console.log("ORION Dashboard initialized successfully.");

});
