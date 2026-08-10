import Header from './components/Header';
import About from './components/About';
import Services from './components/Services';
import Process from './components/Process';
import Portfolio from './components/Portfolio';
import OurTeam from './components/OurTeam';
import Testimonials from './components/Testimonials';
import TechnologyStack from './components/TechnologyStack';
import FAQ from './components/FAQ';
import Contact from './components/Contact';
import { faqs } from './data/faqs';

// ============================================================
// Главная страница
// ============================================================
// OurTeam раньше существовал как файл, но нигде не подключался —
// 85 строк компонента и 200 строк CSS просто не попадали на сайт,
// а пункт «Team» отсутствовал в навигации. Теперь секция на месте.
// ============================================================

// ------------------------------------------------------------
// JSON-LD: разметка FAQPage
// ------------------------------------------------------------
// Позволяет Google показать вопросы прямо в выдаче (rich snippet),
// раскрывающимися аккордеонами под ссылкой на сайт. Данные берём
// из того же массива, что и видимый блок FAQ, — расхождения
// между разметкой и содержимым страницы Google считает нарушением.
// ------------------------------------------------------------
const faqJsonLd = {
  '@context': 'https://schema.org',
  '@type': 'FAQPage',
  mainEntity: faqs.map((faq) => ({
    '@type': 'Question',
    name: faq.q,
    acceptedAnswer: {
      '@type': 'Answer',
      text: faq.a,
    },
  })),
};

export default function HomePage() {
  return (
    <div>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }}
      />
      <Header />
      <About />
      <Services />
      <Process />
      <Portfolio />
      <OurTeam />
      <Testimonials />
      <TechnologyStack />
      <FAQ />
      <Contact />
    </div>
  );
}
