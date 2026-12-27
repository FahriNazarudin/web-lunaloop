export default function Input({
  as: Element = "input",
  className = "",
  ...props
}) {
  const field =
    "aria-[invalid=true]:!border-error-text aria-[invalid=true]:!shadow-none min-h-11 w-full min-w-0 rounded-lg border border-control-line bg-paper px-3 py-2 text-base font-normal text-control-text placeholder:text-control-muted focus:border-control-text focus-visible:!outline-offset-2 disabled:opacity-70";
  const textarea = Element === "textarea" ? "!min-h-24 resize-y" : "";
  return (
    <Element
      className={`${field} ${textarea} ${className}`.trim()}
      {...props}
    />
  );
}
