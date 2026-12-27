import { translateMessage, validation } from "@/config/messages";
import { useTranslation } from "react-i18next";
import { useEffect, useId, useRef, useState } from "react";
import { Trash2 } from "lucide-react";
import Modal from "../../components/common/modal";
import { Button } from "../../components/ui/button";
import {
  Field,
  FieldDescription,
  FieldError,
  FieldLabel,
} from "../../components/ui/field";
import { Input } from "../../components/ui/input";
import {
  imageTypes,
  maxProductImages,
  productImageSchema,
} from "../../schemas/product-schema";

export default function ProductImagesField({
  field,
  fieldState,
  pending,
  setError,
  clearErrors,
}) {
  const { t } = useTranslation();
  const fieldId = useId();
  const nextId = useRef(0);
  const [preview, setPreview] = useState(null);
  const images = field.value;

  useEffect(() => {
    if (preview?.objectUrl) return () => URL.revokeObjectURL(preview.src);
  }, [preview]);

  function addImages(event) {
    const files = Array.from(event.currentTarget.files);
    event.currentTarget.value = "";
    if (!files.length) return;
    if (images.length + files.length > maxProductImages) {
      setError("images", {
        message: validation.maxPhotos,
      });
      return;
    }
    for (const file of files) {
      const result = productImageSchema.safeParse(file);
      if (!result.success) {
        setError("images", {
          message: result.error.issues[0].message,
          type: "file",
          types: { fileName: file.name },
        });
        return;
      }
    }
    field.onChange([
      ...images,
      ...files.map((file) => ({ id: `new-${nextId.current++}`, file })),
    ]);
    clearErrors("images");
  }

  function openPreview(image) {
    setPreview({
      name: image.file?.name ?? image.name,
      src: image.file ? URL.createObjectURL(image.file) : image.imageUri,
      objectUrl: Boolean(image.file),
    });
  }

  return (
    <Field data-invalid={fieldState.invalid}>
      <FieldLabel htmlFor={fieldId}>{t("products.addPhoto")}</FieldLabel>
      <Input
        ref={field.ref}
        id={fieldId}
        className="block h-auto min-h-11 py-2"
        type="file"
        name={field.name}
        accept={imageTypes.join(",")}
        multiple
        onBlur={field.onBlur}
        onChange={addImages}
        disabled={pending}
        aria-invalid={fieldState.invalid}
        aria-describedby={
          fieldState.invalid
            ? `${fieldId}-rules ${fieldId}-error`
            : `${fieldId}-rules`
        }
      />
      <FieldDescription id={`${fieldId}-rules`}>
        {t("products.photoRules", { limit: maxProductImages })}
      </FieldDescription>
      <FieldError
        id={`${fieldId}-error`}
        error={
          fieldState.error && {
            message: [
              fieldState.error.types?.fileName,
              translateMessage(t, fieldState.error.message, {
                limit: maxProductImages,
              }),
            ]
              .filter(Boolean)
              .join(". "),
          }
        }
      />
      {images.length ? (
        <ul className="divide-y rounded-md border border-outline">
          {images.map((image) => {
            const name = image.file?.name ?? image.name;
            return (
              <li
                key={image.id}
                className="flex min-w-0 items-center justify-between gap-1 px-2"
              >
                <Button
                  type="button"
                  variant="ghost"
                  className="min-h-11 min-w-0 justify-start"
                  onClick={() => openPreview(image)}
                  disabled={pending}
                >
                  <span className="truncate" title={name}>
                    {name}
                  </span>
                </Button>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  className="size-11 shrink-0"
                  aria-label={t("products.removePhoto", { name })}
                  onClick={() => {
                    field.onChange(images.filter(({ id }) => id !== image.id));
                    clearErrors("images");
                  }}
                  disabled={pending}
                >
                  <Trash2 data-icon="inline-start" aria-hidden="true" />
                </Button>
              </li>
            );
          })}
        </ul>
      ) : null}
      {preview ? (
        <Modal
          admin
          title={
            <span className="[overflow-wrap:anywhere]">{preview.name}</span>
          }
          className="max-w-3xl"
          onDismiss={() => setPreview(null)}
        >
          <img
            src={preview.src}
            alt={preview.name}
            className="max-h-[70dvh] w-full object-contain"
          />
        </Modal>
      ) : null}
    </Field>
  );
}
