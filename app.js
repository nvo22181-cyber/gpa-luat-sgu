(() => {
  "use strict";

  const PROGRAMS = window.PROGRAMS || {};
  const SCALE = window.GRADE_SCALE;
  const SPECIAL = window.SPECIAL_GRADES || [];
  const SPECIAL_MAP = Object.fromEntries(SPECIAL.map((s) => [s.letter, s]));
  const MAJOR_KEY = "sgu_major";
  const DEFAULT_MAJOR = Object.keys(PROGRAMS)[0];
  const GRAD_CLASSES = [
    { min: 3.6, name: "Xuất sắc" },
    { min: 3.2, name: "Giỏi" },
    { min: 2.5, name: "Khá" },
    { min: 2.0, name: "Trung bình" },
    { min: 0, name: "Chưa đủ điều kiện tốt nghiệp" }
  ];

  // ---------- State ----------
  const defaults = { scores: {}, retake: {}, retakeOn: {}, picked: {}, tn: "KLTN", includeF: false, target: 3.2 };
  const urlMajor = new URLSearchParams(location.search).get("major");
  const savedMajor = localStorage.getItem(MAJOR_KEY);
  let majorId = (urlMajor && PROGRAMS[urlMajor]) ? urlMajor : (PROGRAMS[savedMajor] ? savedMajor : DEFAULT_MAJOR);
  let program = PROGRAMS[majorId];
  let storeKey = program.storeKey || `gpa-sgu-${majorId}-2428`;
  let sheets = loadSheets();
  let state = activeSheet().data;
  let statusFilter = "all"; // "all" | "filled" | "empty"
  let collapsedBlocks = {};

  function normalizeState(raw) {
    return Object.assign(structuredClone(defaults), raw || {});
  }
  function sheetsKey() { return `${storeKey}:sheets`; }
  function loadSheets() {
    try {
      const saved = JSON.parse(localStorage.getItem(sheetsKey()));
      if (saved && Array.isArray(saved.items) && saved.items.length) {
        saved.items.forEach((s) => (s.data = normalizeState(s.data)));
        if (!saved.items.some((s) => s.id === saved.activeId)) saved.activeId = saved.items[0].id;
        return saved;
      }
    } catch {}
    let legacy = null;
    try { legacy = JSON.parse(localStorage.getItem(storeKey)); } catch {}
    return { activeId: "main", items: [{ id: "main", name: "Bảng điểm chính", data: normalizeState(legacy) }] };
  }
  function activeSheet() {
    return sheets.items.find((s) => s.id === sheets.activeId) || sheets.items[0];
  }
  function save() {
    activeSheet().data = state;
    localStorage.setItem(sheetsKey(), JSON.stringify(sheets));
  }
  function syncSheetUI() {
    const sel = $("#sheetSelect");
    if (sel) {
      sel.innerHTML = sheets.items.map((s) => `<option value="${esc(s.id)}">${esc(s.name)}</option>`).join("");
      sel.value = sheets.activeId;
    }
    const delBtn = $("#btnDeleteSheet");
    if (delBtn) delBtn.hidden = sheets.items.length <= 1;
  }
  function switchSheet(id) {
    if (!sheets.items.some((s) => s.id === id) || id === sheets.activeId) return;
    sheets.activeId = id;
    state = activeSheet().data;
    save();
    const inc = $("#includeF"); if (inc) inc.checked = state.includeF;
    const tgt = $("#target"); if (tgt) tgt.value = state.target;
    syncSheetUI();
    renderProgram();
    renderPredict();
    renderImprove();
  }
  function createSheet(name, cloneCurrent) {
    const id = "s" + Date.now().toString(36);
    const data = cloneCurrent ? structuredClone(state) : structuredClone(defaults);
    sheets.items.push({ id, name: name.trim(), data });
    sheets.activeId = id;
    state = data;
    save();
    const inc = $("#includeF"); if (inc) inc.checked = state.includeF;
    const tgt = $("#target"); if (tgt) tgt.value = state.target;
    syncSheetUI();
    renderProgram();
    renderPredict();
    renderImprove();
  }
  function deleteActiveSheet() {
    if (sheets.items.length <= 1) return;
    const cur = activeSheet();
    if (!confirm(`Xóa bảng điểm "${cur.name}"?`)) return;
    sheets.items = sheets.items.filter((s) => s.id !== cur.id);
    sheets.activeId = sheets.items[0].id;
    state = activeSheet().data;
    save();
    const inc = $("#includeF"); if (inc) inc.checked = state.includeF;
    const tgt = $("#target"); if (tgt) tgt.value = state.target;
    syncSheetUI();
    renderProgram();
    renderPredict();
    renderImprove();
  }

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

  let groups = [];
  let courseIndex = {};
  function rebuildProgramIndex() {
    groups = program.blocks.flatMap((b) => b.groups.map((g) => ({ ...g, block: b })));
    courseIndex = {};
    groups.forEach((g) => groupCourses(g, true).forEach((c) => (courseIndex[c.code] = { ...c, group: g })));
  }
  rebuildProgramIndex();

  function syncMajorUI() {
    document.title = `GPA SGU · ${program.shortName || program.major} – Tính & dự đoán điểm tích lũy (${program.cohort})`;
    const brandName = $("#brandName"); if (brandName) brandName.textContent = `GPA SGU · ${program.shortName || program.major}`;
    const brandMeta = $("#brandMeta"); if (brandMeta) brandMeta.textContent = `${program.majorCode} · ${program.cohort}`;
    const pageTitle = $("#pageTitle"); if (pageTitle) pageTitle.textContent = `Theo dõi & dự đoán GPA ngành ${program.major}`;
    const pageSub = $("#pageSub"); if (pageSub) pageSub.textContent = `${program.university} · Chương trình đào tạo ${program.totalCredits} tín chỉ áp dụng thang điểm mới từ khóa 2025`;
    const footSrc = $("#footerSource"); if (footSrc && program.footerSource) footSrc.textContent = program.footerSource;
    const majorSel = $("#majorSelect");
    if (majorSel) majorSel.value = majorId;
    syncSheetUI();
  }

  function setMajor(id) {
    if (!PROGRAMS[id] || id === majorId) return;
    majorId = id;
    localStorage.setItem(MAJOR_KEY, id);
    const url = new URL(location.href);
    url.searchParams.set("major", id);
    history.replaceState(null, "", url);
    program = PROGRAMS[id];
    storeKey = program.storeKey || `gpa-sgu-${id}-2428`;
    sheets = loadSheets();
    state = activeSheet().data;
    collapsedBlocks = {};
    rebuildProgramIndex();
    const inc = $("#includeF"); if (inc) inc.checked = state.includeF;
    const tgt = $("#target"); if (tgt) tgt.value = state.target;
    const searchEl = $("#searchCourse"); if (searchEl) searchEl.value = "";
    syncMajorUI();
    renderProgram();
    renderPredict();
    renderImprove();
  }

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
  function compute(scoreFn = (code) => state.scores[code]) {
    let pts = 0, sum10 = 0, passed = 0, exempt = 0, failed = 0, failedPts10 = 0, remaining = 0, planTotal = 0;
    let ngPassed = 0, ngRequired = 0;
    const perGroup = {};
    const perBlock = {};
    const dist = { A: 0, B: 0, C: 0, D: 0, F: 0 };

    for (const b of program.blocks) perBlock[b.id] = { earned: 0, target: b.credits };

    for (const g of groups) {
      let gPassed = 0;
      for (const c of groupCourses(g)) {
        if (!isActive(g, c)) continue;
        const entry = parseEntry(scoreFn(c.code));
        if (!entry) continue;
        if (entry.special) {
          if (entry.creditCounted) {
            if (!g.gpa) ngPassed += c.credits;
            else {
              exempt += c.credits;
              gPassed += c.credits;
              perBlock[g.block.id].earned += c.credits;
            }
          }
          continue;
        }
        const gr = entry.grade;
        if (!g.gpa) { if (gr.letter !== "F") ngPassed += c.credits; continue; }
        const bucket = gr.letter[0];
        if (dist[bucket] != null) dist[bucket] += c.credits;
        if (gr.letter === "F") { failed += c.credits; failedPts10 += round1(entry.num) * c.credits; continue; }
        passed += c.credits; gPassed += c.credits;
        perBlock[g.block.id].earned += c.credits;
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
    return { pts, passed, exempt, failed, remaining, planTotal, gpa, gpa10, ngPassed, ngRequired, perGroup, perBlock, dist };
  }
  const project = (r, avg) => (r.passed + r.remaining ? (r.pts + r.remaining * avg) / (r.passed + r.remaining) : null);

  // ---------- Academic Standing Card & Live Topbar ----------
  function renderStats() {
    const r = compute();
    const earned = r.passed + r.exempt;
    const progress = r.planTotal ? Math.min(100, (earned / r.planTotal) * 100) : 0;
    const gpaPct = r.gpa != null ? Math.min(100, Math.max(0, (r.gpa / 4) * 100)) : 0;

    // Update sticky topbar live summary
    const liveGpa = $("#liveGpa");
    const liveCredits = $("#liveCredits");
    const liveTotal = $("#liveTotal");
    if (liveGpa) liveGpa.textContent = fmt(r.gpa);
    if (liveCredits) liveCredits.textContent = String(earned);
    if (liveTotal) liveTotal.textContent = `/${r.planTotal} TC`;

    // Update improve tab quiet count
    const improveCount = $("#tabImproveCount");
    if (improveCount) {
      const cands = candidates();
      if (cands.length) {
        improveCount.hidden = false;
        improveCount.textContent = String(cands.length);
        improveCount.classList.toggle("has-f", r.failed > 0);
      } else {
        improveCount.hidden = true;
      }
    }

    // Distribution bar
    const totalDist = r.dist.A + r.dist.B + r.dist.C + r.dist.D + r.dist.F;
    const distBuckets = [
      { key: "A", label: "A", val: r.dist.A },
      { key: "B", label: "B+ / B", val: r.dist.B },
      { key: "C", label: "C+ / C", val: r.dist.C },
      { key: "D", label: "D+ / D", val: r.dist.D },
      { key: "F", label: "F", val: r.dist.F }
    ].filter((b) => b.val > 0);

    const distHtml = totalDist > 0
      ? `<div class="standing-dist">
          <div class="dist-bar" role="img" aria-label="Phân bổ tín chỉ theo nhóm điểm chữ">
            ${distBuckets.map((b) => `<span class="dist-seg s-${b.key}" style="width:${((b.val / totalDist) * 100).toFixed(2)}%" title="${b.label}: ${b.val} TC"></span>`).join("")}
          </div>
          <div class="dist-legend">
            ${distBuckets.map((b) => `<span class="dist-item"><span class="dist-dot s-${b.key}"></span><span>${b.label}</span><span class="mono">${b.val} TC</span></span>`).join("")}
          </div>
        </div>`
      : `<div class="standing-dist"><p class="dist-empty">Nhập điểm hệ 10 hoặc M, H, X, R ở bảng bên dưới để theo dõi GPA và phân bổ điểm chữ</p></div>`;

    const ticks = [
      { val: 2.0, label: "2.0", title: "Trung bình (2.0)" },
      { val: 2.5, label: "2.5", title: "Khá (2.5)" },
      { val: 3.2, label: "3.2", title: "Giỏi (3.2)" },
      { val: 3.6, label: "3.6", title: "Xuất sắc (3.6)" }
    ];

    $("#stats").innerHTML = `
      <div class="standing-top">
        <div class="standing-primary">
          <div class="standing-label">
            <span>GPA tích lũy (hệ 4)</span>
            <span class="standing-gpa10">Hệ 10: ${fmt(r.gpa10)}</span>
          </div>
          <div class="standing-gpa-row">
            <span class="standing-gpa ${r.gpa == null ? "is-empty" : ""}">${fmt(r.gpa)}</span>
            <span class="standing-rank">${r.gpa != null ? gradClass(r.gpa) : "Chưa có điểm"}</span>
          </div>
          <div class="tier-ruler" title="Mốc xếp loại: 2.0 Trung bình · 2.5 Khá · 3.2 Giỏi · 3.6 Xuất sắc">
            <div class="tier-track">
              <div class="tier-fill" style="width:${gpaPct.toFixed(1)}%"></div>
              ${ticks.map((t) => `<span class="tier-tick" style="left:${(t.val / 4) * 100}%"></span>`).join("")}
            </div>
            <div class="tier-labels">
              <span class="at-start" style="left:0">0.0</span>
              ${ticks.map((t) => `<span class="${r.gpa != null && r.gpa >= t.val ? "reached" : ""}" style="left:${(t.val / 4) * 100}%" title="${t.title}">${t.label}</span>`).join("")}
            </div>
          </div>
        </div>

        <div class="ledger-cell">
          <span class="ledger-k">Tín chỉ tích lũy</span>
          <div class="ledger-val">${earned}<small> / ${r.planTotal}</small></div>
          <div class="ledger-foot">
            <div class="mini-progress"><span style="width:${progress.toFixed(1)}%"></span></div>
            <span class="ledger-sub">${r.exempt ? `Gồm ${r.exempt} TC miễn học (M)` : `Còn lại ${r.remaining} TC tính GPA`}</span>
          </div>
        </div>

        <div class="ledger-cell">
          <span class="ledger-k">Môn F cần học lại</span>
          <div class="ledger-val ${r.failed ? "is-bad" : ""}">${r.failed}<small> TC</small></div>
          <span class="ledger-sub ledger-foot">${r.failed ? "Cần đăng ký học lại" : "Không có môn chưa đạt"}</span>
        </div>

        <div class="ledger-cell">
          <span class="ledger-k">GDQP-AN &amp; GDTC</span>
          <div class="ledger-val">${r.ngPassed}<small> / ${r.ngRequired}</small></div>
          <span class="ledger-sub ledger-foot">Điều kiện tốt nghiệp, không tính GPA</span>
        </div>
      </div>
      ${distHtml}`;
  }

  // ---------- Program (bảng điểm) ----------
  function renderProgram() {
    const rawQ = ($("#searchCourse")?.value || "").trim();
    const q = norm(rawQ);
    let html = "";
    let matchCount = 0;

    for (const b of program.blocks) {
      let blockBody = "";
      for (const g of b.groups) {
        const list = groupCourses(g).filter((c) => {
          if (q && !norm(c.code).includes(q) && !norm(c.name).includes(q)) return false;
          const hasScore = parseEntry(state.scores[c.code]) != null;
          if (statusFilter === "filled" && !hasScore) return false;
          if (statusFilter === "empty" && hasScore) return false;
          return true;
        });
        if ((q || statusFilter !== "all") && !list.length) continue;
        matchCount += list.length;

        let groupHtml = `<div class="group-section"><div class="group-head"><h3>${esc(g.name)}</h3><span class="group-meta" data-gpill="${g.id}"></span></div>`;
        if (g.type === "alternative") {
          groupHtml += `<div class="alt-choice">${g.options.map((o) => `
            <label class="alt-option ${state.tn === o.id ? "selected" : ""}">
              <input type="radio" name="tn" value="${o.id}" ${state.tn === o.id ? "checked" : ""}>
              <span>${esc(o.name)}</span>
            </label>`).join("")}</div>`;
        }
        if (!list.length) {
          groupHtml += `<p class="group-empty">Không có học phần phù hợp bộ lọc</p></div>`;
          blockBody += groupHtml;
          continue;
        }
        groupHtml += `<div class="tbl-wrap"><table><thead><tr>
            ${g.type === "elective" ? '<th class="center">Chọn</th>' : ""}
            <th class="col-code">Mã HP</th>
            <th>Tên học phần</th>
            <th class="num">TC</th>
            <th class="hide-sm">Học trước</th>
            <th class="center">Điểm</th>
            <th class="center">Chữ</th>
            <th class="num">Hệ 4</th>
          </tr></thead><tbody>`;
        for (const c of list) {
          const pre = c.prereq.length
            ? c.prereq.map((p) => `<span title="${esc(courseIndex[p]?.name || "")}">${p}</span>`).join(", ")
            : (c.note ? esc(c.note) : "—");
          const val = state.scores[c.code] ?? "";
          groupHtml += `<tr data-row="${c.code}">
            ${g.type === "elective" ? `<td class="center sel"><input type="checkbox" data-pick="${c.code}" ${state.picked[c.code] ? "checked" : ""} aria-label="Chọn học phần ${esc(c.name)}"></td>` : ""}
            <td class="code col-code">${c.code}</td>
            <td class="course-name">${esc(c.name)}${g.gpa ? "" : '<span class="nogpa">(không tính GPA)</span>'}<span class="code-sub">${c.code}</span></td>
            <td class="num">${c.credits}</td>
            <td class="prereq hide-sm">${pre}</td>
            <td class="center"><input class="score-in ${val !== "" ? "has-value" : ""}" type="text" inputmode="decimal" data-score="${c.code}" value="${esc(val)}" placeholder="–" aria-label="Điểm hệ 10 môn ${esc(c.name)}" title="Nhập điểm 0–10 hoặc M, H, X, R"></td>
            <td class="center" data-letter="${c.code}"></td>
            <td class="num gp-cell" data-gp="${c.code}"></td>
          </tr>`;
        }
        groupHtml += `</tbody></table></div></div>`;
        blockBody += groupHtml;
      }
      if ((q || statusFilter !== "all") && !blockBody) continue;
      const isCollapsed = !q && statusFilter === "all" && !!collapsedBlocks[b.id];
      html += `<div class="block ${isCollapsed ? "collapsed" : ""}" data-block="${b.id}">
        <button type="button" class="block-head" data-toggle-block="${b.id}" aria-expanded="${!isCollapsed}">
          <span class="block-head-left">
            <svg class="block-chevron" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <polyline points="6 9 12 15 18 9"/>
            </svg>
            <h2>${esc(b.name)}</h2>
          </span>
          <span class="block-progress" data-bprog="${b.id}"></span>
        </button>
        <div class="block-body">${blockBody}</div>
      </div>`;
    }

    const clearBtn = $("#btnClearSearch");
    const kbdHint = $("#searchKbd");
    if (clearBtn) clearBtn.hidden = !rawQ;
    if (kbdHint) kbdHint.hidden = !!rawQ;

    if (q || statusFilter !== "all" || sem) {
      if (!matchCount) {
        html = `<div class="card"><div class="empty-state">Không tìm thấy học phần nào phù hợp với bộ lọc hiện tại</div></div>`;
      } else if (q) {
        html = `<p class="search-info">Tìm thấy <strong>${matchCount}</strong> học phần khớp với “${esc(rawQ)}”</p>` + html;
      }
    }
    $("#program").innerHTML = html;
    syncToggleBlocksBtn();
    refreshRows();
  }

  function refreshRows() {
    for (const code in courseIndex) {
      const entry = parseEntry(state.scores[code]);
      const lt = $(`[data-letter="${code}"]`), gp = $(`[data-gp="${code}"]`);
      const inputEl = $(`[data-score="${code}"]`);
      if (inputEl) inputEl.classList.toggle("has-value", state.scores[code] != null && state.scores[code] !== "");
      if (!lt) continue;
      if (!entry) { lt.innerHTML = ""; gp.textContent = "—"; }
      else if (entry.special) { lt.innerHTML = badge(entry); gp.textContent = "—"; }
      else { lt.innerHTML = badge(entry.grade); gp.textContent = entry.grade.gpa.toFixed(1); }
      const { group } = courseIndex[code];
      const row = $(`[data-row="${code}"]`);
      if (row) {
        row.classList.toggle("disabled", group.type === "elective" && !isActive(group, courseIndex[code]));
        row.classList.toggle("is-filled", !!entry);
      }
    }
    const r = compute();
    for (const b of program.blocks) {
      const bp = $(`[data-bprog="${b.id}"]`);
      if (bp && r.perBlock[b.id]) {
        bp.innerHTML = `<strong>${r.perBlock[b.id].earned}</strong> / ${b.credits} TC`;
      }
    }
    for (const g of groups) {
      const pill = $(`[data-gpill="${g.id}"]`);
      if (!pill) continue;
      if (g.type === "required") {
        pill.className = "group-meta";
        pill.textContent = `${requiredCredits(g)} TC bắt buộc`;
      } else {
        const picked = groupCourses(g).filter((c) => isActive(g, c)).reduce((s, c) => s + c.credits, 0);
        const ok = picked >= g.minCredits;
        pill.className = "group-meta " + (ok ? "ok" : "warn");
        pill.innerHTML = `<span class="status-dot"></span><span>Đã chọn ${picked}/${g.minCredits} TC</span>`;
      }
    }
    renderStats();
  }

  function syncToggleBlocksBtn() {
    const btn = $("#btnToggleBlocks");
    if (!btn) return;
    const allCollapsed = program.blocks.every((b) => collapsedBlocks[b.id]);
    btn.textContent = allCollapsed ? "Mở rộng tất cả" : "Thu gọn tất cả";
  }

  // ---------- Predict ----------
  function renderPredict() {
    const r = compute();
    const t = Number(state.target);
    $("#target").value = state.target;

    $$("#quickTargets .chip").forEach((ch) => {
      ch.classList.toggle("active", Math.abs(Number(ch.dataset.t) - t) < 0.001);
    });

    let html;
    if (!(t > 0 && t <= 4)) {
      html = `<div class="result-box warn"><p class="result-copy">Nhập GPA mục tiêu trong khoảng từ 0.00 đến 4.00</p></div>`;
    } else if (r.remaining === 0) {
      html = r.gpa >= t
        ? `<div class="result-box ok"><div class="result-headline"><span class="result-big">${fmt(r.gpa)}</span><span class="tag-muted ok">Đã đạt mục tiêu</span></div><p class="result-copy">Bạn đã hoàn thành toàn bộ tín chỉ tính GPA và đạt ngưỡng mục tiêu ${fmt(t)}</p></div>`
        : `<div class="result-box bad"><div class="result-headline"><span class="result-big">${fmt(r.gpa)}</span><span class="tag-muted bad">Chưa đạt mục tiêu</span></div><p class="result-copy">Đã hết tín chỉ còn lại. Dùng tab <strong>Học cải thiện</strong> để nâng GPA từ ${fmt(r.gpa)} lên ${fmt(t)}</p></div>`;
    } else {
      const need = (t * (r.passed + r.remaining) - r.pts) / r.remaining;
      const best = project(r, 4);
      const targetGrade = SCALE.slice().reverse().find((g) => g.gpa >= need);
      if (need <= 0) {
        html = `<div class="result-box ok">
          <div class="result-headline"><span class="result-big">Đạt</span><span class="tag-muted ok">Chắc chắn</span></div>
          <p class="result-copy">Bạn chắc chắn đạt mục tiêu ${fmt(t)} ngay cả khi các học phần còn lại chỉ cần qua môn</p>
        </div>`;
      } else if (need > 4) {
        html = `<div class="result-box bad">
          <div class="result-headline"><span class="result-big">${fmt(need)}</span><span class="tag-muted bad">Vượt ngưỡng 4.00</span></div>
          <p class="result-copy">Cần trung bình ${fmt(need)} cho ${r.remaining} TC còn lại. Ngay cả khi đạt A toàn bộ, GPA tối đa là <strong>${fmt(best)}</strong> — cần kết hợp học cải thiện các môn điểm thấp</p>
        </div>`;
      } else {
        const diffLabel = need > 3.5 ? "Rất cao" : need > 3 ? "Cao" : need > 2.5 ? "Trung bình" : "Khả thi";
        html = `<div class="result-box ${need > 3.5 ? "warn" : "ok"}">
          <div class="result-headline">
            <span class="result-big">${fmt(need)}</span>
            <span class="muted">/ 4.00 trung bình cho ${r.remaining} TC còn lại</span>
          </div>
          <p class="result-copy">Để tốt nghiệp đạt <strong>${fmt(t)}</strong> (${gradClass(t)}), cần duy trì mức tương đương <strong>${targetGrade.letter}</strong> (từ ${targetGrade.min.toFixed(1)} hệ 10)</p>
          <div class="need-bar"><span style="width:${Math.min(100, (need / 4) * 100).toFixed(1)}%"></span></div>
          <div class="result-meta">
            <span>Độ khó: <strong>${diffLabel}</strong></span>
            <span>GPA tối đa có thể đạt: <strong>${fmt(best)}</strong></span>
          </div>
        </div>`;
      }
    }
    $("#predictResult").innerHTML = html;

    const rows = SCALE.filter((g) => g.letter !== "F").map((g) => {
      const p = project(r, g.gpa);
      const meets = p != null && t > 0 && p >= t;
      return `<tr class="${meets ? "is-target" : ""}">
        <td>${badge(g)}</td>
        <td class="gp-cell">${g.min.toFixed(1)}+</td>
        <td class="num"><strong>${fmt(p)}</strong></td>
        <td>${p != null ? gradClass(p) : "—"}</td>
      </tr>`;
    }).join("");
    $("#scenarioTable").innerHTML = `<div class="tbl-wrap"><table>
      <thead><tr><th>Mức đạt</th><th>Hệ 10</th><th class="num">GPA dự kiến</th><th>Xếp loại</th></tr></thead>
      <tbody>${rows}</tbody>
    </table></div>
    <p class="muted small note-top">Còn lại ${r.remaining} TC tính GPA (đã gồm ${r.failed} TC môn F phải học lại).</p>`;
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
    list.sort((a, b) => (b.grade.letter === "F") - (a.grade.letter === "F") || b.gain - a.gain || a.score - b.score);

    if (!list.length) {
      $("#improveSummary").innerHTML = "";
      $("#improveTable").innerHTML = `<div class="empty-state">Chưa có học phần nào dưới điểm A. Nhập điểm tại Bảng điểm để mô phỏng lộ trình học cải thiện</div>`;
      return;
    }

    const chosen = list.filter((c) => state.retakeOn[c.code]);
    const chosenCred = chosen.reduce((s, c) => s + c.credits, 0);
    const t = Number(state.target);
    const reached = sim.gpa != null && sim.gpa >= t;
    const deltaGpa = base.gpa != null && sim.gpa != null ? sim.gpa - base.gpa : 0;

    let extra = "";
    if (sim.remaining > 0 && t > 0) {
      const need = (t * (sim.passed + sim.remaining) - sim.pts) / sim.remaining;
      extra = `<div class="sim-note">Sau cải thiện, ${sim.remaining} TC còn lại cần đạt trung bình <strong>${fmt(Math.max(0, need))}</strong> để tốt nghiệp mức ${fmt(t)}${need > 4 ? " — vẫn vượt 4.00, cần cải thiện thêm" : ""}</div>`;
    }

    $("#improveSummary").innerHTML = `<div class="sim-strip">
      <div class="sim-metric">
        <span class="sim-k">GPA mô phỏng</span>
        <div class="sim-v">
          <span>${fmt(base.gpa)}</span>
          <span class="sim-arrow">→</span>
          <strong>${fmt(sim.gpa)}</strong>
          ${deltaGpa > 0.0005 ? `<span class="sim-delta">+${deltaGpa.toFixed(2)}</span>` : ""}
        </div>
      </div>
      <div class="sim-metric">
        <span class="sim-k">Học phần đã chọn</span>
        <div class="sim-v">${chosen.length} môn</div>
        <span class="sim-sub">${chosen.length ? `${chosenCred} tín chỉ học lại` : "Chọn môn bên dưới để mô phỏng"}</span>
      </div>
      <div class="sim-metric">
        <span class="sim-k">So với mục tiêu ${fmt(t)}</span>
        <div class="sim-v"><span class="tag-muted ${reached ? "ok" : "warn"}">${reached ? "Đạt mục tiêu" : "Chưa đạt"}</span></div>
        <span class="sim-sub">${sim.gpa != null ? `Xếp loại ${gradClass(sim.gpa)}` : "—"}</span>
      </div>
      ${extra}
    </div>`;

    $("#improveTable").innerHTML = `<div class="tbl-wrap"><table><thead><tr>
        <th class="center">Chọn</th>
        <th>Mã HP</th>
        <th>Tên học phần</th>
        <th class="num">TC</th>
        <th class="center">Điểm cũ</th>
        <th class="center">Dự kiến</th>
        <th class="center">Mới</th>
        <th class="num">GPA tăng</th>
      </tr></thead><tbody>
      ${list.map((c) => {
        const ns = retakeScore(c.code);
        const ng = gradeOf(Math.max(ns, c.score));
        const delta = totalCred ? c.gain / Math.max(1, totalCred) : 0;
        const on = !!state.retakeOn[c.code];
        return `<tr class="${on ? "is-selected" : ""}">
          <td class="center"><input type="checkbox" data-rt-on="${c.code}" ${on ? "checked" : ""} aria-label="Chọn học lại ${esc(c.name)}"></td>
          <td class="code">${c.code}</td>
          <td class="course-name">${esc(c.name)}${c.grade.letter === "F" ? '<span class="req-note">Bắt buộc</span>' : ""}</td>
          <td class="num">${c.credits}</td>
          <td class="center"><span class="gp-cell">${fmt(c.score, 1)}</span> ${badge(c.grade)}</td>
          <td class="center"><input class="score-in" type="number" min="0" max="10" step="0.1" data-rt="${c.code}" value="${state.retake[c.code] ?? ""}" placeholder="${def}" aria-label="Điểm dự kiến học lại ${esc(c.name)}"></td>
          <td class="center">${badge(ng)}</td>
          <td class="num">${c.gain > 0 ? `<span class="gain-pos">+${delta.toFixed(3)}</span>` : '<span class="gain-zero">0.000</span>'}</td>
        </tr>`;
      }).join("")}
      </tbody></table></div>
      <p class="muted small note-top">Mức tăng GPA tính trên ${totalCred} TC đã học. Các học phần điểm F được xếp đầu vì bắt buộc học lại để tích lũy tín chỉ.</p>`;
  }

  function suggest() {
    const t = Number(state.target);
    state.retakeOn = {};
    const list = candidates();
    list.forEach((c) => {
      const ng = gradeOf(Math.max(retakeScore(c.code), c.score));
      c.gain = (ng.gpa - (c.grade.letter === "F" ? 0 : c.grade.gpa)) * c.credits;
    });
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
    const p = Number($("#exProcess").value);
    const wPct = Number($("#exWeight").value);
    const w = wPct / 100;

    $$("#quickWeights .chip").forEach((ch) => {
      ch.classList.toggle("active", Number(ch.dataset.w) === wPct);
    });

    if (!(p >= 0 && p <= 10) || !(w > 0 && w <= 1)) {
      $("#examResult").innerHTML = `<div class="result-box warn"><p class="result-copy">Nhập điểm quá trình từ 0–10 và trọng số từ 1–100%</p></div>`;
      return;
    }
    const rows = SCALE.filter((g) => g.letter !== "F").map((g) => {
      const threshold = g.min - 0.05;
      let need = (threshold - p * (1 - w)) / w;
      need = Math.ceil(need * 100 - 1e-9) / 100;
      const txt = need <= 0
        ? '<span class="tag-muted ok">Chắc chắn đạt</span>'
        : need > 10
          ? '<span class="tag-muted warn">Không khả thi</span>'
          : `<strong>${need.toFixed(2)}</strong>`;
      return `<tr>
        <td>${badge(g)}</td>
        <td class="gp-cell">${g.min.toFixed(1)}+</td>
        <td class="num">${txt}</td>
      </tr>`;
    }).join("");
    $("#examResult").innerHTML = `<div class="tbl-wrap"><table>
      <thead><tr><th>Mục tiêu</th><th>Điểm HP tối thiểu</th><th class="num">Điểm thi cần đạt</th></tr></thead>
      <tbody>${rows}</tbody>
    </table></div>`;
  }

  // ---------- Static tables ----------
  function renderScale() {
    $("#scaleTable").innerHTML = `<div class="tbl-wrap"><table>
      <thead><tr><th>Thang điểm 10</th><th class="center">Điểm chữ</th><th class="num">Hệ 4</th><th>Xếp loại</th></tr></thead>
      <tbody>${SCALE.map((g, i) => {
        const hi = g.max != null ? g.max.toFixed(1) : (i === 0 ? "10.0" : (SCALE[i - 1].min - 0.1).toFixed(1));
        const range = g.letter === "F" ? "< 4.0" : `${g.min.toFixed(1)} – ${hi}`;
        return `<tr>
          <td class="gp-cell">${range}</td>
          <td class="center">${badge(g)}</td>
          <td class="num gp-cell">${g.gpa.toFixed(1)}</td>
          <td>${g.rank}</td>
        </tr>`;
      }).join("")}</tbody></table></div>`;

    if ($("#specialScaleTable")) {
      $("#specialScaleTable").innerHTML = `<div class="tbl-wrap"><table>
        <thead><tr><th class="center">Ký hiệu</th><th>Ý nghĩa</th></tr></thead>
        <tbody>${SPECIAL.map((s) => `<tr><td class="center">${badge({ special: true, ...s })}</td><td>${esc(s.desc)}</td></tr>`).join("")}</tbody>
      </table></div>`;
    }
    $("#classTable").innerHTML = `<div class="tbl-wrap"><table>
      <thead><tr><th>GPA hệ 4</th><th>Xếp loại</th></tr></thead>
      <tbody>
        <tr><td class="gp-cell">3.60 – 4.00</td><td>Xuất sắc</td></tr>
        <tr><td class="gp-cell">3.20 – 3.59</td><td>Giỏi</td></tr>
        <tr><td class="gp-cell">2.50 – 3.19</td><td>Khá</td></tr>
        <tr><td class="gp-cell">2.00 – 2.49</td><td>Trung bình</td></tr>
      </tbody></table></div>`;
  }

  // ---------- Events ----------
  function bind() {
    // Scroll observer for live GPA bar in topbar
    const topbar = $("#topbar");
    const overview = $("#overviewSection");
    if (topbar && overview && "IntersectionObserver" in window) {
      const obs = new IntersectionObserver(
        (entries) => topbar.classList.toggle("scrolled", !entries[0].isIntersecting),
        { rootMargin: "-56px 0px 0px 0px", threshold: 0 }
      );
      obs.observe(overview);
    }

    // Major dropdown menu (auto-populated from window.PROGRAMS)
    const majorSel = $("#majorSelect");
    if (majorSel) {
      majorSel.innerHTML = Object.entries(PROGRAMS)
        .map(([id, p]) => `<option value="${esc(id)}">${esc(p.major)} (${esc(p.majorCode)})</option>`)
        .join("");
      majorSel.addEventListener("change", (e) => setMajor(e.target.value));
    }

    // Draft sheets
    syncMajorUI();
    $("#sheetSelect")?.addEventListener("change", (e) => switchSheet(e.target.value));
    $("#btnDeleteSheet")?.addEventListener("click", deleteActiveSheet);
    const sheetModal = $("#sheetModal");
    const openSheetModal = () => {
      if (!sheetModal) return;
      sheetModal.hidden = false;
      const inp = $("#newSheetName");
      if (inp) { inp.value = ""; inp.focus(); }
    };
    const closeSheetModal = () => { if (sheetModal) sheetModal.hidden = true; };
    $("#btnNewSheet")?.addEventListener("click", openSheetModal);
    $$("[data-close-sheet]").forEach((el) => el.addEventListener("click", closeSheetModal));
    $("#sheetForm")?.addEventListener("submit", (e) => {
      e.preventDefault();
      const name = ($("#newSheetName")?.value || "").trim();
      if (!name) return;
      createSheet(name, !!$("#newSheetClone")?.checked);
      closeSheetModal();
    });

    // Status segmented filter
    $("#filterStatus")?.addEventListener("click", (e) => {
      const btn = e.target.closest("[data-status]");
      if (!btn) return;
      statusFilter = btn.dataset.status;
      $$("#filterStatus .seg-btn").forEach((b) => b.classList.toggle("active", b === btn));
      renderProgram();
    });

    // Search + '/' shortcut
    const searchEl = $("#searchCourse");
    searchEl.addEventListener("input", renderProgram);
    searchEl.addEventListener("search", renderProgram);
    $("#btnClearSearch").addEventListener("click", () => {
      searchEl.value = "";
      renderProgram();
      searchEl.focus();
    });
    document.addEventListener("keydown", (e) => {
      if (e.key === "/" && !e.ctrlKey && !e.metaKey && !e.altKey) {
        const tag = document.activeElement?.tagName;
        if (tag !== "INPUT" && tag !== "TEXTAREA" && tag !== "SELECT") {
          e.preventDefault();
          const gradesTab = $('.tab[data-tab="grades"]');
          if (gradesTab && !gradesTab.classList.contains("active")) gradesTab.click();
          searchEl.focus();
          searchEl.select();
        }
      }
    });

    // Collapse / expand all blocks
    $("#btnToggleBlocks")?.addEventListener("click", () => {
      const allCollapsed = program.blocks.every((b) => collapsedBlocks[b.id]);
      program.blocks.forEach((b) => (collapsedBlocks[b.id] = !allCollapsed));
      $$(".block").forEach((el) => {
        const id = el.dataset.block;
        const c = !!collapsedBlocks[id];
        el.classList.toggle("collapsed", c);
        const head = el.querySelector(".block-head");
        if (head) head.setAttribute("aria-expanded", String(!c));
      });
      syncToggleBlocksBtn();
    });

    $("#includeF").checked = state.includeF;
    $("#includeF").addEventListener("change", (e) => { state.includeF = e.target.checked; save(); refreshRows(); });

    // Tabs
    $$(".tab").forEach((t) => t.addEventListener("click", () => {
      $$(".tab").forEach((x) => {
        const active = x === t;
        x.classList.toggle("active", active);
        x.setAttribute("aria-selected", String(active));
      });
      $$(".panel").forEach((p) => p.classList.toggle("active", p.id === "tab-" + t.dataset.tab));
      if (t.dataset.tab === "predict") renderPredict();
      if (t.dataset.tab === "improve") renderImprove();
    }));

    // Program interactions
    $("#program").addEventListener("click", (e) => {
      const toggle = e.target.closest("[data-toggle-block]");
      if (!toggle) return;
      const id = toggle.dataset.toggleBlock;
      collapsedBlocks[id] = !collapsedBlocks[id];
      const block = toggle.closest(".block");
      if (block) block.classList.toggle("collapsed", collapsedBlocks[id]);
      toggle.setAttribute("aria-expanded", String(!collapsedBlocks[id]));
      syncToggleBlocksBtn();
    });

    $("#program").addEventListener("input", (e) => {
      const code = e.target.dataset.score;
      if (!code) return;
      const v = e.target.value.trim();
      if (v === "") {
        e.target.classList.remove("is-invalid");
        delete state.scores[code];
      } else {
        const up = v.toUpperCase();
        if (SPECIAL_MAP[up]) {
          e.target.classList.remove("is-invalid");
          state.scores[code] = up;
        } else {
          const n = Number(v.replace(",", "."));
          if (isNaN(n) || n < 0 || n > 10) {
            e.target.classList.add("is-invalid");
            return;
          }
          e.target.classList.remove("is-invalid");
          state.scores[code] = n;
        }
      }
      save();
      refreshRows();
    });

    // Smooth keyboard navigation across score inputs (Enter / ArrowDown / ArrowUp)
    $("#program").addEventListener("keydown", (e) => {
      if (!e.target.dataset.score) return;
      if (e.key !== "Enter" && e.key !== "ArrowDown" && e.key !== "ArrowUp") return;
      e.preventDefault();
      const inputs = $$("#program .score-in").filter((el) => el.offsetParent !== null);
      const idx = inputs.indexOf(e.target);
      if (idx === -1) return;
      const next = inputs[idx + (e.key === "ArrowUp" ? -1 : 1)];
      if (next) {
        next.focus();
        next.select();
      }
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

    // Predict
    $("#target").addEventListener("input", (e) => { state.target = e.target.value; save(); renderPredict(); });
    $("#quickTargets").innerHTML = GRAD_CLASSES.slice(0, 4)
      .map((c) => `<button type="button" class="chip" data-t="${c.min}">${c.name} (${c.min.toFixed(1)})</button>`)
      .join("");
    $("#quickTargets").addEventListener("click", (e) => {
      const btn = e.target.closest("[data-t]");
      if (!btn) return;
      state.target = btn.dataset.t; save(); renderPredict();
    });

    // Improve
    $("#improveTable").addEventListener("change", (e) => {
      if (e.target.dataset.rtOn) {
        const code = e.target.dataset.rtOn;
        if (e.target.checked) state.retakeOn[code] = true; else delete state.retakeOn[code];
        save(); renderImprove();
      } else if (e.target.dataset.rt) {
        const code = e.target.dataset.rt;
        const v = e.target.value.trim();
        if (v === "") delete state.retake[code];
        else state.retake[code] = Math.min(10, Math.max(0, Number(v)));
        save(); renderImprove();
      }
    });
    $("#retakeDefault").addEventListener("change", renderImprove);
    $("#btnSuggest").addEventListener("click", suggest);
    $("#btnClearRetake").addEventListener("click", () => { state.retakeOn = {}; save(); renderImprove(); });

    // Exam
    ["#exProcess", "#exWeight"].forEach((s) => $(s).addEventListener("input", renderExam));
    $("#quickWeights")?.addEventListener("click", (e) => {
      const btn = e.target.closest("[data-w]");
      if (!btn) return;
      $("#exWeight").value = btn.dataset.w;
      renderExam();
    });

    // Export / Import / Reset
    $("#btnExport").addEventListener("click", () => {
      const blob = new Blob([JSON.stringify(state, null, 2)], { type: "application/json" });
      const a = Object.assign(document.createElement("a"), { href: URL.createObjectURL(blob), download: program.exportFile || `diem-sgu-${majorId}.json` });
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
      const cur = activeSheet();
      if (!confirm(`Xóa toàn bộ điểm trong bảng "${cur.name}"? Các bảng điểm khác không bị ảnh hưởng.`)) return;
      state = structuredClone(defaults);
      save();
      const inc = $("#includeF"); if (inc) inc.checked = false;
      const tgt = $("#target"); if (tgt) tgt.value = state.target;
      renderProgram();
      renderPredict();
      renderImprove();
    });

    // Donate QR modal & copy account number
    const modal = $("#donateModal");
    const openDonate = () => { if (modal) modal.hidden = false; };
    const closeDonate = () => { if (modal) modal.hidden = true; };
    $("#btnOpenDonate")?.addEventListener("click", openDonate);
    $("#btnOpenDonate2")?.addEventListener("click", openDonate);
    $("#btnZoomQr")?.addEventListener("click", openDonate);
    $$("[data-close-donate]").forEach((el) => el.addEventListener("click", closeDonate));
    document.addEventListener("keydown", (e) => {
      if (e.key !== "Escape") return;
      if (modal && !modal.hidden) closeDonate();
      if (sheetModal && !sheetModal.hidden) closeSheetModal();
    });

    $$("[data-copy-acct]").forEach((btn) => btn.addEventListener("click", async () => {
      const acct = btn.dataset.copyAcct;
      try { await navigator.clipboard.writeText(acct); }
      catch {
        const ta = Object.assign(document.createElement("textarea"), { value: acct });
        document.body.appendChild(ta); ta.select(); document.execCommand("copy"); ta.remove();
      }
      const label = btn.querySelector("span");
      if (label) {
        const prev = label.textContent;
        label.textContent = "Đã chép STK";
        setTimeout(() => (label.textContent = prev), 1800);
      }
    }));

    // Light / Dark theme toggle
    const themeBtn = $("#btnTheme");
    const syncThemeBtn = () => {
      if (!themeBtn) return;
      const dark = document.documentElement.dataset.theme === "dark";
      const label = themeBtn.querySelector(".theme-label");
      if (label) label.textContent = dark ? "Sáng" : "Tối";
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
