// ============================================================
// team.js — состав команды
// ============================================================
// ⚠️ ТРЕБУЕТ ВНИМАНИЯ ПЕРЕД ПУБЛИКАЦИЕЙ
// ------------------------------------------------------------
// Раньше компонент OurTeam существовал в проекте, но нигде не
// подключался — секция просто не попадала на сайт. Теперь она
// выведена на главной, и вместе с ней стали публичными данные
// ниже. А в них видны следы заглушек: «Bob Smith»,
// «Charlie Brown» (персонаж комикса Peanuts), фотографии
// face1…face8 из стоков.
//
// Публиковать выдуманных сотрудников — не то же самое, что
// выдуманный текст: клиент, который наймёт студию, увидев
// команду из девяти человек, вправе рассчитывать, что она есть.
//
// Поэтому у каждой записи есть поле `verified`:
//   true  — реальный человек, показываем;
//   false — заглушка, на сайт не выводится.
//
// Замени заглушки настоящими людьми и переключи флаг — или
// оставь как есть, и секция честно покажет только тех, кто есть.
// ============================================================

export const teamMembers = [
  {
    name: 'Nikolas Orlovsky',
    role: 'CEO & Founder',
    img: '/images/Nikolas.PNG',
    ceo: true,
    linkedin: 'https://linkedin.com/in/nikolasorlovsky',
    verified: true,
  },
  {
    name: 'Bob Smith',
    role: 'Product Manager',
    img: '/images/face1.jpg',
    linkedin: '',
    verified: false,
  },
  {
    name: 'Charlie Brown',
    role: 'Team Lead',
    img: '/images/face2.jpg',
    linkedin: '',
    verified: false,
  },
  {
    name: 'Diana Lee',
    role: 'UI/UX Designer',
    img: '/images/face3.jpg',
    linkedin: '',
    verified: false,
  },
  {
    name: 'Aarav Sharma',
    role: 'QA Engineer',
    img: '/images/face4.jpg',
    linkedin: '',
    verified: false,
  },
  {
    name: 'Vihaan Patel',
    role: 'Front-End Engineer',
    img: '/images/face5.jpg',
    linkedin: '',
    verified: false,
  },
  {
    name: 'Xavier Thompson',
    role: 'Front-End Engineer',
    img: '/images/face6.jpg',
    linkedin: '',
    verified: false,
  },
  {
    name: 'Michael Zhang',
    role: 'Back-End Engineer',
    img: '/images/face7.jpg',
    linkedin: '',
    verified: false,
  },
  {
    name: 'Farhan Siddiqui',
    role: 'Back-End Engineer',
    img: '/images/face8.jpg',
    linkedin: '',
    verified: false,
  },
];

/** Только подтверждённые люди — именно они попадают на сайт. */
export const visibleTeamMembers = teamMembers.filter((member) => member.verified);
