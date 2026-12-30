"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import {
  detectUserAmazonRegion,
  REGION_EVENT,
  setUserAmazonRegion,
  type AmazonRegion,
} from "@/lib/amazon";
import { openChatWithPrompt } from "@/lib/chat-constants";

export default function Header() {
  const pathname = usePathname();
  const isHome = pathname === "/";
  const [solid, setSolid] = useState(!isHome);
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

  useEffect(() => {
    if (!isHome) {
      setSolid(true);
      return;
    }
    const update = () => {
      const threshold = window.innerHeight * 6.5;
      setSolid(window.scrollY >= threshold);
    };
    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, [isHome]);

  const toggleRegion = () => {
    const next: AmazonRegion = region === "ES" ? "US" : "ES";
    setRegion(next);
    setUserAmazonRegion(next);
  };

  return (
    <header className={`ravel-nav ${solid ? "is-solid" : ""}`}>
      <Link href="/" className="ravel-logo">
        MiCometa<span className="text-[#c8101a]">.</span>
      </Link>

      <nav aria-label="Navegación principal" className="ravel-nav-links">
        <Link href="/recomendador/" className="transition-colors">
          Recomendador
        </Link>
        <Link href="/guias/" className="transition-colors">
          Guías
        </Link>
        <Link
          href={isHome ? "#categorias" : "/mapa-del-sitio/"}
          className="hidden sm:inline transition-colors"
        >
          Categorías
        </Link>
        <button
          type="button"
          onClick={toggleRegion}
          aria-label="Cambiar tienda de Amazon entre España y USA/Latinoamérica"
          className="rounded-full border border-[#100d0c]/20 bg-white/75 px-3 py-1 font-mono text-xs font-bold tracking-tight text-[#100d0c] transition-colors hover:border-[#c8101a] hover:text-[#c8101a]"
        >
          {region === "ES" ? "ES €" : "US/LA $"}
        </button>
        <button
          type="button"
          onClick={() => openChatWithPrompt()}
          className="hidden md:inline-flex items-center rounded-full bg-[#100d0c] px-4 py-1.5 text-sm font-black text-[#ece0d8] transition-colors hover:bg-[#c8101a] hover:text-white"
        >
          Asesor IA
        </button>
      </nav>
    </header>
  );
}
