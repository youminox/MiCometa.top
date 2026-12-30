"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";

const WORLD_IMG =
  "https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20261219_064058_ca23f418-4a3a-4240-9dec-aa42c3b03f8e.png";
const COBALT_IMG =
  "https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20261219_064057_afe92c50-a1db-4478-8a75-fb5ac826c368.png";

export default function RavelKiteShowcaseSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const pathRef = useRef<SVGPathElement>(null);
  const svgRef = useRef<SVGSVGElement>(null);
  const img1Ref = useRef<HTMLImageElement>(null);
  const img2Ref = useRef<HTMLImageElement>(null);

  useEffect(() => {
    const section = sectionRef.current;
    const svg = svgRef.current;
    const pathEl = pathRef.current;
    const im1 = img1Ref.current;
    const im2 = img2Ref.current;
    if (!section || !svg || !pathEl || !im1 || !im2) return;

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let totalLength = 0;

    const rebuild = () => {
      const sRect = section.getBoundingClientRect();
      const W = Math.max(section.clientWidth, 1);
      const H = Math.max(section.scrollHeight, 1);
      svg.setAttribute("viewBox", `0 0 ${W} ${H}`);

      const isMobile = W <= 760 || window.innerHeight > window.innerWidth;
      const startX = isMobile ? W - 9 : W - 26;
      const sw = Math.max(5, W * 0.0065);
      pathEl.setAttribute("stroke-width", sw.toFixed(2));

      const r1 = im1.getBoundingClientRect();
      const r2 = im2.getBoundingClientRect();

      const p1x = r1.left - sRect.left + r1.width / 2;
      const p1y = r1.top - sRect.top + r1.height / 2;
      const p2x = r2.left - sRect.left + r2.width / 2;
      const p2y = r2.top - sRect.top + r2.height / 2;

      const leg = (x0: number, y0: number, x: number, y: number) => {
        const m = (y - y0) * 0.55;
        return `C ${x0.toFixed(1)} ${(y0 + m).toFixed(1)}, ${x.toFixed(1)} ${(y - m).toFixed(1)}, ${x.toFixed(1)} ${y.toFixed(1)}`;
      };

      let d = "";
      if (isMobile) {
        const edgeX = W - 9;
        d = `M ${startX.toFixed(1)} 0 ${leg(startX, 0, p1x, p1y)} ${leg(p1x, p1y, edgeX, p1y + 180)} ${leg(edgeX, p1y + 180, p2x, p2y)} ${leg(p2x, p2y, edgeX, H)}`;
      } else {
        d = `M ${startX.toFixed(1)} 0 ${leg(startX, 0, p1x, p1y)} ${leg(p1x, p1y, p2x, p2y)} ${leg(p2x, p2y, startX, H)}`;
      }

      pathEl.setAttribute("d", d);
      totalLength = pathEl.getTotalLength();
      pathEl.style.strokeDasharray = `${totalLength}`;
      updateOffset();
    };

    const updateOffset = () => {
      if (reduced || totalLength <= 0) {
        pathEl.style.strokeDashoffset = "0";
        return;
      }
      const rect = section.getBoundingClientRect();
      const sTop = window.scrollY + rect.top;
      const progress = (window.scrollY + window.innerHeight * 0.72 - sTop) / Math.max(rect.height, 1);
      const clamped = Math.max(0, Math.min(1, progress));
      pathEl.style.strokeDashoffset = `${(totalLength * (1 - clamped)).toFixed(1)}`;
    };

    let raf = 0;
    const onScroll = () => {
      if (raf) return;
      raf = window.requestAnimationFrame(() => {
        raf = 0;
        updateOffset();
      });
    };

    rebuild();
    window.addEventListener("resize", rebuild);
    window.addEventListener("load", rebuild);
    window.addEventListener("scroll", onScroll, { passive: true });
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(rebuild).catch(() => {});
    }

    return () => {
      if (raf) window.cancelAnimationFrame(raf);
      window.removeEventListener("resize", rebuild);
      window.removeEventListener("load", rebuild);
      window.removeEventListener("scroll", onScroll);
    };
  }, []);

  return (
    <section id="knits" ref={sectionRef} className="ravel-knits">
      <svg id="yarn" ref={svgRef} aria-hidden="true">
        <path
          ref={pathRef}
          fill="none"
          stroke="#c8101a"
          strokeLinecap="round"
          strokeWidth="8"
        />
      </svg>

      <div className="wrap">
        <h2 className="ravel-knits-heading">
          Dos mundos.
          <br />
          Una misma línea.
        </h2>

        <article id="world" className="ravel-row">
          <img
            ref={img1Ref}
            src={WORLD_IMG}
            alt="Universo recreativo de colinas, mar cobalto y dunas doradas unido por una línea roja de vuelo"
            width={1000}
            height={1000}
            loading="lazy"
          />
          <div>
            <h3>Vuelo Libre.</h3>
            <p>
              Deltas estables, diamantes Eddy y gigantes sin varillas para parques y playas con
              brisa suave. Comparativas reales de Mint&apos;s Colorful Life, HONBO, Hengda y Prism.
            </p>
            <div className="mt-6 flex flex-wrap gap-5 items-center">
              <a href="#recomendador" className="btn">
                Elegir mi cometa
              </a>
              <Link href="/categoria/cometas-infantiles-recreativas/" className="more">
                Infantiles y familia
              </Link>
            </div>
          </div>
        </article>

        <article id="cobalt" className="ravel-row">
          <div className="md:pl-[clamp(0px,5vw,90px)]">
            <h3 style={{ color: "var(--cobalt)" }}>Acrobática.</h3>
            <p>
              Precisión de carbono, dos y cuatro hilos Dyneema y tracción controlada para rachas
              costeras. Modelos probados de Prism, Invento HQ, HQ4, Peter Lynn y Revolution.
            </p>
            <div className="mt-6 flex flex-wrap gap-5 items-center">
              <Link href="/categoria/cometas-acrobaticas-deportivas/" className="more">
                Acrobáticas 2 y 4 líneas
              </Link>
              <Link href="/categoria/cometas-traccion-power-kites/" className="more">
                Tracción y trainer
              </Link>
            </div>
          </div>
          <img
            ref={img2Ref}
            className="ravel-cobalt-img"
            src={COBALT_IMG}
            alt="Indumentaria cobalto de viento costero para sesiones de vuelo acrobático y tracción"
            width={1000}
            height={1000}
            loading="lazy"
          />
        </article>
      </div>
    </section>
  );
}
