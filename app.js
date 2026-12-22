"use strict";
const cfg = window.APP_CONFIG || {};

// تسجيل Service Worker للعمل بدون إنترنت (مسار نسبي عشان يشتغل على GitHub Pages وCloudflare)
if ("serviceWorker" in navigator) {
  window.addEventListener("load", () => navigator.serviceWorker.register("sw.js").catch(() => {}));
}

// حالة الاتصال
const netStatus = document.getElementById("netStatus");
function updateNet() {
  netStatus.textContent = navigator.onLine
    ? "الحالة: متصل"
    : "الحالة: بدون إنترنت — الصفحة شغالة من النسخة المحفوظة";
}
window.addEventListener("online", updateNet);
window.addEventListener("offline", updateNet);
updateNet();

// زر تثبيت التطبيق
let deferredPrompt = null;
const installBtn = document.getElementById("installBtn");
window.addEventListener("beforeinstallprompt", (e) => {
  e.preventDefault();
  deferredPrompt = e;
  installBtn.hidden = false;
});
installBtn.addEventListener("click", async () => {
  if (!deferredPrompt) return;
  deferredPrompt.prompt();
  await deferredPrompt.userChoice;
  deferredPrompt = null;
  installBtn.hidden = true;
});

// نموذج الحجز → رابط واتساب رسمي click-to-chat
const form = document.getElementById("bookingForm");
const errorBox = document.getElementById("formError");

// اليوم المفضل: من النهاردة وطالع
const dateInput = document.getElementById("date");
if (dateInput) dateInput.min = new Date().toISOString().slice(0, 10);

function setFieldError(id, msg) {
  const input = document.getElementById(id);
  const err = document.getElementById("err-" + id);
  if (msg) {
    input.setAttribute("aria-invalid", "true");
    err.textContent = msg;
    err.hidden = false;
  } else {
    input.removeAttribute("aria-invalid");
    err.textContent = "";
    err.hidden = true;
  }
  return !msg;
}

["name", "phone", "service", "date"].forEach((id) => {
  document.getElementById(id).addEventListener("input", () => setFieldError(id, ""));
});

form.addEventListener("submit", (e) => {
  e.preventDefault();
  errorBox.hidden = true;

  // Honeypot: لو اتملى يبقى بوت، تجاهل بصمت
  if (form.website.value) return;

  const name = form.name.value.trim();
  const phone = form.phone.value.trim();
  const service = form.service.value;
  const date = form.date.value;

  let valid = true;
  valid = setFieldError("name", name.length < 2 ? "من فضلك اكتب اسمك بالكامل." : "") && valid;
  valid = setFieldError("phone", !/^\+?[0-9\s-]{10,15}$/.test(phone) ? "من فضلك اكتب رقم موبايل صحيح، مثال: 01012345678" : "") && valid;
  valid = setFieldError("service", !service ? "من فضلك اختر الخدمة المطلوبة." : "") && valid;
  valid = setFieldError("date", !date ? "من فضلك اختر اليوم المفضل." : "") && valid;
  if (!valid) {
    const firstBad = form.querySelector('[aria-invalid="true"]');
    if (firstBad) firstBad.focus();
    return;
  }

  const number = String(cfg.WHATSAPP_NUMBER || "").replace(/[^0-9]/g, "");
  if (!number || number.length < 10) {
    errorBox.textContent = "دي نسخة تجريبية: رقم واتساب العيادة لسه مش متظبط، فطلب الحجز مش هيتبعت فعليًا دلوقتي.";
    errorBox.hidden = false;
    errorBox.scrollIntoView({ behavior: "smooth", block: "center" });
    return;
  }

  const niceDate = new Date(date + "T00:00:00").toLocaleDateString("ar-EG", {
    weekday: "long", day: "numeric", month: "long", year: "numeric"
  });
  const text = [
    "السلام عليكم، عايز أحجز موعد في عيادة النور لطب الأسنان.",
    `الاسم: ${name}`,
    `الموبايل: ${phone}`,
    `الخدمة: ${service}`,
    `اليوم المفضل: ${niceDate}`
  ].join("\n");

  window.open(`https://wa.me/${number}?text=${encodeURIComponent(text)}`, "_blank", "noopener");
});
