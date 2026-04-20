import { useEffect, useMemo, useRef, useState } from 'react';

// ─── Dados ─────────────────────────────────────────────────────────────────

const CURSOS = [
  {
    id: 'matematica_aplicada',
    label: 'Matemática Aplicada',
    icon: '∑',
    destaque: true,
  },
  { id: 'matematica', label: 'Matemática Licenciatura', icon: 'π' },
  { id: 'matematica_bach', label: 'Matemática Bacharelado', icon: 'Δ' },
  { id: 'estatistica', label: 'Estatística', icon: 'σ' },
  { id: 'cc', label: 'Ciência da Computação', icon: '⌨' },
  { id: 'engcomp', label: 'Engenharia de Computação', icon: '⚙' },
  { id: 'fisica', label: 'Física', icon: 'φ' },
  { id: 'economia', label: 'Economia', icon: '€' },
  { id: 'eng_eletrica', label: 'Engenharia Elétrica', icon: '⚡' },
  { id: 'outro', label: 'Outro / Não sei', icon: '?' },
];

const ESCOLARIDADE = [
  'Ensino Fundamental',
  'Ensino Médio – 1º ano',
  'Ensino Médio – 2º ano',
  'Ensino Médio – 3º ano',
  'Já sou universitário(a)',
  'Outro',
];

const COMO_SOUBE = [
  'Escola / Professor(a)',
  'Redes sociais',
  'Amigos / Família',
  'Site da UFG',
  'Cartaz / Panfleto',
  'Outro',
];

const CORES = {
  matematica_aplicada: '#34d399',
  matematica: '#60a5fa',
  matematica_bach: '#818cf8',
  estatistica: '#a78bfa',
  cc: '#22d3ee',
  engcomp: '#38bdf8',
  fisica: '#fbbf24',
  economia: '#4ade80',
  eng_eletrica: '#fb923c',
  outro: '#94a3b8',
};

// ─── Utilitários ────────────────────────────────────────────────────────────

const agora = () => {
  const d = new Date();
  return `${String(d.getHours()).padStart(2, '0')}:${String(
    d.getMinutes()
  ).padStart(2, '0')}`;
};

const iniciais = (nome) =>
  nome
    .trim()
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0])
    .join('')
    .toUpperCase();

const pct = (v, total) => (!total ? '0%' : `${Math.round((v / total) * 100)}%`);

const calcStats = (visitantes) => {
  const porCurso = Object.fromEntries(CURSOS.map((c) => [c.id, 0]));
  const porEsc = {},
    porOrigem = {},
    porCidade = {};
  const porHora = Object.fromEntries(
    Array.from({ length: 10 }, (_, i) => [`${i + 8}h`, 0])
  );

  visitantes.forEach((v) => {
    v.cursos.forEach((c) => {
      porCurso[c] = (porCurso[c] || 0) + 1;
    });
    porEsc[v.escolaridade] = (porEsc[v.escolaridade] || 0) + 1;
    porOrigem[v.comoSoube || 'Não informado'] =
      (porOrigem[v.comoSoube || 'Não informado'] || 0) + 1;
    porCidade[v.cidade] = (porCidade[v.cidade] || 0) + 1;
    const h = Number(v.hora?.split(':')[0]);
    if (!isNaN(h) && h >= 8 && h <= 17)
      porHora[`${h}h`] = (porHora[`${h}h`] || 0) + 1;
  });

  const cursosOrdenados = CURSOS.map((c) => ({
    ...c,
    count: porCurso[c.id] || 0,
  })).sort((a, b) => b.count - a.count);
  const cidadesOrdenadas = Object.entries(porCidade)
    .map(([cidade, count]) => ({ cidade, count }))
    .sort((a, b) => b.count - a.count);
  const origensOrdenadas = Object.entries(porOrigem)
    .map(([origem, count]) => ({ origem, count }))
    .sort((a, b) => b.count - a.count);

  return {
    total: visitantes.length,
    porCurso,
    porEsc,
    porOrigem,
    porCidade,
    porHora,
    cursosOrdenados,
    cidadesOrdenadas,
    origensOrdenadas,
  };
};

// ─── CSS Global ─────────────────────────────────────────────────────────────

const CSS = `
@import url('https://fonts.googleapis.com/css2?family=IBM+Plex+Mono:wght@400;600&family=Sora:wght@300;400;500;600;700;800&display=swap');

*, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
html { scroll-behavior: smooth; -webkit-tap-highlight-color: transparent; }

:root {
  --bg:       #07090f;
  --s1:       #0c1018;
  --s2:       #111827;
  --s3:       #1a2234;
  --s4:       #243049;
  --border:   rgba(255,255,255,0.07);
  --border2:  rgba(255,255,255,0.13);
  --green:    #34d399;
  --blue:     #60a5fa;
  --indigo:   #818cf8;
  --cyan:     #22d3ee;
  --amber:    #fbbf24;
  --red:      #f87171;
  --text:     #e2e8f0;
  --muted:    #64748b;
  --muted2:   #94a3b8;
  --mono:     'IBM Plex Mono', monospace;
  --sans:     'Sora', sans-serif;
  --r-sm:     10px;
  --r-md:     14px;
  --r-lg:     20px;
  --r-xl:     28px;
}

html, body, #root {
  min-height: 100%;
  background: var(--bg);
  color: var(--text);
  font-family: var(--sans);
  font-size: 15px;
  line-height: 1.6;
}

button, input, select, textarea { font-family: var(--sans); font-size: 15px; }
button { cursor: pointer; -webkit-tap-highlight-color: transparent; border: none; background: none; color: inherit; }

input, select, textarea {
  width: 100%;
  background: var(--s3);
  border: 1.5px solid var(--border2);
  color: var(--text);
  border-radius: var(--r-md);
  padding: 13px 15px;
  outline: none;
  transition: border-color .18s, box-shadow .18s;
  appearance: none;
  -webkit-appearance: none;
}
input::placeholder, textarea::placeholder { color: var(--muted); }
input:focus, select:focus, textarea:focus {
  border-color: var(--green);
  box-shadow: 0 0 0 3px rgba(52,211,153,.12);
}
select {
  background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='16' height='16' viewBox='0 0 24 24' fill='none' stroke='%2364748b' stroke-width='2'%3E%3Cpolyline points='6 9 12 15 18 9'/%3E%3C/svg%3E");
  background-repeat: no-repeat;
  background-position: right 14px center;
  padding-right: 42px;
  cursor: pointer;
}
select option { background: var(--s2); }

textarea { resize: vertical; min-height: 110px; }

::-webkit-scrollbar { width: 4px; height: 4px; }
::-webkit-scrollbar-thumb { background: var(--s4); border-radius: 99px; }
::-webkit-scrollbar-track { background: transparent; }

/* ── Layout ── */
.wrap  { width: min(640px, calc(100% - 28px)); margin: 0 auto; }
.wrap-lg { width: min(960px, calc(100% - 28px)); margin: 0 auto; }

.stack  { display: flex; flex-direction: column; }
.row    { display: flex; align-items: center; }
.grid2  { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; }
.gap-8  { gap: 8px; }
.gap-12 { gap: 12px; }
.gap-16 { gap: 16px; }
.gap-20 { gap: 20px; }

/* ── Cards ── */
.card {
  background: var(--s1);
  border: 1.5px solid var(--border);
  border-radius: var(--r-xl);
}
.card-inner {
  background: var(--s2);
  border: 1.5px solid var(--border);
  border-radius: var(--r-lg);
  padding: 16px;
}

/* ── Badges ── */
.badge {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  padding: 5px 11px;
  border-radius: 99px;
  font-size: 11.5px;
  font-weight: 600;
  font-family: var(--mono);
  letter-spacing: .02em;
  white-space: nowrap;
}

/* ── Buttons ── */
.btn-primary {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  width: 100%;
  padding: 15px 20px;
  border-radius: var(--r-md);
  background: linear-gradient(135deg, #10b981, #3b82f6);
  color: #fff;
  font-weight: 700;
  font-size: 15px;
  border: none;
  box-shadow: 0 8px 24px rgba(16,185,129,.22);
  transition: opacity .18s, transform .18s, box-shadow .18s;
  -webkit-appearance: none;
}
.btn-primary:hover:not(:disabled) { opacity: .92; transform: translateY(-1px); box-shadow: 0 12px 28px rgba(16,185,129,.28); }
.btn-primary:active:not(:disabled) { transform: translateY(0); }
.btn-primary:disabled { opacity: .45; cursor: not-allowed; background: var(--s4); box-shadow: none; }

.btn-ghost {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  width: 100%;
  padding: 14px 20px;
  border-radius: var(--r-md);
  background: var(--s3);
  border: 1.5px solid var(--border2);
  color: var(--muted2);
  font-weight: 600;
  font-size: 15px;
  transition: background .18s, color .18s, border-color .18s;
}
.btn-ghost:hover { background: var(--s4); color: var(--text); border-color: var(--border2); }

/* ── Typography ── */
.label-mono {
  font-family: var(--mono);
  font-size: 10.5px;
  font-weight: 600;
  letter-spacing: .08em;
  text-transform: uppercase;
  color: var(--muted);
  display: block;
  margin-bottom: 8px;
}
.section-title { font-size: 12px; font-family: var(--mono); letter-spacing: .07em; text-transform: uppercase; color: var(--muted); }

/* ── Progress bar ── */
.progress-track {
  height: 6px;
  background: var(--s3);
  border-radius: 99px;
  overflow: hidden;
}
.progress-fill {
  height: 100%;
  border-radius: 99px;
  transition: width .4s cubic-bezier(.4,0,.2,1);
}

/* ── Animations ── */
@keyframes fadeUp { from { opacity: 0; transform: translateY(12px); } to { opacity: 1; transform: translateY(0); } }
@keyframes pulse  { 0%,100% { opacity: 1; } 50% { opacity: .35; } }
@keyframes spin   { to { transform: rotate(360deg); } }
@keyframes pop    { 0% { transform: scale(.96); opacity: 0; } 60% { transform: scale(1.03); } 100% { transform: scale(1); opacity: 1; } }

.anim-fade-up { animation: fadeUp .3s ease both; }
.anim-pop     { animation: pop .32s ease both; }

/* ── Navigation bottom (mobile) ── */
.bottom-nav {
  position: fixed;
  bottom: 0; left: 0; right: 0;
  background: rgba(7,9,15,.95);
  backdrop-filter: blur(16px);
  -webkit-backdrop-filter: blur(16px);
  border-top: 1.5px solid var(--border);
  display: flex;
  z-index: 50;
  padding-bottom: env(safe-area-inset-bottom, 0px);
}
.bottom-nav-btn {
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 3px;
  padding: 11px 4px 10px;
  color: var(--muted);
  font-size: 10px;
  font-weight: 600;
  letter-spacing: .03em;
  transition: color .18s;
  border: none;
  background: none;
}
.bottom-nav-btn.active { color: var(--green); }
.bottom-nav-btn .icon { font-size: 20px; line-height: 1; }

/* ── Desktop top nav ── */
.top-nav {
  position: sticky;
  top: 0;
  z-index: 40;
  background: rgba(7,9,15,.9);
  backdrop-filter: blur(20px);
  -webkit-backdrop-filter: blur(20px);
  border-bottom: 1.5px solid var(--border);
}

/* ── Field ── */
.field { display: flex; flex-direction: column; gap: 8px; }
.field-error { color: var(--red); font-size: 12.5px; margin-top: 4px; }

/* ── Divider ── */
.divider { height: 1.5px; background: var(--border); border-radius: 99px; }

/* ── Spinner ── */
.spinner {
  width: 18px; height: 18px;
  border: 2px solid rgba(255,255,255,.2);
  border-top-color: #fff;
  border-radius: 50%;
  animation: spin .7s linear infinite;
  flex-shrink: 0;
}

/* ── KPI card ── */
.kpi {
  background: var(--s1);
  border: 1.5px solid var(--border);
  border-radius: var(--r-lg);
  padding: 16px;
  position: relative;
  overflow: hidden;
}
.kpi-accent {
  position: absolute;
  top: 0; left: 0; right: 0;
  height: 2.5px;
}

/* ── Star rating ── */
.star { font-size: 30px; background: none; border: none; cursor: pointer; padding: 2px; transition: transform .12s; line-height: 1; }
.star:hover { transform: scale(1.15); }

/* ── Timeline dot ── */
.tl-dot {
  width: 11px; height: 11px;
  border-radius: 50%;
  flex-shrink: 0;
  margin-top: 5px;
}

/* ─ Responsive ── */
@media (min-width: 640px) {
  .mobile-only { display: none !important; }
  .show-desktop { display: flex !important; }
  .bottom-nav { display: none !important; }
  .page-pad { padding-bottom: 24px !important; }
}
@media (max-width: 639px) {
  .desktop-only { display: none !important; }
  .page-pad { padding-bottom: 96px !important; }
  .grid2 { grid-template-columns: 1fr; }
  .grid2.force-2 { grid-template-columns: 1fr 1fr; }
  .wrap-lg { width: calc(100% - 24px); }
}
`;

// ─── Atoms ──────────────────────────────────────────────────────────────────

function Field({ label, error, children }) {
  return (
    <div className="field">
      <label className="label-mono">{label}</label>
      {children}
      {error && <span className="field-error">{error}</span>}
    </div>
  );
}

function KpiCard({ label, value, sub, color }) {
  return (
    <div className="kpi">
      <div className="kpi-accent" style={{ background: color }} />
      <div
        style={{
          fontSize: 11,
          fontFamily: 'var(--mono)',
          color: 'var(--muted)',
          marginBottom: 8,
          letterSpacing: '.06em',
          textTransform: 'uppercase',
        }}
      >
        {label}
      </div>
      <div
        style={{
          fontSize: 26,
          fontWeight: 800,
          fontFamily: 'var(--mono)',
          color,
          lineHeight: 1,
        }}
      >
        {value}
      </div>
      <div style={{ marginTop: 6, fontSize: 12, color: 'var(--muted2)' }}>
        {sub}
      </div>
    </div>
  );
}

function ProgressRow({ label, count, total, color }) {
  const max_internal = Math.max(count, 1);
  return (
    <div>
      <div
        className="row"
        style={{ justifyContent: 'space-between', marginBottom: 6 }}
      >
        <span style={{ fontSize: 13, fontWeight: 500 }}>{label}</span>
        <span style={{ fontSize: 12, fontFamily: 'var(--mono)', color }}>
          {count} · {pct(count, total)}
        </span>
      </div>
      <div className="progress-track">
        <div
          className="progress-fill"
          style={{
            width: `${(count / Math.max(total, 1)) * 100}%`,
            background: color,
          }}
        />
      </div>
    </div>
  );
}

function Avatar({ nome, color, size = 44 }) {
  return (
    <div
      style={{
        width: size,
        height: size,
        borderRadius: size > 40 ? 16 : 12,
        flexShrink: 0,
        background: `${color}22`,
        color,
        display: 'grid',
        placeItems: 'center',
        fontWeight: 800,
        fontFamily: 'var(--mono)',
        fontSize: size > 40 ? 18 : 14,
      }}
    >
      {iniciais(nome)}
    </div>
  );
}

function CoursePill({ id, label, icon, active, onClick }) {
  const color = CORES[id] || 'var(--blue)';
  return (
    <button
      type="button"
      onClick={onClick}
      style={{
        display: 'flex',
        alignItems: 'center',
        gap: 10,
        padding: '12px 14px',
        borderRadius: var_r_md,
        border: `1.5px solid ${active ? color : 'var(--border2)'}`,
        background: active ? `${color}14` : 'var(--s2)',
        color: active ? '#fff' : 'var(--muted2)',
        textAlign: 'left',
        transition: 'all .18s',
        width: '100%',
        cursor: 'pointer',
      }}
    >
      <span
        style={{
          width: 36,
          height: 36,
          borderRadius: 10,
          display: 'grid',
          placeItems: 'center',
          flexShrink: 0,
          background: active ? `${color}28` : 'var(--s3)',
          color,
          fontSize: 17,
          fontWeight: 700,
        }}
      >
        {icon}
      </span>
      <div style={{ minWidth: 0 }}>
        <div style={{ fontWeight: 700, fontSize: 13.5, lineHeight: 1.3 }}>
          {label}
        </div>
        {id === 'matematica_aplicada' && (
          <div
            style={{
              fontSize: 11,
              color: active ? `${color}cc` : 'var(--muted)',
              marginTop: 2,
            }}
          >
            Destaque da feira ✦
          </div>
        )}
      </div>
    </button>
  );
}

const var_r_md = 'var(--r-md)';

// ─── Navigation ─────────────────────────────────────────────────────────────

const TABS = [
  { id: 'form', label: 'Cadastro', icon: '✦' },
  { id: 'quiz', label: 'Quiz', icon: '⁉' },
  { id: 'opiniao', label: 'Opiniões', icon: '★' },
  { id: 'modelos', label: 'Modelos', icon: '∿' },
  { id: 'dashboard', label: 'Dados', icon: '◉' },
];

function BottomNav({ tab, setTab, total }) {
  return (
    <nav className="bottom-nav mobile-only">
      {TABS.map((t) => (
        <button
          key={t.id}
          className={`bottom-nav-btn${tab === t.id ? ' active' : ''}`}
          onClick={() => setTab(t.id)}
        >
          <span className="icon">{t.icon}</span>
          <span>{t.label}</span>
        </button>
      ))}
    </nav>
  );
}

function TopNav({ tab, setTab, total }) {
  return (
    <header className="top-nav desktop-only">
      <div
        className="wrap-lg"
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: '14px 0',
          gap: 16,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <div
            style={{
              width: 42,
              height: 42,
              borderRadius: 13,
              background: 'linear-gradient(135deg,#10b981,#3b82f6 55%,#8b5cf6)',
              display: 'grid',
              placeItems: 'center',
              color: '#fff',
              fontWeight: 800,
              fontFamily: 'var(--mono)',
              fontSize: 13,
            }}
          >
            MA
          </div>
          <div>
            <div style={{ fontWeight: 700, fontSize: 15 }}>
              Matemática Aplicada · IME/UFG
            </div>
            <div style={{ color: 'var(--muted)', fontSize: 12 }}>
              Feira das Profissões · sistema de captação
            </div>
          </div>
        </div>

        <div style={{ display: 'flex', gap: 4 }}>
          {TABS.map((t) => (
            <button
              key={t.id}
              onClick={() => setTab(t.id)}
              style={{
                padding: '9px 16px',
                borderRadius: 99,
                border: `1.5px solid ${
                  tab === t.id ? 'rgba(52,211,153,.3)' : 'transparent'
                }`,
                background:
                  tab === t.id ? 'rgba(52,211,153,.1)' : 'transparent',
                color: tab === t.id ? 'var(--green)' : 'var(--muted)',
                fontWeight: 600,
                fontSize: 13,
                cursor: 'pointer',
                transition: 'all .18s',
              }}
            >
              {t.label}
            </button>
          ))}
          <span
            className="badge"
            style={{
              background: 'rgba(52,211,153,.1)',
              border: '1.5px solid rgba(52,211,153,.25)',
              color: 'var(--green)',
              marginLeft: 8,
            }}
          >
            <span
              style={{
                width: 7,
                height: 7,
                borderRadius: '50%',
                background: 'var(--green)',
                animation: 'pulse 2s ease-in-out infinite',
                display: 'inline-block',
              }}
            />
            {total}
          </span>
        </div>
      </div>
    </header>
  );
}

// ─── Formulário ──────────────────────────────────────────────────────────────

function FormCadastro({ onSubmit }) {
  const [step, setStep] = useState(1);
  const [enviando, setEnviando] = useState(false);
  const [erros, setErros] = useState({});
  const [form, setForm] = useState({
    nome: '',
    email: '',
    escolaridade: '',
    cidade: '',
    cursos: [],
    comoSoube: '',
    expectativa: '',
  });

  const set = (k, v) => setForm((p) => ({ ...p, [k]: v }));
  const toggleCurso = (id) =>
    setForm((p) => ({
      ...p,
      cursos: p.cursos.includes(id)
        ? p.cursos.filter((c) => c !== id)
        : [...p.cursos, id],
    }));

  const validar1 = () => {
    const e = {};
    if (!form.nome.trim()) e.nome = 'Informe o nome.';
    if (!form.escolaridade) e.escolaridade = 'Selecione a escolaridade.';
    if (!form.cidade.trim()) e.cidade = 'Informe a cidade.';
    if (form.email && !/^\S+@\S+\.\S+$/.test(form.email))
      e.email = 'E-mail inválido.';
    setErros(e);
    return !Object.keys(e).length;
  };

  const validar2 = () => {
    const e = form.cursos.length
      ? {}
      : { cursos: 'Selecione ao menos um curso.' };
    setErros(e);
    return !Object.keys(e).length;
  };

  const next = () => {
    if (step === 1 && validar1()) setStep(2);
    if (step === 2 && validar2()) setStep(3);
  };

  const enviar = async () => {
    setEnviando(true);
    await new Promise((r) => setTimeout(r, 600));
    onSubmit({ ...form, id: Date.now(), hora: agora() });
    setEnviando(false);
    setStep(1);
    setErros({});
    setForm({
      nome: '',
      email: '',
      escolaridade: '',
      cidade: '',
      cursos: [],
      comoSoube: '',
      expectativa: '',
    });
  };

  const stepLabels = ['Dados', 'Interesses', 'Revisão'];

  return (
    <div
      className="wrap anim-fade-up"
      style={{ paddingTop: 20, paddingBottom: 16 }}
    >
      {/* Hero */}
      <div style={{ marginBottom: 24 }}>
        <span
          className="badge"
          style={{
            background: 'rgba(52,211,153,.1)',
            border: '1.5px solid rgba(52,211,153,.22)',
            color: 'var(--green)',
            marginBottom: 12,
          }}
        >
          ✦ Estande · IME / UFG
        </span>
        <h1
          style={{
            color: 'var(--white)',
            fontSize: 28,
            fontWeight: 800,
            lineHeight: 1.15,
            marginBottom: 10,
          }}
        >
          Onde a{' '}
          <span
            style={{
              background: 'linear-gradient(90deg,#34d399,#60a5fa)',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
            }}
          >
            Matemática Aplicada
          </span>
          <br />
          transforma o mundo
        </h1>
        <p style={{ color: 'var(--muted2)', fontSize: 14, lineHeight: 1.65 }}>
          Registre seu interesse e descubra como a Matemática Aplicada aparece
          em dados, tecnologia e ciência.
        </p>
      </div>

      {/* Stepper */}
      <div style={{ display: 'flex', gap: 0, marginBottom: 22 }}>
        {stepLabels.map((lb, i) => {
          const n = i + 1;
          const done = step > n,
            active = step === n;
          return (
            <div
              key={n}
              style={{ flex: 1, display: 'flex', alignItems: 'center' }}
            >
              <div
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  gap: 5,
                  flex: 1,
                }}
              >
                <div
                  style={{
                    width: 30,
                    height: 30,
                    borderRadius: '50%',
                    display: 'grid',
                    placeItems: 'center',
                    fontFamily: 'var(--mono)',
                    fontWeight: 700,
                    fontSize: 12,
                    background: done
                      ? 'var(--green)'
                      : active
                      ? 'rgba(52,211,153,.15)'
                      : 'var(--s3)',
                    color: done
                      ? '#fff'
                      : active
                      ? 'var(--green)'
                      : 'var(--muted)',
                    border: `1.5px solid ${
                      done || active ? 'var(--green)' : 'var(--border2)'
                    }`,
                    transition: 'all .25s',
                  }}
                >
                  {done ? '✓' : n}
                </div>
                <div
                  style={{
                    fontSize: 10.5,
                    color: active ? 'var(--green)' : 'var(--muted)',
                    fontWeight: 600,
                  }}
                >
                  {lb}
                </div>
              </div>
              {n < 3 && (
                <div
                  style={{
                    height: 1.5,
                    background: step > n ? 'var(--green)' : 'var(--border)',
                    flex: 1,
                    marginTop: -14,
                    transition: 'background .25s',
                  }}
                />
              )}
            </div>
          );
        })}
      </div>

      <div className="card" style={{ padding: 18 }}>
        {/* Step 1 */}
        {step === 1 && (
          <div className="stack gap-16 anim-fade-up">
            <Field label="Nome completo *" error={erros.nome}>
              <input
                value={form.nome}
                onChange={(e) => set('nome', e.target.value)}
                placeholder="Ex.: Ana Beatriz Lima"
              />
            </Field>
            <Field label="E-mail (opcional)" error={erros.email}>
              <input
                type="email"
                value={form.email}
                onChange={(e) => set('email', e.target.value)}
                placeholder="Ex.: nome@email.com"
              />
            </Field>
            <div className="grid2">
              <Field label="Escolaridade *" error={erros.escolaridade}>
                <select
                  value={form.escolaridade}
                  onChange={(e) => set('escolaridade', e.target.value)}
                >
                  <option value="">Selecione...</option>
                  {ESCOLARIDADE.map((o) => (
                    <option key={o}>{o}</option>
                  ))}
                </select>
              </Field>
              <Field label="Cidade *" error={erros.cidade}>
                <input
                  value={form.cidade}
                  onChange={(e) => set('cidade', e.target.value)}
                  placeholder="Ex.: Goiânia"
                />
              </Field>
            </div>
            <Field label="Como soube da feira?">
              <select
                value={form.comoSoube}
                onChange={(e) => set('comoSoube', e.target.value)}
              >
                <option value="">Selecione...</option>
                {COMO_SOUBE.map((o) => (
                  <option key={o}>{o}</option>
                ))}
              </select>
            </Field>
            <button className="btn-primary" onClick={next}>
              Avançar →
            </button>
          </div>
        )}

        {/* Step 2 */}
        {step === 2 && (
          <div className="stack gap-16 anim-fade-up">
            <div>
              <div className="label-mono" style={{ marginBottom: 4 }}>
                Cursos de interesse *
              </div>
              <p
                style={{
                  fontSize: 13,
                  color: 'var(--muted2)',
                  lineHeight: 1.55,
                  marginBottom: 14,
                }}
              >
                Selecione todos que chamarem atenção.
              </p>
              <div className="stack gap-8">
                {CURSOS.map((c) => (
                  <CoursePill
                    key={c.id}
                    {...c}
                    active={form.cursos.includes(c.id)}
                    onClick={() => toggleCurso(c.id)}
                  />
                ))}
              </div>
              {erros.cursos && (
                <div className="field-error" style={{ marginTop: 8 }}>
                  {erros.cursos}
                </div>
              )}
            </div>
            <Field label="O que mais chamou atenção?">
              <textarea
                value={form.expectativa}
                onChange={(e) => set('expectativa', e.target.value)}
                placeholder="Mercado, programação, modelagem, dados..."
              />
            </Field>
            <div className="grid2">
              <button className="btn-ghost" onClick={() => setStep(1)}>
                ← Voltar
              </button>
              <button className="btn-primary" onClick={next}>
                Revisão →
              </button>
            </div>
          </div>
        )}

        {/* Step 3 */}
        {step === 3 && (
          <div className="stack gap-16 anim-fade-up">
            <div className="label-mono">Resumo do cadastro</div>
            <div className="card-inner stack gap-12">
              {[
                ['Nome', form.nome],
                ['E-mail', form.email || 'Não informado'],
                ['Escolaridade', form.escolaridade],
                ['Cidade', form.cidade],
                ['Como soube', form.comoSoube || 'Não informado'],
              ].map(([k, v]) => (
                <div
                  key={k}
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    gap: 12,
                    paddingBottom: 10,
                    borderBottom: '1.5px solid var(--border)',
                    flexWrap: 'wrap',
                  }}
                >
                  <span
                    style={{
                      fontSize: 12,
                      color: 'var(--muted)',
                      fontFamily: 'var(--mono)',
                    }}
                  >
                    {k}
                  </span>
                  <strong style={{ fontSize: 13.5 }}>{v}</strong>
                </div>
              ))}
              <div style={{ paddingTop: 4 }}>
                <div className="label-mono" style={{ marginBottom: 10 }}>
                  Interesses
                </div>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                  {form.cursos.map((id) => {
                    const c = CURSOS.find((x) => x.id === id);
                    const cor = CORES[id];
                    return (
                      <span
                        key={id}
                        className="badge"
                        style={{
                          background: `${cor}16`,
                          border: `1.5px solid ${cor}44`,
                          color: cor,
                        }}
                      >
                        {c?.icon} {c?.label}
                      </span>
                    );
                  })}
                </div>
              </div>
            </div>
            <div className="grid2">
              <button className="btn-ghost" onClick={() => setStep(2)}>
                ← Voltar
              </button>
              <button
                className="btn-primary"
                onClick={enviar}
                disabled={enviando}
              >
                {enviando ? (
                  <>
                    <span className="spinner" />
                    Salvando...
                  </>
                ) : (
                  'Confirmar ✓'
                )}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

// ─── Confirmação ─────────────────────────────────────────────────────────────

function Confirmacao({ visitante, onVerResultado, onNovo }) {
  const cor = CORES[visitante.cursos[0]] || 'var(--green)';
  return (
    <div
      className="wrap anim-pop"
      style={{ paddingTop: 32, paddingBottom: 16 }}
    >
      <div className="card" style={{ padding: 24, textAlign: 'center' }}>
        <div
          style={{
            width: 80,
            height: 80,
            borderRadius: '50%',
            margin: '0 auto 20px',
            display: 'grid',
            placeItems: 'center',
            fontSize: 30,
            background: 'rgba(52,211,153,.12)',
            border: '2px solid rgba(52,211,153,.3)',
            color: 'var(--green)',
          }}
        >
          ✓
        </div>
        <h2 style={{ fontSize: 24, fontWeight: 800, marginBottom: 10 }}>
          Cadastro realizado!
        </h2>
        <p
          style={{
            color: 'var(--muted2)',
            fontSize: 14,
            lineHeight: 1.65,
            maxWidth: 360,
            margin: '0 auto 22px',
          }}
        >
          {visitante.nome.split(' ')[0]}, seu interesse foi registrado. Veja seu
          resumo personalizado abaixo.
        </p>
        <div
          style={{
            background: 'var(--s2)',
            border: '1.5px solid var(--border)',
            borderRadius: 16,
            padding: 14,
            marginBottom: 20,
            display: 'flex',
            alignItems: 'center',
            gap: 12,
            textAlign: 'left',
          }}
        >
          <Avatar nome={visitante.nome} color={cor} size={48} />
          <div style={{ flex: 1 }}>
            <div style={{ fontWeight: 700 }}>{visitante.nome}</div>
            <div style={{ fontSize: 12, color: 'var(--muted2)', marginTop: 3 }}>
              {visitante.escolaridade} · {visitante.cidade}
            </div>
          </div>
          <span
            className="badge"
            style={{
              background: 'rgba(52,211,153,.1)',
              border: '1.5px solid rgba(52,211,153,.25)',
              color: 'var(--green)',
            }}
          >
            ativo
          </span>
        </div>
        <div className="grid2">
          <button className="btn-ghost" onClick={onNovo}>
            Novo cadastro
          </button>
          <button className="btn-primary" onClick={onVerResultado}>
            Ver resultado →
          </button>
        </div>
      </div>
    </div>
  );
}

// ─── Resultado ───────────────────────────────────────────────────────────────

function Resultado({ visitante }) {
  const score = useMemo(() => {
    if (!visitante) return null;
    let b = 7.2;
    if (visitante.cursos.includes('matematica_aplicada')) b += 1.1;
    if (visitante.cursos.includes('estatistica')) b += 0.4;
    if (visitante.cursos.includes('cc')) b += 0.3;
    if ((visitante.expectativa || '').toLowerCase().includes('dado')) b += 0.3;
    if ((visitante.expectativa || '').toLowerCase().includes('model')) b += 0.3;
    return Math.min(10, Number(b.toFixed(1)));
  }, [visitante]);

  if (!visitante)
    return (
      <div
        className="wrap"
        style={{ paddingTop: 40, textAlign: 'center', color: 'var(--muted2)' }}
      >
        <div style={{ fontSize: 40, marginBottom: 12 }}>📌</div>
        <h2 style={{ marginBottom: 8 }}>Nenhum resultado ainda</h2>
        <p>Faça um cadastro para visualizar o resumo.</p>
      </div>
    );

  const prim = CURSOS.find((c) => c.id === visitante.cursos[0]);
  const cor = CORES[prim?.id] || 'var(--green)';
  const nivel =
    score >= 9
      ? 'Muito alta'
      : score >= 8
      ? 'Alta'
      : score >= 7
      ? 'Boa'
      : 'Em descoberta';

  return (
    <div
      className="wrap anim-fade-up"
      style={{ paddingTop: 20, paddingBottom: 16 }}
    >
      {/* Profile header */}
      <div className="card" style={{ padding: 18, marginBottom: 12 }}>
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 14,
            marginBottom: 16,
          }}
        >
          <Avatar nome={visitante.nome} color={cor} size={56} />
          <div style={{ flex: 1 }}>
            <div style={{ fontWeight: 800, fontSize: 20 }}>
              {visitante.nome}
            </div>
            <div style={{ color: 'var(--muted2)', fontSize: 13, marginTop: 3 }}>
              {visitante.escolaridade} · {visitante.cidade}
            </div>
            <div
              style={{
                display: 'flex',
                flexWrap: 'wrap',
                gap: 6,
                marginTop: 8,
              }}
            >
              {prim && (
                <span
                  className="badge"
                  style={{
                    background: `${cor}16`,
                    border: `1.5px solid ${cor}44`,
                    color: cor,
                  }}
                >
                  {prim.icon} {prim.label}
                </span>
              )}
              <span
                className="badge"
                style={{
                  background: 'rgba(52,211,153,.1)',
                  border: '1.5px solid rgba(52,211,153,.25)',
                  color: 'var(--green)',
                }}
              >
                afinidade {nivel.toLowerCase()}
              </span>
            </div>
          </div>
        </div>
        <div className="card-inner" style={{ padding: 14 }}>
          <div style={{ fontWeight: 700, marginBottom: 5 }}>
            Você combina com Matemática Aplicada
          </div>
          <p
            style={{
              color: 'var(--muted2)',
              fontSize: 13,
              lineHeight: 1.65,
              margin: 0,
            }}
          >
            Seu perfil indica proximidade com áreas que usam matemática para
            resolver problemas com dados, processos e tomada de decisão.
          </p>
        </div>
      </div>

      {/* KPIs */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: '1fr 1fr 1fr',
          gap: 10,
          marginBottom: 12,
        }}
      >
        <KpiCard
          label="Afinidade"
          value={`${score}/10`}
          sub="potencial"
          color={cor}
        />
        <KpiCard
          label="Áreas"
          value={visitante.cursos.length}
          sub="selecionadas"
          color="var(--indigo)"
        />
        <KpiCard
          label="Nível"
          value={nivel}
          sub="estimado"
          color="var(--green)"
        />
      </div>

      {/* Courses + Trails */}
      <div className="grid2" style={{ marginBottom: 12 }}>
        <div className="card" style={{ padding: 16 }}>
          <div className="section-title" style={{ marginBottom: 12 }}>
            Seus cursos
          </div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 7 }}>
            {visitante.cursos.map((id) => {
              const c = CURSOS.find((x) => x.id === id),
                cor2 = CORES[id] || 'var(--blue)';
              return (
                <span
                  key={id}
                  className="badge"
                  style={{
                    background: `${cor2}16`,
                    border: `1.5px solid ${cor2}44`,
                    color: cor2,
                  }}
                >
                  {c?.icon} {c?.label}
                </span>
              );
            })}
          </div>
        </div>
        <div className="card" style={{ padding: 16 }}>
          <div className="section-title" style={{ marginBottom: 12 }}>
            Próximas conversas
          </div>
          <div className="stack gap-8">
            {[
              'Modelagem de sistemas',
              'Análise de dados',
              'Otimização',
              'Programação científica',
            ].map((t) => (
              <div
                key={t}
                style={{
                  background: 'var(--s2)',
                  border: '1.5px solid var(--border)',
                  borderRadius: 10,
                  padding: '9px 12px',
                  fontSize: 13,
                  lineHeight: 1.4,
                }}
              >
                {t}
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Timeline */}
      <div className="card" style={{ padding: 18 }}>
        <div className="section-title" style={{ marginBottom: 14 }}>
          Linha do atendimento
        </div>
        <div className="stack gap-12">
          {[
            {
              titulo: 'Chegada ao estande',
              sub: 'Entrada registrada no sistema',
              color: 'var(--green)',
            },
            {
              titulo: 'Mapeamento de interesses',
              sub: visitante.cursos
                .map((id) => CURSOS.find((c) => c.id === id)?.label)
                .join(' · '),
              color: cor,
            },
            {
              titulo: 'Perfil identificado',
              sub: `Afinidade ${nivel.toLowerCase()} com Matemática Aplicada`,
              color: 'var(--indigo)',
            },
            {
              titulo: 'Próximo passo',
              sub: 'Conversar com a equipe sobre mercado e disciplinas',
              color: 'var(--amber)',
            },
          ].map((item, i, arr) => (
            <div
              key={i}
              style={{
                display: 'grid',
                gridTemplateColumns: '12px 1fr',
                gap: 12,
                paddingBottom: 12,
                borderBottom:
                  i < arr.length - 1 ? '1.5px solid var(--border)' : 'none',
              }}
            >
              <div className="tl-dot" style={{ background: item.color }} />
              <div>
                <div style={{ fontWeight: 700, fontSize: 14 }}>
                  {item.titulo}
                </div>
                <div
                  style={{
                    color: 'var(--muted2)',
                    fontSize: 12.5,
                    marginTop: 3,
                    lineHeight: 1.55,
                  }}
                >
                  {item.sub}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

// ─── Dashboard ───────────────────────────────────────────────────────────────

function Dashboard({ visitantes }) {
  const stats = useMemo(() => calcStats(visitantes), [visitantes]);
  const top = stats.cursosOrdenados[0];
  const origemTop = stats.origensOrdenadas[0];

  return (
    <div
      className="wrap-lg anim-fade-up"
      style={{ paddingTop: 20, paddingBottom: 16 }}
    >
      <div className="section-title" style={{ marginBottom: 14 }}>
        Painel de dados · Feira das Profissões
      </div>

      {/* KPIs */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(2, 1fr)',
          gap: 10,
          marginBottom: 14,
        }}
      >
        <KpiCard
          label="Visitantes"
          value={stats.total}
          sub="cadastros"
          color="var(--blue)"
        />
        <KpiCard
          label="Curso líder"
          value={top?.count || 0}
          sub={top?.label || '—'}
          color={CORES[top?.id] || 'var(--green)'}
        />
        <KpiCard
          label="Origem top"
          value={origemTop?.count || 0}
          sub={origemTop?.origem || '—'}
          color="var(--indigo)"
        />
        <KpiCard
          label="Cidades"
          value={Object.keys(stats.porCidade).length}
          sub="alcançadas"
          color="var(--cyan)"
        />
      </div>

      <div className="grid2" style={{ marginBottom: 14 }}>
        {/* Interesse por curso */}
        <div className="card" style={{ padding: 18 }}>
          <div className="section-title" style={{ marginBottom: 14 }}>
            Interesse por curso
          </div>
          <div className="stack gap-12">
            {stats.cursosOrdenados
              .filter((c) => c.count > 0)
              .slice(0, 6)
              .map((c) => (
                <ProgressRow
                  key={c.id}
                  label={c.label}
                  count={c.count}
                  total={stats.total}
                  color={CORES[c.id] || 'var(--blue)'}
                />
              ))}
          </div>
        </div>

        {/* Últimos visitantes */}
        <div className="card" style={{ padding: 18 }}>
          <div className="section-title" style={{ marginBottom: 14 }}>
            Últimos cadastros
          </div>
          <div className="stack gap-10">
            {[...visitantes]
              .reverse()
              .slice(0, 5)
              .map((v) => {
                const cor = CORES[v.cursos[0]] || 'var(--blue)';
                return (
                  <div
                    key={v.id}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: 10,
                      background: 'var(--s2)',
                      border: '1.5px solid var(--border)',
                      borderRadius: 12,
                      padding: 10,
                    }}
                  >
                    <Avatar nome={v.nome} color={cor} size={38} />
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div
                        style={{
                          fontWeight: 700,
                          fontSize: 13.5,
                          overflow: 'hidden',
                          textOverflow: 'ellipsis',
                          whiteSpace: 'nowrap',
                        }}
                      >
                        {v.nome}
                      </div>
                      <div
                        style={{
                          color: 'var(--muted)',
                          fontSize: 11.5,
                          marginTop: 2,
                        }}
                      >
                        {v.escolaridade} · {v.cidade}
                      </div>
                    </div>
                    <div
                      style={{
                        fontFamily: 'var(--mono)',
                        fontSize: 11,
                        color: 'var(--muted)',
                        flexShrink: 0,
                      }}
                    >
                      {v.hora}
                    </div>
                  </div>
                );
              })}
          </div>
        </div>
      </div>

      {/* Stats row */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
          gap: 12,
          marginBottom: 14,
        }}
      >
        {[
          ['Escolaridade', stats.porEsc, 'var(--blue)'],
          ['Como soube', stats.porOrigem, 'var(--indigo)'],
        ].map(([title, data, color]) => (
          <div key={title} className="card" style={{ padding: 16 }}>
            <div className="section-title" style={{ marginBottom: 12 }}>
              {title}
            </div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
              {Object.entries(data).map(([k, v]) => (
                <div
                  key={k}
                  style={{
                    background: 'var(--s2)',
                    border: '1.5px solid var(--border)',
                    borderRadius: 10,
                    padding: '10px 12px',
                    minWidth: 90,
                  }}
                >
                  <div
                    style={{
                      fontFamily: 'var(--mono)',
                      fontWeight: 700,
                      fontSize: 20,
                      color,
                    }}
                  >
                    {v}
                  </div>
                  <div
                    style={{
                      fontSize: 11.5,
                      color: 'var(--muted2)',
                      marginTop: 3,
                      lineHeight: 1.35,
                    }}
                  >
                    {k}
                  </div>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>

      {/* Fluxo por hora */}
      <div className="card" style={{ padding: 18 }}>
        <div className="section-title" style={{ marginBottom: 14 }}>
          Fluxo por horário
        </div>
        <div
          style={{
            display: 'flex',
            gap: 8,
            alignItems: 'flex-end',
            overflowX: 'auto',
            paddingBottom: 4,
          }}
        >
          {Object.entries(stats.porHora).map(([h, v]) => {
            const max = Math.max(...Object.values(stats.porHora), 1);
            const height = 16 + Math.round((v / max) * 80);
            return (
              <div
                key={h}
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  gap: 4,
                  minWidth: 38,
                }}
              >
                <div
                  style={{
                    fontSize: 11,
                    fontWeight: 700,
                    fontFamily: 'var(--mono)',
                    color: v ? 'var(--green)' : 'var(--muted)',
                  }}
                >
                  {v || ''}
                </div>
                <div
                  style={{
                    width: 32,
                    height,
                    borderRadius: 8,
                    background: v
                      ? 'linear-gradient(180deg,#34d399,#3b82f6)'
                      : 'var(--s3)',
                    transition: 'height .3s',
                  }}
                />
                <div
                  style={{
                    fontSize: 10,
                    color: 'var(--muted)',
                    fontFamily: 'var(--mono)',
                  }}
                >
                  {h}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

// ─── Modelos ─────────────────────────────────────────────────────────────────

function Modelos({ visitantes }) {
  const canvasFluxo = useRef(null);
  const canvasCursos = useRef(null);
  const stats = useMemo(() => calcStats(visitantes), [visitantes]);

  useEffect(() => {
    const draw = () => {
      // Linha de fluxo
      const cf = canvasFluxo.current;
      if (cf) {
        const dpr = window.devicePixelRatio || 1;
        const r = cf.getBoundingClientRect();
        const W = r.width || 300,
          H = 180;
        cf.width = W * dpr;
        cf.height = H * dpr;
        const ctx = cf.getContext('2d');
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        ctx.clearRect(0, 0, W, H);

        const vals = Object.values(stats.porHora);
        const labs = Object.keys(stats.porHora);
        const max = Math.max(...vals, 1);
        const pad = { t: 20, r: 16, b: 28, l: 24 };
        const pw = W - pad.l - pad.r,
          ph = H - pad.t - pad.b;

        // grid
        ctx.strokeStyle = 'rgba(255,255,255,0.06)';
        ctx.lineWidth = 1;
        for (let i = 0; i <= 4; i++) {
          const y = pad.t + (ph / 4) * i;
          ctx.beginPath();
          ctx.moveTo(pad.l, y);
          ctx.lineTo(W - pad.r, y);
          ctx.stroke();
        }

        const pts = vals.map((v, i) => ({
          x: pad.l + (pw / Math.max(vals.length - 1, 1)) * i,
          y: pad.t + ph - (v / max) * ph,
        }));

        // fill
        ctx.beginPath();
        ctx.moveTo(pts[0]?.x || pad.l, pts[0]?.y || pad.t + ph);
        pts.forEach((p) => ctx.lineTo(p.x, p.y));
        ctx.lineTo(pad.l + pw, pad.t + ph);
        ctx.lineTo(pad.l, pad.t + ph);
        ctx.closePath();
        ctx.fillStyle = 'rgba(52,211,153,0.1)';
        ctx.fill();

        // line
        ctx.beginPath();
        pts.forEach((p, i) =>
          i === 0 ? ctx.moveTo(p.x, p.y) : ctx.lineTo(p.x, p.y)
        );
        ctx.strokeStyle = '#34d399';
        ctx.lineWidth = 2.5;
        ctx.stroke();

        // dots + labels
        pts.forEach((p, i) => {
          ctx.beginPath();
          ctx.arc(p.x, p.y, 3.5, 0, Math.PI * 2);
          ctx.fillStyle = '#60a5fa';
          ctx.fill();
          ctx.fillStyle = '#64748b';
          ctx.font = "10px 'IBM Plex Mono'";
          ctx.textAlign = 'center';
          ctx.fillText(labs[i], p.x, H - 8);
        });

        ctx.fillStyle = '#e2e8f0';
        ctx.font = "600 11px 'Sora'";
        ctx.textAlign = 'left';
        ctx.fillText('Fluxo por horário', pad.l, 14);
      }

      // Bar chart cursos
      const cc = canvasCursos.current;
      if (cc) {
        const dpr = window.devicePixelRatio || 1;
        const r = cc.getBoundingClientRect();
        const W = r.width || 300,
          H = 180;
        cc.width = W * dpr;
        cc.height = H * dpr;
        const ctx = cc.getContext('2d');
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        ctx.clearRect(0, 0, W, H);

        const top = stats.cursosOrdenados.slice(0, 5);
        const max = Math.max(...top.map((t) => t.count), 1);
        const pad = { t: 24, r: 16, b: 12, l: 16 };
        const bGap = 10,
          aH = H - pad.t - pad.b;
        const bH = (aH - (top.length - 1) * bGap) / Math.max(top.length, 1);

        ctx.fillStyle = '#e2e8f0';
        ctx.font = "600 11px 'Sora'";
        ctx.textAlign = 'left';
        ctx.fillText('Cursos mais procurados', pad.l, 16);

        const labelW = 104;
        const barAreaW = W - pad.l - pad.r - labelW - 28;

        top.forEach((item, i) => {
          const y = pad.t + i * (bH + bGap);
          const bW = (item.count / max) * barAreaW;
          const cor = CORES[item.id] || '#60a5fa';

          ctx.fillStyle = 'rgba(255,255,255,0.04)';
          ctx.beginPath();
          ctx.roundRect(pad.l + labelW, y, barAreaW, bH, 6);
          ctx.fill();

          if (item.count > 0) {
            ctx.fillStyle = cor;
            ctx.beginPath();
            ctx.roundRect(pad.l + labelW, y, Math.max(bW, 8), bH, 6);
            ctx.fill();
          }

          ctx.fillStyle = '#94a3b8';
          ctx.font = "11px 'Sora'";
          ctx.textAlign = 'left';
          ctx.fillText(item.label.slice(0, 17), pad.l, y + bH / 2 + 4);

          ctx.fillStyle = '#e2e8f0';
          ctx.textAlign = 'right';
          ctx.fillText(String(item.count), W - pad.r, y + bH / 2 + 4);
        });
      }
    };

    draw();
    window.addEventListener('resize', draw);
    return () => window.removeEventListener('resize', draw);
  }, [stats]);

  return (
    <div
      className="wrap-lg anim-fade-up"
      style={{ paddingTop: 20, paddingBottom: 16 }}
    >
      <div className="section-title" style={{ marginBottom: 14 }}>
        Modelagens e visualizações
      </div>
      <div className="grid2" style={{ marginBottom: 14 }}>
        <div className="card" style={{ padding: 16 }}>
          <canvas
            ref={canvasFluxo}
            style={{ width: '100%', height: 180, display: 'block' }}
          />
        </div>
        <div className="card" style={{ padding: 16 }}>
          <canvas
            ref={canvasCursos}
            style={{ width: '100%', height: 180, display: 'block' }}
          />
        </div>
      </div>
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
          gap: 12,
        }}
      >
        {[
          {
            title: 'Taxa de interesse',
            eq: 'T = N(MA) / N(total)',
            desc: 'Proporção de visitantes que selecionaram Matemática Aplicada.',
          },
          {
            title: 'Distribuição por origem',
            eq: 'p_i = n_i / Σn',
            desc: 'Compara quais canais trazem mais estudantes ao estande.',
          },
          {
            title: 'Intensidade de interesse',
            eq: 'I = Σ pesos(curso)',
            desc: 'Usado para priorizar recomendações no atendimento.',
          },
        ].map((c) => (
          <div key={c.title} className="card" style={{ padding: 16 }}>
            <div style={{ fontSize: 13, fontWeight: 700, marginBottom: 10 }}>
              {c.title}
            </div>
            <div
              style={{
                background: 'var(--bg)',
                border: '1.5px solid var(--border)',
                borderRadius: 10,
                padding: '11px 14px',
                fontFamily: 'var(--mono)',
                color: 'var(--cyan)',
                fontSize: 13,
                marginBottom: 10,
              }}
            >
              {c.eq}
            </div>
            <p
              style={{
                color: 'var(--muted2)',
                fontSize: 13,
                lineHeight: 1.6,
                margin: 0,
              }}
            >
              {c.desc}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}

// ─── Opiniões ─────────────────────────────────────────────────────────────────

function Opiniao({ visitante, opinioes, onSubmit }) {
  const [form, setForm] = useState({
    nota: 0,
    hover: 0,
    texto: '',
    recomendaria: '',
  });
  const [enviado, setEnviado] = useState(false);
  const [enviando, setEnviando] = useState(false);
  const set = (k, v) => setForm((p) => ({ ...p, [k]: v }));

  const enviar = async () => {
    if (!form.nota || !form.texto.trim()) return;
    setEnviando(true);
    await new Promise((r) => setTimeout(r, 600));
    onSubmit({
      nome: visitante?.nome || 'Anônimo',
      nota: form.nota,
      texto: form.texto,
      recomendaria: form.recomendaria,
      hora: agora(),
      id: Date.now(),
    });
    setEnviado(true);
    setEnviando(false);
    setTimeout(() => {
      setEnviado(false);
      setForm({ nota: 0, hover: 0, texto: '', recomendaria: '' });
    }, 1400);
  };

  const media = opinioes.length
    ? (
        opinioes.reduce((s, o) => s + (o.nota || 0), 0) / opinioes.length
      ).toFixed(1)
    : '0.0';

  return (
    <div
      className="wrap anim-fade-up"
      style={{ paddingTop: 20, paddingBottom: 16 }}
    >
      <div className="grid2" style={{ marginBottom: 14 }}>
        {/* Form */}
        <div className="card" style={{ padding: 18 }}>
          <div className="section-title" style={{ marginBottom: 14 }}>
            Deixe sua opinião
          </div>
          {enviado ? (
            <div
              style={{
                minHeight: 220,
                display: 'grid',
                placeItems: 'center',
                textAlign: 'center',
              }}
            >
              <div>
                <div
                  style={{
                    width: 64,
                    height: 64,
                    borderRadius: '50%',
                    margin: '0 auto 14px',
                    display: 'grid',
                    placeItems: 'center',
                    background: 'rgba(52,211,153,.12)',
                    border: '2px solid rgba(52,211,153,.3)',
                    color: 'var(--green)',
                    fontSize: 26,
                  }}
                >
                  ✓
                </div>
                <h3 style={{ marginBottom: 6 }}>Obrigado!</h3>
                <p style={{ color: 'var(--muted2)', fontSize: 13 }}>
                  Opinião registrada com sucesso.
                </p>
              </div>
            </div>
          ) : (
            <div className="stack gap-16">
              <div>
                <span className="label-mono">Avaliação geral *</span>
                <div style={{ display: 'flex', gap: 4, alignItems: 'center' }}>
                  {[1, 2, 3, 4, 5].map((n) => (
                    <button
                      key={n}
                      className="star"
                      onMouseEnter={() => set('hover', n)}
                      onMouseLeave={() => set('hover', 0)}
                      onClick={() => set('nota', n)}
                      style={{
                        color:
                          n <= (form.hover || form.nota)
                            ? '#fbbf24'
                            : 'rgba(255,255,255,.14)',
                      }}
                    >
                      ★
                    </button>
                  ))}
                  {form.nota > 0 && (
                    <span
                      style={{
                        fontSize: 12,
                        color: 'var(--amber)',
                        fontFamily: 'var(--mono)',
                        marginLeft: 6,
                      }}
                    >
                      {
                        ['', 'Ruim', 'Regular', 'Bom', 'Ótimo', 'Excelente'][
                          form.nota
                        ]
                      }
                    </span>
                  )}
                </div>
              </div>
              <div>
                <span className="label-mono">Comentário *</span>
                <textarea
                  value={form.texto}
                  onChange={(e) => set('texto', e.target.value)}
                  placeholder="O que chamou atenção? Alguma dúvida?"
                />
              </div>
              <div>
                <span className="label-mono">Recomendaria?</span>
                <div style={{ display: 'flex', gap: 8 }}>
                  {['Sim!', 'Talvez', 'Não sei'].map((o) => (
                    <button
                      key={o}
                      onClick={() => set('recomendaria', o)}
                      style={{
                        flex: 1,
                        padding: '10px 8px',
                        borderRadius: 10,
                        border: `1.5px solid ${
                          form.recomendaria === o
                            ? 'rgba(96,165,250,.4)'
                            : 'var(--border2)'
                        }`,
                        background:
                          form.recomendaria === o
                            ? 'rgba(96,165,250,.12)'
                            : 'var(--s3)',
                        color:
                          form.recomendaria === o
                            ? 'var(--blue)'
                            : 'var(--muted2)',
                        fontWeight: 600,
                        fontSize: 13,
                        cursor: 'pointer',
                        transition: 'all .18s',
                      }}
                    >
                      {o}
                    </button>
                  ))}
                </div>
              </div>
              <button
                className="btn-primary"
                onClick={enviar}
                disabled={!form.nota || !form.texto.trim() || enviando}
              >
                {enviando ? (
                  <>
                    <span className="spinner" />
                    Enviando...
                  </>
                ) : (
                  'Enviar opinião'
                )}
              </button>
            </div>
          )}
        </div>

        {/* Rating summary */}
        <div className="stack gap-12">
          <div className="card" style={{ padding: 18, textAlign: 'center' }}>
            <div
              className="section-title"
              style={{ marginBottom: 14, textAlign: 'center' }}
            >
              Média geral
            </div>
            <div
              style={{
                fontSize: 40,
                fontWeight: 800,
                fontFamily: 'var(--mono)',
                color: 'var(--amber)',
              }}
            >
              {media}
            </div>
            <div
              style={{ color: 'var(--muted2)', fontSize: 13, marginBottom: 12 }}
            >
              {opinioes.length} avaliações
            </div>
            <div
              style={{
                display: 'flex',
                justifyContent: 'center',
                gap: 4,
                fontSize: 22,
              }}
            >
              {[1, 2, 3, 4, 5].map((n) => (
                <span
                  key={n}
                  style={{
                    color:
                      n <= Math.round(Number(media))
                        ? '#fbbf24'
                        : 'rgba(255,255,255,.12)',
                  }}
                >
                  ★
                </span>
              ))}
            </div>
          </div>
          <div className="card" style={{ padding: 18 }}>
            <div className="section-title" style={{ marginBottom: 12 }}>
              Distribuição
            </div>
            <div className="stack gap-8">
              {[5, 4, 3, 2, 1].map((nota) => {
                const qtd = opinioes.filter(
                  (o) => Number(o.nota) === nota
                ).length;
                const pct2 = opinioes.length
                  ? (qtd / opinioes.length) * 100
                  : 0;
                return (
                  <div
                    key={nota}
                    style={{
                      display: 'grid',
                      gridTemplateColumns: '18px 18px 1fr 22px',
                      alignItems: 'center',
                      gap: 8,
                    }}
                  >
                    <span
                      style={{
                        fontSize: 12,
                        fontFamily: 'var(--mono)',
                        color: 'var(--muted2)',
                      }}
                    >
                      {nota}
                    </span>
                    <span style={{ color: '#fbbf24', fontSize: 14 }}>★</span>
                    <div className="progress-track">
                      <div
                        className="progress-fill"
                        style={{
                          width: `${pct2}%`,
                          background: 'linear-gradient(90deg,#fbbf24,#f59e0b)',
                        }}
                      />
                    </div>
                    <span
                      style={{
                        fontSize: 11,
                        fontFamily: 'var(--mono)',
                        color: 'var(--muted)',
                        textAlign: 'right',
                      }}
                    >
                      {qtd}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* Comments */}
      <div className="card" style={{ padding: 18 }}>
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            marginBottom: 14,
            flexWrap: 'wrap',
            gap: 8,
          }}
        >
          <div className="section-title">Comentários recebidos</div>
          <span
            className="badge"
            style={{
              background: 'rgba(52,211,153,.1)',
              border: '1.5px solid rgba(52,211,153,.25)',
              color: 'var(--green)',
            }}
          >
            {opinioes.length}
          </span>
        </div>
        {opinioes.length === 0 ? (
          <div
            style={{
              textAlign: 'center',
              padding: '28px 12px',
              color: 'var(--muted)',
              background: 'var(--s2)',
              border: '1.5px dashed var(--border2)',
              borderRadius: 14,
            }}
          >
            Nenhuma opinião ainda.
          </div>
        ) : (
          <div className="stack gap-10">
            {[...opinioes].reverse().map((op, i) => (
              <div
                key={op.id || i}
                style={{
                  background: 'var(--s2)',
                  border: '1.5px solid var(--border)',
                  borderRadius: 14,
                  padding: 14,
                }}
              >
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 10,
                    marginBottom: 10,
                    flexWrap: 'wrap',
                  }}
                >
                  <div
                    style={{
                      width: 36,
                      height: 36,
                      borderRadius: 10,
                      background: 'rgba(96,165,250,.14)',
                      color: 'var(--blue)',
                      display: 'grid',
                      placeItems: 'center',
                      fontWeight: 800,
                      fontFamily: 'var(--mono)',
                      fontSize: 12,
                      flexShrink: 0,
                    }}
                  >
                    {op.nome
                      .split(' ')
                      .filter(Boolean)
                      .slice(0, 2)
                      .map((p) => p[0])
                      .join('')
                      .toUpperCase()}
                  </div>
                  <div style={{ flex: 1 }}>
                    <div style={{ fontWeight: 700, fontSize: 14 }}>
                      {op.nome}
                    </div>
                    <div
                      style={{
                        fontSize: 11,
                        fontFamily: 'var(--mono)',
                        color: 'var(--muted)',
                        marginTop: 2,
                      }}
                    >
                      {op.hora}
                    </div>
                  </div>
                  <div style={{ display: 'flex', gap: 2, fontSize: 16 }}>
                    {[1, 2, 3, 4, 5].map((n) => (
                      <span
                        key={n}
                        style={{
                          color:
                            n <= Number(op.nota)
                              ? '#fbbf24'
                              : 'rgba(255,255,255,.12)',
                        }}
                      >
                        ★
                      </span>
                    ))}
                  </div>
                </div>
                <p
                  style={{
                    fontSize: 13.5,
                    lineHeight: 1.65,
                    color: 'var(--text)',
                    margin: 0,
                  }}
                >
                  {op.texto}
                </p>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

// ─── Quiz ─────────────────────────────────────────────────────────────────────

const PERGUNTAS = [
  {
    q: 'Qual área mais usa modelagem matemática?',
    opts: [
      { t: 'Engenharia', ok: true },
      { t: 'História', ok: false },
      { t: 'Artes', ok: false },
      { t: 'Literatura', ok: false },
    ],
  },
  {
    q: 'Qual linguagem é muito usada em Matemática Aplicada?',
    opts: [
      { t: 'Python', ok: true },
      { t: 'HTML', ok: false },
      { t: 'CSS', ok: false },
      { t: 'Word', ok: false },
    ],
  },
  {
    q: 'O que é pesquisa operacional?',
    opts: [
      { t: 'Otimização de decisões', ok: true },
      { t: 'Pesquisa em laboratório', ok: false },
      { t: 'Estudo de operações médicas', ok: false },
      { t: 'Análise de redes sociais', ok: false },
    ],
  },
];

function Quiz({ visitante, rankingQuiz, onFinalizar }) {
  const [idx, setIdx] = useState(0);
  const [pts, setPts] = useState(0);
  const [fim, setFim] = useState(false);
  const [sel, setSel] = useState(null);
  const [salvo, setSalvo] = useState(false);

  const responder = (i) => {
    if (sel !== null) return;
    setSel(i);
    if (PERGUNTAS[idx].opts[i].ok) setPts((p) => p + 1);
    setTimeout(() => {
      const prox = idx + 1;
      if (prox < PERGUNTAS.length) {
        setIdx(prox);
        setSel(null);
      } else setFim(true);
    }, 900);
  };

  useEffect(() => {
    if (fim && !salvo) {
      onFinalizar({
        nome: visitante?.nome || 'Anônimo',
        pontuacao: pts,
        total: PERGUNTAS.length,
      });
      setSalvo(true);
    }
  }, [fim, salvo, onFinalizar, visitante, pts]);

  const reiniciar = () => {
    setIdx(0);
    setPts(0);
    setFim(false);
    setSel(null);
    setSalvo(false);
  };

  const Ranking = () => (
    <div className="card" style={{ padding: 18 }}>
      <div className="section-title" style={{ marginBottom: 12 }}>
        Ranking
      </div>
      {rankingQuiz.length === 0 ? (
        <p style={{ color: 'var(--muted)', fontSize: 13 }}>
          Nenhum resultado ainda.
        </p>
      ) : (
        <div className="stack gap-8">
          {rankingQuiz.map((r, i) => (
            <div
              key={r.id}
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: 10,
                padding: '11px 13px',
                borderRadius: 11,
                background: 'var(--s2)',
                border: '1.5px solid var(--border)',
                flexWrap: 'wrap',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <div
                  style={{
                    width: 30,
                    height: 30,
                    borderRadius: 8,
                    background: 'rgba(96,165,250,.14)',
                    color: 'var(--blue)',
                    display: 'grid',
                    placeItems: 'center',
                    fontWeight: 800,
                    fontFamily: 'var(--mono)',
                    fontSize: 11,
                  }}
                >
                  #{i + 1}
                </div>
                <span style={{ fontWeight: 600, fontSize: 14 }}>{r.nome}</span>
              </div>
              <span
                style={{
                  fontFamily: 'var(--mono)',
                  fontWeight: 700,
                  color: 'var(--green)',
                  fontSize: 14,
                }}
              >
                {r.pontuacao}/{r.total}
              </span>
            </div>
          ))}
        </div>
      )}
    </div>
  );

  if (fim)
    return (
      <div
        className="wrap anim-pop"
        style={{ paddingTop: 24, paddingBottom: 16 }}
      >
        <div
          className="card"
          style={{ padding: 22, textAlign: 'center', marginBottom: 14 }}
        >
          <div style={{ fontSize: 42, marginBottom: 12 }}>
            {pts === PERGUNTAS.length
              ? '🏆'
              : pts >= PERGUNTAS.length / 2
              ? '⭐'
              : '📚'}
          </div>
          <h2 style={{ marginBottom: 6 }}>Resultado do Quiz</h2>
          <div
            style={{
              fontSize: 36,
              fontWeight: 800,
              fontFamily: 'var(--mono)',
              color: 'var(--green)',
              margin: '14px 0',
            }}
          >
            {pts}/{PERGUNTAS.length}
          </div>
          <p style={{ color: 'var(--muted2)', fontSize: 14, marginBottom: 20 }}>
            Participante:{' '}
            <strong style={{ color: 'var(--text)' }}>
              {visitante?.nome || 'Anônimo'}
            </strong>
          </p>
          <button className="btn-primary" onClick={reiniciar}>
            Refazer quiz
          </button>
        </div>
        <Ranking />
      </div>
    );

  const atual = PERGUNTAS[idx];
  const prog = ((idx + 1) / PERGUNTAS.length) * 100;

  return (
    <div
      className="wrap anim-fade-up"
      style={{ paddingTop: 24, paddingBottom: 16 }}
    >
      <div className="card" style={{ padding: 18, marginBottom: 14 }}>
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            marginBottom: 10,
            fontSize: 12,
            color: 'var(--muted)',
            fontFamily: 'var(--mono)',
          }}
        >
          <span>
            Pergunta {idx + 1} de {PERGUNTAS.length}
          </span>
          <span style={{ color: 'var(--green)', fontWeight: 700 }}>
            {pts} pts
          </span>
        </div>
        <div className="progress-track" style={{ marginBottom: 18 }}>
          <div
            className="progress-fill"
            style={{
              width: `${prog}%`,
              background: 'linear-gradient(90deg,#34d399,#60a5fa)',
            }}
          />
        </div>
        <h2
          style={{
            fontSize: 18,
            fontWeight: 700,
            marginBottom: 18,
            lineHeight: 1.4,
          }}
        >
          {atual.q}
        </h2>
        <div className="stack gap-8">
          {atual.opts.map((op, i) => {
            let bg = 'var(--s2)',
              border = 'var(--border2)',
              color = 'var(--text)';
            if (sel !== null) {
              if (op.ok) {
                bg = 'rgba(52,211,153,.18)';
                border = 'rgba(52,211,153,.5)';
                color = '#fff';
              } else if (i === sel && !op.ok) {
                bg = 'rgba(248,113,113,.18)';
                border = 'rgba(248,113,113,.5)';
              }
            }
            return (
              <button
                key={i}
                onClick={() => responder(i)}
                disabled={sel !== null}
                style={{
                  display: 'block',
                  width: '100%',
                  padding: '13px 15px',
                  borderRadius: 11,
                  border: `1.5px solid ${border}`,
                  background: bg,
                  color,
                  textAlign: 'left',
                  fontWeight: 600,
                  fontSize: 14,
                  cursor: sel !== null ? 'default' : 'pointer',
                  transition: 'all .2s',
                }}
              >
                {op.t}
              </button>
            );
          })}
        </div>
      </div>
      <Ranking />
    </div>
  );
}

// ─── App root ────────────────────────────────────────────────────────────────

const SK_VISITANTE = 'feira_ma_v2_visitante';
const SK_TOKEN = 'feira_ma_v2_token';
const newToken = () =>
  `v_${Date.now()}_${Math.random().toString(36).slice(2, 9)}`;

export default function App() {
  const [tab, setTab] = useState('form');
  const [loading, setLoading] = useState(true);
  const [visitantes, setVisitantes] = useState([]);
  const [visitanteAtual, setVisitanteAtual] = useState(null);
  const [confirmando, setConfirmando] = useState(false);
  const [rankingQuiz, setRankingQuiz] = useState([]);
  const [opinioes, setOpinioes] = useState([]);

  useEffect(() => {
    try {
      const token = localStorage.getItem(SK_TOKEN);
      const saved = localStorage.getItem(SK_VISITANTE);
      if (token && saved) {
        setVisitanteAtual(JSON.parse(saved));
        setTab('dashboard');
      } else setTab('form');
    } catch {
      setTab('form');
    } finally {
      setLoading(false);
    }
  }, []);

  const handleSubmit = (dados) => {
    const v = { ...dados, token: newToken() };
    setVisitantes((p) => [...p, v]);
    setVisitanteAtual(v);
    setConfirmando(true);
    try {
      localStorage.setItem(SK_TOKEN, v.token);
      localStorage.setItem(SK_VISITANTE, JSON.stringify(v));
    } catch {}
  };

  const setTabAndReset = (t) => {
    setConfirmando(false);
    setTab(t);
  };

  if (loading)
    return (
      <>
        <style>{CSS}</style>
        <div
          style={{
            height: '100vh',
            display: 'grid',
            placeItems: 'center',
            background: 'var(--bg)',
          }}
        >
          <div style={{ textAlign: 'center' }}>
            <div
              style={{
                width: 36,
                height: 36,
                border: '2.5px solid rgba(255,255,255,.15)',
                borderTopColor: 'var(--green)',
                borderRadius: '50%',
                animation: 'spin 1s linear infinite',
                margin: '0 auto 12px',
              }}
            />
            <div
              style={{
                color: 'var(--muted)',
                fontSize: 13,
                fontFamily: 'var(--mono)',
              }}
            >
              carregando...
            </div>
          </div>
        </div>
      </>
    );

  return (
    <>
      <style>{CSS}</style>
      <TopNav tab={tab} setTab={setTabAndReset} total={visitantes.length} />

      <main style={{ paddingTop: 8 }} className="page-pad">
        {tab === 'form' && !confirmando && (
          <FormCadastro onSubmit={handleSubmit} />
        )}
        {tab === 'form' && confirmando && (
          <Confirmacao
            visitante={visitanteAtual}
            onVerResultado={() => setTabAndReset('resultado')}
            onNovo={() => setTabAndReset('form')}
          />
        )}
        {tab === 'resultado' && <Resultado visitante={visitanteAtual} />}
        {tab === 'dashboard' && <Dashboard visitantes={visitantes} />}
        {tab === 'opiniao' && (
          <Opiniao
            visitante={visitanteAtual}
            opinioes={opinioes}
            onSubmit={(op) => setOpinioes((p) => [...p, op])}
          />
        )}
        {tab === 'quiz' && (
          <Quiz
            visitante={visitanteAtual}
            rankingQuiz={rankingQuiz}
            onFinalizar={(r) =>
              setRankingQuiz((p) =>
                [...p, { ...r, id: Date.now() }].sort(
                  (a, b) => b.pontuacao - a.pontuacao
                )
              )
            }
          />
        )}
        {tab === 'modelos' && <Modelos visitantes={visitantes} />}
      </main>

      <BottomNav tab={tab} setTab={setTabAndReset} total={visitantes.length} />
    </>
  );
}
