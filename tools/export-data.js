// Sinh file JSON và CSV từ các chương trình đào tạo trong data/*.js
// Chạy: node tools/export-data.js
const fs = require("fs");
const path = require("path");
const vm = require("vm");

const root = path.join(__dirname, "..");
const dataDir = path.join(root, "data");
const ctx = { window: {} };

vm.runInNewContext(fs.readFileSync(path.join(dataDir, "scale.js"), "utf8"), ctx);
for (const file of fs.readdirSync(dataDir).filter((f) => f.endsWith(".js") && f !== "scale.js").sort()) {
  vm.runInNewContext(fs.readFileSync(path.join(dataDir, file), "utf8"), ctx);
}

const q = (v) => `"${String(v).replace(/"/g, '""')}"`;
for (const [id, program] of Object.entries(ctx.window.PROGRAMS || {})) {
  const rows = [];
  for (const b of program.blocks) {
    for (const g of b.groups) {
      const lists = g.type === "alternative" ? g.options.map((o) => [o.name, o.courses]) : [["", g.courses]];
      for (const [opt, courses] of lists) {
        for (const c of courses) {
          rows.push({
            block: b.name, group: g.name, group_type: g.type, option: opt,
            code: c.code, name: c.name, credits: c.credits, semester: c.semester,
            prereq: c.prereq.join(" ") || c.note || "", counts_in_gpa: g.gpa
          });
        }
      }
    }
  }
  fs.writeFileSync(path.join(dataDir, `${id}.json`),
    JSON.stringify({ ...program, gradeScale: ctx.window.GRADE_SCALE, specialGrades: ctx.window.SPECIAL_GRADES, flat: rows }, null, 2), "utf8");
  const header = Object.keys(rows[0]);
  const csv = [header.join(","), ...rows.map((r) => header.map((h) => q(r[h])).join(","))].join("\r\n");
  fs.writeFileSync(path.join(dataDir, `${id}.csv`), "\uFEFF" + csv, "utf8");
  console.log(`Đã xuất ${id}: ${rows.length} học phần.`);
}
