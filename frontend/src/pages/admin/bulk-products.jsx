import { useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { Download, Upload } from "lucide-react";
import Modal from "@/components/common/modal";
import { Button } from "@/components/ui/button";
import { translateMessage } from "@/config/messages";
import {
  apiGetProductCatalog,
  apiImportProducts,
} from "@/helpers/api/product-backend";
import {
  catalogRow,
  parseWorkbook,
  importBody,
  reviewRows,
  workbook,
} from "@/shared/product/bulk-products";

export default function BulkProducts({ onDismiss, onSaved }) {
  const { t } = useTranslation();
  const [downloaded, setDownloaded] = useState(false);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const excelInput = useRef(null);
  const labels = {
    name: t("products.name"),
    description: t("bulk.description"),
    photo: t("bulk.photo"),
  };
  const message = (value) =>
    value.startsWith("bulk.") ? t(value) : translateMessage(t, value);
  async function run(task) {
    setError("");
    setBusy(true);
    try {
      await task();
    } catch (e) {
      setError(message(e.message));
    } finally {
      setBusy(false);
    }
  }
  async function download() {
    const book = await workbook([], labels);
    const { writeFile } = await import("xlsx");
    writeFile(book, "lunaloop-template.xlsx");
    setDownloaded(true);
  }
  async function upload(files) {
    const sheets = files.filter((file) => /\.xlsx$/i.test(file.name));
    if (sheets.length !== 1 || sheets[0].size > 10 * 1024 * 1024)
      throw Error("bulk.invalid");
    const photos = new Map();
    for (const file of files) {
      if (file === sheets[0]) continue;
      if (photos.has(file.name)) throw Error("bulk.duplicate");
      photos.set(file.name, file);
    }
    let rows;
    try {
      rows = await parseWorkbook(await sheets[0].arrayBuffer(), labels);
    } catch (e) {
      throw Error(e.message === "bulk.empty" ? e.message : "bulk.invalid");
    }
    const products = rows.some((row) => row.ID)
      ? await apiGetProductCatalog()
      : [];
    const catalog = new Map(
      products.map((product) => [product.id, catalogRow(product)]),
    );
    const review = reviewRows(rows, catalog, photos);
    const invalid = review.find((item) => item.error);
    if (invalid)
      throw Error(
        t("bulk.failed", {
          line: invalid.row.line,
          reason: message(invalid.error),
        }),
      );
    const changes = review.filter((item) => item.values);
    const matchedPhotos = new Set(
      changes.map((item) => item.file).filter(Boolean),
    );
    if (matchedPhotos.size !== photos.size || photos.size > 8)
      throw Error("bulk.photoMismatch");
    if (!changes.length) throw Error("bulk.unchanged");
    const { count } = await apiImportProducts(importBody(changes));
    onSaved(count);
  }
  return (
    <Modal
      admin
      title={t("bulk.title")}
      onDismiss={onDismiss}
      busy={busy}
      className="max-w-xl"
    >
      <div className="mt-5 grid gap-4 text-sm">
        <p className="leading-relaxed text-muted">
          {t(downloaded ? "bulk.uploadHelp" : "bulk.help")}
        </p>
        <Button
          disabled={busy}
          className="min-h-11 justify-self-start"
          onClick={() =>
            downloaded ? excelInput.current.click() : run(download)
          }
        >
          {downloaded ? <Upload size={16} /> : <Download size={16} />}
          {t(
            busy
              ? "bulk.processing"
              : downloaded
                ? "bulk.upload"
                : "bulk.template",
          )}
        </Button>
        <input
          hidden
          multiple
          type="file"
          accept=".xlsx,image/jpeg,image/png,image/webp"
          ref={excelInput}
          onChange={(e) => {
            const files = Array.from(e.target.files);
            e.target.value = "";
            if (files.length) run(() => upload(files));
          }}
        />
        {error && (
          <p
            role="alert"
            className="rounded-lg bg-error-surface p-3 text-error-text"
          >
            {error}
          </p>
        )}
      </div>
    </Modal>
  );
}
