import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "jsr:@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type, x-sync-key",
  "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
};

const OPENAI_API_KEY = Deno.env.get("OPENAI_API_KEY") || "";
const SUPABASE_URL = Deno.env.get("SUPABASE_URL") || "";
const SUPABASE_SERVICE_ROLE_KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") || "";
const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY);

const SITE = "https://micometa.top";
const ALLOWED_MODELS = ["gpt-4o-mini", "gpt-4o"];
const AMAZON_TAG_ES = "charlielingan-21";
const AMAZON_TAG_US = "charlielingan-20";
const AMAZON_SEARCH_TIMEOUT_MS = 2200;

interface CuratedKiteProduct {
  id: string;
  name: string;
  badge: string;
  reason: string;
  queryES: string;
  queryUS: string;
  asinES?: string;
  keywords: string[];
  defaultWeight?: number;
}

interface RecommendedProduct {
  name: string;
  badge: string | null;
  reason: string | null;
  asin: string | null;
  url: string;
  image_url: string | null;
  live: boolean;
  country: "ES" | "US";
  price_display: string | null;
  list_price_display: string | null;
  savings_percentage: number | null;
  in_stock: boolean | null;
  is_out_of_stock: boolean;
  fetched_at: string | null;
}

interface LiveAmazonItem {
  asin?: string | null;
  title?: string | null;
  detail_page_url?: string | null;
  image_large_url?: string | null;
  image_medium_url?: string | null;
  price_display?: string | null;
  list_price_display?: string | null;
  savings_percentage?: number | null;
  in_stock?: boolean | null;
  is_out_of_stock?: boolean | null;
  fetched_at?: string | null;
}

const CURATED_KITE_CATALOG: CuratedKiteProduct[] = [
  {
    id: "mints-delta-rainbow",
    name: "Mint's Colorful Life Delta Rainbow",
    badge: "Top 1ª Cometa",
    reason: "Delta estable de 1 línea ideal para niños y principiantes con brisa suave (6–24 km/h).",
    queryES: "Mint's Colorful Life cometa delta arcoiris",
    queryUS: "Mint's Colorful Life Delta Rainbow Kite",
    keywords: ["nino", "ninos", "infantil", "delta", "facil", "principiante", "parque", "familia", "primera", "suave", "mints", "arcoiris", "1 linea", "un hilo"],
    defaultWeight: 3,
  },
  {
    id: "honbo-large-delta",
    name: "HONBO Large Delta Easy Flyer",
    badge: "Fácil en Parque",
    reason: "Poliéster ripstop con varillas reforzadas y bobina ergonómica desde 5 años.",
    queryES: "HONBO cometa delta grande facil volar",
    queryUS: "HONBO Large Delta Kite for Kids and Adults",
    keywords: ["honbo", "nino", "ninos", "infantil", "delta", "parque", "facil", "principiante", "adulto", "familia", "regalo"],
    defaultWeight: 2,
  },
  {
    id: "sgftre-3pack",
    name: "SGftre Pack 3 Cometas Delta",
    badge: "Pack Familiar",
    reason: "Tres cometas delta independientes para volar en familia sin turnos ni enredos.",
    queryES: "pack 3 cometas delta infantiles SGftre",
    queryUS: "SGftre Delta Kite 3 Pack",
    keywords: ["pack", "hermanos", "familia", "varios", "ninos", "sgftre", "economica", "barata", "cumpleanos"],
  },
  {
    id: "hengda-octopus-4m",
    name: "Hengda Soft Octopus 4m (Sin Varillas)",
    badge: "Irrompible Playa",
    reason: "Parafoil blando sin varillas que cabe en un bolsillo y resiste caídas en arena.",
    queryES: "Hengda cometa pulpo gigante 4 metros sin varillas",
    queryUS: "Hengda Soft Octopus Parafoil Kite",
    keywords: ["pulpo", "octopus", "gigante", "sin varillas", "blanda", "parafoil", "playa", "hengda", "irrompible", "3d", "espectaculo"],
  },
  {
    id: "9km-trilobite-7m",
    name: "9KM DWLIFE Trilobite 7m",
    badge: "Gigante Festival",
    reason: "Cometa lifter sin varillas de gran estabilidad para exhibición en playa o festival.",
    queryES: "9KM DWLIFE trilobite 7m cometa gigante",
    queryUS: "9KM DWLIFE Trilobite Soft Kite 7m",
    keywords: ["trilobite", "gigante", "lifter", "9km", "dwlife", "festival", "enorme", "grande", "sin varillas"],
  },
  {
    id: "prism-synapse-140",
    name: "Prism Synapse 140 (2 Líneas)",
    badge: "Top Acrobática Foil",
    reason: "Foil acrobática sin varillas lista para volar con líneas Dyneema; soporta impactos frontales.",
    queryES: "Prism Synapse 140 cometa acrobatica 2 lineas",
    queryUS: "Prism Synapse 140 Dual Line Parafoil Kite",
    keywords: ["acrobatica", "2 lineas", "dos lineas", "2 hilos", "dos hilos", "synapse", "prism", "foil", "playa", "adulto", "empezar", "stunt"],
    defaultWeight: 3,
  },
  {
    id: "prism-jazz-20",
    name: "Prism Jazz 2.0",
    badge: "Rígida Rápida 2L",
    reason: "Acrobática híbrida de carbono ágil y veloz para brisas medias y rachas costeras.",
    queryES: "Prism Jazz 2.0 cometa acrobatica",
    queryUS: "Prism Jazz 2.0 Dual Line Stunt Kite",
    keywords: ["jazz", "prism", "acrobatica", "varillas", "carbono", "rapida", "2 lineas", "dos hilos", "stunt", "trucos"],
  },
  {
    id: "prism-quantum-20",
    name: "Prism Quantum 2.0",
    badge: "Precisión & Trucos",
    reason: "Envergadura de 213 cm en carbono con morro de Kevlar para precisión y primeros trucos.",
    queryES: "Prism Quantum 2.0 cometa acrobatica",
    queryUS: "Prism Quantum 2.0 Stunt Kite",
    keywords: ["quantum", "prism", "trucos", "precision", "carbono", "avanzado", "intermedio", "acrobatica", "freestyle"],
  },
  {
    id: "prism-4d-superlight",
    name: "Prism 4-D Superlight",
    badge: "Viento Casi Cero",
    reason: "Ultraligera de 45 g para volar en parques o brisas mínimas (0–16 km/h).",
    queryES: "Prism 4-D Superlight cometa viento ligero",
    queryUS: "Prism 4-D Superlight Stunt Kite",
    keywords: ["poco viento", "viento ligero", "viento suave", "brisa", "4-d", "4d", "ultraligera", "indoor", "cero", "parque"],
  },
  {
    id: "hq-symphony-beach-18",
    name: "HQ Symphony Beach III 1.8",
    badge: "Líder Europa ES",
    reason: "Foil deportiva de 180 cm con empuje noble y ripstop resistente a la arena (10–45 km/h).",
    queryES: "HQ Symphony Beach III 1.8 cometa",
    queryUS: "HQ Symphony Beach III 1.8 kite",
    keywords: ["hq", "invento", "symphony", "beach", "playa", "2 lineas", "dos hilos", "foil", "deportiva", "viento fuerte", "adulto"],
    defaultWeight: 2,
  },
  {
    id: "peter-lynn-uniq-trainer",
    name: "Peter Lynn Uniq Trainer 1.5",
    badge: "Top Trainer Kitesurf",
    reason: "Diseño single-skin muy resistente con barra y leash para entrenar antes del kitesurf.",
    queryES: "Peter Lynn Uniq Trainer cometa traccion",
    queryUS: "Peter Lynn Uniq Trainer Kite",
    keywords: ["traccion", "power", "trainer", "kitesurf", "barra", "peter lynn", "uniq", "leash", "fuerte", "viento fuerte", "3 lineas", "4 lineas"],
  },
  {
    id: "hq-symphony-pro-25",
    name: "HQ Symphony Pro 2.5",
    badge: "Power Kite Ágil",
    reason: "Foil de alto rendimiento con líneas Dyneema de bajo estiramiento y gran tracción.",
    queryES: "HQ Symphony Pro 2.5 cometa traccion",
    queryUS: "HQ Symphony Pro 2.5 power kite",
    keywords: ["traccion", "power", "potencia", "hq", "symphony pro", "2.5", "2.2", "dyneema", "fuerte", "buggy", "landboard"],
  },
  {
    id: "revolution-exp-quad",
    name: "Revolution EXP (4 Líneas Quad)",
    badge: "Referencia 4 Hilos",
    reason: "Control total de frenado, vuelo estacionario y marcha atrás en 4 líneas.",
    queryES: "Revolution cometa 4 lineas quad",
    queryUS: "Revolution EXP Quad Line Kite",
    keywords: ["4 lineas", "cuatro lineas", "4 hilos", "cuatro hilos", "quad", "revolution", "freno", "marcha atras"],
  },
  {
    id: "emma-kites-reel-line",
    name: "Emma Kites Carrete con Freno y Línea Dacron",
    badge: "Carrete & Línea",
    reason: "Carrete ergonómico con rodamientos, bloqueo de freno y línea trenzada en varias resistencias (lb/kp).",
    queryES: "Emma Kites carrete cometa linea dacron",
    queryUS: "Emma Kites Kite Reel Winder Dacron Line",
    keywords: ["carrete", "linea", "lineas", "hilo", "hilos", "dacron", "dyneema", "kevlar", "lb", "kp", "dan", "resistencia", "emma kites", "accesorio", "repuesto", "reparacion", "varilla"],
  },
];

const jsonRes = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });

function normalizeText(input: string): string {
  return input
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");
}

function buildSearchFallbackUrl(prod: CuratedKiteProduct, region: "ES" | "US"): string {
  if (region === "ES") {
    return `https://www.amazon.es/s?k=${encodeURIComponent(prod.queryES)}&tag=${AMAZON_TAG_ES}`;
  }
  return `https://www.amazon.com/s?k=${encodeURIComponent(prod.queryUS)}&tag=${AMAZON_TAG_US}`;
}

function selectCuratedProducts(
  userMessage: string,
  assistantReply: string,
  pageUrl: string,
  maxItems = 3
): CuratedKiteProduct[] {
  const haystackUser = normalizeText(userMessage);
  const haystackReply = normalizeText(assistantReply);
  const haystackUrl = normalizeText(pageUrl);

  const scored = CURATED_KITE_CATALOG.map((item) => {
    let score = item.defaultWeight || 0;
    const normName = normalizeText(item.name);

    if (haystackReply.includes(normName) || haystackUser.includes(normName)) {
      score += 12;
    }

    for (const kw of item.keywords) {
      if (haystackUser.includes(kw)) score += 4;
      if (haystackReply.includes(kw)) score += 2;
      if (haystackUrl.includes(kw.replace(/\s+/g, "-"))) score += 3;
    }
    return { item, score };
  });

  scored.sort((a, b) => b.score - a.score);
  return scored.slice(0, maxItems).map((x) => x.item);
}

function toFallbackRecommended(prod: CuratedKiteProduct, region: "ES" | "US"): RecommendedProduct {
  return {
    name: prod.name,
    badge: prod.badge,
    reason: prod.reason,
    asin: null,
    url: buildSearchFallbackUrl(prod, region),
    image_url: null,
    live: false,
    country: region,
    price_display: null,
    list_price_display: null,
    savings_percentage: null,
    in_stock: null,
    is_out_of_stock: false,
    fetched_at: null,
  };
}

function mapLiveItemToRecommended(
  prod: CuratedKiteProduct,
  item: LiveAmazonItem
): RecommendedProduct {
  const hasPrice = Boolean(item.price_display);
  const asin = item.asin ? String(item.asin).toUpperCase() : null;
  const url =
    item.detail_page_url ||
    (asin
      ? `https://www.amazon.es/dp/${asin}?tag=${AMAZON_TAG_ES}`
      : buildSearchFallbackUrl(prod, "ES"));

  return {
    name: prod.name,
    badge: prod.badge,
    reason: prod.reason,
    asin,
    url,
    image_url: item.image_large_url || item.image_medium_url || null,
    live: true,
    country: "ES",
    price_display: hasPrice ? String(item.price_display) : null,
    list_price_display: hasPrice && item.list_price_display ? String(item.list_price_display) : null,
    savings_percentage:
      hasPrice && typeof item.savings_percentage === "number" && item.savings_percentage > 0
        ? item.savings_percentage
        : null,
    in_stock: typeof item.in_stock === "boolean" ? item.in_stock : null,
    is_out_of_stock: Boolean(item.is_out_of_stock),
    fetched_at: item.fetched_at ? String(item.fetched_at) : null,
  };
}

async function enrichProductES(prod: CuratedKiteProduct): Promise<RecommendedProduct> {
  const nowIso = new Date().toISOString();
  const cleanKeywords = prod.queryES.trim().slice(0, 140);
  const queryKey = `all:${cleanKeywords.toLowerCase()}`;

  // 1. Check amazon_products_cache if asinES exists
  if (prod.asinES) {
    try {
      const { data: prodRow } = await supabase
        .from("amazon_products_cache")
        .select(
          "asin,title,detail_page_url,image_large_url,image_medium_url,price_display,list_price_display,savings_percentage,availability_type,fetched_at"
        )
        .eq("country", "ES")
        .eq("partner_tag", AMAZON_TAG_ES)
        .eq("asin", prod.asinES)
        .gt("expires_at", nowIso)
        .maybeSingle();

      if (prodRow && prodRow.asin) {
        const avail = String(prodRow.availability_type || "").toUpperCase();
        const isOut =
          avail === "OUT_OF_STOCK" || avail === "UNAVAILABLE" || avail === "PREORDER_UNAVAILABLE";
        const inStock =
          !isOut &&
          (avail === "IN_STOCK" || avail === "IN_STOCK_SCARCE" || Boolean(prodRow.price_display));
        return mapLiveItemToRecommended(prod, {
          ...prodRow,
          in_stock: inStock,
          is_out_of_stock: isOut,
        });
      }
    } catch {
      // fall through
    }
  }

  // 2. Check amazon_search_cache
  try {
    const { data: searchRow } = await supabase
      .from("amazon_search_cache")
      .select("items")
      .eq("country", "ES")
      .eq("partner_tag", AMAZON_TAG_ES)
      .eq("query_key", queryKey)
      .gt("expires_at", nowIso)
      .maybeSingle();

    if (searchRow && Array.isArray(searchRow.items) && searchRow.items.length > 0) {
      const items = searchRow.items as LiveAmazonItem[];
      const chosen = items.find((i) => i.in_stock) || items[0];
      if (chosen) return mapLiveItemToRecommended(prod, chosen);
    }
  } catch {
    // fall through
  }

  // 3. Call central amazon-products Edge Function with strict 2200ms timeout
  if (SUPABASE_URL) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), AMAZON_SEARCH_TIMEOUT_MS);
    try {
      const res = await fetch(`${SUPABASE_URL}/functions/v1/amazon-products`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...(SUPABASE_SERVICE_ROLE_KEY
            ? { Authorization: `Bearer ${SUPABASE_SERVICE_ROLE_KEY}` }
            : {}),
        },
        body: JSON.stringify({
          action: "search",
          country: "ES",
          partner_tag: AMAZON_TAG_ES,
          keywords: cleanKeywords,
          limit: 2,
        }),
        signal: controller.signal,
      });

      if (res.ok) {
        const data = await res.json().catch(() => null);
        if (data?.live && Array.isArray(data.results) && data.results.length > 0) {
          const items = data.results as LiveAmazonItem[];
          const chosen = items.find((i) => i.in_stock) || items[0];
          if (chosen) return mapLiveItemToRecommended(prod, chosen);
        }
      }
    } catch {
      // silent timeout or network fallback
    } finally {
      clearTimeout(timer);
    }
  }

  // 4. Silent fallback to curated catalog (live: false, price_display: null, zero invented prices)
  return toFallbackRecommended(prod, "ES");
}

async function resolveRecommendedProducts(
  userMessage: string,
  assistantReply: string,
  pageUrl: string,
  region: "ES" | "US"
): Promise<RecommendedProduct[]> {
  const picked = selectCuratedProducts(userMessage, assistantReply, pageUrl, 3);
  if (region !== "ES") {
    return picked.map((p) => toFallbackRecommended(p, "US"));
  }

  const settled = await Promise.allSettled(picked.map((p) => enrichProductES(p)));
  return settled.map((res, idx) =>
    res.status === "fulfilled" ? res.value : toFallbackRecommended(picked[idx], "ES")
  );
}

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });

  if (req.method === "GET") {
    const { data: cfg } = await supabase
      .from("micometa_chat_config")
      .select("is_enabled, ai_model, welcome_message")
      .eq("id", "default")
      .single();

    return jsonRes({
      ok: true,
      config: cfg || {
        is_enabled: true,
        ai_model: "gpt-4o-mini",
        welcome_message:
          "¡Hola! Soy el asesor de vuelo de MiCometa.top. Cuéntame tu nivel, viento habitual y presupuesto y te recomiendo la cometa ideal.",
      },
    });
  }

  try {
    const rawText = await req.text();
    const body = rawText ? JSON.parse(rawText) : {};
    const action = String(body.action || "chat");

    if (action === "track_click" || action === "click") {
      const { session_id, visitor_id, article_slug, article_title, category, target_url, page_url } =
        body;
      const validUuid =
        typeof session_id === "string" &&
        /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(session_id)
          ? session_id
          : null;

      await supabase.from("micometa_chat_clicks").insert({
        session_id: validUuid,
        visitor_id: visitor_id ? String(visitor_id).slice(0, 120) : null,
        article_slug: article_slug ? String(article_slug).slice(0, 200) : null,
        article_title: article_title ? String(article_title).slice(0, 240) : null,
        category: category ? String(category).slice(0, 60) : "amazon",
        target_url: target_url ? String(target_url).slice(0, 1200) : null,
        page_url: page_url ? String(page_url).slice(0, 1200) : null,
      });

      if (validUuid) {
        const { data: sess } = await supabase
          .from("micometa_chat_sessions")
          .select("clicks_count")
          .eq("id", validUuid)
          .single();
        await supabase
          .from("micometa_chat_sessions")
          .update({ clicks_count: (sess?.clicks_count || 0) + 1 })
          .eq("id", validUuid);
      }

      return jsonRes({ ok: true });
    }

    const visitorId = String(body.visitor_id || "anon").slice(0, 120);
    const pageUrl = String(body.page_url || SITE).slice(0, 500);
    const message = String(body.message || "").trim().slice(0, 1200);
    const region: "ES" | "US" =
      String(body.region || "ES").trim().toUpperCase() === "US" ? "US" : "ES";

    if (!message) return jsonRes({ ok: false, error: "empty_message" }, 400);

    const { data: cfg } = await supabase
      .from("micometa_chat_config")
      .select("is_enabled, ai_model, temperature, custom_instructions")
      .eq("id", "default")
      .single();

    if (cfg && cfg.is_enabled === false) {
      return jsonRes({ ok: false, error: "chat_disabled" }, 503);
    }

    const requestedModel = String(body.model || cfg?.ai_model || "gpt-4o-mini");
    const model = ALLOWED_MODELS.includes(requestedModel) ? requestedModel : "gpt-4o-mini";

    let sessionId: string | null =
      typeof body.session_id === "string" &&
      /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(body.session_id)
        ? body.session_id
        : null;

    if (!sessionId) {
      const { data: created } = await supabase
        .from("micometa_chat_sessions")
        .insert({
          visitor_id: visitorId,
          page_url: pageUrl,
          user_agent: req.headers.get("user-agent") || "",
          first_user_message: message,
          last_user_message: message,
          messages_count: 1,
          model_used: model,
        })
        .select("id")
        .single();
      sessionId = created?.id || null;
    } else {
      await supabase
        .from("micometa_chat_sessions")
        .update({ last_user_message: message, last_message_at: new Date().toISOString() })
        .eq("id", sessionId);
    }

    if (sessionId) {
      await supabase.from("micometa_chat_messages").insert({
        session_id: sessionId,
        role: "user",
        content: message,
        model,
      });
    }

    const basePrompt =
      cfg?.custom_instructions ||
      "Eres el asesor experto en cometas de MiCometa.top. Responde en español conciso, técnico y seguro. Menciona marcas reales (Prism, Invento HQ, Peter Lynn, Mint's Colorful Life, Hengda, HONBO, Emma Kites, 9KM DWLIFE) y cuando corresponda recuerda que pueden buscar en Amazon.es (tag charlielingan-21) o Amazon.com (tag charlielingan-20).";

    const systemPrompt = `${basePrompt}\nRegla de precios: Nunca inventes precios exactos ni cifras en euros o dólares; debajo de tu respuesta se mostrarán tarjetas visuales con enlaces directos (y precios reales en vivo cuando Amazon España los devuelva). Región del usuario: ${region}.`;

    const oaiRes = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${OPENAI_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model,
        temperature: Number(cfg?.temperature ?? 0.4),
        max_tokens: 450,
        messages: [
          { role: "system", content: systemPrompt },
          { role: "user", content: message },
        ],
      }),
    });

    const oaiJson = await oaiRes.json().catch(() => ({}));
    const reply = String(oaiJson?.choices?.[0]?.message?.content || "").trim();
    if (!oaiRes.ok || !reply) {
      return jsonRes({ ok: false, error: "llm_error" }, 502);
    }

    const recommendedProducts = await resolveRecommendedProducts(message, reply, pageUrl, region);

    const pt = Number(oaiJson?.usage?.prompt_tokens || 0);
    const ct = Number(oaiJson?.usage?.completion_tokens || 0);
    const tt = pt + ct;
    const cost = (pt * 0.15 + ct * 0.6) / 1_000_000;

    if (sessionId) {
      await supabase.from("micometa_chat_messages").insert({
        session_id: sessionId,
        role: "assistant",
        content: reply,
        recommended_products: recommendedProducts,
        model,
        prompt_tokens: pt,
        completion_tokens: ct,
        total_tokens: tt,
        cost_usd: cost,
      });
      const { data: curr } = await supabase
        .from("micometa_chat_sessions")
        .select("messages_count, prompt_tokens, completion_tokens, total_tokens, estimated_cost_usd")
        .eq("id", sessionId)
        .single();
      await supabase
        .from("micometa_chat_sessions")
        .update({
          messages_count: (curr?.messages_count || 0) + 2,
          prompt_tokens: (curr?.prompt_tokens || 0) + pt,
          completion_tokens: (curr?.completion_tokens || 0) + ct,
          total_tokens: (curr?.total_tokens || 0) + tt,
          estimated_cost_usd: Number(curr?.estimated_cost_usd || 0) + cost,
          last_message_at: new Date().toISOString(),
        })
        .eq("id", sessionId);
    }

    return jsonRes({
      ok: true,
      session_id: sessionId,
      reply,
      model,
      region,
      recommended_products: recommendedProducts,
    });
  } catch (err) {
    return jsonRes({ ok: false, error: String(err) }, 500);
  }
});
