// Cloudflare Worker مجاني: API خفيف + تحقق Turnstile + نقطة اتصال Neon من الخادم فقط.
// الأسرار (TURNSTILE_SECRET_KEY, DATABASE_URL) تُضبط من Cloudflare Secrets، ممنوع كتابتها هنا.
const ALLOWED_ORIGIN = "https://TODO.pages.dev"; // TODO: دومين موقعك على Pages

function cors() {
  return {
    "Access-Control-Allow-Origin": ALLOWED_ORIGIN,
    "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type"
  };
}
function json(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { "Content-Type": "application/json; charset=utf-8", ...cors() }
  });
}

async function verifyTurnstile(token, env, ip) {
  if (!env.TURNSTILE_SECRET_KEY) return true; // غير مفعّل بعد — فعّله قبل الإنتاج
  const body = new FormData();
  body.append("secret", env.TURNSTILE_SECRET_KEY);
  body.append("response", token || "");
  if (ip) body.append("remoteip", ip);
  const res = await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify", { method: "POST", body });
  const data = await res.json();
  return data.success === true;
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (request.method === "OPTIONS") return new Response(null, { headers: cors() });

    if (url.pathname === "/api/health" && request.method === "GET") {
      return json({ ok: true, service: "khaled-pwa-starter", time: new Date().toISOString() });
    }

    if (url.pathname === "/api/lead" && request.method === "POST") {
      let data;
      try { data = await request.json(); } catch { return json({ ok: false, error: "JSON غير صالح" }, 400); }

      const name = String(data.name || "").trim();
      const phone = String(data.phone || "").trim();
      if (name.length < 2 || name.length > 80) return json({ ok: false, error: "الاسم غير صالح" }, 400);
      if (!/^\+?[0-9\s-]{10,15}$/.test(phone)) return json({ ok: false, error: "رقم الموبايل غير صالح" }, 400);
      if (data.website) return json({ ok: true }); // honeypot: تجاهل البوت بصمت

      const human = await verifyTurnstile(data.turnstileToken, env, request.headers.get("CF-Connecting-IP"));
      if (!human) return json({ ok: false, error: "فشل التحقق من أنك إنسان" }, 403);

      // TODO إنتاج: احفظ في Neon من هنا فقط باستخدام env.DATABASE_URL (سر في Cloudflare Secrets).
      // مثال: const sql = neon(env.DATABASE_URL); await sql`insert into leads(name, phone) values (${name}, ${phone})`;
      return json({ ok: true, saved: false, note: "وضع تجريبي: اربط Neon من الخادم قبل الإنتاج" });
    }

    return json({ ok: false, error: "غير موجود" }, 404);
  }
};
