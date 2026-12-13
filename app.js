const STORAGE_KEY = "smart_academic_planner_v1";

let state = JSON.parse(localStorage.getItem(STORAGE_KEY)) || {
  tasks: [],
  subjects: []
};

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

document.querySelectorAll(".tab-btn").forEach(btn => {
  btn.addEventListener("click", () => {
    document.querySelectorAll(".tab-btn, .tab-panel").forEach(el => el.classList.remove("active"));
    btn.classList.add("active");
    document.getElementById(btn.dataset.tab).classList.add("active");
  });
});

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
  if (attended > total) {
    alert("Attended classes cannot exceed total classes.");
    return;
  }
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

function markClass(id, present) {
  const s = state.subjects.find(x => x.id === id);
  if (!s) return;
  s.total += 1;
  if (present) s.attended += 1;
  saveState();
}

function renderDashboard() {
  const pending = state.tasks.filter(t => !t.completed);
  const completed = state.tasks.filter(t => t.completed);

  document.getElementById("statPending").textContent = pending.length;
  document.getElementById("statCompleted").textContent = completed.length;

  const exams = pending
    .filter(t => t.type === "Exam" && daysUntil(t.date) >= 0)
    .sort((a, b) => new Date(a.date) - new Date(b.date));
  document.getElementById("statNextExam").textContent = exams.length
    ? `${daysUntil(exams[0].date)}d (${exams[0].subject})`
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
    ? soon.map(t => `<li><span><strong>${t.title}</strong> (${t.subject})</span><span>${daysUntil(t.date)}d left</span></li>`).join("")
    : `<li class="muted">No deadlines in the next 7 days.</li>`;

  const alertList = document.getElementById("attendanceAlertList");
  const lowSubs = state.subjects.filter(s => (s.attended / s.total) * 100 < 75);
  alertList.innerHTML = lowSubs.length
    ? lowSubs.map(s => {
        const pct = Math.round((s.attended / s.total) * 100);
        const needed = Math.ceil((0.75 * s.total - s.attended) / 0.25);
        return `<li><span><strong>${s.name}</strong> (${pct}%)</span><span>Attend next ${needed} class(es)</span></li>`;
      }).join("")
    : `<li class="muted">All subjects are at or above 75% attendance.</li>`;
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
              <strong>${t.title}</strong> • <span class="muted">${t.subject} (${t.type})</span><br/>
              <small class="muted">Due: ${t.date} (${dueLabel})</small>
            </div>
            <div style="display:flex;align-items:center;gap:0.5rem;">
              <span class="badge badge-${t.priority}">${t.priority}</span>
              <button class="btn btn-secondary" onclick="toggleTask(${t.id})">${t.completed ? "Undo" : "Done"}</button>
              <button class="btn btn-danger-outline" onclick="deleteTask(${t.id})">✕</button>
            </div>
          </div>`;
      }).join("")
    : `<p class="muted">No tasks added yet.</p>`;
}

function renderSubjects() {
  const grid = document.getElementById("subjectGrid");
  grid.innerHTML = state.subjects.length
    ? state.subjects.map(s => {
        const pct = Math.round((s.attended / s.total) * 100);
        const bunkable = Math.floor((s.attended - 0.75 * s.total) / 0.75);
        const statusMsg = pct >= 75
          ? `Safe: can skip ${Math.max(0, bunkable)} class(es)`
          : `Shortage: attend next ${Math.ceil((0.75 * s.total - s.attended) / 0.25)} class(es)`;
        return `
          <div class="card">
            <div class="row-between">
              <h3>${s.name}</h3>
              <span class="muted">${s.credits} Credits</span>
            </div>
            <strong>${pct}%</strong> <span class="muted">(${s.attended}/${s.total} classes)</span>
            <div class="progress-bar">
              <div class="progress-fill ${pct < 75 ? "low" : ""}" style="width:${pct}%"></div>
            </div>
            <p class="muted" style="margin-bottom:0.75rem;">${statusMsg}</p>
            <div style="display:flex;gap:0.5rem;">
              <button class="btn btn-primary" onclick="markClass(${s.id}, true)">+ Present</button>
              <button class="btn btn-secondary" onclick="markClass(${s.id}, false)">+ Absent</button>
            </div>
          </div>`;
      }).join("")
    : `<p class="muted">No subjects added yet.</p>`;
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
      <span>${s.name} (${s.credits} cr)</span>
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

let timerSeconds = 25 * 60;
let timerInterval = null;

function updateTimerDisplay() {
  const m = String(Math.floor(timerSeconds / 60)).padStart(2, "0");
  const s = String(timerSeconds % 60).padStart(2, "0");
  document.getElementById("timerDisplay").textContent = `${m}:${s}`;
}

document.getElementById("startTimerBtn").addEventListener("click", () => {
  if (timerInterval) return;
  timerInterval = setInterval(() => {
    if (timerSeconds > 0) {
      timerSeconds--;
      updateTimerDisplay();
    } else {
      clearInterval(timerInterval);
      timerInterval = null;
      alert("Focus session complete! Take a 5-minute break.");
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
  timerSeconds = 25 * 60;
  updateTimerDisplay();
});

document.getElementById("seedBtn").addEventListener("click", () => {
  const futureDate = offset => {
    const d = new Date();
    d.setDate(d.getDate() + offset);
    return d.toISOString().split("T")[0];
  };
  state = {
    tasks: [
      { id: 1, title: "Web Dev Sem-End Project Demo", subject: "Web Technologies", type: "Project", priority: "High", date: futureDate(4), completed: false },
      { id: 2, title: "DBMS Normalization Assignment", subject: "DBMS", type: "Assignment", priority: "Medium", date: futureDate(2), completed: false },
      { id: 3, title: "Operating Systems Sem Exam", subject: "Operating Systems", type: "Exam", priority: "High", date: futureDate(6), completed: false },
      { id: 4, title: "Computer Networks Lab Manual", subject: "Computer Networks", type: "Assignment", priority: "Low", date: futureDate(-1), completed: true }
    ],
    subjects: [
      { id: 101, name: "Web Technologies", credits: 4, attended: 26, total: 30, gradePoint: 10 },
      { id: 102, name: "DBMS", credits: 4, attended: 21, total: 30, gradePoint: 9 },
      { id: 103, name: "Operating Systems", credits: 3, attended: 24, total: 28, gradePoint: 8 },
      { id: 104, name: "Computer Networks", credits: 3, attended: 19, total: 26, gradePoint: 9 }
    ]
  };
  saveState();
});

document.getElementById("clearBtn").addEventListener("click", () => {
  if (confirm("Clear all planner data?")) {
    state = { tasks: [], subjects: [] };
    saveState();
  }
});

function renderAll() {
  renderDashboard();
  renderTasks();
  renderSubjects();
  renderSGPA();
}

renderAll();
