'use client';

import { useState, useEffect, useRef, useCallback } from 'react';

/* ───────── animated counter hook ───────── */
function useCounter(end: number, duration = 2000, start = false) {
  const [count, setCount] = useState(0);
  useEffect(() => {
    if (!start) return;
    let startTime: number | null = null;
    let raf: number;
    const step = (ts: number) => {
      if (!startTime) startTime = ts;
      const progress = Math.min((ts - startTime) / duration, 1);
      setCount(Math.floor(progress * end));
      if (progress < 1) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [end, duration, start]);
  return count;
}

/* ───────── intersection observer hook ───────── */
function useInView(threshold = 0.2) {
  const ref = useRef<HTMLDivElement>(null);
  const [inView, setInView] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const obs = new IntersectionObserver(
      ([e]) => { if (e.isIntersecting) { setInView(true); obs.disconnect(); } },
      { threshold }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, [threshold]);
  return { ref, inView };
}

/* ───────── slide‑in wrapper ───────── */
function SlideIn({ children, direction = 'left', className = '' }: { children: React.ReactNode; direction?: 'left' | 'right'; className?: string }) {
  const { ref, inView } = useInView(0.15);
  const translate = direction === 'left' ? '-60px' : '60px';
  return (
    <div
      ref={ref}
      className={className}
      style={{
        opacity: inView ? 1 : 0,
        transform: inView ? 'translateX(0)' : `translateX(${translate})`,
        transition: 'opacity 0.7s cubic-bezier(.22,1,.36,1), transform 0.7s cubic-bezier(.22,1,.36,1)',
      }}
    >
      {children}
    </div>
  );
}

/* ───────── circular progress ring ───────── */
function ProgressRing({ percent, label, sub, delay = 0 }: { percent: number; label: string; sub: string; delay?: number }) {
  const { ref, inView } = useInView(0.3);
  const r = 54;
  const c = 2 * Math.PI * r;
  return (
    <div ref={ref} className="flex flex-col items-center gap-3">
      <svg width="130" height="130" viewBox="0 0 120 120">
        <circle cx="60" cy="60" r={r} fill="none" stroke="#1e293b" strokeWidth="8" />
        <circle
          cx="60" cy="60" r={r}
          fill="none" stroke="url(#goldGrad)" strokeWidth="8"
          strokeLinecap="round"
          strokeDasharray={c}
          strokeDashoffset={inView ? c - (percent / 100) * c : c}
          style={{
            transition: `stroke-dashoffset 1.4s cubic-bezier(.22,1,.36,1) ${delay}ms`,
            transform: 'rotate(-90deg)',
            transformOrigin: '50% 50%',
          }}
        />
        <defs>
          <linearGradient id="goldGrad" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#f59e0b" />
            <stop offset="100%" stopColor="#d97706" />
          </linearGradient>
        </defs>
        <text x="60" y="62" textAnchor="middle" dominantBaseline="middle" fill="#f5f5f5" fontSize="22" fontWeight="700">
          {percent}%
        </text>
      </svg>
      <h4 className="text-white font-semibold text-lg text-center">{label}</h4>
      <p className="text-slate-400 text-sm text-center max-w-[180px]">{sub}</p>
    </div>
  );
}

/* ═══════════════════════ MAIN PAGE ═══════════════════════ */
export default function IntegrityAstana() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [openFaq, setOpenFaq] = useState<number | null>(null);

  /* stats counters */
  const statsRef = useRef<HTMLDivElement>(null);
  const [statsVisible, setStatsVisible] = useState(false);
  useEffect(() => {
    const el = statsRef.current;
    if (!el) return;
    const obs = new IntersectionObserver(
      ([e]) => { if (e.isIntersecting) { setStatsVisible(true); obs.disconnect(); } },
      { threshold: 0.25 }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, []);

  const c1 = useCounter(7, 1800, statsVisible);
  const c2 = useCounter(30, 2000, statsVisible);
  const c3 = useCounter(2000, 2200, statsVisible);
  const c4 = useCounter(7, 1600, statsVisible);

  /* bar chart */
  const { ref: barRef, inView: barInView } = useInView(0.25);

  const bars = [
    { label: '2019', value: 35 },
    { label: '2020', value: 45 },
    { label: '2021', value: 55 },
    { label: '2022', value: 63 },
    { label: '2023', value: 72 },
    { label: '2024', value: 80 },
  ];

  /* timeline */
  const milestones = [
    { year: '2018', text: 'Регистрация ЧУ «INTEGRITY ASTANA» 16 ноября 2018 года в Астане' },
    { year: '2019', text: 'Начало работы по продвижению метода «Integrity check» для проверки чиновников' },
    { year: '2020', text: 'Запуск инициативы по открытости государственных бюджетов для населения' },
    { year: '2021', text: 'Развитие общественного контроля государственных закупок' },
    { year: '2023', text: 'Активное участие руководителя в общественном совете столицы' },
    { year: '2025', text: 'Расширение деятельности по формированию добросовестности и целостного мышления' },
  ];

  /* faq */
  const faqs = [
    { q: 'Чем занимается ЧУ «INTEGRITY ASTANA»?', a: 'Некоммерческая организация, зарегистрированная 16 ноября 2018 года, занимается формированием добросовестности и целостного мышления, обеспечением прозрачности бюджетного процесса, общественным контролем государственных закупок и продвижением метода «Integrity check».' },
    { q: 'Что такое метод «Integrity check»?', a: '«Integrity check» — это метод проверки чиновников на коррупционную устойчивость. Организация продвигает внедрение данного инструмента как превентивной меры борьбы с коррупцией в государственных органах.' },
    { q: 'Кто руководит организацией?', a: 'Руководитель — Нургалиев Жанат Серикович, общественный активист и член общественного совета столицы.' },
    { q: 'Как организация работает с государственными бюджетами?', a: 'ЧУ «INTEGRITY ASTANA» добивается публикации государственных бюджетов в открытом доступе в удобном и понятном формате для населения, чтобы каждый гражданин мог контролировать расходование средств.' },
    { q: 'Как связаться с организацией?', a: 'Вы можете связаться по телефону +7 777 390 5925 или +7 702 777 1685, написать на email integrity.astana@gmail.com, или посетить офис по адресу: ул. Ауэзова, 19, офис 10, Астана. Сайт: integrityastana.kz' },
  ];

  /* services/process steps */
  const steps = [
    { num: '01', title: 'Integrity Check', desc: 'Продвижение метода «Integrity check» для проверки чиновников на коррупционную устойчивость — инструмент превентивной борьбы с коррупцией.' },
    { num: '02', title: 'Прозрачность бюджетов', desc: 'Работа по публикации государственных бюджетов в открытом доступе в удобном и понятном формате для населения.' },
    { num: '03', title: 'Общественный контроль закупок', desc: 'Мониторинг и общественный контроль государственных закупок для обеспечения справедливости и прозрачности процессов.' },
    { num: '04', title: 'Формирование добросовестности', desc: 'Деятельность по формированию добросовестности и целостного мышления в государственном и частном секторах.' },
    { num: '05', title: 'Работа с общественным советом', desc: 'Участие в общественном совете столицы и продвижение инициатив по подотчётности государственных органов.' },
    { num: '06', title: 'Гражданское просвещение', desc: 'Информирование населения о правах на доступ к бюджетной информации и механизмах общественного контроля.' },
  ];

  const [activeStep, setActiveStep] = useState(0);

  return (
    <div className="min-h-screen bg-[#0b1120] text-white" style={{ fontFamily: "'Inter', system-ui, -apple-system, sans-serif" }}>

      {/* ═══ INLINE KEYFRAMES ═══ */}
      <style>{`
        @keyframes gridPulse {
          0%, 100% { opacity: .25 }
          50% { opacity: .6 }
        }
        @keyframes lineFlow {
          0% { stroke-dashoffset: 40 }
          100% { stroke-dashoffset: 0 }
        }
        @keyframes shieldGlow {
          0%, 100% { filter: drop-shadow(0 0 12px rgba(245,158,11,.3)) }
          50% { filter: drop-shadow(0 0 28px rgba(245,158,11,.65)) }
        }
        @keyframes shimmer {
          0% { background-position: -200% 0 }
          100% { background-position: 200% 0 }
        }
        @keyframes dotPulse {
          0%,100% { transform: scale(1); opacity:.6 }
          50% { transform: scale(1.6); opacity:1 }
        }
        @keyframes fadeUp {
          from { opacity:0; transform: translateY(24px) }
          to { opacity:1; transform: translateY(0) }
        }
        @keyframes barGrow {
          from { height: 0 }
        }
        .shimmer-card {
          position: relative;
          overflow: hidden;
        }
        .shimmer-card::after {
          content: '';
          position: absolute;
          inset: 0;
          background: linear-gradient(
            115deg,
            transparent 30%,
            rgba(245,158,11,.07) 45%,
            rgba(245,158,11,.13) 50%,
            rgba(245,158,11,.07) 55%,
            transparent 70%
          );
          background-size: 200% 100%;
          opacity: 0;
          transition: opacity .4s;
          pointer-events: none;
        }
        .shimmer-card:hover::after {
          opacity: 1;
          animation: shimmer 1.5s linear infinite;
        }
        .nav-link { position: relative }
        .nav-link::after {
          content: '';
          position: absolute;
          bottom: -2px;
          left: 0;
          width: 0;
          height: 2px;
          background: #f59e0b;
          transition: width .3s;
        }
        .nav-link:hover::after { width: 100% }
      `}</style>

      {/* ═══ NAV ═══ */}
      <nav className="fixed top-0 left-0 right-0 z-50" style={{ background: 'rgba(11,17,32,.85)', backdropFilter: 'blur(12px)', borderBottom: '1px solid rgba(255,255,255,.06)' }}>
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
          <a href="#" className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-lg flex items-center justify-center" style={{ background: 'linear-gradient(135deg, #f59e0b, #d97706)' }}>
              <span className="text-xs font-black text-slate-900 tracking-tight">IA</span>
            </div>
            <span className="font-bold tracking-wider text-sm uppercase">Integrity Astana</span>
          </a>
          <div className="hidden md:flex gap-8 text-sm text-slate-400">
            {['О нас', 'Услуги', 'Ценности', 'Аналитика', 'FAQ', 'Контакты'].map((t, i) => (
              <a key={t} href={`#${['about','services','values','data','faq','contact'][i]}`} className="nav-link hover:text-amber-400 transition-colors">{t}</a>
            ))}
          </div>
          <button className="md:hidden text-slate-300" onClick={() => setMenuOpen(!menuOpen)} aria-label="Меню">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d={menuOpen ? 'M6 6l12 12M6 18L18 6' : 'M4 7h16M4 12h16M4 17h16'} /></svg>
          </button>
        </div>
        {menuOpen && (
          <div className="md:hidden px-6 pb-4 flex flex-col gap-3 text-sm text-slate-300">
            {['О нас', 'Услуги', 'Ценности', 'Аналитика', 'FAQ', 'Контакты'].map((t, i) => (
              <a key={t} href={`#${['about','services','values','data','faq','contact'][i]}`} onClick={() => setMenuOpen(false)} className="hover:text-amber-400 transition-colors py-1">{t}</a>
            ))}
          </div>
        )}
      </nav>

      {/* ═══ HERO ═══ */}
      <section className="relative pt-24 overflow-hidden" style={{ minHeight: '100vh', display: 'flex', alignItems: 'center' }}>
        {/* Grid pattern background */}
        <div className="absolute inset-0" style={{ overflow: 'hidden' }}>
          <svg className="absolute inset-0 w-full h-full" xmlns="http://www.w3.org/2000/svg">
            {/* dots */}
            {Array.from({ length: 20 }).map((_, row) =>
              Array.from({ length: 25 }).map((_, col) => (
                <circle
                  key={`${row}-${col}`}
                  cx={`${col * 4 + 2}%`}
                  cy={`${row * 5 + 2.5}%`}
                  r="1.2"
                  fill="#f59e0b"
                  style={{ animation: `gridPulse ${2 + ((row + col) % 4) * 0.8}s ease-in-out ${((row * 3 + col * 2) % 10) * 0.3}s infinite` }}
                />
              ))
            )}
            {/* connecting lines */}
            {Array.from({ length: 35 }).map((_, i) => {
              const x1 = ((i * 7 + 3) % 25) * 4 + 2;
              const y1 = ((i * 3 + 1) % 20) * 5 + 2.5;
              const x2 = (((i * 7 + 3) % 25 + 1) % 25) * 4 + 2;
              const y2 = (((i * 3 + 1) % 20 + 1) % 20) * 5 + 2.5;
              return (
                <line
                  key={`l${i}`}
                  x1={`${x1}%`} y1={`${y1}%`}
                  x2={`${x2}%`} y2={`${y2}%`}
                  stroke="#f59e0b"
                  strokeWidth="0.5"
                  strokeOpacity="0.15"
                  strokeDasharray="4 4"
                  style={{ animation: `lineFlow ${3 + (i % 3)}s linear ${(i % 5) * 0.6}s infinite` }}
                />
              );
            })}
          </svg>
          {/* radial overlay */}
          <div className="absolute inset-0" style={{ background: 'radial-gradient(ellipse at 30% 50%, rgba(11,17,32,.4) 0%, rgba(11,17,32,.92) 70%)' }} />
        </div>

        <div className="relative z-10 max-w-7xl mx-auto px-6 w-full">
          <div className="grid md:grid-cols-2 gap-16 items-center">
            <div style={{ animation: 'fadeUp .9s cubic-bezier(.22,1,.36,1) both' }}>
              <div className="inline-block px-4 py-1.5 rounded-full text-xs tracking-widest uppercase mb-8" style={{ border: '1px solid rgba(245,158,11,.35)', color: '#f59e0b' }}>
                Некоммерческая организация
              </div>
              <h1 className="text-4xl md:text-6xl font-extrabold leading-[1.1] mb-6 tracking-tight">
                Честность.<br />Прозрачность.<br />
                <span style={{ background: 'linear-gradient(90deg,#f59e0b,#fbbf24)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>Ответственность.</span>
              </h1>
              <p className="text-slate-400 text-lg leading-relaxed mb-10 max-w-lg">
                ЧУ «INTEGRITY ASTANA» — некоммерческая организация в Астане, зарегистрированная 16 ноября 2018 года.
                Мы работаем над формированием добросовестности, прозрачностью бюджетного процесса и общественным контролем государственных закупок.
              </p>
              <div className="flex flex-wrap gap-4">
                <a href="#services" className="inline-block px-8 py-3.5 rounded-lg font-semibold text-sm text-slate-900 transition-transform hover:scale-105" style={{ background: 'linear-gradient(135deg,#f59e0b,#d97706)' }}>
                  Наша деятельность
                </a>
                <a href="#contact" className="inline-block px-8 py-3.5 rounded-lg font-semibold text-sm text-slate-200 border border-slate-600 hover:border-amber-500/50 transition">
                  Связаться
                </a>
              </div>
            </div>

            {/* Animated Shield */}
            <div className="hidden md:flex justify-center" style={{ animation: 'fadeUp 1.1s cubic-bezier(.22,1,.36,1) .2s both' }}>
              <div style={{ animation: 'shieldGlow 3s ease-in-out infinite' }}>
                <svg width="260" height="310" viewBox="0 0 260 310" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <defs>
                    <linearGradient id="shGrad" x1="0" y1="0" x2="260" y2="310">
                      <stop offset="0%" stopColor="#f59e0b" stopOpacity=".9" />
                      <stop offset="100%" stopColor="#92400e" stopOpacity=".7" />
                    </linearGradient>
                  </defs>
                  {/* shield body */}
                  <path d="M130 10 L240 60 L240 160 C240 230 190 280 130 300 C70 280 20 230 20 160 L20 60 Z"
                    fill="none" stroke="url(#shGrad)" strokeWidth="3" />
                  <path d="M130 30 L225 72 L225 158 C225 220 180 264 130 282 C80 264 35 220 35 158 L35 72 Z"
                    fill="rgba(245,158,11,.06)" stroke="url(#shGrad)" strokeWidth="1" strokeOpacity=".4" />
                  {/* checkmark */}
                  <path d="M85 155 L115 185 L178 122" stroke="#f59e0b" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" fill="none" />
                  {/* inner lines */}
                  <path d="M130 80 L130 120" stroke="#f59e0b" strokeWidth="1.5" strokeOpacity=".3" />
                  <circle cx="130" cy="125" r="3" fill="#f59e0b" fillOpacity=".3" />
                  <path d="M75 210 L185 210" stroke="#f59e0b" strokeWidth="1" strokeOpacity=".2" />
                  <text x="130" y="240" textAnchor="middle" fill="#f59e0b" fontSize="13" fontWeight="600" opacity=".6">INTEGRITY</text>
                </svg>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ═══ STATS ═══ */}
      <section ref={statsRef} className="relative z-10 -mt-2" style={{ background: 'linear-gradient(180deg, #0b1120 0%, #0f172a 100%)' }}>
        <div className="max-w-6xl mx-auto px-6 py-20">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            {[
              { value: c1, suffix: '+', label: 'Лет работы с 2018 года' },
              { value: c2, suffix: '+', label: 'Партнёрских организаций' },
              { value: c3.toLocaleString('ru-RU'), suffix: '+', label: 'Участников мероприятий' },
              { value: c4, suffix: '', label: 'Направлений деятельности' },
            ].map((s, i) => (
              <div key={i} className="text-center shimmer-card rounded-2xl p-6" style={{ background: 'rgba(255,255,255,.03)', border: '1px solid rgba(255,255,255,.06)' }}>
                <div className="text-4xl md:text-5xl font-extrabold mb-2" style={{ background: 'linear-gradient(135deg,#f59e0b,#fbbf24)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
                  {s.value}{s.suffix}
                </div>
                <div className="text-slate-400 text-sm">{s.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ═══ ABOUT ═══ */}
      <section id="about" className="py-24" style={{ background: '#0f172a' }}>
        <div className="max-w-7xl mx-auto px-6">
          <div className="grid md:grid-cols-2 gap-16 items-center">
            <SlideIn direction="left">
              <div className="inline-block px-3 py-1 rounded text-xs tracking-widest uppercase mb-6" style={{ color: '#f59e0b', border: '1px solid rgba(245,158,11,.25)' }}>
                Об организации
              </div>
              <h2 className="text-3xl md:text-4xl font-extrabold mb-6 leading-tight">
                Формируем культуру <span style={{ color: '#f59e0b' }}>добросовестности</span>
              </h2>
              <div className="space-y-4 text-slate-400 leading-relaxed">
                <p>
                  ЧУ «INTEGRITY ASTANA» — некоммерческая организация, зарегистрированная 16 ноября 2018 года в Астане.
                  Руководитель — Нургалиев Жанат Серикович, общественный активист и член общественного совета столицы.
                  Организация работает в области формирования добросовестности и целостного мышления в обществе.
                </p>
                <p>
                  Мы продвигаем метод «Integrity check» для проверки чиновников на коррупционную устойчивость
                  и добиваемся публикации государственных бюджетов в открытом доступе в удобном и понятном формате для населения.
                </p>
              </div>
            </SlideIn>
            <SlideIn direction="right">
              <div className="grid grid-cols-2 gap-4">
                {[
                  { icon: '⚖', title: 'Integrity Check', desc: 'Проверка чиновников на коррупционную устойчивость' },
                  { icon: '📊', title: 'Открытые бюджеты', desc: 'Публикация госбюджетов в понятном формате' },
                  { icon: '🤝', title: 'Общественный контроль', desc: 'Мониторинг государственных закупок' },
                  { icon: '🌐', title: 'Добросовестность', desc: 'Формирование целостного мышления в обществе' },
                ].map((c) => (
                  <div key={c.title} className="shimmer-card rounded-xl p-5" style={{ background: 'rgba(255,255,255,.03)', border: '1px solid rgba(255,255,255,.06)' }}>
                    <div className="text-2xl mb-3">{c.icon}</div>
                    <h4 className="font-semibold text-white text-sm mb-1">{c.title}</h4>
                    <p className="text-slate-500 text-xs">{c.desc}</p>
                  </div>
                ))}
              </div>
            </SlideIn>
          </div>
        </div>
      </section>

      {/* ═══ SERVICES — Interactive Process Steps ═══ */}
      <section id="services" className="py-24" style={{ background: '#0b1120' }}>
        <div className="max-w-7xl mx-auto px-6">
          <SlideIn direction="left" className="mb-16">
            <div className="inline-block px-3 py-1 rounded text-xs tracking-widest uppercase mb-4" style={{ color: '#f59e0b', border: '1px solid rgba(245,158,11,.25)' }}>
              Направления
            </div>
            <h2 className="text-3xl md:text-4xl font-extrabold">Наша методология</h2>
          </SlideIn>

          <div className="grid md:grid-cols-[280px_1fr] gap-12">
            {/* left — step selector */}
            <div className="relative">
              {/* vertical line */}
              <div className="absolute left-[15px] top-0 bottom-0 w-[2px]" style={{ background: 'rgba(255,255,255,.06)' }}>
                <div
                  className="w-full rounded-full transition-all duration-500"
                  style={{
                    background: 'linear-gradient(180deg,#f59e0b,#d97706)',
                    height: `${((activeStep + 1) / steps.length) * 100}%`,
                  }}
                />
              </div>
              <div className="relative flex flex-col gap-1">
                {steps.map((s, i) => (
                  <button
                    key={s.num}
                    onClick={() => setActiveStep(i)}
                    className="flex items-center gap-4 text-left py-3 px-1 transition-colors"
                  >
                    <div
                      className="w-[30px] h-[30px] rounded-full flex items-center justify-center text-xs font-bold shrink-0 transition-all duration-300"
                      style={{
                        background: activeStep === i ? 'linear-gradient(135deg,#f59e0b,#d97706)' : 'rgba(255,255,255,.06)',
                        color: activeStep === i ? '#0b1120' : '#64748b',
                        boxShadow: activeStep === i ? '0 0 16px rgba(245,158,11,.35)' : 'none',
                      }}
                    >
                      {s.num}
                    </div>
                    <span className={`text-sm font-medium transition-colors ${activeStep === i ? 'text-amber-400' : 'text-slate-500'}`}>
                      {s.title}
                    </span>
                  </button>
                ))}
              </div>
            </div>

            {/* right — active step detail */}
            <div className="shimmer-card rounded-2xl p-8 md:p-12 flex flex-col justify-center" style={{ background: 'rgba(255,255,255,.03)', border: '1px solid rgba(255,255,255,.06)', minHeight: '280px' }}>
              <div className="text-6xl font-black mb-4" style={{ color: 'rgba(245,158,11,.15)' }}>{steps[activeStep].num}</div>
              <h3 className="text-2xl font-bold text-white mb-4">{steps[activeStep].title}</h3>
              <p className="text-slate-400 leading-relaxed max-w-lg">{steps[activeStep].desc}</p>
            </div>
          </div>
        </div>
      </section>

      {/* ═══ VALUES — Circular Progress Rings ═══ */}
      <section id="values" className="py-24" style={{ background: '#0f172a' }}>
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center mb-16">
            <div className="inline-block px-3 py-1 rounded text-xs tracking-widest uppercase mb-4" style={{ color: '#f59e0b', border: '1px solid rgba(245,158,11,.25)' }}>
              Ценности
            </div>
            <h2 className="text-3xl md:text-4xl font-extrabold">Принципы нашей работы</h2>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-10">
            <ProgressRing percent={98} label="Добросовестность" sub="Честность и порядочность во всех решениях" delay={0} />
            <ProgressRing percent={95} label="Прозрачность" sub="Открытость информации и процессов" delay={200} />
            <ProgressRing percent={97} label="Подотчётность" sub="Ответственность перед обществом" delay={400} />
            <ProgressRing percent={93} label="Независимость" sub="Объективность и беспристрастность" delay={600} />
          </div>
        </div>
      </section>

      {/* ═══ DATA VISUALIZATION — Animated Bar Chart ═══ */}
      <section id="data" className="py-24" style={{ background: '#0b1120' }}>
        <div className="max-w-5xl mx-auto px-6">
          <SlideIn direction="right" className="mb-16">
            <div className="inline-block px-3 py-1 rounded text-xs tracking-widest uppercase mb-4" style={{ color: '#f59e0b', border: '1px solid rgba(245,158,11,.25)' }}>
              Аналитика
            </div>
            <h2 className="text-3xl md:text-4xl font-extrabold mb-3">Индекс прозрачности</h2>
            <p className="text-slate-400 max-w-lg">Динамика роста индекса прозрачности управления по результатам наших исследований</p>
          </SlideIn>

          <div ref={barRef} className="shimmer-card rounded-2xl p-8 md:p-12" style={{ background: 'rgba(255,255,255,.03)', border: '1px solid rgba(255,255,255,.06)' }}>
            <div className="flex items-end gap-4 md:gap-8 justify-center" style={{ height: '260px' }}>
              {bars.map((b, i) => (
                <div key={b.label} className="flex flex-col items-center gap-2 flex-1 max-w-[80px]">
                  <span className="text-xs font-semibold text-amber-400">{b.value}%</span>
                  <div className="w-full rounded-t-md relative overflow-hidden" style={{
                    height: barInView ? `${(b.value / 100) * 220}px` : '0px',
                    background: `linear-gradient(180deg, #f59e0b, #92400e)`,
                    transition: `height 1s cubic-bezier(.22,1,.36,1) ${i * 150}ms`,
                  }}>
                    {/* shimmer on bar */}
                    <div className="absolute inset-0" style={{
                      background: 'linear-gradient(180deg, rgba(255,255,255,.15) 0%, transparent 60%)',
                    }} />
                  </div>
                  <span className="text-xs text-slate-500">{b.label}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ═══ TIMELINE ═══ */}
      <section className="py-24" style={{ background: '#0f172a' }}>
        <div className="max-w-4xl mx-auto px-6">
          <div className="text-center mb-16">
            <div className="inline-block px-3 py-1 rounded text-xs tracking-widest uppercase mb-4" style={{ color: '#f59e0b', border: '1px solid rgba(245,158,11,.25)' }}>
              История
            </div>
            <h2 className="text-3xl md:text-4xl font-extrabold">Ключевые вехи</h2>
          </div>

          <div className="relative">
            {/* center line */}
            <div className="absolute left-1/2 top-0 bottom-0 w-[2px] -translate-x-1/2" style={{ background: 'rgba(245,158,11,.15)' }} />

            {milestones.map((m, i) => {
              const isLeft = i % 2 === 0;
              return (
                <SlideIn key={m.year} direction={isLeft ? 'left' : 'right'} className="relative mb-12">
                  <div className={`flex items-center gap-6 ${isLeft ? 'md:flex-row' : 'md:flex-row-reverse'} flex-row`}>
                    <div className={`flex-1 ${isLeft ? 'md:text-right' : 'md:text-left'}`}>
                      <div className="shimmer-card rounded-xl p-5" style={{ background: 'rgba(255,255,255,.03)', border: '1px solid rgba(255,255,255,.06)' }}>
                        <div className="text-amber-400 font-bold text-sm mb-1">{m.year}</div>
                        <p className="text-slate-300 text-sm">{m.text}</p>
                      </div>
                    </div>
                    {/* center dot */}
                    <div className="hidden md:flex w-[18px] h-[18px] rounded-full shrink-0 items-center justify-center" style={{ background: 'linear-gradient(135deg,#f59e0b,#d97706)', boxShadow: '0 0 12px rgba(245,158,11,.4)' }}>
                      <div className="w-[6px] h-[6px] rounded-full bg-[#0f172a]" />
                    </div>
                    <div className="flex-1 hidden md:block" />
                  </div>
                </SlideIn>
              );
            })}
          </div>
        </div>
      </section>

      {/* ═══ FAQ ACCORDION ═══ */}
      <section id="faq" className="py-24" style={{ background: '#0b1120' }}>
        <div className="max-w-3xl mx-auto px-6">
          <div className="text-center mb-16">
            <div className="inline-block px-3 py-1 rounded text-xs tracking-widest uppercase mb-4" style={{ color: '#f59e0b', border: '1px solid rgba(245,158,11,.25)' }}>
              Вопросы
            </div>
            <h2 className="text-3xl md:text-4xl font-extrabold">Часто задаваемые вопросы</h2>
          </div>

          <div className="flex flex-col gap-3">
            {faqs.map((f, i) => {
              const isOpen = openFaq === i;
              return (
                <div key={i} className="rounded-xl overflow-hidden" style={{ background: 'rgba(255,255,255,.03)', border: '1px solid rgba(255,255,255,.06)' }}>
                  <button
                    onClick={() => setOpenFaq(isOpen ? null : i)}
                    className="w-full flex items-center justify-between px-6 py-5 text-left hover:bg-white/[.02] transition-colors"
                  >
                    <span className="font-semibold text-sm text-slate-200 pr-4">{f.q}</span>
                    <svg
                      width="20" height="20" viewBox="0 0 20 20" fill="none"
                      className="shrink-0 transition-transform duration-300"
                      style={{ transform: isOpen ? 'rotate(180deg)' : 'rotate(0)' }}
                    >
                      <path d="M5 7.5L10 12.5L15 7.5" stroke="#f59e0b" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                  </button>
                  <div
                    style={{
                      maxHeight: isOpen ? '300px' : '0',
                      opacity: isOpen ? 1 : 0,
                      overflow: 'hidden',
                      transition: 'max-height .4s cubic-bezier(.22,1,.36,1), opacity .3s',
                    }}
                  >
                    <div className="px-6 pb-5 text-slate-400 text-sm leading-relaxed">{f.a}</div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* ═══ CONTACT ═══ */}
      <section id="contact" className="py-24" style={{ background: '#0f172a' }}>
        <div className="max-w-5xl mx-auto px-6">
          <div className="grid md:grid-cols-2 gap-16">
            <SlideIn direction="left">
              <div className="inline-block px-3 py-1 rounded text-xs tracking-widest uppercase mb-6" style={{ color: '#f59e0b', border: '1px solid rgba(245,158,11,.25)' }}>
                Контакты
              </div>
              <h2 className="text-3xl md:text-4xl font-extrabold mb-6">Свяжитесь с нами</h2>
              <p className="text-slate-400 mb-10 leading-relaxed">
                Для получения консультаций, партнёрства или информации о наших проектах — мы всегда открыты к диалогу.
              </p>
              <div className="space-y-5">
                {[
                  { label: 'Адрес', value: 'ул. Ауэзова, 19, офис 10, Астана, 010000' },
                  { label: 'Email', value: 'integrity.astana@gmail.com' },
                  { label: 'Телефон', value: '+7 777 390 5925, +7 702 777 1685' },
                ].map((c) => (
                  <div key={c.label} className="flex gap-4">
                    <div className="w-10 h-10 rounded-lg flex items-center justify-center shrink-0" style={{ background: 'rgba(245,158,11,.1)', border: '1px solid rgba(245,158,11,.2)' }}>
                      <span className="text-amber-400 text-xs font-bold">{c.label[0]}</span>
                    </div>
                    <div>
                      <div className="text-xs text-slate-500 mb-0.5">{c.label}</div>
                      <div className="text-slate-200 text-sm">{c.value}</div>
                    </div>
                  </div>
                ))}
              </div>
            </SlideIn>
            <SlideIn direction="right">
              <div className="shimmer-card rounded-2xl p-8" style={{ background: 'rgba(255,255,255,.03)', border: '1px solid rgba(255,255,255,.06)' }}>
                <div className="flex flex-col gap-4">
                  <div>
                    <label className="text-xs text-slate-500 mb-1.5 block">Имя</label>
                    <input type="text" className="w-full rounded-lg px-4 py-3 text-sm text-white placeholder-slate-600 outline-none focus:ring-1 focus:ring-amber-500/50 transition" style={{ background: 'rgba(255,255,255,.05)', border: '1px solid rgba(255,255,255,.08)' }} placeholder="Ваше имя" />
                  </div>
                  <div>
                    <label className="text-xs text-slate-500 mb-1.5 block">Email</label>
                    <input type="email" className="w-full rounded-lg px-4 py-3 text-sm text-white placeholder-slate-600 outline-none focus:ring-1 focus:ring-amber-500/50 transition" style={{ background: 'rgba(255,255,255,.05)', border: '1px solid rgba(255,255,255,.08)' }} placeholder="email@example.com" />
                  </div>
                  <div>
                    <label className="text-xs text-slate-500 mb-1.5 block">Сообщение</label>
                    <textarea rows={4} className="w-full rounded-lg px-4 py-3 text-sm text-white placeholder-slate-600 outline-none focus:ring-1 focus:ring-amber-500/50 transition resize-none" style={{ background: 'rgba(255,255,255,.05)', border: '1px solid rgba(255,255,255,.08)' }} placeholder="Ваше сообщение..." />
                  </div>
                  <button className="w-full py-3.5 rounded-lg font-semibold text-sm text-slate-900 transition-transform hover:scale-[1.02]" style={{ background: 'linear-gradient(135deg,#f59e0b,#d97706)' }}>
                    Отправить
                  </button>
                </div>
              </div>
            </SlideIn>
          </div>
        </div>
      </section>

      {/* ═══ FOOTER ═══ */}
      <footer style={{ background: '#070c18', borderTop: '1px solid rgba(255,255,255,.05)' }}>
        <div className="max-w-7xl mx-auto px-6 py-10">
          <div className="flex flex-col md:flex-row items-center justify-between gap-6">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-lg flex items-center justify-center" style={{ background: 'linear-gradient(135deg,#f59e0b,#d97706)' }}>
                <span className="text-[10px] font-black text-slate-900">IA</span>
              </div>
              <span className="text-sm font-semibold tracking-wider text-slate-400">INTEGRITY ASTANA</span>
            </div>
            <div className="flex gap-8 text-xs text-slate-600">
              <a href="#about" className="hover:text-slate-400 transition">О нас</a>
              <a href="#services" className="hover:text-slate-400 transition">Услуги</a>
              <a href="#values" className="hover:text-slate-400 transition">Ценности</a>
              <a href="#contact" className="hover:text-slate-400 transition">Контакты</a>
            </div>
            <span className="text-xs text-slate-600">&copy; 2026 ЧУ «INTEGRITY ASTANA». Все права защищены.</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
