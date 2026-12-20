import Image from "next/image";
import { silverSponsors } from "@/data/sponsors";

export function SilverSponsors({ compact = false }: { compact?: boolean }) {
  return (
    <div className={compact ? "mx-auto grid max-w-md grid-cols-2 gap-3 md:max-w-2xl md:gap-4" : "mx-auto grid max-w-3xl gap-4 sm:grid-cols-2"}>
      {silverSponsors.map((sponsor) => (
        <div
          key={sponsor.name}
          aria-label={`${sponsor.name} — сребрен спонзор`}
          className={
            compact
              ? "flex items-center justify-center rounded-md border border-[#c9ced6]/20 bg-[#c9ced6]/[0.02] px-4 py-4 md:px-8 md:py-7"
              : "flex items-center justify-center rounded-lg border border-[#c9ced6]/30 bg-[#c9ced6]/[0.03] px-8 py-8 shadow-[0_0_40px_-12px_rgba(201,206,214,0.3)] md:py-10"
          }
        >
          <Image
            src={sponsor.logo}
            alt={sponsor.name}
            width={sponsor.width}
            height={sponsor.height}
            className={compact ? "h-auto w-full max-w-[120px] md:max-w-[190px]" : "h-auto w-full max-w-[220px]"}
          />
        </div>
      ))}
    </div>
  );
}
