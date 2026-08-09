'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import { usePathname } from 'next/navigation';
import styles from '../styles/CommandPalette.module.css';

const commands = [
  { id: 'about', label: 'Go to About', group: 'Sections', keywords: 'about studio values', kind: 'section', target: 'about' },
  { id: 'services', label: 'Go to Services', group: 'Sections', keywords: 'services capabilities product design support', kind: 'section', target: 'services' },
  { id: 'process', label: 'Go to Process', group: 'Sections', keywords: 'process workflow discovery launch', kind: 'section', target: 'process' },
  { id: 'portfolio', label: 'Go to Portfolio', group: 'Sections', keywords: 'portfolio projects apps work', kind: 'section', target: 'portfolio' },
  { id: 'tech-stack', label: 'Go to Tech Stack', group: 'Sections', keywords: 'tech stack tools engineering', kind: 'section', target: 'tech-stack' },
  { id: 'faq', label: 'Go to FAQ', group: 'Sections', keywords: 'faq questions answers', kind: 'section', target: 'faq' },
  { id: 'contact', label: 'Go to Contact', group: 'Sections', keywords: 'contact estimator brief email phone', kind: 'section', target: 'contact' },
  { id: 'engineering-iq', label: 'Open Engineering IQ Privacy', group: 'Pages', keywords: 'engineering iq privacy policy project', kind: 'page', href: '/engineering-iq-privacy' },
  { id: 'privacy-policy', label: 'Open Privacy Policy', group: 'Pages', keywords: 'privacy legal policy', kind: 'page', href: '/privacy-policy' },
  { id: 'terms-of-use', label: 'Open Terms of Use', group: 'Pages', keywords: 'terms legal agreement', kind: 'page', href: '/terms-of-use' },
  { id: 'telegram', label: 'Open Telegram', group: 'Links', keywords: 'telegram message chat', kind: 'external', href: 'https://t.me/katatech' },
  { id: 'github', label: 'Open GitHub', group: 'Links', keywords: 'github code repositories', kind: 'external', href: 'https://github.com/katatech' },
];

function matchesCommand(command, query) {
  const haystack = `${command.label} ${command.group} ${command.keywords}`.toLowerCase();
  return haystack.includes(query);
}

export default function CommandPalette() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [selectedIndex, setSelectedIndex] = useState(0);

  const filteredCommands = useMemo(() => {
    const normalized = query.trim().toLowerCase();
    if (!normalized) return commands;
    return commands.filter((command) => matchesCommand(command, normalized));
  }, [query]);

  // Declared before the keyboard effect below: that effect both calls runCommand
  // and lists it as a dependency, so it must already be initialized by then.
  // A `const` arrow function is not hoisted, so defining it later throws
  // "Cannot access 'runCommand' before initialization" on the first render.
  const runCommand = useCallback((command) => {
    setOpen(false);

    if (command.kind === 'section') {
      if (pathname === '/') {
        document.getElementById(command.target)?.scrollIntoView({ behavior: 'smooth' });
      } else {
        window.location.assign(`/#${command.target}`);
      }
      return;
    }

    if (command.kind === 'page') {
      window.location.assign(command.href);
      return;
    }

    window.open(command.href, '_blank', 'noopener,noreferrer');
  }, [pathname]);

  useEffect(() => {
    const openPalette = () => setOpen(true);
    const onKeyDown = (event) => {
      const isTypingTarget =
        event.target instanceof HTMLElement &&
        (event.target.isContentEditable ||
          ['INPUT', 'TEXTAREA', 'SELECT'].includes(event.target.tagName));

      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        setOpen((value) => !value);
      }

      if (!open) return;

      if (event.key === 'Escape') {
        event.preventDefault();
        setOpen(false);
        return;
      }

      if (event.key === 'ArrowDown') {
        event.preventDefault();
        setSelectedIndex((value) =>
          filteredCommands.length === 0 ? 0 : (value + 1) % filteredCommands.length
        );
      }

      if (event.key === 'ArrowUp') {
        event.preventDefault();
        setSelectedIndex((value) =>
          filteredCommands.length === 0
            ? 0
            : (value - 1 + filteredCommands.length) % filteredCommands.length
        );
      }

      if (event.key === 'Enter' && !isTypingTarget) {
        event.preventDefault();
        const current = filteredCommands[selectedIndex];
        if (current) runCommand(current);
      }
    };

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('open-command-palette', openPalette);

    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('open-command-palette', openPalette);
    };
  }, [filteredCommands, open, runCommand, selectedIndex]);

  useEffect(() => {
    if (!open) {
      setQuery('');
      setSelectedIndex(0);
      document.body.style.overflow = '';
      return;
    }

    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = '';
    };
  }, [open]);

  useEffect(() => {
    setSelectedIndex(0);
  }, [query]);

  if (!open) return null;

  return (
    <div className={styles.shell} aria-modal="true" role="dialog">
      <button
        type="button"
        className={styles.backdrop}
        aria-label="Close command palette"
        onClick={() => setOpen(false)}
      />
      <div className={styles.panel}>
        <div className={styles.head}>
          <span className={styles.kicker}>Quick actions</span>
          <span className={styles.hint}>ESC</span>
        </div>
        <input
          autoFocus
          type="text"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Jump to a section, policy, or project..."
          className={styles.input}
        />
        <div className={styles.results}>
          {filteredCommands.length === 0 ? (
            <div className={styles.empty}>No matches. Try “contact”, “portfolio”, or “privacy”.</div>
          ) : (
            filteredCommands.map((command, index) => (
              <button
                key={command.id}
                type="button"
                className={`${styles.item} ${index === selectedIndex ? styles.itemActive : ''}`}
                onMouseEnter={() => setSelectedIndex(index)}
                onClick={() => runCommand(command)}
              >
                <span>
                  <strong className={styles.itemLabel}>{command.label}</strong>
                  <span className={styles.itemGroup}>{command.group}</span>
                </span>
                <span className={styles.itemArrow}>↗</span>
              </button>
            ))
          )}
        </div>
        <div className={styles.footer}>
          <span>Use ↑ ↓ to navigate</span>
          <span>Enter to open</span>
        </div>
      </div>
    </div>
  );
}
