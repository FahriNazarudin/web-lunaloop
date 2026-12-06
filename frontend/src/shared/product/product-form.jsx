import { zodResolver } from "@hookform/resolvers/zod";
import { Controller, useForm } from "react-hook-form";
import { useId, useState } from "react";
import { Link } from "react-router";
import { useDispatch, useSelector } from "react-redux";
import { statusClasses } from "../../components/common/status";
import { Button } from "../../components/ui/button";
import {
  Field,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "../../components/ui/field";
import { Input } from "@/components/ui/input";
import { Textarea } from "../../components/ui/textarea";
import { cn } from "../../lib/utils";
import { addProduct, updateProduct } from "../../store/product/actions";
import { productSchema } from "../../schemas/product-schema";
import { productDetailPath } from "../../utils/routes";
import ProductImagesField from "./product-images-field";
import { productVariants } from "./variants";

function ProductField({
  control,
  name,
  label,
  component: Control = Input,
  showCharacterCount = false,
  className,
  ...props
}) {
  const id = useId();
  const errorId = `${id}-error`;
  const countId = `${id}-count`;

  return (
    <Controller
      name={name}
      control={control}
      render={({ field, fieldState }) => {
        const describedBy = [
          showCharacterCount && countId,
          fieldState.invalid && errorId,
        ]
          .filter(Boolean)
          .join(" ");
        const input = (
          <Control
            {...props}
            {...field}
            id={id}
            className={cn(
              className,
              showCharacterCount &&
                "resize-none rounded-none border-0 shadow-none focus-visible:ring-0",
            )}
            aria-invalid={fieldState.invalid}
            aria-describedby={describedBy || undefined}
          />
        );

        return (
          <Field data-invalid={fieldState.invalid}>
            <FieldLabel htmlFor={id}>{label}</FieldLabel>
            {showCharacterCount ? (
              <div
                className={cn(
                  "rounded-md border border-input shadow-sm focus-within:ring-1 focus-within:ring-ring",
                  fieldState.invalid && "border-destructive",
                )}
              >
                {input}
                <FieldDescription
                  id={countId}
                  className="px-3 pb-2 text-right text-xs tabular-nums text-muted"
                >
                  {field.value.length}/{props.maxLength} karakter
                </FieldDescription>
              </div>
            ) : (
              input
            )}
            <FieldError id={errorId} error={fieldState.error} />
          </Field>
        );
      }}
    />
  );
}

export default function ProductForm({
  initialProduct,
  onSaved,
  onPending,
  onCancel,
}) {
  const editing = Boolean(initialProduct);
  const [product, setProduct] = useState(null);
  const [saveError, setSaveError] = useState("");
  const dispatch = useDispatch();
  const { saving: pending } = useSelector((state) => state.product);
  const { control, handleSubmit, reset, setError, clearErrors } = useForm({
    resolver: zodResolver(productSchema),
    defaultValues: {
      name: initialProduct?.name ?? "",
      variantPrices: Object.fromEntries(
        productVariants.map((name) => [
          name,
          String(
            initialProduct?.variantPrices?.[name] ??
              initialProduct?.price ??
              "",
          ),
        ]),
      ),
      description: initialProduct?.description ?? "",
      images: initialProduct?.images ?? [],
    },
  });
  const submitText = editing ? "Simpan perubahan" : "Terbitkan produk";
  const pendingText = editing ? "Menyimpan…" : "Menerbitkan…";
  const submitButton = (
    <Button type="submit" className="min-h-11 w-fit" disabled={pending}>
      {pending ? pendingText : submitText}
    </Button>
  );

  function submit(values) {
    if (pending) return;
    setProduct(null);
    setSaveError("");

    const body = new FormData();
    body.set("name", values.name);
    body.set("description", values.description);
    body.set("variantPrices", JSON.stringify(values.variantPrices));
    const retained = new Set(values.images.map(({ id }) => id));
    const removed = initialProduct?.images?.filter(
      ({ id }) => !retained.has(id),
    );
    if (removed?.length)
      body.set("removeImageIds", JSON.stringify(removed.map(({ id }) => id)));
    for (const { file } of values.images) {
      if (file) body.append("images", file);
    }

    onPending?.(true);
    const save = editing ? updateProduct : addProduct;
    dispatch(
      save({
        id: initialProduct?.id,
        data: body,
        onSuccess: (savedProduct) => {
          onPending?.(false);
          if (editing) {
            onSaved?.();
            return;
          }
          reset();
          setProduct(savedProduct);
        },
        onError: (failure) => {
          onPending?.(false);
          setSaveError(failure.message);
        },
      }),
    );
  }

  return (
    <form
      className={
        editing
          ? "grid gap-4"
          : "grid items-start gap-5 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]"
      }
      onSubmit={handleSubmit(submit)}
      noValidate
      aria-busy={pending}
    >
      <fieldset
        disabled={pending}
        className={cn(
          "m-0 grid min-w-0 gap-4",
          !editing &&
            "rounded-2xl border border-outline bg-paper p-5 shadow-sm tablet:p-7",
        )}
      >
        <legend className="sr-only">Informasi produk</legend>
        {!editing && (
          <h2 className="text-xl font-semibold tracking-tight">
            Informasi produk
          </h2>
        )}
        <ProductField
          control={control}
          name="name"
          label="Nama produk"
          className="h-11 md:text-base"
          required
          maxLength={120}
          placeholder="Contoh: Cangkir Sora"
        />
        <fieldset className="grid min-w-0 gap-2">
          <legend className="mb-2 text-sm font-medium">
            Harga per variasi (Rp)
          </legend>
          <FieldGroup className="grid-cols-3 gap-2">
            {productVariants.map((name) => (
              <ProductField
                key={name}
                control={control}
                name={`variantPrices.${name}`}
                label={name}
                className="h-11 md:text-base"
                required
                type="number"
                min="1"
                max="2000000000"
                step="1"
              />
            ))}
          </FieldGroup>
        </fieldset>
        <ProductField
          control={control}
          name="description"
          label="Deskripsi"
          component={Textarea}
          className="md:text-base"
          required
          maxLength={2000}
          rows={editing ? 3 : 5}
          showCharacterCount={editing}
          placeholder="Ceritakan detail produk ini."
        />
        {!editing && saveError ? (
          <p className={`${statusClasses("error")} !m-0`} role="alert">
            {saveError}
          </p>
        ) : null}
        {product ? (
          <p className={`${statusClasses("success")} !m-0`} role="status">
            Produk berhasil diterbitkan.{" "}
            <Link
              className="font-semibold underline underline-offset-4"
              to={productDetailPath(product.id)}
            >
              Lihat produk
            </Link>
          </p>
        ) : null}
      </fieldset>
      <div
        className={cn(
          "min-w-0",
          !editing &&
            "rounded-2xl border border-outline bg-tinted-surface p-5 tablet:p-7",
        )}
      >
        {!editing && (
          <h2 className="mb-4 text-xl font-semibold tracking-tight">
            Foto produk
          </h2>
        )}
        <Controller
          name="images"
          control={control}
          render={({ field, fieldState }) => (
            <ProductImagesField
              field={field}
              fieldState={fieldState}
              pending={pending}
              setError={setError}
              clearErrors={clearErrors}
            />
          )}
        />
      </div>
      {!editing && (
        <div className="flex justify-end border-t border-outline pt-4 lg:col-span-2">
          {submitButton}
        </div>
      )}
      {editing ? (
        <div className="grid gap-3 border-t border-outline pt-4">
          {saveError ? (
            <p className={`${statusClasses("error")} !m-0`} role="alert">
              {saveError}
            </p>
          ) : null}
          <div className="flex flex-wrap justify-end gap-2">
            <Button
              type="button"
              variant="outline"
              className="min-h-11"
              onClick={onCancel}
              disabled={pending}
            >
              Batal
            </Button>
            {submitButton}
          </div>
        </div>
      ) : null}
    </form>
  );
}
