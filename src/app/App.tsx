import { useState, useRef, useEffect } from "react";
import {
  Rocket, TrendingUp, Plus, X, ChevronUp, ChevronDown, Star,
  Bell, Search, ArrowUpRight, Eye, EyeOff, Trash2, Edit3,
  BarChart2, Users, Globe, Lock, CheckCircle, AlertCircle,
  ArrowLeft, Crown,
} from "lucide-react";
import { BarChart, Bar, XAxis, Cell, Tooltip } from "recharts";

// ── Types ────────────────────────────────────────────────────────────────────

type Page = "investors" | "create" | "portfolios";
type Period = "1W" | "1M" | "3M" | "YTD" | "1Y" | "All";

const PERIODS: Period[] = ["1W", "1M", "3M", "YTD", "1Y", "All"];

// ── Fake data ────────────────────────────────────────────────────────────────

const sparkData = (seed: number, len = 12) =>
  Array.from({ length: len }, (_, i) => ({
    i,
    v: 100 + Math.sin((i + seed) * 0.9) * 18 + i * seed * 0.4,
  }));

// Richer chart data per period per investor
const chartData = (seed: number, points: number, trend: number) =>
  Array.from({ length: points }, (_, i) => ({
    i,
    v: parseFloat((100 + Math.sin((i + seed) * 0.7) * 12 + i * trend).toFixed(2)),
  }));

type Investor = {
  rank: number;
  portfolio: string;
  name: string;
  handle: string;
  description: string;
  strategy: string;
  since: string;
  returns: Record<Period, number>;
  followers: number;
  verified: boolean;
  spark: { i: number; v: number }[];
  charts: Record<Period, { i: number; v: number }[]>;
  holdings: { symbol: string; alloc: number; sector: string }[];
};

const investors: Investor[] = [
  {
    rank: 1, portfolio: "AI Infrastructure Fund", name: "Miriam Osei-Bonsu", handle: "@miriam_ob",
    description: "High-conviction bets on the picks-and-shovels layer of the AI stack. Data centers, chip fabs, networking.",
    strategy: "Growth / Thematic", since: "Feb 2021",
    returns: { "1W": 6.2, "1M": 18.7, "3M": 41.3, YTD: 84.2, "1Y": 142.7, All: 318.4 },
    followers: 28400, verified: true, spark: sparkData(1),
    charts: { "1W": chartData(1, 7, 0.9), "1M": chartData(1, 30, 0.6), "3M": chartData(1, 90, 0.46), YTD: chartData(1, 52, 0.5), "1Y": chartData(1, 52, 0.7), All: chartData(1, 60, 1.2) },
    holdings: [{ symbol: "NVDA", alloc: 38, sector: "Semiconductors" }, { symbol: "SMCI", alloc: 22, sector: "Hardware" }, { symbol: "ANET", alloc: 18, sector: "Networking" }, { symbol: "CDNS", alloc: 13, sector: "EDA Software" }, { symbol: "MRVL", alloc: 9, sector: "Semiconductors" }],
  },
  {
    rank: 2, portfolio: "Pacific Growth Select", name: "Taro Nakashima", handle: "@taronaka",
    description: "Concentrated positions in Asia-Pacific technology and consumer leaders with dominant market share.",
    strategy: "Growth / Regional", since: "Jun 2020",
    returns: { "1W": 4.1, "1M": 14.2, "3M": 33.8, YTD: 71.5, "1Y": 118.3, All: 241.6 },
    followers: 19800, verified: true, spark: sparkData(2),
    charts: { "1W": chartData(2, 7, 0.6), "1M": chartData(2, 30, 0.47), "3M": chartData(2, 90, 0.38), YTD: chartData(2, 52, 0.42), "1Y": chartData(2, 52, 0.6), All: chartData(2, 60, 0.9) },
    holdings: [{ symbol: "TSM", alloc: 32, sector: "Semiconductors" }, { symbol: "SEA", alloc: 24, sector: "Consumer Tech" }, { symbol: "BIDU", alloc: 20, sector: "Internet" }, { symbol: "SONY", alloc: 14, sector: "Consumer Electronics" }, { symbol: "GRAB", alloc: 10, sector: "Mobility" }],
  },
  {
    rank: 3, portfolio: "Deep Value Compounders", name: "Elara Voss", handle: "@elara_v",
    description: "Patient capital allocated to businesses trading below intrinsic value with strong reinvestment runways.",
    strategy: "Value / Long-term", since: "Jan 2019",
    returns: { "1W": 5.8, "1M": 11.4, "3M": 28.2, YTD: 63.8, "1Y": 99.1, All: 187.3 },
    followers: 15200, verified: false, spark: sparkData(3),
    charts: { "1W": chartData(3, 7, 0.8), "1M": chartData(3, 30, 0.38), "3M": chartData(3, 90, 0.31), YTD: chartData(3, 52, 0.36), "1Y": chartData(3, 52, 0.5), All: chartData(3, 60, 0.75) },
    holdings: [{ symbol: "BRK.B", alloc: 28, sector: "Financials" }, { symbol: "LEN", alloc: 22, sector: "Homebuilding" }, { symbol: "OVV", alloc: 20, sector: "Energy" }, { symbol: "WRK", alloc: 17, sector: "Packaging" }, { symbol: "GILD", alloc: 13, sector: "Biotech" }],
  },
  {
    rank: 4, portfolio: "Macro Momentum Portfolio", name: "Dmitri Volkov", handle: "@dvolkov",
    description: "Top-down macro driven; rotates between sectors, commodities and currencies based on global capital flows.",
    strategy: "Macro / Momentum", since: "Mar 2022",
    returns: { "1W": 3.2, "1M": 9.8, "3M": 24.5, YTD: 58.4, "1Y": 87.6, All: 162.9 },
    followers: 12600, verified: true, spark: sparkData(4),
    charts: { "1W": chartData(4, 7, 0.46), "1M": chartData(4, 30, 0.33), "3M": chartData(4, 90, 0.27), YTD: chartData(4, 52, 0.33), "1Y": chartData(4, 52, 0.44), All: chartData(4, 60, 0.65) },
    holdings: [{ symbol: "GLD", alloc: 30, sector: "Commodities" }, { symbol: "XLE", alloc: 25, sector: "Energy ETF" }, { symbol: "UUP", alloc: 20, sector: "USD" }, { symbol: "TLT", alloc: 15, sector: "Bonds" }, { symbol: "DBA", alloc: 10, sector: "Agriculture" }],
  },
  {
    rank: 5, portfolio: "Emerging Tech Leaders", name: "Priya Anand", handle: "@priyainvests",
    description: "Early-stage public companies at the frontier of software, biotech and clean energy disruption.",
    strategy: "Growth / Multi-sector", since: "Sep 2022",
    returns: { "1W": 2.4, "1M": 7.3, "3M": 19.1, YTD: 49.2, "1Y": 72.4, All: 134.1 },
    followers: 9300, verified: false, spark: sparkData(5),
    charts: { "1W": chartData(5, 7, 0.34), "1M": chartData(5, 30, 0.24), "3M": chartData(5, 90, 0.21), YTD: chartData(5, 52, 0.28), "1Y": chartData(5, 52, 0.37), All: chartData(5, 60, 0.55) },
    holdings: [{ symbol: "IONQ", alloc: 25, sector: "Quantum" }, { symbol: "RXRX", alloc: 22, sector: "Biotech AI" }, { symbol: "ENPH", alloc: 20, sector: "Clean Energy" }, { symbol: "ASTS", alloc: 18, sector: "Satellite" }, { symbol: "RKLB", alloc: 15, sector: "Aerospace" }],
  },
  {
    rank: 6, portfolio: "Latin America Opportunities", name: "Sebastián Cruz", handle: "@sebcruz",
    description: "Concentrated exposure to LatAm fintech, e-commerce and digital infrastructure leaders.",
    strategy: "Growth / Regional", since: "Nov 2021",
    returns: { "1W": 1.8, "1M": 5.9, "3M": 14.7, YTD: 41.7, "1Y": 61.0, All: 98.5 },
    followers: 7100, verified: false, spark: sparkData(6),
    charts: { "1W": chartData(6, 7, 0.26), "1M": chartData(6, 30, 0.2), "3M": chartData(6, 90, 0.16), YTD: chartData(6, 52, 0.24), "1Y": chartData(6, 52, 0.31), All: chartData(6, 60, 0.45) },
    holdings: [{ symbol: "MELI", alloc: 35, sector: "E-commerce" }, { symbol: "NU", alloc: 28, sector: "Fintech" }, { symbol: "STNE", alloc: 20, sector: "Payments" }, { symbol: "XP", alloc: 17, sector: "Brokerage" }],
  },
  {
    rank: 7, portfolio: "Global Dividend Growth", name: "Yuki Tanaka", handle: "@yukitrades",
    description: "International dividend growers with 10+ year payout histories and low payout ratios.",
    strategy: "Income / Global", since: "Jan 2020",
    returns: { "1W": -2.3, "1M": -4.1, "3M": -6.8, YTD: -8.3, "1Y": 22.5, All: 44.2 },
    followers: 5400, verified: false, spark: sparkData(7),
    charts: { "1W": chartData(7, 7, -0.33), "1M": chartData(7, 30, -0.14), "3M": chartData(7, 90, -0.08), YTD: chartData(7, 52, -0.05), "1Y": chartData(7, 52, 0.12), All: chartData(7, 60, 0.2) },
    holdings: [{ symbol: "NESN", alloc: 28, sector: "Consumer Staples" }, { symbol: "ASML", alloc: 24, sector: "Semiconductors" }, { symbol: "NOVN", alloc: 22, sector: "Pharma" }, { symbol: "SAP", alloc: 16, sector: "Enterprise Software" }, { symbol: "SHEL", alloc: 10, sector: "Energy" }],
  },
];

type Portfolio = {
  id: number;
  name: string;
  description: string;
  tickers: { symbol: string; alloc: number }[];
  ytd: number;
  followers: number;
  published: boolean;
  created: string;
  spark: { i: number; v: number }[];
};

const initialPortfolios: Portfolio[] = [
  {
    id: 1, name: "Tech Growth 2024", description: "High-conviction bets on AI infrastructure and consumer platforms.",
    tickers: [{ symbol: "NVDA", alloc: 35 }, { symbol: "MSFT", alloc: 28 }, { symbol: "AAPL", alloc: 22 }, { symbol: "META", alloc: 15 }],
    ytd: 61.4, followers: 312, published: true, created: "Jan 3, 2024", spark: sparkData(8),
  },
  {
    id: 2, name: "Dividend Kings", description: "Blue-chip dividend compounders for steady income.",
    tickers: [{ symbol: "JNJ", alloc: 30 }, { symbol: "KO", alloc: 25 }, { symbol: "PG", alloc: 27 }, { symbol: "VZ", alloc: 18 }],
    ytd: 14.2, followers: 89, published: true, created: "Mar 11, 2024", spark: sparkData(9),
  },
  {
    id: 3, name: "Emerging Markets", description: "Asymmetric exposure to high-growth emerging market leaders.",
    tickers: [{ symbol: "BABA", alloc: 40 }, { symbol: "SE", alloc: 35 }, { symbol: "MELI", alloc: 25 }],
    ytd: -3.7, followers: 41, published: false, created: "May 22, 2024", spark: sparkData(10),
  },
];

const ACCENT_COLORS = ["#c9993a", "#4caf7d", "#7b6cf6", "#5badd6", "#e05252", "#f0a500"];

// ── Micro components ─────────────────────────────────────────────────────────

function Spark({ data, positive, width = 80, height = 32 }: { data: { v: number }[]; positive: boolean; width?: number; height?: number }) {
  const values = data.map(d => d.v);
  const min = Math.min(...values);
  const max = Math.max(...values);
  const range = max - min || 1;
  const pad = 2;
  const pts = values.map((v, i) => {
    const x = pad + (i / (values.length - 1)) * (width - pad * 2);
    const y = pad + (1 - (v - min) / range) * (height - pad * 2);
    return `${x},${y}`;
  }).join(" ");
  const color = positive ? "#4caf7d" : "#e05252";
  return (
    <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`} fill="none">
      <polyline points={pts} stroke={color} strokeWidth={1.5} strokeLinejoin="round" strokeLinecap="round" />
    </svg>
  );
}

function PerformanceChart({ data, positive, height = 200 }: { data: { v: number }[]; positive: boolean; height?: number }) {
  const values = data.map(d => d.v);
  const min = Math.min(...values);
  const max = Math.max(...values);
  const range = max - min || 1;
  const W = 800; const H = height;
  const padX = 4; const padY = 8;
  const pts = values.map((v, i) => {
    const x = padX + (i / (values.length - 1)) * (W - padX * 2);
    const y = padY + (1 - (v - min) / range) * (H - padY * 2);
    return [x, y] as [number, number];
  });
  const color = positive ? "#4caf7d" : "#e05252";
  const d = pts.map((p, i) => `${i === 0 ? "M" : "L"}${p[0]},${p[1]}`).join(" ");
  // Y axis labels
  const yLabels = [max, (max + min) / 2, min].map((v, i) => ({
    v: v.toFixed(1),
    y: padY + (i / 2) * (H - padY * 2),
  }));
  return (
    <div className="w-full overflow-hidden" style={{ height }}>
      <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" width="100%" height={height} style={{ display: "block" }}>
        {/* Y gridlines */}
        {yLabels.map((l, i) => (
          <line key={i} x1={padX} x2={W - padX} y1={l.y} y2={l.y} stroke="rgba(255,255,255,0.05)" strokeWidth={1} />
        ))}
        {/* Fill under curve */}
        <path
          d={`${d} L${pts[pts.length - 1][0]},${H} L${pts[0][0]},${H} Z`}
          fill={color} opacity={0.06}
        />
        {/* Line */}
        <path d={d} stroke={color} strokeWidth={2} fill="none" strokeLinejoin="round" strokeLinecap="round" />
        {/* Last dot */}
        <circle cx={pts[pts.length - 1][0]} cy={pts[pts.length - 1][1]} r={3} fill={color} />
      </svg>
      {/* Y axis labels — overlaid via absolute, rendered outside SVG to avoid key issues */}
    </div>
  );
}

function Pill({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return (
    <span className={`inline-flex items-center gap-1 px-2 py-0.5 text-xs font-mono tracking-wide rounded-sm ${className}`}>
      {children}
    </span>
  );
}

function ReturnBadge({ value, size = "sm" }: { value: number; size?: "sm" | "lg" }) {
  const pos = value >= 0;
  const cls = size === "lg" ? "text-2xl font-black" : "text-sm font-medium";
  return (
    <span className={`inline-flex items-center gap-0.5 font-mono ${cls} ${pos ? "text-emerald-400" : "text-red-400"}`}>
      {pos ? <span className="leading-none">+</span> : <ChevronDown size={size === "lg" ? 20 : 14} />}
      {Math.abs(value).toFixed(1)}%
    </span>
  );
}

function SectionLabel({ n, label }: { n: string; label: string }) {
  return <p className="font-mono text-xs text-primary tracking-[0.25em] mb-2">{n} — {label}</p>;
}

// ── Period Tabs ───────────────────────────────────────────────────────────────

function PeriodTabs({ value, onChange }: { value: Period; onChange: (p: Period) => void }) {
  return (
    <div className="flex items-center gap-0 border border-border">
      {PERIODS.map(p => (
        <button key={p} onClick={() => onChange(p)}
          className={`px-3 py-1.5 text-[10px] font-mono tracking-widest transition-colors ${p === value ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:text-foreground"}`}>
          {p}
        </button>
      ))}
    </div>
  );
}

// ── Period Dropdown ───────────────────────────────────────────────────────────

function PeriodDropdown({ value, onChange }: { value: Period; onChange: (p: Period) => void }) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const h = (e: MouseEvent) => { if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false); };
    document.addEventListener("mousedown", h);
    return () => document.removeEventListener("mousedown", h);
  }, []);

  return (
    <div ref={ref} className="relative inline-block">
      <button onClick={() => setOpen(o => !o)}
        className="flex items-center gap-1 px-2 py-0.5 border border-primary/40 text-primary text-[10px] font-mono tracking-widest hover:border-primary transition-colors">
        {value}
        <ChevronDown size={10} className={`transition-transform ${open ? "rotate-180" : ""}`} />
      </button>
      {open && (
        <div className="absolute top-full left-0 mt-1 z-30 bg-card border border-border shadow-xl min-w-[5rem]">
          {PERIODS.map(p => (
            <button key={p} onClick={() => { onChange(p); setOpen(false); }}
              className={`block w-full text-left px-3 py-1.5 text-[10px] font-mono tracking-widest transition-colors ${p === value ? "text-primary bg-primary/10" : "text-muted-foreground hover:text-foreground hover:bg-secondary"}`}>
              {p}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

// ── Nav ───────────────────────────────────────────────────────────────────────

function Nav({ page, setPage }: { page: Page; setPage: (p: Page) => void }) {
  const links: { label: string; key: Page }[] = [
    { label: "INVESTORS", key: "investors" },
    { label: "CREATE", key: "create" },
    { label: "MY PORTFOLIOS", key: "portfolios" },
  ];

  return (
    <header className="sticky top-0 z-40 border-b border-border bg-background/95 backdrop-blur-md" style={{ fontFamily: "'DM Sans', sans-serif" }}>
      <div className="max-w-6xl mx-auto px-6 flex items-center h-14 gap-8">
        <button onClick={() => setPage("investors")} className="flex items-center gap-2 mr-4">
          <Rocket size={16} className="text-primary" />
          <span className="font-mono text-sm font-medium text-foreground tracking-tight">
            Rocket<span className="text-primary">Investor</span>
          </span>
        </button>
        <nav className="flex items-center gap-0.5">
          {links.map(({ label, key }) => (
            <button key={key} onClick={() => setPage(key)}
              className={`px-4 py-1.5 text-xs font-mono tracking-widest transition-colors ${page === key ? "text-primary border-b border-primary" : "text-muted-foreground hover:text-foreground"}`}>
              {label}
            </button>
          ))}
        </nav>
        <div className="ml-auto flex items-center gap-3">
          <button className="p-1.5 text-muted-foreground hover:text-foreground transition-colors"><Search size={15} /></button>
          <button className="p-1.5 text-muted-foreground hover:text-foreground transition-colors"><Bell size={15} /></button>
          <button onClick={() => setPage("create")}
            className="flex items-center gap-1.5 px-4 py-1.5 bg-primary text-primary-foreground text-xs font-mono tracking-widest hover:bg-primary/90 transition-colors">
            <Plus size={12} />CREATE
          </button>
        </div>
      </div>
    </header>
  );
}

// ── Investor Detail View ──────────────────────────────────────────────────────

function InvestorDetail({ inv, onBack, subscribed, onSubscribe }: {
  inv: Investor;
  onBack: () => void;
  subscribed: boolean;
  onSubscribe: () => void;
}) {
  const [period, setPeriod] = useState<Period>("YTD");
  const [followed, setFollowed] = useState(false);
  const positive = inv.returns[period] >= 0;


  return (
    <div className="max-w-6xl mx-auto px-6 pt-8 pb-16">
      {/* Back */}
      <button onClick={onBack} className="flex items-center gap-2 text-xs font-mono text-muted-foreground hover:text-foreground transition-colors mb-8">
        <ArrowLeft size={13} />BACK TO INVESTORS
      </button>

      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-start justify-between gap-6 mb-10">
        <div className="flex items-start gap-4">
          <div className="w-12 h-12 rounded-full flex items-center justify-center text-sm font-bold shrink-0"
            style={{ background: `hsl(${(inv.rank * 47) % 360}, 40%, 25%)`, color: `hsl(${(inv.rank * 47) % 360}, 70%, 70%)` }}>
            {inv.name.split(" ").map(n => n[0]).join("").slice(0, 2)}
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-2xl font-black text-foreground" style={{ fontFamily: "'Playfair Display', serif" }}>{inv.portfolio}</h1>
              {inv.verified && <Star size={14} className="text-primary fill-primary" />}
            </div>
            <p className="text-sm text-muted-foreground font-mono mt-0.5">{inv.name} · {inv.handle}</p>
            <p className="text-xs text-muted-foreground mt-2 max-w-xl leading-relaxed">{inv.description}</p>
            <div className="flex items-center gap-3 mt-3">
              <Pill className="bg-secondary border border-border text-muted-foreground">{inv.strategy}</Pill>
              <span className="font-mono text-[10px] text-muted-foreground">Since {inv.since}</span>
            </div>
          </div>
        </div>
        <div className="flex items-center gap-3 shrink-0">
          <div className="text-right">
            <p className="font-mono text-[10px] text-muted-foreground tracking-widest">FOLLOWERS</p>
            <p className="font-mono text-lg font-bold text-foreground">{inv.followers.toLocaleString()}</p>
          </div>
          <button onClick={() => setFollowed(f => !f)}
            className={`px-5 py-2 text-xs font-mono tracking-widest transition-colors ${followed ? "bg-secondary border border-border text-muted-foreground" : "bg-primary text-primary-foreground hover:bg-primary/90"}`}>
            {followed ? "FOLLOWING" : "FOLLOW"}
          </button>
        </div>
      </div>

      <div className="grid lg:grid-cols-[1fr_320px] gap-8">
        {/* Left: performance */}
        <div className="space-y-6">
          {/* Return KPIs */}
          <div className="grid grid-cols-3 sm:grid-cols-6 gap-px bg-border">
            {PERIODS.map(p => (
              <button key={p} onClick={() => setPeriod(p)}
                className={`flex flex-col items-center py-4 px-2 transition-colors ${p === period ? "bg-secondary" : "bg-card hover:bg-secondary/50"}`}>
                <span className="font-mono text-[9px] text-muted-foreground tracking-widest mb-1">{p}</span>
                <ReturnBadge value={inv.returns[p]} />
              </button>
            ))}
          </div>

          {/* Chart */}
          <div className="bg-card border border-border p-6">
            <div className="flex items-center justify-between mb-4">
              <p className="font-mono text-[10px] text-muted-foreground tracking-widest">PERFORMANCE — {period}</p>
              <ReturnBadge value={inv.returns[period]} size="lg" />
            </div>
            <PerformanceChart data={inv.charts[period]} positive={inv.returns[period] >= 0} height={200} />
          </div>

          {/* Holdings — gated */}
          <div className="bg-card border border-border p-6">
            <div className="flex items-center justify-between mb-5">
              <p className="font-mono text-[10px] text-muted-foreground tracking-widest">HOLDINGS</p>
              {!subscribed && (
                <Pill className="bg-primary/10 border border-primary/30 text-primary">
                  <Crown size={10} />PREMIUM
                </Pill>
              )}
            </div>

            <div className="relative">
              {/* Always show the allocation bars */}
              <div className="space-y-3">
                {inv.holdings.map((h, i) => (
                  <div key={i} className="flex items-center gap-3">
                    <div className={`font-mono text-xs w-14 shrink-0 ${subscribed ? "text-foreground" : "text-transparent select-none bg-secondary/80 rounded-sm"}`}>
                      {subscribed ? h.symbol : "████"}
                    </div>
                    <div className="flex-1 h-1.5 bg-secondary overflow-hidden">
                      <div className="h-full transition-all" style={{ width: subscribed ? `${h.alloc}%` : `${h.alloc}%`, background: subscribed ? ACCENT_COLORS[i % ACCENT_COLORS.length] : "rgba(201,153,58,0.2)" }} />
                    </div>
                    <span className={`font-mono text-xs w-8 text-right shrink-0 ${subscribed ? "text-muted-foreground" : "text-transparent select-none bg-secondary/80 rounded-sm"}`}>
                      {subscribed ? `${h.alloc}%` : "██%"}
                    </span>
                  </div>
                ))}
              </div>

              {/* Paywall overlay */}
              {!subscribed && (
                <div className="absolute inset-0 flex flex-col items-center justify-center bg-card/80 backdrop-blur-[3px]">
                  <Crown size={22} className="text-primary mb-3" />
                  <p className="font-mono text-xs text-foreground font-bold mb-1 tracking-widest">SUBSCRIBE TO UNLOCK</p>
                  <p className="text-xs text-muted-foreground mb-4 text-center max-w-[200px] leading-relaxed">See exact positions and allocation weights</p>
                  <button onClick={onSubscribe}
                    className="flex items-center gap-2 px-5 py-2 bg-primary text-primary-foreground text-xs font-mono tracking-widest hover:bg-primary/90 transition-colors">
                    <TrendingUp size={12} />$49 / MONTH
                  </button>
                </div>
              )}
            </div>

            {subscribed && (
              <div className="mt-4 pt-4 border-t border-border grid grid-cols-2 gap-2">
                {inv.holdings.map((h, i) => (
                  <div key={h.symbol} className="flex items-center gap-2">
                    <div className="w-1.5 h-1.5 rounded-full shrink-0" style={{ background: ACCENT_COLORS[i % ACCENT_COLORS.length] }} />
                    <span className="font-mono text-xs text-foreground">{h.symbol}</span>
                    <span className="font-mono text-[10px] text-muted-foreground ml-auto">{h.sector}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Right: sidebar stats */}
        <div className="space-y-4">
          <div className="bg-card border border-border p-5 space-y-4">
            <p className="font-mono text-[10px] text-muted-foreground tracking-widest">PORTFOLIO STATS</p>
            {[
              { label: "RANK", value: `#${inv.rank} overall` },
              { label: "STRATEGY", value: inv.strategy },
              { label: "SINCE", value: inv.since },
              { label: "FOLLOWERS", value: inv.followers.toLocaleString() },
              { label: "HOLDINGS", value: subscribed ? `${inv.holdings.length} positions` : "Hidden — subscribe" },
            ].map(({ label, value }) => (
              <div key={label} className="flex items-center justify-between py-2 border-b border-border last:border-0">
                <span className="font-mono text-[10px] text-muted-foreground tracking-widest">{label}</span>
                <span className="font-mono text-xs text-foreground">{value}</span>
              </div>
            ))}
          </div>

          {/* Mini chart for each period */}
          <div className="bg-card border border-border p-5">
            <p className="font-mono text-[10px] text-muted-foreground tracking-widest mb-4">ALL PERIODS</p>
            <div className="space-y-2">
              {PERIODS.map(p => (
                <div key={p} className="flex items-center justify-between">
                  <span className="font-mono text-[10px] text-muted-foreground w-8">{p}</span>
                  <Spark data={inv.charts[p]} positive={inv.returns[p] >= 0} width={80} height={24} />
                  <ReturnBadge value={inv.returns[p]} />
                </div>
              ))}
            </div>
          </div>

          {!subscribed && (
            <div className="relative border border-primary/20 bg-card p-5 overflow-hidden">
              <div className="absolute inset-0 opacity-[0.04]"
                style={{ backgroundImage: "repeating-linear-gradient(45deg, #c9993a, #c9993a 1px, transparent 1px, transparent 8px)" }} />
              <div className="relative">
                <Crown size={16} className="text-primary mb-2" />
                <p className="text-sm font-bold text-foreground mb-1" style={{ fontFamily: "'Playfair Display', serif" }}>Unlock Holdings</p>
                <p className="text-xs text-muted-foreground leading-relaxed mb-4">See exact positions, allocation weights, and get real-time trade alerts.</p>
                <button onClick={onSubscribe} className="w-full py-2.5 bg-primary text-primary-foreground text-xs font-mono tracking-widest hover:bg-primary/90 transition-colors">
                  SUBSCRIBE — $49/MO
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

// ── Investors page ────────────────────────────────────────────────────────────

function InvestorsPage({ subscribed, onSubscribe }: { subscribed: boolean; onSubscribe: () => void }) {
  const [tab, setTab] = useState<"return" | "followed">("return");
  const [period, setPeriod] = useState<Period>("YTD");
  const [selected, setSelected] = useState<Investor | null>(null);

  const sorted = [...investors].sort((a, b) =>
    tab === "return" ? b.returns[period] - a.returns[period] : b.followers - a.followers
  );

  if (selected) {
    return <InvestorDetail inv={selected} onBack={() => setSelected(null)} subscribed={subscribed} onSubscribe={onSubscribe} />;
  }

  return (
    <section className="max-w-6xl mx-auto px-6 pt-14 pb-10">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-8">
        <div>
          <SectionLabel n="§ 01" label="DISCOVERY" />
          <h1 className="text-4xl md:text-5xl font-black text-foreground leading-none" style={{ fontFamily: "'Playfair Display', serif" }}>
            Top Investors<br /><span className="italic text-primary">by Performance</span>
          </h1>
          <p className="mt-3 text-sm text-muted-foreground max-w-md leading-relaxed">
            Verified portfolios ranked by audited returns. Real positions, real results.
          </p>
        </div>
        <div className="flex items-center gap-0 border border-border self-start md:self-auto">
          {(["return", "followed"] as const).map(t => (
            <button key={t} onClick={() => setTab(t)}
              className={`px-4 py-2 text-xs font-mono tracking-widest transition-colors ${tab === t ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:text-foreground"}`}>
              {t === "return" ? "HIGHEST RETURN" : "MOST FOLLOWED"}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-[2rem_1fr_5rem_6rem_5rem_5rem] items-center gap-4 px-4 py-2 border-b border-border">
        <span className="font-mono text-[10px] text-muted-foreground">#</span>
        <span className="font-mono text-[10px] text-muted-foreground tracking-widest">PORTFOLIO</span>
        <span className="font-mono text-[10px] text-muted-foreground tracking-widest text-right">TREND</span>
        <div className="flex justify-end"><PeriodDropdown value={period} onChange={setPeriod} /></div>
        <span className="font-mono text-[10px] text-muted-foreground tracking-widest text-right">FOLLOWERS</span>
        <span className="font-mono text-[10px] text-muted-foreground tracking-widest text-right">ACTION</span>
      </div>

      <div className="divide-y divide-border">
        {sorted.map((inv, i) => (
          <div key={inv.handle}
            onClick={() => setSelected(inv)}
            className="grid grid-cols-[2rem_1fr_5rem_6rem_5rem_5rem] items-center gap-4 px-4 py-4 hover:bg-secondary/50 transition-colors group cursor-pointer">
            <span className={`font-mono text-sm ${i === 0 ? "text-primary font-bold" : "text-muted-foreground"}`}>
              {String(i + 1).padStart(2, "0")}
            </span>
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold shrink-0"
                style={{ background: `hsl(${(inv.rank * 47) % 360}, 40%, 25%)`, color: `hsl(${(inv.rank * 47) % 360}, 70%, 70%)` }}>
                {inv.name.split(" ").map(n => n[0]).join("").slice(0, 2)}
              </div>
              <div className="min-w-0">
                <div className="flex items-center gap-1.5">
                  <span className="text-sm font-medium text-foreground truncate group-hover:text-primary transition-colors">{inv.portfolio}</span>
                  {inv.verified && <Star size={11} className="text-primary fill-primary shrink-0" />}
                </div>
                <span className="text-xs font-mono text-muted-foreground">{inv.name}</span>
              </div>
            </div>
            <div className="flex justify-end">
              <Spark data={inv.spark} positive={inv.returns[period] >= 0} />
            </div>
            <div className="text-right"><ReturnBadge value={inv.returns[period]} /></div>
            <div className="text-right">
              <span className="font-mono text-sm text-foreground">{inv.followers.toLocaleString()}</span>
            </div>
            <div className="flex justify-end">
              <span className="flex items-center gap-1 px-3 py-1 border border-border text-xs font-mono text-muted-foreground group-hover:border-primary group-hover:text-primary transition-colors opacity-0 group-hover:opacity-100">
                VIEW <ArrowUpRight size={10} />
              </span>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

// ── Portfolio Detail View (My Portfolios) ─────────────────────────────────────

function PortfolioDetail({ portfolio, onBack, onToggle, onDelete }: {
  portfolio: Portfolio;
  onBack: () => void;
  onToggle: () => void;
  onDelete: () => void;
}) {
  const [period, setPeriod] = useState<Period>("YTD");
  const positive = portfolio.ytd >= 0;

  // Generate per-period chart data from spark
  const fullChart = sparkData(portfolio.id * 3, 52);

  return (
    <div className="max-w-6xl mx-auto px-6 pt-8 pb-16">
      <button onClick={onBack} className="flex items-center gap-2 text-xs font-mono text-muted-foreground hover:text-foreground transition-colors mb-8">
        <ArrowLeft size={13} />BACK TO MY PORTFOLIOS
      </button>

      <div className="flex flex-col md:flex-row md:items-start justify-between gap-6 mb-10">
        <div>
          <div className="flex items-center gap-3 mb-1">
            <h1 className="text-2xl font-black text-foreground" style={{ fontFamily: "'Playfair Display', serif" }}>{portfolio.name}</h1>
            <Pill className={portfolio.published ? "bg-emerald-950 text-emerald-400 border border-emerald-900/50" : "bg-secondary text-muted-foreground border border-border"}>
              {portfolio.published ? "LIVE" : "DRAFT"}
            </Pill>
          </div>
          <p className="text-sm text-muted-foreground leading-relaxed max-w-xl">{portfolio.description}</p>
          <p className="font-mono text-[10px] text-muted-foreground mt-2">Since {portfolio.created}</p>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <button className="flex items-center gap-1.5 px-4 py-2 border border-border text-xs font-mono text-muted-foreground hover:text-foreground hover:border-foreground/30 transition-colors">
            <Edit3 size={12} />EDIT
          </button>
          <button onClick={onToggle}
            className={`flex items-center gap-1.5 px-4 py-2 text-xs font-mono tracking-widest transition-colors ${portfolio.published ? "border border-border text-muted-foreground hover:border-red-800 hover:text-red-400" : "bg-primary text-primary-foreground hover:bg-primary/90"}`}>
            {portfolio.published ? <><EyeOff size={12} />UNPUBLISH</> : <><Globe size={12} />PUBLISH</>}
          </button>
          <button onClick={onDelete} className="p-2 border border-border text-muted-foreground hover:border-red-800 hover:text-red-400 transition-colors">
            <Trash2 size={14} />
          </button>
        </div>
      </div>

      <div className="grid lg:grid-cols-[1fr_280px] gap-8">
        <div className="space-y-6">
          {/* KPI row */}
          <div className="grid grid-cols-3 gap-px bg-border">
            {[
              { label: "YTD RETURN", el: <ReturnBadge value={portfolio.ytd} size="lg" /> },
              { label: "FOLLOWERS", el: <span className="font-mono text-2xl font-black text-foreground">{portfolio.followers}</span> },
              { label: "POSITIONS", el: <span className="font-mono text-2xl font-black text-foreground">{portfolio.tickers.length}</span> },
            ].map(({ label, el }) => (
              <div key={label} className="bg-card px-5 py-4">
                <p className="font-mono text-[10px] text-muted-foreground tracking-widest mb-1">{label}</p>
                {el}
              </div>
            ))}
          </div>

          {/* Chart */}
          <div className="bg-card border border-border p-6">
            <div className="flex items-center justify-between mb-4">
              <p className="font-mono text-[10px] text-muted-foreground tracking-widest">PERFORMANCE</p>
              <PeriodTabs value={period} onChange={setPeriod} />
            </div>
            <PerformanceChart data={fullChart} positive={positive} height={180} />
          </div>

          {/* Holdings */}
          <div className="bg-card border border-border p-6">
            <p className="font-mono text-[10px] text-muted-foreground tracking-widest mb-5">HOLDINGS</p>
            <div className="space-y-4">
              {portfolio.tickers.map((t, i) => (
                <div key={t.symbol} className="space-y-1.5">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <div className="w-2 h-2 rounded-full" style={{ background: ACCENT_COLORS[i % ACCENT_COLORS.length] }} />
                      <span className="font-mono text-sm text-foreground">{t.symbol}</span>
                    </div>
                    <span className="font-mono text-sm text-primary">{t.alloc}%</span>
                  </div>
                  <div className="h-1.5 bg-secondary overflow-hidden">
                    <div className="h-full" style={{ width: `${t.alloc}%`, background: ACCENT_COLORS[i % ACCENT_COLORS.length] }} />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Sidebar */}
        <div className="space-y-4">
          <div className="bg-card border border-border p-5">
            <p className="font-mono text-[10px] text-muted-foreground tracking-widest mb-4">ALLOCATION CHART</p>
            <BarChart width={230} height={160} data={portfolio.tickers} margin={{ top: 0, right: 0, bottom: 0, left: -20 }}>
              <XAxis dataKey="symbol" tick={{ fontSize: 9, fontFamily: "DM Mono", fill: "#7a7060" }} axisLine={false} tickLine={false} />
              <Tooltip
                contentStyle={{ background: "#141210", border: "1px solid rgba(201,153,58,0.15)", borderRadius: 0, fontFamily: "DM Mono", fontSize: 11 }}
                formatter={(v: number) => [`${v}%`, "Allocation"]}
                labelStyle={{ color: "#f0ece4" }}
                itemStyle={{ color: "#c9993a" }}
                cursor={{ fill: "rgba(255,255,255,0.03)" }}
              />
              <Bar dataKey="alloc" radius={0}>
                {portfolio.tickers.map((t, i) => (
                  <Cell key={`cell-${t.symbol}`} fill={ACCENT_COLORS[i % ACCENT_COLORS.length]} />
                ))}
              </Bar>
            </BarChart>
          </div>

          <div className="bg-card border border-border p-5 space-y-3">
            <p className="font-mono text-[10px] text-muted-foreground tracking-widest">QUICK STATS</p>
            {[
              { label: "STATUS", value: portfolio.published ? "Published" : "Draft" },
              { label: "CREATED", value: portfolio.created },
              { label: "POSITIONS", value: portfolio.tickers.length },
              { label: "FOLLOWERS", value: portfolio.followers },
            ].map(({ label, value }) => (
              <div key={label} className="flex items-center justify-between py-2 border-b border-border last:border-0">
                <span className="font-mono text-[10px] text-muted-foreground tracking-widest">{label}</span>
                <span className="font-mono text-xs text-foreground">{value}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

// ── Create page ───────────────────────────────────────────────────────────────

function CreatePage({ onPublish }: { onPublish: (p: Portfolio) => void }) {
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [ticker, setTicker] = useState("");
  const [tickers, setTickers] = useState<{ symbol: string; alloc: number }[]>([]);
  const [isPublic, setIsPublic] = useState(true);
  const [published, setPublished] = useState(false);

  const totalAlloc = tickers.reduce((s, t) => s + t.alloc, 0);
  const remaining = 100 - totalAlloc;
  const canPublish = name.trim() && tickers.length > 0 && Math.abs(remaining) < 1;

  const addTicker = () => {
    const s = ticker.trim().toUpperCase();
    if (!s || tickers.find(t => t.symbol === s)) return;
    const share = tickers.length === 0 ? 100 : Math.floor(remaining / 1) > 0 ? Math.min(remaining, 25) : 0;
    setTickers([...tickers, { symbol: s, alloc: share }]);
    setTicker("");
  };

  const updateAlloc = (symbol: string, val: number) => {
    setTickers(tickers.map(t => t.symbol === symbol ? { ...t, alloc: val } : t));
  };

  const removeTicker = (symbol: string) => setTickers(tickers.filter(t => t.symbol !== symbol));

  if (published) {
    return (
      <div className="max-w-6xl mx-auto px-6 pt-20 pb-10 flex flex-col items-center text-center gap-6">
        <div className="w-16 h-16 rounded-full bg-emerald-950 border border-emerald-800 flex items-center justify-center">
          <CheckCircle size={32} className="text-emerald-400" />
        </div>
        <div>
          <h2 className="text-3xl font-black text-foreground mb-2" style={{ fontFamily: "'Playfair Display', serif" }}>Portfolio Published</h2>
          <p className="text-muted-foreground text-sm">"{name}" is now live and visible to investors.</p>
        </div>
        <button onClick={() => { setPublished(false); setName(""); setDescription(""); setTickers([]); }}
          className="px-6 py-2.5 border border-border text-xs font-mono text-muted-foreground hover:text-foreground hover:border-foreground/30 transition-colors">
          CREATE ANOTHER
        </button>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto px-6 pt-14 pb-16">
      <SectionLabel n="§ 02" label="BUILD" />
      <h1 className="text-4xl font-black text-foreground leading-none mb-10" style={{ fontFamily: "'Playfair Display', serif" }}>Create a Portfolio</h1>

      <div className="grid lg:grid-cols-[1fr_360px] gap-8 items-start">
        <div className="space-y-8">
          <div className="bg-card border border-border p-6 space-y-5">
            <p className="font-mono text-[10px] text-primary tracking-widest">01 — IDENTITY</p>
            <div>
              <label className="block text-xs font-mono text-muted-foreground mb-1.5 tracking-widest">PORTFOLIO NAME</label>
              <input value={name} onChange={e => setName(e.target.value)} placeholder="e.g. High Conviction Growth"
                className="w-full bg-secondary border border-border px-3 py-2.5 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-primary transition-colors" />
            </div>
            <div>
              <label className="block text-xs font-mono text-muted-foreground mb-1.5 tracking-widest">DESCRIPTION</label>
              <textarea value={description} onChange={e => setDescription(e.target.value)}
                placeholder="Describe your investment thesis in 1–2 sentences…" rows={3}
                className="w-full bg-secondary border border-border px-3 py-2.5 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-primary transition-colors resize-none" />
            </div>
          </div>

          <div className="bg-card border border-border p-6 space-y-5">
            <div className="flex items-center justify-between">
              <p className="font-mono text-[10px] text-primary tracking-widest">02 — HOLDINGS</p>
              <span className={`font-mono text-xs ${Math.abs(remaining) < 1 ? "text-emerald-400" : remaining < 0 ? "text-red-400" : "text-muted-foreground"}`}>
                {remaining > 0 ? `${remaining.toFixed(0)}% unallocated` : remaining < -0.5 ? `${Math.abs(remaining).toFixed(0)}% over` : "Fully allocated ✓"}
              </span>
            </div>
            <div className="flex gap-2">
              <input value={ticker} onChange={e => setTicker(e.target.value)} onKeyDown={e => e.key === "Enter" && addTicker()}
                placeholder="Ticker symbol, e.g. NVDA"
                className="flex-1 bg-secondary border border-border px-3 py-2.5 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-primary transition-colors font-mono uppercase" />
              <button onClick={addTicker} className="px-5 py-2.5 bg-primary text-primary-foreground text-sm font-mono hover:bg-primary/90 transition-colors">ADD</button>
            </div>
            {tickers.length > 0 ? (
              <div className="space-y-3">
                {tickers.map((t, i) => (
                  <div key={t.symbol} className="space-y-1.5">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <div className="w-2 h-2 rounded-full" style={{ background: ACCENT_COLORS[i % ACCENT_COLORS.length] }} />
                        <span className="font-mono text-sm text-foreground">{t.symbol}</span>
                      </div>
                      <div className="flex items-center gap-3">
                        <span className="font-mono text-sm text-primary">{t.alloc}%</span>
                        <button onClick={() => removeTicker(t.symbol)} className="text-muted-foreground hover:text-red-400 transition-colors"><X size={13} /></button>
                      </div>
                    </div>
                    <input type="range" min={1} max={100} value={t.alloc} onChange={e => updateAlloc(t.symbol, Number(e.target.value))}
                      className="w-full h-1 appearance-none bg-secondary rounded-none cursor-pointer"
                      style={{ accentColor: ACCENT_COLORS[i % ACCENT_COLORS.length] }} />
                  </div>
                ))}
              </div>
            ) : (
              <div className="border border-dashed border-border py-8 text-center">
                <p className="text-xs font-mono text-muted-foreground">Add your first ticker above</p>
              </div>
            )}
          </div>

          <div className="bg-card border border-border p-6">
            <p className="font-mono text-[10px] text-primary tracking-widest mb-4">03 — VISIBILITY</p>
            <div className="flex gap-3">
              {[
                { key: true, icon: Globe, label: "Public", sub: "Visible on leaderboard" },
                { key: false, icon: Lock, label: "Private", sub: "Only you can see it" },
              ].map(({ key, icon: Icon, label, sub }) => (
                <button key={String(key)} onClick={() => setIsPublic(key)}
                  className={`flex-1 flex items-center gap-3 px-4 py-3 border transition-colors text-left ${isPublic === key ? "border-primary bg-primary/5" : "border-border hover:border-foreground/20"}`}>
                  <Icon size={16} className={isPublic === key ? "text-primary" : "text-muted-foreground"} />
                  <div>
                    <p className={`text-sm font-medium ${isPublic === key ? "text-foreground" : "text-muted-foreground"}`}>{label}</p>
                    <p className="text-[10px] font-mono text-muted-foreground">{sub}</p>
                  </div>
                </button>
              ))}
            </div>
          </div>

          <div className="flex gap-3">
            <button className="flex-1 py-3 border border-border text-xs font-mono text-muted-foreground hover:text-foreground hover:border-foreground/30 transition-colors">SAVE AS DRAFT</button>
            <button disabled={!canPublish}
              onClick={() => {
                onPublish({ id: Date.now(), name, description, tickers, ytd: 0, followers: 0, published: isPublic, created: new Date().toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" }), spark: sparkData(Math.random() * 20) });
                setPublished(true);
              }}
              className="flex-1 py-3 bg-primary text-primary-foreground text-xs font-mono tracking-widest hover:bg-primary/90 transition-colors disabled:opacity-30 disabled:cursor-not-allowed">
              PUBLISH PORTFOLIO
            </button>
          </div>
          {!canPublish && tickers.length > 0 && (
            <div className="flex items-center gap-2 text-xs font-mono text-muted-foreground">
              <AlertCircle size={12} className="text-amber-500" />
              {!name.trim() ? "Add a portfolio name to publish." : "Allocations must sum to 100% to publish."}
            </div>
          )}
        </div>

        {/* Live preview */}
        <div className="lg:sticky lg:top-20 space-y-4">
          <p className="font-mono text-[10px] text-muted-foreground tracking-widest mb-3">LIVE PREVIEW</p>
          <div className="relative bg-card border border-border p-6">
            <div className="absolute top-0 right-0 w-2 h-2 border-t border-r border-primary/40" />
            <div className="flex items-start justify-between mb-4">
              <div className="min-w-0">
                <h3 className="text-sm font-medium text-foreground truncate">
                  {name || <span className="text-muted-foreground italic">Portfolio name…</span>}
                </h3>
                <p className="text-xs text-muted-foreground mt-1 line-clamp-2 leading-relaxed">
                  {description || <span className="italic">Your description will appear here.</span>}
                </p>
                <div className="flex flex-wrap gap-1 mt-3">
                  {tickers.slice(0, 5).map(t => (
                    <Pill key={t.symbol} className="bg-secondary text-muted-foreground border border-border">{t.symbol}</Pill>
                  ))}
                  {tickers.length > 5 && <Pill className="bg-secondary text-muted-foreground border border-border">+{tickers.length - 5}</Pill>}
                </div>
              </div>
              <ArrowUpRight size={14} className="text-muted-foreground shrink-0 mt-0.5" />
            </div>
            <div className="flex items-center justify-between pt-4 border-t border-border">
              <div>
                <p className="text-[10px] font-mono text-muted-foreground tracking-widest mb-0.5">YTD</p>
                <span className="font-mono text-sm text-muted-foreground">—</span>
              </div>
              <div className="text-right">
                <p className="text-[10px] font-mono text-muted-foreground tracking-widest mb-0.5">FOLLOWERS</p>
                <span className="font-mono text-sm text-foreground">0</span>
              </div>
              <Pill className={isPublic ? "bg-emerald-950 text-emerald-400 border border-emerald-900/50" : "bg-secondary text-muted-foreground border border-border"}>
                {isPublic ? "LIVE" : "PRIVATE"}
              </Pill>
            </div>
          </div>

          {tickers.length > 0 && (
            <div className="bg-card border border-border p-6">
              <p className="font-mono text-[10px] text-muted-foreground tracking-widest mb-4">ALLOCATION</p>
              <BarChart width={300} height={140} data={tickers} margin={{ top: 0, right: 0, bottom: 0, left: -20 }}>
                <XAxis dataKey="symbol" tick={{ fontSize: 10, fontFamily: "DM Mono", fill: "#7a7060" }} axisLine={false} tickLine={false} />
                <Tooltip
                  contentStyle={{ background: "#141210", border: "1px solid rgba(201,153,58,0.15)", borderRadius: 0, fontFamily: "DM Mono", fontSize: 11 }}
                  formatter={(v: number) => [`${v}%`, "Allocation"]}
                  labelStyle={{ color: "#f0ece4" }}
                  itemStyle={{ color: "#c9993a" }}
                  cursor={{ fill: "rgba(255,255,255,0.03)" }}
                />
                <Bar dataKey="alloc" radius={0}>
                  {tickers.map((t, i) => (
                    <Cell key={`cell-${t.symbol}`} fill={ACCENT_COLORS[i % ACCENT_COLORS.length]} />
                  ))}
                </Bar>
              </BarChart>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

// ── My Portfolios page ────────────────────────────────────────────────────────

function PortfoliosPage({ portfolios, setPortfolios, onCreateClick }: {
  portfolios: Portfolio[];
  setPortfolios: (ps: Portfolio[]) => void;
  onCreateClick: () => void;
}) {
  const [selected, setSelected] = useState<Portfolio | null>(null);

  const toggle = (id: number) => {
    const updated = portfolios.map(p => p.id === id ? { ...p, published: !p.published } : p);
    setPortfolios(updated);
    if (selected?.id === id) setSelected(updated.find(p => p.id === id) ?? null);
  };

  const remove = (id: number) => {
    setPortfolios(portfolios.filter(p => p.id !== id));
    if (selected?.id === id) setSelected(null);
  };

  if (selected) {
    return (
      <PortfolioDetail
        portfolio={selected}
        onBack={() => setSelected(null)}
        onToggle={() => toggle(selected.id)}
        onDelete={() => { remove(selected.id); setSelected(null); }}
      />
    );
  }

  const totalFollowers = portfolios.reduce((s, p) => s + p.followers, 0);
  const best = portfolios.length ? portfolios.reduce((b, p) => p.ytd > b.ytd ? p : b, portfolios[0]) : null;
  const live = portfolios.filter(p => p.published).length;

  return (
    <div className="max-w-6xl mx-auto px-6 pt-14 pb-16">
      <div className="flex items-end justify-between mb-8">
        <div>
          <SectionLabel n="§ 03" label="DASHBOARD" />
          <h1 className="text-4xl font-black text-foreground leading-none" style={{ fontFamily: "'Playfair Display', serif" }}>My Portfolios</h1>
        </div>
        <button onClick={onCreateClick}
          className="flex items-center gap-2 px-4 py-2 border border-primary text-xs font-mono text-primary hover:bg-primary hover:text-primary-foreground transition-colors">
          <Plus size={12} />NEW PORTFOLIO
        </button>
      </div>

      {/* Stats bar */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-10">
        {[
          { label: "PORTFOLIOS", value: portfolios.length },
          { label: "LIVE", value: live },
          { label: "TOTAL FOLLOWERS", value: totalFollowers.toLocaleString() },
          { label: "BEST PERFORMER", value: best?.name ?? "—" },
        ].map(({ label, value }) => (
          <div key={label} className="bg-card border border-border px-5 py-4">
            <p className="font-mono text-[10px] text-muted-foreground tracking-widest mb-1">{label}</p>
            <p className="text-lg font-bold text-foreground truncate font-mono">{value}</p>
          </div>
        ))}
      </div>

      {portfolios.length === 0 ? (
        <div className="border border-dashed border-border py-20 text-center">
          <BarChart2 size={28} className="text-muted-foreground mx-auto mb-3" />
          <p className="text-muted-foreground text-sm font-mono mb-4">No portfolios yet.</p>
          <button onClick={onCreateClick} className="px-5 py-2 bg-primary text-primary-foreground text-xs font-mono hover:bg-primary/90 transition-colors">
            CREATE YOUR FIRST
          </button>
        </div>
      ) : (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
          {portfolios.map(p => (
            <div key={p.id}
              onClick={() => setSelected(p)}
              className="relative bg-card border border-border hover:border-primary/50 transition-colors cursor-pointer group">
              <div className="absolute top-0 right-0 w-2 h-2 border-t border-r border-primary/20 group-hover:border-primary transition-colors" />

              {/* Spark strip */}
              <div className="px-5 pt-5 pb-2 border-b border-border">
                <div className="flex items-start justify-between mb-3">
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2 mb-0.5">
                      <span className="text-sm font-semibold text-foreground truncate group-hover:text-primary transition-colors">{p.name}</span>
                    </div>
                    <p className="text-xs text-muted-foreground line-clamp-2 leading-relaxed">{p.description}</p>
                  </div>
                  <ArrowUpRight size={13} className="text-muted-foreground group-hover:text-primary transition-colors shrink-0 mt-0.5 ml-2" />
                </div>
                <Spark data={p.spark} positive={p.ytd >= 0} width={240} height={40} />
              </div>

              <div className="px-5 py-4">
                <div className="flex flex-wrap gap-1 mb-4">
                  {p.tickers.slice(0, 4).map(t => (
                    <Pill key={t.symbol} className="bg-secondary text-muted-foreground border border-border">{t.symbol}</Pill>
                  ))}
                  {p.tickers.length > 4 && <Pill className="bg-secondary text-muted-foreground border border-border">+{p.tickers.length - 4}</Pill>}
                </div>

                <div className="flex items-center justify-between">
                  <div className="space-y-0.5">
                    <p className="font-mono text-[9px] text-muted-foreground tracking-widest">YTD</p>
                    <ReturnBadge value={p.ytd} />
                  </div>
                  <div className="text-center space-y-0.5">
                    <p className="font-mono text-[9px] text-muted-foreground tracking-widest">FOLLOWERS</p>
                    <span className="font-mono text-sm text-foreground">{p.followers}</span>
                  </div>
                  <Pill className={p.published ? "bg-emerald-950 text-emerald-400 border border-emerald-900/50" : "bg-secondary text-muted-foreground border border-border"}>
                    {p.published ? "LIVE" : "DRAFT"}
                  </Pill>
                </div>
              </div>

              {/* Hover actions */}
              <div className="absolute bottom-3 right-3 flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity" onClick={e => e.stopPropagation()}>
                <button onClick={() => toggle(p.id)} title={p.published ? "Unpublish" : "Publish"}
                  className="p-1.5 bg-card border border-border text-muted-foreground hover:text-primary hover:border-primary transition-colors">
                  {p.published ? <EyeOff size={12} /> : <Eye size={12} />}
                </button>
                <button onClick={() => remove(p.id)}
                  className="p-1.5 bg-card border border-border text-muted-foreground hover:text-red-400 hover:border-red-800 transition-colors">
                  <Trash2 size={12} />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

// ── Subscribe CTA ─────────────────────────────────────────────────────────────

function SubscribeCTA({ onSubscribe }: { onSubscribe: () => void }) {
  return (
    <section className="max-w-6xl mx-auto px-6 py-10 border-t border-border">
      <div className="relative border border-primary/20 bg-card px-8 py-10 overflow-hidden">
        <div className="absolute inset-0 opacity-[0.03]"
          style={{ backgroundImage: "repeating-linear-gradient(0deg, #c9993a, #c9993a 1px, transparent 1px, transparent 24px), repeating-linear-gradient(90deg, #c9993a, #c9993a 1px, transparent 1px, transparent 24px)" }} />
        <div className="relative flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div>
            <SectionLabel n="§ 04" label="PREMIUM" />
            <h2 className="text-3xl font-black text-foreground leading-tight" style={{ fontFamily: "'Playfair Display', serif" }}>
              Unlock the Full<br /><span className="italic">Intelligence Layer</span>
            </h2>
            <p className="mt-2 text-sm text-muted-foreground max-w-sm leading-relaxed">
              Real-time alerts, position breakdowns, verified audits, and direct access to top investor strategies.
            </p>
          </div>
          <div className="flex flex-col items-start md:items-end gap-3 shrink-0">
            <div className="flex items-baseline gap-1">
              <span className="text-4xl font-black text-primary font-mono">$49</span>
              <span className="text-sm text-muted-foreground font-mono">/mo</span>
            </div>
            <button onClick={onSubscribe} className="flex items-center gap-2 px-6 py-3 bg-primary text-primary-foreground text-xs font-mono tracking-widest hover:bg-primary/90 transition-colors">
              <TrendingUp size={13} />SUBSCRIBE NOW
            </button>
            <p className="text-[10px] font-mono text-muted-foreground">Cancel anytime. No lock-in.</p>
          </div>
        </div>
      </div>
    </section>
  );
}

// ── Footer ────────────────────────────────────────────────────────────────────

function Footer() {
  return (
    <footer className="border-t border-border mt-4">
      <div className="max-w-6xl mx-auto px-6 py-6 flex flex-col md:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-2">
          <Rocket size={13} className="text-primary" />
          <span className="font-mono text-xs text-muted-foreground">RocketInvestor © 2024</span>
        </div>
        <div className="flex gap-6">
          {["Terms", "Privacy", "API", "Blog"].map(l => (
            <button key={l} className="font-mono text-[10px] text-muted-foreground hover:text-foreground transition-colors tracking-widest">
              {l.toUpperCase()}
            </button>
          ))}
        </div>
      </div>
    </footer>
  );
}

// ── App ───────────────────────────────────────────────────────────────────────

export default function App() {
  const [page, setPage] = useState<Page>("investors");
  const [portfolios, setPortfolios] = useState<Portfolio[]>(initialPortfolios);
  const [subscribed, setSubscribed] = useState(false);

  return (
    <div className="min-h-screen bg-background text-foreground" style={{ fontFamily: "'DM Sans', sans-serif" }}>
      <Nav page={page} setPage={setPage} />
      <main>
        {page === "investors" && (
          <InvestorsPage subscribed={subscribed} onSubscribe={() => setSubscribed(true)} />
        )}
        {page === "create" && (
          <CreatePage onPublish={p => { setPortfolios(prev => [p, ...prev]); setPage("portfolios"); }} />
        )}
        {page === "portfolios" && (
          <PortfoliosPage portfolios={portfolios} setPortfolios={setPortfolios} onCreateClick={() => setPage("create")} />
        )}
        <SubscribeCTA onSubscribe={() => setSubscribed(true)} />
      </main>
      <Footer />
    </div>
  );
}
