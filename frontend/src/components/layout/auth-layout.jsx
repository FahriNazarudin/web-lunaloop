import { Link } from "react-router";
import { routes } from "../../utils/routes";
import { Card, CardContent, CardHeader } from "../ui/card";

const defaultShowcaseImage = {
  src: "/images/Generated%20Image%20Sept%2009%202026%20from%20Google%20AI%20Studio%20(1).png",
  width: 896,
  height: 1195,
  className: "object-[center_70%] mix-blend-multiply",
};

export default function AuthLayout({
  title,
  description,
  showcaseImage = defaultShowcaseImage,
  children,
}) {
  return (
    <main className="auth-shell flex min-h-dvh flex-col p-3 text-ink sm:p-5 lg:p-6">
      <div className="mx-auto grid w-full max-w-[86rem] flex-1 gap-2 rounded-[2rem] bg-white/90 p-2 shadow-lg md:grid-cols-2 md:gap-3 md:p-3">
        <div className="auth-showcase hidden min-w-0 flex-col overflow-hidden rounded-[1.55rem] md:flex">
          <div className="relative min-h-80 flex-1 overflow-hidden">
            <img
              src={showcaseImage.src}
              width={showcaseImage.width}
              height={showcaseImage.height}
              alt=""
              loading="lazy"
              decoding="async"
              className={`absolute inset-0 size-full object-cover ${showcaseImage.className}`}
            />
          </div>
          <div className="px-7 pb-7 pt-4 lg:px-10 lg:pb-9">
            <p className="text-balance text-3xl font-semibold tracking-tight lg:text-4xl">
              Gaya kamu di setiap set.
            </p>
            <p className="mt-2 text-sm text-muted lg:text-base">
              Cover raket padel dan tenis dari LunaLoop.
            </p>
          </div>
        </div>

        <Card className="auth-form-panel grid min-w-0 content-center rounded-[1.55rem] border-0 p-0 shadow-none">
          <div className="mx-auto w-full max-w-lg px-5 py-9 sm:px-9 lg:px-10 lg:py-12">
            <CardHeader className="gap-3 p-0 pb-7">
              <Link
                className="mb-2 inline-flex min-h-11 w-fit items-center rounded-xl bg-paper px-3 shadow-sm focus-visible:!outline-offset-2"
                to={routes.home}
              >
                <img
                  src="/images/lunaloop-wordmark.webp"
                  width={480}
                  height={67}
                  alt="LunaLoop, beranda"
                  className="auth-brand h-auto w-28"
                />
              </Link>
              <h1 className="text-balance text-3xl font-bold leading-tight tracking-tight lg:text-4xl">
                {title}
              </h1>
              <p className="text-pretty text-muted">{description}</p>
            </CardHeader>
            <CardContent className="p-0">{children}</CardContent>
          </div>
        </Card>
      </div>
    </main>
  );
}
