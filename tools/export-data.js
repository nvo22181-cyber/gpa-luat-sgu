// Sinh data/courses.json và data/courses.csv từ data/courses.js
// Chạy: node tools/export-data.js
const fs = require("fs");
const path = require("path");
const vm = require("vm");

const root = path.join(__dirname, "..");
const ctx = { window: {} };
vm.runInNewContext(fs.readFileSync(path.join(root, "data", "courses.js"), "utf8"), ctx);
const P = ctx.window.PROGRAM;

const rows = [];
for (const b of P.blocks) {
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

fs.writeFileSync(path.join(root, "data", "courses.json"),
  JSON.stringify({ ...P, gradeScale: ctx.window.GRADE_SCALE, specialGrades: ctx.window.SPECIAL_GRADES, flat: rows }, null, 2), "utf8");

const q = (v) => `"${String(v).replace(/"/g, '""')}"`;
const header = Object.keys(rows[0]);
const csv = [header.join(","), ...rows.map((r) => header.map((h) => q(r[h])).join(","))].join("\r\n");
fs.writeFileSync(path.join(root, "data", "courses.csv"), "\uFEFF" + csv, "utf8");

console.log(`Đã xuất ${rows.length} học phần.`);
