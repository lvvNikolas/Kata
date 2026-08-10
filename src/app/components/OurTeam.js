import Image from 'next/image';
import { FaLinkedinIn } from 'react-icons/fa';
import Reveal from './Reveal';
import styles from '../styles/OurTeam.module.css';
import { visibleTeamMembers } from '../data/team';

// ============================================================
// OurTeam — секция «команда»
// ============================================================
// Этот компонент существовал в проекте, но не был подключён к
// главной странице: 85 строк кода и 200 строк CSS не попадали
// на сайт вообще, а пункта «Team» не было в навигации.
//
// Теперь секция выводится, но показывает только подтверждённых
// людей (см. флаг verified в data/team.js). Заглушки вроде
// «Charlie Brown» со стоковыми фотографиями на сайт не идут.
//
// Компонент серверный: интерактивности здесь нет, поэтому
// 'use client' не нужен — в браузер не уезжает лишний JS.
// ============================================================

export default function OurTeam() {
  // Некого показывать — секции просто нет. Пустой заголовок
  // «Meet Our Team» без людей выглядит хуже, чем её отсутствие.
  if (visibleTeamMembers.length === 0) return null;

  return (
    <section id="team" className={styles.section}>
      <div className={styles.container}>
        <Reveal>
          <div className={styles.header}>
            <span className={styles.label}>The Team</span>
            <h2 className={styles.title}>
              Meet Our <span className={styles.accent}>Team</span>
            </h2>
            <p className={styles.subtitle}>
              The brilliant minds behind every product we ship
            </p>
          </div>
        </Reveal>

        <div className={styles.grid}>
          {visibleTeamMembers.map((member, index) => (
            <Reveal
              key={member.name}
              delay={index * 0.07}
              style={{ display: 'flex', justifyContent: 'center' }}
            >
              <div className={`${styles.member} ${member.ceo ? styles.ceo : ''}`}>
                <div className={`${styles.photoWrap} ${member.ceo ? styles.ceoPhotoWrap : ''}`}>
                  <Image
                    src={member.img}
                    alt={`${member.name}, ${member.role}`}
                    width={member.ceo ? 140 : 86}
                    height={member.ceo ? 140 : 86}
                    // sizes подсказывает браузеру реальный размер
                    // отображения, чтобы он не тянул исходник
                    // (Nikolas.PNG — 1284×1211, 1.9 МБ) целиком.
                    sizes={member.ceo ? '140px' : '86px'}
                    className={styles.photo}
                    draggable={false}
                  />
                </div>

                <h3 className={styles.memberName}>{member.name}</h3>
                <p className={`${styles.memberRole} ${member.ceo ? styles.ceoRole : ''}`}>
                  {member.role}
                </p>

                {member.linkedin && (
                  <a
                    href={member.linkedin}
                    className={styles.linkedinBtn}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`${member.name} on LinkedIn`}
                  >
                    <FaLinkedinIn aria-hidden="true" />
                  </a>
                )}
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
