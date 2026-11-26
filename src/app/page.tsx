import Header from './components/Header';
import About from './components/About';
import Services from './components/Services';
import Process from './components/Process';
import Portfolio from './components/Portfolio';
import TrackRecord from './components/TrackRecord';
import TechnologyStack from './components/TechnologyStack';
import FAQ from './components/FAQ';
import Contact from './components/Contact';
import { faqs } from './data/faqs';

// ============================================================
// Главная страница
// ============================================================
// Секции «Команда» здесь намеренно нет. Компонент OurTeam лежал
// в проекте, но никогда не подключался, а его данные состояли
// почти целиком из заглушек (стоковые фото, вымышленные имена).
// Публиковать несуществующих сотрудников для сервисной компании —
// репутационный и юридический риск, поэтому секция удалена
// целиком. Вернуть её можно из истории git, когда появятся
// реальные люди: git log -- src/app/components/OurTeam.js
//
// По той же причине убрана секция Testimonials с восемью
// выдуманными отзывами. На её месте — TrackRecord: цифры,
// выведенные из data/projects.ts, то есть из тех же кейсов,
// которые посетитель видит выше. Подробнее — в комментарии
// к components/TrackRecord.tsx.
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
      <TrackRecord />
      <TechnologyStack />
      <FAQ />
      <Contact />
    </div>
  );
}
