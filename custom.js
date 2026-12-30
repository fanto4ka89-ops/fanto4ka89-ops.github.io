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

// MAX не принимает текст по ссылке (в отличие от Telegram/WhatsApp): копируем сообщение
// в буфер с понятной подсказкой. Обработчик на фазе захвата – раньше шаблонного, дублей тоста нет.
(() => {
  const dataEl = () => document.getElementById('data');
  const toast = (text) => {
    let t = document.getElementById('v-toast');
    if (!t) {
      t = document.createElement('div');
      t.id = 'v-toast';
      t.style.cssText = 'position:fixed;left:50%;bottom:24px;transform:translate(-50%,140%);background:#3A2F27;color:#fff;padding:14px 20px;border-radius:14px;font-size:15px;line-height:1.45;z-index:60;max-width:calc(100% - 32px);box-shadow:0 12px 30px -10px rgba(0,0,0,.4);transition:transform .35s cubic-bezier(.2,.8,.2,1)';
      document.body.appendChild(t);
    }
    t.textContent = text;
    requestAnimationFrame(() => { t.style.transform = 'translate(-50%,0)'; });
    clearTimeout(t._h);
    t._h = setTimeout(() => { t.style.transform = 'translate(-50%,140%)'; }, 4500);
  };
  document.addEventListener('click', (e) => {
    const a = e.target.closest('a[data-copy]');
    if (!a) return;
    e.stopImmediatePropagation();
    let msg = 'Здравствуйте! Хочу заказать сайт.';
    try { msg = JSON.parse(dataEl().textContent).message || msg; } catch (_) {}
    const ok = () => toast('Сообщение скопировано. В чате MAX зажмите поле ввода и выберите «Вставить».');
    const manual = () => {
      const v = window.prompt('Автоматически скопировать не получилось. Выделите текст и нажмите Ctrl+C:', msg);
      if (v === null) return;
      try {
        const ta = document.createElement('textarea');
        ta.value = msg;
        ta.style.cssText = 'position:fixed;opacity:0';
        document.body.appendChild(ta);
        ta.select();
        if (document.execCommand('copy')) toast('Сообщение скопировано. В чате MAX зажмите поле ввода и выберите «Вставить».');
        ta.remove();
      } catch (_) {}
    };
    try {
      navigator.clipboard.writeText(msg).then(ok).catch(manual);
    } catch (_) { manual(); }
  }, true);
})();
