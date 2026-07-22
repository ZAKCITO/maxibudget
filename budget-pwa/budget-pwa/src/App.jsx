import React, { useState, useMemo, useEffect } from "react";
import {
  PieChart, Pie, Cell, ResponsiveContainer, LineChart, Line, XAxis, YAxis,
  CartesianGrid, Tooltip, BarChart, Bar
} from "recharts";
import {
  Music, Tv, Sparkles, ShoppingBag, Youtube, Apple, Disc3, Clapperboard,
  Wallet, Landmark, PiggyBank, TrendingUp, Plus, Minus, ArrowLeftRight,
  Calendar as CalendarIcon, BarChart3, Home, Target, ChevronLeft, ChevronRight,
  Check, X, Trash2, Plane, ShoppingCart, Bus, Home as HomeIcon, MoreHorizontal,
  Coins, CreditCard
} from "lucide-react";

/* ---------------------------------- TOKENS ---------------------------------- */
const INK = "#142438";
const PAPER = "#EFEEE6";
const PAPER_DARK = "#E3E1D6";
const BRASS = "#AC8A4E";
const EMERALD = "#2F6F5E";
const BRICK = "#B54A34";
const STEEL = "#3E6C93";

const fmt = (n) =>
  (n < 0 ? "-" : "") +
  Math.abs(Math.round(n)).toLocaleString("fr-FR") + " €";

const monthNames = ["Janvier","Février","Mars","Avril","Mai","Juin","Juillet","Août","Septembre","Octobre","Novembre","Décembre"];

/* ---------------------------------- CATALOGUES ---------------------------------- */
const SUB_CATALOG = [
  { id: "spotify", name: "Spotify", color: "#1DB954", Icon: Music },
  { id: "netflix", name: "Netflix", color: "#B54A34", Icon: Tv },
  { id: "disney", name: "Disney+", color: "#3E6C93", Icon: Sparkles },
  { id: "prime", name: "Amazon Prime", color: "#AC8A4E", Icon: ShoppingBag },
  { id: "youtube", name: "YouTube Premium", color: "#C4302B", Icon: Youtube },
  { id: "apple", name: "Apple Music", color: "#142438", Icon: Apple },
  { id: "deezer", name: "Deezer", color: "#AC8A4E", Icon: Disc3 },
  { id: "canal", name: "Canal+", color: "#142438", Icon: Clapperboard },
];

const EXPENSE_CATALOG = [
  { id: "courses", name: "Courses", Icon: ShoppingCart, color: EMERALD },
  { id: "transport", name: "Transport", Icon: Bus, color: STEEL },
  { id: "loyer", name: "Loyer", Icon: HomeIcon, color: BRASS },
  { id: "autres", name: "Autres", Icon: MoreHorizontal, color: BRICK },
];

const TX_CATEGORIES = ["Courses","Transport","Loyer","Restaurant","Voyages","Loisirs","Santé","Autres"];

const daysInMonth = (y, m) => new Date(y, m + 1, 0).getDate();

/* ---------------------------------- PETITS COMPOSANTS ---------------------------------- */
function Gauge({ label, value, max, color }) {
  const pct = Math.max(0, Math.min(100, (value / Math.max(max, 1)) * 100));
  return (
    <div className="w-full">
      <div className="flex justify-between items-baseline mb-1">
        <span className="text-[11px] tracking-wide uppercase" style={{ color: INK, opacity: 0.6, fontFamily: "'Inter',sans-serif" }}>{label}</span>
        <span className="text-[12px] font-semibold" style={{ color: INK, fontFamily: "'IBM Plex Mono',monospace" }}>{fmt(value)}</span>
      </div>
      <div className="h-2.5 rounded-full w-full overflow-hidden" style={{ background: "rgba(20,36,56,0.08)" }}>
        <div className="h-full rounded-full transition-all duration-700" style={{ width: pct + "%", background: color }} />
      </div>
    </div>
  );
}

function StampCircle({ segments, total }) {
  const data = segments.filter(s => s.value > 0);
  return (
    <div className="relative flex items-center justify-center">
      <svg width="0" height="0"><defs /></svg>
      <div className="rounded-full p-1" style={{ border: `2px dashed ${INK}33` }}>
        <div className="rounded-full" style={{ width: 190, height: 190 }}>
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie data={data} dataKey="value" nameKey="name" innerRadius={64} outerRadius={92} paddingAngle={3} stroke="none">
                {data.map((s, i) => <Cell key={i} fill={s.color} />)}
              </Pie>
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>
      <div className="absolute flex flex-col items-center">
        <span className="text-[10px] uppercase tracking-widest" style={{ color: INK, opacity: 0.55 }}>Salaire net</span>
        <span className="text-2xl font-bold" style={{ color: INK, fontFamily: "'Fraunces',serif" }}>{fmt(total)}</span>
      </div>
    </div>
  );
}

function SectionTitle({ children, sub }) {
  return (
    <div className="mb-4">
      <h2 className="text-xl font-bold" style={{ color: INK, fontFamily: "'Fraunces',serif" }}>{children}</h2>
      {sub && <p className="text-[12px] mt-0.5" style={{ color: INK, opacity: 0.55 }}>{sub}</p>}
    </div>
  );
}

function Card({ children, className = "" }) {
  return (
    <div className={"rounded-2xl p-4 " + className} style={{ background: "#fff", border: `1px solid ${INK}14`, boxShadow: "0 1px 2px rgba(20,36,56,0.04)" }}>
      {children}
    </div>
  );
}

/* ---------------------------------- ONBOARDING ---------------------------------- */
function Onboarding({ onFinish }) {
  const [step, setStep] = useState(0);
  const [salaire, setSalaire] = useState("");
  const [epargneMensuelle, setEpargneMensuelle] = useState("");
  const [subs, setSubs] = useState(SUB_CATALOG.map(s => ({ ...s, active: false, price: "", day: 5 })));
  const [expenses, setExpenses] = useState(EXPENSE_CATALOG.map(e => ({ ...e, active: e.id !== "autres", price: "", day: 3 })));

  const steps = ["Salaire", "Abonnements", "Dépenses", "Épargne", "Récapitulatif"];

  const toggleSub = (id) => setSubs(s => s.map(x => x.id === id ? { ...x, active: !x.active } : x));
  const updateSub = (id, field, val) => setSubs(s => s.map(x => x.id === id ? { ...x, [field]: val } : x));
  const toggleExp = (id) => setExpenses(s => s.map(x => x.id === id ? { ...x, active: !x.active } : x));
  const updateExp = (id, field, val) => setExpenses(s => s.map(x => x.id === id ? { ...x, [field]: val } : x));

  const canNext = () => {
    if (step === 0) return Number(salaire) > 0;
    if (step === 3) return epargneMensuelle !== "" && Number(epargneMensuelle) >= 0;
    return true;
  };

  const finish = () => {
    onFinish({
      salaire: Number(salaire) || 0,
      epargneMensuelle: Number(epargneMensuelle) || 0,
      subs: subs.filter(s => s.active).map(s => ({ ...s, price: Number(s.price) || 0, day: Number(s.day) })),
      expenses: expenses.filter(e => e.active).map(e => ({ ...e, price: Number(e.price) || 0, day: Number(e.day) })),
    });
  };

  return (
    <div className="min-h-full flex flex-col" style={{ background: PAPER }}>
      <div className="px-6 pt-8 pb-4">
        <div className="flex gap-1.5 mb-6">
          {steps.map((_, i) => (
            <div key={i} className="h-1 flex-1 rounded-full" style={{ background: i <= step ? BRASS : `${INK}1A` }} />
          ))}
        </div>
        <p className="text-[11px] uppercase tracking-widest mb-1" style={{ color: BRASS, fontWeight: 600 }}>Étape {step + 1} / {steps.length}</p>
        <h1 className="text-2xl font-bold" style={{ color: INK, fontFamily: "'Fraunces',serif" }}>{steps[step]}</h1>
      </div>

      <div className="flex-1 overflow-y-auto px-6 pb-28">
        {step === 0 && (
          <div className="mt-4">
            <p className="text-sm mb-4" style={{ color: INK, opacity: 0.65 }}>Quel est votre salaire net mensuel ? On s'en sert pour construire votre tableau de bord.</p>
            <div className="rounded-2xl p-5" style={{ background: "#fff", border: `1px solid ${INK}14` }}>
              <label className="text-[11px] uppercase tracking-wide" style={{ color: INK, opacity: 0.5 }}>Salaire net / mois</label>
              <div className="flex items-baseline gap-2 mt-1">
                <input
                  type="number" inputMode="decimal" placeholder="0"
                  value={salaire} onChange={e => setSalaire(e.target.value)}
                  className="text-4xl font-bold w-full outline-none bg-transparent"
                  style={{ color: INK, fontFamily: "'Fraunces',serif" }}
                  autoFocus
                />
                <span className="text-2xl font-bold" style={{ color: INK, opacity: 0.4 }}>€</span>
              </div>
            </div>
          </div>
        )}

        {step === 1 && (
          <div className="mt-2">
            <p className="text-sm mb-4" style={{ color: INK, opacity: 0.65 }}>Sélectionnez vos abonnements actifs, indiquez le prix et le jour de prélèvement.</p>
            <div className="grid grid-cols-2 gap-3">
              {subs.map(s => (
                <div key={s.id} onClick={() => toggleSub(s.id)}
                  className="rounded-2xl p-3 cursor-pointer transition-all"
                  style={{ background: "#fff", border: `1.5px solid ${s.active ? s.color : INK + "14"}`, boxShadow: s.active ? `0 0 0 3px ${s.color}1A` : "none" }}>
                  <div className="flex items-center justify-between mb-2">
                    <div className="w-9 h-9 rounded-full flex items-center justify-center" style={{ background: s.color + "1A" }}>
                      <s.Icon size={18} color={s.color} />
                    </div>
                    {s.active && <Check size={16} color={s.color} />}
                  </div>
                  <p className="text-[13px] font-semibold" style={{ color: INK }}>{s.name}</p>
                  {s.active && (
                    <div className="mt-2 flex gap-1.5" onClick={e => e.stopPropagation()}>
                      <input type="number" placeholder="Prix" value={s.price} onChange={e => updateSub(s.id, "price", e.target.value)}
                        className="w-full text-[12px] px-2 py-1.5 rounded-lg outline-none" style={{ background: PAPER, color: INK, fontFamily: "'IBM Plex Mono',monospace" }} />
                      <select value={s.day} onChange={e => updateSub(s.id, "day", e.target.value)}
                        className="text-[12px] px-1 py-1.5 rounded-lg outline-none" style={{ background: PAPER, color: INK }}>
                        {Array.from({ length: 31 }, (_, i) => i + 1).map(d => <option key={d} value={d}>{d}</option>)}
                      </select>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        {step === 2 && (
          <div className="mt-2 flex flex-col gap-3">
            <p className="text-sm mb-1" style={{ color: INK, opacity: 0.65 }}>Vos dépenses courantes, avec le jour du mois où elles tombent (1 à 31).</p>
            {expenses.map(exp => (
              <div key={exp.id} className="rounded-2xl p-3" style={{ background: "#fff", border: `1.5px solid ${exp.active ? exp.color : INK + "14"}` }}>
                <div className="flex items-center gap-3">
                  <div onClick={() => toggleExp(exp.id)} className="w-9 h-9 rounded-full flex items-center justify-center shrink-0 cursor-pointer" style={{ background: exp.color + "1A" }}>
                    <exp.Icon size={17} color={exp.color} />
                  </div>
                  <span className="text-[14px] font-semibold flex-1" style={{ color: INK }}>{exp.name}</span>
                  {exp.active ? (
                    <>
                      <input type="number" placeholder="Prix" value={exp.price} onChange={e => updateExp(exp.id, "price", e.target.value)}
                        className="w-20 text-[13px] px-2 py-1.5 rounded-lg outline-none" style={{ background: PAPER, color: INK, fontFamily: "'IBM Plex Mono',monospace" }} />
                      <select value={exp.day} onChange={e => updateExp(exp.id, "day", e.target.value)}
                        className="text-[13px] px-1 py-1.5 rounded-lg outline-none" style={{ background: PAPER, color: INK }}>
                        {Array.from({ length: 31 }, (_, i) => i + 1).map(d => <option key={d} value={d}>{d}</option>)}
                      </select>
                    </>
                  ) : (
                    <button onClick={() => toggleExp(exp.id)} className="text-[12px] font-semibold px-3 py-1.5 rounded-lg" style={{ color: BRASS, background: BRASS + "1A" }}>Ajouter</button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}

        {step === 3 && (
          <div className="mt-4">
            <p className="text-sm mb-4" style={{ color: INK, opacity: 0.65 }}>Combien souhaitez-vous épargner chaque mois ?</p>
            <div className="rounded-2xl p-5" style={{ background: "#fff", border: `1px solid ${INK}14` }}>
              <label className="text-[11px] uppercase tracking-wide" style={{ color: INK, opacity: 0.5 }}>Épargne / mois</label>
              <div className="flex items-baseline gap-2 mt-1">
                <input type="number" inputMode="decimal" placeholder="0" value={epargneMensuelle} onChange={e => setEpargneMensuelle(e.target.value)}
                  className="text-4xl font-bold w-full outline-none bg-transparent" style={{ color: EMERALD, fontFamily: "'Fraunces',serif" }} autoFocus />
                <span className="text-2xl font-bold" style={{ color: INK, opacity: 0.4 }}>€</span>
              </div>
            </div>
          </div>
        )}

        {step === 4 && (
          <div className="mt-2 flex flex-col gap-3">
            <p className="text-sm mb-1" style={{ color: INK, opacity: 0.65 }}>Vérifiez avant de démarrer.</p>
            <Card>
              <p className="text-[11px] uppercase tracking-wide mb-1" style={{ color: INK, opacity: 0.5 }}>Salaire net</p>
              <p className="text-xl font-bold" style={{ color: INK, fontFamily: "'Fraunces',serif" }}>{fmt(Number(salaire))}</p>
            </Card>
            <Card>
              <p className="text-[11px] uppercase tracking-wide mb-2" style={{ color: INK, opacity: 0.5 }}>Abonnements ({subs.filter(s => s.active).length})</p>
              {subs.filter(s => s.active).map(s => (
                <div key={s.id} className="flex justify-between text-[13px] py-1" style={{ color: INK }}>
                  <span>{s.name} · le {s.day}</span><span style={{ fontFamily: "'IBM Plex Mono',monospace" }}>{fmt(Number(s.price))}</span>
                </div>
              ))}
            </Card>
            <Card>
              <p className="text-[11px] uppercase tracking-wide mb-2" style={{ color: INK, opacity: 0.5 }}>Dépenses fixes</p>
              {expenses.filter(e => e.active).map(e => (
                <div key={e.id} className="flex justify-between text-[13px] py-1" style={{ color: INK }}>
                  <span>{e.name} · le {e.day}</span><span style={{ fontFamily: "'IBM Plex Mono',monospace" }}>{fmt(Number(e.price))}</span>
                </div>
              ))}
            </Card>
            <Card>
              <div className="flex justify-between text-[13px]" style={{ color: EMERALD }}>
                <span className="font-semibold">Épargne mensuelle</span><span style={{ fontFamily: "'IBM Plex Mono',monospace" }}>{fmt(Number(epargneMensuelle))}</span>
              </div>
            </Card>
          </div>
        )}
      </div>

      <div className="px-6 pb-8 pt-3 flex gap-3" style={{ background: `linear-gradient(to top, ${PAPER} 60%, transparent)` }}>
        {step > 0 && (
          <button onClick={() => setStep(s => s - 1)} className="px-5 py-3 rounded-xl font-semibold text-[14px]" style={{ color: INK, background: "#fff", border: `1px solid ${INK}1A` }}>Retour</button>
        )}
        {step < steps.length - 1 ? (
          <button disabled={!canNext()} onClick={() => setStep(s => s + 1)}
            className="flex-1 py-3 rounded-xl font-semibold text-[14px] transition-opacity" style={{ color: "#fff", background: INK, opacity: canNext() ? 1 : 0.4 }}>Suivant</button>
        ) : (
          <button onClick={finish} className="flex-1 py-3 rounded-xl font-semibold text-[14px]" style={{ color: "#fff", background: EMERALD }}>Démarrer</button>
        )}
      </div>
    </div>
  );
}

/* ---------------------------------- ACCUEIL ---------------------------------- */
function Accueil({ profile }) {
  const totalSubs = profile.subs.reduce((a, s) => a + s.price, 0);
  const totalExp = profile.expenses.reduce((a, e) => a + e.price, 0);
  const depenses = totalSubs + totalExp;
  const epargne = profile.epargneMensuelle;
  const disponible = Math.max(0, profile.salaire - depenses - epargne);

  const segments = [
    { name: "Dépenses", value: depenses, color: BRICK },
    { name: "Épargne", value: epargne, color: EMERALD },
    { name: "Disponible", value: disponible, color: BRASS },
  ];

  return (
    <div className="px-5 pt-6 pb-6 flex flex-col gap-6">
      <div>
        <p className="text-[11px] uppercase tracking-widest" style={{ color: BRASS, fontWeight: 600 }}>Ce mois-ci</p>
        <h1 className="text-2xl font-bold" style={{ color: INK, fontFamily: "'Fraunces',serif" }}>Vue d'ensemble</h1>
      </div>

      <Card className="flex flex-col items-center py-6">
        <StampCircle segments={segments} total={profile.salaire} />
        <div className="flex gap-4 mt-4">
          {segments.map(s => (
            <div key={s.name} className="flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full" style={{ background: s.color }} />
              <span className="text-[11px]" style={{ color: INK, opacity: 0.6 }}>{s.name}</span>
            </div>
          ))}
        </div>
      </Card>

      <Card className="flex flex-col gap-4">
        <Gauge label="Dépenses" value={depenses} max={profile.salaire} color={BRICK} />
        <Gauge label="Épargne" value={epargne} max={profile.salaire} color={EMERALD} />
        <Gauge label="Disponible" value={disponible} max={profile.salaire} color={BRASS} />
      </Card>

      <div>
        <p className="text-[13px] font-semibold mb-2" style={{ color: INK }}>Abonnements actifs</p>
        <div className="flex flex-col gap-2">
          {profile.subs.map(s => (
            <Card key={s.id} className="flex items-center gap-3 !p-3">
              <div className="w-9 h-9 rounded-full flex items-center justify-center" style={{ background: s.color + "1A" }}><s.Icon size={16} color={s.color} /></div>
              <div className="flex-1">
                <p className="text-[13px] font-semibold" style={{ color: INK }}>{s.name}</p>
                <p className="text-[11px]" style={{ color: INK, opacity: 0.5 }}>Prélevé le {s.day}</p>
              </div>
              <span className="text-[13px] font-semibold" style={{ color: INK, fontFamily: "'IBM Plex Mono',monospace" }}>{fmt(s.price)}</span>
            </Card>
          ))}
          {profile.subs.length === 0 && <p className="text-[12px]" style={{ color: INK, opacity: 0.5 }}>Aucun abonnement renseigné.</p>}
        </div>
      </div>
    </div>
  );
}

/* ---------------------------------- PATRIMOINE ---------------------------------- */
function Patrimoine({ accounts, setAccounts, history }) {
  const [period, setPeriod] = useState("1A");
  const [edits, setEdits] = useState({ bancaire: accounts.bancaire, especes: accounts.especes, epargne: accounts.epargne, investissement: accounts.investissement });

  const total = accounts.bancaire + accounts.especes + accounts.epargne + accounts.investissement;
  const data = period === "1M" ? history.slice(-4) : history;

  const rows = [
    { key: "bancaire", label: "Compte bancaire", Icon: Landmark, color: STEEL },
    { key: "especes", label: "Espèces", Icon: Wallet, color: BRASS },
    { key: "epargne", label: "Épargne", Icon: PiggyBank, color: EMERALD },
    { key: "investissement", label: "Investissement", Icon: TrendingUp, color: BRICK },
  ];

  const save = (key) => setAccounts(a => ({ ...a, [key]: Number(edits[key]) || 0 }));

  return (
    <div className="px-5 pt-6 pb-6 flex flex-col gap-5">
      <SectionTitle sub="Le total de vos avoirs, dans le temps.">Patrimoine</SectionTitle>

      <Card className="flex flex-col items-center py-5">
        <div className="flex gap-1 mb-3 p-1 rounded-full" style={{ background: PAPER_DARK }}>
          {["1M", "1A"].map(p => (
            <button key={p} onClick={() => setPeriod(p)} className="px-4 py-1.5 rounded-full text-[12px] font-semibold" style={{ background: period === p ? INK : "transparent", color: period === p ? "#fff" : INK }}>{p}</button>
          ))}
        </div>
        <p className="text-3xl font-bold" style={{ color: INK, fontFamily: "'Fraunces',serif" }}>{fmt(total)}</p>
        <div className="w-full h-32 mt-3">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={data}>
              <XAxis dataKey="label" tick={{ fontSize: 10, fill: INK }} axisLine={false} tickLine={false} />
              <YAxis hide />
              <Tooltip formatter={(v) => fmt(v)} />
              <Line type="monotone" dataKey="total" stroke={BRASS} strokeWidth={2.5} dot={false} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </Card>

      <div className="flex flex-col gap-3">
        {rows.map(r => (
          <Card key={r.key}>
            <div className="flex items-center gap-3 mb-2">
              <div className="w-9 h-9 rounded-full flex items-center justify-center" style={{ background: r.color + "1A" }}><r.Icon size={16} color={r.color} /></div>
              <span className="text-[14px] font-semibold flex-1" style={{ color: INK }}>{r.label}</span>
              <span className="text-[14px] font-bold" style={{ color: INK, fontFamily: "'IBM Plex Mono',monospace" }}>{fmt(accounts[r.key])}</span>
            </div>
            <div className="flex gap-2">
              <input type="number" value={edits[r.key]} onChange={e => setEdits(v => ({ ...v, [r.key]: e.target.value }))}
                className="flex-1 text-[13px] px-3 py-2 rounded-lg outline-none" style={{ background: PAPER, color: INK, fontFamily: "'IBM Plex Mono',monospace" }} />
              <button onClick={() => save(r.key)} className="px-4 py-2 rounded-lg text-[12px] font-semibold" style={{ background: r.color, color: "#fff" }}>Mettre à jour</button>
            </div>
          </Card>
        ))}
      </div>

      <div>
        <p className="text-[13px] font-semibold mb-2" style={{ color: INK }}>Historique</p>
        <Card className="!p-0 overflow-hidden">
          {history.slice().reverse().map((h, i) => (
            <div key={i} className="flex justify-between items-center px-4 py-3" style={{ borderBottom: i < history.length - 1 ? `1px solid ${INK}0F` : "none" }}>
              <span className="text-[13px]" style={{ color: INK, opacity: 0.7 }}>{h.label}</span>
              <span className="text-[13px] font-semibold" style={{ color: INK, fontFamily: "'IBM Plex Mono',monospace" }}>{fmt(h.total)}</span>
            </div>
          ))}
        </Card>
      </div>
    </div>
  );
}

/* ---------------------------------- OBJECTIFS ---------------------------------- */
function Objectifs({ goals, setGoals, salaire, depensesMensuelles }) {
  const [sub, setSub] = useState("liste");
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ name: "", target: "", deadline: "" });

  const [revenu, setRevenu] = useState(salaire);
  const [depense, setDepense] = useState(depensesMensuelles);
  const [taux, setTaux] = useState(4);

  const addGoal = () => {
    if (!form.name || !form.target) return;
    setGoals(g => [...g, { id: Date.now(), name: form.name, target: Number(form.target), current: 0, deadline: form.deadline }]);
    setForm({ name: "", target: "", deadline: "" });
    setShowForm(false);
  };

  const projection = useMemo(() => {
    const monthly = (Number(revenu) || 0) - (Number(depense) || 0);
    const r = (Number(taux) || 0) / 100 / 12;
    let capital = 0;
    const pts = [];
    for (let y = 0; y <= 10; y++) {
      pts.push({ year: `An ${y}`, capital: Math.round(capital) });
      for (let m = 0; m < 12; m++) capital = capital * (1 + r) + monthly;
    }
    return pts;
  }, [revenu, depense, taux]);

  return (
    <div className="px-5 pt-6 pb-6 flex flex-col gap-5">
      <SectionTitle sub="Vos ambitions, chiffrées.">Objectifs</SectionTitle>

      <div className="flex gap-1 p-1 rounded-full w-fit" style={{ background: PAPER_DARK }}>
        {[["liste","Objectifs"],["trajectoire","Trajectoire"]].map(([k,l]) => (
          <button key={k} onClick={() => setSub(k)} className="px-4 py-1.5 rounded-full text-[12px] font-semibold" style={{ background: sub === k ? INK : "transparent", color: sub === k ? "#fff" : INK }}>{l}</button>
        ))}
      </div>

      {sub === "liste" && (
        <div className="flex flex-col gap-3">
          <button onClick={() => setShowForm(v => !v)} className="flex items-center justify-center gap-2 py-3 rounded-xl font-semibold text-[13px]" style={{ background: showForm ? "#fff" : INK, color: showForm ? INK : "#fff", border: `1px solid ${INK}1A` }}>
            <Plus size={16} /> {showForm ? "Annuler" : "Ajouter un objectif"}
          </button>

          {showForm && (
            <Card className="flex flex-col gap-2">
              <input placeholder="Nom de l'objectif" value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))}
                className="text-[13px] px-3 py-2 rounded-lg outline-none" style={{ background: PAPER, color: INK }} />
              <input type="number" placeholder="Montant cible (€)" value={form.target} onChange={e => setForm(f => ({ ...f, target: e.target.value }))}
                className="text-[13px] px-3 py-2 rounded-lg outline-none" style={{ background: PAPER, color: INK }} />
              <input type="date" value={form.deadline} onChange={e => setForm(f => ({ ...f, deadline: e.target.value }))}
                className="text-[13px] px-3 py-2 rounded-lg outline-none" style={{ background: PAPER, color: INK }} />
              <button onClick={addGoal} className="py-2 rounded-lg text-[13px] font-semibold mt-1" style={{ background: EMERALD, color: "#fff" }}>Créer l'objectif</button>
            </Card>
          )}

          {goals.map(g => {
            const pct = Math.min(100, (g.current / g.target) * 100);
            return (
              <Card key={g.id}>
                <div className="flex justify-between mb-2">
                  <div>
                    <p className="text-[14px] font-semibold" style={{ color: INK }}>{g.name}</p>
                    {g.deadline && <p className="text-[11px]" style={{ color: INK, opacity: 0.5 }}>Échéance {g.deadline}</p>}
                  </div>
                  <button onClick={() => setGoals(gs => gs.filter(x => x.id !== g.id))}><Trash2 size={15} color={BRICK} /></button>
                </div>
                <Gauge label={`${fmt(g.current)} / ${fmt(g.target)}`} value={g.current} max={g.target} color={BRASS} />
                <div className="flex gap-2 mt-3">
                  <button onClick={() => setGoals(gs => gs.map(x => x.id === g.id ? { ...x, current: Math.min(g.target, x.current + 50) } : x))}
                    className="flex-1 py-1.5 rounded-lg text-[12px] font-semibold" style={{ background: PAPER, color: INK }}>+50 €</button>
                  <button onClick={() => setGoals(gs => gs.map(x => x.id === g.id ? { ...x, current: Math.min(g.target, x.current + 200) } : x))}
                    className="flex-1 py-1.5 rounded-lg text-[12px] font-semibold" style={{ background: PAPER, color: INK }}>+200 €</button>
                </div>
              </Card>
            );
          })}
          {goals.length === 0 && !showForm && <p className="text-[12px] text-center py-4" style={{ color: INK, opacity: 0.5 }}>Aucun objectif pour l'instant.</p>}
        </div>
      )}

      {sub === "trajectoire" && (
        <div className="flex flex-col gap-4">
          <Card className="flex flex-col gap-3">
            <div>
              <label className="text-[11px] uppercase tracking-wide" style={{ color: INK, opacity: 0.5 }}>Revenu net / mois</label>
              <input type="number" value={revenu} onChange={e => setRevenu(e.target.value)} className="w-full text-[15px] font-semibold px-3 py-2 mt-1 rounded-lg outline-none" style={{ background: PAPER, color: INK, fontFamily: "'IBM Plex Mono',monospace" }} />
            </div>
            <div>
              <label className="text-[11px] uppercase tracking-wide" style={{ color: INK, opacity: 0.5 }}>Dépense / mois</label>
              <input type="number" value={depense} onChange={e => setDepense(e.target.value)} className="w-full text-[15px] font-semibold px-3 py-2 mt-1 rounded-lg outline-none" style={{ background: PAPER, color: INK, fontFamily: "'IBM Plex Mono',monospace" }} />
            </div>
            <div>
              <label className="text-[11px] uppercase tracking-wide" style={{ color: INK, opacity: 0.5 }}>Taux de rendement annuel (%)</label>
              <input type="number" value={taux} onChange={e => setTaux(e.target.value)} className="w-full text-[15px] font-semibold px-3 py-2 mt-1 rounded-lg outline-none" style={{ background: PAPER, color: INK, fontFamily: "'IBM Plex Mono',monospace" }} />
            </div>
          </Card>
          <Card>
            <p className="text-[12px] font-semibold mb-2" style={{ color: INK }}>Capital projeté sur 10 ans</p>
            <p className="text-2xl font-bold mb-2" style={{ color: EMERALD, fontFamily: "'Fraunces',serif" }}>{fmt(projection[10]?.capital || 0)}</p>
            <div className="w-full h-40">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={projection}>
                  <CartesianGrid strokeDasharray="3 3" stroke={INK + "0F"} />
                  <XAxis dataKey="year" tick={{ fontSize: 9, fill: INK }} axisLine={false} tickLine={false} interval={1} />
                  <YAxis hide />
                  <Tooltip formatter={(v) => fmt(v)} />
                  <Line type="monotone" dataKey="capital" stroke={EMERALD} strokeWidth={2.5} dot={false} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </Card>
        </div>
      )}
    </div>
  );
}

/* ---------------------------------- TRANSACTIONS ---------------------------------- */
function Transactions({ transactions, setTransactions, accounts, setAccounts }) {
  const [formType, setFormType] = useState(null); // 'depense' | 'revenu' | 'transfert' | 'compte'
  const [amount, setAmount] = useState("");
  const [category, setCategory] = useState(TX_CATEGORIES[0]);
  const [account, setAccount] = useState("bancaire");
  const [accountName, setAccountName] = useState("");

  const solde = accounts.bancaire + accounts.especes;

  const submit = () => {
    if (formType === "compte") {
      if (!accountName) return;
      setTransactions(t => [{ id: Date.now(), type: "compte", label: `Compte ajouté : ${accountName}`, amount: 0, date: new Date().toISOString().slice(0, 10) }, ...t]);
      setAccountName(""); setFormType(null);
      return;
    }
    const val = Number(amount);
    if (!val) return;
    setTransactions(t => [{ id: Date.now(), type: formType, label: category, amount: val, account, date: new Date().toISOString().slice(0, 10) }, ...t]);
    if (formType === "depense") setAccounts(a => ({ ...a, [account]: a[account] - val }));
    if (formType === "revenu") setAccounts(a => ({ ...a, [account]: a[account] + val }));
    setAmount(""); setFormType(null);
  };

  return (
    <div className="px-5 pt-6 pb-6 flex flex-col gap-5">
      <SectionTitle sub="Toutes vos entrées et sorties.">Transactions</SectionTitle>

      <Card className="flex flex-col items-center py-6">
        <p className="text-[11px] uppercase tracking-widest" style={{ color: INK, opacity: 0.5 }}>Solde disponible</p>
        <p className="text-3xl font-bold" style={{ color: INK, fontFamily: "'Fraunces',serif" }}>{fmt(solde)}</p>
      </Card>

      <div className="grid grid-cols-3 gap-2">
        <button onClick={() => setFormType(formType === "depense" ? null : "depense")} className="flex flex-col items-center gap-1 py-3 rounded-xl" style={{ background: formType === "depense" ? BRICK : BRICK + "1A" }}>
          <Minus size={18} color={formType === "depense" ? "#fff" : BRICK} />
          <span className="text-[11px] font-semibold" style={{ color: formType === "depense" ? "#fff" : BRICK }}>Dépense</span>
        </button>
        <button onClick={() => setFormType(formType === "revenu" ? null : "revenu")} className="flex flex-col items-center gap-1 py-3 rounded-xl" style={{ background: formType === "revenu" ? EMERALD : EMERALD + "1A" }}>
          <Plus size={18} color={formType === "revenu" ? "#fff" : EMERALD} />
          <span className="text-[11px] font-semibold" style={{ color: formType === "revenu" ? "#fff" : EMERALD }}>Revenu</span>
        </button>
        <button onClick={() => setFormType(formType === "transfert" ? null : "transfert")} className="flex flex-col items-center gap-1 py-3 rounded-xl" style={{ background: formType === "transfert" ? STEEL : STEEL + "1A" }}>
          <ArrowLeftRight size={18} color={formType === "transfert" ? "#fff" : STEEL} />
          <span className="text-[11px] font-semibold" style={{ color: formType === "transfert" ? "#fff" : STEEL }}>Transfert</span>
        </button>
      </div>

      <button onClick={() => setFormType(formType === "compte" ? null : "compte")} className="flex items-center justify-center gap-2 py-2.5 rounded-xl text-[12px] font-semibold" style={{ background: "#fff", color: INK, border: `1px dashed ${INK}33` }}>
        <CreditCard size={15} /> Ajouter un compte
      </button>

      {formType && (
        <Card className="flex flex-col gap-2">
          {formType === "compte" ? (
            <input placeholder="Nom du compte" value={accountName} onChange={e => setAccountName(e.target.value)} className="text-[13px] px-3 py-2 rounded-lg outline-none" style={{ background: PAPER, color: INK }} />
          ) : (
            <>
              <input type="number" placeholder="Montant" value={amount} onChange={e => setAmount(e.target.value)} className="text-[15px] font-semibold px-3 py-2 rounded-lg outline-none" style={{ background: PAPER, color: INK, fontFamily: "'IBM Plex Mono',monospace" }} />
              {formType !== "transfert" && (
                <select value={category} onChange={e => setCategory(e.target.value)} className="text-[13px] px-3 py-2 rounded-lg outline-none" style={{ background: PAPER, color: INK }}>
                  {TX_CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
                </select>
              )}
              <select value={account} onChange={e => setAccount(e.target.value)} className="text-[13px] px-3 py-2 rounded-lg outline-none" style={{ background: PAPER, color: INK }}>
                <option value="bancaire">Compte bancaire</option>
                <option value="especes">Espèces</option>
              </select>
            </>
          )}
          <button onClick={submit} className="py-2 rounded-lg text-[13px] font-semibold mt-1" style={{ background: INK, color: "#fff" }}>Valider</button>
        </Card>
      )}

      <div>
        <p className="text-[13px] font-semibold mb-2" style={{ color: INK }}>Historique</p>
        <Card className="!p-0 overflow-hidden">
          {transactions.length === 0 && <p className="text-[12px] text-center py-6" style={{ color: INK, opacity: 0.5 }}>Aucune transaction.</p>}
          {transactions.map((t, i) => (
            <div key={t.id} className="flex justify-between items-center px-4 py-3" style={{ borderBottom: i < transactions.length - 1 ? `1px solid ${INK}0F` : "none" }}>
              <div>
                <p className="text-[13px] font-semibold" style={{ color: INK }}>{t.label}</p>
                <p className="text-[11px]" style={{ color: INK, opacity: 0.5 }}>{t.date}</p>
              </div>
              {t.type !== "compte" && (
                <span className="text-[13px] font-bold" style={{ color: t.type === "revenu" ? EMERALD : t.type === "depense" ? BRICK : STEEL, fontFamily: "'IBM Plex Mono',monospace" }}>
                  {t.type === "revenu" ? "+" : t.type === "depense" ? "-" : ""}{fmt(t.amount)}
                </span>
              )}
            </div>
          ))}
        </Card>
      </div>
    </div>
  );
}

/* ---------------------------------- CALENDRIER ---------------------------------- */
function Calendrier({ profile, transactions }) {
  const now = new Date();
  const [monthOffset, setMonthOffset] = useState(0);
  const d = new Date(now.getFullYear(), now.getMonth() + monthOffset, 1);
  const y = d.getFullYear(), m = d.getMonth();
  const total = daysInMonth(y, m);
  const firstWeekday = (new Date(y, m, 1).getDay() + 6) % 7; // lundi=0

  const eventsByDay = useMemo(() => {
    const map = {};
    profile.subs.forEach(s => { (map[s.day] ||= []).push({ type: "depense", amount: s.price }); });
    profile.expenses.forEach(e => { (map[e.day] ||= []).push({ type: "depense", amount: e.price }); });
    map[1] = [...(map[1] || []), { type: "revenu", amount: profile.salaire }];
    transactions.forEach(t => {
      const td = new Date(t.date);
      if (td.getFullYear() === y && td.getMonth() === m && t.type !== "compte") {
        (map[td.getDate()] ||= []).push({ type: t.type, amount: t.amount });
      }
    });
    return map;
  }, [profile, transactions, y, m]);

  const monthDepenses = Object.values(eventsByDay).flat().filter(e => e.type === "depense").reduce((a, e) => a + e.amount, 0);
  const monthRevenus = Object.values(eventsByDay).flat().filter(e => e.type === "revenu").reduce((a, e) => a + e.amount, 0);
  const monthEpargne = profile.epargneMensuelle;

  return (
    <div className="px-5 pt-6 pb-6 flex flex-col gap-5">
      <SectionTitle sub="Vos flux, jour par jour.">Calendrier</SectionTitle>

      <Card className="flex flex-col gap-3">
        <Gauge label="Dépenses du mois" value={monthDepenses} max={monthRevenus || 1} color={BRICK} />
        <Gauge label="Revenus du mois" value={monthRevenus} max={monthRevenus || 1} color={EMERALD} />
        <Gauge label="Épargne du mois" value={monthEpargne} max={monthRevenus || 1} color={BRASS} />
      </Card>

      <Card>
        <div className="flex items-center justify-between mb-3">
          <button onClick={() => setMonthOffset(o => o - 1)}><ChevronLeft size={18} color={INK} /></button>
          <span className="text-[14px] font-bold" style={{ color: INK, fontFamily: "'Fraunces',serif" }}>{monthNames[m]} {y}</span>
          <button onClick={() => setMonthOffset(o => o + 1)}><ChevronRight size={18} color={INK} /></button>
        </div>
        <div className="grid grid-cols-7 gap-1 mb-1">
          {["L","M","M","J","V","S","D"].map((l, i) => <div key={i} className="text-center text-[10px] font-semibold" style={{ color: INK, opacity: 0.4 }}>{l}</div>)}
        </div>
        <div className="grid grid-cols-7 gap-1">
          {Array.from({ length: firstWeekday }).map((_, i) => <div key={"e" + i} />)}
          {Array.from({ length: total }, (_, i) => i + 1).map(day => {
            const evs = eventsByDay[day] || [];
            const hasDep = evs.some(e => e.type === "depense");
            const hasRev = evs.some(e => e.type === "revenu");
            return (
              <div key={day} className="aspect-square rounded-lg flex flex-col items-center justify-center gap-0.5" style={{ background: evs.length ? PAPER_DARK : "transparent" }}>
                <span className="text-[11px] font-medium" style={{ color: INK }}>{day}</span>
                <div className="flex gap-0.5">
                  {hasDep && <span className="w-1.5 h-1.5 rounded-full" style={{ background: BRICK }} />}
                  {hasRev && <span className="w-1.5 h-1.5 rounded-full" style={{ background: EMERALD }} />}
                </div>
              </div>
            );
          })}
        </div>
      </Card>
    </div>
  );
}

/* ---------------------------------- STATS ---------------------------------- */
function Stats({ profile, transactions, onReset }) {
  const now = new Date();
  const isThisMonth = (dateStr) => { const d = new Date(dateStr); return d.getFullYear() === now.getFullYear() && d.getMonth() === now.getMonth(); };

  const fixedDep = profile.subs.reduce((a, s) => a + s.price, 0) + profile.expenses.reduce((a, e) => a + e.price, 0);
  const txDep = transactions.filter(t => t.type === "depense" && isThisMonth(t.date)).reduce((a, t) => a + t.amount, 0);
  const depensesMois = fixedDep + txDep;
  const revenusMois = profile.salaire + transactions.filter(t => t.type === "revenu" && isThisMonth(t.date)).reduce((a, t) => a + t.amount, 0);
  const voyages = transactions.filter(t => t.label === "Voyages" && isThisMonth(t.date)).reduce((a, t) => a + t.amount, 0);

  const byCategory = useMemo(() => {
    const map = {};
    profile.subs.forEach(s => { map[s.name] = (map[s.name] || 0) + s.price; });
    profile.expenses.forEach(e => { map[e.name] = (map[e.name] || 0) + e.price; });
    transactions.filter(t => t.type === "depense" && isThisMonth(t.date)).forEach(t => { map[t.label] = (map[t.label] || 0) + t.amount; });
    return Object.entries(map).map(([name, value]) => ({ name, value })).sort((a, b) => b.value - a.value);
  }, [profile, transactions]);

  return (
    <div className="px-5 pt-6 pb-6 flex flex-col gap-5">
      <SectionTitle sub={`${monthNames[now.getMonth()]} ${now.getFullYear()}`}>Statistiques</SectionTitle>

      <div className="grid grid-cols-2 gap-3">
        <Card className="flex flex-col gap-1">
          <span className="text-[11px] uppercase tracking-wide" style={{ color: INK, opacity: 0.5 }}>Dépenses du mois</span>
          <span className="text-xl font-bold" style={{ color: BRICK, fontFamily: "'Fraunces',serif" }}>{fmt(depensesMois)}</span>
        </Card>
        <Card className="flex flex-col gap-1">
          <span className="text-[11px] uppercase tracking-wide" style={{ color: INK, opacity: 0.5 }}>Revenus du mois</span>
          <span className="text-xl font-bold" style={{ color: EMERALD, fontFamily: "'Fraunces',serif" }}>{fmt(revenusMois)}</span>
        </Card>
        <Card className="flex flex-col gap-1 col-span-2">
          <div className="flex items-center gap-2">
            <Plane size={15} color={STEEL} />
            <span className="text-[11px] uppercase tracking-wide" style={{ color: INK, opacity: 0.5 }}>Voyages</span>
          </div>
          <span className="text-xl font-bold" style={{ color: STEEL, fontFamily: "'Fraunces',serif" }}>{fmt(voyages)}</span>
        </Card>
      </div>

      <Card>
        <p className="text-[13px] font-semibold mb-3" style={{ color: INK }}>Répartition des dépenses</p>
        <div className="w-full h-56">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={byCategory} layout="vertical" margin={{ left: 0 }}>
              <XAxis type="number" hide />
              <YAxis type="category" dataKey="name" width={80} tick={{ fontSize: 11, fill: INK }} axisLine={false} tickLine={false} />
              <Tooltip formatter={(v) => fmt(v)} />
              <Bar dataKey="value" fill={BRASS} radius={[0, 6, 6, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </Card>

      <button onClick={() => { if (window.confirm("Réinitialiser toutes les données ?")) onReset(); }}
        className="text-[12px] font-semibold py-2 text-center" style={{ color: BRICK, opacity: 0.7 }}>
        Réinitialiser les données
      </button>
    </div>
  );
}

/* ---------------------------------- APP ---------------------------------- */
const STORAGE_KEY = "budget-app-state";

export default function App() {
  const [loaded, setLoaded] = useState(false);
  const [stage, setStage] = useState("onboarding");
  const [profile, setProfile] = useState(null);
  const [tab, setTab] = useState("accueil");
  const [accounts, setAccounts] = useState({ bancaire: 2400, especes: 80, epargne: 1500, investissement: 600 });
  const [goals, setGoals] = useState([]);
  const [transactions, setTransactions] = useState([]);
  const [history] = useState([
    { label: "Fév", total: 3600 }, { label: "Mars", total: 3850 }, { label: "Avr", total: 4020 },
    { label: "Mai", total: 4180 }, { label: "Juin", total: 4400 }, { label: "Juil", total: 4580 },
  ]);

  // Charger les données sauvegardées au démarrage (stockage local du téléphone/navigateur)
  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const saved = JSON.parse(raw);
        if (saved.profile) { setProfile(saved.profile); setStage("main"); }
        if (saved.accounts) setAccounts(saved.accounts);
        if (saved.goals) setGoals(saved.goals);
        if (saved.transactions) setTransactions(saved.transactions);
      }
    } catch (e) {
      // pas de données sauvegardées, on démarre l'onboarding
    } finally {
      setLoaded(true);
    }
  }, []);

  // Sauvegarder à chaque changement (une fois le chargement initial terminé)
  useEffect(() => {
    if (!loaded) return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify({ profile, accounts, goals, transactions }));
    } catch (e) {
      console.error("Sauvegarde impossible", e);
    }
  }, [loaded, profile, accounts, goals, transactions]);

  const handleFinish = (data) => { setProfile(data); setStage("main"); };

  const resetApp = () => {
    try { window.localStorage.removeItem(STORAGE_KEY); } catch (e) {}
    setProfile(null); setStage("onboarding"); setAccounts({ bancaire: 2400, especes: 80, epargne: 1500, investissement: 600 });
    setGoals([]); setTransactions([]);
  };

  if (!loaded) {
    return (
      <div className="w-full h-full flex items-center justify-center" style={{ background: PAPER, fontFamily: "'Inter',sans-serif" }}>
        <FontImport />
        <p className="text-sm" style={{ color: INK, opacity: 0.5 }}>Chargement…</p>
      </div>
    );
  }

  if (stage === "onboarding" || !profile) {
    return (
      <div className="w-full h-full" style={{ fontFamily: "'Inter',sans-serif" }}>
        <FontImport />
        <Onboarding onFinish={handleFinish} />
      </div>
    );
  }

  const depensesMensuelles = profile.subs.reduce((a, s) => a + s.price, 0) + profile.expenses.reduce((a, e) => a + e.price, 0);

  const navItems = [
    { id: "accueil", label: "Accueil", Icon: Home },
    { id: "patrimoine", label: "Patrimoine", Icon: Coins },
    { id: "objectifs", label: "Objectifs", Icon: Target },
    { id: "transactions", label: "Transactions", Icon: ArrowLeftRight },
    { id: "calendrier", label: "Calendrier", Icon: CalendarIcon },
    { id: "stats", label: "Stats", Icon: BarChart3 },
  ];

  return (
    <div className="w-full h-full flex flex-col" style={{ background: PAPER, fontFamily: "'Inter',sans-serif" }}>
      <FontImport />
      <div className="flex-1 overflow-y-auto pb-20">
        {tab === "accueil" && <Accueil profile={profile} />}
        {tab === "patrimoine" && <Patrimoine accounts={accounts} setAccounts={setAccounts} history={history} />}
        {tab === "objectifs" && <Objectifs goals={goals} setGoals={setGoals} salaire={profile.salaire} depensesMensuelles={depensesMensuelles} />}
        {tab === "transactions" && <Transactions transactions={transactions} setTransactions={setTransactions} accounts={accounts} setAccounts={setAccounts} />}
        {tab === "calendrier" && <Calendrier profile={profile} transactions={transactions} />}
        {tab === "stats" && <Stats profile={profile} transactions={transactions} onReset={resetApp} />}
      </div>

      <div className="fixed bottom-0 left-0 right-0 px-2 py-2 flex justify-around" style={{ background: "#fff", borderTop: `1px solid ${INK}14` }}>
        {navItems.map(item => {
          const active = tab === item.id;
          return (
            <button key={item.id} onClick={() => setTab(item.id)} className="flex flex-col items-center gap-0.5 px-1 py-1">
              <item.Icon size={19} color={active ? BRASS : INK} strokeWidth={active ? 2.4 : 1.8} style={{ opacity: active ? 1 : 0.45 }} />
              <span className="text-[9px] font-semibold" style={{ color: active ? BRASS : INK, opacity: active ? 1 : 0.45 }}>{item.label}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

function FontImport() {
  return (
    <style>{`
      @import url('https://fonts.googleapis.com/css2?family=Fraunces:wght@500;600;700&family=Inter:wght@400;500;600;700&family=IBM+Plex+Mono:wght@500;600&display=swap');
      * { box-sizing: border-box; }
      input:focus, select:focus { outline: none; }
    `}</style>
  );
}
