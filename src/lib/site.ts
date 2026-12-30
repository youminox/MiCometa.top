export const SITE_NAME = "MiCometa.top";
export const SITE_DOMAIN = "MiCometa.top";
export const SITE_URL = "https://micometa.top";
export const SITE_TAGLINE =
  "Guía Especializada en Cometas Recreativas, Acrobáticas y de Tracción + Recomendador Interactivo";
export const LAUNCH_DATE_ISO = "2026-12-30";
export const ADSENSE_CLIENT = "ca-pub-1070738569472471";
export const ITEMS_PER_HUB_PAGE = 24;

export const LEGAL_OWNER = {
  name: "CARLOS EDEN LINGAN BORJA",
  shortName: "Charlie Lingan",
  address: "Lima, Peru",
  email: "info@charlielingan.com",
  officialSite: "https://charlielingan.com",
  ventures: ["You Minox", "Venzzio", "Proflimsa"],
} as const;

export interface ClusterMeta {
  id: string;
  name: string;
  shortName: string;
  badge: string;
  description: string;
  accentHex: string;
}

export const CLUSTERS: ClusterMeta[] = [
  {
    id: "cometas-infantiles-recreativas",
    name: "Cometas Infantiles y Familiares",
    shortName: "Infantiles y Familia",
    badge: "1 Línea · Fácil Vuelo",
    description:
      "Análisis y guías de cometas delta fáciles, diamantes Eddy clásicos, mariposas, aviones, packs familiares y kits DIY para colorear de Mint's Colorful Life, HONBO, SGftre, Günther y Eolo.",
    accentHex: "#c8101a",
  },
  {
    id: "cometas-acrobaticas-deportivas",
    name: "Cometas Acrobáticas (2 y 4 Líneas)",
    shortName: "Acrobáticas 2 y 4 Hilos",
    badge: "Deportiva · Precisión",
    description:
      "Comparativas técnicas de cometas rígidas y foils acrobáticas de 2 hilos y quad-line de 4 hilos (Prism Jazz, Nexus, Quantum, 4-D, Synapse; HQ Bebop, Yukon, Maestro; Revolution EXP/Reflex).",
    accentHex: "#0a2a9c",
  },
  {
    id: "cometas-traccion-power-kites",
    name: "Cometas de Tracción y Trainer Kites",
    shortName: "Tracción y Trainer",
    badge: "Potencia · Viento Costero",
    description:
      "Power kites de 2, 3 y 4 líneas, modelos single-skin y relanzables en agua para iniciarte en kitesurf, landboard y kite buggy: HQ Symphony Pro, Rush Pro, Hydra, Alpha, Peter Lynn Uniq y Prism Tantrum.",
    accentHex: "#7a4a00",
  },
  {
    id: "cometas-gigantes-parafoil-3d",
    name: "Cometas Gigantes, Parafoil y 3D",
    shortName: "Gigantes y Parafoil",
    badge: "Sin Varillas · Espectáculo",
    description:
      "Pulpos gigantes sin varillas, trilobites, cobras largas, dragones 3D, cometas celulares, Rokkaku y modelos de bolsillo de Hengda, 9KM DWLIFE, Prism Bora/Zenith, WindNSun e In the Breeze.",
    accentHex: "#c8101a",
  },
  {
    id: "carretes-lineas-accesorios",
    name: "Carretes, Líneas de Vuelo y Accesorios",
    shortName: "Carretes y Líneas",
    badge: "Equipamiento Técnico",
    description:
      "Guías de carretes ABS y aluminio con rodamientos y freno, líneas Dacron, Dyneema/Spectra y Kevlar en lb/kp, manijas, barras de control, colas tubulares, estacas y anemómetros digitales.",
    accentHex: "#0a2a9c",
  },
  {
    id: "fabricacion-mantenimiento-cultura",
    name: "Fabricación Artesanal, Reparación y Festivales",
    shortName: "DIY, Reparación y Cultura",
    badge: "Taller · Tendencias",
    description:
      "Planos paso a paso para hacer cometas, papalotes, barriletes y volantines caseros, kits de fibra de carbono, tela Ripstop/Icarex, reparación de velas, normativa aérea y grandes festivales hispanos.",
    accentHex: "#7a4a00",
  },
];

export function getClusterById(id: string): ClusterMeta | undefined {
  return CLUSTERS.find((c) => c.id === id);
}
