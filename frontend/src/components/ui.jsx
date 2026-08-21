export function Card({ title, children, action, className = '' }) {
  return (
    <div className={`group rounded-2xl border border-slate-800/80 bg-slate-900/75 p-5 shadow-[0_16px_40px_rgba(0,0,0,0.18)] backdrop-blur-xl transition duration-200 hover:border-slate-700/90 hover:shadow-[0_20px_48px_rgba(0,0,0,0.24)] ${className}`}>
      {(title || action) && (
        <div className="mb-5 flex items-center justify-between gap-3">
          {title && <h2 className="flex items-center gap-2 text-[0.95rem] font-semibold tracking-wide text-slate-100 before:h-4 before:w-1 before:rounded-full before:bg-gradient-to-b before:from-emerald-300 before:to-cyan-500">{title}</h2>}
          {action}
        </div>
      )}
      {children}
    </div>
  );
}

export function StatCard({ label, value, sub, color = 'text-emerald-400' }) {
  return (
    <Card className="relative overflow-hidden before:absolute before:inset-x-5 before:top-0 before:h-px before:bg-gradient-to-r before:from-transparent before:via-emerald-400/60 before:to-transparent">
      <div className="absolute -right-5 -top-8 h-28 w-28 rounded-full bg-emerald-400/10 blur-3xl transition duration-300 group-hover:bg-cyan-400/15" />
      <p className="relative text-xs font-semibold uppercase tracking-[0.12em] text-slate-400">{label}</p>
      <p className={`relative mt-2 text-2xl font-semibold tracking-tight ${color}`}>{value}</p>
      {sub && <p className="relative mt-2 text-xs text-slate-500">{sub}</p>}
    </Card>
  );
}

export function Button({ children, variant = 'primary', className = '', ...props }) {
  const variants = {
    primary: 'bg-gradient-to-r from-emerald-400 to-teal-400 hover:from-emerald-300 hover:to-teal-300 text-slate-950 shadow-lg shadow-emerald-950/30',
    secondary: 'border border-slate-700 bg-slate-800/80 hover:border-cyan-500/40 hover:bg-slate-700 text-slate-100',
    danger: 'bg-gradient-to-r from-rose-500 to-red-500 hover:from-rose-400 hover:to-red-400 text-white',
    ghost: 'hover:bg-slate-800/80 hover:text-white text-slate-300',
  };
  return (
    <button type="button" className={`inline-flex min-h-10 items-center justify-center rounded-xl px-4 py-2 text-sm font-semibold active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-50 ${variants[variant]} ${className}`} {...props}>
      {children}
    </button>
  );
}

export function Input({ label, error, className = '', ...props }) {
  return (
    <label className="block">
      {label && <span className="mb-2 block text-xs font-semibold uppercase tracking-wide text-slate-400">{label}</span>}
      <input className={`min-h-10 w-full rounded-xl border border-slate-700/90 bg-slate-950/60 px-3.5 py-2 text-sm text-slate-100 outline-none focus:border-emerald-400 focus:ring-2 focus:ring-emerald-400/10 ${className}`} {...props} />
      {error && <span className="mt-1.5 block text-xs text-red-400">{error}</span>}
    </label>
  );
}

export function Select({ label, error, children, ...props }) {
  return (
    <label className="block">
      {label && <span className="mb-2 block text-xs font-semibold uppercase tracking-wide text-slate-400">{label}</span>}
      <select className="min-h-10 w-full rounded-xl border border-slate-700/90 bg-slate-950/60 px-3.5 py-2 text-sm text-slate-100 outline-none focus:border-emerald-400 focus:ring-2 focus:ring-emerald-400/10" {...props}>
        {children}
      </select>
      {error && <span className="mt-1 block text-xs text-red-400">{error}</span>}
    </label>
  );
}

export function Loading() {
  return <div className="flex min-h-52 items-center justify-center text-sm text-slate-400"><span className="mr-2 h-4 w-4 animate-spin rounded-full border-2 border-slate-700 border-t-emerald-400" />Loading...</div>;
}

export function Empty({ message = 'No data yet' }) {
  return <div className="rounded-2xl border border-dashed border-slate-700/80 bg-slate-900/30 py-14 text-center text-sm text-slate-500">{message}</div>;
}

export function PageHeader({ title, action }) {
  return (
    <div className="mb-7 flex flex-wrap items-end justify-between gap-4">
      <div><p className="mb-1 text-xs font-semibold uppercase tracking-[0.16em] text-cyan-300/80">Personal finance</p><h1 className="text-3xl font-semibold tracking-tight text-white">{title}</h1></div>
      {action}
    </div>
  );
}
