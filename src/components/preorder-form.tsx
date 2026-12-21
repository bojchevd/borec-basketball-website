"use client";

import { useEffect, useState } from "react";
import { PREORDER } from "@/data/preorder";

const OTHER = "other";

export function PreorderForm({ initialSpotsLeft }: { initialSpotsLeft: number }) {
  const [spotsLeft, setSpotsLeft] = useState(initialSpotsLeft);
  const [size, setSize] = useState<string>("");
  const [status, setStatus] = useState<"idle" | "sending" | "sent" | "error">("idle");
  const [slot, setSlot] = useState<number | null>(null);

  // Keep the spots counter live while the page is open.
  useEffect(() => {
    if (status === "sent") return;
    const id = setInterval(async () => {
      try {
        const res = await fetch("/api/preorder", { cache: "no-store" });
        const data = await res.json();
        if (typeof data.spotsLeft === "number") setSpotsLeft(data.spotsLeft);
      } catch {}
    }, 15000);
    return () => clearInterval(id);
  }, [status]);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const chosen = size === OTHER ? String(fd.get("sizeOther") ?? "").trim() : size;
    if (!chosen) return;

    setStatus("sending");
    try {
      const res = await fetch("/api/preorder", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: fd.get("name"),
          email: fd.get("email"),
          phone: fd.get("phone"),
          size: size === OTHER ? `Друго: ${chosen}` : chosen,
          website: fd.get("website"),
          ref: new URLSearchParams(window.location.search).get("ref") ?? "",
        }),
      });
      const data = await res.json();
      if (res.status === 409) {
        setSpotsLeft(0);
        setStatus("idle");
        return;
      }
      if (!res.ok) throw new Error();
      setSlot(data.slot ?? null);
      if (typeof data.spotsLeft === "number") setSpotsLeft(data.spotsLeft);
      setStatus("sent");
    } catch {
      setStatus("error");
    }
  }

  const taken = PREORDER.limit - spotsLeft;

  const counter = (
    <div className="mb-6">
      <div className="mb-2 flex items-center justify-between text-sm">
        <span className="font-semibold text-white">
          {spotsLeft > 0 ? (
            <>🔥 Уште <span className="text-brand-red">{spotsLeft}</span> од {PREORDER.limit} места</>
          ) : (
            <>Сите {PREORDER.limit} места се зафатени</>
          )}
        </span>
        <span className="text-xs text-white/40">{taken}/{PREORDER.limit}</span>
      </div>
      <div className="h-2 overflow-hidden rounded-full bg-white/10">
        <div
          className="h-full rounded-full bg-brand-red transition-all duration-700"
          style={{ width: `${(taken / PREORDER.limit) * 100}%` }}
        />
      </div>
    </div>
  );

  if (status === "sent") {
    return (
      <div className="text-center">
        {counter}
        <div className="rounded-lg border border-green-500/30 bg-green-500/10 p-6">
          <h3 className="font-heading text-2xl uppercase text-white">Резервирано! 🪽</h3>
          <p className="mt-2 text-sm text-white/60">
            {slot ? `Ти си број ${slot} од ${PREORDER.limit}. ` : ""}
            Твојот «{PREORDER.name}» е твој по цена од {PREORDER.salePrice} ден.
            Ќе те контактираме за подигнување.
          </p>
        </div>
      </div>
    );
  }

  if (spotsLeft <= 0) {
    return (
      <div className="text-center">
        {counter}
        <h3 className="font-heading text-2xl uppercase text-white">Распродадено 🔒</h3>
        <p className="mt-2 text-sm text-white/50">
          Сите места со специјална цена се зафатени. Следете го Borec Courtside — наскоро
          објавуваме кога {PREORDER.name} стигнува во шопот.
        </p>
      </div>
    );
  }

  const inputClass =
    "w-full rounded-md border border-white/20 bg-white/5 px-4 py-3 text-sm text-white placeholder:text-white/30 outline-none focus:border-brand-red transition-colors";

  const sizeBtn = (value: string, label: string) => (
    <button
      key={value}
      type="button"
      onClick={() => setSize(value)}
      aria-pressed={size === value}
      className={`rounded-md border py-2.5 text-sm font-bold transition-colors ${
        size === value
          ? "border-brand-red bg-brand-red text-white"
          : "border-white/20 bg-white/5 text-white/70 hover:border-white/40"
      }`}
    >
      {label}
    </button>
  );

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {counter}

      <input name="name" required className={inputClass} placeholder="Име и презиме" />
      <input
        name="email"
        type="email"
        required
        className={inputClass}
        placeholder="Е-маил адреса"
      />
      <input
        name="phone"
        type="tel"
        className={inputClass}
        placeholder="Телефон (опционално) — 07X/XXX-XXX"
      />

      {/* Honeypot for bots, hidden from people */}
      <input
        name="website"
        tabIndex={-1}
        autoComplete="off"
        className="absolute -left-[9999px] h-0 w-0 opacity-0"
        aria-hidden="true"
      />

      <div>
        <p className="mb-2 text-xs uppercase tracking-widest text-white/40">Големина</p>
        <div className="grid grid-cols-3 gap-2 sm:grid-cols-6">
          {PREORDER.sizes.map((s) => sizeBtn(s, s))}
          {sizeBtn(OTHER, "Друго")}
        </div>
        {size === OTHER && (
          <input
            name="sizeOther"
            required
            autoFocus
            className={`${inputClass} mt-2`}
            placeholder="Која големина? (на пр. XS, 3XL, детска 12 год.)"
          />
        )}
      </div>

      <button
        type="submit"
        disabled={status === "sending" || !size}
        className="w-full rounded-md bg-brand-red py-3.5 text-sm font-bold uppercase tracking-wide text-white transition-colors hover:bg-brand-red/80 disabled:opacity-50"
      >
        {status === "sending"
          ? "Се резервира..."
          : !size
            ? "Избери големина"
            : `Резервирај за ${PREORDER.salePrice} ден.`}
      </button>

      {status === "error" && (
        <p className="text-center text-sm text-brand-red">
          Грешка при испраќање. Обидете се повторно или пишете ни во DM.
        </p>
      )}
    </form>
  );
}
