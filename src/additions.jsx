import React, { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { club, manualVkNews } from './content';
import { schedules, scheduleCategories, filterSchedule, categoryLabel } from './schedule';
import './additions.css';

export function Sisyphus() {
  const scene = useRef(null);
  const [paused, setPaused] = useState(false);
  const [inView, setInView] = useState(true);
  const [reducedMotion, setReducedMotion] = useState(() => window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => setInView(entry.isIntersecting));
    observer.observe(scene.current);
    return () => observer.disconnect();
  }, []);
  useEffect(() => {
    const media = window.matchMedia('(prefers-reduced-motion: reduce)');
    const update = () => setReducedMotion(media.matches);
    media.addEventListener('change', update);
    return () => media.removeEventListener('change', update);
  }, []);
  return <div ref={scene} className="sisyphus-scene" aria-label="Сизиф толкает камень вверх по склону — символ постоянного преодоления себя">
    <div className="photo-topline"><span>USPEH / KYOKUSHIN</span><span>ПУТЬ К СЕБЕ</span></div>
    <img className="sisyphus-gif" src={reducedMotion || paused || !inView ? club.sisyphusImage : club.sisyphusGif} alt="Сизиф толкает камень вверх по склону" decoding="async" />
    {!reducedMotion && <button type="button" className="hero-motion-toggle" onClick={() => setPaused(value => !value)} aria-pressed={paused}>{paused ? 'Включить анимацию' : 'Остановить анимацию'}<span aria-hidden="true">{paused ? '▷' : 'Ⅱ'}</span></button>}
    <div className="hero-photo-bottom"><span>СИЛА НАЧИНАЕТСЯ<br />С ХАРАКТЕРА.</span><span className="photo-index">ПРОКРУТИ ВНИЗ ↓</span></div>
  </div>;
}

export function ScrollReveals() {
  useEffect(() => {
    const media = gsap.matchMedia();
    media.add('(prefers-reduced-motion: no-preference)', () => {
      const seen = new WeakSet();
      const selector = 'main > section:not(.hero) h2, .principles article, .group, .coach, .coach-pending, .schedule-card, .gallery-item, .vk-card, .warrior-card, .karate-step, .signup-copy, .signup-form, .contacts-details';
      const context = gsap.context(() => {});
      // Observe entry, not every scroll frame. New filtered cards / VK posts are
      // registered too; no permanently hidden content if JS or animation fails.
      const observer = new IntersectionObserver(entries => {
        entries.forEach(entry => {
          if (!entry.isIntersecting) return;
          observer.unobserve(entry.target);
          context.add(() => {
            const item = entry.target;
            gsap.from(item, { autoAlpha: 0, y: item.matches('.warrior-card') ? 0 : 22, duration: .55, ease: 'power2.out', clearProps: 'opacity,visibility,transform' });
            if (item.matches('.warrior-card')) {
              gsap.from(item.querySelectorAll('.warrior-number, .warrior-kicker, h3, .warrior-copy>p, .warrior-reflection, .warrior-photo'), {
                autoAlpha: 0, y: 12, duration: .45, delay: .1, stagger: .06, ease: 'power2.out', clearProps: 'opacity,visibility,transform',
              });
            }
          });
        });
      }, { threshold: .08 });
      function register() {
        document.querySelectorAll(selector).forEach(item => {
          if (!seen.has(item)) { seen.add(item); observer.observe(item); }
        });
      }
      register();
      let frame = 0;
      const mutation = new MutationObserver(() => {
        if (!frame) frame = requestAnimationFrame(() => { frame = 0; register(); });
      });
      mutation.observe(document.querySelector('main'), { childList: true, subtree: true });
      return () => { observer.disconnect(); mutation.disconnect(); cancelAnimationFrame(frame); context.revert(); };
    });
    return () => media.revert();
  }, []);
  return null;
}

export function Schedule() {
  const [category, setCategory] = useState('all');
  const groups = filterSchedule(schedules, category);
  return <section id="schedule" className="section schedule-section"><div className="container">
    <p className="eyebrow"><span>02 / Р</span> РАСПИСАНИЕ</p><h2>КОГДА <span className="outline-heading">ТРЕНИРУЕМСЯ</span></h2>
    <p className="schedule-intro">Выберите формат подготовки. Возраст, дни и время уточняются до публикации расписания.</p>
    <div className="schedule-filters" role="group" aria-label="Категория подготовки">{scheduleCategories.map(item => <button type="button" key={item.id} aria-pressed={category === item.id} aria-controls="schedule-results" onClick={() => setCategory(item.id)}>{item.label}</button>)}</div>
    <p className="schedule-results-note" role="status">{category === 'all' ? 'Заготовка расписания. Состав групп и категории ещё не подтверждены.' : groups.length ? `Групп в категории: ${groups.length}` : 'В этой категории пока нет опубликованных групп.'}</p>
    <div id="schedule-results" className="schedule-grid">{groups.map(group => <article className="schedule-card" key={`${category}-${group.id}`}>
      <header><div><h3>{group.name}</h3><p>{group.age || 'Возраст уточняется'}</p></div><span className="schedule-badge">{categoryLabel(group.category)}</span></header>
      <div className="schedule-times">{group.sessions.length ? group.sessions.map((session, i) => <div key={i}><span>{session.days?.length ? session.days.join(', ') : 'Дни уточняются'}</span><strong>{session.start && session.end ? `${session.start}–${session.end}` : 'Время уточняется'}</strong></div>) : <div className="schedule-pending"><span>Дни уточняются</span><strong>— : —</strong></div>}</div>
      <a href="#signup">Уточнить занятия <span aria-hidden="true">↗</span></a>
    </article>)}</div>
    {!groups.length && <div className="schedule-empty"><span aria-hidden="true">↳</span><p>Подходящую группу обсудим лично.<br />Свяжитесь с клубом — уточним условия подготовки.</p><button type="button" onClick={() => setCategory('all')}>Показать все группы</button></div>}
    <a className="text-link dark-link" href={`tel:${club.phoneLink}`}>Обсудить расписание: {club.phone} <span aria-hidden="true">↗</span></a>
  </div></section>;
}

const vkUrl = 'https://vk.ru/clubshinkropotkin';
function VkImage({ src }) {
  const [failed, setFailed] = useState(false);
  useEffect(() => setFailed(false), [src]);
  return <div className="vk-image">{src && !failed ? <img src={src} alt="Фотография из публикации клуба" loading="lazy" onError={() => setFailed(true)} /> : <span>Публикация клуба<small>ВКОНТАКТЕ / УСПЕХ</small></span>}</div>;
}
export function VkNews() {
  const [feed, setFeed] = useState({ items: manualVkNews, mode: 'loading' });
  useEffect(() => {
    const controller = new AbortController();
    async function load() {
      try {
        const response = await fetch('/api/vk-feed', { signal: controller.signal });
        if (!response.ok) throw new Error('VK unavailable');
        const data = await response.json();
        setFeed({ items: data.configured ? data.items : manualVkNews, mode: data.configured ? 'live' : 'manual' });
      } catch (error) {
        if (error.name !== 'AbortError') setFeed(previous => ({ items: previous.items.length ? previous.items : manualVkNews, mode: 'unavailable' }));
      }
    }
    load();
    const timer = setInterval(load, 300000);
    return () => { clearInterval(timer); controller.abort(); };
  }, []);
  return <section id="news" className="section news-section container"><p className="eyebrow"><span>05</span> СОБЫТИЯ КЛУБА</p><h2>НОВОСТИ <span className="outline-heading">И ТУРНИРЫ.</span></h2><p className="vk-note" role="status">{feed.mode === 'loading' ? 'Загружаем публикации сообщества…' : feed.mode === 'live' ? 'Публикации сообщества клуба ВКонтакте. Обновление каждые 5 минут.' : 'Автоматическая лента пока недоступна. Актуальные публикации — в сообществе клуба ВКонтакте.'}</p>{[['news', 'Новости клуба'], ['tournaments', 'Турниры и соревнования']].map(([category, title]) => <div className="vk-category" key={category}><h3>{title}</h3><div className="vk-grid">{feed.items.filter(item => item.category === category).slice(0, 6).map(item => <article className="vk-card" key={item.id || item.url}><a href={item.url} target="_blank" rel="noreferrer"><VkImage src={item.photo} /><time dateTime={item.date}>{new Date(item.date).toLocaleDateString('ru-RU', { day: 'numeric', month: 'long', year: 'numeric' })}</time>{item.title && <h4>{item.title}</h4>}<p>{item.text}</p><span className="text-link dark-link">Оригинал публикации ↗</span></a></article>)}</div>{!feed.items.some(item => item.category === category) && <p className="vk-empty">Публикации появятся после подключения ленты или добавления материалов клуба.</p>}</div>)}<a className="text-link dark-link" href={vkUrl} target="_blank" rel="noreferrer">Все новости ВКонтакте <span aria-hidden="true">↗</span></a></section>;
}
