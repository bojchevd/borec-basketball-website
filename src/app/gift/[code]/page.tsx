import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { findGift, readPrefill } from "@/data/gifts";
import { GiftExperience } from "@/components/gift-experience";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Подарок за тебе",
  robots: { index: false, follow: false },
};

export default async function GiftPage({ params }: { params: Promise<{ code: string }> }) {
  const { code } = await params;
  const gift = findGift(code);
  if (!gift) notFound();

  const prefill = readPrefill(gift, code);

  return (
    <GiftExperience
      code={code}
      recipient={gift.recipient}
      note={gift.note}
      defaultEmail={prefill.email ?? ""}
      defaultSize={prefill.size ?? ""}
    />
  );
}
