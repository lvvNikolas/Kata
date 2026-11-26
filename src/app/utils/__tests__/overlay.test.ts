// ============================================================
// Тесты стека модальных слоёв
// ============================================================
// Этот модуль появился из-за конкретного бага: мобильное меню
// и командная палитра независимо писали в body.overflow, и
// открыв палитру из меню, пользователь получал страницу,
// которая скроллится под модалкой. Escape при этом закрывал
// оба слоя сразу.
//
// Такие дефекты воспроизводятся руками долго и неохотно, а
// ломаются от любой правки порядка вызовов. Тесты ниже
// закрепляют оба инварианта: блокировка снимается только
// последним слоем, Escape видит только верхний.
// ============================================================

import { describe, it, expect, beforeEach } from 'vitest';
import { pushOverlay, popOverlay, isTopOverlay } from '../overlay';

describe('стек оверлеев', () => {
  beforeEach(() => {
    // Модуль хранит стек в переменной уровня модуля, а Vitest
    // не перезагружает его между тестами. Снимаем всё, что
    // могло остаться от предыдущего теста, и возвращаем body
    // в исходное состояние.
    popOverlay('navbar-drawer');
    popOverlay('command-palette');
    popOverlay('third');
    document.body.style.overflow = '';
    document.body.style.paddingRight = '';
  });

  it('блокирует прокрутку при открытии первого слоя', () => {
    pushOverlay('navbar-drawer');
    expect(document.body.style.overflow).toBe('hidden');
  });

  it('снимает блокировку при закрытии единственного слоя', () => {
    pushOverlay('navbar-drawer');
    popOverlay('navbar-drawer');
    expect(document.body.style.overflow).toBe('');
  });

  it('держит блокировку, пока открыт хотя бы один слой', () => {
    // Ровно тот сценарий, который был сломан: палитра открыта
    // поверх меню, меню закрывается — страница НЕ должна
    // начать скроллиться под палитрой.
    pushOverlay('navbar-drawer');
    pushOverlay('command-palette');

    popOverlay('navbar-drawer');
    expect(document.body.style.overflow).toBe('hidden');

    popOverlay('command-palette');
    expect(document.body.style.overflow).toBe('');
  });

  it('верхним считается последний открытый слой', () => {
    pushOverlay('navbar-drawer');
    expect(isTopOverlay('navbar-drawer')).toBe(true);

    pushOverlay('command-palette');
    // Escape теперь обязан закрыть только палитру.
    expect(isTopOverlay('command-palette')).toBe(true);
    expect(isTopOverlay('navbar-drawer')).toBe(false);
  });

  it('после закрытия верхнего слоя верхним становится предыдущий', () => {
    pushOverlay('navbar-drawer');
    pushOverlay('command-palette');
    popOverlay('command-palette');

    expect(isTopOverlay('navbar-drawer')).toBe(true);
  });

  it('повторная регистрация того же слоя ничего не ломает', () => {
    // Эффект может сработать дважды (например, в StrictMode),
    // и второй push не должен добавлять дубликат в стек —
    // иначе одного pop не хватит, чтобы снять блокировку.
    pushOverlay('navbar-drawer');
    pushOverlay('navbar-drawer');
    popOverlay('navbar-drawer');

    expect(document.body.style.overflow).toBe('');
    expect(isTopOverlay('navbar-drawer')).toBe(false);
  });

  it('закрытие незарегистрированного слоя безопасно', () => {
    expect(() => popOverlay('never-opened')).not.toThrow();
  });

  it('восстанавливает исходное значение overflow, а не затирает его', () => {
    // Если страница по какой-то причине уже имела свой overflow,
    // после закрытия модалки он обязан вернуться.
    document.body.style.overflow = 'clip';

    pushOverlay('navbar-drawer');
    expect(document.body.style.overflow).toBe('hidden');

    popOverlay('navbar-drawer');
    expect(document.body.style.overflow).toBe('clip');
  });

  it('пустой стек не считает верхним ни один слой', () => {
    expect(isTopOverlay('navbar-drawer')).toBe(false);
  });
});
