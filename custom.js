/* Карусель телефонов на первом экране витрины.
   Подключается после сборки (custom-inject.mjs). Шаблон и движок не трогает:
   берёт готовые .phone из .fan и переставляет им классы позиций. */
(() => {
  const fan = document.querySelector('.fan');
  if (!fan) return;
  const phones = [...fan.querySelectorAll('.phone')];
  if (phones.length < 2) return;
  fan.classList.add('carousel');

  const n = phones.length;
  const cur = phones.map((_, i) => i % 3); // телефон i стартует в позиции i
  const apply = () => phones.forEach((ph, i) => {
    ph.classList.remove('p0', 'p1', 'p2');
    ph.classList.add('p' + cur[i]);
  });

  if (matchMedia('(prefers-reduced-motion: reduce)').matches) { apply(); return; }

  // прилёт: каждый экранчик влетает со своей стороны, по очереди
  phones.forEach((ph, i) => ph.classList.add('fly-' + (i % 3)));
  requestAnimationFrame(() => requestAnimationFrame(() => {
    phones.forEach((ph, i) => setTimeout(() => {
      ph.classList.remove('fly-' + (i % 3));
      ph.classList.add('p' + cur[i]);
    }, 200 + i * 240));
  }));

  // карусель: раз в 5 секунд правый телефон встаёт в центр, центральный – влево
  setInterval(() => {
    if (document.hidden || fan.matches(':hover')) return;
    for (let i = 0; i < n; i++) cur[i] = (cur[i] + 1) % 3;
    apply();
  }, 5000);
})();
