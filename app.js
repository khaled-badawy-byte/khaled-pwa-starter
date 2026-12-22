"use strict";
const cfg = window.APP_CONFIG || {};
const $ = (s, c) => (c || document).querySelector(s);
const $$ = (s, c) => Array.from((c || document).querySelectorAll(s));
const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/* تسجيل Service Worker للعمل بدون إنترنت (مسار نسبي: GitHub Pages وCloudflare) */
if ("serviceWorker" in navigator) {
  window.addEventListener("load", () => navigator.serviceWorker.register("sw.js").catch(() => {}));
}

/* سنة الفوتر */
$("#year").textContent = new Date().getFullYear();

/* ===== قائمة الموبايل ===== */
const menuBtn = $("#menuBtn");
const mainNav = $("#mainNav");
function closeMenu() {
  mainNav.classList.remove("open");
  menuBtn.setAttribute("aria-expanded", "false");
  menuBtn.setAttribute("aria-label", "فتح القائمة");
}
menuBtn.addEventListener("click", () => {
  const open = mainNav.classList.toggle("open");
  menuBtn.setAttribute("aria-expanded", String(open));
  menuBtn.setAttribute("aria-label", open ? "إغلاق القائمة" : "فتح القائمة");
});
$$(".nav-link, .nav-cta", mainNav).forEach((a) => a.addEventListener("click", closeMenu));

/* ===== تثبيت التطبيق ===== */
let deferredInstall = null;
const installBtn = $("#installBtn");
window.addEventListener("beforeinstallprompt", (e) => {
  e.preventDefault();
  deferredInstall = e;
  installBtn.hidden = false;
});
installBtn.addEventListener("click", async () => {
  if (!deferredInstall) return;
  deferredInstall.prompt();
  await deferredInstall.userChoice.catch(() => {});
  deferredInstall = null;
  installBtn.hidden = true;
});

/* ===== ظهور الأقسام عند التمرير + تمييز رابط التنقل ===== */
const revealIO = new IntersectionObserver((entries) => {
  entries.forEach((en) => { if (en.isIntersecting) { en.target.classList.add("visible"); revealIO.unobserve(en.target); } });
}, { threshold: 0.12 });
$$(".reveal").forEach((el) => revealIO.observe(el));

const navLinks = $$(".nav-link");
const sectionIO = new IntersectionObserver((entries) => {
  entries.forEach((en) => {
    if (!en.isIntersecting) return;
    navLinks.forEach((a) => a.classList.toggle("active", a.getAttribute("href") === "#" + en.target.id));
  });
}, { rootMargin: "-40% 0px -55% 0px" });
["home", "services", "doctors", "testimonials", "faq", "contact"].forEach((id) => {
  const el = document.getElementById(id);
  if (el) sectionIO.observe(el);
});

/* ===== عدّادات الإحصائيات ===== */
function animateCounter(el) {
  const target = Number(el.dataset.count || 0);
  const decimals = Number(el.dataset.decimal || 0);
  const format = (v) => decimals
    ? (v / Math.pow(10, decimals)).toLocaleString("ar-EG", { minimumFractionDigits: decimals, maximumFractionDigits: decimals })
    : Math.round(v).toLocaleString("ar-EG");
  if (reducedMotion) { el.textContent = format(target); return; }
  const start = performance.now(), dur = 1600;
  (function tick(now) {
    const p = Math.min((now - start) / dur, 1);
    el.textContent = format(target * (1 - Math.pow(1 - p, 3)));
    if (p < 1) requestAnimationFrame(tick);
  })(start);
}
const counterIO = new IntersectionObserver((entries) => {
  entries.forEach((en) => { if (en.isIntersecting) { animateCounter(en.target); counterIO.unobserve(en.target); } });
}, { threshold: 0.5 });
$$(".counter").forEach((el) => counterIO.observe(el));

/* ===== نجوم تقييم الأطباء ===== */
const starSVG = '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 2l2.9 6.3 6.9.8-5.1 4.7 1.4 6.8L12 17.2 5.9 20.6l1.4-6.8L2.2 9.1l6.9-.8z"/></svg>';
$$(".stars").forEach((el) => { el.innerHTML = starSVG.repeat(5); });

/* ===== سلايدر آراء العملاء ===== */
const slides = $$(".slide");
const dotsWrap = $("#sliderDots");
let slideIndex = 0, slideTimer = null;
slides.forEach((_, i) => {
  const d = document.createElement("button");
  d.type = "button"; d.className = "slider-dot" + (i === 0 ? " is-active" : "");
  d.setAttribute("aria-label", "عرض الرأي رقم " + (i + 1));
  d.addEventListener("click", () => { showSlide(i); restartSlider(); });
  dotsWrap.appendChild(d);
});
const dots = $$(".slider-dot", dotsWrap);
function showSlide(i) {
  slideIndex = (i + slides.length) % slides.length;
  slides.forEach((s, j) => s.classList.toggle("is-active", j === slideIndex));
  dots.forEach((d, j) => d.classList.toggle("is-active", j === slideIndex));
}
function restartSlider() {
  clearInterval(slideTimer);
  if (!reducedMotion) slideTimer = setInterval(() => showSlide(slideIndex + 1), 5000);
}
$("#nextSlide").addEventListener("click", () => { showSlide(slideIndex + 1); restartSlider(); });
$("#prevSlide").addEventListener("click", () => { showSlide(slideIndex - 1); restartSlider(); });
let touchX = null;
const sliderEl = $("#slider");
sliderEl.addEventListener("touchstart", (e) => { touchX = e.changedTouches[0].clientX; }, { passive: true });
sliderEl.addEventListener("touchend", (e) => {
  if (touchX === null) return;
  const dx = e.changedTouches[0].clientX - touchX;
  if (Math.abs(dx) > 45) { showSlide(slideIndex + (dx > 0 ? 1 : -1)); restartSlider(); }
  touchX = null;
}, { passive: true });
restartSlider();

/* ===== الأسئلة الشائعة ===== */
$$(".faq-item").forEach((item) => {
  const q = $(".faq-q", item), a = $(".faq-a", item);
  q.addEventListener("click", () => {
    const wasOpen = item.classList.contains("open");
    $$(".faq-item.open").forEach((o) => {
      o.classList.remove("open");
      $(".faq-a", o).style.maxHeight = "0";
      $(".faq-q", o).setAttribute("aria-expanded", "false");
    });
    if (!wasOpen) {
      item.classList.add("open");
      a.style.maxHeight = a.scrollHeight + "px";
      q.setAttribute("aria-expanded", "true");
    }
  });
});

/* ===== اختيار الخدمة من الكروت ===== */
const serviceSelect = $("#service");
function pickService(name) {
  serviceSelect.value = name;
  clearError("service");
  document.getElementById("booking").scrollIntoView({ behavior: reducedMotion ? "auto" : "smooth" });
  setTimeout(() => $("#name").focus({ preventScroll: true }), reducedMotion ? 0 : 700);
}
$$(".service-card").forEach((card) => {
  card.addEventListener("click", () => pickService(card.dataset.service));
  card.addEventListener("keydown", (e) => {
    if (e.key === "Enter" || e.key === " ") { e.preventDefault(); pickService(card.dataset.service); }
  });
});

/* ===== اختيار الميعاد ===== */
let selectedTime = "";
$$(".chip").forEach((chip) => {
  chip.addEventListener("click", () => {
    $$(".chip").forEach((c) => c.classList.remove("selected"));
    chip.classList.add("selected");
    selectedTime = chip.dataset.time;
    clearError("time");
  });
});

/* ===== نموذج الحجز ===== */
const form = $("#bookingForm");
const dateInput = $("#date");
dateInput.min = new Date().toISOString().slice(0, 10);

function setError(field, msg) {
  const err = document.getElementById(field + "Error");
  if (err) err.textContent = msg;
  const input = document.getElementById(field);
  if (input) input.classList.toggle("invalid", Boolean(msg));
}
function clearError(field) { setError(field, ""); }
["name", "phone", "service", "date"].forEach((f) => {
  document.getElementById(f).addEventListener("input", () => clearError(f));
});

function arabicDate(iso) {
  const d = new Date(iso + "T12:00:00");
  return d.toLocaleDateString("ar-EG", { weekday: "long", day: "numeric", month: "long", year: "numeric" });
}

form.addEventListener("submit", (e) => {
  e.preventDefault();
  if ($("#website").value) return; // honeypot: بوت
  const name = $("#name").value.trim();
  const phone = $("#phone").value.replace(/[\s-]/g, "");
  const service = serviceSelect.value;
  const date = dateInput.value;
  const notes = $("#notes").value.trim();
  let firstBad = null;

  if (name.length < 3) { setError("name", "من فضلك اكتب اسمك بالكامل."); firstBad = firstBad || "name"; } else clearError("name");
  if (!/^01[0125]\d{8}$/.test(phone)) { setError("phone", "اكتب رقم موبايل مصري صحيح من 11 رقم يبدأ بـ 01."); firstBad = firstBad || "phone"; } else clearError("phone");
  if (!service) { setError("service", "اختر الخدمة المطلوبة."); firstBad = firstBad || "service"; } else clearError("service");
  if (!date || date < dateInput.min) { setError("date", "اختر يوم الحجز من النهاردة وطالع."); firstBad = firstBad || "date"; } else clearError("date");
  if (!selectedTime) { setError("time", "اختر الميعاد المفضل."); } else clearError("time");

  if (firstBad || !selectedTime) {
    const target = document.getElementById(firstBad || "timeChips");
    target.scrollIntoView({ behavior: reducedMotion ? "auto" : "smooth", block: "center" });
    if (firstBad) document.getElementById(firstBad).focus({ preventScroll: true });
    return;
  }

  const lines = [
    "السلام عليكم، عايز أحجز موعد في عيادة النور لطب الأسنان.",
    "الاسم: " + name,
    "رقم الموبايل: " + phone,
    "الخدمة: " + service,
    "اليوم: " + arabicDate(date),
    "الميعاد المفضل: " + selectedTime
  ];
  if (notes) lines.push("ملاحظات: " + notes);
  const text = encodeURIComponent(lines.join("\n"));

  const success = $("#formSuccess");
  const number = String(cfg.WHATSAPP_NUMBER || "");
  if (!/^\d{10,15}$/.test(number)) {
    $("#successText").textContent =
      "تم تجهيز طلبك يا " + name.split(" ")[0] + ": " + service + " يوم " + arabicDate(date) +
      " الساعة " + selectedTime + ". دي نسخة تجريبية ولسه رقم واتساب العيادة الحقيقي مش مربوط، فالطلب لم يُرسل فعليًا.";
    success.hidden = false;
    success.scrollIntoView({ behavior: reducedMotion ? "auto" : "smooth", block: "center" });
    return;
  }
  $("#successText").textContent = "تم تجهيز طلبك، هيتفتح واتساب دلوقتي عشان تبعته للعيادة.";
  success.hidden = false;
  window.open("https://wa.me/" + number + "?text=" + text, "_blank", "noopener");
});

/* ===== زر العودة للأعلى + حالة الاتصال ===== */
const toTop = $("#toTop");
window.addEventListener("scroll", () => { toTop.hidden = window.scrollY < 600; }, { passive: true });
toTop.addEventListener("click", () => window.scrollTo({ top: 0, behavior: reducedMotion ? "auto" : "smooth" }));

function netStatus() {
  $("#netStatus").textContent = navigator.onLine
    ? "الحالة: متصل بالإنترنت — والموقع بيشتغل أوفلاين كمان بعد أول زيارة."
    : "الحالة: بدون إنترنت — أنت شايف النسخة المحفوظة على موبايلك.";
}
window.addEventListener("online", netStatus);
window.addEventListener("offline", netStatus);
netStatus();
