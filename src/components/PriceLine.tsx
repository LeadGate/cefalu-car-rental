// PriceLine — строка цены в шапке главной (конвейер блоков, мастер-копия
// D:\CLAUDE\mentat\scripts\blocks\react_price\PriceLine.tsx; данные src/data/price.json пишет
// scripts/blocks/price_react.py раз в неделю). Ту же строку для статики главной вставляет
// scripts/price_static.mjs — правишь текст здесь, правь и там.
// Цвет и размер наследует от шапки; className — если шаблону нужен свой.
import price from "@/data/price.json";

// «Priced live» — только пока снимку не больше 30 дней (как PRICE_LIVE_MAX_AGE_DAYS у Astro).
const LIVE_MAX_AGE_DAYS = 30;

const PriceLine = ({ className = "" }: { className?: string }) => {
  const p = price as { checked: string; checked_iso: string; blurb: string };
  const age = (Date.now() - Date.parse(p.checked_iso)) / 86400000;
  const lead = age > LIVE_MAX_AGE_DAYS ? "Prices checked on" : "Priced live on";
  return (
    <span className={className} data-block="price-offer">
      {lead} {p.checked}: {p.blurb}.
    </span>
  );
};

export default PriceLine;
