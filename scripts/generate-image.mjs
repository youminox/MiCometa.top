#!/usr/bin/env node
/**
 * Automated Realistic Image Pipeline (< 100 KB WebP) for MiCometa.top
 * STRICT SAFETY RULES:
 * 1. ONLY runs for items with type === "transactional" AND requiresImage === true.
 * 2. HARD CEILING: MAX_TOTAL_IMAGES = 20 across the entire project.
 * 3. Uses OPENAI_API_KEY direct API OR Supabase Edge Function `micometa-images`
 *    with model="gpt-image-2.5-flare", quality="low", output_format="webp".
 * 4. Compresses via sharp to strictly < 100 KB (< 102,400 bytes) and records unique specs in data/used-image-prompts.json.
 */
import fs from "node:fs";
import path from "node:path";
import sharp from "sharp";

const ROOT = process.cwd();
const SUPABASE_ENDPOINT = "https://ehwjvuhbimqakvzqbvvg.supabase.co/functions/v1/micometa-images";
const IMG_TOKEN = process.env.MICOMETA_IMG_TOKEN || "micometa-img-2026";
const OPENAI_API_KEY = process.env.OPENAI_API_KEY || "";
const MAX_BYTES = 100 * 1024;
export const MAX_TOTAL_IMAGES = 20;

const OUT_DIR = path.join(ROOT, "public", "images", "articles");
const USED_PROMPTS_PATH = path.join(ROOT, "data", "used-image-prompts.json");
const SEO_PLAN_PATH = path.join(ROOT, "data", "seo-plan.json");

fs.mkdirSync(OUT_DIR, { recursive: true });
fs.mkdirSync(path.dirname(USED_PROMPTS_PATH), { recursive: true });

const CAMERA_ANGLES = [
  "35mm low-angle wide editorial shot looking up against breezy blue sky",
  "50mm eye-level three-quarter action shot over rolling beach sand",
  "85mm shallow depth-of-field close-up on ripstop nylon seams and bridle knots",
  "45-degree elevated flat-lay of kite spool, Dyneema lines, and handles on wooden pier",
  "wide panoramic coastal composition at golden hour with stretched flying line",
  "dynamic diagonal tracking shot capturing curved foil inflation in crisp wind",
  "tight macro framing of anodized aluminum kite reel bearings and brass brake lever",
  "clean side-profile lifestyle perspective from grass meadow edge",
];

const LIGHTINGS = [
  "crisp Atlantic morning sunlight with clean high-contrast sky",
  "warm late-afternoon golden-hour glow casting soft dune shadows",
  "soft diffused Mediterranean overcast daylight highlighting true ripstop colors",
  "bright clean coastal noon light with gentle turquoise sea reflections",
  "warm amber sunset rim lighting illuminating taut flying lines and translucent sail",
];

const SETTINGS = [
  "wide golden sand beach with gentle white surf far behind",
  "green alpine meadow with distant pine ridge and clear sky",
  "autumn coastal park lawn with sparse tall grasses",
  "weathered wooden boardwalk deck facing breezy ocean horizon",
  "clean oak artisan kite workshop bench with neatly coiled lines out of focus",
];

const PALETTES = [
  "cobalt blue, crimson red, warm sand cream, sky white",
  "bright orange, deep teal, golden ochre, slate charcoal",
  "emerald green, crisp yellow, ocean navy, soft linen",
  "vibrant rainbow accent panels against pale muted slate sky",
  "deep burgundy, brushed silver aluminum, warm teak wood, ivory",
];

function loadUsedPrompts() {
  if (!fs.existsSync(USED_PROMPTS_PATH)) return [];
  try {
    const raw = JSON.parse(fs.readFileSync(USED_PROMPTS_PATH, "utf8"));
    return Array.isArray(raw) ? raw : [];
  } catch {
    return [];
  }
}

function saveUsedPrompts(list) {
  fs.writeFileSync(USED_PROMPTS_PATH, JSON.stringify(list, null, 2) + "\n", "utf8");
}

function countExistingImages() {
  if (!fs.existsSync(OUT_DIR)) return 0;
  return fs.readdirSync(OUT_DIR).filter((f) => f.endsWith(".webp")).length;
}

async function compressUnderLimit(inputBuf, outPath) {
  let quality = 80;
  let width = 840;
  let height = 560;
  let buf = await sharp(inputBuf)
    .resize(width, height, { fit: "cover", position: "center" })
    .webp({ quality, effort: 6 })
    .toBuffer();

  while (buf.length >= MAX_BYTES && quality > 38) {
    quality -= 6;
    buf = await sharp(inputBuf)
      .resize(width, height, { fit: "cover", position: "center" })
      .webp({ quality, effort: 6 })
      .toBuffer();
  }

  if (buf.length >= MAX_BYTES) {
    width = 760;
    height = 506;
    buf = await sharp(inputBuf)
      .resize(width, height, { fit: "cover", position: "center" })
      .webp({ quality: 52, effort: 6 })
      .toBuffer();
  }

  fs.writeFileSync(outPath, buf);
  return { bytes: buf.length, width, height, quality };
}

async function fetchImageB64(slug, prompt) {
  try {
    const res = await fetch(SUPABASE_ENDPOINT, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-micometa-token": IMG_TOKEN,
      },
      body: JSON.stringify({ slug, prompt, size: "landscape" }),
      signal: AbortSignal.timeout(90000),
    });
    const data = await res.json().catch(() => ({}));
    if (res.ok && data?.ok && data?.b64_json) {
      return data.b64_json;
    }
    const errMsg = `Supabase image endpoint error for ${slug}: HTTP ${res.status} ${JSON.stringify(data)}`;
    if (!OPENAI_API_KEY) throw new Error(errMsg);
    console.warn(`[FALLBACK] ${errMsg}`);
  } catch (err) {
    if (!OPENAI_API_KEY) throw err;
    console.warn(`[FALLBACK] Supabase endpoint exception for ${slug}: ${err.message || err}`);
  }

  const res = await fetch("https://api.openai.com/v1/images/generations", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${OPENAI_API_KEY}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      model: "gpt-image-2.5-flare",
      prompt,
      size: "1536x1024",
      quality: "low",
      output_format: "webp",
      output_compression: 80,
      n: 1,
    }),
    signal: AbortSignal.timeout(90000),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok || !data?.data?.[0]?.b64_json) {
    throw new Error(`OpenAI API error for ${slug}: ${JSON.stringify(data)}`);
  }
  return data.data[0].b64_json;
}

async function generateOne(item, idx, usedList) {
  const outPath = path.join(OUT_DIR, `${item.slug}.webp`);
  if (fs.existsSync(outPath)) {
    const sz = fs.statSync(outPath).size;
    if (sz > 0 && sz < MAX_BYTES) {
      console.log(`[SKIP] ${item.slug}.webp already exists (${(sz / 1024).toFixed(1)} KB)`);
      return;
    }
  }

  const existingCount = countExistingImages();
  if (existingCount >= MAX_TOTAL_IMAGES) {
    throw new Error(`HARD CAP REACHED: ${existingCount}/${MAX_TOTAL_IMAGES}. Refusing API call.`);
  }
  if (item.type !== "transactional" || item.requiresImage !== true) {
    throw new Error(`REFUSED: ${item.slug} is not transactional with requiresImage=true.`);
  }

  const angle = CAMERA_ANGLES[idx % CAMERA_ANGLES.length];
  const lighting = LIGHTINGS[(idx * 3 + 1) % LIGHTINGS.length];
  const setting = SETTINGS[(idx * 7 + 2) % SETTINGS.length];
  const palette = PALETTES[(idx * 5 + 3) % PALETTES.length];
  const prompt = `${item.uniqueVisualBrief}. Camera angle: ${angle}. Setting: ${setting}. Lighting: ${lighting}. Color palette: ${palette}. Photorealistic DSLR editorial photography, zero text, zero logos, zero watermarks.`;

  console.log(`[GEN ${existingCount + 1}/${MAX_TOTAL_IMAGES}] ${item.slug}...`);
  const b64 = await fetchImageB64(item.slug, prompt);
  const meta = await compressUnderLimit(Buffer.from(b64, "base64"), outPath);
  if (meta.bytes >= MAX_BYTES) {
    throw new Error(`Compressed image ${item.slug}.webp still >= 100 KB (${meta.bytes} B)`);
  }

  const record = {
    slug: item.slug,
    subject: item.uniqueVisualBrief,
    cameraAngle: angle,
    setting,
    lighting,
    palette,
    model: "gpt-image-2.5-flare",
    quality: "low",
    width: meta.width,
    height: meta.height,
    bytes: meta.bytes,
    createdAt: new Date().toISOString(),
  };

  const prev = usedList.findIndex((x) => x.slug === item.slug);
  if (prev >= 0) usedList[prev] = record;
  else usedList.push(record);
  saveUsedPrompts(usedList);
  console.log(`[OK] ${item.slug}.webp (${(meta.bytes / 1024).toFixed(1)} KB, ${meta.width}x${meta.height})`);
}

async function main() {
  const args = process.argv.slice(2);
  const allRequired = args.includes("--all-required");
  const slugIdx = args.indexOf("--slug");
  const targetSlug = slugIdx >= 0 ? args[slugIdx + 1] : null;
  if (!allRequired && !targetSlug) {
    console.error("Usage: node scripts/generate-image.mjs --slug <slug> | --all-required");
    process.exit(1);
  }

  const plan = JSON.parse(fs.readFileSync(SEO_PLAN_PATH, "utf8"));
  const requiredItems = plan.filter((p) => p.type === "transactional" && p.requiresImage === true);
  if (requiredItems.length > MAX_TOTAL_IMAGES) {
    throw new Error(`Plan has ${requiredItems.length} requiresImage items (> ${MAX_TOTAL_IMAGES})`);
  }

  const usedList = loadUsedPrompts();
  if (targetSlug) {
    const idx = requiredItems.findIndex((p) => p.slug === targetSlug);
    if (idx < 0) throw new Error(`Slug ${targetSlug} is not marked requiresImage=true`);
    await generateOne(requiredItems[idx], idx, usedList);
  } else {
    for (let i = 0; i < requiredItems.length; i++) {
      await generateOne(requiredItems[i], i, usedList);
    }
  }
}

main().catch((err) => {
  console.error(err.message || err);
  process.exit(1);
});
