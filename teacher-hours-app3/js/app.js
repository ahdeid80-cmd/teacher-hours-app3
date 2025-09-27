// تخزين المعاهد والدوامات في localStorage
let institutes = JSON.parse(localStorage.getItem("institutes")) || [];
let sessions = JSON.parse(localStorage.getItem("sessions")) || [];

// عناصر DOM
const instituteForm = document.getElementById("instituteForm");
const institutesList = document.getElementById("institutesList");
const sessionForm = document.getElementById("sessionForm");
const sessionInst = document.getElementById("sessionInst");
const sessionsList = document.getElementById("sessionsList");
const resultsContent = document.getElementById("resultsContent");

// --- إدارة المعاهد ---
function renderInstitutes() {
  institutesList.innerHTML = "";
  sessionInst.innerHTML = "<option value=''>اختر المعهد</option>";
  institutes.forEach((inst, index) => {
    // قائمة المعاهد
    const div = document.createElement("div");
    div.innerHTML = `<span>${inst.name} (${inst.type}, ${inst.rate || 0} لكل ساعة)</span>
                     <button onclick="deleteInstitute(${index})">حذف</button>`;
    institutesList.appendChild(div);

    // قائمة اختيار المعهد عند تسجيل الدوام
    const option = document.createElement("option");
    option.value = index;
    option.textContent = inst.name;
    sessionInst.appendChild(option);
  });
}

function deleteInstitute(idx) {
  if (confirm("هل تريد حذف هذا المعهد؟")) {
    institutes.splice(idx, 1);
    localStorage.setItem("institutes", JSON.stringify(institutes));
    renderInstitutes();
    renderSessions();
  }
}

instituteForm.addEventListener("submit", e => {
  e.preventDefault();
  const name = document.getElementById("instName").value.trim();
  const type = document.getElementById("instType").value;
  const rate = parseFloat(document.getElementById("instRate").value) || 0;
  institutes.push({ name, type, rate });
  localStorage.setItem("institutes", JSON.stringify(institutes));
  instituteForm.reset();
  renderInstitutes();
});

// --- إدارة الدوامات ---
function renderSessions() {
  sessionsList.innerHTML = "";
  sessions.forEach((sess, idx) => {
    const inst = institutes[sess.instIndex];
    if (!inst) return;
    const div = document.createElement("div");
    div.innerHTML = `<span>${sess.date} - ${inst.name} - ${sess.hours} ساعة</span>
                     <button onclick="deleteSession(${idx})">حذف</button>`;
    sessionsList.appendChild(div);
  });
  calculateResults();
}

function deleteSession(idx) {
  if (confirm("هل تريد حذف هذا الدوام؟")) {
    sessions.splice(idx, 1);
    localStorage.setItem("sessions", JSON.stringify(sessions));
    renderSessions();
  }
}

sessionForm.addEventListener("submit", e => {
  e.preventDefault();
  const instIndex = parseInt(sessionInst.value);
  const date = document.getElementById("sessionDate").value;
  const hours = parseFloat(document.getElementById("sessionHours").value);
  if (isNaN(instIndex) || !date || isNaN(hours)) return;
  sessions.push({ instIndex, date, hours });
  localStorage.setItem("sessions", JSON.stringify(sessions));
  sessionForm.reset();
  renderSessions();
});

// --- الحسابات ---
function calculateResults() {
  if (sessions.length === 0) {
    resultsContent.innerHTML = "<p>لا توجد بيانات بعد.</p>";
    return;
  }

  // جمع النتائج
  let daily = {};
  let monthly = {};
  let privateTotals = { hours: 0, amount: 0 };
  let officialTotals = { hours: 0, amount: 0 };

  sessions.forEach(sess => {
    const inst = institutes[sess.instIndex];
    if (!inst) return;

    const date = sess.date;
    const month = date.slice(0,7); // YYYY-MM

    // عدد الساعات يومياً
    daily[date] = (daily[date] || 0) + sess.hours;
    monthly[month] = (monthly[month] || 0) + sess.hours;

    // الحساب حسب نوع المعهد
    if(inst.type === "private") {
      privateTotals.hours += sess.hours;
      privateTotals.amount += sess.hours * inst.rate;
    } else {
      officialTotals.hours += sess.hours;
      officialTotals.amount += sess.hours * inst.rate;
    }
  });

  // عرض النتائج
  let html = "<h3>عدد الساعات اليومية:</h3><ul>";
  for(const d in daily) html += `<li>${d}: ${daily[d]} ساعة</li>`;
  html += "</ul>";

  html += "<h3>عدد الساعات الشهرية:</h3><ul>";
  for(const m in monthly) html += `<li>${m}: ${monthly[m]} ساعة</li>`;
  html += "</ul>";

  html += `<h3>المعاهد الخاصة:</h3>
           <p>الساعات: ${privateTotals.hours} ساعة</p>
           <p>الأجر المقدر: ${privateTotals.amount} وحدة نقدية</p>`;

  html += `<h3>المعاهد الرسمية:</h3>
           <p>الساعات: ${officialTotals.hours} ساعة</p>
           <p>الأجر المقدر: ${officialTotals.amount} وحدة نقدية</p>`;

  resultsContent.innerHTML = html;
}

// --- أول تحميل ---
renderInstitutes();
renderSessions();
