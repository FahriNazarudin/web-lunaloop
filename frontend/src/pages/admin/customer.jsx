import { useEffect, useId, useState } from "react";
import toast from "react-hot-toast";
import { userAPI } from "../../api-backend/user-backend";
import Modal from "../../components/common/modal";
import PasswordInput from "../../components/common/password-input";
import Status from "../../components/common/status";
import TableDetailLayout from "../../components/common/table-detail-layout";
import { Button } from "../../components/ui/button";
import { Field, FieldGroup, FieldLabel } from "../../components/ui/field";
import { Input } from "../../components/ui/input";
import { Textarea } from "../../components/ui/textarea";

const columns = [
  {
    key: "name",
    header: "Nama",
    rowHeader: true,
    cellClassName: "break-anywhere",
  },
  { key: "email", header: "Email", cellClassName: "break-anywhere" },
];

const titles = {
  create: "Tambah pelanggan",
  edit: "Ubah pelanggan",
  view: "Rincian pelanggan",
  delete: "Hapus pelanggan?",
};
const feedback = {
  create: "Pelanggan ditambahkan.",
  edit: "Perubahan pelanggan disimpan.",
  delete: "Pelanggan dihapus.",
};
const details = [
  ["Nama", "name"],
  ["Email", "email"],
  ["Nomor telepon", "phone"],
  ["Alamat pengiriman", "address"],
];

function CustomerForm({ customer, busy, onSubmit, children }) {
  const id = useId();
  return (
    <form className="grid gap-5" onSubmit={onSubmit} aria-busy={busy}>
      <FieldGroup>
        <Field>
          <FieldLabel htmlFor={`${id}-name`}>Nama</FieldLabel>
          <Input
            id={`${id}-name`}
            name="name"
            defaultValue={customer?.name}
            required
            maxLength={100}
            disabled={busy}
          />
        </Field>
        <Field>
          <FieldLabel htmlFor={`${id}-email`}>Email</FieldLabel>
          <Input
            id={`${id}-email`}
            name="email"
            type="email"
            defaultValue={customer?.email}
            required={!customer}
            maxLength={254}
            disabled={busy || Boolean(customer)}
          />
        </Field>
        {!customer ? (
          <PasswordInput label="Kata sandi" disabled={busy} />
        ) : null}
        <Field>
          <FieldLabel htmlFor={`${id}-phone`}>Nomor telepon</FieldLabel>
          <Input
            id={`${id}-phone`}
            name="phone"
            type="tel"
            defaultValue={customer?.phone ?? ""}
            maxLength={24}
            disabled={busy}
          />
        </Field>
        <Field>
          <FieldLabel htmlFor={`${id}-address`}>Alamat pengiriman</FieldLabel>
          <Textarea
            id={`${id}-address`}
            name="address"
            defaultValue={customer?.address ?? ""}
            maxLength={1000}
            disabled={busy}
          />
        </Field>
      </FieldGroup>
      {children}
    </form>
  );
}

function CustomerDialog({ action, onDismiss, onSaved }) {
  const { type, row } = action;
  const lookupId = type === "edit" || type === "view" ? row.id : null;
  const [result, setResult] = useState(null);
  const [loadAttempt, setLoadAttempt] = useState(0);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const customer = result?.customer;
  const deleting = type === "delete";

  useEffect(() => {
    if (!lookupId) return;
    const controller = new AbortController();
    async function load() {
      try {
        const data = await userAPI.get(lookupId, controller.signal);
        if (!controller.signal.aborted) setResult({ customer: data });
      } catch (error) {
        if (!controller.signal.aborted) setResult({ error: error.message });
      }
    }
    load();
    return () => controller.abort();
  }, [lookupId, loadAttempt]);

  async function save(data) {
    if (busy) return;
    setBusy(true);
    setError("");
    try {
      if (deleting) await userAPI.remove(row.id);
      else if (customer) await userAPI.update(customer.id, data);
      else await userAPI.create(data);
      onSaved();
    } catch (error) {
      setError(error.message);
      setBusy(false);
    }
  }

  function submit(event) {
    event.preventDefault();
    const data = Object.fromEntries(new FormData(event.currentTarget));
    data.name = data.name.trim();
    if (!customer) data.email = data.email.trim().toLowerCase();
    data.phone = data.phone.trim() || null;
    data.address = data.address.trim() || null;
    if (customer) {
      for (const key of Object.keys(data)) {
        if (data[key] === customer[key]) delete data[key];
      }
      if (!Object.keys(data).length) return onDismiss();
    }
    save(data);
  }

  const controls = (
    <>
      {error ? <Status tone="error">{error}</Status> : null}
      <div className="flex justify-end gap-2">
        <Button
          type="button"
          variant="outline"
          className="min-h-11"
          disabled={busy}
          onClick={onDismiss}
        >
          Batal
        </Button>
        <Button
          type={deleting ? "button" : "submit"}
          variant={deleting ? "destructive" : "default"}
          className="min-h-11"
          disabled={busy}
          onClick={deleting ? () => save() : undefined}
        >
          {deleting
            ? busy
              ? "Menghapus…"
              : "Hapus"
            : busy
              ? "Menyimpan…"
              : "Simpan"}
        </Button>
      </div>
    </>
  );

  return (
    <Modal
      title={titles[type]}
      description={
        deleting ? `Akun ${row.name} akan dihapus secara permanen.` : undefined
      }
      onDismiss={onDismiss}
      busy={busy}
    >
      {result?.error ? (
        <>
          <Status tone="error">{result.error}</Status>
          <Button
            type="button"
            variant="outline"
            className="min-h-11"
            onClick={() => {
              setResult(null);
              setLoadAttempt((attempt) => attempt + 1);
            }}
          >
            Coba lagi
          </Button>
        </>
      ) : lookupId && !customer ? (
        <Status>Memuat rincian pelanggan…</Status>
      ) : type === "view" ? (
        <dl className="grid gap-3 text-sm">
          {details.map(([label, key]) => (
            <div
              key={key}
              className="grid grid-cols-[minmax(0,1fr)_minmax(0,2fr)] gap-3 border-t border-outline pt-2.5"
            >
              <dt className="text-muted">{label}</dt>
              <dd className="break-anywhere whitespace-pre-wrap">
                {customer[key] || "Belum diisi"}
              </dd>
            </div>
          ))}
        </dl>
      ) : deleting ? (
        controls
      ) : (
        <CustomerForm customer={customer} busy={busy} onSubmit={submit}>
          {controls}
        </CustomerForm>
      )}
    </Modal>
  );
}

export default function CustomerAdminPage() {
  const [query, setQuery] = useState({ page: 1, keyword: "" });
  const [search, setSearch] = useState("");
  const [result, setResult] = useState(null);
  const [action, setAction] = useState(null);
  const { page, keyword } = query;
  const nextKeyword = search.trim();
  const searchPending = nextKeyword !== keyword;
  const current = result?.query === query ? result : null;
  const rows = current?.data?.users;

  useEffect(() => {
    if (!searchPending) return;
    const timeout = setTimeout(
      () => setQuery({ page: 1, keyword: nextKeyword }),
      300,
    );
    return () => clearTimeout(timeout);
  }, [nextKeyword, searchPending]);

  useEffect(() => {
    const controller = new AbortController();
    async function load() {
      try {
        const data = await userAPI.list(query, controller.signal);
        if (!controller.signal.aborted) setResult({ query, data });
      } catch (error) {
        if (!controller.signal.aborted)
          setResult({ query, error: error.message });
      }
    }
    load();
    return () => controller.abort();
  }, [query]);

  function onSaved() {
    toast.success(feedback[action.type]);
    setAction(null);
    if (action.type === "create") setQuery({ page: 1, keyword });
    else if (action.type === "delete" && rows?.length === 1 && page > 1) {
      setQuery({ page: page - 1, keyword });
    } else setQuery({ page, keyword });
  }

  return (
    <>
      <TableDetailLayout
        caption="Daftar pelanggan"
        columns={columns}
        rows={rows}
        propsLeft={
          <div className="admin-heading flex flex-wrap items-center gap-3">
            <h1>Pelanggan</h1>
            {/* <Button
              type="button"
              className="min-h-11"
              onClick={() => setAction({ type: "create" })}
            >
              Tambah pelanggan
            </Button> */}
          </div>
        }
        searchProps={{
          value: search,
          onChange: setSearch,
          label: "Cari nama atau email pelanggan",
        }}
        loading={!current || searchPending}
        loadingText="Memuat pelanggan…"
        error={current?.error}
        onRetry={() => setQuery({ page, keyword })}
        emptyText={
          keyword ? "Pelanggan tidak ditemukan." : "Belum ada pelanggan."
        }
        pagination={{
          page,
          hasMore: current?.data?.hasMore ?? false,
          onPageChange: (page) => setQuery({ page, keyword }),
        }}
        handleView={(row) => setAction({ type: "view", row })}
        handleEdit={(row) => setAction({ type: "edit", row })}
        handleDelete={(row) => setAction({ type: "delete", row })}
      />
      {action ? (
        <CustomerDialog
          action={action}
          onDismiss={() => setAction(null)}
          onSaved={onSaved}
        />
      ) : null}
    </>
  );
}
