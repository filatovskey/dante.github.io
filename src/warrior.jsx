import React, { useLayoutEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

// Редактируемые тексты и локальные изображения. Это ценности, не ступени обучения.
export const warriorValues = [
  { id: 'discipline', title: 'ДИСЦИПЛИНА', word: 'Каждый раз — заново.', text: 'Умение работать над собой, соблюдать правила и не бросать начатое.', reflection: 'Не ждать идеального настроения. Вернуться к практике и сделать следующий осознанный шаг.', image: '/images/warrior/discipline.webp', photo: 'Фото тренировки', symbol: '道' },
  { id: 'respect', title: 'УВАЖЕНИЕ', word: 'Сильный видит другого.', text: 'Уважение к тренеру, сопернику, товарищам и самому себе.', reflection: 'Слышать замечание. Беречь партнёра. Признавать чужую работу так же, как свою.', image: '/images/warrior/respect.webp', photo: 'Фото работы с партнёром', symbol: '礼' },
  { id: 'endurance', title: 'ВЫНОСЛИВОСТЬ', word: 'Не быстрее. Дальше.', text: 'Постепенное развитие физических возможностей и умения преодолевать трудности.', reflection: 'Нагрузка должна соответствовать подготовке. Умение восстановиться — тоже часть работы над собой.', image: '/images/warrior/endurance.webp', photo: 'Фото физической подготовки', symbol: '力' },
  { id: 'control', title: 'САМООБЛАДАНИЕ', word: 'Спокойствие — это действие.', text: 'Умение контролировать эмоции, сохранять концентрацию и принимать решения.', reflection: 'Замечать своё состояние. Сохранять внимание к правилам, даже когда непросто.', image: '/images/warrior/control.webp', photo: 'Фото работы на татами', symbol: '心' },
  { id: 'spirit', title: 'СИЛА ДУХА', word: 'Продолжать быть учеником.', text: 'Способность продолжать развиваться, учиться на ошибках и не останавливаться на достигнутом.', reflection: 'Ошибка не определяет человека. Важно то, что он делает после неё: слушает, пробует и учится.', image: '/images/warrior/spirit.webp', photo: 'Командное фото', symbol: '志' },
];

export function WarriorPath({ Photo }) {
  const stage = useRef(null);
  const track = useRef(null);
  useLayoutEffect(() => {
    const media = gsap.matchMedia();
    media.add('(min-width: 1024px) and (min-height: 600px) and (prefers-reduced-motion: no-preference)', () => {
      const viewport = stage.current;
      const row = track.current;
      const distance = () => Math.max(0, row.scrollWidth - viewport.clientWidth);
      // Start horizontal movement while the complete cards are centred, not
      // after their top edge has almost disappeared above the viewport.
      const pinTop = () => Math.max(32, (window.innerHeight - viewport.offsetHeight) / 2);
      viewport.scrollLeft = 0;
      viewport.classList.add('is-pinned');
      const tween = gsap.to(row, {
        x: () => -distance(), ease: 'none',
        scrollTrigger: {
          trigger: viewport, start: () => `top ${pinTop()}px`, end: () => `+=${distance()}`,
          pin: true, pinSpacing: true, scrub: true, anticipatePin: 1,
          invalidateOnRefresh: true,
        },
      });
      const refresh = () => ScrollTrigger.refresh();
      let disposed = false;
      document.fonts?.ready.then(() => { if (!disposed) refresh(); });
      let width = viewport.clientWidth;
      const resize = new ResizeObserver(() => {
        if (viewport.clientWidth !== width) { width = viewport.clientWidth; refresh(); }
      });
      resize.observe(viewport);
      // Keyboard focus must bring the corresponding card into view too.
      const focus = event => {
        const card = event.target.closest('.warrior-card');
        if (!card || !tween.scrollTrigger) return;
        const bounds = card.getBoundingClientRect();
        const visible = viewport.getBoundingClientRect();
        // Clicking an already visible card must not jump the page or rewind
        // the horizontal animation. Only reveal offscreen keyboard targets.
        if (bounds.left >= visible.left - 1 && bounds.right <= visible.right + 1) return;
        const offset = Math.min(distance(), Math.max(0, card.offsetLeft - row.offsetLeft));
        window.scrollTo({ top: tween.scrollTrigger.start + offset, behavior: 'instant' });
      };
      viewport.addEventListener('focusin', focus);
      return () => {
        disposed = true; resize.disconnect(); viewport.removeEventListener('focusin', focus);
        tween.scrollTrigger?.kill(); tween.kill();
        gsap.set(row, { clearProps: 'transform' });
        viewport.classList.remove('is-pinned'); viewport.scrollLeft = 0;
      };
    });
    return () => media.revert();
  }, []);
  return <section id="warrior" className="section warrior-section"><div className="container">
    <div className="section-head warrior-heading"><div><p className="eyebrow"><span>道</span> ПУТЬ ВОИНА</p><h2>СИЛА НЕ ДАЁТСЯ.<br /><span className="outline-heading">ОНА ВЫРАБАТЫВАЕТСЯ.</span></h2></div><p className="section-intro">Киокушинкай — это не только техника боя. Это путь постоянной работы над собой.</p></div>
    <p className="warrior-caption">Пять ценностей. Не ступени и не нормативы — ориентиры в зале и за его пределами.</p>
    <div ref={stage} className="warrior-stage" tabIndex="0" role="region" aria-label="Пять ценностей киокушинкай. Горизонтальная лента карточек"><div ref={track} className="warrior-grid">{warriorValues.map((item, index) => <article key={item.id} className={`warrior-card warrior-${item.id} ${index % 2 ? 'warrior-light' : 'warrior-dark'}`}>
      <div className="warrior-card-inner"><div className="warrior-top"><span className="warrior-number">0{index + 1}</span><span className="warrior-symbol" aria-hidden="true">{item.symbol}</span></div>
        <div className="warrior-copy"><p className="warrior-kicker">{item.word}</p><h3>{item.title}</h3><p>{item.text}</p><details className="warrior-reflection"><summary>В повседневной практике <span aria-hidden="true">+</span></summary><p>{item.reflection}</p></details></div>
        <figure className="warrior-photo"><Photo src={item.image} label={item.photo} /><figcaption>ПРАКТИКА / УСПЕХ</figcaption></figure>
      </div>
    </article>)}</div></div>
  </div></section>;
}
