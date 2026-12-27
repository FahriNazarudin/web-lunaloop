import { cn } from "@/lib/utils";
import { Link } from "react-router";

const base =
  "text-control-text [&>svg]:shrink-0 inline-flex w-fit max-w-full items-center justify-center rounded-[var(--radius)] border text-center disabled:cursor-default";
const storefront = "gap-2.5 text-sm font-bold leading-snug disabled:opacity-60";
const padded = "min-h-12 px-5 py-2.5";
const accent = `${storefront} min-h-11 px-5 py-2 rounded-lg border-transparent bg-primary text-on-primary hover:bg-primary-hover disabled:hover:bg-primary`;
const outline = `${storefront} border-control-line bg-transparent text-control-text hover:border-control-text hover:bg-subtle disabled:hover:border-control-line disabled:hover:bg-transparent`;
const admin =
  "min-h-11 gap-2 text-sm font-semibold hover:shadow-sm disabled:opacity-50 disabled:hover:shadow-none";
const adminPadded = `${admin} px-3 py-2`;
const variants = {
  primary: accent,
  accent,
  outline: `${outline} ${padded}`,
  icon: `${storefront} min-h-11 w-11 rounded-full border-outline p-0 enabled:hover:bg-tinted-surface`,
  admin: `${adminPadded} border-outline bg-surface`,
  adminIcon: `${admin} !w-11 border-outline bg-surface p-0`,
  adminPrimary: `${adminPadded} border-primary bg-primary text-on-primary hover:bg-primary-hover`,
  adminDanger: `${adminPadded} border-error-surface bg-error-surface text-error-text`,
};

export function buttonClasses(variant = "primary") {
  return `${base} ${variants[variant] ?? accent}`;
}

export default function Button({
  to,
  variant = "primary",
  pill = false,
  className,
  type = "button",
  ...props
}) {
  const classes = cn(
    buttonClasses(variant),
    pill && "min-h-12 rounded-full px-6 font-semibold",
    className,
  );

  if (to !== undefined) return <Link to={to} className={classes} {...props} />;
  return <button type={type} className={classes} {...props} />;
}
