// إعدادات عامة فقط — ممنوع وضع أي سر هنا (لا مفاتيح خاصة، لا كلمات سر، لا بيانات قاعدة بيانات).
// الأسرار مكانها إعدادات Cloudflare/GitHub Secrets فقط.
window.APP_CONFIG = {
  // TODO: ضع رقم واتساب النشاط التجاري هنا بصيغة دولية بدون + (مثال: 2010xxxxxxxx)
  WHATSAPP_NUMBER: "TODO_WHATSAPP_NUMBER",

  // Supabase: الرابط والمفتاح العام anon فقط، ولازم تفعيل RLS على كل الجداول.
  SUPABASE_URL: "",
  SUPABASE_ANON_KEY: "",

  // Neon: ممنوع الاتصال من المتصفح. الاتصال يكون من Cloudflare Worker فقط (شوف worker/).
  WORKER_API_BASE: "",

  // Cloudflare Turnstile: المفتاح العام site key فقط، والتفعيل بعد إنشاء الودجت.
  TURNSTILE_ENABLED: false,
  TURNSTILE_SITE_KEY: "",

  // Firebase Cloud Messaging: إعدادات عامة فقط، مفاتيح الخادم سرية ومكانها Worker Secrets.
  FCM: { apiKey: "", authDomain: "", projectId: "", messagingSenderId: "", appId: "", vapidKey: "" }
};
