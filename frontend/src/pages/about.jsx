import { ArrowDown } from "lucide-react";
import Button from "../components/common/button";
import { routes } from "../utils/routes";
import "./about.css";

const guide = [
  {
    title: "Thermal",
    copy: "Sering main di lapangan terbuka? Lapisan foil membantu menjaga suhu rangka dan senar saat kamu membawa raket di bawah terik matahari.",
    image: "/images/DRHFZdwkwH7.webp",
    alt: "Pemain duduk di lapangan merah bersama raket bercover merah muda.",
    color: "bg-paper",
  },
  {
    title: "Non-Thermal",
    copy: "Kalau kamu suka bawaan yang ringan, pilih lapisan ini. Bahannya lentur dan bagian dalamnya lembut untuk melindungi raket dari goresan.",
    image: "/images/DQgsEZokh60.webp",
    alt: "Pemain menyandang raket bercover garis hijau di bahu.",
    color: "bg-tinted-surface",
  },
  {
    title: "Cara merawat cover",
    copy: "Setelah bermain, seka bagian yang kotor dengan kain lembap. Biarkan cover kering sepenuhnya sebelum memasukkan raket kembali.",
    image: "/images/DPTMxX3Emen.webp",
    alt: "Cover bermotif hitam putih di samping pemain yang sedang beristirahat.",
    color: "bg-ink text-paper",
  },
];

export default function About() {
  return (
    <article className="about-page">
      <header className="shop-container pb-8 pt-3 tablet:pb-12 tablet:pt-5">
        <div className="about-intro">
          <div>
            <p className="about-label">LunaLoop · Padel &amp; Tenis</p>
            <h1 className="text-balance">
              Gaya kamu, bahkan setelah{" "}
              <em className="text-primary">set terakhir.</em>
            </h1>
          </div>
          <p className="about-lead text-muted">
            Kami merancang cover untuk melindungi raket padel dan tenismu
            sepanjang perjalanan. Pilih warna dan motif yang cocok dengan
            gayamu, dari garis klasik sampai corak bergelombang.
          </p>
        </div>
      </header>

      <div className="about-court">
        <img
          src="/images/lunaloop-tennis.webp"
          width={1586}
          height={992}
          alt="Dua raket dan tiga bola tenis di atas lapangan merah muda."
          fetchPriority="high"
          className="size-full object-cover"
        />
        <div className="shop-container absolute inset-x-0 bottom-5 tablet:bottom-10">
          <a className="shop-quiet-pill" href="#cerita">
            Cerita kami <ArrowDown size={16} aria-hidden="true" />
          </a>
        </div>
      </div>

      <section
        id="cerita"
        aria-labelledby="story-title"
        className="scroll-mt-[var(--store-header-height)] bg-paper"
      >
        <div className="shop-container about-section">
          <div className="about-heading">
            <p className="about-label">Cerita LunaLoop</p>
            <h2 id="story-title" className="shop-heading text-balance">
              Berawal dari satu goresan
            </h2>
          </div>
          <div>
            <p className="about-lead">
              Raket kesayangan kami justru sering lecet dalam perjalanan pulang.
              Dari situ, kami mulai memikirkan cara melindunginya setelah
              pertandingan selesai.
            </p>
            <p className="mt-5 max-w-[64ch] leading-relaxed text-muted tablet:text-lg">
              Kami ingin memilih cover seperti saat memilih tas untuk dibawa ke
              lapangan. Ada yang suka garis tegas, ada juga yang langsung jatuh
              hati pada warna merah muda.
            </p>
            <figure className="mt-8 tablet:mt-12">
              <img
                className="aspect-[3/2] w-full object-cover object-right"
                src="/images/lunaloop-hero.webp"
                alt="Dua cover LunaLoop bergaris hijau dan merah muda di bangku lapangan."
                width={1672}
                height={941}
                loading="lazy"
              />
              <figcaption className="mt-3 text-sm text-muted">
                Satu motif garis dalam dua warna.
              </figcaption>
            </figure>
            <p className="mt-8 border-t border-outline pt-8 text-balance text-2xl tracking-tight tablet:mt-12 tablet:pt-12 tablet:text-3xl">
              Dari sesi padel pertamamu sampai jadwal tenis tiap akhir pekan,
              kami ingin kamu bisa langsung mengenali raketmu di antara deretan
              raket lain.
            </p>
          </div>
        </div>
      </section>

      <section className="bg-surface" aria-labelledby="guide-title">
        <div className="shop-container about-section">
          <div className="about-heading">
            <p className="about-label">Panduan cover</p>
            <h2 className="shop-heading text-balance" id="guide-title">
              Lapisan dan perawatan
            </h2>
            <p className="mt-5 max-w-md leading-relaxed text-muted">
              Pilih lapisan sesuai tempat kamu biasa bermain dan cara kamu
              membawa raket.
            </p>
          </div>
          <ol className="flex min-w-0 flex-col gap-6">
            {guide.map(({ title, copy, image, alt, color }, index) => (
              <li key={title} className={`about-guide-item ${color}`}>
                <img
                  src={image}
                  alt={alt}
                  loading="lazy"
                  className="aspect-[5/4] w-full object-cover sm:aspect-square sm:h-full"
                />
                <div className="self-center p-6 xl:p-10">
                  <span className="text-sm tabular-nums" aria-hidden="true">
                    0{index + 1} / 0{guide.length}
                  </span>
                  <h3 className="mt-4 text-2xl font-medium tracking-tight xl:text-3xl">
                    {title}
                  </h3>
                  <p className="mt-3 leading-relaxed">{copy}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="about-closing bg-paper text-center">
        <div className="shop-container">
          <h2 className="shop-heading mx-auto max-w-[20ch] text-balance">
            Motif mana yang paling kamu suka?
          </h2>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <Button className="shop-pill" to={routes.product.index}>
              Lihat koleksi
            </Button>
            <Button className="shop-pill" variant="outline" to={routes.contact}>
              Hubungi kami
            </Button>
          </div>
        </div>
      </section>
    </article>
  );
}
