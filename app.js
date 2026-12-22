"use strict";
const cfg = window.APP_CONFIG || {};

// تسجيل Service Worker للعمل بدون إنترنت
if ("serviceWorker" in navigator) {
  window.addEventListener("load", () => navigator.serviceWorker.register("/sw.js").catch(() => {}));
}

// حالة الاتصال
const netStatus = document.getElementById("netStatus");
function updateNet() { netStatus.textContent = navigator.onLine ? "الحالة: متصل" : "الحالة: بدون إنترنت — الصفحة شغالة من النسخة المحفوظة"; }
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
form.addEventListener("submit", (e) => {
  e.preventDefault();
  errorBox.hidden = true;

  // Honeypot: لو اتملى يبقى بوت، تجاهل بصمت
  if (form.website.value) return;

  const name = form.name.value.trim();
  const phone = form.phone.value.trim();
  const service = form.service.value;
  const date = form.date.value;

  const fail = (msg) => { errorBox.textContent = msg; errorBox.hidden = false; };
  if (name.length < 2) return fail("من فضلك اكتب الاسم.");
  if (!/^\+?[0-9\s-]{10,15}$/.test(phone)) return fail("من فضلك اكتب رقم موبايل صحيح.");
  if (!service) return fail("من فضلك اختر الخدمة.");
  if (!date) return fail("من فضلك اختر اليوم المفضل.");

  const number = String(cfg.WHATSAPP_NUMBER || "").replace(/[^0-9]/g, "");
  if (!number || number.length < 10) {
    return fail("رقم واتساب النشاط لسه مش متظبط في config.js (TODO_WHATSAPP_NUMBER).");
  }

  const text = [
    "السلام عليكم، عايز أحجز موعد.",
    `الاسم: ${name}`,
    `الموبايل: ${phone}`,
    `الخدمة: ${service}`,
    `اليوم المفضل: ${date}`
  ].join("\n");

  window.open(`https://wa.me/${number}?text=${encodeURIComponent(text)}`, "_blank", "noopener");
});
