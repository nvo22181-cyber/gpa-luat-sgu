(() => {
  "use strict";

  const P = window.PROGRAM;
  const SCALE = window.GRADE_SCALE;
  const SPECIAL = window.SPECIAL_GRADES || [];
  const SPECIAL_MAP = Object.fromEntries(SPECIAL.map((s) => [s.letter, s]));
  const STORE_KEY = "gpa-luat-sgu-2428";
  const GRAD_CLASSES = [
    { min: 3.6, name: "Xuất sắc" },
    { min: 3.2, name: "Giỏi" },
    { min: 2.5, name: "Khá" },
    { min: 2.0, name: "Trung bình" },
    { min: 0, name: "Chưa đủ điều kiện tốt nghiệp (< 2.0)" }
  ];

  // ---------- State ----------
  const defaults = { scores: {}, retake: {}, retakeOn: {}, picked: {}, tn: "KLTN", includeF: false, target: 3.2 };
  let state = load();

  function load() {
    try {
      const raw = JSON.parse(localStorage.getItem(STORE_KEY));
      return Object.assign(structuredClone(defaults), raw || {});
    } catch { return structuredClone(defaults); }
  }
  function save() { localStorage.setItem(STORE_KEY, JSON.stringify(state)); }

  // ---------- Helpers ----------
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const round1 = (x) => Math.round(x * 10 + 1e-9) / 10;
  const fmt = (x, d = 2) => (x == null || isNaN(x) ? "—" : x.toFixed(d));
  const gradeOf = (score) => SCALE.find((g) => round1(score) >= g.min);
  const parseEntry = (val) => {
    if (val == null || val === "") return null;
    if (typeof val === "number") return isNaN(val) || val < 0 || val > 10 ? null : { special: false, num: val, grade: gradeOf(val) };
    const s = String(val).trim().toUpperCase();
    if (!s) return null;
    if (SPECIAL_MAP[s]) return { special: true, ...SPECIAL_MAP[s] };
    const n = Number(s.replace(",", "."));
    if (isNaN(n) || n < 0 || n > 10) return null;
    return { special: false, num: n, grade: gradeOf(n) };
  };
  const cls = (letter) => "g-" + letter.replace("+", "p");
  const badge = (g) => g.special
    ? `<span class="badge g-S" title="${esc(g.desc)}">${g.letter}</span>`
    : `<span class="badge ${cls(g.letter)}">${g.letter}</span>`;
  const gradClass = (gpa) => GRAD_CLASSES.find((c) => gpa >= c.min).name;
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const norm = (s) => String(s || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[đĐ]/g, "d").toLowerCase();

  const groups = P.blocks.flatMap((b) => b.groups.map((g) => ({ ...g, block: b })));
  const courseIndex = {};
  groups.forEach((g) => groupCourses(g, true).forEach((c) => (courseIndex[c.code] = { ...c, group: g })));

  function groupCourses(g, all = false) {
    if (g.type === "alternative") {
      if (all) return g.options.flatMap((o) => o.courses);
      return (g.options.find((o) => o.id === state.tn) || g.options[0]).courses;
    }
    return g.courses;
  }
  function isActive(g, c) {
    if (g.type === "elective") return !!state.picked[c.code] || state.scores[c.code] != null;
    if (g.type === "alternative") return groupCourses(g).some((x) => x.code === c.code);
    return true;
  }
  function requiredCredits(g) {
    if (g.type === "required") return g.courses.reduce((s, c) => s + c.credits, 0);
    return g.minCredits;
  }

  // ---------- Core calculation ----------
  /** scoreFn(code) trả về điểm hệ 10 hoặc điểm chữ đặc biệt (M/H/X/R). */
  function compute(scoreFn = (code) => state.scores[code]) {
    let pts = 0, sum10 = 0, passed = 0, exempt = 0, failed = 0, failedPts10 = 0, remaining = 0, planTotal = 0;
    let ngPassed = 0, ngRequired = 0;
    const perGroup = {};
    for (const g of groups) {
      let gPassed = 0;
      for (const c of groupCourses(g)) {
        if (!isActive(g, c)) continue;
        const entry = parseEntry(scoreFn(c.code));
        if (!entry) continue;
        if (entry.special) {
          if (entry.creditCounted) {
            if (!g.gpa) ngPassed += c.credits;
            else { exempt += c.credits; gPassed += c.credits; }
          }
          continue;
        }
        const gr = entry.grade;
        if (!g.gpa) { if (gr.letter !== "F") ngPassed += c.credits; continue; }
        if (gr.letter === "F") { failed += c.credits; failedPts10 += round1(entry.num) * c.credits; continue; }
        passed += c.credits; gPassed += c.credits;
        pts += gr.gpa * c.credits; sum10 += round1(entry.num) * c.credits;
      }
      const req = requiredCredits(g);
      if (!g.gpa) { ngRequired += req; perGroup[g.id] = { req, passed: null }; continue; }
      perGroup[g.id] = { req, passed: gPassed };
      remaining += Math.max(0, req - gPassed);
      planTotal += Math.max(req, gPassed);
    }
    const denom = state.includeF ? passed + failed : passed;
    const gpa = denom ? pts / denom : null;
    const gpa10 = denom ? (sum10 + (state.includeF ? failedPts10 : 0)) / denom : null;
    return { pts, passed, exempt, failed, remaining, planTotal, gpa, gpa10, ngPassed, ngRequired, perGroup };
  }
  const project = (r, avg) => (r.passed + r.remaining ? (r.pts + r.remaining * avg) / (r.passed + r.remaining) : null);

  // ---------- Header stats ----------
  function renderStats() {
    const r = compute();
    const earned = r.passed + r.exempt;
    const progress = r.planTotal ? (earned / r.planTotal) * 100 : 0;
    $("#stats").innerHTML = `
      <div class="stat"><div class="k">GPA tích lũy (hệ 4)</div><div class="v">${fmt(r.gpa)}</div><div class="s">${r.gpa != null ? gradClass(r.gpa) : "Chưa có điểm"}</div></div>
      <div class="stat"><div class="k">Điểm TB hệ 10</div><div class="v">${fmt(r.gpa10)}</div><div class="s">Có trọng số tín chỉ</div></div>
      <div class="stat"><div class="k">TC tích lũy</div><div class="v">${earned}<small style="font-size:.9rem;opacity:.8"> / ${r.planTotal}</small></div>
        <div class="bar" style="background:rgba(255,255,255,.2)"><span style="width:${progress.toFixed(1)}%"></span></div>
        ${r.exempt ? `<div class="s">Gồm ${r.exempt} TC miễn học (M)</div>` : ""}</div>
      <div class="stat"><div class="k">Môn F cần học lại</div><div class="v">${r.failed} TC</div><div class="s">${r.failed ? "Ưu tiên học lại!" : "Không có"}</div></div>
      <div class="stat"><div class="k">GDQP-AN &amp; GDTC</div><div class="v">${r.ngPassed}<small style="font-size:.9rem;opacity:.8"> / ${r.ngRequired}</small></div><div class="s">Điều kiện, không tính GPA</div></div>`;
  }

  // ---------- Program (bảng điểm) ----------
  function renderProgram() {
    const sem = $("#filterSem").value;
    const rawQ = ($("#searchCourse")?.value || "").trim();
    const q = norm(rawQ);
    let html = "";
    let matchCount = 0;
    for (const b of P.blocks) {
      let blockBody = "";
      for (const g of b.groups) {
        const list = groupCourses(g).filter((c) => {
          if (sem && String(c.semester) !== sem) return false;
          if (q && !norm(c.code).includes(q) && !norm(c.name).includes(q)) return false;
          return true;
        });
        if (q && !list.length) continue;
        matchCount += list.length;
        blockBody += `<div class="group-head"><h3>${esc(g.name)}</h3><span class="pill" data-gpill="${g.id}"></span></div>`;
        if (g.type === "alternative") {
          blockBody += `<div class="alt-choice">${g.options.map((o) => `
            <label class="check"><input type="radio" name="tn" value="${o.id}" ${state.tn === o.id ? "checked" : ""}> ${esc(o.name)}</label>`).join("")}</div>`;
        }
        if (!list.length) { blockBody += `<p class="muted" style="padding:0 20px 10px">Không có học phần ở học kỳ này.</p>`; continue; }
        blockBody += `<div class="tbl-wrap"><table><thead><tr>
            ${g.type === "elective" ? '<th class="num">Chọn</th>' : ""}
            <th>Mã HP</th><th>Tên học phần</th><th class="num">TC</th><th class="num hide-sm">HK</th>
            <th class="hide-sm">Học trước</th><th class="num">Điểm hệ 10</th><th class="num">Chữ</th><th class="num">Hệ 4</th>
          </tr></thead><tbody>`;
        for (const c of list) {
          const pre = c.prereq.length ? c.prereq.map((p) => `<span title="${esc(courseIndex[p]?.name || "")}">${p}</span>`).join(", ") : (c.note || "");
          blockBody += `<tr data-row="${c.code}">
            ${g.type === "elective" ? `<td class="num sel"><input type="checkbox" data-pick="${c.code}" ${state.picked[c.code] ? "checked" : ""}></td>` : ""}
            <td class="code">${c.code}</td>
            <td>${esc(c.name)}${g.gpa ? "" : ' <span class="nogpa">(không tính GPA)</span>'}</td>
            <td class="num">${c.credits}</td>
            <td class="num hide-sm">${c.semester}</td>
            <td class="prereq hide-sm">${pre}</td>
            <td class="num"><input class="score-in" type="text" inputmode="decimal" data-score="${c.code}" value="${esc(state.scores[c.code] ?? "")}" placeholder="–" title="Nhập điểm 0–10 hoặc M, H, X, R"></td>
            <td class="num" data-letter="${c.code}"></td>
            <td class="num" data-gp="${c.code}"></td>
          </tr>`;
        }
        blockBody += `</tbody></table></div>`;
      }
      if (q && !blockBody) continue;
      html += `<div class="block"><div class="block-head"><h2>${esc(b.name)}</h2><span class="pill">${b.credits} TC tính GPA</span></div>${blockBody}</div>`;
    }
    if ($("#btnClearSearch")) $("#btnClearSearch").hidden = !rawQ;
    if (q) {
      html = matchCount
        ? `<p class="search-info">Tìm thấy <b>${matchCount}</b> học phần khớp với “${esc(rawQ)}”.</p>` + html
        : `<div class="card"><p class="muted" style="margin:0">Không tìm thấy học phần nào khớp với “${esc(rawQ)}”.</p></div>`;
    }
    $("#program").innerHTML = html;
    refreshRows();
  }

  function refreshRows() {
    for (const code in courseIndex) {
      const entry = parseEntry(state.scores[code]);
      const lt = $(`[data-letter="${code}"]`), gp = $(`[data-gp="${code}"]`);
      if (!lt) continue;
      if (!entry) { lt.innerHTML = ""; gp.textContent = ""; }
      else if (entry.special) { lt.innerHTML = badge(entry); gp.textContent = "—"; }
      else { lt.innerHTML = badge(entry.grade); gp.textContent = entry.grade.gpa.toFixed(1); }
      const { group } = courseIndex[code];
      const row = $(`[data-row="${code}"]`);
      if (row) row.classList.toggle("disabled", group.type === "elective" && !isActive(group, courseIndex[code]));
    }
    const r = compute();
    for (const g of groups) {
      const pill = $(`[data-gpill="${g.id}"]`);
      if (!pill) continue;
      if (g.type === "required") {
        pill.className = "pill"; pill.textContent = `${requiredCredits(g)} TC bắt buộc`;
      } else {
        const picked = groupCourses(g).filter((c) => isActive(g, c)).reduce((s, c) => s + c.credits, 0);
        const ok = picked >= g.minCredits;
        pill.className = "pill " + (ok ? "ok" : "warn");
        pill.textContent = `Đã chọn ${picked}/${g.minCredits} TC`;
      }
    }
    renderStats();
    void r;
  }

  // ---------- Predict ----------
  function renderPredict() {
    const r = compute();
    const t = Number(state.target);
    $("#target").value = state.target;
    let html;
    if (!(t > 0 && t <= 4)) html = `<div class="result warn">Nhập GPA mục tiêu từ 0 đến 4.</div>`;
    else if (r.remaining === 0) {
      html = r.gpa >= t
        ? `<div class="result ok">Bạn đã hoàn thành toàn bộ tín chỉ với GPA <b>${fmt(r.gpa)}</b> ≥ mục tiêu.</div>`
        : `<div class="result bad">Đã hết tín chỉ còn lại. Hãy dùng tab <b>Học cải thiện</b> để nâng GPA từ ${fmt(r.gpa)} lên ${fmt(t)}.</div>`;
    } else {
      const need = (t * (r.passed + r.remaining) - r.pts) / r.remaining;
      const best = project(r, 4);
      const target = SCALE.slice().reverse().find((g) => g.gpa >= need);
      if (need <= 0) html = `<div class="result ok">Bạn chắc chắn đạt mục tiêu ngay cả khi các môn còn lại chỉ qua môn.</div>`;
      else if (need > 4) html = `<div class="result bad">Cần trung bình <b class="big">${fmt(need)}</b> cho ${r.remaining} TC còn lại – <b>vượt quá 4.0</b>.
          Dù đạt A toàn bộ, GPA tối đa chỉ là <b>${fmt(best)}</b>. Hãy kết hợp <b>học cải thiện</b> các môn điểm thấp.</div>`;
      else html = `<div class="result ${need > 3.5 ? "warn" : "ok"}">
          Để tốt nghiệp với GPA <b>${fmt(t)}</b> (${gradClass(t)}), <b>${r.remaining} TC</b> còn lại cần đạt trung bình
          <b class="big">${fmt(need)}</b> / 4 – tương đương khoảng toàn bộ <b>${target.letter}</b> (≥ ${target.min} điểm hệ 10) hoặc kết hợp các mức điểm.
          <div class="bar"><span style="width:${Math.min(100, (need / 4) * 100)}%"></span></div>
          <span class="small muted">Mức khó: ${need > 3.5 ? "rất cao" : need > 3 ? "cao" : need > 2.5 ? "trung bình" : "dễ"} · GPA tối đa có thể đạt: ${fmt(best)}</span></div>`;
    }
    $("#predictResult").innerHTML = html;

    const rows = SCALE.filter((g) => g.letter !== "F").map((g) => {
      const p = project(r, g.gpa);
      return `<tr><td>${badge(g)}</td><td>${g.min.toFixed(1)}+</td><td class="num"><b>${fmt(p)}</b></td><td>${p != null ? gradClass(p) : "—"}</td></tr>`;
    }).join("");
    $("#scenarioTable").innerHTML = `<div class="tbl-wrap"><table><thead><tr><th>Mức đạt</th><th>Điểm hệ 10</th><th class="num">GPA tốt nghiệp dự kiến</th><th>Xếp loại</th></tr></thead><tbody>${rows}</tbody></table></div>
      <p class="muted small">Còn lại ${r.remaining} TC tính GPA (đã gồm ${r.failed} TC môn F phải học lại).</p>`;
  }

  // ---------- Improve ----------
  function candidates() {
    const out = [];
    for (const g of groups) {
      if (!g.gpa) continue;
      for (const c of groupCourses(g)) {
        const entry = parseEntry(state.scores[c.code]);
        if (!isActive(g, c) || !entry || entry.special) continue;
        if (entry.grade.letter === "A") continue;
        out.push({ ...c, score: entry.num, grade: entry.grade });
      }
    }
    return out;
  }
  const retakeScore = (code) => Number(state.retake[code] ?? $("#retakeDefault").value ?? 8.5);
  function simulatedScoreFn() {
    return (code) => {
      const entry = parseEntry(state.scores[code]);
      if (!entry || entry.special) return state.scores[code];
      return state.retakeOn[code] ? Math.max(entry.num, retakeScore(code)) : entry.num;
    };
  }

  function renderImprove() {
    const list = candidates();
    const base = compute();
    const sim = compute(simulatedScoreFn());
    const def = Number($("#retakeDefault").value) || 8.5;
    const totalCred = base.passed + base.failed;
    list.forEach((c) => {
      const ns = retakeScore(c.code);
      const ng = gradeOf(Math.max(ns, c.score));
      c.gain = (ng.gpa - (c.grade.letter === "F" ? 0 : c.grade.gpa)) * c.credits;
    });
    list.sort((a, b) => b.gain - a.gain || a.score - b.score);

    if (!list.length) {
      $("#improveTable").innerHTML = `<p class="muted">Chưa có học phần nào dưới điểm A. Nhập điểm ở tab <b>Bảng điểm</b> trước nhé.</p>`;
      $("#improveSummary").innerHTML = "";
      return;
    }
    const chosen = list.filter((c) => state.retakeOn[c.code]);
    const chosenCred = chosen.reduce((s, c) => s + c.credits, 0);
    const t = Number(state.target);
    const reached = sim.gpa != null && sim.gpa >= t;
    let extra = "";
    if (sim.remaining > 0 && t > 0) {
      const need = (t * (sim.passed + sim.remaining) - sim.pts) / sim.remaining;
      extra = `<br>Sau khi cải thiện, ${sim.remaining} TC còn lại cần trung bình <b>${fmt(Math.max(0, need))}</b> để tốt nghiệp đạt ${fmt(t)}${need > 4 ? " – <b>vẫn vượt 4.0</b>, cần cải thiện thêm" : ""}.`;
    }
    $("#improveSummary").innerHTML = `<div class="result ${reached ? "ok" : chosen.length ? "warn" : ""}">
        GPA tích lũy: <b>${fmt(base.gpa)}</b> → <b class="big">${fmt(sim.gpa)}</b>
        ${chosen.length ? `(học lại ${chosen.length} môn · ${chosenCred} TC)` : "– tick chọn môn bên dưới để mô phỏng"}
        · Mục tiêu ${fmt(t)}: ${reached ? "✅ đạt" : "chưa đạt"}${extra}</div>`;

    $("#improveTable").innerHTML = `<div class="tbl-wrap"><table><thead><tr>
        <th class="num">Học lại</th><th>Mã HP</th><th>Tên học phần</th><th class="num">TC</th><th class="num">Điểm cũ</th>
        <th class="num">Điểm dự kiến</th><th class="num">Mới</th><th class="num">GPA tăng thêm</th></tr></thead><tbody>
      ${list.map((c) => {
        const ns = retakeScore(c.code);
        const ng = gradeOf(Math.max(ns, c.score));
        const delta = totalCred ? c.gain / Math.max(1, totalCred) : 0;
        return `<tr>
          <td class="num"><input type="checkbox" data-rt-on="${c.code}" ${state.retakeOn[c.code] ? "checked" : ""}></td>
          <td class="code">${c.code}</td><td>${esc(c.name)}</td><td class="num">${c.credits}</td>
          <td class="num">${fmt(c.score, 1)} ${badge(c.grade)}</td>
          <td class="num"><input class="score-in" type="number" min="0" max="10" step="0.1" data-rt="${c.code}" value="${state.retake[c.code] ?? ""}" placeholder="${def}"></td>
          <td class="num">${badge(ng)}</td>
          <td class="num">${c.gain > 0 ? "+" + delta.toFixed(3) : "0"}</td></tr>`;
      }).join("")}
      </tbody></table></div>
      <p class="muted small">“GPA tăng thêm” tính trên ${totalCred} TC đã học. Môn F được ưu tiên vì bắt buộc phải học lại để tích lũy tín chỉ.</p>`;
  }

  function suggest() {
    const t = Number(state.target);
    state.retakeOn = {};
    const list = candidates();
    list.forEach((c) => {
      const ng = gradeOf(Math.max(retakeScore(c.code), c.score));
      c.gain = (ng.gpa - (c.grade.letter === "F" ? 0 : c.grade.gpa)) * c.credits;
    });
    // F bắt buộc học lại, sau đó ưu tiên môn có mức tăng điểm-tín chỉ lớn nhất
    list.sort((a, b) => (b.grade.letter === "F") - (a.grade.letter === "F") || b.gain - a.gain);
    for (const c of list) {
      const now = compute(simulatedScoreFn());
      if (now.gpa != null && now.gpa >= t && c.grade.letter !== "F") break;
      if (c.gain > 0 || c.grade.letter === "F") state.retakeOn[c.code] = true;
    }
    save(); renderImprove(); renderPredict();
  }

  // ---------- Exam calculator ----------
  function renderExam() {
    const p = Number($("#exProcess").value), w = Number($("#exWeight").value) / 100;
    if (!(p >= 0 && p <= 10) || !(w > 0 && w <= 1)) { $("#examResult").innerHTML = `<div class="result warn">Nhập dữ liệu hợp lệ.</div>`; return; }
    const rows = SCALE.filter((g) => g.letter !== "F").map((g) => {
      const threshold = g.min - 0.05; // điểm HP làm tròn 1 chữ số
      let need = (threshold - p * (1 - w)) / w;
      need = Math.ceil(need * 100 - 1e-9) / 100;
      const txt = need <= 0 ? '<span class="pill ok">Chắc chắn đạt</span>' : need > 10 ? '<span class="pill warn">Không thể</span>' : `<b>${need.toFixed(2)}</b>`;
      return `<tr><td>${badge(g)}</td><td>${g.min.toFixed(1)}+</td><td class="num">${txt}</td></tr>`;
    }).join("");
    $("#examResult").innerHTML = `<div class="tbl-wrap"><table><thead><tr><th>Mục tiêu</th><th>Điểm HP tối thiểu</th><th class="num">Điểm thi cần đạt</th></tr></thead><tbody>${rows}</tbody></table></div>`;
  }

  // ---------- Static tables ----------
  function renderScale() {
    $("#scaleTable").innerHTML = `<div class="tbl-wrap"><table><thead><tr><th>Thang điểm 10</th><th class="num">Điểm chữ</th><th class="num">Thang điểm 4</th><th>Xếp loại</th></tr></thead><tbody>
      ${SCALE.map((g, i) => {
        const hi = g.max != null ? g.max.toFixed(1) : (i === 0 ? "10.0" : (SCALE[i - 1].min - 0.1).toFixed(1));
        const range = g.letter === "F" ? "< 4.0" : `${g.min.toFixed(1)} – ${hi}`;
        return `<tr><td>${range}</td><td class="num">${badge(g)}</td><td class="num">${g.gpa.toFixed(1)}</td><td>${g.rank}</td></tr>`;
      }).join("")}</tbody></table></div>`;
    if ($("#specialScaleTable")) {
      $("#specialScaleTable").innerHTML = `<div class="tbl-wrap"><table><thead><tr><th class="num">Điểm chữ</th><th>Ý nghĩa</th></tr></thead><tbody>
        ${SPECIAL.map((s) => `<tr><td class="num">${badge({ special: true, ...s })}</td><td>${esc(s.desc)}</td></tr>`).join("")}
      </tbody></table></div>`;
    }
    $("#classTable").innerHTML = `<div class="tbl-wrap"><table><thead><tr><th>GPA hệ 4</th><th>Xếp loại</th></tr></thead><tbody>
      <tr><td>3.60 – 4.00</td><td>Xuất sắc</td></tr><tr><td>3.20 – 3.59</td><td>Giỏi</td></tr>
      <tr><td>2.50 – 3.19</td><td>Khá</td></tr><tr><td>2.00 – 2.49</td><td>Trung bình</td></tr></tbody></table></div>`;
  }

  // ---------- Events ----------
  function bind() {
    const sems = [...new Set(Object.values(courseIndex).map((c) => c.semester))].sort((a, b) => a - b);
    $("#filterSem").innerHTML += sems.map((s) => `<option value="${s}">Học kỳ ${s}</option>`).join("");
    $("#filterSem").addEventListener("change", renderProgram);
    const searchEl = $("#searchCourse");
    searchEl.addEventListener("input", renderProgram);
    searchEl.addEventListener("search", renderProgram);
    searchEl.addEventListener("keydown", (e) => { if (e.key === "Enter") { e.preventDefault(); renderProgram(); } });
    $("#btnSearch").addEventListener("click", () => { renderProgram(); searchEl.focus(); });
    $("#btnClearSearch").addEventListener("click", () => { searchEl.value = ""; renderProgram(); searchEl.focus(); });
    $("#includeF").checked = state.includeF;
    $("#includeF").addEventListener("change", (e) => { state.includeF = e.target.checked; save(); refreshRows(); });

    $$(".tab").forEach((t) => t.addEventListener("click", () => {
      $$(".tab").forEach((x) => x.classList.toggle("active", x === t));
      $$(".panel").forEach((p) => p.classList.toggle("active", p.id === "tab-" + t.dataset.tab));
      if (t.dataset.tab === "predict") renderPredict();
      if (t.dataset.tab === "improve") renderImprove();
    }));

    $("#program").addEventListener("input", (e) => {
      const code = e.target.dataset.score;
      if (!code) return;
      const v = e.target.value.trim();
      if (v === "") { e.target.setCustomValidity(""); delete state.scores[code]; }
      else {
        const up = v.toUpperCase();
        if (SPECIAL_MAP[up]) {
          e.target.setCustomValidity("");
          state.scores[code] = up;
        } else {
          const n = Number(v.replace(",", "."));
          if (isNaN(n) || n < 0 || n > 10) {
            e.target.setCustomValidity("Nhập điểm 0 – 10 hoặc M, H, X, R");
            e.target.reportValidity();
            return;
          }
          e.target.setCustomValidity("");
          state.scores[code] = n;
        }
      }
      save(); refreshRows();
    });
    $("#program").addEventListener("change", (e) => {
      if (e.target.dataset.pick) {
        const code = e.target.dataset.pick;
        if (e.target.checked) state.picked[code] = true; else delete state.picked[code];
        save(); refreshRows();
      } else if (e.target.name === "tn") {
        state.tn = e.target.value; save(); renderProgram();
      }
    });

    $("#target").addEventListener("input", (e) => { state.target = e.target.value; save(); renderPredict(); });
    $("#quickTargets").innerHTML = GRAD_CLASSES.slice(0, 4).map((c) => `<button class="chip" data-t="${c.min}">${c.name} (${c.min.toFixed(1)})</button>`).join("");
    $("#quickTargets").addEventListener("click", (e) => {
      if (!e.target.dataset.t) return;
      state.target = e.target.dataset.t; save(); renderPredict();
    });

    $("#improveTable").addEventListener("change", (e) => {
      if (!e.target.dataset.rtOn) return;
      const code = e.target.dataset.rtOn;
      if (e.target.checked) state.retakeOn[code] = true; else delete state.retakeOn[code];
      save(); renderImprove();
    });
    $("#improveTable").addEventListener("change", (e) => {
      const code = e.target.dataset.rt;
      if (!code) return;
      const v = e.target.value.trim();
      if (v === "") delete state.retake[code]; else state.retake[code] = Math.min(10, Math.max(0, Number(v)));
      save(); renderImprove();
    });
    $("#retakeDefault").addEventListener("change", renderImprove);
    $("#btnSuggest").addEventListener("click", suggest);
    $("#btnClearRetake").addEventListener("click", () => { state.retakeOn = {}; save(); renderImprove(); });

    ["#exProcess", "#exWeight"].forEach((s) => $(s).addEventListener("input", renderExam));

    $("#btnExport").addEventListener("click", () => {
      const blob = new Blob([JSON.stringify(state, null, 2)], { type: "application/json" });
      const a = Object.assign(document.createElement("a"), { href: URL.createObjectURL(blob), download: "diem-luat-sgu.json" });
      a.click(); URL.revokeObjectURL(a.href);
    });
    $("#fileImport").addEventListener("change", async (e) => {
      const f = e.target.files[0];
      if (!f) return;
      try {
        state = Object.assign(structuredClone(defaults), JSON.parse(await f.text()));
        save(); $("#includeF").checked = state.includeF; renderProgram();
      } catch { alert("Tệp không hợp lệ."); }
      e.target.value = "";
    });
    $("#btnReset").addEventListener("click", () => {
      if (!confirm("Xóa toàn bộ điểm đã nhập?")) return;
      state = structuredClone(defaults); save(); $("#includeF").checked = false; renderProgram();
    });

    // Donate QR modal & copy account number
    const modal = $("#donateModal");
    const openDonate = () => { if (modal) modal.hidden = false; };
    const closeDonate = () => { if (modal) modal.hidden = true; };
    $("#btnOpenDonate")?.addEventListener("click", openDonate);
    $("#btnOpenDonate2")?.addEventListener("click", openDonate);
    $("#btnZoomQr")?.addEventListener("click", openDonate);
    $$("[data-close-donate]").forEach((el) => el.addEventListener("click", closeDonate));
    document.addEventListener("keydown", (e) => { if (e.key === "Escape" && modal && !modal.hidden) closeDonate(); });
    $$("[data-copy-acct]").forEach((btn) => btn.addEventListener("click", async () => {
      const acct = btn.dataset.copyAcct;
      try { await navigator.clipboard.writeText(acct); }
      catch {
        const ta = Object.assign(document.createElement("textarea"), { value: acct });
        document.body.appendChild(ta); ta.select(); document.execCommand("copy"); ta.remove();
      }
      const prev = btn.textContent;
      btn.textContent = "✓ Đã chép STK";
      setTimeout(() => (btn.textContent = prev), 1800);
    }));

    // Light / Dark theme toggle
    const themeBtn = $("#btnTheme");
    const syncThemeBtn = () => {
      if (!themeBtn) return;
      const dark = document.documentElement.dataset.theme === "dark";
      themeBtn.textContent = dark ? "☀️ Sáng" : "🌙 Tối";
      themeBtn.setAttribute("aria-pressed", String(dark));
    };
    syncThemeBtn();
    themeBtn?.addEventListener("click", () => {
      const next = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
      if (next === "dark") document.documentElement.dataset.theme = "dark";
      else delete document.documentElement.dataset.theme;
      localStorage.setItem("sgu_theme", next);
      syncThemeBtn();
    });
  }

  bind();
  renderProgram();
  renderScale();
  renderExam();
  renderPredict();
})();
