export type ExperienceOption =
  | "nino-pequeno"
  | "nino-mayor"
  | "adulto-principiante"
  | "acrobatico-2l"
  | "traccion-4l";

export type WindOption = "ligero" | "moderado" | "fuerte";
export type SpotOption = "playa" | "parque" | "montana";
export type BudgetOption = "bajo" | "medio" | "alto";

export interface KiteRecommendation {
  id: string;
  name: string;
  brand: string;
  badge: string;
  wingspan: string;
  windRange: string;
  lineSpec: string;
  priceRange: string;
  summary: string;
  queryES: string;
  queryUS: string;
  guideSlug: string;
  experience: ExperienceOption[];
  wind: WindOption[];
  spot: SpotOption[];
  budget: BudgetOption[];
}

export const KITE_CATALOG: KiteRecommendation[] = [
  {
    id: "mints-delta",
    name: "Mint's Colorful Life Delta Rainbow",
    brand: "Mint's Colorful Life",
    badge: "Ideal 1ª Cometa",
    wingspan: "160 × 76 cm (63\")",
    windRange: "6 – 24 km/h",
    lineSpec: "Poliéster 30 lb · 90 m",
    priceRange: "15 – 22 €/$",
    summary:
      "Triángulo delta de elevación inmediata con cola estabilizadora larga. Perdona lanzamientos irregulares y resiste caídas en parque o playa.",
    queryES: "cometa delta arcoiris Mints Colorful Life facil volar",
    queryUS: "Mint's Colorful Life Delta Rainbow Kite",
    guideSlug: "mints-colorful-life-delta-rainbow-analisis",
    experience: ["nino-pequeno", "nino-mayor", "adulto-principiante"],
    wind: ["ligero", "moderado"],
    spot: ["playa", "parque", "montana"],
    budget: ["bajo", "medio"],
  },
  {
    id: "sgftre-3pack",
    name: "SGftre Delta Three-Pack Familiar",
    brand: "SGftre",
    badge: "Pack Familiar",
    wingspan: "3 × 140 cm (55\")",
    windRange: "8 – 26 km/h",
    lineSpec: "Dacron básico · 60–90 m",
    priceRange: "22 – 30 €/$",
    summary:
      "Tres cometas delta independientes en colores vivos para que toda la familia vuele a la vez sin turnos ni enredos de colas.",
    queryES: "pack 3 cometas delta infantiles SGftre",
    queryUS: "SGftre Delta Kite 3 Pack",
    guideSlug: "mejores-cometas-para-ninos",
    experience: ["nino-pequeno", "nino-mayor"],
    wind: ["ligero", "moderado"],
    spot: ["playa", "parque"],
    budget: ["bajo"],
  },
  {
    id: "honbo-delta",
    name: "HONBO Large Delta Easy Flyer",
    brand: "HONBO",
    badge: "Estabilidad en Parque",
    wingspan: "136 × 77 cm (54\")",
    windRange: "6 – 28 km/h",
    lineSpec: "Poliéster trenzado · 90 m",
    priceRange: "16 – 24 €/$",
    summary:
      "Poliéster ripstop con varillas de fibra de vidrio reforzadas y bobina de mano cómoda para niños desde 5 años y adultos principiantes.",
    queryES: "HONBO cometa delta grande facil volar",
    queryUS: "HONBO Large Delta Kite for Kids and Adults",
    guideSlug: "mejores-cometas-adultos-principiantes",
    experience: ["nino-mayor", "adulto-principiante"],
    wind: ["ligero", "moderado"],
    spot: ["parque", "playa"],
    budget: ["bajo"],
  },
  {
    id: "prism-vertex",
    name: "Prism Vertex Diamond",
    brand: "Prism Kite Technology",
    badge: "Diamante Premium",
    wingspan: "100 cm · Triple cola",
    windRange: "8 – 40 km/h",
    lineSpec: "50 lb · 60 m incluidos",
    priceRange: "35 – 45 €/$",
    summary:
      "Reinterpretación moderna del diamante clásico con fibra de vidrio aeronáutica y rango de viento amplio para ráfagas de playa.",
    queryES: "Prism Vertex cometa diamante",
    queryUS: "Prism Vertex Diamond Kite",
    guideSlug: "mejores-cometas-calidad-precio",
    experience: ["nino-mayor", "adulto-principiante"],
    wind: ["moderado", "fuerte"],
    spot: ["playa", "montana"],
    budget: ["medio"],
  },
  {
    id: "hengda-octopus",
    name: "Hengda Soft Octopus 4 m",
    brand: "Hengda Kite",
    badge: "Sin Varillas · Irrompible",
    wingspan: "Cabeza 80 cm · Cola 4 m",
    windRange: "12 – 35 km/h",
    lineSpec: "Dacron 60–90 lb recomendado",
    priceRange: "12 – 22 €/$",
    summary:
      "Parafoil blando sin varillas que cabe en un bolsillo, no se rompe al caer en la arena y dibuja un espectáculo visual en la costa.",
    queryES: "cometa pulpo gigante sin varillas Hengda",
    queryUS: "Hengda Soft Octopus Parafoil Kite",
    guideSlug: "cometas-pulpo-gigantes-sin-varillas",
    experience: ["nino-pequeno", "nino-mayor", "adulto-principiante"],
    wind: ["moderado", "fuerte"],
    spot: ["playa", "montana"],
    budget: ["bajo", "medio"],
  },
  {
    id: "prism-synapse-140",
    name: "Prism Synapse 140 (2 Líneas)",
    brand: "Prism Kite Technology",
    badge: "1ª Acrobática Foil",
    wingspan: "140 cm (sin varillas)",
    windRange: "10 – 40 km/h",
    lineSpec: "Dyneema 80 lb · 2 × 18 m",
    priceRange: "55 – 68 €/$",
    summary:
      "La cometa acrobática foil de iniciación más recomendada en Amazon. Cabe en una mochila pequeña, soporta impactos frontales y enseña ochos y picados.",
    queryES: "Prism Synapse 140 cometa acrobatica 2 lineas",
    queryUS: "Prism Synapse 140 Dual Line Parafoil Kite",
    guideSlug: "prism-synapse-140-analisis-opiniones",
    experience: ["adulto-principiante", "acrobatico-2l"],
    wind: ["moderado", "fuerte"],
    spot: ["playa", "parque", "montana"],
    budget: ["medio", "alto"],
  },
  {
    id: "prism-jazz-20",
    name: "Prism Jazz 2.0",
    brand: "Prism Kite Technology",
    badge: "Rígida Rápida",
    wingspan: "140 cm (híbrida carbono)",
    windRange: "8 – 40 km/h",
    lineSpec: "85 lb · 2 × 18 m",
    priceRange: "62 – 79 €/$",
    summary:
      "Acrobática de varillas ágil y veloz que vuela en brisa media y aguanta rachas costeras fuertes con repuestos oficiales de varilla y conector.",
    queryES: "Prism Jazz 2.0 cometa acrobatica",
    queryUS: "Prism Jazz 2.0 Dual Line Stunt Kite",
    guideSlug: "prism-jazz-2-0-cometa-acrobatica-analisis",
    experience: ["acrobatico-2l", "adulto-principiante"],
    wind: ["ligero", "moderado", "fuerte"],
    spot: ["playa", "parque"],
    budget: ["medio", "alto"],
  },
  {
    id: "prism-quantum-20",
    name: "Prism Quantum 2.0",
    brand: "Prism Kite Technology",
    badge: "Precisión & Trucos",
    wingspan: "213 cm (carbono)",
    windRange: "8 – 32 km/h",
    lineSpec: "150 lb · 2 × 25 m Spectra",
    priceRange: "110 – 145 €/$",
    summary:
      "Envergadura completa con morro reforzado en Kevlar y brida ajustable. Diseñada para adultos que quieren precisión, tracción media y primeros trucos slackline.",
    queryES: "Prism Quantum 2.0 cometa acrobatica",
    queryUS: "Prism Quantum 2.0 Stunt Kite",
    guideSlug: "prism-quantum-2-0-analisis-opiniones",
    experience: ["acrobatico-2l"],
    wind: ["ligero", "moderado"],
    spot: ["playa", "montana"],
    budget: ["alto"],
  },
  {
    id: "hq-symphony-18",
    name: "HQ Symphony Beach III 1.8",
    brand: "Invento HQ",
    badge: "Líder Europa ES",
    wingspan: "180 cm (foil 2 hilos)",
    windRange: "10 – 45 km/h",
    lineSpec: "Poliéster 75 kp · 2 × 25 m",
    priceRange: "42 – 58 €/$",
    summary:
      "Lafoil deportiva de referencia en Amazon España: empuje noble, tejido ripstop resistente a la arena y vuelo estable desde 10 km/h.",
    queryES: "HQ Symphony Beach III 1.8 cometa",
    queryUS: "HQ Symphony Beach III 1.8 kite",
    guideSlug: "hq-symphony-beach-iii-1-8-analisis",
    experience: ["adulto-principiante", "acrobatico-2l", "traccion-4l"],
    wind: ["moderado", "fuerte"],
    spot: ["playa", "montana"],
    budget: ["medio"],
  },
  {
    id: "peter-lynn-uniq-tr",
    name: "Peter Lynn Uniq Trainer 1.5 / 2.0",
    brand: "Peter Lynn",
    badge: "Trainer Kitesurf",
    wingspan: "150 / 200 cm (single-skin)",
    windRange: "8 – 38 km/h",
    lineSpec: "Dyneema con barra + leash",
    priceRange: "95 – 140 €/$",
    summary:
      "Construcción monocapa prácticamente indestructible: sin celdas que revienten en caídas duras, ideal para entrenar ventana de viento antes del kitesurf.",
    queryES: "Peter Lynn Uniq Trainer cometa traccion",
    queryUS: "Peter Lynn Uniq Trainer Kite",
    guideSlug: "peter-lynn-uniq-trainer-analisis-opiniones",
    experience: ["traccion-4l"],
    wind: ["ligero", "moderado", "fuerte"],
    spot: ["playa", "montana"],
    budget: ["alto"],
  },
  {
    id: "hq-symphony-pro-25",
    name: "HQ Symphony Pro 2.2 / 2.5",
    brand: "Invento HQ",
    badge: "Power Kite Ágil",
    wingspan: "220 – 250 cm",
    windRange: "10 – 49 km/h",
    lineSpec: "Dyneema 100–150 kp · 2 × 25 m",
    priceRange: "75 – 115 €/$",
    summary:
      "Más velocidad y tracción que la gama Beach gracias a líneas Dyneema de bajo estiramiento y perfil de alto rendimiento.",
    queryES: "HQ Symphony Pro 2.5 cometa traccion",
    queryUS: "HQ Symphony Pro 2.5 power kite",
    guideSlug: "mejores-cometas-traccion-power-kites",
    experience: ["traccion-4l", "acrobatico-2l"],
    wind: ["moderado", "fuerte"],
    spot: ["playa", "montana"],
    budget: ["alto"],
  },
  {
    id: "prism-4d",
    name: "Prism 4-D Superlight",
    brand: "Prism Kite Technology",
    badge: "Viento Casi Cero",
    wingspan: "137 cm · 45 g",
    windRange: "0 – 16 km/h",
    lineSpec: "Spectra ultraligera · 15–30 m",
    priceRange: "85 – 110 €/$",
    summary:
      "Diseñada específicamente para volar en parques interiores o brisas mínimas donde las cometas convencionales no consiguen sustentarse.",
    queryES: "Prism 4-D Superlight cometa viento ligero",
    queryUS: "Prism 4-D Superlight Stunt Kite",
    guideSlug: "mejores-cometas-acrobaticas-dos-lineas",
    experience: ["acrobatico-2l", "adulto-principiante"],
    wind: ["ligero"],
    spot: ["parque"],
    budget: ["alto"],
  },
];

export interface BeaufortEntry {
  force: number;
  label: string;
  kmh: string;
  mph: string;
  knots: string;
  kiteAdvice: string;
  recommendedLine: string;
}

export const BEAUFORT_TABLE: BeaufortEntry[] = [
  {
    force: 1,
    label: "Ventolina",
    kmh: "1 – 5 km/h",
    mph: "1 – 3 mph",
    knots: "1 – 3 kt",
    kiteAdvice: "Solo ultraligeras (Prism 4-D, indoor, delta ultraligera).",
    recommendedLine: "15 – 30 lb (7 – 14 kp)",
  },
  {
    force: 2,
    label: "Brisa muy débil",
    kmh: "6 – 11 km/h",
    mph: "4 – 7 mph",
    knots: "4 – 6 kt",
    kiteAdvice: "Ideal para deltas infantiles, diamantes y acrobáticas UL.",
    recommendedLine: "30 – 50 lb (14 – 23 kp)",
  },
  {
    force: 3,
    label: "Brisa ligera",
    kmh: "12 – 19 km/h",
    mph: "8 – 12 mph",
    knots: "7 – 10 kt",
    kiteAdvice: "Rango dorado universal para el 90% de cometas recreativas, 3D y 2 líneas.",
    recommendedLine: "50 – 85 lb (23 – 38 kp)",
  },
  {
    force: 4,
    label: "Brisa moderada",
    kmh: "20 – 28 km/h",
    mph: "13 – 18 mph",
    knots: "11 – 16 kt",
    kiteAdvice: "Excelente para parafoils, acrobáticas estándar y trainer kites 1.5–2.0 m.",
    recommendedLine: "85 – 150 lb (38 – 68 kp)",
  },
  {
    force: 5,
    label: "Brisa fresca",
    kmh: "29 – 38 km/h",
    mph: "19 – 24 mph",
    knots: "17 – 21 kt",
    kiteAdvice: "Solo cometas ventiladas, parafoils pequeñas o tracción con experiencia y guantes.",
    recommendedLine: "150 – 250 lb (68 – 113 kp)",
  },
  {
    force: 6,
    label: "Viento fuerte",
    kmh: "39 – 49 km/h",
    mph: "25 – 31 mph",
    knots: "22 – 27 kt",
    kiteAdvice: "Evitar vuelo recreativo o infantil. Riesgo de rotura de varillas y quemadura por línea.",
    recommendedLine: "250+ lb / No volar recreativas",
  },
];

export function scoreRecommendations(
  exp: ExperienceOption,
  wind: WindOption,
  spot: SpotOption,
  budget: BudgetOption
): KiteRecommendation[] {
  return [...KITE_CATALOG]
    .map((k) => {
      let score = 0;
      if (k.experience.includes(exp)) score += 4;
      if (k.wind.includes(wind)) score += 3;
      if (k.spot.includes(spot)) score += 2;
      if (k.budget.includes(budget)) score += 2;
      return { k, score };
    })
    .sort((a, b) => b.score - a.score)
    .slice(0, 3)
    .map((x) => x.k);
}
