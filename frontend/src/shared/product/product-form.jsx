import { useEffect, useState } from "react";
import { Link } from "react-router";
import { ImagePlus } from "lucide-react";
import { useDispatch, useSelector } from "react-redux";
import { addProduct, updateProduct } from "../../store/product/actions";
import {
  imageTypes,
  productFieldsSchema,
  productImageSchema,
  productSchema,
} from "../../schemas/product-schema";
import { productDetailPath } from "../../utils/routes";

export default function ProductForm({ initialProduct, onSaved, onPending }) {
  const editing = Boolean(initialProduct);
  const [preview, setPreview] = useState("");
  const [fileName, setFileName] = useState("");
  const [product, setProduct] = useState(null);
  const dispatch = useDispatch();
  const { saving: pending } = useSelector((state) => state.product);
  const [error, setError] = useState("");
  const imageSrc = preview || (editing ? initialProduct.imageUri : "");

  useEffect(
    () => () => {
      if (preview) URL.revokeObjectURL(preview);
    },
    [preview],
  );

  function chooseImage(event) {
    setPreview("");
    setFileName("");
    setError("");
    const file = event.target.files?.[0];
    if (!file) return;

    const image = productImageSchema.safeParse(file);
    if (!image.success) {
      event.target.value = "";
      setError(image.error.issues[0].message);
      return;
    }

    setFileName(file.name);
    setPreview(URL.createObjectURL(file));
  }

  function submit(event) {
    event.preventDefault();
    if (pending) return;
    setProduct(null);
    setError("");
    const form = event.currentTarget;
    const values = Object.fromEntries(new FormData(form));
    const schema =
      editing && !values.image?.name ? productFieldsSchema : productSchema;
    const result = schema.safeParse(values);
    if (!result.success) {
      setError(result.error.issues[0].message);
      return;
    }

    const body = new FormData();
    for (const [name, value] of Object.entries(result.data))
      body.set(name, value);
    onPending?.(true);
    const save = editing ? updateProduct : addProduct;
    dispatch(
      save({
        id: initialProduct?.id,
        data: body,
        onSuccess: (savedProduct) => {
          onPending?.(false);
          if (editing) {
            onSaved();
            return;
          }
          form.reset();
          setPreview("");
          setFileName("");
          setProduct(savedProduct);
        },
        onError: (failure) => {
          onPending?.(false);
          setError(failure.message);
        },
      }),
    );
  }

  return (
    <form
      className={editing ? "grid gap-4" : "admin-form"}
      onSubmit={submit}
      noValidate
      aria-busy={pending}
    >
      <fieldset disabled={pending} className="stack-form panel grid gap-4">
        <legend className="sr-only">Informasi produk</legend>
        <label>
          Nama produk
          <input
            name="name"
            defaultValue={initialProduct?.name}
            required
            maxLength={120}
            placeholder="Contoh: Cangkir Sora"
          />
        </label>
        <label>
          Harga (Rp)
          <input
            name="price"
            defaultValue={initialProduct?.price}
            required
            type="number"
            min="1"
            max="2000000000"
            step="1"
            placeholder="89000"
          />
        </label>
        <label>
          Deskripsi
          <textarea
            name="description"
            defaultValue={initialProduct?.description}
            required
            maxLength={2000}
            rows={5}
            placeholder="Ceritakan detail produk ini."
          />
        </label>
        {error ? (
          <p className="message message-error" role="alert">
            {error}
          </p>
        ) : null}
        {product ? (
          <p className="message message-success" role="status">
            Produk berhasil diterbitkan.{" "}
            <Link className="text-link" to={productDetailPath(product.id)}>
              Lihat produk
            </Link>
          </p>
        ) : null}
        <button className="button" type="submit">
          {editing
            ? pending
              ? "Menyimpan…"
              : "Simpan perubahan"
            : pending
              ? "Menerbitkan…"
              : "Terbitkan produk"}
        </button>
      </fieldset>
      <div className="panel upload-panel">
        <h2>Foto produk</h2>
        <div className="upload-preview">
          {imageSrc ? (
            <img src={imageSrc} alt="Pratinjau foto produk" />
          ) : (
            <ImagePlus size={45} strokeWidth={1} aria-hidden="true" />
          )}
        </div>
        <label className="upload-label">
          {fileName || editing ? "Ganti gambar" : "Pilih gambar"}
          <input
            type="file"
            name="image"
            accept={imageTypes.join(",")}
            required={!editing}
            onChange={chooseImage}
            disabled={pending}
            aria-describedby="image-rules"
          />
        </label>
        <p className="field-help" id="image-rules">
          JPG, PNG, atau WebP. Maksimal 5 MB.
        </p>
      </div>
    </form>
  );
}
