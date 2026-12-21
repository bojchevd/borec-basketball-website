"use client";

export function OrderPickButton({ productId }: { productId: string }) {
  return (
    <button
      type="button"
      onClick={() => {
        window.dispatchEvent(new CustomEvent("shop:pick", { detail: productId }));
        document.getElementById("order-form")?.scrollIntoView({ behavior: "smooth" });
      }}
      className="rounded-md bg-brand-red px-4 py-2 text-xs font-bold uppercase tracking-wide text-white transition-colors hover:bg-brand-red/80"
    >
      Нарачај
    </button>
  );
}
