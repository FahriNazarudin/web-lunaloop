import { useEffect, useRef, useState } from "react";
import { Search } from "lucide-react";
import { Form } from "react-router";
import Input from "../../common/input";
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
      className="store-nav-search shrink-0"
      data-open={open}
    >
      <button
        ref={searchButton}
        type="button"
        className="store-nav-search-trigger store-nav-control store-nav-icon"
        aria-label={label}
        aria-expanded={open}
        aria-controls={searchFormId}
        onClick={() => {
          if (!open) searchInput.current.value = "";
          setOpen(!open);
        }}
      >
        <Search aria-hidden="true" size={19} />
      </button>
      <Form
        id={searchFormId}
        method="get"
        action={routes.product.index}
        role="search"
        inert={!open}
        className="store-nav-search-form absolute inset-x-0 top-full"
        onSubmit={() => setOpen(false)}
        onKeyDown={(event) => {
          if (event.key !== "Escape") return;
          event.preventDefault();
          setOpen(false);
          requestAnimationFrame(() => searchButton.current?.focus());
        }}
      >
        <Input
          ref={searchInput}
          id="nav-search-input"
          type="search"
          name="q"
          aria-label={label}
          placeholder={label}
          enterKeyHint="search"
          maxLength={120}
          className="!rounded-none !border-x-0 !border-t-0 !border-ink !bg-transparent !px-0 !py-1"
        />
      </Form>
    </div>
  );
}
