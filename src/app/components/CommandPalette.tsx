'use client';

import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type KeyboardEvent as ReactKeyboardEvent,
} from 'react';
import type { Route } from 'next';
import { usePathname, useRouter } from 'next/navigation';
import styles from '../styles/CommandPalette.module.css';
import { useOverlay } from '../hooks/useOverlay';
import { trackEvent } from './Analytics';
import { fuzzyFilter } from '../utils/fuzzy';
import { projects } from '../data/projects';
import { faqs } from '../data/faqs';
import {
  CONTACT_EMAIL,
  CONTACT_PHONE_DISPLAY,
  CONTACT_PHONE_E164,
  SOCIAL_LINKS,
} from '../siteConfig';

// ============================================================
// CommandPalette — быстрая навигация и действия по ⌘K / Ctrl+K
// ============================================================
// Что было починено относительно первой версии:
//
//  1. Enter вообще не работал. Обработчик проверял
//     `!isTypingTarget`, но поле ввода палитры имеет autoFocus,
//     поэтому событие ВСЕГДА приходило из <input> и команда
//     никогда не запускалась. Теперь Enter обрабатывается
//     на самой панели, а не на глобальном window.
//  2. Переходы шли через window.location.assign() — полная
//     перезагрузка страницы. Теперь router.push(), т.е. обычная
//     клиентская навигация без потери состояния.
//  3. Не было ловушки фокуса, подписи для скринридера и возврата
//     фокуса после закрытия — теперь всё это в useOverlay.
//  4. Escape закрывал одновременно и палитру, и мобильное меню
//     под ней. Теперь Escape видит только верхний слой.
//  5. Наведение мышью перехватывало выделение у клавиатуры при
//     скролле. Теперь выделение меняет только реальное движение мыши.
//
// Новое в этой версии:
//  - нечёткий поиск (⌘K → «tstk» находит Tech Stack);
//  - поиск по кейсам и по ответам из FAQ, а не только по разделам;
//  - действия, а не только навигация: скопировать почту, позвонить,
//    выключить анимации;
//  - недавно использованные команды запоминаются.
// ============================================================

const RECENT_STORAGE_KEY = 'kata-recent-commands';
const MAX_RECENT = 4;

// ------------------------------------------------------------
// Типы
// ------------------------------------------------------------
/**
 * Группа, в которую попадает команда. Объединение литералов, а не
 * string: GROUP_ORDER ниже обязан перечислить все группы, и новая
 * группа без записи в порядок сортировки станет ошибкой сборки.
 */
type CommandGroup =
  | 'Recent'
  | 'Actions'
  | 'Sections'
  | 'Work'
  | 'Pages'
  | 'Answers'
  | 'Links';

type Command = {
  /** Стабильный идентификатор: по нему хранится история в localStorage. */
  id: string;
  label: string;
  group: CommandGroup;
  /** Подпись справа: категория кейса, адрес почты, 'External'. */
  hint?: string;
  /** Дополнительные слова, по которым команду находит нечёткий поиск. */
  keywords: string;
  /**
   * Что выполнить.
   *
   * Тип возврата — именно `void`, а не `void | Promise<void>`:
   * TypeScript специально разрешает присваивать функции с любым
   * возвращаемым значением там, где ожидается void. Благодаря
   * этому сюда подходят и асинхронные обработчики (запись в буфер
   * обмена), и вызовы вроде window.open, который отдаёт Window.
   * Союз же это правило отключает — и такие команды пришлось бы
   * оборачивать вручную. Само значение нигде не используется.
   */
  run: () => void;
};

/** Группа в отрисованном списке. title === null при активном поиске. */
type RenderedGroup = {
  title: CommandGroup | null;
  items: Command[];
};

// Порядок групп в списке при пустом запросе.
const GROUP_ORDER: readonly CommandGroup[] = [
  'Recent',
  'Actions',
  'Sections',
  'Work',
  'Pages',
  'Answers',
  'Links',
];

// Разделы главной: [id якоря, подпись, слова для поиска].
// Кортеж, а не string[]: при деструктуризации в forEach ниже
// элементы остаются string, а не string | undefined.
const sections: readonly [id: string, label: string, keywords: string][] = [
  ['about', 'About', 'studio values team who we are'],
  ['services', 'Services', 'capabilities product design support offering'],
  ['process', 'Process', 'workflow discovery sprints launch how we work'],
  ['portfolio', 'Portfolio', 'projects apps work case studies'],
  ['track-record', 'Track Record', 'shipped apps experience numbers categories platforms'],
  ['tech-stack', 'Tech Stack', 'technology tools engineering flutter react'],
  ['faq', 'FAQ', 'questions answers help'],
  ['contact', 'Contact', 'estimator brief email phone hire us'],
];

function readRecent(): string[] {
  try {
    const raw = window.localStorage.getItem(RECENT_STORAGE_KEY);
    const parsed: unknown = raw ? JSON.parse(raw) : [];
    if (!Array.isArray(parsed)) return [];

    // Проверяем не только что это массив, но и что внутри строки.
    // JSON.parse отдаёт any, и прежняя проверка пропускала,
    // например, [1, null] из испорченного хранилища — такие
    // значения дальше молча не нашлись бы среди команд.
    return parsed.filter((item): item is string => typeof item === 'string');
  } catch {
    // Повреждённый JSON или недоступный localStorage — просто
    // считаем, что истории нет.
    return [];
  }
}

function writeRecent(ids: string[]): void {
  try {
    window.localStorage.setItem(RECENT_STORAGE_KEY, JSON.stringify(ids));
  } catch {
    // Приватный режим — история не сохранится, палитра работает как обычно.
  }
}

export default function CommandPalette() {
  const pathname = usePathname();
  const router = useRouter();

  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [recentIds, setRecentIds] = useState<string[]>([]);
  const [toast, setToast] = useState('');

  const panelRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  // Ссылки на отрисованные пункты по их плоскому индексу — нужны,
  // чтобы доводить выделенный пункт до видимой области. Элемент
  // может быть null: React передаёт его при размонтировании.
  const itemRefs = useRef<(HTMLDivElement | null)[]>([]);

  const close = useCallback(() => setOpen(false), []);

  // ------------------------------------------------------------
  // Открытие палитры
  // ------------------------------------------------------------
  // Весь сброс состояния собран здесь, а не в эффекте на [open].
  // Так понятнее (одно место вместо двух) и нет лишнего каскада
  // рендеров: раньше палитра открывалась, а следом отдельным
  // рендером сбрасывала запрос, выделение и уведомление.
  // Заодно тут же перечитывается история из localStorage — она
  // могла измениться в другой вкладке.
  // ------------------------------------------------------------
  const openPalette = useCallback(() => {
    setQuery('');
    setSelectedIndex(0);
    setToast('');
    setRecentIds(readRecent());
    setOpen(true);
  }, []);

  // Скролл-лок, Escape (только для верхнего слоя), focus trap
  // и возврат фокуса на элемент, который открыл палитру.
  useOverlay({ id: 'command-palette', open, onClose: close, ref: panelRef });

  // ------------------------------------------------------------
  // Переход к секции главной страницы
  // ------------------------------------------------------------
  const goToSection = useCallback(
    (id: string) => {
      if (pathname === '/') {
        const target = document.getElementById(id);
        if (!target) return;
        const prefersReducedMotion = window.matchMedia(
          '(prefers-reduced-motion: reduce)'
        ).matches;
        target.scrollIntoView({ behavior: prefersReducedMotion ? 'auto' : 'smooth' });
        return;
      }
      // Мы не на главной — уходим на неё вместе с якорем.
      // `as Route`: адрес собран из переменной, поэтому по списку
      // роутов на этапе компиляции не проверяется.
      router.push(`/#${id}` as Route);
    },
    [pathname, router]
  );

  // Короткое уведомление внизу палитры («Email copied» и т.п.).
  const showToast = useCallback((message: string) => {
    setToast(message);
    window.setTimeout(() => setToast(''), 1800);
  }, []);

  // ------------------------------------------------------------
  // Полный список команд
  // ------------------------------------------------------------
  const commands = useMemo<Command[]>(() => {
    const list: Command[] = [];

    // --- Действия (не навигация) ---
    list.push({
      id: 'action-copy-email',
      label: 'Copy email address',
      group: 'Actions',
      hint: CONTACT_EMAIL,
      keywords: 'copy email address mail contact clipboard',
      run: async () => {
        try {
          await navigator.clipboard.writeText(CONTACT_EMAIL);
          showToast('Email copied to clipboard');
        } catch {
          showToast('Could not copy — clipboard blocked');
        }
      },
    });

    list.push({
      id: 'action-call',
      label: 'Call the studio',
      group: 'Actions',
      hint: CONTACT_PHONE_DISPLAY,
      keywords: 'call phone dial telephone ring',
      run: () => {
        // assign() вместо присваивания location.href: правило
        // react-hooks/immutability запрещает мутировать внешние
        // объекты внутри useMemo, а вызов метода ему не мешает.
        window.location.assign(`tel:${CONTACT_PHONE_E164.replace(/[^+\d]/g, '')}`);
      },
    });

    list.push({
      id: 'action-toggle-motion',
      label: 'Toggle reduced motion',
      group: 'Actions',
      hint: 'Accessibility',
      keywords: 'motion animation reduce accessibility calm stop moving',
      run: () => {
        const root = document.documentElement;
        const isReduced = root.getAttribute('data-motion') === 'reduced';
        if (isReduced) {
          root.removeAttribute('data-motion');
          showToast('Animations enabled');
        } else {
          root.setAttribute('data-motion', 'reduced');
          showToast('Animations reduced');
        }
        try {
          window.localStorage.setItem('kata-motion', isReduced ? 'full' : 'reduced');
        } catch {
          // Не критично — настройка проживёт до конца сессии.
        }
      },
    });

    // --- Разделы главной страницы ---
    sections.forEach(([id, label, keywords]) => {
      list.push({
        id: `section-${id}`,
        label: `Go to ${label}`,
        group: 'Sections',
        keywords,
        run: () => goToSection(id),
      });
    });

    // --- Кейсы проектов ---
    projects.forEach((project) => {
      list.push({
        id: `work-${project.slug}`,
        label: project.name,
        group: 'Work',
        hint: project.category,
        keywords: `${project.category} ${project.description} case study project ${project.stack.join(' ')}`,
        run: () => router.push(`/work/${project.slug}` as Route),
      });
    });

    // --- Отдельные страницы ---
    list.push(
      {
        id: 'page-work',
        label: 'All case studies',
        group: 'Pages',
        keywords: 'work portfolio projects case studies index',
        run: () => router.push('/work'),
      },
      {
        id: 'page-privacy',
        label: 'Privacy Policy',
        group: 'Pages',
        keywords: 'privacy legal policy gdpr data',
        run: () => router.push('/privacy-policy'),
      },
      {
        id: 'page-terms',
        label: 'Terms of Use',
        group: 'Pages',
        keywords: 'terms legal agreement conditions',
        run: () => router.push('/terms-of-use'),
      },
      {
        id: 'page-eiq-privacy',
        label: 'Engineering IQ — Privacy',
        group: 'Pages',
        keywords: 'engineering iq privacy policy app legal',
        run: () => router.push('/engineering-iq-privacy'),
      }
    );

    // --- Ответы из FAQ: поиск по содержимому сайта ---
    faqs.forEach((faq) => {
      list.push({
        id: `faq-${faq.id}`,
        label: faq.q,
        group: 'Answers',
        hint: 'FAQ',
        keywords: faq.a,
        run: () => goToSection('faq'),
      });
    });

    // --- Внешние ссылки ---
    list.push(
      {
        id: 'link-telegram',
        label: 'Open Telegram',
        group: 'Links',
        hint: 'External',
        keywords: 'telegram message chat dm write',
        run: () => window.open('https://t.me/katatech', '_blank', 'noopener,noreferrer'),
      },
      {
        id: 'link-github',
        label: 'Open GitHub',
        group: 'Links',
        hint: 'External',
        keywords: 'github code repositories open source',
        run: () => window.open(SOCIAL_LINKS.github, '_blank', 'noopener,noreferrer'),
      },
      {
        id: 'link-linkedin',
        label: 'Open LinkedIn',
        group: 'Links',
        hint: 'External',
        keywords: 'linkedin company profile social',
        run: () => window.open(SOCIAL_LINKS.linkedin, '_blank', 'noopener,noreferrer'),
      }
    );

    return list;
  }, [goToSection, router, showToast]);

  // ------------------------------------------------------------
  // Отфильтрованный и сгруппированный список
  // ------------------------------------------------------------
  // При пустом запросе показываем группы в фиксированном порядке
  // (сверху — недавние). При наличии запроса группировку убираем:
  // важнее показать самые релевантные результаты первыми.
  // ------------------------------------------------------------
  const { flatCommands, groups } = useMemo(() => {
    const trimmed = query.trim();

    if (trimmed) {
      const matched = fuzzyFilter(commands, trimmed, (command) => [
        command.label,
        command.group,
        command.hint,
        command.keywords,
      ]);
      return { flatCommands: matched, groups: [{ title: null, items: matched }] };
    }

    // Недавние команды — отдельная виртуальная группа сверху.
    // Предикат типа вместо filter(Boolean): в истории может лежать
    // id команды, которой больше нет (сайт обновился), и find
    // вернёт undefined — его нужно действительно отбросить, а не
    // только спрятать от проверки типов.
    const recent = recentIds
      .map((id) => commands.find((command) => command.id === id))
      .filter((command): command is Command => command !== undefined);

    const recentSet = new Set(recent.map((command) => command.id));

    const byGroup = new Map<CommandGroup, Command[]>();
    commands.forEach((command) => {
      // Команда из «недавних» не дублируется в своей обычной группе.
      if (recentSet.has(command.id)) return;

      // Берём корзину или создаём новую и кладём обратно: Map.get
      // возвращает `| undefined`, и предварительная проверка has()
      // этого для типов не снимает.
      const bucket = byGroup.get(command.group) ?? [];
      bucket.push(command);
      byGroup.set(command.group, bucket);
    });

    const result: RenderedGroup[] = [];
    if (recent.length > 0) result.push({ title: 'Recent', items: recent });

    GROUP_ORDER.forEach((title) => {
      if (title === 'Recent') return;
      const items = byGroup.get(title);
      if (items?.length) result.push({ title, items });
    });

    return { flatCommands: result.flatMap((group) => group.items), groups: result };
  }, [commands, query, recentIds]);

  // ------------------------------------------------------------
  // Запуск команды
  // ------------------------------------------------------------
  const runCommand = useCallback(
    // Тип допускает undefined: команда приходит из
    // flatCommands[selectedIndex], а индексный доступ может не
    // дать значения, если список успел перефильтроваться.
    (command: Command | undefined) => {
      if (!command) return;

      // Закрываем палитру до выполнения: команда может увести
      // на другую страницу, и открытая модалка там ни к чему.
      setOpen(false);

      // Обновляем список недавних: команда встаёт первой,
      // дубликаты убираем, храним максимум MAX_RECENT штук.
      setRecentIds((previous) => {
        const next = [command.id, ...previous.filter((id) => id !== command.id)].slice(
          0,
          MAX_RECENT
        );
        writeRecent(next);
        return next;
      });

      // Какими командами пользуются — прямая подсказка, чего людям
      // не хватает в обычной навигации.
      trackEvent('command_run', { command: command.id, group: command.group });

      command.run();
    },
    []
  );

  // Глобальный хоткей ⌘K / Ctrl+K и программное открытие из навбара.
  useEffect(() => {
    const onOpenEvent = () => openPalette();

    const onKeyDown = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        // Читаем актуальное состояние через функцию обновления,
        // чтобы не пересоздавать обработчик на каждое открытие.
        setOpen((value) => {
          if (value) return false;
          openPalette();
          return true;
        });
      }
    };

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('open-command-palette', onOpenEvent);

    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('open-command-palette', onOpenEvent);
    };
  }, [openPalette]);

  // Фокус в поле ввода при открытии: autoFocus срабатывает только
  // при первом монтировании, а панель монтируется заново каждый раз.
  useEffect(() => {
    if (!open) return;
    const id = window.requestAnimationFrame(() => inputRef.current?.focus());
    return () => window.cancelAnimationFrame(id);
  }, [open]);

  // Держим выделенный пункт в зоне видимости при навигации стрелками.
  useEffect(() => {
    itemRefs.current[selectedIndex]?.scrollIntoView({ block: 'nearest' });
  }, [selectedIndex]);

  // ------------------------------------------------------------
  // Клавиатура внутри палитры
  // ------------------------------------------------------------
  // Обработчик висит на панели, а не на window — поэтому Enter
  // приходит сюда и при фокусе в поле ввода. Именно здесь была
  // главная поломка прежней версии.
  // ------------------------------------------------------------
  // Тип события — React-версия KeyboardEvent (обработчик висит на
  // JSX-пропе onKeyDown), в отличие от DOM-события в хоткее выше.
  // Отсюда переименование при импорте: ReactKeyboardEvent.
  const onPanelKeyDown = (event: ReactKeyboardEvent<HTMLDivElement>) => {
    if (flatCommands.length === 0) return;

    if (event.key === 'ArrowDown') {
      event.preventDefault();
      setSelectedIndex((value) => (value + 1) % flatCommands.length);
      return;
    }

    if (event.key === 'ArrowUp') {
      event.preventDefault();
      setSelectedIndex(
        (value) => (value - 1 + flatCommands.length) % flatCommands.length
      );
      return;
    }

    if (event.key === 'Home') {
      event.preventDefault();
      setSelectedIndex(0);
      return;
    }

    if (event.key === 'End') {
      event.preventDefault();
      setSelectedIndex(flatCommands.length - 1);
      return;
    }

    if (event.key === 'Enter') {
      event.preventDefault();
      runCommand(flatCommands[selectedIndex]);
    }
  };

  if (!open) return null;

  // Сквозной счётчик по всем группам: связывает пункты внутри
  // групп с плоским индексом выделения.
  let runningIndex = -1;

  return (
    <div className={styles.shell}>
      <button
        type="button"
        className={styles.backdrop}
        aria-label="Close command palette"
        tabIndex={-1}
        onClick={close}
      />

      <div
        ref={panelRef}
        className={styles.panel}
        role="dialog"
        aria-modal="true"
        aria-labelledby="command-palette-title"
        onKeyDown={onPanelKeyDown}
      >
        <div className={styles.head}>
          <span className={styles.kicker} id="command-palette-title">
            Quick actions
          </span>
          <span className={styles.hint}>ESC</span>
        </div>

        <input
          ref={inputRef}
          type="text"
          value={query}
          onChange={(event) => {
            setQuery(event.target.value);
            // Новый запрос — выделение возвращается на первый
            // результат. Делаем это здесь, а не в эффекте на
            // [query]: событие ввода и есть причина сброса.
            setSelectedIndex(0);
          }}
          placeholder="Search sections, cases, answers or actions..."
          className={styles.input}
          // Паттерн combobox: поле ввода управляет списком ниже,
          // а aria-activedescendant сообщает скринридеру,
          // какой пункт сейчас выделен.
          role="combobox"
          aria-expanded="true"
          aria-controls="command-palette-list"
          aria-activedescendant={
            flatCommands[selectedIndex]
              ? `command-item-${flatCommands[selectedIndex].id}`
              : undefined
          }
          autoComplete="off"
          autoCorrect="off"
          spellCheck="false"
        />

        <div className={styles.results} id="command-palette-list" role="listbox">
          {flatCommands.length === 0 ? (
            <div className={styles.empty}>
              No matches. Try “contact”, “pricing”, or “copy email”.
            </div>
          ) : (
            groups.map((group) => (
              <div className={styles.group} key={group.title ?? 'results'}>
                {group.title && (
                  <div className={styles.groupTitle}>{group.title}</div>
                )}

                {group.items.map((command) => {
                  runningIndex += 1;
                  const index = runningIndex;
                  const isActive = index === selectedIndex;

                  return (
                    <div
                      key={command.id}
                      id={`command-item-${command.id}`}
                      ref={(node) => {
                        itemRefs.current[index] = node;
                      }}
                      role="option"
                      aria-selected={isActive}
                      className={`${styles.item} ${isActive ? styles.itemActive : ''}`}
                      // mousemove, а не mouseenter: при прокрутке
                      // списка стрелками курсор оказывается над
                      // случайным пунктом и раньше воровал выделение.
                      onMouseMove={() => setSelectedIndex(index)}
                      onClick={() => runCommand(command)}
                    >
                      <span className={styles.itemMain}>
                        <strong className={styles.itemLabel}>{command.label}</strong>
                        <span className={styles.itemGroup}>
                          {command.hint ?? command.group}
                        </span>
                      </span>
                      <span className={styles.itemArrow} aria-hidden="true">
                        ↗
                      </span>
                    </div>
                  );
                })}
              </div>
            ))
          )}
        </div>

        <div className={styles.footer}>
          {/* aria-live: скринридер озвучит «Email copied» без смены фокуса. */}
          <span aria-live="polite">
            {toast || (
              <>
                <kbd className={styles.kbd}>↑</kbd>
                <kbd className={styles.kbd}>↓</kbd> to navigate
              </>
            )}
          </span>
          <span>
            <kbd className={styles.kbd}>↵</kbd> to run
          </span>
        </div>
      </div>
    </div>
  );
}
