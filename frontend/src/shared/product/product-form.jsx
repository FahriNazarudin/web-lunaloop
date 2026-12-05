import { zodResolver } from "@hookform/resolvers/zod";
import { Controller, useForm } from "react-hook-form";
import { useEffect, useId, useRef, useState } from "react";
import { Link } from "react-router";
import { ImagePlus } from "lucide-react";
import { useDispatch, useSelector } from "react-redux";
import { statusClasses } from "../../components/common/status";
import { Button } from "../../components/ui/button";
import {
  Field,
  FieldDescription,
  FieldError,
  FieldLabel,
} from "../../components/ui/field";
import { Input } from "../../components/ui/input";
import { Textarea } from "../../components/ui/textarea";
import { cn } from "../../lib/utils";
import { addProduct, updateProduct } from "../../store/product/actions";
import {
  imageTypes,
  productImageSchema,
  productSchema,
} from "../../schemas/product-schema";
import { productDetailPath } from "../../utils/routes";

const editProductSchema = productSchema.extend({
  image: productImageSchema.nullable(),
});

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
                <p
                  id={countId}
                  className="px-3 pb-2 text-right text-xs tabular-nums text-muted"
                >
                  {field.value.length}/{props.maxLength} karakter
                </p>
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
  const [preview, setPreview] = useState("");
  const [product, setProduct] = useState(null);
  const [saveError, setSaveError] = useState("");
  const imageInput = useRef(null);
  const imageId = useId();
  const imageRulesId = `${imageId}-rules`;
  const imageErrorId = `${imageId}-error`;
  const dispatch = useDispatch();
  const { saving: pending } = useSelector((state) => state.product);
  const { control, handleSubmit, reset, setValue, setError, clearErrors } =
    useForm({
      resolver: zodResolver(editing ? editProductSchema : productSchema),
      defaultValues: {
        name: initialProduct?.name ?? "",
        price: String(initialProduct?.price ?? ""),
        description: initialProduct?.description ?? "",
        image: null,
      },
    });
  const imageSrc = preview || initialProduct?.imageUri;
  const submitText = editing ? "Simpan perubahan" : "Terbitkan produk";
  const pendingText = editing ? "Menyimpan…" : "Menerbitkan…";
  const submitButton = (
    <Button type="submit" className="min-h-11 w-fit" disabled={pending}>
      {pending ? pendingText : submitText}
    </Button>
  );

  useEffect(
    () => () => {
      if (preview) URL.revokeObjectURL(preview);
    },
    [preview],
  );

  function chooseImage(event) {
    const input = event.currentTarget;
    const file = input.files?.[0] ?? null;
    setPreview("");
    setSaveError("");

    if (file) {
      const result = productImageSchema.safeParse(file);
      if (!result.success) {
        input.value = "";
        setValue("image", null, { shouldDirty: true });
        setError("image", { message: result.error.issues[0].message });
        return;
      }
      setPreview(URL.createObjectURL(file));
    }
    setValue("image", file, { shouldDirty: true });
    clearErrors("image");
  }

  function submit(values) {
    if (pending) return;
    setProduct(null);
    setSaveError("");

    const body = new FormData();
    for (const [name, value] of Object.entries(values)) {
      if (value !== null) body.set(name, value);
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
          if (imageInput.current) imageInput.current.value = "";
          setPreview("");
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
        editing ? "grid gap-4" : "grid items-start gap-5 tablet:grid-cols-2"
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
            "rounded-panel border border-outline bg-surface p-5 tablet:p-8",
        )}
      >
        <legend className="sr-only">Informasi produk</legend>
        <ProductField
          control={control}
          name="name"
          label="Nama produk"
          className="h-11 md:text-base"
          required
          maxLength={120}
          placeholder="Contoh: Cangkir Sora"
        />
        <ProductField
          control={control}
          name="price"
          label="Harga (Rp)"
          className="h-11 md:text-base"
          required
          type="number"
          min="1"
          max="2000000000"
          step="1"
          placeholder="89000"
        />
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
        {editing ? null : submitButton}
      </fieldset>
      <div
        className={
          editing
            ? "grid min-w-0 grid-cols-[4rem_minmax(0,1fr)] items-start gap-x-3 gap-y-2 sm:grid-cols-[5rem_minmax(0,1fr)]"
            : "rounded-panel border border-outline bg-surface p-5 tablet:p-8"
        }
      >
        <h2
          className={
            editing ? "col-span-full text-sm font-medium" : "mb-4 text-4xl"
          }
        >
          Foto produk
        </h2>
        <div
          className={`grid place-items-center border border-dashed border-control-line bg-photo-surface text-muted ${editing ? "aspect-square overflow-hidden rounded-md" : "mb-4 h-36 tablet:h-48 lg:h-56"}`}
        >
          {imageSrc ? (
            <img
              className="size-full min-h-0 object-contain"
              src={imageSrc}
              alt="Pratinjau foto produk"
            />
          ) : (
            <ImagePlus size={45} strokeWidth={1} aria-hidden="true" />
          )}
        </div>
        <Controller
          name="image"
          control={control}
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid}>
              <FieldLabel htmlFor={imageId}>
                {editing ? "Ganti gambar" : "Pilih gambar"}
              </FieldLabel>
              <Input
                ref={(input) => {
                  field.ref(input);
                  imageInput.current = input;
                }}
                id={imageId}
                className="block h-auto min-h-11 py-2 text-sm text-muted file:mr-2 file:cursor-pointer"
                type="file"
                name={field.name}
                accept={imageTypes.join(",")}
                required={!editing}
                onBlur={field.onBlur}
                onChange={chooseImage}
                disabled={pending}
                aria-invalid={fieldState.invalid}
                aria-describedby={
                  fieldState.invalid
                    ? `${imageRulesId} ${imageErrorId}`
                    : imageRulesId
                }
              />
              <FieldDescription id={imageRulesId}>
                JPG, PNG, atau WebP. Maksimal 5 MB.
              </FieldDescription>
              <FieldError id={imageErrorId} error={fieldState.error} />
            </Field>
          )}
        />
      </div>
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
