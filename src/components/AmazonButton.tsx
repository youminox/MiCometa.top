"use client";

import { useEffect, useState } from "react";
import {
  buildAmazonAffiliateUrl,
  detectUserAmazonRegion,
  REGION_EVENT,
  type AmazonRegion,
} from "@/lib/amazon";

interface AmazonButtonProps {
  queryES: string;
  queryUS?: string;
  asinES?: string;
  asinUS?: string;
  directUrl?: string | null;
  label?: string;
  className?: string;
  showSecondary?: boolean;
}

export default function AmazonButton({
  queryES,
  queryUS,
  asinES,
  asinUS,
  directUrl,
  label = "Ver en Amazon",
  className,
  showSecondary = false,
}: AmazonButtonProps) {
  const [region, setRegion] = useState<AmazonRegion>("ES");

  useEffect(() => {
    setRegion(detectUserAmazonRegion());
    const onReg = (e: Event) => {
      const custom = e as CustomEvent<AmazonRegion>;
      if (custom.detail === "ES" || custom.detail === "US") {
        setRegion(custom.detail);
      }
    };
    window.addEventListener(REGION_EVENT, onReg);
    return () => window.removeEventListener(REGION_EVENT, onReg);
  }, []);

  const href =
    region === "ES" && directUrl
      ? directUrl
      : buildAmazonAffiliateUrl({ queryES, queryUS, asinES, asinUS }, region);
  const altRegion: AmazonRegion = region === "ES" ? "US" : "ES";
  const altHref = buildAmazonAffiliateUrl({ queryES, queryUS, asinES, asinUS }, altRegion);
  const storeTag = region === "ES" ? "Amazon.es" : "Amazon.com";

  return (
    <div className="inline-flex flex-wrap items-center gap-2">
      <a
        href={href}
        target="_blank"
        rel="nofollow sponsored noopener noreferrer"
        className={
          className ||
          "inline-flex min-h-[48px] items-center justify-center gap-2 rounded-full bg-[#c8101a] px-6 py-2.5 text-sm font-black tracking-tight text-white transition-all duration-300 hover:scale-[1.03] hover:bg-[#a90c15] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#c8101a] focus-visible:ring-offset-2"
        }
      >
        <span>{label}</span>
        <span className="rounded-full bg-black/20 px-2 py-0.5 text-[11px] font-semibold">
          {storeTag}
        </span>
      </a>
      {showSecondary && (
        <a
          href={altHref}
          target="_blank"
          rel="nofollow sponsored noopener noreferrer"
          className="text-xs font-semibold text-[#100d0c]/65 underline decoration-[#100d0c]/30 underline-offset-4 transition-colors hover:text-[#c8101a] hover:decoration-[#c8101a]"
        >
          {altRegion === "ES" ? "España (EUR)" : "USA / Latam (USD)"}
        </a>
      )}
    </div>
  );
}
