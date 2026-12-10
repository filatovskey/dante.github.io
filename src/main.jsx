import React, { useEffect, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { club, gallery, faqs } from './content';
import { Sisyphus, Schedule, VkNews, ScrollReveals } from './additions';
import { WarriorPath } from './warrior';
import { validateApplication, applicationText } from '../server/validation';
import './styles.css';
import './centered.css';
import './theme.css';
import './refinements.css';
import './warrior-scroll.css';

function Arrow({ diagonal = false, ...props }) {
  return <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true" {...props}><path d={diagonal ? 'M6 18 18 6M6 6h12v12' : 'M4 12h16m-6-6 6 6-6 6'} stroke="currentColor" strokeWidth="1.6" /></svg>;
}
function Brand() {
  return <a className="brand" href="#top" aria-label="Успех — на главную"><span className="brand-symbol" aria-hidden="true">У</span><span><strong>УСПЕХ<span className="brand-dot">.</span></strong><small>КЛУБ КИОКУШИНКАЙ КАРАТЕ</small></span></a>;
}
function Photo({ src, label, className = '', hero = false, onLoad }) {
  const [loaded, setLoaded] = useState(false);
  useEffect(() => setLoaded(false), [src]);
  return <div className={`photo ${className} ${loaded ? 'is-loaded' : ''}`}>
    <div className="photo-design" aria-hidden="true"><div className="photo-ring" /><div className="photo-cross cross-one" /><div className="photo-cross cross-two" /><span className="photo-kanji">押忍</span></div>
    <div className="photo-label"><svg width="23" height="23" viewBox="0 0 24 24" fill="none" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="1" stroke="currentColor"/><circle cx="8" cy="8" r="1.5" stroke="currentColor"/><path d="m3 17 6-6 4 4 3-3 5 5" stroke="currentColor"/></svg><span>{label}<small>МЕСТО ДЛЯ ФОТОГРАФИИ КЛУБА</small></span></div>
    <img src={src} alt={label} loading={hero ? 'eager' : 'lazy'} onLoad={() => { setLoaded(true); onLoad?.(); }} onError={() => setLoaded(false)} />
    {hero && <><div className="photo-topline"><span>USPEH / KYOKUSHIN</span><span>КРОПОТКИН, РОССИЯ</span></div><div className="hero-photo-bottom"><span>СИЛА НАЧИНАЕТСЯ<br />С ХАРАКТЕРА.</span><span className="photo-index">01 — 05</span></div></>}
  </div>;
}
function SectionHead({ number, label, children, text }) {
  return <div className="section-head"><div><p className="eyebrow"><span>{number}</span> {label}</p><h2>{children}</h2></div>{text && <p className="section-intro">{text}</p>}</div>;
}
function Header() {
  const [open, setOpen] = useState(false);
  const [dark, setDark] = useState(() => {
    try { return localStorage.getItem('uspeh-theme') === 'dark'; } catch { return false; }
  });
  useEffect(() => {
    document.documentElement.dataset.theme = dark ? 'dark' : 'light';
    try { localStorage.setItem('uspeh-theme', dark ? 'dark' : 'light'); } catch { /* storage may be unavailable */ }
  }, [dark]);
  useEffect(() => { const listener = e => { if (e.key === 'Escape') setOpen(false); }; window.addEventListener('keydown', listener); return () => window.removeEventListener('keydown', listener); }, []);
  return <header className="header"><div className="container header-inner"><Brand /><nav className={open ? 'navigation open' : 'navigation'} aria-label="Главная навигация" id="navigation">{[['#about','О клубе'],['#groups','Занятия'],['#coaches','Тренеры'],['#schedule','Расписание'],['#gallery','Жизнь клуба'],['#news','Новости'],['#contacts','Контакты']].map(([href,label]) => <a key={href} href={href} onClick={() => setOpen(false)}>{label}</a>)}</nav><a href="#signup" className="header-cta">На тренировку <Arrow diagonal /></a><button type="button" className="theme-toggle" onClick={() => setDark(value => !value)} aria-label={dark ? 'Включить светлую тему' : 'Включить чёрную тему'} aria-pressed={dark}><span aria-hidden="true">{dark ? '☼' : '◐'}</span><span className="theme-toggle-label">{dark ? 'Светлая' : 'Чёрная'}</span></button><button className="menu-toggle" onClick={() => setOpen(!open)} aria-expanded={open} aria-controls="navigation" aria-label={open ? 'Закрыть меню' : 'Открыть меню'}>{open ? '×' : <><span /><span /></>}</button></div></header>;
}
function Signup() {
  const [values, setValues] = useState({ name: '', age: '', phone: '', comment: '', consent: false });
  const [errors, setErrors] = useState({});
  const [delivery, setDelivery] = useState('loading');
  const [status, setStatus] = useState('');
  const [busy, setBusy] = useState(false);
  const [sms, setSms] = useState('');
  const formRef = useRef(null);
  const [privacy, setPrivacy] = useState(false);
  useEffect(() => { fetch('/api/config').then(r => r.ok ? r.json() : Promise.reject()).then(d => setDelivery(d.delivery)).catch(() => setDelivery('sms')); }, []);
  function update(e) { setValues(v => ({ ...v, [e.target.name]: e.target.type === 'checkbox' ? e.target.checked : e.target.value })); setSms(''); setStatus(''); }
  async function submit(e) {
    e.preventDefault();
    const result = validateApplication(values);
    setErrors(result.errors);
    if (Object.keys(result.errors).length) { formRef.current.elements[Object.keys(result.errors)[0]]?.focus(); return; }
    if (delivery !== 'telegram') {
      const delimiter = /iPhone|iPad|iPod/.test(navigator.userAgent) ? '&' : '?';
      setSms(`sms:${club.phoneLink}${delimiter}body=${encodeURIComponent(applicationText(result.value))}`);
      setStatus('Текст заявки готов. Нажмите «Открыть SMS» и отправьте сообщение в приложении телефона. До этого заявка не отправлена.');
      return;
    }
    setBusy(true); setStatus('');
    try {
      const response = await fetch('/api/applications', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(values) });
      const data = await response.json();
      if (!response.ok) { if (data.errors) setErrors(data.errors); throw new Error(data.message || 'Проверьте поля формы.'); }
      setStatus('Заявка доставлена в Telegram клуба. Дождитесь подтверждения времени тренировки.');
      setValues({ name: '', age: '', phone: '', comment: '', consent: false });
    } catch (error) { setStatus(error.message || 'Нет соединения. Позвоните в клуб.'); }
    finally { setBusy(false); }
  }
  const field = (name, label, props = {}) => <label className={`field ${errors[name] ? 'has-error' : ''}`}><span>{label}</span><input name={name} value={values[name]} onChange={update} aria-invalid={!!errors[name]} aria-describedby={errors[name] ? `${name}-error` : undefined} {...props} />{errors[name] && <small id={`${name}-error`} className="error">{errors[name]}</small>}</label>;
  return <section id="signup" className="signup section"><div className="container signup-grid"><div className="signup-copy"><p className="eyebrow"><span>08</span> ТВОЙ ПЕРВЫЙ ШАГ</p><h2>СДЕЛАЙ ПЕРВЫЙ<br />ШАГ <span>НА ТАТАМИ.</span></h2><p>Запишись на пробную тренировку и познакомься с киокушинкай карате.</p><a className="signup-phone" href={`tel:${club.phoneLink}`}>{club.phone} <Arrow diagonal /></a><a className="text-link" href={club.telegram} target="_blank" rel="noreferrer">Канал федерации в Telegram <Arrow diagonal /></a><div className="signup-note"><span>↳</span><p>Не знаешь, с чего начать?<br />Позвони — обсудим возраст, подготовку и первое занятие.</p></div></div>
    <form ref={formRef} onSubmit={submit} noValidate className="signup-form"><div className="form-row">{field('name', 'Имя', { placeholder: 'Как к вам обращаться', autoComplete: 'given-name', required: true, maxLength: 80 })}{field('age', 'Возраст спортсмена', { placeholder: 'Полных лет', inputMode: 'numeric', required: true, maxLength: 2 })}</div>{field('phone', 'Номер телефона', { placeholder: '+7 (___) ___-__-__', type: 'tel', autoComplete: 'tel', required: true, maxLength: 25 })}<label className="field"><span>Комментарий <em>необязательно</em></span><textarea name="comment" value={values.comment} onChange={update} placeholder="Что нам стоит знать перед знакомством?" rows="2" maxLength="1000" /></label><label className="consent"><input type="checkbox" name="consent" checked={values.consent} onChange={update} aria-describedby={errors.consent ? 'consent-error' : undefined} /><span>Согласен на передачу указанных данных для связи по поводу тренировки. Для ребёнка заявку заполняет родитель или законный представитель.</span></label>{errors.consent && <span className="error" id="consent-error">{errors.consent}</span>}<button className="privacy-button" type="button" onClick={() => setPrivacy(!privacy)} aria-expanded={privacy}>Как используются данные</button>{privacy && <p className="privacy-info">Данные нужны только для обсуждения пробной тренировки. В режиме SMS они остаются в браузере до отправки вами сообщения. При подключённом Telegram-боте данные передаются через сервер в закрытый чат клуба. Сайт не сохраняет заявки в базе и не использует рекламные cookie. Не указывайте сведения о здоровье. Для уточнения обработки и удаления сообщения свяжитесь с клубом по указанному телефону.</p>}<button className="button red form-submit" disabled={busy || delivery === 'loading'}>{busy ? 'Отправляем…' : 'Записаться на тренировку'}<Arrow /></button><p className="delivery-note">{delivery === 'telegram' ? 'Заявка будет отправлена в Telegram клуба.' : delivery === 'loading' ? 'Проверяем способ связи…' : 'Без автоматической отправки: подготовим SMS на номер клуба. Отправка — в приложении телефона, по тарифу оператора.'}</p><div role="status" aria-live="polite" className="form-status">{status}</div>{sms && <a className="button sms-link" href={sms}>Открыть SMS <Arrow diagonal /></a>}</form>
  </div></section>;
}
function Gallery() {
  const [active, setActive] = useState(null);
  const [available, setAvailable] = useState({});
  const dialog = useRef(null);
  const trigger = useRef(null);
  function open(index, event) { trigger.current = event.currentTarget; setActive(index); dialog.current.showModal(); }
  function close() { dialog.current.close(); setActive(null); trigger.current?.focus(); }
  function move(step) { const indices = gallery.map((_, i) => i).filter(i => available[i]); const index = indices.indexOf(active); setActive(indices[(index + step + indices.length) % indices.length]); }
  return <section id="gallery" className="section gallery-section"><div className="container"><SectionHead number="04" label="ЖИЗНЬ КЛУБА" text="За каждым движением — работа. За каждым шагом вперёд — поддержка команды.">НЕ ТОЛЬКО СПОРТ.<br /><span className="muted-heading">ЧАСТЬ ЖИЗНИ.</span></SectionHead><div className="gallery-grid">{gallery.map((item,i) => <figure key={item.id} className={`gallery-item gallery-${i}`}><button disabled={!available[i]} onClick={e => open(i,e)} aria-label={`Увеличить: ${item.label}`}><Photo src={item.image} label={item.placeholder} onLoad={() => setAvailable(v => ({ ...v, [i]: true }))} /><span className="gallery-expand" aria-hidden="true"><Arrow diagonal /></span></button><figcaption><span>{item.tag}</span><span>{item.label}</span></figcaption></figure>)}</div><p className="gallery-footnote">Настоящие моменты клуба. Фотографии скоро появятся здесь.</p></div><dialog ref={dialog} className="lightbox" onCancel={e => { e.preventDefault(); close(); }} onClick={e => { if (e.target === dialog.current) close(); }} onKeyDown={e => { if (e.key === 'ArrowRight') move(1); if (e.key === 'ArrowLeft') move(-1); }} aria-label="Просмотр фотографий"><button className="lightbox-close" autoFocus onClick={close} aria-label="Закрыть фотографию">×</button>{active !== null && <div className="lightbox-content"><img src={gallery[active].image} alt={gallery[active].label} /><div><button onClick={() => move(-1)} aria-label="Предыдущая фотография">←</button><p>{gallery[active].label}</p><button onClick={() => move(1)} aria-label="Следующая фотография">→</button></div></div>}</dialog></section>;
}
function App() {
  return <><a className="skip-link" href="#main">Перейти к содержимому</a><Header /><main id="main"><section id="top" className="hero container"><div className="hero-content"><p className="eyebrow hero-eyebrow"><span className="status-dot" /> КРОПОТКИН · КРАСНОДАРСКИЙ КРАЙ</p><h1>КИОКУШИНКАЙ<br />КАРАТЕ<br /><span>В КРОПОТКИНЕ</span><span className="heading-period">.</span></h1><p className="hero-description">Клуб «Успех» — место, где формируются<br className="desktop-break" /> дисциплина, уверенность и характер.</p><div className="hero-actions"><a className="button red" href="#signup">На пробную тренировку <Arrow diagonal /></a><a className="hero-about" href="#about">О клубе <span>↓</span></a></div><div className="hero-details"><span><b>5+</b> НАБОР ДЕТЕЙ ОТ 5 ЛЕТ</span><span className="hero-details-rule" /><span>ПЕРВЫЙ ШАГ —<br />ПРОБНАЯ ТРЕНИРОВКА</span></div></div><div className="hero-visual"><Sisyphus /><div className="hero-vertical">ДИСЦИПЛИНА / ХАРАКТЕР / УВАЖЕНИЕ</div><div className="hero-caption"><span>ПУТЬ К ПОБЕДЕ НАЧИНАЕТСЯ С СЕБЯ</span><span>道</span></div></div></section>
    <div className="values-strip"><div className="container"><span>ДИСЦИПЛИНА</span><i /><span>ХАРАКТЕР</span><i /><span>УВАЖЕНИЕ</span><i /><span>ПУТЬ К ПОБЕДЕ</span><i /></div></div>
    <section id="about" className="section about-section container"><div className="about-left"><p className="eyebrow"><span>01</span> О КЛУБЕ</p><h2>СИЛЬНЕЕ ТЕЛОМ.<br />КРЕПЧЕ <span className="red-text">ДУХОМ.</span></h2><p className="about-lead">«Успех» — клуб киокушинкай карате в Кропоткине. Здесь спорт начинается с уважения: к тренеру, к партнёру и к собственной работе.</p><p className="body-copy">Карате — это не только техника ударов. Это умение собраться, услышать другого и не бросить начатое. Шаг за шагом, от простого движения к осознанной практике.</p><a href="#karate" className="text-link dark-link">Ближе познакомиться с киокушинкай <Arrow diagonal /></a></div><div className="principles">{[['01','Дисциплина и уважение','Правила зала учат вниманию и ответственности — перед собой и теми, кто рядом.'],['02','Физическое развитие','Координация, выносливость и сила развиваются вместе с техникой движения.'],['03','Характер и команда','Работать над собой, поддерживать партнёра, справляться с трудностями.']].map(([n,title,text]) => <article key={n}><span>{n}</span><div><h3>{title}</h3><p>{text}</p></div><Arrow diagonal /></article>)}</div></section>
    <section id="groups" className="section groups-section"><div className="container"><SectionHead number="02" label="ЗАНЯТИЯ" text="У каждого возраста — свой темп. Подходящую группу и условия занятий обсудим при записи.">У КАЖДОГО —<br />СВОЙ ПЕРВЫЙ ШАГ.</SectionHead><div className="groups-grid">{[['01','ДЕТИ','ОТ 5 ЛЕТ','Учиться слушать, управлять движением и работать вместе. Знакомство со спортом — постепенно.','Набор от 5 лет подтверждён'],['02','ПОДРОСТКИ','ВОЗРАСТ УТОЧНЯЕТСЯ','Сосредоточенность, физическая подготовка и осознанная работа над собой.','Наличие группы уточните'],['03','ВЗРОСЛЫЕ','УСЛОВИЯ УТОЧНЯЮТСЯ','Возможность начать новый путь и познакомиться с киокушинкай карате.','Наличие группы уточните']].map(([n,title,age,text,note]) => <article className="group" key={n}><div className="group-top"><span>{n}</span><Arrow diagonal /></div><p className="group-age">{age}</p><h3>{title}</h3><p>{text}</p><div className="group-bottom"><span className={n === '01' ? 'confirmed' : ''}>{note}</span><a href="#signup" aria-label={`Узнать о занятиях: ${title}`}>Обсудить занятия <Arrow /></a></div></article>)}</div></div></section>
    <section id="coaches" className="section container"><SectionHead number="03" label="НАШИ ТРЕНЕРЫ" text="Тренер помогает понять технику, найти свой темп и двигаться дальше. Информацию о составе клуба мы публикуем после подтверждения.">РЯДОМ.<br />НА КАЖДОМ ЭТАПЕ.</SectionHead>{club.trainers.length ? <div className="coaches-grid">{club.trainers.map(coach => <article className="coach" key={coach.id}><Photo src={coach.image} label={`Фото тренера: ${coach.name}`} /><h3>{coach.name}</h3><p className="coach-rank">{coach.role || 'Звание уточняется'}</p><p>{coach.description || 'Информация о тренере будет добавлена клубом.'}</p></article>)}</div> : <div className="coach-pending"><div className="coach-pending-icon" aria-hidden="true"><span /><span /><span /></div><div><h3>Знакомство с тренерским составом — скоро</h3><p>Готовим фотографии и подтверждённую информацию обо всех тренерах. Кто ведёт занятия в подходящей группе, можно узнать при записи.</p></div><a className="text-link dark-link" href={`tel:${club.phoneLink}`}>Уточнить у клуба <Arrow diagonal /></a></div>}</section>
    <Schedule />
    <WarriorPath Photo={Photo} />
    <Gallery />
    <VkNews />
    <section id="karate" className="section karate-section"><div className="container karate-grid"><div><p className="eyebrow"><span>06</span> ЗНАКОМСТВО С КИОКУШИНКАЙ</p><h2>НЕ ПРОСТО<br />УМЕТЬ УДАРИТЬ.<br /><span>УМЕТЬ ВЛАДЕТЬ<br />СОБОЙ.</span></h2><div className="karate-seal" aria-hidden="true">極<span>KYOKUSHIN / КИОКУШИНКАЙ</span></div></div><div className="karate-copy"><p className="karate-lead">Киокушинкай — направление японского карате, в котором работа над техникой неотделима от работы над характером.</p><p>Тренировка обычно объединяет разминку, общую физическую подготовку, изучение базовых движений и практику с партнёром. Конкретную нагрузку и формат выбирает тренер с учётом возраста и подготовки.</p><div className="karate-step"><span>01 / ОСНОВА</span><h3>Сначала — научиться двигаться</h3><p>Стойки, равновесие, координация и простые технические действия. Сложность растёт постепенно.</p></div><div className="karate-step"><span>02 / ПРАКТИКА</span><h3>Работать с партнёром, а не против него</h3><p>Внимание, контроль и соблюдение правил помогают учиться вместе. Уважение — часть каждой тренировки.</p></div><div className="karate-step"><span>03 / РАЗВИТИЕ</span><h3>Сравнивать себя с собой вчера</h3><p>Регулярная практика развивает выносливость и терпение. Аттестации и соревнования могут становиться следующими этапами пути.</p></div></div></div></section>
    <section id="faq" className="section container faq-section"><div><p className="eyebrow"><span>07</span> ВОПРОСЫ И ОТВЕТЫ</p><h2>ПЕРЕД ПЕРВОЙ<br />ТРЕНИРОВКОЙ.</h2><p>Всё начинается с простых вопросов.<br />Если не нашли ответ — <a href={`tel:${club.phoneLink}`}>позвоните нам</a>.</p></div><div className="faq-list">{faqs.map(([q,a],i) => <details key={q}><summary><span className="faq-number">0{i+1}</span><h3>{q}</h3><span className="faq-plus" aria-hidden="true" /></summary><p>{a}</p></details>)}</div></section>
    <Signup />
    <ScrollReveals />
    <section id="contacts" className="section container contacts-section"><div><p className="eyebrow"><span>09</span> КОНТАКТЫ</p><h2>УВИДИМСЯ<br />В <span className="red-text">ЗАЛЕ.</span></h2><p>Спортивный клуб «Успех»<br />Киокушинкай карате · Кропоткин</p></div><div className="contacts-details"><div><span>СВЯЗАТЬСЯ С КЛУБОМ</span><a className="contact-phone" href={`tel:${club.phoneLink}`}>{club.phone} <Arrow diagonal /></a><a href={club.telegram} target="_blank" rel="noreferrer">Telegram федерации <Arrow diagonal /></a></div><div className="contact-bottom"><div><span>АДРЕС ЗАЛА</span><p>{club.address || 'Кропоткин. Точный адрес уточните при записи.'}</p></div><div><span>РАСПИСАНИЕ</span><p>{club.schedule || 'Время занятий уточните по телефону.'}</p></div></div></div></section>
  </main><footer className="footer"><div className="container footer-main"><Brand /><p>ДИСЦИПЛИНА. ХАРАКТЕР. УВАЖЕНИЕ.</p><a href="#top">Наверх ↑</a></div><div className="container footer-bottom"><span>© {new Date().getFullYear()} Спортивный клуб «Успех»</span><span>Кропоткин, Краснодарский край</span><a href="#signup">Информация о передаче данных</a></div></footer></>;
}

createRoot(document.getElementById('root')).render(<App />);

