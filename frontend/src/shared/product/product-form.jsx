import { useTranslation } from "react-i18next";
import { translateMessage } from "@/config/messages";
import { zodResolver } from "@hookform/resolvers/zod";
import { Controller, useForm } from "react-hook-form";
import { useId, useState } from "react";
import { Link } from "react-router";
import { useDispatch, useSelector } from "react-redux";
import { selectProductSaving } from "@/store/product/selector";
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
import { Textarea } from "../../components/ui/text-area";
import { cn } from "../../lib/utils";
import { addProduct, updateProduct } from "@/store/actions";
import { productSchema } from "../../schemas/product-schema";
import { productDetailPath, routes } from "../../utils/routes";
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
  const { t } = useTranslation();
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
                  {field.value.length}/{props.maxLength}{" "}
                  {t("products.characters")}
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
  const { t } = useTranslation();
  const editing = Boolean(initialProduct);
  const [product, setProduct] = useState(null);
  const [saveError, setSaveError] = useState("");
  const dispatch = useDispatch();
  const pending = useSelector(selectProductSaving);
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
  const submitText = editing ? t("common.saveChanges") : t("products.publish");
  const pendingText = editing ? t("common.saving") : t("products.publishing");
  const submitButton = (
    <Button
      type="submit"
      className="min-h-11 w-fit rounded-full"
      disabled={pending}
    >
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
      className="grid items-start gap-5 rounded-panel border border-outline p-4 tablet:p-8"
      onSubmit={handleSubmit(submit)}
      noValidate
      aria-busy={pending}
    >
      <fieldset disabled={pending} className="m-0 grid min-w-0 gap-5">
        <legend className="sr-only">{t("products.information")}</legend>
        <ProductField
          control={control}
          name="name"
          label={t("products.name")}
          className="h-11 md:text-base"
          required
          maxLength={120}
          placeholder={t("products.example")}
        />
        <ProductField
          control={control}
          name="description"
          label={t("products.pattern")}
          component={Textarea}
          className="md:text-base"
          required
          maxLength={2000}
          rows={3}
          showCharacterCount={editing}
          placeholder={t("products.patternHint")}
        />
        <fieldset className="grid min-w-0 gap-2">
          <legend className="mb-2 text-sm font-medium">
            {t("products.prices")}
          </legend>
          <FieldGroup className="gap-3 sm:grid-cols-3">
            {productVariants.map((name) => (
              <div
                key={name}
                className="rounded-xl border border-outline bg-tinted-surface p-4"
              >
                <ProductField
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
              </div>
            ))}
          </FieldGroup>
        </fieldset>
        {!editing && saveError ? (
          <p className={`${statusClasses("error")} !m-0`} role="alert">
            {translateMessage(t, saveError)}
          </p>
        ) : null}
        {product ? (
          <p className={`${statusClasses("success")} !m-0`} role="status">
            {t("products.published")}{" "}
            <Link
              className="font-semibold underline underline-offset-4"
              to={productDetailPath(product.id)}
            >
              {t("products.view")}
            </Link>
          </p>
        ) : null}
      </fieldset>
      <div className="min-w-0 border-t border-outline pt-4">
        <h2 className="mb-4 text-base font-semibold">{t("products.photos")}</h2>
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
        <div className="flex flex-wrap justify-end gap-2 border-t border-outline pt-4">
          <Button asChild variant="outline" className="min-h-11 rounded-full">
            <Link to={routes.admin.products}>{t("common.cancel")}</Link>
          </Button>
          {submitButton}
        </div>
      )}
      {editing ? (
        <div className="grid gap-3 border-t border-outline pt-4">
          {saveError ? (
            <p className={`${statusClasses("error")} !m-0`} role="alert">
              {translateMessage(t, saveError)}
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
              {t("common.cancel")}
            </Button>
            {submitButton}
          </div>
        </div>
      ) : null}
    </form>
  );
}
