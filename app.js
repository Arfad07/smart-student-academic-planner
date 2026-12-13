const STORAGE_KEY = "smart_academic_planner_bst_sem1";
const THEME_KEY = "smart_planner_theme";

const DEFAULT_DEMO_DATA = () => {
  const futureDate = offset => {
    const d = new Date();
    d.setDate(d.getDate() + offset);
    return d.toISOString().split("T")[0];
  };
  return {
    tasks: [
      { id: 1, title: "Web Development - I Sem-End Project Demo", subject: "BTBC123 • Web Dev - I", type: "Project", priority: "High", date: futureDate(4), completed: false },
      { id: 2, title: "Java Problem Solving Practice Set", subject: "BTBC121 • Java", type: "Assignment", priority: "High", date: futureDate(2), completed: false },
      { id: 3, title: "Joint Probability & Stats Quiz", subject: "BTBC112 • Maths - I", type: "Exam", priority: "Medium", date: futureDate(5), completed: false },
      { id: 4, title: "Business Pitch Deck Draft", subject: "BTBC111 • Entrepreneurship", type: "Assignment", priority: "Medium", date: futureDate(6), completed: false },
      { id: 5, title: "Session 1: HTML Foundations", subject: "BTBC123 • Web Dev - I", type: "Assignment", priority: "Low", date: futureDate(-1), completed: true }
    ],
    subjects: [
      { id: 101, name: "BTBC121: Programming for Problem Solving Using Java", credits: 4, attended: 23, total: 32, gradePoint: 9 },
      { id: 102, name: "BTBC123: Programming for Web Development - I", credits: 4, attended: 16, total: 18, gradePoint: 10 },
      { id: 103, name: "BTBC112: Mathematics - I for Data Science", credits: 4, attended: 15, total: 20, gradePoint: 9 },
      { id: 104, name: "BTBC111: Entrepreneurship Thinking & Business Comm.", credits: 3, attended: 5, total: 7, gradePoint: 8 },
      { id: 105, name: "BTBC113: Introduction to Agents", credits: 3, attended: 0, total: 0, gradePoint: 9 }
    ],
    timetable: [
      { id: 201, day: "Monday", time: "09:00 AM - 10:30 AM", subject: "BTBC113: Introduction to Agents (AI Foundation)", room: "BST Classroom" },
      { id: 202, day: "Monday", time: "11:00 AM - 01:00 PM", subject: "BTBC121: Programming for Problem Solving (Java)", room: "BST Lab" },
      { id: 203, day: "Monday", time: "02:00 PM - 04:00 PM", subject: "BTBC123: Programming for Web Development - I", room: "BST Web Lab" },
      { id: 204, day: "Wednesday", time: "10:00 AM - 12:00 PM", subject: "BTBC112: Mathematics - I for Data Science", room: "BST Lecture Hall" },
      { id: 205, day: "Friday", time: "02:00 PM - 04:00 PM", subject: "BTBC111: Entrepreneurship Thinking & Business Comm.", room: "BST Seminar Hall" }
    ]
  };
};

let state = JSON.parse(localStorage.getItem(STORAGE_KEY)) || DEFAULT_DEMO_DATA();

// Theme Handling
const savedTheme = localStorage.getItem(THEME_KEY) || "light";
document.documentElement.setAttribute("data-theme", savedTheme);
const themeBtn = document.getElementById("themeToggle");
themeBtn.textContent = savedTheme === "dark" ? "☀️ Light" : "🌙 Dark";

themeBtn.addEventListener("click", () => {
  const next = document.documentElement.getAttribute("data-theme") === "dark" ? "light" : "dark";
  document.documentElement.setAttribute("data-theme", next);
  localStorage.setItem(THEME_KEY, next);
  themeBtn.textContent = next === "dark" ? "☀️ Light" : "🌙 Dark";
});

document.getElementById("todayDateLabel").textContent =
  "Bosscoder School of Technology • Sem 1 • " +
  new Date().toLocaleDateString("en-IN", { weekday: "long", day: "numeric", month: "long", year: "numeric" });

function saveState() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  renderAll();
}

function daysUntil(dateStr) {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const target = new Date(dateStr);
  return Math.ceil((target - today) / (1000 * 60 * 60 * 24));
}

// Tabs
document.querySelectorAll(".tab-btn").forEach(btn => {
  btn.addEventListener("click", () => {
    document.querySelectorAll(".tab-btn, .tab-panel").forEach(el => el.classList.remove("active"));
    btn.classList.add("active");
    document.getElementById(btn.dataset.tab).classList.add("active");
  });
});

// Forms
document.getElementById("taskForm").addEventListener("submit", e => {
  e.preventDefault();
  state.tasks.push({
    id: Date.now(),
    title: document.getElementById("taskTitle").value.trim(),
    subject: document.getElementById("taskSubject").value.trim(),
    type: document.getElementById("taskType").value,
    priority: document.getElementById("taskPriority").value,
    date: document.getElementById("taskDate").value,
    completed: false
  });
  e.target.reset();
  saveState();
});

document.getElementById("subjectForm").addEventListener("submit", e => {
  e.preventDefault();
  const attended = Number(document.getElementById("subAttended").value);
  const total = Number(document.getElementById("subTotal").value);
  if (attended > total) return alert("Attended classes cannot exceed total classes.");
  state.subjects.push({
    id: Date.now(),
    name: document.getElementById("subName").value.trim(),
    credits: Number(document.getElementById("subCredits").value),
    attended,
    total,
    gradePoint: 9
  });
  e.target.reset();
  saveState();
});

document.getElementById("timetableForm").addEventListener("submit", e => {
  e.preventDefault();
  state.timetable.push({
    id: Date.now(),
    day: document.getElementById("ttDay").value,
    time: document.getElementById("ttTime").value.trim(),
    subject: document.getElementById("ttSubject").value.trim(),
    room: document.getElementById("ttRoom").value.trim()
  });
  e.target.reset();
  saveState();
});

document.getElementById("filterStatus").addEventListener("change", renderTasks);

function toggleTask(id) {
  const t = state.tasks.find(x => x.id === id);
  if (t) t.completed = !t.completed;
  saveState();
}

function deleteTask(id) {
  state.tasks = state.tasks.filter(x => x.id !== id);
  saveState();
}

function deleteSlot(id) {
  state.timetable = state.timetable.filter(x => x.id !== id);
  saveState();
}

function markClass(id, present) {
  const s = state.subjects.find(x => x.id === id);
  if (!s) return;
  s.total += 1;
  if (present) s.attended += 1;
  saveState();
}

function renderDashboard() {
  const totalTasks = state.tasks.length;
  const pending = state.tasks.filter(t => !t.completed);
  const completed = state.tasks.filter(t => t.completed);

  document.getElementById("statPending").textContent = pending.length;
  document.getElementById("statCompleted").textContent = completed.length;

  const pctDone = totalTasks ? Math.round((completed.length / totalTasks) * 100) : 0;
  document.getElementById("completionPct").textContent = `${pctDone}%`;
  const offset = 264 - (264 * pctDone) / 100;
  document.getElementById("completionRing").style.strokeDashoffset = offset;

  const exams = pending
    .filter(t => t.type === "Exam" && daysUntil(t.date) >= 0)
    .sort((a, b) => new Date(a.date) - new Date(b.date));
  document.getElementById("statNextExam").textContent = exams.length
    ? `${daysUntil(exams[0].date)}d (${exams[0].subject.split("•")[0].trim()})`
    : "None";

  const totAtt = state.subjects.reduce((acc, s) => acc + s.attended, 0);
  const totCls = state.subjects.reduce((acc, s) => acc + s.total, 0);
  const avgAtt = totCls ? Math.round((totAtt / totCls) * 100) : 0;
  document.getElementById("statAttendance").textContent = `${avgAtt}%`;

  const upcomingList = document.getElementById("upcomingList");
  const soon = pending
    .filter(t => daysUntil(t.date) >= 0 && daysUntil(t.date) <= 7)
    .sort((a, b) => new Date(a.date) - new Date(b.date));

  upcomingList.innerHTML = soon.length
    ? soon.map(t => `<li><span><strong>${t.title}</strong> • <span class="muted">${t.subject}</span></span><span class="badge badge-${t.priority}">${daysUntil(t.date) === 0 ? "Today" : daysUntil(t.date) + "d left"}</span></li>`).join("")
    : `<li class="muted">🎉 No urgent deadlines in the next 7 days.</li>`;

  const alertList = document.getElementById("attendanceAlertList");
  const lowSubs = state.subjects.filter(s => s.total > 0 && (s.attended / s.total) * 100 < 75);
  alertList.innerHTML = lowSubs.length
    ? lowSubs.map(s => {
        const pct = Math.round((s.attended / s.total) * 100);
        const needed = Math.ceil((0.75 * s.total - s.attended) / 0.25);
        return `<li><span><strong>${s.name}</strong> (${pct}%)</span><span class="badge badge-High">Attend next ${needed}</span></li>`;
      }).join("")
    : `<li class="muted">✅ All active subjects are at or above 75%.</li>`;
}

function renderTasks() {
  const filter = document.getElementById("filterStatus").value;
  const list = document.getElementById("taskList");
  const filtered = state.tasks.filter(t =>
    filter === "All" ? true : filter === "Pending" ? !t.completed : t.completed
  );

  list.innerHTML = filtered.length
    ? filtered.map(t => {
        const d = daysUntil(t.date);
        const dueLabel = d < 0 ? "Overdue" : d === 0 ? "Due Today" : `In ${d} day(s)`;
        return `
          <div class="task-item ${t.completed ? "done" : ""}">
            <div>
              <strong class="task-title">${t.title}</strong> • <span class="muted">${t.subject} (${t.type})</span><br/>
              <small class="muted">📅 ${t.date} (${dueLabel})</small>
            </div>
            <div style="display:flex;align-items:center;gap:0.5rem;">
              <span class="badge badge-${t.priority}">${t.priority}</span>
              <button class="btn btn-soft btn-sm" onclick="toggleTask(${t.id})">${t.completed ? "Undo" : "✓ Done"}</button>
              <button class="btn btn-danger-ghost btn-sm" onclick="deleteTask(${t.id})">✕</button>
            </div>
          </div>`;
      }).join("")
    : `<p class="muted">No tasks yet. Click "✨ Load Demo Data" in the top bar or add one above.</p>`;
}

function renderSubjects() {
  const grid = document.getElementById("subjectGrid");
  grid.innerHTML = state.subjects.length
    ? state.subjects.map(s => {
        const pct = s.total > 0 ? Math.round((s.attended / s.total) * 100) : 0;
        const bunkable = Math.floor((s.attended - 0.75 * s.total) / 0.75);
        const statusMsg = s.total === 0
          ? `📅 Classes not started yet (0/0)`
          : pct >= 75
          ? `✅ Safe: can skip ${Math.max(0, bunkable)} class(es)`
          : `⚠️ Shortage: attend next ${Math.ceil((0.75 * s.total - s.attended) / 0.25)} class(es)`;
        return `
          <div class="card" style="margin-bottom:0;">
            <div class="row-between" style="margin-bottom:0.4rem;">
              <h3 style="font-size:1rem;">${s.name}</h3>
              <span class="pill" style="background:var(--primary-soft);color:var(--primary);margin:0;">${s.credits} Cr</span>
            </div>
            <strong style="font-size:1.4rem;">${pct}%</strong> <span class="muted">(${s.attended}/${s.total} classes)</span>
            <div class="progress-bar">
              <div class="progress-fill ${s.total > 0 && pct < 75 ? "low" : ""}" style="width:${pct}%"></div>
            </div>
            <p class="muted" style="margin-bottom:0.85rem;">${statusMsg}</p>
            <div style="display:flex;gap:0.5rem;">
              <button class="btn btn-primary btn-sm" onclick="markClass(${s.id}, true)">+ Present</button>
              <button class="btn btn-ghost btn-sm" onclick="markClass(${s.id}, false)">+ Absent</button>
            </div>
          </div>`;
      }).join("")
    : `<p class="muted">No subjects added yet.</p>`;
}

function renderTimetable() {
  const days = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
  const grid = document.getElementById("timetableGrid");
  grid.innerHTML = days.map(day => {
    const slots = state.timetable.filter(s => s.day === day);
    return `
      <div class="card" style="margin-bottom:0;">
        <h3>${day}</h3>
        ${slots.length
          ? slots.map(sl => `
              <div class="tt-slot">
                <div>
                  <strong>${sl.subject}</strong><br/>
                  <small class="muted">⏰ ${sl.time} • 📍 ${sl.room}</small>
                </div>
                <button class="btn btn-danger-ghost btn-sm" onclick="deleteSlot(${sl.id})">✕</button>
              </div>`).join("")
          : `<p class="muted" style="margin-top:0.5rem;">No classes scheduled</p>`}
      </div>`;
  }).join("");
}

function renderSGPA() {
  const container = document.getElementById("sgpaInputs");
  if (!state.subjects.length) {
    container.innerHTML = `<p class="muted">Add subjects in the Attendance tab first.</p>`;
    document.getElementById("sgpaOutput").textContent = "0.00";
    return;
  }

  container.innerHTML = state.subjects.map(s => `
    <div class="sgpa-row">
      <span><strong>${s.name}</strong> <small class="muted">(${s.credits} cr)</small></span>
      <select onchange="updateGrade(${s.id}, this.value)">
        ${[10, 9, 8, 7, 6, 5, 4, 0].map(gp =>
          `<option value="${gp}" ${s.gradePoint === gp ? "selected" : ""}>${gp} GP</option>`
        ).join("")}
      </select>
    </div>
  `).join("");

  const totalCredits = state.subjects.reduce((sum, s) => sum + s.credits, 0);
  const weightedPoints = state.subjects.reduce((sum, s) => sum + s.credits * s.gradePoint, 0);
  document.getElementById("sgpaOutput").textContent = totalCredits
    ? (weightedPoints / totalCredits).toFixed(2)
    : "0.00";
}

function updateGrade(id, val) {
  const s = state.subjects.find(x => x.id === id);
  if (s) s.gradePoint = Number(val);
  saveState();
}

// Timer
let timerSeconds = 25 * 60;
let timerInterval = null;

function updateTimerDisplay() {
  const m = String(Math.floor(timerSeconds / 60)).padStart(2, "0");
  const s = String(timerSeconds % 60).padStart(2, "0");
  document.getElementById("timerDisplay").textContent = `${m}:${s}`;
}

document.querySelectorAll(".mode-btn").forEach(btn => {
  btn.addEventListener("click", () => {
    document.querySelectorAll(".mode-btn").forEach(b => b.classList.remove("active"));
    btn.classList.add("active");
    clearInterval(timerInterval);
    timerInterval = null;
    timerSeconds = Number(btn.dataset.mins) * 60;
    updateTimerDisplay();
  });
});

document.getElementById("startTimerBtn").addEventListener("click", () => {
  if (timerInterval) return;
  timerInterval = setInterval(() => {
    if (timerSeconds > 0) {
      timerSeconds--;
      updateTimerDisplay();
    } else {
      clearInterval(timerInterval);
      timerInterval = null;
      alert("Time is up! Great session.");
    }
  }, 1000);
});

document.getElementById("pauseTimerBtn").addEventListener("click", () => {
  clearInterval(timerInterval);
  timerInterval = null;
});

document.getElementById("resetTimerBtn").addEventListener("click", () => {
  clearInterval(timerInterval);
  timerInterval = null;
  const activeMins = Number(document.querySelector(".mode-btn.active").dataset.mins);
  timerSeconds = activeMins * 60;
  updateTimerDisplay();
});

// Demo Seed & Reset
document.getElementById("seedBtn").addEventListener("click", () => {
  state = DEFAULT_DEMO_DATA();
  saveState();
});

document.getElementById("clearBtn").addEventListener("click", () => {
  if (confirm("Reset all planner data?")) {
    state = { tasks: [], subjects: [], timetable: [] };
    saveState();
  }
});

function renderAll() {
  renderDashboard();
  renderTasks();
  renderSubjects();
  renderTimetable();
  renderSGPA();
}

renderAll();
