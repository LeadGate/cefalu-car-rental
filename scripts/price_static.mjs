// @ts-nocheck
// price_static.mjs — строка цены в СТАТИКЕ главной (dist/index.html) для движков без JS.
//
// Мастер-копия: D:\CLAUDE\mentat\scripts\blocks\react_price\price_static.mjs (конвейер блоков).
// Данные: src/data/price.json (пишет mentat scripts/blocks/price_react.py). Текст повторяет
// src/components/PriceLine.tsx — React при монтировании (createRoot) заменяет статику своей.
//
// Куда: внутрь <div id="root">, сразу после первого </h1> (шапка снимка prerender_body_inject.mjs).
// Пустой корень — строка становится его содержимым. Идемпотентно: если data-block="price-offer"
// уже есть, файл не трогается. Разметку цены (JSON-LD Service → AggregateOffer) этот шаг НЕ пишет:
// её держит index.html, его правит price_react.py, а prerender.mjs разносит по маршрутам.
import fs from 'node:fs';
import path from 'node:path';

const HOME = path.join('dist', 'index.html');
const DATA = path.join('src', 'data', 'price.json');
if (!fs.existsSync(DATA) || !fs.existsSync(HOME)) {
  console.log('[price-static] no price.json or dist/index.html, skipping');
  process.exit(0);
}
const p = JSON.parse(fs.readFileSync(DATA, 'utf-8'));
let html = fs.readFileSync(HOME, 'utf-8');
if (html.includes('data-block="price-offer"')) {
  console.log('[price-static] already present, skipping');
  process.exit(0);
}
const e = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const age = (Date.now() - Date.parse(p.checked_iso)) / 86400000;
const lead = age > 30 ? 'Prices checked on' : 'Priced live on';
const line = `<p data-block="price-offer">${lead} ${e(p.checked)}: ${e(p.blurb)}.</p>`;

const EMPTY = '<div id="root"></div>';
// 🔴 main.tsx с hydrateRoot (budva, 1 из 82): непустой корень он ГИДРАТИРУЕТ, и одна наша строка
// вместо всей главной даёт React #418/#423 (расхождение, перерисовка с нуля). Пустой корень у такого
// сайта не трогаем: цену движкам без JS и так несёт JSON-LD в index.html.
const MAIN = path.join('src', 'main.tsx');
const hydrates = fs.existsSync(MAIN) && fs.readFileSync(MAIN, 'utf-8').includes('hydrateRoot');
if (hydrates && html.includes(EMPTY)) {
  console.log('[price-static] main.tsx hydrates an empty root, skipping (price stays in JSON-LD)');
  process.exit(0);
}
if (html.includes(EMPTY)) {
  html = html.replace(EMPTY, `<div id="root">${line}</div>`);
} else {
  const start = html.indexOf('<div id="root">');
  if (start < 0) {
    console.error('[price-static] no <div id="root"> in dist/index.html');
    process.exit(1);
  }
  const h1 = html.indexOf('</h1>', start);
  const at = h1 > start ? h1 + '</h1>'.length : start + '<div id="root">'.length;
  html = html.slice(0, at) + line + html.slice(at);
}
fs.writeFileSync(HOME, html);
console.log('[price-static] price line injected into dist/index.html');
