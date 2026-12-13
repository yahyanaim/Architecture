import {
  Layers,
  Terminal,
  Cpu,
  CheckCircle2,
  AlertTriangle,
  Info,
  ShieldCheck,
  Server,
  Zap,
  Lock,
  Workflow,
  Sparkles,
  Wrench,
} from 'lucide-react';
import { CodeBlock } from './CodeBlock';
import { ArchifyDiagram } from './ArchifyDiagram';
import { LiquidGlass } from '@/components/ui/liquid-glass';
import { useLanguage } from '@/context/LanguageContext';

interface DocsSectionsArProps {
  searchTerm: string;
}

export function DocsSectionsAr({ searchTerm }: DocsSectionsArProps) {
  const { setLang } = useLanguage();

  const highlightClass = (text: string) => {
    if (!searchTerm.trim()) return '';
    return text.toLowerCase().includes(searchTerm.toLowerCase())
      ? 'bg-amber-200/80 dark:bg-amber-500/30 ring-2 ring-amber-400 rounded px-1'
      : '';
  };

  return (
    <div dir="rtl" className="space-y-10 pb-16 text-right">
      {/* ==================================================================== */}
      {/* HERO BANNER */}
      {/* ==================================================================== */}
      <LiquidGlass variant="panel" radius={28} className="rounded-[28px] p-6 sm:p-8">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-slate-950 text-white dark:bg-white dark:text-slate-950">
              <Sparkles className="w-3.5 h-3.5 text-amber-300 dark:text-amber-600" />
              الدليل المعماري الرسمي
            </span>
            <span className="liquid-glass-pill px-3 py-1 rounded-full text-xs font-semibold text-slate-800 dark:text-slate-100">
              إعداد: يحيى نعيم
            </span>
            <span className="px-3 py-1 rounded-full text-xs font-semibold bg-emerald-500/15 text-emerald-800 dark:text-emerald-200 border border-emerald-500/25">
              Clean Architecture · جاهز للإنتاج
            </span>
          </div>

          <button
            type="button"
            onClick={() => setLang('fr')}
            className="liquid-glass-pill px-3.5 py-1.5 rounded-full text-xs font-bold text-slate-900 dark:text-white cursor-pointer"
          >
            Passer en Français (LTR)
          </button>
        </div>

        <h1 className="font-arabic-display text-2xl sm:text-4xl font-black text-slate-950 dark:text-white mb-3">
          البنية النظيفة (Clean Architecture): من القالب إلى الإنتاج
        </h1>
        <p className="text-slate-700 dark:text-slate-200 text-sm sm:text-base leading-relaxed max-w-4xl">
          مرحباً بك في التوثيق الشامل الموحّد لقالب <strong>Clean Architecture SaaS Boilerplate</strong>.
          يغطي هذا الدليل كل طبقة معمارية، وآليات الحماية والتدقيق الأمني (<code>C1–M6</code>)،
          ومخططات <strong>Archify 3.3</strong> التفاعلية، وأدوات سطر الأوامر الجاهزة (<code>seed</code>، <code>doctor</code>، <code>db:reset</code>، <code>gen:feature</code>).
        </p>

        <div className="mt-6 pt-5 border-t border-slate-900/10 dark:border-white/15 grid grid-cols-2 md:grid-cols-4 gap-3 text-xs font-medium text-slate-700 dark:text-slate-200">
          <div>⚛️ <strong className="text-slate-950 dark:text-white">React 19</strong> + Liquid Glass</div>
          <div>🛡️ <strong className="text-slate-950 dark:text-white">TypeScript</strong> الصارم</div>
          <div>⚡ <strong className="text-slate-950 dark:text-white">Express 4</strong> + Ports</div>
          <div>🗄️ <strong className="text-slate-950 dark:text-white">SQLite / Postgres</strong></div>
        </div>
      </LiquidGlass>

      {/* ==================================================================== */}
      {/* SECTION 1 */}
      {/* ==================================================================== */}
      <section id="idee-fondamentale" className="scroll-mt-24 liquid-glass-panel rounded-3xl p-6 sm:p-8">
        <div className="flex items-center gap-3 mb-4">
          <div className="w-9 h-9 rounded-xl bg-slate-950 text-white dark:bg-white dark:text-slate-950 flex items-center justify-center font-bold text-sm shrink-0">
            1
          </div>
          <div>
            <h2 className={`font-arabic-display text-xl sm:text-2xl font-black text-slate-950 dark:text-white ${highlightClass('الفكرة الأساسية')}`}>
              الفكرة الأساسية والطبقات الأربع
            </h2>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300">
              فصل منطق الأعمال (Domain) بالكامل عن أطر العمل وقواعد البيانات وواجهة المستخدم
            </p>
          </div>
        </div>

        <div id="principe-central" className="mt-5 space-y-3 text-sm text-slate-700 dark:text-slate-200 leading-relaxed">
          <h3 className="font-arabic-display text-lg font-bold text-slate-950 dark:text-white flex items-center gap-2">
            <Cpu className="w-4 h-4 text-sky-600 dark:text-sky-400" /> المبدأ الجوهري
          </h3>
          <p>
            تقوم هذه البنية على قناعة واحدة: <strong className="text-slate-950 dark:text-white">قواعد عمل تطبيقك يجب أن تبقى مستقلة تماماً عن التقنيات الخارجية</strong>.
            سواء استخدمت Express أو Fastify، وسواء عملت على SQLite أو PostgreSQL، يبقى قلب النظام (Entities وServices وPorts) نقياً وقابلاً للاختبار خلال أجزاء من الثانية.
          </p>
        </div>

        <div id="regle-dependances" className="my-6 p-4 rounded-2xl bg-blue-50 border border-blue-200 text-blue-950 text-sm">
          <div className="flex items-center gap-2 font-bold mb-1">
            <Info className="w-4 h-4 text-blue-600 shrink-0" /> القاعدة الذهبية للاعتماديات
          </div>
          <p className="text-xs sm:text-sm leading-relaxed">
            <strong>جميع الاعتماديات تتجه دائماً إلى الداخل نحو النطاق (Domain).</strong> النطاق لا يستورد شيئاً من Express أو SQLite؛ بل الطبقات الخارجية هي التي تطبّق واجهاته (Ports).
          </p>
          <div dir="ltr" className="mt-3 font-mono text-xs bg-blue-100/75 p-2.5 rounded-xl text-blue-950 text-center">
            API Layer &amp; UI → Domain Services → Domain Entities ← Ports (Interfaces) ← Infrastructure Adapters
          </div>
        </div>

        <ArchifyDiagram
          name="clean-architecture-layers"
          title="مخطط تفاعلي لطبقات البنية النظيفة ومنافذ Hexagonal Ports & Adapters"
          caption="مخطط الطبقات: React 19 SPA، Express 4 API، نواة النطاق Domain Core، المنافذ Ports، ومحولات SQLite / PostgreSQL / Redis / Stripe."
        />

        <div id="quatre-couches" className="mt-7 overflow-x-auto">
          <h3 className="font-arabic-display text-lg font-bold text-slate-950 dark:text-white mb-3 flex items-center gap-2">
            <Layers className="w-4 h-4" /> الطبقات الأربع باختصار
          </h3>
          <table className="w-full text-right text-xs sm:text-sm border-collapse">
            <thead>
              <tr className="border-b border-slate-200 bg-gray-50/70 text-slate-800">
                <th className="py-2.5 px-3 font-bold">الطبقة</th>
                <th className="py-2.5 px-3 font-bold">الدور الأساسي</th>
                <th className="py-2.5 px-3 font-bold">المسار في المشروع</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200/60 text-slate-700 dark:text-slate-200">
              <tr>
                <td className="py-2.5 px-3 font-bold text-slate-950 dark:text-white">1. Domain Core</td>
                <td className="py-2.5 px-3">الكيانات وقواعد العمل الصافية (مثل قفل الحساب، صلاحية المدير الوحيد، حدود الخطط) بلا أي I/O.</td>
                <td className="py-2.5 px-3 font-mono text-xs">server/domain/entities · services</td>
              </tr>
              <tr>
                <td className="py-2.5 px-3 font-bold text-slate-950 dark:text-white">2. Ports (Interfaces)</td>
                <td className="py-2.5 px-3">عقود TypeScript يملكها النطاق مثل <code>IUserRepository</code> و<code>IPasswordHasher</code> و<code>ITokenService</code>.</td>
                <td className="py-2.5 px-3 font-mono text-xs">server/domain/interfaces/</td>
              </tr>
              <tr>
                <td className="py-2.5 px-3 font-bold text-slate-950 dark:text-white">3. Infrastructure</td>
                <td className="py-2.5 px-3">محوّلات SQLite وPostgreSQL، Redis، طابور المهام، Outbox، Stripe، حارس SSRF، التخزين المحلي/S3.</td>
                <td className="py-2.5 px-3 font-mono text-xs">server/infrastructure/</td>
              </tr>
              <tr>
                <td className="py-2.5 px-3 font-bold text-slate-950 dark:text-white">4. API &amp; Frontend</td>
                <td className="py-2.5 px-3">تحقق Zod ووسائط الأمان والمتحكمات الرشيقة + واجهة React 19 بتصميم Liquid Glass.</td>
                <td className="py-2.5 px-3 font-mono text-xs">server/api/ · src/features/</td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      {/* ==================================================================== */}
      {/* SECTION 2 */}
      {/* ==================================================================== */}
      <section id="demarrage-rapide" className="scroll-mt-24 liquid-glass-panel rounded-3xl p-6 sm:p-8">
        <div className="flex items-center gap-3 mb-4">
          <div className="w-9 h-9 rounded-xl bg-slate-950 text-white dark:bg-white dark:text-slate-950 flex items-center justify-center font-bold text-sm shrink-0">
            2
          </div>
          <div>
            <h2 className={`font-arabic-display text-xl sm:text-2xl font-black text-slate-950 dark:text-white ${highlightClass('التشغيل السريع')}`}>
              التشغيل السريع والأوامر الأساسية
            </h2>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300">
              شغّل القالب الكامل مع بذر حسابات التجربة وفحص الجاهزية في دقائق
            </p>
          </div>
        </div>

        <div id="installation" className="mt-4">
          <CodeBlock
            language="bash"
            filename="Terminal — التثبيت والتشغيل"
            code={`npm install
cp .env.example .env
npm run doctor   # فحص الجاهزية للبيئة والهجرات والمخططات
npm run seed     # إنشاء حسابات Admin وMember تجريبية فوراً
npm run dev      # تشغيل الخادم والواجهة على http://localhost:40001`}
          />
        </div>

        <div id="commandes" className="mt-6 overflow-x-auto">
          <table className="w-full text-right text-xs sm:text-sm border-collapse">
            <thead>
              <tr className="border-b border-slate-200 bg-gray-50/70 text-slate-800">
                <th className="py-2.5 px-3 font-bold">الأمر</th>
                <th className="py-2.5 px-3 font-bold">الوظيفة</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200/60 text-slate-700 dark:text-slate-200">
              <tr><td className="py-2 px-3 font-mono text-xs font-semibold">npm run dev</td><td className="py-2 px-3">تشغيل Express + Vite HMR + الهجرات التلقائية + عامل المهام على المنفذ 40001.</td></tr>
              <tr><td className="py-2 px-3 font-mono text-xs font-semibold">npm run doctor</td><td className="py-2 px-3">فاحص الجاهزية للإنتاج (Node، .env، JWT_SECRET، الهجرات الـ 14، Redis، Stripe، OAuth، Archify).</td></tr>
              <tr><td className="py-2 px-3 font-mono text-xs font-semibold">npm run seed</td><td className="py-2 px-3">إنشاء مساحة <code>Acme Demo Workspace</code> وحسابي Admin وMember بشكل آمن وقابل للتكرار.</td></tr>
              <tr><td className="py-2 px-3 font-mono text-xs font-semibold">npm run db:reset</td><td className="py-2 px-3">إعادة تهيئة وبذر قاعدة SQLite المحلية للتطوير (محمي ضد التشغيل في الإنتاج).</td></tr>
              <tr><td className="py-2 px-3 font-mono text-xs font-semibold">npm run gen:feature &lt;name&gt;</td><td className="py-2 px-3">توليد وحدة Clean Architecture كاملة (Migration، Entity، Port، Repo، Service، API، UI).</td></tr>
              <tr><td className="py-2 px-3 font-mono text-xs font-semibold">npm run lint &amp;&amp; npm test</td><td className="py-2 px-3">فحص TypeScript الصارم وتشغيل 47 ملف اختبار (283 اختباراً).</td></tr>
              <tr><td className="py-2 px-3 font-mono text-xs font-semibold">npm run build</td><td className="py-2 px-3">بناء حزمة الإنتاج للواجهة (<code>dist/</code>) والخادم (<code>dist-server/server.mjs</code>).</td></tr>
            </tbody>
          </table>
        </div>
      </section>

      {/* ==================================================================== */}
      {/* SECTION 3 */}
      {/* ==================================================================== */}
      <section id="comment-ca-fonctionne" className="scroll-mt-24 liquid-glass-panel rounded-3xl p-6 sm:p-8">
        <div className="flex items-center gap-3 mb-4">
          <div className="w-9 h-9 rounded-xl bg-slate-950 text-white dark:bg-white dark:text-slate-950 flex items-center justify-center font-bold text-sm shrink-0">
            3
          </div>
          <div>
            <h2 className="font-arabic-display text-xl sm:text-2xl font-black text-slate-950 dark:text-white">
              كيف يعمل النظام وخط أنابيب الأمان؟
            </h2>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300">
              ترتيب الوسائط في <code>server/app.ts</code> هو خط الدفاع الأول عن كل طلب
            </p>
          </div>
        </div>

        <div id="cycle-requete" className="mt-4 space-y-3 text-sm text-slate-700 dark:text-slate-200 leading-relaxed">
          <p>
            يُركَّب مسار Stripe Webhook الخام <strong>قبل</strong> محدد السرعة <code>apiLimiter</code> ومحلل JSON، ثم تمر باقي الطلبات عبر <code>Helmet</code> و<code>CORS</code> و<code>CSRF</code> الدقيق بالمسار و<code>Idempotency</code> المقترن بهوية المستأجر، ثم سلسلة المسار: <code>authenticate → requireActiveUser → resolveTenant → authorizeAdmin / requirePlan</code>.
          </p>
        </div>

        <ArchifyDiagram
          name="request-security-pipeline"
          title="مخطط خط أنابيب الأمان والوسائط للطلبات"
          caption="مسار الطلب الكامل: Webhook قبل المحددات، CSRF الدقيق، مقاييس Redis، التحقق الحي للصلاحيات، وIdempotency المعزول بالمستأجر."
        />

        <div id="architecture-frontend" className="mt-6 grid grid-cols-1 md:grid-cols-2 gap-4 text-xs sm:text-sm">
          <div className="liquid-glass-card rounded-2xl p-4">
            <h3 className="font-arabic-display font-bold text-slate-950 dark:text-white mb-1.5 flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-sky-500" /> تصميم Liquid Glass الهجين (Vaso)
            </h3>
            <p className="text-slate-700 dark:text-slate-200 leading-relaxed">
              تستخدم الأشرطة العائمة والشارات عدسة <code>huozhi/vaso</code> الحقيقية بتقنية الانكسار البصري SVG، بينما تستخدم البطاقات والنماذج الكبيرة زجاجاً سائلاً أصلياً متعدد الطبقات لمنع أي وميض داكن في متصفحات Chromium عند التحديث.
            </p>
          </div>
          <div className="liquid-glass-card rounded-2xl p-4">
            <h3 className="font-arabic-display font-bold text-slate-950 dark:text-white mb-1.5 flex items-center gap-2">
              <Zap className="w-4 h-4 text-emerald-500" /> تجديد الجلسة التلقائي وثنائية اللغة
            </h3>
            <p className="text-slate-700 dark:text-slate-200 leading-relaxed">
              يعيد عميل Axios تجديد توكن الوصول تلقائياً عند <code>401</code> دون مقاطعة المستخدم، مع تبديل فوري بين العربية (RTL بخط <strong>29LT Azahar Display</strong>) والفرنسية والوضع الفاتح/الداكن.
            </p>
          </div>
        </div>
      </section>

      {/* ==================================================================== */}
      {/* SECTION 4 */}
      {/* ==================================================================== */}
      <section id="cas-utilisation" className="scroll-mt-24 liquid-glass-panel rounded-3xl p-6 sm:p-8">
        <div className="flex items-center gap-3 mb-4">
          <div className="w-9 h-9 rounded-xl bg-slate-950 text-white dark:bg-white dark:text-slate-950 flex items-center justify-center font-bold text-sm shrink-0">
            4
          </div>
          <div>
            <h2 className="font-arabic-display text-xl sm:text-2xl font-black text-slate-950 dark:text-white">
              حالات الاستخدام المثالية
            </h2>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300">
              متى تتألق البنية النظيفة ومتى يكفي حل أبسط؟
            </p>
          </div>
        </div>

        <div id="situations-ideales" className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4 text-xs sm:text-sm">
          <div className="p-4 rounded-2xl bg-emerald-50/50 border border-emerald-200">
            <h3 className="font-arabic-display font-bold text-emerald-900 mb-2 flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4" /> مثالي لـ:
            </h3>
            <ul className="space-y-1.5 text-emerald-900/90 list-disc pr-5">
              <li>منصات SaaS متعددة المستأجرين (B2B) بصلاحيات RBAC واشتراكات Stripe.</li>
              <li>المشاريع التي تتطلب التبديل السلس بين SQLite في التطوير وPostgreSQL في الإنتاج.</li>
              <li>الفرق التي تحتاج اختبارات وحدة فائقة السرعة ومستقرة في CI.</li>
            </ul>
          </div>
          <div className="p-4 rounded-2xl bg-amber-50/50 border border-amber-200">
            <h3 className="font-arabic-display font-bold text-amber-900 mb-2 flex items-center gap-1.5">
              <AlertTriangle className="w-4 h-4" /> قد يكون زائداً عن الحاجة لـ:
            </h3>
            <ul className="space-y-1.5 text-amber-900/90 list-disc pr-5">
              <li>صفحات هبوط تسويقية ثابتة أو نماذج أولية ليوم واحد.</li>
              <li>سكربتات CRUD بسيطة بلا قواعد عمل أو عزل مستأجرين.</li>
            </ul>
          </div>
        </div>
      </section>

      {/* ==================================================================== */}
      {/* SECTION 5 */}
      {/* ==================================================================== */}
      <section id="ajouter-fonctionnalite" className="scroll-mt-24 liquid-glass-panel rounded-3xl p-6 sm:p-8">
        <div className="flex items-center gap-3 mb-4">
          <div className="w-9 h-9 rounded-xl bg-slate-950 text-white dark:bg-white dark:text-slate-950 flex items-center justify-center font-bold text-sm shrink-0">
            5
          </div>
          <div>
            <h2 className="font-arabic-display text-xl sm:text-2xl font-black text-slate-950 dark:text-white">
              إضافة ميزة جديدة خطوة بخطوة
            </h2>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300">
              يمكنك توليد كامل الشريحة العمودية بأمر واحد أو بناؤها يدوياً من الداخل للخارج
            </p>
          </div>
        </div>

        <div id="etapes-backend" className="space-y-4 text-sm text-slate-700 dark:text-slate-200">
          <CodeBlock
            language="bash"
            filename="توليد وحدة Clean Architecture كاملة بأمر واحد"
            code={`npm run gen:feature Product
# ينشئ تلقائياً:
# - server/infrastructure/db/migrations/015_products.sql (بعمود org_id)
# - server/domain/entities/Product.ts + interfaces/IProductRepository.ts
# - server/domain/services/ProductService.ts
# - server/infrastructure/repositories/SqliteProductRepository.ts + PgProductRepository.ts
# - server/api/dtos/ + controllers/ + routes/ + src/features/products/`}
          />
          <ol className="list-decimal pr-5 space-y-1.5 text-xs sm:text-sm">
            <li><strong>الهجرة (Migration):</strong> أضف دائماً عمود <code>org_id</code> (يتحقق منه اختبار <code>tenancy-guard.test.ts</code> تلقائياً).</li>
            <li><strong>النطاق والمنافذ:</strong> عرّف الـ Entity والـ Repository Port بحيث تستقبل كل دالة <code>orgId</code>.</li>
            <li><strong>المحولات والـ API:</strong> اربط المسارات بـ <code>authenticate → requireActiveUser → resolveTenant → authorizeAdmin</code>.</li>
            <li><strong>الواجهة الأمامية:</strong> استخدم <code>&lt;LiquidGlass&gt;</code> وTanStack Query لانسجام فوري مع التصميم.</li>
          </ol>
        </div>
      </section>

      {/* ==================================================================== */}
      {/* SECTION 6 */}
      {/* ==================================================================== */}
      <section id="passer-en-production" className="scroll-mt-24 liquid-glass-panel rounded-3xl p-6 sm:p-8">
        <div className="flex items-center gap-3 mb-4">
          <div className="w-9 h-9 rounded-xl bg-slate-950 text-white dark:bg-white dark:text-slate-950 flex items-center justify-center font-bold text-sm shrink-0">
            6
          </div>
          <div>
            <h2 className="font-arabic-display text-xl sm:text-2xl font-black text-slate-950 dark:text-white">
              الجاهزية للإنتاج وDocker وCI
            </h2>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300">
              التحقق قبل الإطلاق، حزم Docker متعددة المراحل، وإغلاق آمن للخادم
            </p>
          </div>
        </div>

        <div id="variables-env" className="space-y-4 text-sm text-slate-700 dark:text-slate-200">
          <p>
            جميع متغيرات البيئة تُقرأ حصرياً من <code>server/config/index.ts</code>. في الإنتاج يفشل الإقلاع تلقائياً (Fail-Closed) إذا كان <code>JWT_SECRET</code> أقصر من 32 محرفاً.
          </p>
          <CodeBlock
            language="env"
            filename="أهم متغيرات بيئة الإنتاج (.env)"
            code={`NODE_ENV=production
JWT_SECRET=<32+-char-cryptographic-random-secret>
APP_URL=https://app.yourdomain.com
CORS_ORIGIN=https://app.yourdomain.com
DATABASE_URL=postgres://user:pass@host:5432/dbname
REDIS_URL=redis://host:6379
STRIPE_SECRET_KEY=sk_live_...
STRIPE_WEBHOOK_SECRET=whsec_...
MAILER_DRIVER=resend
STORAGE_DRIVER=s3
SENTRY_DSN=https://...`}
          />
          <p className="text-xs text-slate-600 dark:text-slate-300">
            يفحص <code>Dockerfile</code> صحة الحاوية عبر <code>/api/v1/health/live</code> بمستخدم غير جذري (<code>USER node</code>)، ويشغل GitHub Actions CI أوامر <code>lint</code> و<code>test</code> و<code>build</code> في كل دفع.
          </p>
        </div>
      </section>

      {/* ==================================================================== */}
      {/* SECTION 7 */}
      {/* ==================================================================== */}
      <section id="ressources-liens" className="scroll-mt-24 liquid-glass-panel rounded-3xl p-6 sm:p-8">
        <div className="flex items-center gap-3 mb-4">
          <div className="w-9 h-9 rounded-xl bg-slate-950 text-white dark:bg-white dark:text-slate-950 flex items-center justify-center font-bold text-sm shrink-0">
            7
          </div>
          <div>
            <h2 className="font-arabic-display text-xl sm:text-2xl font-black text-slate-950 dark:text-white">
              المصادر والروابط المرجعية
            </h2>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300">
              المكدس التقني الرسمي والمراجع المعمارية المعتمدة
            </p>
          </div>
        </div>
        <div id="stack-officielle" className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs sm:text-sm text-slate-700 dark:text-slate-200">
          <div className="liquid-glass-card rounded-2xl p-4">
            <strong className="text-slate-950 dark:text-white block mb-1">الواجهة الأمامية والتصميم</strong>
            React 19 · Vite · React Router 7 · Tailwind CSS v4 · TanStack Query · Vaso Liquid Glass · 29LT Azahar Display
          </div>
          <div className="liquid-glass-card rounded-2xl p-4">
            <strong className="text-slate-950 dark:text-white block mb-1">الخادم والاختبارات والمخططات</strong>
            Express 4 · Zod · better-sqlite3 · PostgreSQL (pg) · ioredis · Vitest · Archify 3.3 · OpenAPI Swagger
          </div>
        </div>
      </section>

      {/* ==================================================================== */}
      {/* SECTION 8 */}
      {/* ==================================================================== */}
      <section id="auth-avancee" className="scroll-mt-24 liquid-glass-panel rounded-3xl p-6 sm:p-8">
        <div className="flex items-center gap-3 mb-4">
          <div className="w-9 h-9 rounded-xl bg-slate-950 text-white dark:bg-white dark:text-slate-950 flex items-center justify-center font-bold text-sm shrink-0">
            8
          </div>
          <div>
            <h2 className="font-arabic-display text-xl sm:text-2xl font-black text-slate-950 dark:text-white">
              المصادقة المتقدمة: 2FA وOAuth وPasskeys
            </h2>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300">
              جلسات <code>httpOnly</code> ثنائية الرموز، التحقق الثنائي TOTP، Google/GitHub SSO، ومفاتيح FIDO2
            </p>
          </div>
        </div>

        <div id="auth-diagramme" className="mt-4">
          <ArchifyDiagram
            name="auth-session-flows"
            title="مخطط تسلسل المصادقة والجلسات والتحقق الثنائي وOAuth وPasskeys"
            caption="تسلسل الدخول وتحدي 2FA وOAuth المحمي بـ timingSafeEqual ومخزن Passkey أحادي الاستخدام وتدوير Refresh Token."
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-5 text-xs sm:text-sm">
          <div className="liquid-glass-card rounded-2xl p-4">
            <h3 className="font-arabic-display font-bold text-slate-950 dark:text-white mb-1.5 flex items-center gap-2">
              <Lock className="w-4 h-4 text-indigo-600" /> التحقق الثنائي 2FA وأكواد 80-bit
            </h3>
            <p className="text-slate-700 dark:text-slate-200 leading-relaxed">
              تحقق صارم بـ 6 أرقام ASCII (<code>/^\d&#123;6&#125;$/</code>)، أكواد استرداد بعشوائية 80-bit، تتبع <code>mfaToken</code> أحادي الاستخدام، وقفل المحاولات الفاشلة مع واجهة إعداد كاملة في صفحة الإعدادات.
            </p>
          </div>
          <div className="liquid-glass-card rounded-2xl p-4">
            <h3 className="font-arabic-display font-bold text-slate-950 dark:text-white mb-1.5 flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-emerald-600" /> OAuth 2.0 ومفاتيح Passkeys
            </h3>
            <p className="text-slate-700 dark:text-slate-200 leading-relaxed">
              فحص Fail-Closed لـ <code>oauth_state</code>، تحقق إلزامي من بريد GitHub الموثّق عبر <code>/user/emails</code>، وتخزين خادمي أحادي الاستخدام لتحديات WebAuthn لمنع إعادة تشغيل المفاتيح المتزامنة.
            </p>
          </div>
        </div>
      </section>

      {/* ==================================================================== */}
      {/* SECTION 9 */}
      {/* ==================================================================== */}
      <section id="modele-donnees-workspaces" className="scroll-mt-24 liquid-glass-panel rounded-3xl p-6 sm:p-8">
        <div className="flex items-center gap-3 mb-4">
          <div className="w-9 h-9 rounded-xl bg-slate-950 text-white dark:bg-white dark:text-slate-950 flex items-center justify-center font-bold text-sm shrink-0">
            9
          </div>
          <div>
            <h2 className="font-arabic-display text-xl sm:text-2xl font-black text-slate-950 dark:text-white">
              نموذج البيانات ومساحات العمل ومفاتيح API وGDPR
            </h2>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300">
              14 هجرة SQL متوافقة مع SQLite (WAL) وPostgreSQL (<code>pg_advisory_lock</code>)
            </p>
          </div>
        </div>

        <div id="erd-diagramme" className="mt-4">
          <ArchifyDiagram
            name="multi-tenant-data-model"
            title="مخطط نموذج البيانات متعدد المستأجرين"
            caption="العلاقات المعزولة بـ org_id عبر المؤسسات والعضويات والمصادقة والفوترة ومفاتيح API والـ Webhooks وسجلات التدقيق."
          />
        </div>

        <p className="mt-4 text-sm text-slate-700 dark:text-slate-200 leading-relaxed">
          يدعم النظام تعدد مساحات العمل عبر جدول <code>memberships(user_id, org_id, role)</code>، ويمنع أي مدير في مساحة واحدة من تعطيل حساب مستخدم عالمياً إذا كان عضواً في مساحات أخرى (<code>C1</code>). كما يدعم تصدير وحذف بيانات GDPR (<code>/api/v1/me/export</code> و<code>/purge</code>) على كل من SQLite وPostgreSQL.
        </p>
      </section>

      {/* ==================================================================== */}
      {/* SECTION 10 */}
      {/* ==================================================================== */}
      <section id="outbox-webhooks-queue" className="scroll-mt-24 liquid-glass-panel rounded-3xl p-6 sm:p-8">
        <div className="flex items-center gap-3 mb-4">
          <div className="w-9 h-9 rounded-xl bg-slate-950 text-white dark:bg-white dark:text-slate-950 flex items-center justify-center font-bold text-sm shrink-0">
            10
          </div>
          <div>
            <h2 className="font-arabic-display text-xl sm:text-2xl font-black text-slate-950 dark:text-white">
              Transactional Outbox وطابور المهام والـ Webhooks المحمية من SSRF
            </h2>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300">
              تسليم موثوق للأحداث بتوقيع HMAC-SHA256 وحارس DNS/IP مضاد لـ SSRF
            </p>
          </div>
        </div>

        <div id="async-diagramme" className="mt-4">
          <ArchifyDiagram
            name="async-outbox-webhooks-queue"
            title="مخطط Outbox وطابور المهام والـ Webhooks المحمية من SSRF"
            caption="تدفق الأحداث غير المتزامن: OutboxRelay، طابور المهام بحجوزات ذرية واستعادة المهام المعلقة، وحارس ssrfGuard."
          />
        </div>

        <p className="mt-4 text-sm text-slate-700 dark:text-slate-200 leading-relaxed">
          يحظر <code>ssrfGuard.ts</code> الشبكات الداخلية (RFC1918) و<code>localhost</code> وعناوين السحابة (<code>169.254.169.254</code>) مع تعطيل إعادة التوجيه (<code>redirect: &apos;error&apos;</code>)، وتُخفى أسرار التوقيع بعد الإنشاء ولا تُخزن كنص صريح داخل جدول المهام.
        </p>
      </section>

      {/* ==================================================================== */}
      {/* SECTION 11 */}
      {/* ==================================================================== */}
      <section id="facturation-stripe" className="scroll-mt-24 liquid-glass-panel rounded-3xl p-6 sm:p-8">
        <div className="flex items-center gap-3 mb-4">
          <div className="w-9 h-9 rounded-xl bg-slate-950 text-white dark:bg-white dark:text-slate-950 flex items-center justify-center font-bold text-sm shrink-0">
            11
          </div>
          <div>
            <h2 className="font-arabic-display text-xl sm:text-2xl font-black text-slate-950 dark:text-white">
              فوترة Stripe والمقاعد وفترة السماح (Dunning 7 أيام)
            </h2>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300">
              تكامل REST مباشر مع Stripe بدون SDK، وتنبيهات تلقائية عند تعثر الدفع
            </p>
          </div>
        </div>

        <div id="billing-diagramme" className="mt-4">
          <ArchifyDiagram
            name="billing-dunning-lifecycle"
            title="مخطط دورة حياة فوترة Stripe والمقاعد وDunning"
            caption="جلسات الدفع الإدارية، التحقق الآمن من Webhook الخام، حدود المقاعد، وفترة السماح لـ 7 أيام."
          />
        </div>
      </section>

      {/* ==================================================================== */}
      {/* SECTION 12 */}
      {/* ==================================================================== */}
      <section id="audit-durcissement" className="scroll-mt-24 liquid-glass-panel rounded-3xl p-6 sm:p-8">
        <div className="flex items-center gap-3 mb-4">
          <div className="w-9 h-9 rounded-xl bg-slate-950 text-white dark:bg-white dark:text-slate-950 flex items-center justify-center font-bold text-sm shrink-0">
            12
          </div>
          <div>
            <h2 className="font-arabic-display text-xl sm:text-2xl font-black text-slate-950 dark:text-white">
              مصفوفة التدقيق الأمني والإصلاحات (C1–M6)
            </h2>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300">
              مغطاة بالكامل باختبارات التراجع الآلية (50 ملف اختبار · 310 اختبارات ناجحة)
            </p>
          </div>
        </div>

        <div id="audit-correctifs" className="mt-5 overflow-x-auto">
          <table className="w-full text-right text-xs sm:text-sm border-collapse">
            <thead>
              <tr className="border-b border-slate-200 bg-gray-50/70 text-slate-800">
                <th className="py-2.5 px-3 font-bold">الرمز</th>
                <th className="py-2.5 px-3 font-bold">المشكلة المعالجة</th>
                <th className="py-2.5 px-3 font-bold">الحماية المطبّقة</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200/60 text-slate-700 dark:text-slate-200">
              <tr><td className="py-2 px-3 font-mono font-bold text-slate-950 dark:text-white">C1</td><td className="py-2 px-3">تعطيل عالمي عابر للمستأجرين</td><td className="py-2 px-3">منع التعطيل العام لمستخدمي المساحات المتعددة في <code>UserService.toggleUserStatus</code>.</td></tr>
              <tr><td className="py-2 px-3 font-mono font-bold text-slate-950 dark:text-white">C2</td><td className="py-2 px-3">تسريب وتسميم <code>Idempotency-Key</code></td><td className="py-2 px-3">تقييد المفتاح بـ <code>(userId, orgId)</code> + قفل <code>409</code> للطلبات المتزامنة ومنع تخزين 401/403.</td></tr>
              <tr><td className="py-2 px-3 font-mono font-bold text-slate-950 dark:text-white">C3</td><td className="py-2 px-3">ثغرة SSRF وتسريب أسرار Webhooks</td><td className="py-2 px-3">حارس <code>ssrfGuard.ts</code> (IP/DNS/redirect:error) وإخفاء الأسرار وحذفها من <code>jobs</code>.</td></tr>
              <tr><td className="py-2 px-3 font-mono font-bold text-slate-950 dark:text-white">C4</td><td className="py-2 px-3">تجاوز OAuth State CSRF</td><td className="py-2 px-3">تحقق <code>timingSafeEqual</code> مغلق الفشل + كوكي <code>httpOnly</code> لـ <code>mfa_token</code>.</td></tr>
              <tr><td className="py-2 px-3 font-mono font-bold text-slate-950 dark:text-white">C5</td><td className="py-2 px-3">زيادة المقاعد مجاناً وغياب RBAC</td><td className="py-2 px-3">فرض <code>authorizeAdmin</code> على الفوترة والـ Webhooks ومفاتيح API + حظر زيادة مقاعد المجاني.</td></tr>
              <tr><td className="py-2 px-3 font-mono font-bold text-slate-950 dark:text-white">C6</td><td className="py-2 px-3">إعادة استخدام تحدي Passkey</td><td className="py-2 px-3">مخزن خادمي أحادي الاستخدام بمدة صلاحية 5 دقائق وفحص قفل الحساب.</td></tr>
              <tr><td className="py-2 px-3 font-mono font-bold text-slate-950 dark:text-white">H1–H8</td><td className="py-2 px-3">CSRF وPostgreSQL وESM و2FA UI</td><td className="py-2 px-3">مسار CSRF دقيق، دعم PG لـ GDPR/Audit، استيراد ESM لـ Redis، حماية <code>/uploads</code>، وواجهات 2FA الكاملة.</td></tr>
              <tr><td className="py-2 px-3 font-mono font-bold text-slate-950 dark:text-white">M1–M6</td><td className="py-2 px-3">توحيد <code>process.env</code>، TOTP، Redis وCI</td><td className="py-2 px-3">حصر <code>process.env</code> في <code>server/config</code>، أكواد 80-bit، <code>pg_advisory_lock</code>، وCI يبني الإنتاج.</td></tr>
            </tbody>
          </table>
        </div>
      </section>

      {/* ==================================================================== */}
      {/* SECTION 13 — NEW BOILERPLATE CLI & LIQUID GLASS */}
      {/* ==================================================================== */}
      <section id="boilerplate-cli" className="scroll-mt-24 liquid-glass-panel rounded-3xl p-6 sm:p-8">
        <div className="flex items-center gap-3 mb-4">
          <div className="w-9 h-9 rounded-xl bg-slate-950 text-white dark:bg-white dark:text-slate-950 flex items-center justify-center font-bold text-sm shrink-0">
            13
          </div>
          <div>
            <h2 className="font-arabic-display text-xl sm:text-2xl font-black text-slate-950 dark:text-white flex items-center gap-2">
              <Wrench className="w-5 h-5 text-sky-600 dark:text-sky-400" />
              أدوات القالب الجاهز (Boilerplate CLI) وحسابات التجربة
            </h2>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300">
              أدوات مطورين جاهزة للتشغيل الفوري، وفحص البيئة، وتوليد الميزات الجديدة
            </p>
          </div>
        </div>

        <div id="cli-scripts" className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-4 text-xs sm:text-sm">
          <div className="liquid-glass-card rounded-2xl p-4">
            <h3 className="font-arabic-display font-bold text-slate-950 dark:text-white mb-1">
              1. فاحص الجاهزية <code>npm run doctor</code>
            </h3>
            <p className="text-slate-700 dark:text-slate-200 leading-relaxed">
              يتحقق من إصدار Node.js، وجود <code>.env</code>، قوة <code>JWT_SECRET</code>، الهجرات الـ 15، Redis، Stripe، OAuth، Mailer، التخزين، ومخططات Archify الـ 6 بضغطة واحدة.
            </p>
          </div>
          <div className="liquid-glass-card rounded-2xl p-4">
            <h3 className="font-arabic-display font-bold text-slate-950 dark:text-white mb-1">
              2. البذر السريع <code>npm run seed</code>
            </h3>
            <p className="text-slate-700 dark:text-slate-200 leading-relaxed">
              ينشئ مساحة <code>Acme Demo Workspace</code> (خطة <code>pro</code> بـ 10 مقاعد) وحسابي <strong>Admin</strong> و<strong>Member</strong> موثّقين وجاهزين للدخول فوراً.
            </p>
          </div>
          <div className="liquid-glass-card rounded-2xl p-4">
            <h3 className="font-arabic-display font-bold text-slate-950 dark:text-white mb-1">
              3. إعادة التهيئة الآمنة <code>npm run db:reset</code>
            </h3>
            <p className="text-slate-700 dark:text-slate-200 leading-relaxed">
              يمسح قاعدة التطوير المحلية SQLite ويعيد تطبيق الهجرات والبذر تلقائياً — ويرفض العمل تماماً في وضع الإنتاج (<code>IS_PROD</code>).
            </p>
          </div>
          <div className="liquid-glass-card rounded-2xl p-4">
            <h3 className="font-arabic-display font-bold text-slate-950 dark:text-white mb-1">
              4. مولّد الميزات <code>npm run gen:feature</code>
            </h3>
            <p className="text-slate-700 dark:text-slate-200 leading-relaxed">
              يبني ميزة Clean Architecture كاملة من الصفر مع عزل <code>org_id</code> تلقائياً ومتوافقة مع اختبارات <code>tenancy-guard</code>.
            </p>
          </div>
          <div className="liquid-glass-card rounded-2xl p-4 sm:col-span-2">
            <h3 className="font-arabic-display font-bold text-slate-950 dark:text-white mb-1">
              5. المشاركة الفورية عبر نفق Cloudflare <code>npm run tunnel</code>
            </h3>
            <p className="text-slate-700 dark:text-slate-200 leading-relaxed">
              ينشئ رابط HTTPS عاماً فورياً عبر <code>cloudflared tunnel --url http://localhost:40001</code> لمشاركة التطبيق والتوثيق المباشر مع فريقك أو أصدقائك (مع السماح تلقائياً بنطاقات <code>.trycloudflare.com</code> في Vite).
            </p>
          </div>
          <div className="liquid-glass-card rounded-2xl p-4 sm:col-span-2">
            <h3 className="font-arabic-display font-bold text-slate-950 dark:text-white mb-1">
              6. النسخ الاحتياطي وتمرين الاستعادة <code>npm run db:backup</code> &amp; <code>npm run db:restore-drill</code>
            </h3>
            <p className="text-slate-700 dark:text-slate-200 leading-relaxed">
              ينشئ نسخة احتياطية حيّة مع بصمة <code>SHA-256</code>، ثم يختبر استعادتها في بيئة معزولة مع فحص سلامة البيانات وقياس زمن الاستعادة الفعلي (RTO) وفق دليل <code>DISASTER_RECOVERY.md</code>.
            </p>
          </div>
        </div>

        <div id="demo-accounts" className="mt-5 p-4 rounded-2xl bg-blue-50 border border-blue-200 text-blue-950 text-xs sm:text-sm">
          <div className="font-bold mb-1 flex items-center gap-2">
            <Terminal className="w-4 h-4 text-blue-600" /> بيانات الدخول التجريبية بعد تشغيل <code>npm run seed</code>
          </div>
          <div dir="ltr" className="font-mono text-xs mt-2 space-y-1">
            <div>Admin  : admin@demo.local  /  Admin1234!</div>
            <div>Member : member@demo.local /  Member1234!</div>
          </div>
        </div>
      </section>

      {/* ==================================================================== */}
      {/* SECTION 14 — SYSTEM DESIGN RESILIENCE & PRODUCTION RELIABILITY */}
      {/* ==================================================================== */}
      <section id="resilience-system-design" className="scroll-mt-24 liquid-glass-panel rounded-3xl p-6 sm:p-8">
        <div className="flex items-center gap-3 mb-4">
          <div className="w-9 h-9 rounded-xl bg-slate-950 text-white dark:bg-white dark:text-slate-950 flex items-center justify-center font-bold text-sm shrink-0">
            14
          </div>
          <div>
            <h2 className="font-arabic-display text-xl sm:text-2xl font-black text-slate-950 dark:text-white">
              صمود تصميم الأنظمة والاعتمادية الإنتاجية (35 مفهوماً)
            </h2>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300">
              معاملات ACID، طابور PostgreSQL SKIP LOCKED، قواطع الدوائر، الكاش Singleflight، تتبع W3C وPrometheus والتعافي من الكوارث
            </p>
          </div>
        </div>

        <div id="resilience-transactions-queue" className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-4 text-xs sm:text-sm">
          <div className="liquid-glass-card rounded-2xl p-4">
            <h3 className="font-arabic-display font-bold text-slate-950 dark:text-white mb-1">
              معاملات ACID (<code>IUnitOfWork</code>) وتشديد Pool
            </h3>
            <p className="text-slate-700 dark:text-slate-200 leading-relaxed">
              تنفيذ مزدوج عبر <code>SqliteUnitOfWork</code> (<code>BEGIN IMMEDIATE</code> + <code>SAVEPOINT</code>) و<code>PgUnitOfWork</code> (<code>AsyncLocalStorage&lt;PoolClient&gt;</code> + إعادة المحاولة مع Jitter لأخطاء التعارض <code>40P01</code>/<code>40001</code>) لضمان كتابة الجداول وإطلاق أحداث <code>outbox_events</code> ذرياً، مع ضبط حدود الاتصالات والمهل في <code>pg.Pool</code>.
            </p>
          </div>
          <div className="liquid-glass-card rounded-2xl p-4">
            <h3 className="font-arabic-display font-bold text-slate-950 dark:text-white mb-1">
              طابور <code>PgJobQueue</code> والضغط العكسي والـ DLQ
            </h3>
            <p className="text-slate-700 dark:text-slate-200 leading-relaxed">
              سحب المهام ذرياً على PostgreSQL بـ <code>FOR UPDATE SKIP LOCKED</code> وقفل الإكمال بـ <code>locked_by</code>، مع ضغط عكسي عام (<code>503</code>) ولكل مستأجر (<code>429</code>)، وتحديد التوازي بـ <code>Semaphore</code>، ومسارات إدارية معزولة لفحص وإعادة تشغيل المهام الميتة (<code>/api/v1/admin/jobs/dead</code> و<code>/:id/replay</code>).
            </p>
          </div>
        </div>

        <div id="resilience-breakers-cache" className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-4 text-xs sm:text-sm">
          <div className="liquid-glass-card rounded-2xl p-4">
            <h3 className="font-arabic-display font-bold text-slate-950 dark:text-white mb-1">
              قواطع الدوائر (<code>CircuitBreaker</code>) والتماثل الموزع
            </h3>
            <p className="text-slate-700 dark:text-slate-200 leading-relaxed">
              حماية جميع المكالمات الخارجية (Stripe مع <code>Idempotency-Key</code>، OAuth، البريد، والـ Webhooks بمنع التكرار) بقاطع دائرة ومهل <code>AbortSignal.timeout</code>، وحجز ذري موزع لمفاتيح <code>Idempotency-Key</code> عبر الخوادم (<code>tryReserve</code> / <code>409 Conflict</code>).
            </p>
          </div>
          <div className="liquid-glass-card rounded-2xl p-4">
            <h3 className="font-arabic-display font-bold text-slate-950 dark:text-white mb-1">
              كاش معزول بالمستأجر (<code>ICache</code>) + Singleflight
            </h3>
            <p className="text-slate-700 dark:text-slate-200 leading-relaxed">
              طبقة <code>InMemoryCache</code> (LRU) و<code>RedisCache</code> (إبطال بالبادئة عبر <code>SCAN</code>) مع دمج الطلبات المتزامنة (Singleflight) لمنع تدافع الكاش وعزل مفاتيح كل منظمة عبر <code>tenantCacheKey</code>.
            </p>
          </div>
        </div>

        <div id="resilience-observability-dr" className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-4 text-xs sm:text-sm">
          <div className="liquid-glass-card rounded-2xl p-4">
            <h3 className="font-arabic-display font-bold text-slate-950 dark:text-white mb-1">
              تتبع W3C <code>traceparent</code> وPrometheus والإغلاق اللطيف
            </h3>
            <p className="text-slate-700 dark:text-slate-200 leading-relaxed">
              معرفات تتبع قياسية (32-hex <code>traceId</code> و16-hex <code>spanId</code>)، وحساب نسب زمن الاستجابة <code>p50/p95/p99</code> وتصدير Prometheus على <code>/api/v1/metrics?format=prometheus</code>، وإرجاع <code>503 draining</code> على <code>/health/ready</code> أثناء إيقاف الخادم.
            </p>
          </div>
          <div className="liquid-glass-card rounded-2xl p-4">
            <h3 className="font-arabic-display font-bold text-slate-950 dark:text-white mb-1">
              التعافي من الكوارث (RPO/RTO) واختبار Postgres/Redis في CI
            </h3>
            <p className="text-slate-700 dark:text-slate-200 leading-relaxed">
              أتمتة النسخ والاستعادة مع تحقق <code>SHA-256</code> في <code>DISASTER_RECOVERY.md</code>، وبوابة CI مخصصة (<code>postgres-redis-parity</code>) تختبر التطبيق ضد حاويات <code>postgres:16-alpine</code> و<code>redis:7-alpine</code> الحقيقية، مع حزمة <code>system-design-resilience.test.ts</code>.
            </p>
          </div>
        </div>

        <div className="mt-8 pt-5 border-t border-slate-900/10 dark:border-white/15 text-center text-xs text-slate-600 dark:text-slate-300">
          — البنية النظيفة (Clean Architecture) · توثيق ثنائي اللغة (14 قسماً · 6 مخططات Archify 3.3 · 50 ملف اختبار / 310 اختبارات) — إعداد يحيى نعيم
        </div>
      </section>
    </div>
  );
}
