export default function AuthLayout({ title, description, children }) {
  return (
    <section className="shell account-page">
      <div className="account-card">
        <h1>{title}</h1>
        <p className="page-intro">{description}</p>
        {children}
      </div>
    </section>
  );
}
