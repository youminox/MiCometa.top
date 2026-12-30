import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "jsr:@supabase/supabase-js@2";

const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type, x-micometa-token",
};

const MAX_IMAGES = 20;
const STYLE =
  "Ultra-realistic DSLR editorial outdoor and gear photography of authentic recreational delta kites, dual-line stunt kites, frameless parafoil octopus kites, traction power kites, anodized aluminum and ABS kite reels with ball bearings, Dyneema and Dacron line spools, and kite repair workbenches. Crisp natural daylight, believable ripstop nylon stitching and carbon rods, shallow depth of field. Strictly zero text, zero brand logos, zero letters, zero watermarks, zero deformed hands.";

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { ...cors, "Content-Type": "application/json" },
  });

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  try {
    const openaiKey = Deno.env.get("OPENAI_API_KEY");
    if (!openaiKey) throw new Error("OPENAI_API_KEY not set");

    const expectedToken = Deno.env.get("MICOMETA_IMG_TOKEN") || "micometa-img-2026";
    if ((req.headers.get("x-micometa-token") || "") !== expectedToken) {
      return json({ ok: false, error: "unauthorized" }, 401);
    }

    const supabase = createClient(
      Deno.env.get("SUPABASE_URL") || "",
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") || ""
    );

    const { data: listed } = await supabase.storage.from("content-images").list("micometa");
    const existing = (listed || []).filter((f) => f.name.endsWith(".webp")).length;

    const { slug, prompt, size } = await req.json();
    if (!slug || !prompt || !/^[a-z0-9-]+$/.test(slug)) {
      throw new Error("slug (a-z0-9-) and prompt are required");
    }
    const alreadyExists = (listed || []).some((f) => f.name === `${slug}.webp`);
    if (!alreadyExists && existing >= MAX_IMAGES) {
      return json({ ok: false, error: `HARD_CAP_REACHED_${MAX_IMAGES}` }, 429);
    }

    const r = await fetch("https://api.openai.com/v1/images/generations", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${openaiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "gpt-image-2.5-flare",
        prompt: `${prompt}. ${STYLE}`,
        size: size === "square" ? "1024x1024" : "1536x1024",
        quality: "low",
        output_format: "webp",
        output_compression: 80,
        n: 1,
      }),
    });

    const j = await r.json().catch(() => ({}));
    const b64 = j?.data?.[0]?.b64_json;
    if (!b64) {
      return json({ ok: false, error: String(j?.error?.message || r.status) }, r.status >= 400 ? r.status : 500);
    }

    const bin = atob(b64);
    const bytes = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);

    const objectPath = `micometa/${slug}.webp`;
    let publicUrl: string | null = null;
    const { error: upErr } = await supabase.storage
      .from("content-images")
      .upload(objectPath, bytes, { contentType: "image/webp", upsert: true });

    if (!upErr) {
      const { data } = supabase.storage.from("content-images").getPublicUrl(objectPath);
      publicUrl = data.publicUrl;
    }

    return json({ ok: true, slug, model: "gpt-image-2.5-flare", quality: "low", b64_json: b64, publicUrl });
  } catch (err) {
    return json({ ok: false, error: String(err) }, 500);
  }
});
