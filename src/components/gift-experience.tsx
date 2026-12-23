"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { PREORDER } from "@/data/preorder";

type Phase = "unwrap" | "gift" | "done";

const UNWRAP_MS = 10000;

const KEYFRAMES = `
@keyframes g-wiggle{0%,82%,100%{transform:rotate(0)}85%{transform:rotate(-6deg)}88%{transform:rotate(6deg)}91%{transform:rotate(-4deg)}94%{transform:rotate(3deg)}}
@keyframes g-lidoff{from{transform:translate(0,0) rotate(0)}to{transform:translate(70px,-260px) rotate(38deg);opacity:0}}
@keyframes g-boxdrop{from{transform:translateY(0);opacity:1}to{transform:translateY(40px);opacity:0}}
@keyframes g-burst{from{transform:translate(0,0) scale(.4);opacity:1}to{transform:translate(var(--dx),var(--dy)) scale(1);opacity:0}}
@keyframes g-glow{from{transform:scale(.2);opacity:0}50%{opacity:.9}to{transform:scale(1.6);opacity:0}}
@keyframes g-rise{from{transform:translateY(16px);opacity:0}to{transform:translateY(0);opacity:1}}
@keyframes g-fill{from{width:0}to{width:100%}}
@keyframes g-fadeout{from{opacity:1}to{opacity:0}}
@media (prefers-reduced-motion: reduce){.g-anim{animation:none!important}}
`;

const CONFETTI_COLORS = ["#C70000", "#ffffff", "#ff4d4d", "#f2c94c"];
const confetti = Array.from({ length: 18 }, (_, i) => {
  const a = (i / 18) * Math.PI * 2;
  const r = 120 + (i % 3) * 40;
  const sz = 8 + (i % 3) * 3;
  return {
    position: "absolute" as const,
    left: 106,
    top: 120,
    width: sz,
    height: sz,
    borderRadius: i % 2 ? "50%" : 2,
    background: CONFETTI_COLORS[i % 4],
    opacity: 0,
    "--dx": `${Math.round(Math.cos(a) * r)}px`,
    "--dy": `${Math.round(Math.sin(a) * r - 40)}px`,
    animation: `g-burst 1.4s cubic-bezier(.2,.7,.3,1) ${(7.3 + (i % 4) * 0.05).toFixed(2)}s both`,
  } as React.CSSProperties;
});

function GiftIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <rect x="3" y="8" width="18" height="4" rx="1" />
      <path d="M12 8v13" />
      <path d="M19 12v7a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2v-7" />
      <path d="M7.5 8a2.5 2.5 0 0 1 0-5C10 3 12 8 12 8s2-5 4.5-5a2.5 2.5 0 0 1 0 5" />
    </svg>
  );
}

export function GiftExperience({
  code,
  recipient,
  note,
  defaultEmail = "",
  defaultSize = "",
}: {
  code: string;
  recipient: string;
  note: string;
  defaultEmail?: string;
  defaultSize?: string;
}) {
  const [phase, setPhase] = useState<Phase>("unwrap");
  const [size, setSize] = useState(defaultSize);
  const [email, setEmail] = useState(defaultEmail);
  const [status, setStatus] = useState<"idle" | "sending" | "error">("idle");
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    timer.current = setTimeout(() => setPhase("gift"), UNWRAP_MS);
    return () => {
      if (timer.current) clearTimeout(timer.current);
    };
  }, []);

  const skip = () => {
    if (timer.current) clearTimeout(timer.current);
    setPhase("gift");
  };

  async function order(e: React.FormEvent) {
    e.preventDefault();
    if (!size || !email) return;
    setStatus("sending");
    try {
      const res = await fetch("/api/gift", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code, size, email }),
      });
      if (!res.ok) throw new Error();
      setStatus("idle");
      setPhase("done");
      window.scrollTo({ top: 0 });
    } catch {
      setStatus("error");
    }
  }

  return (
    <div className="-mt-16 min-h-screen bg-[#0a0a0a] font-body text-white">
      <style dangerouslySetInnerHTML={{ __html: KEYFRAMES }} />
      <div className="h-1 bg-brand-red" />

      {phase === "unwrap" && (
        <div className="relative flex min-h-[calc(100vh-4px)] flex-col items-center overflow-hidden px-6 pt-[16vh]">
          <p className="g-anim mb-16 text-[13px] uppercase tracking-[2px] text-[#bdbdbd]" style={{ animation: "g-fadeout .6s ease-in 6.2s both" }}>
            Нешто стигна за тебе…
          </p>

          <div className="relative h-[220px] w-[220px]" aria-hidden="true">
            <div
              className="g-anim absolute left-[10px] top-[40px] h-[200px] w-[200px] rounded-full"
              style={{ background: "radial-gradient(circle, rgba(255,77,77,.7), rgba(199,0,0,0) 70%)", animation: "g-glow 1.6s ease-out 7s both" }}
            />
            {confetti.map((s, i) => (
              <span key={i} className="g-anim" style={s} />
            ))}
            <div
              className="g-anim absolute left-[30px] top-[92px] h-[128px] w-[160px]"
              style={{ animation: "g-wiggle 1.6s ease-in-out 0s 4, g-boxdrop .7s ease-in 8.2s forwards" }}
            >
              <div className="absolute inset-0 rounded-md bg-brand-red" />
              <div className="absolute left-[68px] top-0 h-full w-6 bg-white" />
            </div>
            <div
              className="g-anim absolute left-[20px] top-[56px] h-10 w-[180px]"
              style={{ animation: "g-wiggle 1.6s ease-in-out 0s 4, g-lidoff 1.1s cubic-bezier(.3,.6,.4,1) 6.8s forwards" }}
            >
              <div className="absolute inset-0 rounded-md bg-[#a80000] shadow-[0_4px_0_rgba(0,0,0,.25)]" />
              <div className="absolute left-[78px] top-0 h-full w-6 bg-white" />
              <div className="absolute left-[50px] top-[-30px] h-8 w-10 rotate-[-20deg] border-[7px] border-white" style={{ borderRadius: "50% 50% 10% 50%" }} />
              <div className="absolute left-[90px] top-[-30px] h-8 w-10 rotate-[20deg] border-[7px] border-white" style={{ borderRadius: "50% 50% 50% 10%" }} />
            </div>
          </div>

          <div className="g-anim mt-10 flex flex-col items-center gap-2 text-center" style={{ animation: "g-rise .8s ease-out 8.6s both" }}>
            <p className="font-heading text-3xl leading-tight">Oops —</p>
            <p className="font-heading text-2xl leading-tight text-[#ff4d4d]">
              not-so-secret Santa
              <br />
              after all.
            </p>
          </div>

          <div className="absolute bottom-24 left-16 right-16 h-1 overflow-hidden rounded bg-[#222]">
            <div className="g-anim h-full w-full bg-brand-red" style={{ animation: `g-fill ${UNWRAP_MS / 1000}s linear both` }} />
          </div>
          <button
            type="button"
            onClick={skip}
            className="absolute bottom-8 min-h-11 px-4 text-xs text-[#8a8a8a] hover:text-white"
          >
            Прескокни
          </button>
        </div>
      )}

      {phase === "gift" && (
        <form
          onSubmit={order}
          className="g-anim mx-auto flex max-w-md flex-col gap-6 px-5 pb-12 pt-7"
          style={{ animation: "g-rise .6s ease-out both" }}
        >
          <div className="flex items-center justify-between">
            <span className="font-heading text-[15px] tracking-wide">БОРЕЦ БАСКЕТ</span>
            <span className="rounded-full border border-[#333] px-2.5 py-1 text-[11px] text-[#bdbdbd]">Таен линк · само за тебе</span>
          </div>

          <div className="flex flex-col gap-2">
            <div className="flex items-center gap-2 text-xs font-semibold tracking-wide text-[#ff6b6b]">
              <GiftIcon />
              Oops — not-so-secret Santa after all
            </div>
            <h1 className="font-heading text-[40px] leading-[1.05]">Здраво, {recipient}!</h1>
          </div>

          <div className="rounded-xl border border-dashed border-[#444] bg-[#161616] px-[18px] py-4">
            <p className="text-[15px] leading-relaxed text-[#e6e6e6]">„{note}“</p>
          </div>

          <div className="relative aspect-[4/5] w-full overflow-hidden rounded-xl bg-[#1a1a1a]">
            <Image src={PREORDER.image} alt="HANG TIME дуксер, црвен" fill priority sizes="(max-width: 448px) 100vw, 448px" className="object-cover" />
            <div className="absolute right-3.5 top-3.5 flex h-[92px] w-[92px] rotate-[-12deg] items-center justify-center rounded-full border-[3px] border-white/25 bg-brand-red text-center shadow-[0_6px_24px_rgba(0,0,0,.45)]">
              <span className="font-heading text-[17px] leading-tight">
                ЗА
                <br />
                ТЕБЕ
              </span>
            </div>
          </div>

          <div className="flex flex-col gap-1.5">
            <h2 className="font-heading text-[30px] leading-[1.05]">
              {PREORDER.name}
              <br />
              <span className="text-[#ff4d4d]">HOODIE</span>
            </h2>
            <p className="text-[13px] text-[#a8a8a8]">Црвен Борец дуксер · Borec Ball Club, Since 2009</p>
          </div>

          <label className="flex flex-col gap-2 text-[11px] uppercase tracking-[1.5px] text-[#9a9a9a]">
            Нарачката е за
            <input
              value={recipient}
              readOnly
              className="rounded-lg border border-[#2c2c2c] bg-[#141414] px-3.5 py-3 text-[15px] font-medium normal-case tracking-normal text-white outline-none"
            />
          </label>

          <fieldset className="flex flex-col gap-2.5">
            <legend className="mb-2.5 text-[11px] uppercase tracking-[1.5px] text-[#9a9a9a]">Одбери големина</legend>
            <div className="grid grid-cols-5 gap-2">
              {PREORDER.sizes.map((s) => (
                <button
                  key={s}
                  type="button"
                  aria-pressed={size === s}
                  onClick={() => setSize(s)}
                  className={`min-h-12 rounded-lg border text-[15px] font-bold transition-colors ${
                    size === s ? "border-brand-red bg-brand-red text-white" : "border-[#333] bg-[#141414] text-[#cfcfcf] hover:border-[#555]"
                  }`}
                >
                  {s}
                </button>
              ))}
            </div>
          </fieldset>

          <label className="flex flex-col gap-2 text-[11px] uppercase tracking-[1.5px] text-[#9a9a9a]">
            Твојот е-маил
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="ime@primer.com"
              className="rounded-lg border border-[#444] bg-[#141414] px-3.5 py-3.5 text-[15px] font-medium normal-case tracking-normal text-white outline-none placeholder:text-white/30 focus:border-brand-red"
            />
          </label>

          <button
            type="submit"
            disabled={status === "sending" || !size || !email}
            className="h-14 rounded-[10px] bg-brand-red font-heading text-lg tracking-wide text-white transition-opacity disabled:opacity-50"
          >
            {status === "sending" ? "Се нарачува…" : !size ? "Одбери големина" : "НАРАЧАЈ"}
          </button>
          {status === "error" && (
            <p className="-mt-2 text-center text-sm text-[#ff6b6b]">Нешто не успеа. Обиди се повторно.</p>
          )}
        </form>
      )}

      {phase === "done" && (
        <div
          className="g-anim mx-auto flex max-w-md flex-col items-center gap-5 px-5 pb-12 pt-12 text-center"
          style={{ animation: "g-rise .6s ease-out both" }}
        >
          <div className="flex h-[84px] w-[84px] items-center justify-center rounded-full bg-brand-red">
            <svg width="42" height="42" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M20 6 9 17l-5-5" />
            </svg>
          </div>
          <h1 className="font-heading text-[38px] leading-[1.05]">Нарачано!</h1>
          <p className="text-[15px] leading-relaxed text-[#d6d6d6]">
            Твојот <strong className="text-white">{PREORDER.name} дуксер</strong> во големина{" "}
            <strong className="text-[#ff4d4d]">{size}</strong> е резервиран. Ќе ти го донесам наскоро.
          </p>
          <div className="relative aspect-[4/5] w-full overflow-hidden rounded-xl bg-[#1a1a1a]">
            <Image src={PREORDER.wearImage} alt="Момче облечено во HANG TIME дуксерот" fill sizes="(max-width: 448px) 100vw, 448px" className="object-cover" />
          </div>
          <p className="font-heading text-lg">Среќни празници</p>
          <button
            type="button"
            onClick={() => setPhase("gift")}
            className="min-h-11 rounded-lg border border-[#333] px-[18px] text-[13px] font-medium text-[#bdbdbd] hover:text-white"
          >
            Назад
          </button>
        </div>
      )}
    </div>
  );
}
