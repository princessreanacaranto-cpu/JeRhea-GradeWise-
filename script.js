/**
 * ScholarGrade Pro — Student Grade & Report Card Calculator
 * Vanilla JavaScript Application Logic with LocalStorage Persistence
 */
(function () {
  "use strict";

  const STORAGE_KEY = "scholargrade_pro_v2";

  // Default initial state (defaults to 3-Term system)
  const defaultState = {
    theme: "light",
    mode: "term", // "term" | "quarter" | "weighted"
    weights: { ww: 30, pt: 50, qa: 20 },
    student: {
      name: "",
      id: "",
      section: "",
      schoolYear: "2026–2027",
      adviser: ""
    },
    subjects: [
      { id: 1, name: "Mathematics", t1: 92, t2: 94, t3: 95, q1: 92, q2: 94, q3: 93, q4: 95, ww: 92, pt: 95, qa: 91 },
      { id: 2, name: "Science & Technology", t1: 89, t2: 91, t3: 93, q1: 89, q2: 91, q3: 92, q4: 94, ww: 90, pt: 93, qa: 88 },
      { id: 3, name: "English Communication", t1: 94, t2: 93, t3: 96, q1: 94, q2: 93, q3: 95, q4: 96, ww: 94, pt: 96, qa: 92 },
      { id: 4, name: "Social Studies", t1: 88, t2: 90, t3: 91, q1: 88, q2: 90, q3: 89, q4: 91, ww: 89, pt: 90, qa: 87 },
      { id: 5, name: "Information Technology", t1: 95, t2: 96, t3: 97, q1: 95, q2: 96, q3: 97, q4: 98, ww: 96, pt: 98, qa: 94 }
    ]
  };

  let state = loadState();

  // DOM References
  const el = {
    html: document.documentElement,
    btnTheme: document.getElementById("btnTheme"),
    iconMoon: document.getElementById("iconMoon"),
    iconSun: document.getElementById("iconSun"),
    btnSample: document.getElementById("btnSample"),
    btnReset: document.getElementById("btnReset"),
    btnPrint: document.getElementById("btnPrint"),
    btnAddSubject: document.getElementById("btnAddSubject"),
    saveIndicator: document.getElementById("saveIndicator"),

    // Student inputs
    studentName: document.getElementById("studentName"),
    studentId: document.getElementById("studentId"),
    gradeSection: document.getElementById("gradeSection"),
    schoolYear: document.getElementById("schoolYear"),
    adviserName: document.getElementById("adviserName"),
    printAdviserSig: document.getElementById("printAdviserSig"),

    // Mode & Weights
    segBtns: document.querySelectorAll(".seg-btn"),
    weightsPanel: document.getElementById("weightsPanel"),
    weightWW: document.getElementById("weightWW"),
    weightPT: document.getElementById("weightPT"),
    weightQA: document.getElementById("weightQA"),
    weightStatus: document.getElementById("weightStatus"),
    modeSubtitle: document.getElementById("modeSubtitle"),

    // Table & Mobile List
    tableHeaderRow: document.getElementById("tableHeaderRow"),
    gradesTableBody: document.getElementById("gradesTableBody"),
    mobileSubjectsList: document.getElementById("mobileSubjectsList"),
    footCol1: document.getElementById("footCol1"),
    footCol2: document.getElementById("footCol2"),
    footCol3: document.getElementById("footCol3"),
    footCol4: document.getElementById("footCol4"),
    footFinalAvg: document.getElementById("footFinalAvg"),
    footRemark: document.getElementById("footRemark"),

    // Summary & Analytics
    overallStatusBadge: document.getElementById("overallStatusBadge"),
    displayGeneralAvg: document.getElementById("displayGeneralAvg"),
    displayExactAvg: document.getElementById("displayExactAvg"),
    honorsBanner: document.getElementById("honorsBanner"),
    honorsText: document.getElementById("honorsText"),
    kpiTotal: document.getElementById("kpiTotal"),
    kpiPassed: document.getElementById("kpiPassed"),
    kpiFailed: document.getElementById("kpiFailed"),
    kpiHighest: document.getElementById("kpiHighest"),

    // Chart
    donutPassRate: document.getElementById("donutPassRate"),
    segOutstanding: document.getElementById("segOutstanding"),
    segVerySat: document.getElementById("segVerySat"),
    segSat: document.getElementById("segSat"),
    segFailed: document.getElementById("segFailed"),
    countOutstanding: document.getElementById("countOutstanding"),
    countVerySat: document.getElementById("countVerySat"),
    countSat: document.getElementById("countSat"),
    countFailed: document.getElementById("countFailed"),
    barOutstanding: document.getElementById("barOutstanding"),
    barVerySat: document.getElementById("barVerySat"),
    barSat: document.getElementById("barSat"),
    barFailed: document.getElementById("barFailed")
  };

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && Array.isArray(parsed.subjects)) {
          parsed.subjects = parsed.subjects.map((sub) => ({
            t1: sub.q1 ?? "",
            t2: sub.q2 ?? "",
            t3: sub.q3 ?? "",
            ...sub
          }));
          return { ...defaultState, ...parsed };
        }
      }
    } catch (e) {
      console.warn("Unable to read localStorage:", e);
    }
    return JSON.parse(JSON.stringify(defaultState));
  }

  function saveState() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
      el.saveIndicator.textContent = "Saved";
      setTimeout(() => {
        el.saveIndicator.textContent = "Auto-saved";
      }, 1200);
    } catch (e) {
      console.warn("Unable to save to localStorage:", e);
    }
  }

  function applyTheme(theme) {
    el.html.setAttribute("data-theme", theme);
    if (theme === "dark") {
      el.iconMoon.classList.add("hidden");
      el.iconSun.classList.remove("hidden");
    } else {
      el.iconSun.classList.add("hidden");
      el.iconMoon.classList.remove("hidden");
    }
  }

  function parseGrade(val) {
    if (val === "" || val === null || val === undefined) return null;
    const num = parseFloat(val);
    if (isNaN(num)) return null;
    return Math.min(100, Math.max(0, num));
  }

  function computeSubjectFinal(sub) {
    if (state.mode === "term") {
      const vals = [parseGrade(sub.t1), parseGrade(sub.t2), parseGrade(sub.t3)].filter((v) => v !== null);
      if (vals.length === 0) return null;
      const sum = vals.reduce((acc, v) => acc + v, 0);
      return sum / vals.length;
    } else if (state.mode === "quarter") {
      const vals = [parseGrade(sub.q1), parseGrade(sub.q2), parseGrade(sub.q3), parseGrade(sub.q4)].filter((v) => v !== null);
      if (vals.length === 0) return null;
      const sum = vals.reduce((acc, v) => acc + v, 0);
      return sum / vals.length;
    } else {
      const ww = parseGrade(sub.ww);
      const pt = parseGrade(sub.pt);
      const qa = parseGrade(sub.qa);
      if (ww === null && pt === null && qa === null) return null;

      const w1 = (parseFloat(state.weights.ww) || 0) / 100;
      const w2 = (parseFloat(state.weights.pt) || 0) / 100;
      const w3 = (parseFloat(state.weights.qa) || 0) / 100;
      return (ww || 0) * w1 + (pt || 0) * w2 + (qa || 0) * w3;
    }
  }

  function renderTableHeaders() {
    if (state.mode === "term") {
      el.modeSubtitle.textContent = "Enter Term 1–3 ratings (60–100 scale)";
      el.tableHeaderRow.innerHTML = `
        <th>Subject / Learning Area</th>
        <th class="num-col">Term 1</th>
        <th class="num-col">Term 2</th>
        <th class="num-col">Term 3</th>
        <th class="num-col">Final Rating</th>
        <th>Remarks</th>
        <th class="no-print" style="width:42px;"></th>
      `;
      el.footCol1.classList.remove("hidden");
      el.footCol2.classList.remove("hidden");
      el.footCol3.classList.remove("hidden");
      el.footCol4.classList.add("hidden");
    } else if (state.mode === "quarter") {
      el.modeSubtitle.textContent = "Enter Quarter 1–4 ratings (60–100 scale)";
      el.tableHeaderRow.innerHTML = `
        <th>Subject / Learning Area</th>
        <th class="num-col">Q1</th>
        <th class="num-col">Q2</th>
        <th class="num-col">Q3</th>
        <th class="num-col">Q4</th>
        <th class="num-col">Final Rating</th>
        <th>Remarks</th>
        <th class="no-print" style="width:42px;"></th>
      `;
      el.footCol1.classList.remove("hidden");
      el.footCol2.classList.remove("hidden");
      el.footCol3.classList.remove("hidden");
      el.footCol4.classList.remove("hidden");
    } else {
      el.modeSubtitle.textContent = "Enter component scores based on percentage weights";
      el.tableHeaderRow.innerHTML = `
        <th>Subject / Learning Area</th>
        <th class="num-col">Written (${state.weights.ww}%)</th>
        <th class="num-col">Perf. Task (${state.weights.pt}%)</th>
        <th class="num-col">Exam (${state.weights.qa}%)</th>
        <th class="num-col">Final Rating</th>
        <th>Remarks</th>
        <th class="no-print" style="width:42px;"></th>
      `;
      el.footCol1.classList.remove("hidden");
      el.footCol2.classList.remove("hidden");
      el.footCol3.classList.remove("hidden");
      el.footCol4.classList.add("hidden");
    }
  }

  function renderSubjects() {
    renderTableHeaders();
    el.gradesTableBody.innerHTML = "";
    el.mobileSubjectsList.innerHTML = "";

    state.subjects.forEach((sub) => {
      const finalVal = computeSubjectFinal(sub);
      const roundedFinal = finalVal !== null ? Math.round(finalVal) : null;
      const isPassed = roundedFinal !== null && roundedFinal >= 75;
      const remarkText = roundedFinal === null ? "Pending" : isPassed ? "Passed" : "Failed";
      const remarkClass = roundedFinal === null ? "remark-pending" : isPassed ? "remark-passed" : "remark-failed";

      // 1. Desktop Table Row
      const tr = document.createElement("tr");
      tr.dataset.id = sub.id;

      if (state.mode === "term") {
        tr.innerHTML = `
          <td><input type="text" data-field="name" value="${escapeHtml(sub.name)}" placeholder="Subject name" aria-label="Subject name" /></td>
          <td class="num-col"><input type="number" min="0" max="100" step="0.01" data-field="t1" value="${sub.t1}" placeholder="—" aria-label="Term 1 grade" /></td>
          <td class="num-col"><input type="number" min="0" max="100" step="0.01" data-field="t2" value="${sub.t2}" placeholder="—" aria-label="Term 2 grade" /></td>
          <td class="num-col"><input type="number" min="0" max="100" step="0.01" data-field="t3" value="${sub.t3}" placeholder="—" aria-label="Term 3 grade" /></td>
          <td class="num-col final-cell" data-role="final">${roundedFinal !== null ? roundedFinal : "—"}</td>
          <td><span class="remark-badge ${remarkClass}" data-role="remark">${remarkText}</span></td>
          <td class="no-print">
            <button type="button" class="btn-delete-row" data-action="delete" title="Remove subject" aria-label="Remove subject">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
            </button>
          </td>
        `;
      } else if (state.mode === "quarter") {
        tr.innerHTML = `
          <td><input type="text" data-field="name" value="${escapeHtml(sub.name)}" placeholder="Subject name" aria-label="Subject name" /></td>
          <td class="num-col"><input type="number" min="0" max="100" step="0.01" data-field="q1" value="${sub.q1}" placeholder="—" aria-label="Quarter 1 grade" /></td>
          <td class="num-col"><input type="number" min="0" max="100" step="0.01" data-field="q2" value="${sub.q2}" placeholder="—" aria-label="Quarter 2 grade" /></td>
          <td class="num-col"><input type="number" min="0" max="100" step="0.01" data-field="q3" value="${sub.q3}" placeholder="—" aria-label="Quarter 3 grade" /></td>
          <td class="num-col"><input type="number" min="0" max="100" step="0.01" data-field="q4" value="${sub.q4}" placeholder="—" aria-label="Quarter 4 grade" /></td>
          <td class="num-col final-cell" data-role="final">${roundedFinal !== null ? roundedFinal : "—"}</td>
          <td><span class="remark-badge ${remarkClass}" data-role="remark">${remarkText}</span></td>
          <td class="no-print">
            <button type="button" class="btn-delete-row" data-action="delete" title="Remove subject" aria-label="Remove subject">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
            </button>
          </td>
        `;
      } else {
        tr.innerHTML = `
          <td><input type="text" data-field="name" value="${escapeHtml(sub.name)}" placeholder="Subject name" aria-label="Subject name" /></td>
          <td class="num-col"><input type="number" min="0" max="100" step="0.01" data-field="ww" value="${sub.ww}" placeholder="—" aria-label="Written Works" /></td>
          <td class="num-col"><input type="number" min="0" max="100" step="0.01" data-field="pt" value="${sub.pt}" placeholder="—" aria-label="Performance Tasks" /></td>
          <td class="num-col"><input type="number" min="0" max="100" step="0.01" data-field="qa" value="${sub.qa}" placeholder="—" aria-label="Quarterly Exam" /></td>
          <td class="num-col final-cell" data-role="final">${roundedFinal !== null ? roundedFinal : "—"}</td>
          <td><span class="remark-badge ${remarkClass}" data-role="remark">${remarkText}</span></td>
          <td class="no-print">
            <button type="button" class="btn-delete-row" data-action="delete" title="Remove subject" aria-label="Remove subject">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
            </button>
          </td>
        `;
      }
      el.gradesTableBody.appendChild(tr);

      // 2. Mobile Touch Card
      const card = document.createElement("div");
      card.className = "mobile-subject-card";
      card.dataset.id = sub.id;

      let inputsHtml = "";
      if (state.mode === "term") {
        inputsHtml = `
          <div class="mobile-inputs-grid cols-3">
            <div class="mobile-input-box"><label>Term 1</label><input type="number" min="0" max="100" step="0.01" data-field="t1" value="${sub.t1}" placeholder="—" /></div>
            <div class="mobile-input-box"><label>Term 2</label><input type="number" min="0" max="100" step="0.01" data-field="t2" value="${sub.t2}" placeholder="—" /></div>
            <div class="mobile-input-box"><label>Term 3</label><input type="number" min="0" max="100" step="0.01" data-field="t3" value="${sub.t3}" placeholder="—" /></div>
          </div>
        `;
      } else if (state.mode === "quarter") {
        inputsHtml = `
          <div class="mobile-inputs-grid">
            <div class="mobile-input-box"><label>Quarter 1</label><input type="number" min="0" max="100" step="0.01" data-field="q1" value="${sub.q1}" placeholder="—" /></div>
            <div class="mobile-input-box"><label>Quarter 2</label><input type="number" min="0" max="100" step="0.01" data-field="q2" value="${sub.q2}" placeholder="—" /></div>
            <div class="mobile-input-box"><label>Quarter 3</label><input type="number" min="0" max="100" step="0.01" data-field="q3" value="${sub.q3}" placeholder="—" /></div>
            <div class="mobile-input-box"><label>Quarter 4</label><input type="number" min="0" max="100" step="0.01" data-field="q4" value="${sub.q4}" placeholder="—" /></div>
          </div>
        `;
      } else {
        inputsHtml = `
          <div class="mobile-inputs-grid cols-3">
            <div class="mobile-input-box"><label>Written (${state.weights.ww}%)</label><input type="number" min="0" max="100" step="0.01" data-field="ww" value="${sub.ww}" placeholder="—" /></div>
            <div class="mobile-input-box"><label>Perf. (${state.weights.pt}%)</label><input type="number" min="0" max="100" step="0.01" data-field="pt" value="${sub.pt}" placeholder="—" /></div>
            <div class="mobile-input-box"><label>Exam (${state.weights.qa}%)</label><input type="number" min="0" max="100" step="0.01" data-field="qa" value="${sub.qa}" placeholder="—" /></div>
          </div>
        `;
      }

      card.innerHTML = `
        <div class="mobile-card-top">
          <input type="text" data-field="name" value="${escapeHtml(sub.name)}" placeholder="Subject name" />
          <button type="button" class="btn-delete-row" data-action="delete" title="Remove subject">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/></svg>
          </button>
        </div>
        ${inputsHtml}
        <div class="mobile-card-footer">
          <span>Final Rating: <strong data-role="final">${roundedFinal !== null ? roundedFinal : "—"}</strong></span>
          <span class="remark-badge ${remarkClass}" data-role="remark">${remarkText}</span>
        </div>
      `;
      el.mobileSubjectsList.appendChild(card);
    });

    recalculateAll();
  }

  function updateRowUI(subjectId) {
    const sub = state.subjects.find((s) => s.id === subjectId);
    if (!sub) return;

    const finalVal = computeSubjectFinal(sub);
    const roundedFinal = finalVal !== null ? Math.round(finalVal) : null;
    const isPassed = roundedFinal !== null && roundedFinal >= 75;
    const remarkText = roundedFinal === null ? "Pending" : isPassed ? "Passed" : "Failed";
    const remarkClass = roundedFinal === null ? "remark-pending" : isPassed ? "remark-passed" : "remark-failed";

    document.querySelectorAll(`[data-id="${subjectId}"]`).forEach((container) => {
      const finalEl = container.querySelector('[data-role="final"]');
      const remarkEl = container.querySelector('[data-role="remark"]');
      if (finalEl) finalEl.textContent = roundedFinal !== null ? roundedFinal : "—";
      if (remarkEl) {
        remarkEl.textContent = remarkText;
        remarkEl.className = `remark-badge ${remarkClass}`;
      }
    });
  }

  function recalculateAll() {
    let totalSubjects = state.subjects.length;
    let gradedCount = 0;
    let passedCount = 0;
    let failedCount = 0;
    let sumExact = 0;
    let highestRating = -Infinity;

    let dist = { outstanding: 0, verySat: 0, sat: 0, failed: 0 };

    // Column averages
    let colSums = [0, 0, 0, 0];
    let colCounts = [0, 0, 0, 0];

    state.subjects.forEach((sub) => {
      const cols =
        state.mode === "term"
          ? [parseGrade(sub.t1), parseGrade(sub.t2), parseGrade(sub.t3), null]
          : state.mode === "quarter"
          ? [parseGrade(sub.q1), parseGrade(sub.q2), parseGrade(sub.q3), parseGrade(sub.q4)]
          : [parseGrade(sub.ww), parseGrade(sub.pt), parseGrade(sub.qa), null];

      cols.forEach((val, idx) => {
        if (val !== null) {
          colSums[idx] += val;
          colCounts[idx]++;
        }
      });

      const finalVal = computeSubjectFinal(sub);
      if (finalVal !== null) {
        const rounded = Math.round(finalVal);
        gradedCount++;
        sumExact += rounded;
        if (rounded > highestRating) highestRating = rounded;

        if (rounded >= 75) {
          passedCount++;
        } else {
          failedCount++;
        }

        if (rounded >= 90) dist.outstanding++;
        else if (rounded >= 85) dist.verySat++;
        else if (rounded >= 75) dist.sat++;
        else dist.failed++;
      }
    });

    // Update Footer Column Averages
    [el.footCol1, el.footCol2, el.footCol3, el.footCol4].forEach((cell, idx) => {
      cell.textContent = colCounts[idx] > 0 ? (colSums[idx] / colCounts[idx]).toFixed(1) : "—";
    });

    // General Average
    if (gradedCount > 0) {
      const exactAvg = sumExact / gradedCount;
      const roundedAvg = Math.round(exactAvg);

      el.displayGeneralAvg.textContent = roundedAvg;
      el.displayExactAvg.textContent = exactAvg.toFixed(2);
      el.footFinalAvg.textContent = roundedAvg;

      const overallPassed = failedCount === 0 && roundedAvg >= 75;
      el.footRemark.innerHTML = `<span class="remark-badge ${overallPassed ? "remark-passed" : "remark-failed"}">${overallPassed ? "Promoted" : "Retained"}</span>`;
      el.overallStatusBadge.textContent = overallPassed ? "Promoted" : "Needs Review";

      // Honors Evaluation (requires no grade below 85 for honors)
      const minGrade = Math.min(
        ...state.subjects
          .map((s) => computeSubjectFinal(s))
          .filter((v) => v !== null)
          .map((v) => Math.round(v))
      );

      el.honorsBanner.classList.remove("gold");
      if (roundedAvg >= 98 && minGrade >= 90) {
        el.honorsText.textContent = "With Highest Honors";
        el.honorsBanner.classList.add("gold");
      } else if (roundedAvg >= 95 && minGrade >= 88) {
        el.honorsText.textContent = "With High Honors";
        el.honorsBanner.classList.add("gold");
      } else if (roundedAvg >= 90 && minGrade >= 85) {
        el.honorsText.textContent = "With Honors";
        el.honorsBanner.classList.add("gold");
      } else if (overallPassed) {
        el.honorsText.textContent = "Good Academic Standing";
      } else {
        el.honorsText.textContent = "Academic Intervention Needed";
      }
    } else {
      el.displayGeneralAvg.textContent = "--";
      el.displayExactAvg.textContent = "0.00";
      el.footFinalAvg.textContent = "—";
      el.footRemark.textContent = "—";
      el.overallStatusBadge.textContent = "Pending";
      el.honorsText.textContent = "Enter grades to evaluate honors";
      el.honorsBanner.classList.remove("gold");
    }

    // KPIs
    el.kpiTotal.textContent = totalSubjects;
    el.kpiPassed.textContent = passedCount;
    el.kpiFailed.textContent = failedCount;
    el.kpiHighest.textContent = highestRating > -Infinity ? highestRating : "—";

    // Update Donut & Progress Bars
    updateAnalytics(gradedCount, passedCount, dist);
  }

  function updateAnalytics(gradedCount, passedCount, dist) {
    const passRate = gradedCount > 0 ? Math.round((passedCount / gradedCount) * 100) : 0;
    el.donutPassRate.textContent = `${passRate}%`;

    const pct = (count) => (gradedCount > 0 ? (count / gradedCount) * 100 : 0);

    el.countOutstanding.textContent = dist.outstanding;
    el.countVerySat.textContent = dist.verySat;
    el.countSat.textContent = dist.sat;
    el.countFailed.textContent = dist.failed;

    el.barOutstanding.style.width = `${pct(dist.outstanding)}%`;
    el.barVerySat.style.width = `${pct(dist.verySat)}%`;
    el.barSat.style.width = `${pct(dist.sat)}%`;
    el.barFailed.style.width = `${pct(dist.failed)}%`;

    // SVG Donut Circumference = 2 * PI * 46 ≈ 289.02
    const C = 289.02;
    const segments = [
      { el: el.segOutstanding, count: dist.outstanding },
      { el: el.segVerySat, count: dist.verySat },
      { el: el.segSat, count: dist.sat },
      { el: el.segFailed, count: dist.failed }
    ];

    let cumulativeOffset = 0;
    segments.forEach((seg) => {
      if (gradedCount === 0 || seg.count === 0) {
        seg.el.setAttribute("stroke-dasharray", `0 ${C}`);
        seg.el.setAttribute("stroke-dashoffset", "0");
      } else {
        const len = (seg.count / gradedCount) * C;
        seg.el.setAttribute("stroke-dasharray", `${len} ${C - len}`);
        seg.el.setAttribute("stroke-dashoffset", `${-cumulativeOffset}`);
        cumulativeOffset += len;
      }
    });
  }

  function validateWeights() {
    const ww = parseFloat(el.weightWW.value) || 0;
    const pt = parseFloat(el.weightPT.value) || 0;
    const qa = parseFloat(el.weightQA.value) || 0;
    const total = Math.round((ww + pt + qa) * 100) / 100;

    state.weights = { ww, pt, qa };
    el.weightStatus.textContent = `Total Weight: ${total}%`;

    if (total === 100) {
      el.weightStatus.className = "weight-status valid";
    } else {
      el.weightStatus.className = "weight-status invalid";
      el.weightStatus.textContent += " (Must equal 100%)";
    }

    renderSubjects();
    saveState();
  }

  function escapeHtml(str) {
    if (!str) return "";
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function syncStudentInputs() {
    el.studentName.value = state.student.name || "";
    el.studentId.value = state.student.id || "";
    el.gradeSection.value = state.student.section || "";
    el.schoolYear.value = state.student.schoolYear || "";
    el.adviserName.value = state.student.adviser || "";
    el.printAdviserSig.textContent = state.student.adviser || "Class Adviser";

    el.weightWW.value = state.weights.ww;
    el.weightPT.value = state.weights.pt;
    el.weightQA.value = state.weights.qa;

    el.segBtns.forEach((btn) => {
      const isActive = btn.dataset.mode === state.mode;
      btn.classList.toggle("active", isActive);
      btn.setAttribute("aria-selected", isActive ? "true" : "false");
    });

    if (state.mode === "weighted") {
      el.weightsPanel.classList.remove("hidden");
    } else {
      el.weightsPanel.classList.add("hidden");
    }
  }

  // Event Listeners
  el.btnTheme.addEventListener("click", () => {
    state.theme = state.theme === "light" ? "dark" : "light";
    applyTheme(state.theme);
    saveState();
  });

  // Student info binding
  [
    [el.studentName, "name"],
    [el.studentId, "id"],
    [el.gradeSection, "section"],
    [el.schoolYear, "schoolYear"],
    [el.adviserName, "adviser"]
  ].forEach(([inputEl, key]) => {
    inputEl.addEventListener("input", (e) => {
      state.student[key] = e.target.value;
      if (key === "adviser") {
        el.printAdviserSig.textContent = e.target.value || "Class Adviser";
      }
      saveState();
    });
  });

  // Mode toggle
  el.segBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      state.mode = btn.dataset.mode;
      syncStudentInputs();
      renderSubjects();
      saveState();
    });
  });

  // Weights inputs
  [el.weightWW, el.weightPT, el.weightQA].forEach((inp) => {
    inp.addEventListener("input", validateWeights);
  });

  // Add Subject
  el.btnAddSubject.addEventListener("click", () => {
    const nextId = state.subjects.length > 0 ? Math.max(...state.subjects.map((s) => s.id)) + 1 : 1;
    state.subjects.push({
      id: nextId,
      name: "",
      t1: "",
      t2: "",
      t3: "",
      q1: "",
      q2: "",
      q3: "",
      q4: "",
      ww: "",
      pt: "",
      qa: ""
    });
    renderSubjects();
    saveState();
  });

  // Delegated input & delete events for Table and Mobile List
  function handleSubjectInteraction(e) {
    const container = e.target.closest("[data-id]");
    if (!container) return;
    const id = Number(container.dataset.id);

    if (e.target.closest('[data-action="delete"]')) {
      state.subjects = state.subjects.filter((s) => s.id !== id);
      renderSubjects();
      saveState();
      return;
    }

    const field = e.target.dataset.field;
    if (field) {
      const sub = state.subjects.find((s) => s.id === id);
      if (sub) {
        sub[field] = e.target.value;
        // Sync counterpart input between desktop & mobile
        document.querySelectorAll(`[data-id="${id}"] [data-field="${field}"]`).forEach((otherInp) => {
          if (otherInp !== e.target) otherInp.value = e.target.value;
        });
        updateRowUI(id);
        recalculateAll();
        saveState();
      }
    }
  }

  el.gradesTableBody.addEventListener("input", handleSubjectInteraction);
  el.gradesTableBody.addEventListener("click", handleSubjectInteraction);
  el.mobileSubjectsList.addEventListener("input", handleSubjectInteraction);
  el.mobileSubjectsList.addEventListener("click", handleSubjectInteraction);

  // Sample Data
  el.btnSample.addEventListener("click", () => {
    state.student = {
      name: "Sofia Gabrielle Reyes",
      id: "136482104892",
      section: "Grade 12 - STEM Excellence",
      schoolYear: "2026–2027",
      adviser: "Dr. Lorenzo M. Villanueva"
    };
    state.subjects = [
      { id: 1, name: "Pre-Calculus & Analysis", t1: 95, t2: 96, t3: 98, q1: 95, q2: 96, q3: 97, q4: 98, ww: 95, pt: 98, qa: 94 },
      { id: 2, name: "General Physics 1", t1: 93, t2: 95, t3: 96, q1: 93, q2: 95, q3: 94, q4: 96, ww: 94, pt: 96, qa: 92 },
      { id: 3, name: "General Chemistry 1", t1: 92, t2: 94, t3: 95, q1: 92, q2: 94, q3: 95, q4: 95, ww: 93, pt: 95, qa: 91 },
      { id: 4, name: "21st Century Literature", t1: 96, t2: 97, t3: 98, q1: 96, q2: 97, q3: 96, q4: 98, ww: 96, pt: 98, qa: 95 },
      { id: 5, name: "Empowerment Technologies", t1: 97, t2: 98, t3: 99, q1: 97, q2: 98, q3: 98, q4: 99, ww: 97, pt: 99, qa: 96 },
      { id: 6, name: "Physical Education & Health", t1: 95, t2: 96, t3: 97, q1: 95, q2: 96, q3: 97, q4: 97, ww: 95, pt: 98, qa: 95 }
    ];
    syncStudentInputs();
    renderSubjects();
    saveState();
  });

  // Reset
  el.btnReset.addEventListener("click", () => {
    state.student = { name: "", id: "", section: "", schoolYear: "2026–2027", adviser: "" };
    state.subjects = [
      { id: 1, name: "Mathematics", t1: "", t2: "", t3: "", q1: "", q2: "", q3: "", q4: "", ww: "", pt: "", qa: "" },
      { id: 2, name: "Science", t1: "", t2: "", t3: "", q1: "", q2: "", q3: "", q4: "", ww: "", pt: "", qa: "" },
      { id: 3, name: "English", t1: "", t2: "", t3: "", q1: "", q2: "", q3: "", q4: "", ww: "", pt: "", qa: "" }
    ];
    syncStudentInputs();
    renderSubjects();
    saveState();
  });

  // Print
  el.btnPrint.addEventListener("click", () => {
    window.print();
  });

  // Initialize App
  applyTheme(state.theme);
  syncStudentInputs();
  renderSubjects();
})();
