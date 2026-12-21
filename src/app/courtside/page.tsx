import type { Metadata } from "next";
import Image from "next/image";
import { PREORDER } from "@/data/preorder";
import { getSpotsLeft } from "@/lib/sanity/write-client";
import { PreorderForm } from "@/components/preorder-form";

export const dynamic = "force-dynamic";

// Hidden page: not in any menu or the sitemap, and kept out of search results.
export const metadata: Metadata = {
  title: `«${PREORDER.name}» · Courtside преднарачка`,
  description: "Ексклузивна преднарачка за членовите на Borec Courtside.",
  robots: { index: false, follow: false },
};

const fmt = (n: number) => n.toLocaleString("de-DE");

function CTA() {
  return (
    <a
      href="#form"
      className="mt-6 inline-flex items-center justify-center rounded-md bg-brand-red px-8 py-3.5 text-sm font-bold uppercase tracking-wide text-white transition-colors hover:bg-brand-red/80"
    >
      Резервирај за {fmt(PREORDER.salePrice)} ден.
    </a>
  );
}

export default async function CourtsidePage() {
  let spotsLeft: number = PREORDER.limit;
  try {
    spotsLeft = await getSpotsLeft();
  } catch {}

  const discount = Math.round((1 - PREORDER.salePrice / PREORDER.regularPrice) * 100);

  return (
    <div className="-mt-16 min-h-screen bg-[#0a0a0a]">
      <div className="absolute left-0 top-0 h-1 w-full bg-brand-red" />

      <section className="relative mx-auto max-w-5xl px-4 pb-16 pt-12">
        <div
          className="pointer-events-none absolute inset-0 opacity-5"
          style={{ backgroundImage: "url(/pattern.png)", backgroundSize: "200px" }}
        />

        <div className="relative z-10 grid items-start gap-8 md:grid-cols-2 md:gap-12">
          {/* ─── Photos ─── */}
          <div className="space-y-3">
            <div className="relative aspect-[4/5] overflow-hidden rounded-lg">
              <Image
                src={PREORDER.image}
                alt={`«${PREORDER.name}» дуксер`}
                fill
                priority
                sizes="(max-width: 768px) 100vw, 50vw"
                className="object-cover"
              />
              <span className="absolute left-3 top-3 rounded-full bg-brand-red px-3 py-1 font-body text-[11px] font-semibold uppercase tracking-wider text-white">
                Courtside ексклузива 🔒
              </span>
              <span className="absolute right-3 top-3 flex h-20 w-20 rotate-12 items-center justify-center rounded-full bg-brand-red font-heading text-3xl text-white shadow-lg ring-4 ring-white/20 sm:h-24 sm:w-24 sm:text-4xl">
                −{discount}%
              </span>
            </div>
          </div>

          {/* ─── Offer + form ─── */}
          <div className="md:sticky md:top-8">
            <p className="font-body text-xs uppercase tracking-widest text-brand-red">
              Борец Баскет · Преднарачка
            </p>
            <h1 className="mt-2 font-heading text-5xl uppercase leading-none text-white sm:text-6xl">
              {PREORDER.name}
              <br />
              <span className="text-brand-red">Hoodie</span>
            </h1>
            <p className="mt-3 text-sm text-white/60">{PREORDER.subtitle}</p>

            <div className="mt-6 flex items-center gap-4">
              <div className="whitespace-nowrap">
                <p className="text-xl text-white/40 line-through decoration-brand-red decoration-2">
                  {fmt(PREORDER.regularPrice)} ден.
                </p>
                <p className="font-heading text-5xl leading-none text-white sm:text-6xl">
                  {fmt(PREORDER.salePrice)} <span className="text-3xl sm:text-4xl">ден.</span>
                </p>
              </div>
              <span className="flex h-20 w-20 shrink-0 -rotate-12 items-center justify-center rounded-full bg-brand-red font-heading text-3xl text-white shadow-[0_0_30px_rgba(199,0,0,0.6)] ring-4 ring-white/10 sm:h-24 sm:w-24 sm:text-4xl">
                −{discount}%
              </span>
            </div>

            <div className="mt-6 rounded-lg border-2 border-brand-red bg-brand-red/10 p-4 text-center">
              <p className="font-heading text-2xl uppercase leading-tight text-white sm:text-3xl">
                ⚡ Само првите <span className="text-brand-red">{PREORDER.limit}</span> нарачки ⚡
              </p>
              <p className="mt-2 text-sm text-white/70">
                Попустот од {discount}% го добиваат <strong className="text-white">само првите {PREORDER.limit}</strong> членови на
                Borec Courtside. Кога ќе се пополнат — готово, цената се враќа на {fmt(PREORDER.regularPrice)} ден.
              </p>
            </div>

            <div id="form" className="mt-8 scroll-mt-6 rounded-lg border border-white/10 bg-white/5 p-6">
              <PreorderForm initialSpotsLeft={spotsLeft} />
            </div>

            <ul className="mt-6 space-y-1.5 text-xs text-white/40">
              <li>💳 Плаќање при подигнување — без онлајн плаќање.</li>
              <li>📍 Подигнување во Велес. Ќе ве контактираме кога дуксерите ќе бидат готови.</li>
            </ul>
          </div>
        </div>
      </section>

      {/* ─── Gift ─── */}
      <section className="mx-auto max-w-5xl px-4 pb-16">
        <div className="grid items-center gap-8 md:grid-cols-2 md:gap-12">
          <div className="relative aspect-[4/5] overflow-hidden rounded-lg">
            <Image
              src={PREORDER.giftImage}
              alt={`«${PREORDER.name}» дуксер под елката`}
              fill
              sizes="(max-width: 768px) 100vw, 50vw"
              className="object-cover"
            />
          </div>
          <div className="text-center md:text-left">
            <p className="text-5xl">🎁</p>
            <h2 className="mt-3 font-heading text-4xl uppercase leading-tight text-white sm:text-5xl">
              Одличен подарок <span className="text-brand-red">за празниците</span>
            </h2>
            <p className="mt-4 text-white/60">
              За брат, татко, другар или за тебе. Секој Борец навивач заслужува нешто црвено под елката. 🎄
            </p>
            <CTA />
          </div>
        </div>
      </section>

      {/* ─── Worn ─── */}
      <section className="mx-auto max-w-5xl px-4 pb-20">
        <div className="grid items-center gap-8 md:grid-cols-2 md:gap-12">
          <div className="relative aspect-[4/5] overflow-hidden rounded-lg md:order-2">
            <Image
              src={PREORDER.wearImage}
              alt={`«${PREORDER.name}» дуксер — облечен`}
              fill
              sizes="(max-width: 768px) 100vw, 50vw"
              className="object-cover"
            />
          </div>
          <div className="text-center md:order-1 md:text-left">
            <h2 className="font-heading text-4xl uppercase leading-tight text-white sm:text-5xl">
              Изгледа уште <span className="text-brand-red">подобро</span> облечен
            </h2>
            <p className="mt-4 text-white/60">
              Широк, топол и мек — за на трибина, на тренинг или за секој ден. Borec Ball Club, Since 2009. ❤️🤍
            </p>
            <CTA />
          </div>
        </div>
      </section>

      <footer className="border-t border-white/10 py-6 text-center">
        <p className="text-xs text-white/30">Борец Баскет · Велес · WE ARE ONE ❤️🤍</p>
      </footer>
    </div>
  );
}
