"use client";

import { useEffect, useState } from "react";
import { ORDERABLE_PRODUCTS as SHOP_PRODUCTS, MAX_QTY, MAX_LINES, formatPrice } from "@/data/shop";

interface Line {
  key: number;
  productId: string;
  size: string;
  qty: number;
}

let nextKey = 1;
const newLine = (productId = ""): Line => ({ key: nextKey++, productId, size: "", qty: 1 });

const inputClass =
  "w-full rounded-md border border-white/20 bg-white/5 px-4 py-3 text-sm text-white placeholder:text-white/30 outline-none focus:border-brand-red transition-colors";
const selectClass = `${inputClass} appearance-none bg-[#151515] pr-9`;

function Chevron() {
  return (
    <svg className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-white/40" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
      <path fillRule="evenodd" d="M5.23 7.21a.75.75 0 011.06.02L10 11.17l3.71-3.94a.75.75 0 111.08 1.04l-4.25 4.5a.75.75 0 01-1.08 0l-4.25-4.5a.75.75 0 01.02-1.06z" clipRule="evenodd" />
    </svg>
  );
}

export function ShopOrderForm() {
  const [lines, setLines] = useState<Line[]>([newLine()]);
  const [status, setStatus] = useState<"idle" | "sending" | "sent" | "error">("idle");
  const [orderNo, setOrderNo] = useState<string | null>(null);

  // "Нарачај" on a product card links to /shop?p=<id>#order
  useEffect(() => {
    const p = new URLSearchParams(window.location.search).get("p");
    if (p && SHOP_PRODUCTS.some((x) => x.id === p)) setLines([newLine(p)]);

    const onPick = (e: Event) => {
      const id = (e as CustomEvent<string>).detail;
      setLines((prev) =>
        prev.length === 1 && !prev[0].productId
          ? [newLine(id)]
          : prev.length < MAX_LINES
            ? [...prev, newLine(id)]
            : prev,
      );
    };
    window.addEventListener("shop:pick", onPick);
    return () => window.removeEventListener("shop:pick", onPick);
  }, []);

  const update = (key: number, patch: Partial<Line>) =>
    setLines((prev) => prev.map((l) => (l.key === key ? { ...l, ...patch } : l)));

  const productOf = (id: string) => SHOP_PRODUCTS.find((p) => p.id === id);

  const total = lines.reduce((s, l) => s + (productOf(l.productId)?.price ?? 0) * l.qty, 0);
  const hasPriceOnRequest = lines.some((l) => productOf(l.productId)?.price === null);
  const complete =
    lines.length > 0 &&
    lines.every((l) => {
      const p = productOf(l.productId);
      return p && (!p.sizes || l.size);
    });

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!complete) return;
    const fd = new FormData(e.currentTarget);
    setStatus("sending");
    try {
      const res = await fetch("/api/order", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: fd.get("name"),
          email: fd.get("email"),
          phone: fd.get("phone"),
          note: fd.get("note"),
          website: fd.get("website"),
          items: lines.map(({ productId, size, qty }) => ({ productId, size, qty })),
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error();
      setOrderNo(data.orderNo ?? null);
      setStatus("sent");
    } catch {
      setStatus("error");
    }
  }

  if (status === "sent") {
    return (
      <div className="rounded-lg border border-green-500/30 bg-green-500/10 p-8 text-center">
        <h3 className="font-heading text-2xl uppercase text-white">Нарачката е примена! ❤️🤍</h3>
        <p className="mt-2 text-sm text-white/60">
          {orderNo ? `Број на нарачка: #${orderNo}. ` : ""}Ќе ве контактираме наскоро за
          потврда и подигнување во Велес.
        </p>
        <button
          type="button"
          onClick={() => {
            setLines([newLine()]);
            setStatus("idle");
          }}
          className="mt-4 text-xs uppercase tracking-widest text-white/40 underline hover:text-white"
        >
          Нова нарачка
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {/* ─── Items ─── */}
      <div className="space-y-3">
        {lines.map((line, i) => {
          const product = productOf(line.productId);
          return (
            <div key={line.key} className="rounded-md border border-white/10 bg-black/20 p-3">
              <div className="mb-2 flex items-center justify-between">
                <span className="text-[11px] uppercase tracking-widest text-white/40">
                  Производ {i + 1}
                </span>
                {lines.length > 1 && (
                  <button
                    type="button"
                    onClick={() => setLines((prev) => prev.filter((l) => l.key !== line.key))}
                    className="text-xs text-white/40 hover:text-brand-red"
                    aria-label="Отстрани производ"
                  >
                    ✕ Отстрани
                  </button>
                )}
              </div>

              <div className="relative">
                <select
                  value={line.productId}
                  required
                  onChange={(e) => update(line.key, { productId: e.target.value, size: "" })}
                  className={selectClass}
                >
                  <option value="" disabled>
                    Избери производ…
                  </option>
                  {SHOP_PRODUCTS.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name} — {formatPrice(p)}
                    </option>
                  ))}
                </select>
                <Chevron />
              </div>

              {product && (
                <div className="mt-2 flex gap-2">
                  {product.sizes && (
                    <div className="relative flex-1">
                      <select
                        value={line.size}
                        required
                        onChange={(e) => update(line.key, { size: e.target.value })}
                        className={selectClass}
                      >
                        <option value="" disabled>
                          Големина…
                        </option>
                        {product.sizes.map((s) => (
                          <option key={s} value={s}>
                            {s}
                          </option>
                        ))}
                      </select>
                      <Chevron />
                    </div>
                  )}
                  <div className={`flex items-center rounded-md border border-white/20 ${product.sizes ? "" : "flex-1 justify-between"}`}>
                    <button
                      type="button"
                      onClick={() => update(line.key, { qty: Math.max(1, line.qty - 1) })}
                      className="px-4 py-3 text-white/60 hover:text-white"
                      aria-label="Помалку"
                    >
                      −
                    </button>
                    <span className="w-6 text-center text-sm font-bold text-white">{line.qty}</span>
                    <button
                      type="button"
                      onClick={() => update(line.key, { qty: Math.min(MAX_QTY, line.qty + 1) })}
                      className="px-4 py-3 text-white/60 hover:text-white"
                      aria-label="Повеќе"
                    >
                      +
                    </button>
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {lines.length < MAX_LINES && (
        <button
          type="button"
          onClick={() => setLines((prev) => [...prev, newLine()])}
          className="w-full rounded-md border border-dashed border-white/20 py-3 text-sm font-semibold text-white/60 transition-colors hover:border-brand-red hover:text-white"
        >
          + Додај производ
        </button>
      )}

      {/* ─── Total ─── */}
      <div className="flex items-baseline justify-between border-t border-white/10 pt-4">
        <span className="text-sm uppercase tracking-widest text-white/40">Вкупно</span>
        <span className="font-heading text-2xl text-white">
          {total.toLocaleString("de-DE")} ден.
          {hasPriceOnRequest && <span className="ml-1 text-xs text-white/40">+ дрес по договор</span>}
        </span>
      </div>

      {/* ─── Contact ─── */}
      <input name="name" required className={inputClass} placeholder="Име и презиме" />
      <div className="grid gap-4 sm:grid-cols-2">
        <input name="email" type="email" required className={inputClass} placeholder="Е-маил адреса" />
        <input name="phone" type="tel" className={inputClass} placeholder="Телефон (опционално)" />
      </div>
      <textarea
        name="note"
        rows={2}
        className={inputClass}
        placeholder="Белешка (опционално)"
      />
      <input
        name="website"
        tabIndex={-1}
        autoComplete="off"
        aria-hidden="true"
        className="absolute -left-[9999px] h-0 w-0 opacity-0"
      />

      <button
        type="submit"
        disabled={status === "sending" || !complete}
        className="w-full rounded-md bg-brand-red py-3.5 text-sm font-bold uppercase tracking-wide text-white transition-colors hover:bg-brand-red/80 disabled:opacity-50"
      >
        {status === "sending" ? "Се испраќа..." : "Испрати нарачка"}
      </button>
      <p className="text-center text-[11px] text-white/30">
        Плаќање при подигнување во Велес. Ќе ве контактираме за потврда.
      </p>

      {status === "error" && (
        <p className="text-center text-sm text-brand-red">
          Грешка при испраќање. Обидете се повторно или јавете ни се.
        </p>
      )}
    </form>
  );
}
