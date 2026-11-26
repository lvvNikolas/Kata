// ============================================================
// faqs.js — вопросы и ответы
// ============================================================
// Вынесено из компонента FAQ.js, потому что те же данные нужны:
//   - components/FAQ.js — аккордеон на главной
//   - layout / page   — разметка FAQPage (JSON-LD) для Google.
//     Она даёт «расширенный сниппет»: вопросы раскрываются
//     прямо в поисковой выдаче.
//   - CommandPalette  — поиск по содержимому сайта через ⌘K
// ============================================================

export type Faq = {
  /** Стабильный идентификатор: используется как ключ React и в ⌘K. */
  id: string;
  /** Вопрос. Короткое имя, потому что повторяется в разметке часто. */
  q: string;
  /** Ответ. Только текст: он же уходит в JSON-LD, где разметка запрещена. */
  a: string;
};

export const faqs: Faq[] = [
  {
    id: 'timeline',
    q: 'How long does it take to build a mobile app?',
    a: 'Timeline depends on scope and complexity. A straightforward MVP typically takes 2–4 months, while a full-featured product with custom backend can run 4–8 months. After our discovery session we provide a detailed project roadmap with realistic milestones.',
  },
  {
    id: 'process',
    q: 'What is your development process?',
    a: 'We follow an agile, sprint-based workflow: Discovery → Design → Development → QA → Launch. Each sprint is 2 weeks with demos and feedback cycles so you stay in the loop at every stage. No surprises.',
  },
  {
    id: 'platforms',
    q: 'Do you build for iOS, Android, or both?',
    a: 'Both. We specialize in cross-platform development with Flutter and React Native so you get a single codebase that feels truly native on each platform — without paying twice to build separate apps.',
  },
  {
    id: 'support',
    q: 'Do you offer post-launch support?',
    a: 'Yes. We offer flexible support and maintenance packages that include OS updates, security patches, performance monitoring, and feature iterations. Think of us as your long-term engineering partner, not a one-time vendor.',
  },
  {
    id: 'pricing',
    q: 'What is your pricing model?',
    a: 'We work on a fixed-price model for well-defined scopes, and time-and-materials for larger or evolving projects. Every engagement starts with a free discovery consultation so we can scope accurately before any commitment.',
  },
  {
    id: 'existing-code',
    q: 'Can you work with our existing codebase?',
    a: 'Absolutely. We frequently take on legacy app audits, partial rewrites, and feature additions on top of existing code. We start with a technical audit to understand the architecture before recommending the best path forward.',
  },
];
