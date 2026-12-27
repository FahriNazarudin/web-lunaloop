import { navControl } from "./styles";
import { useEffect, useRef, useState } from "react";
import { Search } from "lucide-react";
import { Form } from "react-router";
import { Field, FieldLabel } from "../../ui/field";
import { Input } from "@/components/ui/input";
import { routes } from "../../../utils/routes";

const searchFormId = "nav-search";

export default function SearchButton({ label }) {
  const [open, setOpen] = useState(false);
  const searchArea = useRef(null);
  const searchButton = useRef(null);
  const searchInput = useRef(null);

  useEffect(() => {
    if (!open) return;
    searchInput.current.focus({ preventScroll: true });

    function closeOnOutsideClick(event) {
      if (!searchArea.current.contains(event.target)) setOpen(false);
    }

    document.addEventListener("click", closeOnOutsideClick, true);
    return () =>
      document.removeEventListener("click", closeOnOutsideClick, true);
  }, [open]);

  return (
    <div
      ref={searchArea}
      className="w-11 shrink-0 tablet:relative tablet:flex tablet:justify-end tablet:transition-[width] tablet:duration-panel tablet:ease-motion tablet:data-[open=true]:w-[clamp(8rem,26vw-3.7rem,13rem)]"
      data-open={open}
    >
      <button
        ref={searchButton}
        type="button"
        className={`${navControl} w-11 max-tablet:after:pointer-events-none max-tablet:after:absolute max-tablet:after:inset-x-2 max-tablet:after:bottom-0 max-tablet:after:scale-x-0 max-tablet:after:border-b max-tablet:after:border-ink max-tablet:after:transition-transform max-tablet:after:duration-panel max-tablet:after:ease-motion max-tablet:aria-expanded:after:scale-x-100 tablet:aria-expanded:invisible`}
        aria-label={label}
        aria-expanded={open}
        aria-controls={searchFormId}
        onClick={() => {
          if (!open) searchInput.current.value = "";
          setOpen(!open);
        }}
      >
        <Search
          aria-hidden="true"
          size={19}
          className={`tablet:transition-opacity tablet:duration-[calc(var(--control-duration)/2)] tablet:ease-motion ${open ? "tablet:opacity-0" : "tablet:delay-[var(--control-duration)]"}`}
        />
      </button>
      <Form
        id={searchFormId}
        method="get"
        action={routes.product.index}
        role="search"
        inert={!open}
        className="absolute inset-x-0 top-full transition-opacity duration-control ease-motion [&[inert]]:opacity-0 tablet:inset-0"
        onSubmit={() => setOpen(false)}
        onKeyDown={(event) => {
          if (event.key !== "Escape") return;
          event.preventDefault();
          setOpen(false);
          requestAnimationFrame(() => searchButton.current?.focus());
        }}
      >
        <Field>
          <FieldLabel className="sr-only" htmlFor="nav-search-input">
            {label}
          </FieldLabel>
          <Input
            ref={searchInput}
            id="nav-search-input"
            type="search"
            name="q"
            placeholder={label}
            enterKeyHint="search"
            maxLength={120}
            className="min-h-11 min-w-0 shadow-none md:text-base !rounded-none !border-x-0 !border-t-0 !border-control-line !bg-transparent !px-0 !py-1"
          />
        </Field>
      </Form>
    </div>
  );
}
