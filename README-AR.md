# قالب PWA خالد — بداية أي مشروع بميزانية صفر

قالب موقع/تطبيق عربي (RTL، موبايل أولًا) جاهز للنشر المجاني، من غير أي خطوة بناء.
انسخه لكل مشروع جديد وغيّر الاسم والألوان ورقم الواتساب.

## اللي جواه
- صفحة حجز عربية + نموذج بيحوّل الطلب لرابط واتساب رسمي `wa.me` (Click-to-Chat مجاني).
- PWA كاملة: `manifest.webmanifest` + Service Worker (شغل بدون إنترنت + صفحة أوفلاين) + زر تثبيت.
- `config.js` للإعدادات العامة فقط — **ممنوع أي سر هنا**.
- `worker/` مثال Cloudflare Worker: `/api/health` و`/api/lead` مع تحقق Turnstile من الخادم.
- `capacitor.config.json` لتحويله APK أندرويد بعدين.
- CI على GitHub Actions بيفحص ملفات PWA مع كل دفع.

## النشر على Cloudflare Pages (مجاني)
1. ادخل Cloudflare Dashboard ← Workers & Pages ← Create ← Pages ← Connect to Git.
2. اختر مستودع `khaled-pwa-starter` (أو نسخة المشروع الجديد).
3. إعدادات البناء: **Build command فاضي**، و**Output directory = `/`** (الجذر).
4. Deploy — هيطلع دومين مجاني `*.pages.dev` مع HTTPS.
5. كل دفع على `main` بعد كده بينشر تلقائيًا.

> ملحوظة: النشر محتاج إكمال دخول Cloudflare أولًا. القالب جاهز، الربط خطوة يدوية واحدة.

## قبل ما يبقى إنتاج فعلي
- [ ] ضع رقم واتساب النشاط في `config.js` بدل `TODO_WHATSAPP_NUMBER`.
- [ ] غيّر الاسم والألوان والأيقونات (`icons/`) واسم التطبيق في `manifest.webmanifest`.
- [ ] فعّل Turnstile: أنشئ ودجت من Cloudflare، حط المفتاح العام في `config.js` وفعّل `TURNSTILE_ENABLED`، وحط المفتاح السري في Worker Secrets باسم `TURNSTILE_SECRET_KEY`، وفك تعليق الودجت في `index.html`.

## قاعدة البيانات: Neon ولا Supabase؟
- **مشروع جديد → Neon** (مجاني، من غير كارت). الاتصال من Cloudflare Worker فقط، وبيانات الاتصال سر في Worker Secrets باسم `DATABASE_URL`. **ممنوع** وضعها في المتصفح أو الكود.
- **مشروع شغال أصلًا على Supabase → كمّل عليه**. في المتصفح تستخدم `SUPABASE_URL` والمفتاح العام `anon` فقط، ولازم تفعيل **RLS** على كل جدول. مفتاح `service_role` سري ومكانه الخادم فقط.

## الإيميل والإشعارات
- **Resend** للإيميلات (3,000/شهر مجانًا): الإرسال من Worker فقط، ومفتاح API سر في Secrets. الإنتاج محتاج دومين موثّق.
- **FCM** للإشعارات: إعدادات Firebase العامة في `config.js`، ومفاتيح الخادم سرية في Worker. لا تفعّل Blaze ولا Storage/Functions (بتطلب فوترة).

## من PWA إلى APK أندرويد
نفس فكرة خط بناء سند على GitHub Actions:
1. `npm i @capacitor/core @capacitor/cli @capacitor/android`
2. `npx cap add android` ثم `npx cap sync`
3. Workflow على `ubuntu-latest` مع JDK 17 يبني `gradlew assembleDebug` ويرفع APK كـartifact.
4. نسخة الإصدار الموقعة: مفتاح التوقيع في GitHub Secrets (base64) + نسختين احتياطيتين مشفرتين برّه Git. **ممنوع** رفع keystore للمستودع.

## قواعد الميزانية صفر
- ممنوع إضافة بطاقة دفع أو تفعيل تجربة مدفوعة/فوترة من غير موافقة خالد الصريحة.
- ممنوع Cloudflare R2 وFirebase Blaze (بيطلبوا وسيلة دفع للتفعيل).
- واتساب: `wa.me` مجاني للوارد. WhatsApp Cloud API الرسمي مدفوع لكل رسالة إنتاجية وبيحتاج وسيلة دفع عند العميل — ما توعدش بيه كمجاني.
- الأسرار في Cloudflare/GitHub Secrets فقط، أبدًا في الكود أو الشات.

## تجريبي ولا إنتاج؟
النموذج الحالي تجريبي: بيفتح واتساب برسالة جاهزة ومبيحفظش بيانات. الإنتاج محتاج: رقم واتساب حقيقي + Turnstile مفعّل + حفظ الطلبات في Neon عبر Worker + اختبار على موبايل حقيقي.
