"use client";

import { useEffect, useRef, useState } from "react";
import { CHAT_ENDPOINT, OPEN_CHAT_EVENT } from "@/lib/chat-constants";
import {
  detectUserAmazonRegion,
  REGION_EVENT,
  type AmazonRegion,
} from "@/lib/amazon";
import { formatAmazonFetchedAt } from "@/lib/amazon-creators-client";

export interface ChatRecommendedProduct {
  name: string;
  badge?: string | null;
  reason?: string | null;
  asin?: string | null;
  url: string;
  image_url?: string | null;
  live?: boolean;
  country?: AmazonRegion;
  price_display?: string | null;
  list_price_display?: string | null;
  savings_percentage?: number | null;
  in_stock?: boolean | null;
  is_out_of_stock?: boolean | null;
  fetched_at?: string | null;
}

interface Msg {
  id: string;
  role: "assistant" | "user";
  content: string;
  recommended_products?: ChatRecommendedProduct[];
}

const DEFAULT_WELCOME =
  "¡Hola! Soy el asesor de vuelo de MiCometa.top. Dime si buscas una cometa para niños, acrobática de 2 o 4 hilos o de tracción, el viento habitual en tu zona y tu presupuesto, y te recomiendo el modelo y la línea ideal en Amazon.";

const QUICK_PROMPTS = [
  "¿Qué cometa fácil recomiendas para un niño de 6 años?",
  "Quiero empezar con cometa acrobática de 2 hilos en playa",
  "¿Qué resistencia de línea (lb/kp) necesito para 20 km/h?",
];

function ChatProductCards({
  products,
  region,
}: {
  products: ChatRecommendedProduct[];
  region: AmazonRegion;
}) {
  const [hiddenImgs, setHiddenImgs] = useState<Record<string, boolean>>({});
  if (!products.length) return null;

  const anyLivePrice = products.some(
    (p) => (p.country || region) === "ES" && p.live === true && Boolean(p.price_display)
  );
  const fetchedAt =
    products.find(
      (p) => (p.country || region) === "ES" && p.live === true && Boolean(p.fetched_at)
    )?.fetched_at || null;

  return (
    <div className="mt-2.5 space-y-2 border-t border-[#100d0c]/10 pt-2.5">
      <p className="font-mono text-[10px] font-bold uppercase tracking-wider text-[#0a2a9c]">
        Recomendados en {region === "ES" ? "Amazon.es" : "Amazon.com"}
      </p>
      {products.map((prod, idx) => {
        const key = `${prod.asin || prod.name}-${idx}`;
        const prodCountry = prod.country || region;
        const showLivePrice =
          prodCountry === "ES" && prod.live === true && Boolean(prod.price_display);
        const showImg = Boolean(prod.image_url) && !hiddenImgs[key];
        const storeLabel = prodCountry === "ES" ? "Ver en Amazon.es" : "Ver en Amazon.com";

        return (
          <div
            key={key}
            className="flex items-start gap-2.5 rounded-xl border border-[#100d0c]/12 bg-[#faf6f3] p-2.5"
          >
            {showImg && prod.image_url && (
              <a
                href={prod.url}
                target="_blank"
                rel="nofollow sponsored noopener noreferrer"
                className="flex h-14 w-14 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-[#100d0c]/10 bg-white p-1"
              >
                <img
                  src={prod.image_url}
                  alt={prod.name}
                  loading="lazy"
                  onError={() => setHiddenImgs((prev) => ({ ...prev, [key]: true }))}
                  className="max-h-full max-w-full object-contain"
                />
              </a>
            )}
            <div className="min-w-0 flex-1 space-y-1">
              <div className="flex flex-wrap items-center gap-1">
                {prod.badge && (
                  <span className="rounded-full bg-[#c8101a]/12 px-2 py-0.5 font-mono text-[9px] font-bold uppercase text-[#c8101a]">
                    {prod.badge}
                  </span>
                )}
                {showLivePrice && prod.in_stock && !prod.is_out_of_stock && (
                  <span className="rounded-full bg-emerald-100 px-1.5 py-0.5 font-mono text-[9px] font-bold text-emerald-800">
                    ✓ En stock
                  </span>
                )}
                {prodCountry === "ES" && prod.live === true && prod.is_out_of_stock && (
                  <span className="rounded-full bg-amber-100 px-1.5 py-0.5 font-mono text-[9px] font-bold text-amber-900">
                    Sin stock
                  </span>
                )}
              </div>

              <p className="text-xs font-black leading-snug text-[#100d0c]">{prod.name}</p>

              {prod.reason && (
                <p className="line-clamp-2 text-[11px] leading-snug text-[#100d0c]/70">
                  {prod.reason}
                </p>
              )}

              {/* Strict Hybrid Mode: EUR price ONLY when ES & live === true & price_display */}
              {showLivePrice && !prod.is_out_of_stock && (
                <div className="flex flex-wrap items-baseline gap-1.5">
                  <span className="font-mono text-xs font-black text-[#100d0c]">
                    {prod.price_display}
                  </span>
                  {prod.list_price_display && prod.list_price_display !== prod.price_display && (
                    <span className="font-mono text-[10px] text-[#100d0c]/45 line-through">
                      {prod.list_price_display}
                    </span>
                  )}
                  {prod.savings_percentage && prod.savings_percentage > 0 && (
                    <span className="rounded-full bg-emerald-600 px-1.5 py-0.5 font-mono text-[9px] font-bold text-white">
                      -{prod.savings_percentage}%
                    </span>
                  )}
                </div>
              )}

              <div className="pt-0.5">
                <a
                  href={prod.url}
                  target="_blank"
                  rel="nofollow sponsored noopener noreferrer"
                  className="inline-flex items-center gap-1 rounded-full bg-[#c8101a] px-3 py-1 text-[11px] font-black text-white transition-colors hover:bg-[#a90c15]"
                >
                  {storeLabel} →
                </a>
              </div>
            </div>
          </div>
        );
      })}
      {anyLivePrice && fetchedAt && (
        <p className="text-[10px] text-[#100d0c]/55">
          Precios Amazon.es consultados el {formatAmazonFetchedAt(fetchedAt)}. Sujetos a cambios.
        </p>
      )}
    </div>
  );
}

export default function ChatWidget() {
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [region, setRegion] = useState<AmazonRegion>("ES");
  const [messages, setMessages] = useState<Msg[]>([
    { id: "welcome", role: "assistant", content: DEFAULT_WELCOME },
  ]);
  const listRef = useRef<HTMLDivElement>(null);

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
    const onOpen = (e: Event) => {
      setOpen(true);
      const custom = e as CustomEvent<{ prompt?: string }>;
      if (custom.detail?.prompt) {
        setInput(custom.detail.prompt);
      }
    };
    window.addEventListener(OPEN_CHAT_EVENT, onOpen);
    return () => window.removeEventListener(OPEN_CHAT_EVENT, onOpen);
  }, []);

  useEffect(() => {
    if (open && listRef.current) {
      listRef.current.scrollTop = listRef.current.scrollHeight;
    }
  }, [open, messages]);

  const sendMessage = async (textOverride?: string) => {
    const text = (textOverride ?? input).trim();
    if (!text || loading) return;

    const activeRegion = detectUserAmazonRegion();
    setRegion(activeRegion);

    const userMsg: Msg = { id: `u-${Date.now()}`, role: "user", content: text };
    setMessages((prev) => [...prev, userMsg]);
    setInput("");
    setLoading(true);

    let visitorId = "mk-anon";
    let sessionId: string | null = null;
    try {
      visitorId = window.localStorage.getItem("micometa_visitor_id") || `mk-${Date.now()}`;
      window.localStorage.setItem("micometa_visitor_id", visitorId);
      sessionId = window.localStorage.getItem("micometa_chat_session_id");
    } catch {
      // ignore storage errors
    }

    try {
      const res = await fetch(CHAT_ENDPOINT, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "chat",
          model: "gpt-4o-mini",
          region: activeRegion,
          visitor_id: visitorId,
          session_id: sessionId,
          page_url: window.location.href,
          message: text,
        }),
      });
      const data = await res.json().catch(() => null);
      if (res.ok && data?.reply) {
        if (data.session_id) {
          try {
            window.localStorage.setItem("micometa_chat_session_id", String(data.session_id));
          } catch {
            // ignore
          }
        }
        const recProducts = Array.isArray(data.recommended_products)
          ? (data.recommended_products as ChatRecommendedProduct[])
          : [];
        setMessages((prev) => [
          ...prev,
          {
            id: `a-${Date.now()}`,
            role: "assistant",
            content: String(data.reply),
            recommended_products: recProducts,
          },
        ]);
      } else {
        throw new Error("offline");
      }
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          id: `a-${Date.now()}`,
          role: "assistant",
          content:
            "El asesor en vivo se está sincronizando ahora mismo. Mientras tanto, usa nuestro Recomendador Interactivo (/recomendador/) para filtrar por edad, viento en km/h, ubicación y presupuesto y encontrar el modelo exacto en Amazon.",
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed bottom-5 right-5 z-50 flex flex-col items-end gap-3">
      {open && (
        <section
          aria-label="Asesor de cometas MiCometa.top"
          className="flex h-[520px] w-[min(385px,calc(100vw-2rem))] flex-col overflow-hidden rounded-[1.5rem] border border-[#100d0c]/20 bg-[#ece0d8] shadow-2xl"
        >
          <div className="flex items-center justify-between bg-[#100d0c] px-4 py-3 text-white">
            <div>
              <p className="text-sm font-black tracking-tight">Asesor MiCometa.top</p>
              <p className="font-mono text-[10px] text-[#ece0d8]/70">
                Amazon {region === "ES" ? "España (EUR)" : "USA / Latam"} · 100% Español
              </p>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Cerrar chat"
              className="rounded-full px-2 py-1 text-xs font-bold text-[#ece0d8] hover:bg-white/15"
            >
              Cerrar
            </button>
          </div>

          <div ref={listRef} className="flex-1 space-y-3 overflow-y-auto p-4 text-sm">
            {messages.map((m) => (
              <div
                key={m.id}
                className={
                  m.role === "user"
                    ? "ml-8 rounded-2xl rounded-br-sm bg-[#c8101a] px-3.5 py-2.5 text-white"
                    : "mr-4 rounded-2xl rounded-bl-sm border border-[#100d0c]/10 bg-white px-3.5 py-2.5 text-[#100d0c]"
                }
              >
                <div className="whitespace-pre-line">{m.content}</div>
                {m.role === "assistant" &&
                  m.recommended_products &&
                  m.recommended_products.length > 0 && (
                    <ChatProductCards products={m.recommended_products} region={region} />
                  )}
              </div>
            ))}
            {messages.length === 1 && (
              <div className="flex flex-col gap-1.5 pt-1">
                {QUICK_PROMPTS.map((q) => (
                  <button
                    key={q}
                    type="button"
                    onClick={() => sendMessage(q)}
                    className="rounded-xl border border-[#100d0c]/15 bg-white/80 px-3 py-2 text-left text-xs font-semibold text-[#100d0c] transition-colors hover:border-[#c8101a] hover:text-[#c8101a]"
                  >
                    {q}
                  </button>
                ))}
              </div>
            )}
            {loading && (
              <p className="font-mono text-xs text-[#100d0c]/60">
                Consultando datos de viento y modelos en Amazon…
              </p>
            )}
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              sendMessage();
            }}
            className="flex gap-2 border-t border-[#100d0c]/15 bg-white p-3"
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Pregunta sobre cometas, viento o líneas…"
              className="flex-1 rounded-full border border-[#100d0c]/20 px-4 py-2 text-sm text-[#100d0c] outline-none focus:border-[#c8101a]"
            />
            <button
              type="submit"
              disabled={loading || !input.trim()}
              className="rounded-full bg-[#c8101a] px-4 py-2 text-xs font-black text-white transition-colors hover:bg-[#a90c15] disabled:opacity-45"
            >
              Enviar
            </button>
          </form>
        </section>
      )}

      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-label={open ? "Minimizar asesor IA" : "Abrir asesor IA de cometas"}
        className="inline-flex h-14 items-center gap-2 rounded-full bg-[#c8101a] px-5 text-sm font-black text-white shadow-xl transition-transform duration-300 hover:scale-105 hover:bg-[#a90c15]"
      >
        <span aria-hidden="true">✦</span>
        <span>{open ? "Cerrar" : "Asesor de Cometas"}</span>
      </button>
    </div>
  );
}
