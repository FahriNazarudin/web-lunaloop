import { useEffect, useState } from "react";
import { Link } from "react-router";
import { ImagePlus } from "lucide-react";
import {
  createProduct,
  getCategories,
} from "../../api-backend/product-backend";
import RequireSession from "../../components/layout/require-session";
import {
  imageTypes,
  productImageSchema,
  productSchema,
} from "../../schemas/product-schema";

export default function ProductAddPage() {
  return (
    <RequireSession admin>
      <AddProductForm />
    </RequireSession>
  );
}

function AddProductForm() {
  const [preview, setPreview] = useState("");
  const [fileName, setFileName] = useState("");
  const [product, setProduct] = useState(null);
  const [categories, setCategories] = useState(null);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const request = new AbortController();
    getCategories(request.signal)
      .then(({ categories }) => setCategories(categories))
      .catch((error) => {
        if (request.signal.aborted) return;
        setCategories([]);
        setError(error.message);
      });
    return () => request.abort();
  }, []);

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

  async function submit(event) {
    event.preventDefault();
    setProduct(null);
    setError("");
    const form = event.currentTarget;
    const result = productSchema.safeParse(
      Object.fromEntries(new FormData(form)),
    );
    if (!result.success) {
      setError(result.error.issues[0].message);
      return;
    }

    const body = new FormData();
    for (const [name, value] of Object.entries(result.data))
      body.set(name, value);
    setPending(true);
    try {
      const data = await createProduct(body);
      form.reset();
      setPreview("");
      setFileName("");
      setProduct(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setPending(false);
    }
  }

  return (
    <section className="shell content-page">
      <nav className="breadcrumb" aria-label="Jejak navigasi">
        <Link to="/dashboard">Dashboard</Link>
        <span aria-hidden="true">/</span>
        <span aria-current="page">Tambah produk</span>
      </nav>
      <div className="section-heading">
        <div>
          <span className="eyebrow">Panel admin</span>
          <h1>Tambah produk</h1>
        </div>
      </div>
      <form
        className="admin-form"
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
              required
              maxLength={120}
              placeholder="Contoh: Cangkir Sora"
            />
          </label>
          <label>
            Kategori
            <select
              name="categoryId"
              defaultValue=""
              required
              disabled={!categories?.length}
            >
              <option value="" disabled>
                {categories === null
                  ? "Memuat kategori…"
                  : categories.length
                    ? "Pilih kategori"
                    : "Kategori belum tersedia"}
              </option>
              {categories?.map(({ id, name }) => (
                <option key={id} value={id}>
                  {name}
                </option>
              ))}
            </select>
          </label>
          <label>
            Harga (Rp)
            <input
              name="price"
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
              <Link className="text-link" to={`/products/${product.id}`}>
                Lihat produk
              </Link>
            </p>
          ) : null}
          <button
            className="button"
            type="submit"
            disabled={!categories?.length}
          >
            {pending ? "Menerbitkan…" : "Terbitkan produk"}
          </button>
        </fieldset>
        <div className="panel upload-panel">
          <h2>Foto produk</h2>
          <div className="upload-preview">
            {preview ? (
              <img src={preview} alt="Pratinjau foto produk" />
            ) : (
              <ImagePlus size={45} strokeWidth={1} aria-hidden="true" />
            )}
          </div>
          <label className="upload-label">
            {fileName ? "Ganti gambar" : "Pilih gambar"}
            <input
              type="file"
              name="image"
              accept={imageTypes.join(",")}
              required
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
    </section>
  );
}
