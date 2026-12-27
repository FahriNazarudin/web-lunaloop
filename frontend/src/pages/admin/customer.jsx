import { useTranslation } from "react-i18next";
import { formatAddress } from "../../utils/format-address";
import { Link, useNavigate, useParams } from "react-router";
import AdminHeading from "./admin-heading";
import { routes } from "../../utils/routes";
import { useEffect, useId, useState } from "react";
import toast from "react-hot-toast";
import { useDispatch, useSelector } from "react-redux";
import {
  addUser,
  deleteUser,
  getUserById,
  getUserList,
  resetUserById,
  resetUserList,
  updateUser,
} from "@/store/actions";
import {
  selectUserById,
  selectUserList,
  selectUserSaving,
} from "@/store/user/selector";
import Modal from "../../components/common/modal";
import PasswordInput from "../../components/common/password-input";
import Status from "../../components/common/status";
import TableDetailLayout from "../../components/common/table-detail-layout";
import { Button } from "../../components/ui/button";
import { Field, FieldGroup, FieldLabel } from "../../components/ui/field";
import { Input } from "../../components/ui/input";
import { Textarea } from "../../components/ui/text-area";

const titles = {
  create: "customers.add",
  edit: "customers.edit",
  delete: "customers.delete",
};
const feedback = {
  create: "customers.added",
  edit: "customers.saved",
  delete: "customers.deleted",
};
const details = [
  ["common.name", "name"],
  ["common.email", "email"],
  ["common.phone", "phone"],
  ["common.address", "address"],
];

function CustomerForm({ customer, busy, onSubmit, children }) {
  const { t } = useTranslation();
  const id = useId();
  return (
    <form className="grid gap-5" onSubmit={onSubmit} aria-busy={busy}>
      <FieldGroup>
        <Field>
          <FieldLabel htmlFor={`${id}-name`}>{t("common.name")}</FieldLabel>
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
          <FieldLabel htmlFor={`${id}-email`}>{t("common.email")}</FieldLabel>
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
          <PasswordInput label={t("auth.password")} disabled={busy} />
        ) : null}
        <Field>
          <FieldLabel htmlFor={`${id}-phone`}>{t("common.phone")}</FieldLabel>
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
          <FieldLabel htmlFor={`${id}-address`}>
            {t("common.address")}
          </FieldLabel>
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

function CustomerRecord({ id, children }) {
  const { t } = useTranslation();
  const dispatch = useDispatch();
  const key = useId();
  const userById = useSelector(selectUserById);
  const result = userById.key === key ? userById : null;

  useEffect(() => {
    dispatch(getUserById({ id, key }));
    return () => dispatch(resetUserById());
  }, [dispatch, id, key]);

  if (result?.error)
    return (
      <>
        <Status tone="error">{result.error}</Status>
        <Button
          type="button"
          variant="outline"
          className="min-h-11"
          onClick={() => dispatch(getUserById({ id, key }))}
        >
          {t("common.retry")}
        </Button>
      </>
    );
  if (!result?.data) return <Status>{t("customers.loadingDetails")}</Status>;
  return children(result.data);
}

function CustomerDetailPage({ id }) {
  const { t, i18n } = useTranslation();
  return (
    <>
      <AdminHeading
        to={routes.admin.customer}
        parent={t("admin.customers")}
        title={t("customers.details")}
      />
      <CustomerRecord key={id} id={id}>
        {(customer) => (
          <dl className="rounded-panel border border-outline bg-paper grid max-w-2xl divide-y divide-outline text-sm">
            {details.map(([label, key]) => (
              <div
                key={key}
                className="grid gap-1 px-4 py-3 sm:grid-cols-[minmax(0,1fr)_minmax(0,2fr)] sm:gap-3"
              >
                <dt className="text-muted">{t(label)}</dt>
                <dd className="[overflow-wrap:anywhere] whitespace-pre-wrap">
                  {(key === "address" && customer.address
                    ? formatAddress(customer.address, t, i18n.language)
                    : customer[key]) || t("common.notProvided")}
                </dd>
              </div>
            ))}
          </dl>
        )}
      </CustomerRecord>
    </>
  );
}

function CustomerDialog({ action, onDismiss, onSaved }) {
  const { t } = useTranslation();
  const { type, row } = action;
  const dispatch = useDispatch();
  const busy = useSelector(selectUserSaving);
  const [error, setError] = useState("");
  const deleting = type === "delete";

  function save(data) {
    if (busy) return;
    setError("");
    const submitAction = deleting
      ? deleteUser
      : type === "edit"
        ? updateUser
        : addUser;
    dispatch(
      submitAction({
        id: row?.id,
        data,
        onSuccess: onSaved,
        onError: (error) => setError(error.message),
      }),
    );
  }

  function submit(event, customer) {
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
          {t("common.cancel")}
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
              ? t("common.deleting")
              : t("common.delete")
            : busy
              ? t("common.saving")
              : t("common.save")}
        </Button>
      </div>
    </>
  );

  return (
    <Modal
      admin
      title={t(titles[type])}
      description={
        deleting ? t("customers.confirmDelete", { name: row.name }) : undefined
      }
      onDismiss={onDismiss}
      busy={busy}
    >
      {deleting ? (
        controls
      ) : type === "edit" ? (
        <CustomerRecord id={row.id}>
          {(customer) => (
            <CustomerForm
              customer={customer}
              busy={busy}
              onSubmit={(event) => submit(event, customer)}
            >
              {controls}
            </CustomerForm>
          )}
        </CustomerRecord>
      ) : (
        <CustomerForm busy={busy} onSubmit={submit}>
          {controls}
        </CustomerForm>
      )}
    </Modal>
  );
}

export default function CustomerAdminPage() {
  const { t } = useTranslation();
  const { id } = useParams();
  const navigate = useNavigate();
  const columns = [
    {
      key: "name",
      header: t("common.name"),
      rowHeader: true,
      cellClassName: "[overflow-wrap:anywhere]",
      render: ({ id, name }) => (
        <Link
          to={encodeURIComponent(id)}
          className="underline-offset-4 hover:text-primary hover:underline"
        >
          {name}
        </Link>
      ),
    },
    {
      key: "email",
      header: t("common.email"),
      cellClassName: "[overflow-wrap:anywhere]",
    },
  ];

  const [query, setQuery] = useState({ page: 1, keyword: "" });
  const [search, setSearch] = useState("");
  const dispatch = useDispatch();
  const viewId = useId();
  const userList = useSelector(selectUserList);
  const [action, setAction] = useState(null);
  const { page, keyword } = query;
  const nextKeyword = search.trim();
  const searchPending = !id && nextKeyword !== keyword;
  const key = JSON.stringify([viewId, page, keyword]);
  const current = userList.key === key ? userList : null;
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
    if (id) return;
    dispatch(getUserList({ key, ...query }));
    return () => dispatch(resetUserList());
  }, [dispatch, query, id, key]);

  function onSaved() {
    toast.success(t(feedback[action.type]));
    setAction(null);
    if (action.type === "create") setQuery({ page: 1, keyword });
    else if (action.type === "delete" && rows?.length === 1 && page > 1) {
      setQuery({ page: page - 1, keyword });
    } else setQuery({ page, keyword });
  }

  if (id) return <CustomerDetailPage id={id} />;

  return (
    <>
      <AdminHeading title={t("admin.customers")} />
      <TableDetailLayout
        framed
        mobileCards
        caption={t("customers.list")}
        columns={columns}
        rows={rows}
        searchProps={{
          value: search,
          onChange: setSearch,
          label: t("customers.search"),
        }}
        loading={!current || current.isLoading || searchPending}
        loadingText={t("customers.loading")}
        error={current?.error}
        onRetry={() => setQuery({ page, keyword })}
        emptyText={keyword ? t("customers.notFound") : t("customers.empty")}
        pagination={{
          page,
          hasMore: current?.data?.hasMore ?? false,
          onPageChange: (page) => setQuery({ page, keyword }),
        }}
        handleView={(row) => navigate(encodeURIComponent(row.id))}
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
