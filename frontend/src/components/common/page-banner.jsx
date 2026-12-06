export default function PageBanner({ title, icon: Icon, children }) {
  return (
    <header className="admin-dashboard-welcome mb-6 flex flex-wrap items-center justify-between gap-4 rounded-3xl p-5 text-ink sm:p-7">
      <div className="flex min-w-0 items-center gap-3 sm:gap-4">
        <span className="grid size-12 shrink-0 place-items-center rounded-2xl border border-white/25 bg-white/10">
          <Icon aria-hidden="true" />
        </span>
        <h1 className="break-anywhere text-3xl font-semibold tracking-tight sm:text-4xl">
          {title}
        </h1>
      </div>
      {children}
    </header>
  );
}
