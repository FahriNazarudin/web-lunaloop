export default function PageBanner({ title, children }) {
  return (
    <header className="mb-6 flex flex-wrap items-center justify-between gap-4">
      <h1 className="shop-heading break-anywhere">{title}</h1>
      {children}
    </header>
  );
}
