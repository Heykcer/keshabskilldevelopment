// Zero-dependency static Golden Horizon & accessibility token verification.
import fs from "node:fs";
import path from "node:path";

const cssPath = path.resolve("apps/web/src/components/portal/portal.module.css");
const css = fs.readFileSync(cssPath, "utf8");

const checks = [
  { name: "Golden Horizon paper token (#fff8f2)", pass: /#fff8f2/i.test(css) },
  { name: "Golden Horizon navy token (#0b1f4d)", pass: /#0b1f4d/i.test(css) },
  { name: "Golden Horizon emerald token (#056e00)", pass: /#056e00/i.test(css) },
  { name: "Golden Horizon saffron token (#f58220)", pass: /#f58220/i.test(css) },
  { name: "Focus-visible outline rule", pass: /:focus-visible\s*\{[^}]*outline:/s.test(css) },
  {
    name: "44px minimum touch target on buttons/inputs/nav",
    pass: (css.match(/min-height:\s*44px/g) ?? []).length >= 5,
  },
  { name: "Mobile bottom bar breakpoint (<=767px)", pass: /@media\s*\(max-width:\s*767px\)/.test(css) },
];

let failed = 0;
for (const c of checks) {
  console.log(`${c.pass ? "PASS" : "FAIL"} · ${c.name}`);
  if (!c.pass) failed++;
}

if (failed > 0) process.exit(1);
