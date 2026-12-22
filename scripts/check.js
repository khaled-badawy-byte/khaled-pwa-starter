// فحص بدون أي مكتبات: ملفات PWA الأساسية + صحة manifest
const fs = require("fs");
const path = require("path");
const root = path.join(__dirname, "..");
let failed = false;
const fail = (m) => { console.error("✗ " + m); failed = true; };
const ok = (m) => console.log("✓ " + m);

const required = ["index.html", "offline.html", "style.css", "app.js", "config.js", "sw.js",
  "manifest.webmanifest", "icons/icon-192.png", "icons/icon-512.png", "capacitor.config.json"];
for (const f of required) {
  if (fs.existsSync(path.join(root, f))) ok("موجود: " + f);
  else fail("ناقص: " + f);
}

try {
  const m = JSON.parse(fs.readFileSync(path.join(root, "manifest.webmanifest"), "utf8"));
  for (const k of ["name", "short_name", "start_url", "display", "icons", "theme_color", "background_color"]) {
    if (m[k]) ok("manifest." + k); else fail("manifest ناقص: " + k);
  }
  if (m.display !== "standalone") fail("manifest.display لازم standalone");
  const sizes = (m.icons || []).map((i) => i.sizes);
  if (!sizes.includes("192x192") || !sizes.includes("512x512")) fail("أيقونات 192 و512 مطلوبة");
} catch (e) { fail("manifest JSON غير صالح: " + e.message); }

try {
  JSON.parse(fs.readFileSync(path.join(root, "capacitor.config.json"), "utf8"));
  ok("capacitor.config.json صالح");
} catch (e) { fail("capacitor.config.json غير صالح: " + e.message); }

const html = fs.readFileSync(path.join(root, "index.html"), "utf8");
if (!html.includes('dir="rtl"')) fail("index.html لازم dir=rtl");
if (!html.includes("manifest.webmanifest")) fail("index.html لازم يربط manifest");
if (!html.includes("viewport")) fail("index.html لازم viewport للموبايل");
ok("فحص index.html");

const cfg = fs.readFileSync(path.join(root, "config.js"), "utf8");
if (/service_role|DATABASE_URL\s*[:=]\s*["']postgres/.test(cfg)) fail("سر خطير في config.js!");
else ok("config.js بدون أسرار خادم");

if (failed) { console.error("\nالفحص فشل"); process.exit(1); }
console.log("\nكل الفحوصات نجحت ✅");
