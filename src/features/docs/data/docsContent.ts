export interface DocSubSection {
  id: string;
  title: string;
}

export interface DocSection {
  id: string;
  number: number;
  title: string;
  summary: string;
  subsections: DocSubSection[];
}

export const DOC_SECTIONS: DocSection[] = [
  {
    id: 'idee-fondamentale',
    number: 1,
    title: "1. L'idée fondamentale",
    summary: 'Le principe coeur de la Clean Architecture : découpler la logique métier de la technologie (avec diagramme Archify).',
    subsections: [
      { id: 'principe-central', title: 'Le principe central' },
      { id: 'regle-dependances', title: 'La règle des dépendances & Diagramme' },
      { id: 'quatre-couches', title: 'Les quatre couches' },
      { id: 'pourquoi-ca-change-tout', title: 'Pourquoi ça change tout ?' },
    ],
  },
  {
    id: 'demarrage-rapide',
    number: 2,
    title: '2. Démarrage rapide',
    summary: 'Installez, configurez et lancez le starter sur le port 40001 en moins de 5 minutes.',
    subsections: [
      { id: 'prerequis', title: 'Prérequis' },
      { id: 'installation', title: 'Installation & Lancement' },
      { id: 'commandes', title: 'Commandes disponibles' },
      { id: 'exploration', title: "Explorer l'application" },
    ],
  },
  {
    id: 'comment-ca-fonctionne',
    number: 3,
    title: '3. Comment ça fonctionne ?',
    summary: 'Parcours complet du cycle de vie des requêtes, des middlewares de sécurité et de chaque couche du code.',
    subsections: [
      { id: 'cycle-requete', title: "Le cycle de vie & Pipeline Sécurité" },
      { id: 'couche-domain', title: 'Couche Domain (Le Cerveau métier)' },
      { id: 'couche-infrastructure', title: 'Couche Infrastructure (La Plomberie)' },
      { id: 'couche-api', title: "Couche API (La Porte d'entrée)" },
      { id: 'architecture-frontend', title: 'Architecture Frontend (Liquid Glass)' },
    ],
  },
  {
    id: 'cas-utilisation',
    number: 4,
    title: "4. Cas d'utilisation",
    summary: 'Quand adopter la Clean Architecture et quand privilégier une approche plus directe.',
    subsections: [
      { id: 'situations-ideales', title: 'Situations idéales' },
      { id: 'situations-moins-adaptees', title: 'Situations moins adaptées' },
      { id: 'regle-decision', title: 'Règle de décision' },
    ],
  },
  {
    id: 'ajouter-fonctionnalite',
    number: 5,
    title: '5. Ajouter une nouvelle fonctionnalité',
    summary: "Guide pas à pas avec l'exemple concret d'un module Products de bout en bout.",
    subsections: [
      { id: 'etapes-backend', title: 'Étapes Backend (Domain → Ports → Adapters → API)' },
      { id: 'etapes-frontend', title: 'Étapes Frontend (Types → API Client → UI)' },
      { id: 'recap-pattern', title: 'Le pattern systématique' },
    ],
  },
  {
    id: 'passer-en-production',
    number: 6,
    title: '6. Passer en production',
    summary: "Checklist de durcissement : authentification, sécurité, multi-tenancy, Sentry et Docker.",
    subsections: [
      { id: 'auth-sessions', title: 'Authentification & Sessions' },
      { id: 'multi-tenancy', title: 'Multi-Tenancy & Isolation' },
      { id: 'base-donnees', title: 'Base de données & Migrations' },
      { id: 'variables-env', title: "Variables d'environnement" },
      { id: 'securite-conformite', title: 'Sécurité, CSRF & RGPD' },
      { id: 'observabilite', title: 'Observabilité (Sentry & OpenTelemetry)' },
      { id: 'deploiement-docker', title: 'Graceful Shutdown & Docker' },
    ],
  },
  {
    id: 'ressources-liens',
    number: 7,
    title: '7. Ressources & Liens utiles',
    summary: 'Documentation officielle, outils recommandés, livres de référence et crédits du template.',
    subsections: [
      { id: 'auteur-template', title: 'Le Template & Auteur' },
      { id: 'stack-officielle', title: 'Documentation officielle de la stack' },
      { id: 'services-cloud', title: 'Bases de données & Observabilité' },
      { id: 'lectures-recommandees', title: 'Lectures recommandées' },
    ],
  },
  {
    id: 'auth-avancee',
    number: 8,
    title: '8. Auth Avancée : 2FA, OAuth & Passkeys',
    summary: 'Diagramme de séquence complet : double jeton JWT/Refresh, 2FA TOTP, OAuth 2.0 Google/GitHub et Passkeys FIDO2.',
    subsections: [
      { id: 'auth-diagramme', title: 'Diagramme de séquence Auth & Sessions' },
      { id: 'auth-2fa-totp', title: '2FA TOTP & Codes de secours 80-bit' },
      { id: 'auth-oauth-passkeys', title: 'OAuth 2.0 (CSRF State) & Passkeys (Single-Use)' },
    ],
  },
  {
    id: 'modele-donnees-workspaces',
    number: 9,
    title: '9. Modèle de Données, Workspaces & Clés API',
    summary: 'Architecture des 15 migrations SQLite/PostgreSQL, adhésions multi-workspaces, clés API scopées et RGPD.',
    subsections: [
      { id: 'erd-diagramme', title: 'Diagramme Multi-Tenant & 15 Migrations' },
      { id: 'workspaces-api-keys', title: 'Multi-Workspaces, Clés API & Conformité RGPD' },
    ],
  },
  {
    id: 'outbox-webhooks-queue',
    number: 10,
    title: '10. Outbox, Job Queue & Webhooks SSRF-Safe',
    summary: 'Relais Outbox transactionnel, file durable avec baux atomiques, webhooks HMAC-SHA256 et protection SSRF.',
    subsections: [
      { id: 'async-diagramme', title: 'Diagramme Outbox, Queue & Webhooks' },
      { id: 'webhooks-ssrf', title: 'Protection SSRF, Secrets masqués & Replay' },
    ],
  },
  {
    id: 'facturation-stripe',
    number: 11,
    title: '11. Facturation Stripe, Sièges & Dunning',
    summary: 'Intégration Stripe sans SDK, contrôle des sièges par plan et grâce de paiement 7 jours avec relances automatiques.',
    subsections: [
      { id: 'billing-diagramme', title: 'Diagramme Stripe & Dunning 7 jours' },
      { id: 'billing-guards', title: 'RBAC Admin, Sièges & Idempotence Webhook' },
    ],
  },
  {
    id: 'audit-durcissement',
    number: 12,
    title: '12. Audit Sécurité & Matrice de Durcissement',
    summary: 'Récapitulatif des correctifs d’audit (C1–C6, H1–H8, M1–M6) et tests de non-régression automatisés.',
    subsections: [
      { id: 'audit-correctifs', title: 'Correctifs critiques, élevés & moyens' },
      { id: 'audit-verification', title: 'Tests, Docker & CI vérifiés' },
    ],
  },
  {
    id: 'boilerplate-cli',
    number: 13,
    title: '13. Outils Boilerplate CLI & Liquid Glass',
    summary: 'Scripts prêts à l’emploi (seed, doctor, db:reset, gen:feature, db:backup, db:restore-drill), comptes démo et architecture Vaso Liquid Glass.',
    subsections: [
      { id: 'cli-scripts', title: 'Commandes seed, doctor, db:reset, gen:feature & backup' },
      { id: 'demo-accounts', title: 'Comptes démo & Architecture Liquid Glass' },
    ],
  },
  {
    id: 'resilience-system-design',
    number: 14,
    title: '14. Résilience System Design (35 Concepts)',
    summary: 'ACID UnitOfWork, PgJobQueue SKIP LOCKED, Backpressure & DLQ, Circuit Breakers, Cache Singleflight, W3C Tracing, Prometheus & Disaster Recovery.',
    subsections: [
      { id: 'resilience-transactions-queue', title: 'UnitOfWork ACID, PgJobQueue & Backpressure/DLQ' },
      { id: 'resilience-breakers-cache', title: 'Circuit Breakers, Cache Singleflight & Idempotence distribuée' },
      { id: 'resilience-observability-dr', title: 'W3C Traceparent, Prometheus, Draining & Disaster Recovery' },
    ],
  },
];

export const DOC_SECTIONS_AR: DocSection[] = [
  {
    id: 'idee-fondamentale',
    number: 1,
    title: '1. الفكرة الأساسية والطبقات الأربع',
    summary: 'المبدأ الجوهري للبنية النظيفة: فصل منطق الأعمال تماماً عن التفاصيل التقنية مع مخطط Archify التفاعلي.',
    subsections: [
      { id: 'principe-central', title: 'المبدأ الجوهري' },
      { id: 'regle-dependances', title: 'قاعدة الاعتماديات والمخطط' },
      { id: 'quatre-couches', title: 'الطبقات الأربع' },
    ],
  },
  {
    id: 'demarrage-rapide',
    number: 2,
    title: '2. التشغيل السريع والأوامر',
    summary: 'تثبيت وتشغيل القالب وبذر البيانات وفحص الجاهزية في أقل من 5 دقائق على المنفذ 40001.',
    subsections: [
      { id: 'installation', title: 'التثبيت والتشغيل' },
      { id: 'commandes', title: 'أوامر NPM الأساسية' },
    ],
  },
  {
    id: 'comment-ca-fonctionne',
    number: 3,
    title: '3. كيف يعمل النظام وخط الأمان؟',
    summary: 'مسار الطلب عبر Express ووسائط الأمان والـ Domain والـ Infrastructure وواجهة Liquid Glass.',
    subsections: [
      { id: 'cycle-requete', title: 'مخطط خط أنابيب الأمان للطلبات' },
      { id: 'architecture-frontend', title: 'معمارية الواجهة (Vaso Liquid Glass)' },
    ],
  },
  {
    id: 'cas-utilisation',
    number: 4,
    title: '4. حالات الاستخدام المثالية',
    summary: 'متى تعتمد البنية النظيفة ومتى تفضل حلاً أبسط لمشروعك.',
    subsections: [
      { id: 'situations-ideales', title: 'الحالات المثالية' },
    ],
  },
  {
    id: 'ajouter-fonctionnalite',
    number: 5,
    title: '5. إضافة ميزة جديدة خطوة بخطوة',
    summary: 'النمط المنهجي من الداخل إلى الخارج (Domain ← Ports ← Adapters ← API ← UI) أو عبر gen:feature.',
    subsections: [
      { id: 'etapes-backend', title: 'خطوات الواجهة الخلفية والأمامية' },
    ],
  },
  {
    id: 'passer-en-production',
    number: 6,
    title: '6. الجاهزية للإنتاج وDocker وCI',
    summary: 'قائمة فحص الإنتاج: متغيرات البيئة، PostgreSQL، Redis، Sentry، وDocker Multi-Stage.',
    subsections: [
      { id: 'variables-env', title: 'متغيرات البيئة والنشر' },
    ],
  },
  {
    id: 'ressources-liens',
    number: 7,
    title: '7. المصادر والروابط المرجعية',
    summary: 'توثيق المكدس التقني الرسمي والمراجع المعمارية للمشروع.',
    subsections: [
      { id: 'stack-officielle', title: 'المكدس التقني والمصادر' },
    ],
  },
  {
    id: 'auth-avancee',
    number: 8,
    title: '8. المصادقة المتقدمة: 2FA وOAuth وPasskeys',
    summary: 'مخطط تسلسل كامل للجلسات ثنائية الرموز، التحقق الثنائي TOTP، Google/GitHub OAuth ومفاتيح FIDO2.',
    subsections: [
      { id: 'auth-diagramme', title: 'مخطط تسلسل المصادقة والجلسات' },
    ],
  },
  {
    id: 'modele-donnees-workspaces',
    number: 9,
    title: '9. نموذج البيانات ومساحات العمل وGDPR',
    summary: '14 هجرة SQL محمولة (SQLite/PostgreSQL)، تعدد مساحات العمل، مفاتيح API وامتثال GDPR.',
    subsections: [
      { id: 'erd-diagramme', title: 'مخطط قاعدة البيانات متعددة المستأجرين' },
    ],
  },
  {
    id: 'outbox-webhooks-queue',
    number: 10,
    title: '10. Outbox وطابور المهام وWebhooks الآمنة',
    summary: 'نمط Transactional Outbox، طابور المهام المتين، توقيع HMAC-SHA256 وحارس SSRF.',
    subsections: [
      { id: 'async-diagramme', title: 'مخطط المهام غير المتزامنة والـ Webhooks' },
    ],
  },
  {
    id: 'facturation-stripe',
    number: 11,
    title: '11. فوترة Stripe والمقاعد وفترة السماح',
    summary: 'تكامل Stripe المباشر بدون SDK، ضبط المقاعد حسب الخطة، وفترة سماح Dunning لـ 7 أيام.',
    subsections: [
      { id: 'billing-diagramme', title: 'مخطط دورة حياة الفوترة وStripe' },
    ],
  },
  {
    id: 'audit-durcissement',
    number: 12,
    title: '12. مصفوفة التدقيق الأمني (C1–M6)',
    summary: 'جميع الإصلاحات الأمنية الـ 20 المختبرة آلياً بـ 50 ملف اختبار و310 اختبارات ناجحة.',
    subsections: [
      { id: 'audit-correctifs', title: 'مصفوفة الإصلاحات الكاملة' },
    ],
  },
  {
    id: 'boilerplate-cli',
    number: 13,
    title: '13. أدوات القالب الجاهز (Boilerplate CLI)',
    summary: 'أوامر seed وdoctor وdb:reset وgen:feature وdb:backup وdb:restore-drill وحسابات التجربة وتصميم Liquid Glass.',
    subsections: [
      { id: 'cli-scripts', title: 'أوامر المطورين الجاهزة' },
      { id: 'demo-accounts', title: 'حسابات التجربة ونظام الزجاج السائل' },
    ],
  },
  {
    id: 'resilience-system-design',
    number: 14,
    title: '14. صمود تصميم الأنظمة (35 مفهوماً إنتاجياً)',
    summary: 'معاملات ACID UnitOfWork، طابور PostgreSQL SKIP LOCKED، الضغط العكسي والـ DLQ، قواطع الدوائر، الكاش Singleflight، تتبع W3C وPrometheus والتعافي من الكوارث.',
    subsections: [
      { id: 'resilience-transactions-queue', title: 'معاملات ACID وطابور PostgreSQL والـ DLQ' },
      { id: 'resilience-breakers-cache', title: 'قواطع الدوائر والكاش المعزول والتماثل الموزع' },
      { id: 'resilience-observability-dr', title: 'تتبع W3C وPrometheus والإغلاق اللطيف والنسخ الاحتياطي' },
    ],
  },
];
