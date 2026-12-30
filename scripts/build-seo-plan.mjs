#!/usr/bin/env node
/**
 * Master SEO Plan Generator for MiCometa.top
 * Generates 260 unique, zero-cannibalization articles:
 *   - 120 transactional (16 top-ranking, 48 single-product, 30 product-type, 12 brand, 14 vs-comparison)
 *   - 140 informational (trends, DIY plans, aerodynamics, tricks, knots, repair, safety, festivals)
 *   - 20 requiresImage=true (ALL transactional, ALL Wave 1 indexed)
 *   - 52 indexed Wave 1 (20% = 2026-12-30, balanced 8-9 per cluster)
 *   - 208 vault ISR (80% = 2026-12-31..2027-04-29, 120 days, Round-Robin anti-cannibalization, 52/month)
 */
import fs from "node:fs";
import path from "node:path";

const ROOT = process.cwd();
const OUT_PATH = path.join(ROOT, "data", "seo-plan.json");
const LAUNCH_DATE = "2026-12-30";

const C_INF = "cometas-infantiles-recreativas";
const C_ACR = "cometas-acrobaticas-deportivas";
const C_TRA = "cometas-traccion-power-kites";
const C_GIG = "cometas-gigantes-parafoil-3d";
const C_ACC = "carretes-lineas-accesorios";
const C_DIY = "fabricacion-mantenimiento-cultura";

/**
 * Helper to create TX entry tuples:
 * [slug, cluster, subtype, kw, title, desc, brandsModels, visualBrief?]
 */
const TX_ENTRIES = [
  // === 16 TOP-RANKING (12 WITH IMAGE) ===
  ["mejores-cometas-calidad-precio", C_INF, "top-ranking", "mejores cometas calidad precio", "Mejores Cometas Calidad-Precio en Amazon: Ranking Completo", "Comparamos las mejores cometas para niños y adultos según estabilidad, viento real y durabilidad de Mint's, Prism, HQ, HONBO y Hengda.", ["Mint's Colorful Life Delta", "Prism Vertex Diamond", "HQ Symphony Beach III 1.8", "HONBO Large Delta", "Hengda Soft Octopus"], "Editorial wide coastal photo of three vibrant ripstop delta and foil kites soaring cleanly over golden sand beach with crisp morning light"],
  ["mejores-cometas-para-ninos", C_INF, "top-ranking", "mejores cometas para ninos", "Mejores Cometas para Niños: Fáciles de Volar y Seguras", "Ranking de las mejores cometas infantiles por edad (3 a 12 años) con varillas resistentes, elevación fácil y bobina segura en Amazon.", ["Mint's Colorful Life Delta Rainbow", "SGftre Delta Three-Pack", "HONBO Butterfly", "Eolo Pop-Up", "Günther Butterfly"], "Joyful sunlit park meadow scene showing a bright child-friendly delta kite with flowing rainbow tails lifted smoothly in gentle breeze"],
  ["mejores-cometas-adultos-principiantes", C_INF, "top-ranking", "mejores cometas adultos principiantes", "Mejores Cometas para Adultos Principiantes: Guía y Ranking", "Selección de cometas estables para adultos que se inician en playa o parque: delta de 1 línea, foils de 2 hilos y diamantes modernos.", ["Prism Vertex Diamond", "Prism Synapse 140", "HQ Symphony Beach III 1.8", "HONBO Large Delta 65", "Prism Zenith 5"], "Scenic Atlantic shoreline at late afternoon featuring an adult silhouette flying a clean delta kite on a taut white line"],
  ["mejores-cometas-acrobaticas-dos-lineas", C_ACR, "top-ranking", "mejores cometas acrobaticas 2 lineas", "Mejores Cometas Acrobáticas de 2 Líneas: Top Deportivo", "Comparamos las mejores cometas acrobáticas de 2 hilos rígidas y foil para velocidad, precisión y trucos de Prism, HQ y Günther.", ["Prism Jazz 2.0", "Prism Nexus 2.0", "Prism Quantum 2.0", "HQ Yukon II", "Günther Xero Loop 160"], "Dynamic diagonal action photograph of a sleek carbon-framed dual-line sport stunt kite carving a crisp turn against deep cobalt sky"],
  ["mejores-cometas-traccion-power-kites", C_TRA, "top-ranking", "mejores cometas de traccion power kites", "Mejores Cometas de Tracción (Power Kites): Comparativa", "Top power kites de 2, 3 y 4 hilos en Amazon para playa y campo: tracción progresiva, líneas Dyneema y control seguro.", ["HQ Symphony Pro 2.5", "HQ4 Rush Pro 300", "Peter Lynn Uniq Trainer", "Prism Tantrum 250", "HQ4 Alpha 3.5"], "Wide windy beach perspective capturing an inflated colorful ram-air traction foil kite pulling firmly across open golden dunes"],
  ["mejores-cometas-trainer-kitesurf", C_TRA, "top-ranking", "mejores cometas trainer kitesurf", "Mejores Cometas Trainer para Aprender Kitesurf en Tierra", "Guía y ranking de trainer kites con barra y leash de seguridad para dominar la ventana de viento antes de entrar al agua.", ["Peter Lynn Uniq Trainer 2.0", "HQ4 Rush Pro 250", "HQ4 Hydra II 300", "Prism Tantrum 220", "Wolkenstürmer Paraflex Trainer 2.3"], "Crisp low-angle beach shot displaying a trainer power kite bar with safety wrist leash resting on dry sand while the foil flies offshore"],
  ["mejores-cometas-parafoil-sin-varillas", C_GIG, "top-ranking", "mejores cometas parafoil sin varillas", "Mejores Cometas Parafoil sin Varillas: Irrompibles de Playa", "Ranking de cometas blandas tipo parafoil que se inflan con el viento, caben en un bolsillo y resisten caídas en la arena.", ["Prism Bora 7", "Hengda Soft Octopus", "Prism Synapse 140", "Schildkröt Pocket Kite", "In the Breeze Rainbow Parafoil"], "Bright minimalist coastal shot of a compact soft-cell rainbow parafoil kite inflated overhead with zero rigid rods against clear sky"],
  ["mejores-cometas-gigantes-3d-playa", C_GIG, "top-ranking", "mejores cometas gigantes 3d playa", "Mejores Cometas Gigantes y 3D para Playa: Espectáculo Real", "Comparamos cometas gigantes de pulpo, dragón, trilobite, cobra y tiburón con gran presencia visual y vuelo estable en costa.", ["9KM DWLIFE Trilobite 7m", "Hengda Soft Octopus 4m", "WindNSun SuperSize Blue Dragon", "Hengda Cobra Snake 15m", "HONBO Huge Eagle 73"], "Panoramic festival-style coastline view showcasing massive sculptural ripstop fabric kites billowing dramatically in smooth sea wind"],
  ["mejores-cometas-delta-viento-suave", C_GIG, "top-ranking", "mejores cometas delta viento suave", "Mejores Cometas Delta para Viento Suave (Brisa Ligera)", "Top deltas ligeras que despegan desde 5 a 8 km/h en parques interiores y tardes de calma sin necesidad de correr.", ["Prism Zenith 5", "Prism Zenith 7", "Mint's Colorful Life Delta", "HONBO Large Delta", "In the Breeze Delta"], "Serene golden-hour green meadow view showing a large lightweight delta kite climbing effortlessly high above tall grass in light air"],
  ["mejores-cometas-cuatro-lineas-quad", C_ACR, "top-ranking", "mejores cometas cuatro lineas quad", "Mejores Cometas de 4 Líneas (Quad-Line): Control Total", "Las mejores cometas de cuatro hilos para vuelo estático, marcha atrás y precisión: Revolution EXP, Reflex, HQ4 Mojo y Alpha.", ["Revolution EXP", "Revolution Reflex", "HQ4 Mojo", "HQ4 Alpha 2.5", "Peter Lynn Hornet 3.0"], "Sharp side-profile editorial photo of a sleek four-line quad stunt kite hovering perfectly perpendicular just above flat wet shoreline sand"],
  ["mejores-carretes-cometas-rodamientos-freno", C_ACC, "top-ranking", "mejores carretes para cometas rodamientos freno", "Mejores Carretes para Cometas con Rodamientos y Freno", "Comparamos carretes ABS, policarbonato y aluminio CNC con bloqueo antirretorno y guía de hilo de Emma Kites, 9KM y Simxkai.", ["Emma Kites ABS 9.5 inch", "Emma Kites Aluminum CNC Reel", "9KM DWLIFE Ceramic Guide Reel", "Simxkai Locking Kids Reel", "HONBO Winder Spool"], "45-degree studio-natural flat-lay of precision ABS and brushed aluminum kite reels with stainless ball bearings on weathered wooden deck"],
  ["mejores-lineas-hilos-vuelo-cometas", C_ACC, "top-ranking", "mejores lineas hilos cometas", "Mejores Líneas e Hilos para Cometas: Dacron, Dyneema y Kevlar", "Comparativa real de bobinas y juegos de líneas por resistencia (20 a 500 lb) según tamaño de cometa y fuerza del viento.", ["Emma Kites Braided Dacron", "Emma Kites Dyneema Spectra", "Emma Kites Kevlar Line", "9KM DWLIFE UHMWPE Line", "Prism Spectra Line Set"], "Macro shallow depth-of-field photograph displaying neatly wound spools of braided red Dacron, white Dyneema, and yellow Kevlar kite lines"],
  // 4 top-ranking without image
  ["mejores-cometas-viaje-plegables", C_GIG, "top-ranking", "mejores cometas plegables de viaje", "Mejores Cometas de Viaje Plegables para Mochila y Maleta", "Modelos compactos con bolsa de transporte que no superan 40 cm plegados para llevar en avión, trekking o vacaciones en la playa.", ["Prism Stowaway Delta", "Prism Stowaway Diamond", "Prism Bora 2", "Schildkröt Pocket Kite", "Prism Pocket Flyer"]],
  ["mejores-cometas-trucos-freestyle-slackline", C_ACR, "top-ranking", "mejores cometas trucos freestyle", "Mejores Cometas de Trucos Freestyle (Axel, Fade y Backspin)", "Ranking de acrobáticas de carbono para maniobras slackline avanzadas: balance, velocidad de giro y respuesta en brisas medias.", ["Prism Quantum 2.0", "HQ Maestro III", "HQ Jive III", "Revolution Reflex", "Prism 4-D Superlight"]],
  ["mejores-packs-familiares-cometas", C_INF, "top-ranking", "mejores packs familiares cometas", "Mejores Packs Familiares de Cometas (2, 3 y 4 Unidades)", "Comparativa de sets múltiples en Amazon para volar todos a la vez en picnic, playa o cumpleaños infantiles ahorrando dinero.", ["SGftre Delta Three-Pack", "HONBO 3-Pack Family Set", "Hengda 2-Pack Fighter Plane", "JOYIN 3-Pack Easy Flyer"]],
  ["mejores-accesorios-reparacion-cometas", C_DIY, "top-ranking", "mejores kits accesorios reparacion cometas", "Mejores Accesorios y Kits de Reparación de Cometas", "Cintas Ripstop y Tedlar, varillas de carbono, conectores APA, colas tubulares y anemómetros digitales que salvan tu jornada de vuelo.", ["9KM DWLIFE Ripstop Repair Tape", "9KM DWLIFE Carbon Rods", "Prism Tube Tail 20ft", "BTMETER BT-100 Anemometer"]],

  // === 48 SINGLE-PRODUCT (6 WITH IMAGE) ===
  ["prism-synapse-140-analisis-opiniones", C_ACR, "single-product", "prism synapse 140 analisis", "Prism Synapse 140: Análisis, Rango de Viento y Opiniones", "Revisión técnica completa de la Prism Synapse 140 de 2 líneas: velocidad, líneas Dyneema incluidas, puntos fuertes y rivales directos.", ["Prism Synapse 140", "Prism Synapse 170", "HQ Symphony Beach III 1.3"], "Dynamic editorial beach photo of a compact bright blue and crimson frameless dual-line foil stunt kite curving sharply over ocean surf"],
  ["prism-jazz-2-0-cometa-acrobatica-analisis", C_ACR, "single-product", "prism jazz 2.0 analisis", "Prism Jazz 2.0: Análisis Técnico, Pros, Contras y Opiniones", "Todo sobre la cometa acrobática rígida Prism Jazz 2.0: armazón híbrido, rendimiento en 8 a 40 km/h, repuestos y frente a la Nexus 2.0.", ["Prism Jazz 2.0", "Prism Nexus 2.0", "HQ Bebop"], "Crisp low-angle coastal photograph of an agile angular framed dual-line stunt kite darting fast across pale blue morning sky"],
  ["prism-quantum-2-0-analisis-opiniones", C_ACR, "single-product", "prism quantum 2.0 analisis", "Prism Quantum 2.0: Análisis a Fondo para Vuelo Acrobático", "Evaluamos la Prism Quantum 2.0 de 213 cm: construcción en carbono, morro en Kevlar, precisión de trucos y comparativa con HQ Maestro III.", ["Prism Quantum 2.0", "HQ Maestro III", "HQ Yukon II"], "Sharp sunlit close-up of a large wingspan carbon-framed sport kite nose reinforcement and geometric wing panels against soft sky bokeh"],
  ["hq-symphony-beach-iii-1-8-analisis", C_TRA, "single-product", "hq symphony beach iii 1.8 analisis", "HQ Symphony Beach III 1.8: Análisis y Opiniones en Playa", "Probamos la foil deportiva más vendida de Invento HQ en Europa: tracción en viento medio, tejido Ripstop y rivales en Amazon España.", ["HQ Symphony Beach III 1.8", "HQ Symphony Beach III 1.3", "HQ Symphony Pro 2.2"], "Editorial windy seaside shot of a classic rainbow-striped dual-line foil traction kite inflated cleanly above sandy shore"],
  ["peter-lynn-uniq-trainer-analisis-opiniones", C_TRA, "single-product", "peter lynn uniq trainer analisis", "Peter Lynn Uniq Trainer: Análisis de la Cometa Monocapa", "Analizamos la Peter Lynn Uniq Trainer single-skin de 1.5 y 2.0 m: por qué resiste impactos sin reventar celdas y cómo prepara al kitesurf.", ["Peter Lynn Uniq Trainer 1.5", "Peter Lynn Uniq Trainer 2.0", "HQ4 Rush Pro 250"], "Detailed coastal action photo of a sleek single-skin traction trainer kite powered over damp shoreline sand at golden hour"],
  ["mints-colorful-life-delta-rainbow-analisis", C_INF, "single-product", "mints colorful life delta rainbow analisis", "Mint's Colorful Life Delta Rainbow: Análisis y Opiniones", "Revisión honesta de la cometa delta más popular en Amazon: facilidad de despegue en brisa leve, colas incluidas y durabilidad real.", ["Mint's Colorful Life Delta Rainbow", "HONBO Large Delta", "SGftre Delta Three-Pack"], "Warm sunlit family meadow photograph of a vibrant triangular rainbow delta kite trailing long ribbon streamers overhead"],
  // 42 single-product without image
  ["prism-synapse-170-analisis-opiniones", C_ACR, "single-product", "prism synapse 170 analisis", "Prism Synapse 170: Análisis, Tracción y Comparativa", "Evaluación detallada de la foil acrobática Prism Synapse 170: equilibrio entre agilidad y tracción frente a Synapse 140 y 200.", ["Prism Synapse 170", "Prism Synapse 140", "Prism Synapse 200"]],
  ["prism-synapse-200-analisis-opiniones", C_TRA, "single-product", "prism synapse 200 analisis", "Prism Synapse 200: Análisis de Potencia, Viento y Líneas", "Revisión técnica de la mayor de la gama Synapse: fuerza en rachas de 25 km/h, correas de vuelo y cuándo dar el salto a una Tantrum.", ["Prism Synapse 200", "Prism Tantrum 220", "HQ Symphony Beach III 2.2"]],
  ["prism-nexus-2-0-analisis-opiniones", C_ACR, "single-product", "prism nexus 2.0 analisis", "Prism Nexus 2.0: Análisis y Opiniones como 1ª Acrobática", "Estudio completo de la Prism Nexus 2.0 con brida ajustable y armazón de carbono híbrido para aprender giros precisos y viento variado.", ["Prism Nexus 2.0", "Prism Jazz 2.0", "HQ Calypso II"]],
  ["prism-tantrum-220-analisis-opiniones", C_TRA, "single-product", "prism tantrum 220 analisis", "Prism Tantrum 220: Análisis de la Power Kite con Barra", "Análisis técnico de la Prism Tantrum 220 de 2 hilos con barra de control: tracción segura, respuesta y comparativa frente a HQ Rush Pro.", ["Prism Tantrum 220", "Prism Tantrum 250", "HQ4 Rush Pro 250"]],
  ["prism-tantrum-250-analisis-opiniones", C_TRA, "single-product", "prism tantrum 250 analisis", "Prism Tantrum 250: Análisis de Tracción y Control Real", "Todo sobre la potente Prism Tantrum 250 con barra de control de 2 hilos: fuerza real, viento mínimo y qué precauciones exige.", ["Prism Tantrum 250", "HQ4 Rush Pro 300", "Peter Lynn Uniq Trainer 2.0"]],
  ["prism-4-d-superlight-analisis-opiniones", C_ACR, "single-product", "prism 4-d superlight analisis", "Prism 4-D Superlight: Análisis para Viento Casi Cero", "Revisamos la acrobática ultraligera de 45 gramos de Prism: vuelo indoor, brisas mínimas de 2 km/h y cuidado de sus varillas finas.", ["Prism 4-D Superlight", "Prism Micron", "Prism Neutrino"]],
  ["prism-micron-cometa-bolsillo-analisis", C_ACR, "single-product", "prism micron analisis", "Prism Micron: Análisis de la Mini Acrobática de Bolsillo", "Velocidad endiablada y apenas 94 cm de envergadura: opiniones reales de la Prism Micron para rachas fuertes en la playa.", ["Prism Micron", "Prism Neutrino", "Prism Jazz 2.0"]],
  ["prism-neutrino-analisis-opiniones", C_ACR, "single-product", "prism neutrino analisis", "Prism Neutrino: Análisis, Velocidad y Pros/Contras", "Revisión de la acrobática ultrarrápida Prism Neutrino: exige reflejos pero se transporta en cualquier mochila y tolera ráfagas altas.", ["Prism Neutrino", "Prism Micron", "HQ Bebop"]],
  ["prism-vertex-diamond-analisis-opiniones", C_INF, "single-product", "prism vertex diamond analisis", "Prism Vertex Diamond: Análisis del Diamante Moderno", "Evaluamos la Prism Vertex con triple cola y rango de 8 a 40 km/h: por qué supera ampliamente a las cometas diamante económicas.", ["Prism Vertex Diamond", "Prism Stowaway Diamond", "HQ Eddy Rainbow"]],
  ["prism-zenith-5-delta-analisis-opiniones", C_GIG, "single-product", "prism zenith 5 analisis", "Prism Zenith 5: Análisis de la Delta de Gran Rendimiento", "Probamos la Prism Zenith 5 de 1.5 m: estabilidad sobresaliente con brisas débiles, montaje rápido y comparativa con Zenith 7.", ["Prism Zenith 5", "Prism Zenith 7", "Mint's Colorful Life Delta"]],
  ["prism-zenith-7-delta-analisis-opiniones", C_GIG, "single-product", "prism zenith 7 analisis", "Prism Zenith 7: Análisis de la Delta Gigante de 2.1 m", "Análisis técnico de la Prism Zenith 7 para playa y campo abierto: elevación en calma, resistencia de varillas y línea sugerida.", ["Prism Zenith 7", "Prism Zenith 5", "HONBO Large Delta"]],
  ["prism-bora-7-parafoil-analisis-opiniones", C_GIG, "single-product", "prism bora 7 analisis", "Prism Bora 7: Análisis del Parafoil sin Varillas Premium", "Por qué el Prism Bora 7 destaca frente a los parafoils baratos: estabilidad direccional, cola de color y bolsa integrada.", ["Prism Bora 7", "Prism Bora 5", "Prism Bora 2"]],
  ["prism-bora-5-parafoil-analisis-opiniones", C_GIG, "single-product", "prism bora 5 analisis", "Prism Bora 5: Análisis y Opiniones para Familia y Viaje", "Revisión del parafoil intermedio Prism Bora 5: tamaño compacto, tracción moderada ideal para niños mayores y cero roturas.", ["Prism Bora 5", "Prism Bora 7", "Schildkröt Pocket Kite"]],
  ["prism-stowaway-delta-analisis-opiniones", C_INF, "single-product", "prism stowaway delta analisis", "Prism Stowaway Delta: Análisis de la Cometa de Viaje", "Cometa delta plegable a 45 cm diseñada para mochileros: montaje sin pérdida de piezas, estabilidad y frente a la Stowaway Diamond.", ["Prism Stowaway Delta", "Prism Stowaway Diamond", "Prism Pocket Flyer"]],
  ["prism-stowaway-diamond-analisis-opiniones", C_INF, "single-product", "prism stowaway diamond analisis", "Prism Stowaway Diamond: Análisis Compacto para Mochila", "Evaluamos el diamante plegable Prism Stowaway Diamond: ligereza, bolsa integrada y comportamiento real con brisa variable.", ["Prism Stowaway Diamond", "Prism Stowaway Delta", "Prism Vertex Diamond"]],
  ["prism-pocket-flyer-analisis-opiniones", C_GIG, "single-product", "prism pocket flyer analisis", "Prism Pocket Flyer: Análisis del Micro Parafoil de Bolsillo", "Todo sobre la micro cometa sin varillas que cabe en la palma de la mano: cuándo vuela bien y en qué supera a copias económicas.", ["Prism Pocket Flyer", "Schildkröt Pocket Kite", "Prism Bora 2"]],
  ["prism-flip-rotor-analisis-opiniones", C_GIG, "single-product", "prism flip rotor analisis", "Prism Flip Rotor: Análisis de la Cometa Giratoria 3D", "Evaluación de la llamativa cometa cilíndrica giratoria de Prism: física de giro Magnus, viento mínimo y durabilidad en playa.", ["Prism Flip Rotor", "Prism Bora 5", "Premier Kites Box Kite"]],
  ["hq-symphony-beach-iii-1-3-analisis", C_ACR, "single-product", "hq symphony beach iii 1.3 analisis", "HQ Symphony Beach III 1.3: Análisis para Viento Fuerte", "La más pequeña de la gama Symphony Beach III: rápida, divertida para jóvenes y adultos, ideal cuando soplan 20 a 45 km/h.", ["HQ Symphony Beach III 1.3", "HQ Symphony Beach III 1.8", "Prism Synapse 140"]],
  ["hq-symphony-beach-iii-2-2-analisis", C_TRA, "single-product", "hq symphony beach iii 2.2 analisis", "HQ Symphony Beach III 2.2: Análisis de Tracción Deportiva", "Potencia noble de 2.2 m sin vaciar el bolsillo: revisamos velocidad, líneas de serie y si merece el salto a Symphony Pro.", ["HQ Symphony Beach III 2.2", "HQ Symphony Beach III 1.8", "HQ Symphony Pro 2.2"]],
  ["hq-symphony-pro-2-2-analisis", C_TRA, "single-product", "hq symphony pro 2.2 analisis", "HQ Symphony Pro 2.2: Análisis con Líneas Dyneema", "Revisión a fondo de la Symphony Pro 2.2: respuesta más directa que la Beach III gracias a líneas preestiradas de bajo arrastre.", ["HQ Symphony Pro 2.2", "HQ Symphony Pro 2.5", "HQ Symphony Beach III 2.2"]],
  ["hq-symphony-pro-2-5-analisis", C_TRA, "single-product", "hq symphony pro 2.5 analisis", "HQ Symphony Pro 2.5: Análisis de Potencia y Acabados", "Análisis completo de la tope de gama de 2 hilos de HQ: fuerza real en rachas, bolsa de transporte y seguridad para adultos.", ["HQ Symphony Pro 2.5", "Prism Tantrum 250", "Cross Kites Air 2.1"]],
  ["hq4-rush-pro-250-analisis-opiniones", C_TRA, "single-product", "hq4 rush pro 250 analisis", "HQ4 Rush Pro 250: Análisis de Trainer Kite con 3ª Línea", "Revisión de la HQ4 Rush Pro 250 con barra y tercera línea de freno para relanzar solo y aprender control antes del kitesurf.", ["HQ4 Rush Pro 250", "HQ4 Rush Pro 300", "Peter Lynn Uniq Trainer 2.0"]],
  ["hq4-rush-pro-300-analisis-opiniones", C_TRA, "single-product", "hq4 rush pro 300 analisis", "HQ4 Rush Pro 300: Análisis Técnico y Nivel de Tracción", "Evaluamos los 3 metros cuadrados de la HQ4 Rush Pro 300: estabilidad en ventana de viento, barra ergonómica y rango ideal.", ["HQ4 Rush Pro 300", "HQ4 Rush Pro 250", "HQ4 Hydra II 300"]],
  ["hq4-hydra-ii-300-analisis-opiniones", C_TRA, "single-product", "hq4 hydra ii 300 analisis", "HQ4 Hydra II 300: Análisis de Trainer Relanzable en Agua", "Celdas cerradas que flotan y no se inundan: todo sobre la HQ4 Hydra II 300 para entrenar en playa y orilla sin miedo al agua.", ["HQ4 Hydra II 300", "HQ4 Rush Pro 300", "Peter Lynn Uniq Trainer 2.0"]],
  ["hq4-alpha-2-5-analisis-opiniones", C_TRA, "single-product", "hq4 alpha 2.5 analisis", "HQ4 Alpha 2.5: Análisis de Power Kite de 4 Líneas", "Tu primera power kite de cuatro hilos con manijas quad: control de freno, relanzamiento trasero y uso recreativo en buggy o playa.", ["HQ4 Alpha 2.5", "HQ4 Alpha 3.5", "Peter Lynn Hornet 3.0"]],
  ["hq4-mojo-cuatro-lineas-analisis", C_ACR, "single-product", "hq4 mojo 4 lineas analisis", "HQ4 Mojo: Análisis de la Acrobática Quad-Line Económica", "Evaluamos la HQ4 Mojo de 4 hilos: perfecta para dar el salto a vuelo estacionario y marcha atrás sin pagar el precio de Revolution.", ["HQ4 Mojo", "Revolution EXP", "Revolution Reflex"]],
  ["hq-bebop-cometa-acrobatica-analisis", C_ACR, "single-product", "hq bebop analisis", "HQ Bebop: Análisis de la Acrobática de Iniciación Europea", "Superventas en Amazon España para niños mayores y adultos: ligera, fácil de reparar y excelente en vientos de 10 a 35 km/h.", ["HQ Bebop", "HQ Calypso II", "Prism Jazz 2.0"]],
  ["hq-calypso-ii-analisis-opiniones", C_ACR, "single-product", "hq calypso ii analisis", "HQ Calypso II: Análisis de Velocidad y Durabilidad", "Cometa rígida ágil y robusta de Invento HQ para iniciarse en 2 hilos con buena respuesta en giros cerrados.", ["HQ Calypso II", "HQ Bebop", "HQ Limbo II"]],
  ["hq-yukon-ii-analisis-opiniones", C_ACR, "single-product", "hq yukon ii analisis", "HQ Yukon II: Análisis para Vuelo Deportivo y Trucos", "Revisión técnica de la Yukon II de 165 cm: armazón mixto, comportamiento en brisa moderada y frente a Prism Nexus 2.0.", ["HQ Yukon II", "Prism Nexus 2.0", "HQ Jive III"]],
  ["hq-jive-iii-analisis-opiniones", C_ACR, "single-product", "hq jive iii analisis", "HQ Jive III: Análisis de la Freestyle de Entrada en Carbono", "Cometa acrobática pensada para descubrir el Axel, Half-Axel y Stall gracias a su equilibrio y varillas de carbono.", ["HQ Jive III", "HQ Maestro III", "Prism Quantum 2.0"]],
  ["hq-maestro-iii-analisis-opiniones", C_ACR, "single-product", "hq maestro iii analisis", "HQ Maestro III: Análisis Técnico de Alta Precisión", "La veterana deportiva de HQ de 220 cm con peso en cola: suavidad, trucos slackline encadenados y acabados de competición amateur.", ["HQ Maestro III", "Prism Quantum 2.0", "HQ Jive III"]],
  ["peter-lynn-hornet-3-0-analisis", C_TRA, "single-product", "peter lynn hornet 3.0 analisis", "Peter Lynn Hornet 3.0: Análisis de Tracción 4 Líneas", "Cometa foil de 4 hilos con reputación sobresaliente en kite buggy y tracción en playa: frenos suaves y construcción duradera.", ["Peter Lynn Hornet 3.0", "HQ4 Alpha 3.5", "Peter Lynn Uniq Trainer 2.0"]],
  ["peter-lynn-uniq-play-1-5-analisis", C_TRA, "single-product", "peter lynn uniq play 1.5 analisis", "Peter Lynn Uniq Play 1.5: Análisis de 2 Hilos Monocapa", "Cometa divertida e indestructible para familias y adultos que buscan sentir empuje noble sin riesgo de explosión de celdas.", ["Peter Lynn Uniq Play 1.5", "Peter Lynn Uniq Trainer 1.5", "HQ Symphony Beach III 1.3"]],
  ["revolution-exp-cuatro-lineas-analisis", C_ACR, "single-product", "revolution exp analisis", "Revolution EXP: Análisis del Clásico de 4 Líneas", "Por qué la Revolution EXP sigue siendo el estándar para aprender vuelo inverso, hover y vuelos sincronizados en equipo.", ["Revolution EXP", "Revolution Reflex", "HQ4 Mojo"]],
  ["revolution-reflex-analisis-opiniones", C_ACR, "single-product", "revolution reflex analisis", "Revolution Reflex: Análisis del Sistema Auto-Estabilizante", "Probamos el resorte Reflex patentado en la vela: mejora real en viento turbulento y precisión de parada frente a la EXP.", ["Revolution Reflex", "Revolution EXP", "HQ4 Mojo"]],
  ["wolkensturmer-paraflex-basic-1-7-analisis", C_TRA, "single-product", "wolkensturmer paraflex basic 1.7 analisis", "Wolkenstürmer Paraflex Basic 1.7: Análisis y Opiniones", "Foil alemana de 2 hilos muy popular en Amazon España por su sencillez, bolsa compacta y nobleza en playa.", ["Wolkenstürmer Paraflex Basic 1.7", "HQ Symphony Beach III 1.8", "Cross Kites Air 1.8"]],
  ["cross-kites-air-1-8-analisis", C_TRA, "single-product", "cross kites air 1.8 analisis", "Cross Kites Air 1.8: Análisis de Foil Económica de Calidad", "Una de las mejores opciones de iniciación en tracción recreativa: rango amplio de viento y acabados superiores a su precio.", ["Cross Kites Air 1.8", "Cross Kites Air 2.1", "HQ Symphony Beach III 1.8"]],
  ["gunther-xero-loop-160-analisis", C_ACR, "single-product", "gunther xero loop 160 analisis", "Günther Xero Loop 160: Análisis de la Acrobática Alemana", "Revisión de una superventas clásica en Amazon España: poliéster resistente, 160 cm y facilidad para aprender loopings básicos.", ["Günther Xero Loop 160", "Günther Top Loop 130", "Schildkröt Dual Line 1.3"]],
  ["schildkrot-dual-line-1-3-analisis", C_ACR, "single-product", "schildkrot dual line 1.3 analisis", "Schildkröt Dual Line 1.3: Análisis Calidad-Precio", "Cometa acrobática económica de 125 × 55 cm vendida en Amazon España: qué esperar de su vuelo y a qué viento responde mejor.", ["Schildkröt Dual Line 1.3", "HQ Bebop", "Günther Top Loop 130"]],
  ["hengda-soft-octopus-4m-analisis", C_GIG, "single-product", "hengda soft octopus 4m analisis", "Hengda Soft Octopus 4m: Análisis del Pulpo sin Varillas", "Revisamos la cometa pulpo económica más famosa de Amazon: longitud real de tentáculos, viento mínimo y qué línea adicional comprar.", ["Hengda Soft Octopus 4m", "Mint's Colorful Life Giant Octopus", "9KM DWLIFE Trilobite 7m"]],
  ["honbo-huge-eagle-73-analisis", C_GIG, "single-product", "honbo huge eagle 73 analisis", "HONBO Huge Eagle 73: Análisis de la Cometa Águila Gigante", "Evaluamos el águila de 185 cm de envergadura de HONBO: aspecto realista en el cielo, montaje de varillas y resistencia a ráfagas.", ["HONBO Huge Eagle 73", "Jekosen Bald Eagle", "HONBO Large Delta"]],
  ["9km-dwlife-trilobite-7m-analisis", C_GIG, "single-product", "9km dwlife trilobite 7m analisis", "9KM DWLIFE Trilobite 7m: Análisis del Gigante de Playa", "Análisis técnico del trilobite blando de 7 metros: tracción elevada, necesidad de estaca y carrete con freno, y estabilidad costera.", ["9KM DWLIFE Trilobite 7m", "9KM DWLIFE Trilobite 10m", "Hengda Soft Octopus 4m"]],

  // === 30 PRODUCT-TYPE (2 WITH IMAGE) ===
  ["cometas-pulpo-gigantes-sin-varillas", C_GIG, "product-type", "cometas pulpo gigantes sin varillas", "Cometas Pulpo Gigantes sin Varillas: Guía y Mejores Modelos", "Comparamos pulpos de 4 m a 12 m de Hengda, Mint's Colorful Life y 9KM DWLIFE: línea necesaria, tracción y plegado compacto.", ["Hengda Soft Octopus", "Mint's Colorful Life Giant Octopus", "9KM DWLIFE Octopus"], "Vibrant wide beach photo looking upward at a giant colorful frameless octopus kite with long streaming tentacles billowing over blue waves"],
  ["emma-kites-carrete-abs-freno-rodamientos-analisis", C_ACC, "product-type", "carrete abs freno rodamientos cometa emma kites", "Carretes ABS con Freno y Rodamientos Emma Kites: Qué Tamaño Elegir", "Guía práctica de los carretes Emma Kites de 8, 9.5 y 10.6 pulgadas con bloqueo antirretorno y qué longitud de Dacron o Kevlar admiten.", ["Emma Kites ABS 8 inch", "Emma Kites ABS 9.5 inch", "Emma Kites ABS 10.6 inch"], "Tight editorial close-up of a matte black ABS kite reel winder with precision steel ball bearings and locking brake on sandy wooden deck"],
  // 28 product-type without image
  ["cometas-diamante-clasicas-eddy", C_INF, "product-type", "cometas diamante clasicas eddy", "Cometas Diamante Clásicas (Eddy): Mejores Modelos con Cola", "Qué diferencia un diamante económico de uno con triple cola y varillas de fibra de vidrio: Prism Vertex, HQ Eddy y Emma Kites Mr. Fox.", ["Prism Vertex Diamond", "HQ Eddy Rainbow", "Emma Kites Mr. Fox Diamond"]],
  ["cometas-mariposa-infantiles", C_INF, "product-type", "cometas mariposa para ninos", "Cometas Mariposa para Niños: Estables y Fáciles de Montar", "Selección de cometas mariposa con varillas flexibles y colas dobles para niños de 4 a 9 años en parques y tardes familiares.", ["HONBO Butterfly", "Mint's Colorful Life Butterfly", "Jekosen Butterfly", "Günther Butterfly"]],
  ["cometas-avion-caza-infantiles", C_INF, "product-type", "cometas avion caza ninos", "Cometas de Avión y Caza para Niños: Modelos Resistentes", "Comparamos deltas con silueta de avión de combate de HONBO y Hengda: facilidad de vuelo, montaje de aletas y colas largas.", ["HONBO Fighter Plane 58", "Hengda Fighter Jet 2-Pack", "HONBO Airplane Jet"]],
  ["cometas-dragon-3d-gigantes", C_GIG, "product-type", "cometas dragon 3d gigantes", "Cometas Dragón 3D Gigantes: Mejores Opciones en Amazon", "Dragones articulados y con cola de fuego para costa y campo: WindNSun SuperSize Blue Dragon, HONBO Dragon y YongnKids.", ["WindNSun SuperSize Blue Dragon", "HONBO Dragon Kite", "YongnKids Dragon"]],
  ["cometas-serpiente-cobra-largas", C_GIG, "product-type", "cometas serpiente cobra cola larga", "Cometas Serpiente y Cobra de Cola Larga: Modelos Reales", "Comparativa de cobras gigantes de 10 a 15 m que crean efecto visual ondulante con mínima dificultad de despegue.", ["Hengda Cobra Snake 15m", "9KM DWLIFE Snake Kite", "HONBO Long Tail Snake"]],
  ["cometas-tiburon-orca-delfin-3d", C_GIG, "product-type", "cometas tiburon orca delfin 3d", "Cometas de Tiburón, Orca y Delfín 3D para la Playa", "Modelos marinos sin varillas e híbridos de gran tamaño para volar en familia sobre la orilla con brisa constante.", ["Hengda 3D Orca Kite", "HONBO Large Shark Kite", "Premier Kites Shark 21ft"]],
  ["cometas-aguila-pajaro-realistas", C_GIG, "product-type", "cometas aguila pajaro realistas", "Cometas Águila y Pájaros Realistas: Gran Envergadura", "Comparamos águilas calvas de tela Ripstop que incluso se usan en huertos o para espectáculo en playa: HONBO y Jekosen.", ["HONBO Huge Eagle 73", "Jekosen Bald Eagle", "Hengda Large Eagle"]],
  ["cometas-diy-colorear-ninos", C_INF, "product-type", "cometas para colorear pintar ninos diy", "Cometas para Colorear y Pintar con Niños: Kits Creativos", "Los mejores kits blancos con rotuladores incluidos (4M, Premier Kites y Mint's DIY) para manualidades escolares que sí vuelan bien.", ["4M Design Your Own Kite", "Premier Kites Unicorn Coloring", "Mint's Colorful Life DIY"]],
  ["cometas-menores-20-euros-dolares", C_INF, "product-type", "cometas baratas menos de 20 euros dolares", "Cometas Buenas por Menos de 20 €/$: Selección Real", "Modelos económicos con tela Ripstop y varillas decentes que realmente se elevan con brisa ligera sin romperse el primer día.", ["Mint's Colorful Life Delta", "Hengda Soft Octopus", "HONBO Butterfly", "Schildkröt Pocket Kite"]],
  ["cometas-bolsillo-ultracompactas", C_GIG, "product-type", "cometas de bolsillo ultracompactas", "Cometas de Bolsillo sin Varillas: Comparativa Ultracompacta", "Modelos de menos de 200 gramos que caben en un bolsillo del pantalón o guantera: Schildkröt Pocket, Prism Pocket Flyer y Bora 2.", ["Schildkröt Pocket Kite", "Prism Pocket Flyer", "Prism Bora 2"]],
  ["cometas-caja-celulares-box-kite", C_GIG, "product-type", "cometas de caja celulares box kite", "Cometas de Caja (Box Kites) y Celulares: Estabilidad Pura", "Por qué la geometría celular y delta-box soporta vientos más altos y cómo elegir modelos de Premier Kites e In the Breeze.", ["Premier Kites Box Kite", "In the Breeze Cellular Kite", "HQ Box Kite"]],
  ["cometas-rokkaku-japonesas-amazon", C_GIG, "product-type", "cometas rokkaku japonesas", "Cometas Rokkaku Japonesas: Estables para Brisas y KAP", "Comparativa de Rokkaku hexagonales plegables ideales por su elevación vertical para fotografía aérea y exhibiciones.", ["Premier Kites Rokkaku", "In the Breeze Rokkaku", "9KM DWLIFE Rokkaku"]],
  ["cometas-single-skin-monocapa", C_TRA, "product-type", "cometas single skin monocapa", "Cometas Single-Skin (Monocapa): Ventajas y Mejores Modelos", "Por qué las trainer y power kites de una sola capa no explotan al impactar, pesan la mitad y despegan con menos viento.", ["Peter Lynn Uniq Play 1.5", "Peter Lynn Uniq Trainer 2.0", "Cross Kites Quattro"]],
  ["cometas-water-relaunchable-celdas-cerradas", C_TRA, "product-type", "cometas celdas cerradas agua kitesurf", "Cometas de Celdas Cerradas Relanzables en Agua", "Modelos cerrados tipo foil con válvulas antirretorno para entrenar en la orilla del mar sin arriesgarse a inundar las celdas.", ["HQ4 Hydra II 300", "HQ4 Hydra II 350", "Peter Lynn Uniq Trainer"]],
  ["cometas-acrobaticas-ultraligeras-ul-sul", C_ACR, "product-type", "cometas acrobaticas ultraligeras viento suave", "Cometas Acrobáticas Ultraligeras (UL / SUL) para Poca Brisa", "Modelos ligeros para parques urbanos y tardes de 3 a 10 km/h: carbono fino, velas Icarex y respuesta sin esfuerzo.", ["Prism 4-D Superlight", "HQ Jive III", "Prism Quantum 2.0"]],
  ["cometas-acrobaticas-rapidas-speed-kites", C_ACR, "product-type", "cometas acrobaticas rapidas speed", "Cometas Acrobáticas Rápidas (Speed Kites): Adrenalina Pura", "Cometas de pequeño tamaño y gran velocidad de paso en la ventana de viento para pilotos con buenos reflejos.", ["Prism Micron", "Prism Neutrino", "HQ Calypso II", "Prism Jazz 2.0"]],
  ["carretes-aluminio-cnc-cometas-gigantes", C_ACC, "product-type", "carrete aluminio cnc cometa gigante", "Carretes de Aluminio CNC para Cometas Gigantes y Alta Tracción", "Rodamientos sellados, freno de disco o carraca y guías rotativas para soportar cargas superiores a 150 lb sin deformarse.", ["Emma Kites Aluminum CNC 10.6", "9KM DWLIFE Metal Kite Reel", "Emma Kites Alloy Winder"]],
  ["carretes-infantiles-bloqueo-seguridad", C_ACC, "product-type", "carrete cometa ninos bloqueo seguridad", "Carretes Infantiles con Bloqueo de Seguridad: Fáciles de Sujetar", "Bobinas ergonómicas de 6 a 7 pulgadas con seguro contra retroceso para evitar cortes o quemaduras en manos pequeñas.", ["Simxkai Locking Kids Reel", "In the Breeze Kite Spool", "HONBO 7 inch Reel"]],
  ["lineas-dacron-trenzadas-1-hilo", C_ACC, "product-type", "linea dacron cometa 1 hilo", "Líneas de Dacron Trenzado (50 a 300 lb): Para Qué Cometas Valen", "Ventajas del Dacron clásico con ligera elasticidad amortiguadora para cometas delta, diamantes, pulpos y gigantes de un hilo.", ["Emma Kites Braided Dacron 100lb", "9KM DWLIFE Dacron 150lb", "Premier Kites Dacron 50lb"]],
  ["lineas-dyneema-spectra-2-4-hilos", C_ACC, "product-type", "lineas dyneema spectra cometas acrobaticas", "Juegos de Líneas Dyneema y Spectra para 2 y 4 Hilos", "Estiramiento casi nulo y diámetro ultrafino para pilotaje acrobático preciso y tracción sin efecto goma en juegos emparejados.", ["Emma Kites Dyneema 150lb", "Prism Spectra Line Set", "9KM DWLIFE UHMWPE Set"]],
  ["lineas-kevlar-alta-resistencia-calor", C_ACC, "product-type", "linea kevlar cometas resistencia", "Líneas de Kevlar para Cometas: Alta Resistencia y Cuidados", "Cuándo conviene elegir Kevlar frente a Dyneema o Dacron, riesgos por fricción/corte y mejores bobinas en Amazon.", ["Emma Kites Kevlar 200lb", "9KM DWLIFE Kevlar 100lb", "Emma Kites Kevlar 300lb"]],
  ["barras-control-2-3-4-lineas-leash", C_ACC, "product-type", "barra control cometa 2 4 lineas leash", "Barras de Control y Safety Leash para 2, 3 y 4 Líneas", "Comparamos barras acolchadas con suelta rápida y leash de muñeca frente a manijas clásicas para power kites y trainer.", ["9KM DWLIFE 2-Line Bar", "9KM DWLIFE 4-Line Control Bar", "HQ4 Control Bar"]],
  ["manijas-correas-padded-straps-quad", C_ACC, "product-type", "manijas correas acolchadas cometa quad", "Manijas Quad-Line y Correas Acolchadas (Wrist Straps)", "Comparativa de manijas curvadas de aluminio/carbono para 4 hilos y correas de muñeca acolchadas para acrobáticas de 2 líneas.", ["Prism Flight Straps", "Revolution Handles", "9KM DWLIFE Quad Handles"]],
  ["colas-tubulares-adornos-line-laundry", C_ACC, "product-type", "colas tubulares adornos linea cometa", "Colas Tubulares (Tube Tails) y Adornos de Línea (Line Laundry)", "Manga de viento, turbinas, serpientes giratorias y colas Prism de 6 a 22 m para estabilizar cometas y lucir más en el cielo.", ["Prism Tube Tail 20ft", "Prism Tube Tail 75ft", "9KM DWLIFE 48-Holes Snake Laundry"]],
  ["anemometros-digitales-medir-viento", C_ACC, "product-type", "anemometro digital medir viento cometas", "Anemómetros Digitales de Bolsillo para Medir el Viento Exacto", "Cómo elegir un anemómetro fiable (km/h, nudos, mph y Beaufort) antes de sacar tu cometa acrobática o de tracción.", ["BTMETER BT-100", "HoldPeak HP-866B", "Kestrel 1000"]],
  ["varillas-fibra-carbono-vidrio-cometas", C_DIY, "product-type", "varillas fibra carbono vidrio cometas", "Varillas y Tubos de Fibra de Carbono vs Vidrio para Cometas", "Medidas estándar (3 mm a 8 mm), pultruido frente a enrollado y kits de repuesto 9KM DWLIFE para reparar o fabricar tu propia cometa.", ["9KM DWLIFE Carbon Tubes", "9KM DWLIFE Fiberglass Rods"]],
  ["telas-ripstop-nylon-poliester-icarex", C_DIY, "product-type", "tela ripstop nylon icarex pc31 cometas", "Telas Ripstop Nylon 40D, Poliéster e Icarex PC31 para Velas", "Guía de gramajes, impermeabilidad y elongación de tejidos profesionales para coser o parchear cometas de alta precisión.", ["9KM DWLIFE 40D Ripstop Nylon", "9KM DWLIFE Icarex PC31"]],
  ["cintas-reparacion-tedlar-ripstop-pegamentos", C_DIY, "product-type", "cinta reparacion ripstop tedlar cometas", "Cintas de Reparación Tedlar, Ripstop y Conectores APA", "Qué parche usar según si la vela es poliéster, nylon o mylar, además de kits de topes, crucetas y conectores T en Amazon.", ["9KM DWLIFE Ripstop Tape", "Gear Aid Tenacious Tape", "9KM DWLIFE APA Connectors"]],

  // === 12 BRAND (0 WITH IMAGE) ===
  ["mejores-cometas-prism-kite-technology", C_ACR, "brand", "mejores cometas prism kite technology", "Mejores Cometas Prism Kite Technology: Gama Completa", "Recorrido por toda la familia Prism en Amazon: desde Vertex, Bora y Zenith hasta Synapse, Jazz, Nexus, Quantum, Tantrum y 4-D.", ["Prism Synapse 140", "Prism Jazz 2.0", "Prism Quantum 2.0", "Prism Vertex", "Prism Tantrum 250"]],
  ["mejores-cometas-invento-hq-hq4", C_TRA, "brand", "mejores cometas invento hq hq4", "Mejores Cometas Invento HQ y HQ4: Comparativa de Modelos", "La marca alemana líder en Europa: diferencias entre Symphony Beach III, Symphony Pro, Rush Pro, Hydra, Alpha, Mojo, Bebop y Maestro.", ["HQ Symphony Beach III 1.8", "HQ Symphony Pro 2.5", "HQ4 Rush Pro 300", "HQ4 Mojo", "HQ Maestro III"]],
  ["mejores-cometas-peter-lynn", C_TRA, "brand", "mejores cometas peter lynn", "Mejores Cometas Peter Lynn: Uniq, Hype y Hornet", "Análisis de la ingeniería neozelandesa en tracción recreativa, trainer monocapa y quad-line para buggy o landboard.", ["Peter Lynn Uniq Play", "Peter Lynn Uniq Trainer", "Peter Lynn Hornet 3.0", "Peter Lynn Hype"]],
  ["mejores-cometas-mints-colorful-life", C_INF, "brand", "mejores cometas mints colorful life", "Mejores Cometas Mint's Colorful Life: Modelos Estrella", "Por qué Mint's lidera las ventas recreativas en Amazon USA: comparamos Delta Rainbow, pulpo gigante, mariposas y dragones.", ["Mint's Colorful Life Delta", "Mint's Giant Octopus", "Mint's Butterfly"]],
  ["mejores-cometas-honbo", C_INF, "brand", "mejores cometas honbo", "Mejores Cometas HONBO: Deltas, Águilas, Tiburones y Packs", "Catálogo analizado de HONBO para niños y adultos principiantes: qué modelos ofrecen mejor tela Ripstop y cuáles convienen en pack.", ["HONBO Large Delta", "HONBO Huge Eagle 73", "HONBO Fighter Plane", "HONBO 3-Pack"]],
  ["mejores-cometas-hengda-kite", C_GIG, "brand", "mejores cometas hengda kite", "Mejores Cometas Hengda Kite: Pulpos, Cobras y 3D", "Selección de los modelos más vistosos de Hengda en Amazon con sus puntos fuertes, viento mínimo y líneas de reemplazo recomendadas.", ["Hengda Soft Octopus", "Hengda Cobra Snake 15m", "Hengda 3D Orca"]],
  ["mejores-accesorios-emma-kites", C_ACC, "brand", "mejores productos emma kites carretes lineas", "Mejores Carretes y Líneas Emma Kites: Guía de Compra", "Análisis del catálogo técnico de Emma Kites: carretes ABS y aluminio CNC, líneas Dacron, Dyneema, Kevlar y cometas infantiles.", ["Emma Kites ABS Reel", "Emma Kites Dacron", "Emma Kites Dyneema", "Emma Kites Kevlar"]],
  ["mejores-productos-9km-dwlife", C_DIY, "brand", "mejores cometas repuestos 9km dwlife", "Mejores Cometas, Carretes y Materiales 9KM DWLIFE", "Desde el trilobite de 7 metros y barras de control hasta varillas de carbono, tela Icarex PC31 y conectores de taller.", ["9KM DWLIFE Trilobite 7m", "9KM DWLIFE Carbon Rods", "9KM DWLIFE Icarex PC31"]],
  ["mejores-cometas-revolution-quad", C_ACR, "brand", "mejores cometas revolution quad", "Mejores Cometas Revolution (4 Líneas): EXP vs Reflex vs XX", "Guía de la gama oficial Revolution para pilotos quad-line que buscan vuelo estacionario, precisión milimétrica y vuelos en equipo.", ["Revolution EXP", "Revolution Reflex", "Revolution Supersonic"]],
  ["mejores-cometas-gunther-schildkrot", C_INF, "brand", "mejores cometas gunther schildkrot", "Mejores Cometas Günther y Schildkröt en Amazon España", "Comparativa de dos marcas europeas clásicas muy presentes en tiendas y Amazon ES para niños y principiantes en 2 hilos.", ["Günther Xero Loop 160", "Günther Top Loop 130", "Schildkröt Dual Line 1.3", "Schildkröt Pocket Kite"]],
  ["mejores-cometas-premier-in-the-breeze", C_GIG, "brand", "mejores cometas premier kites in the breeze", "Mejores Cometas Premier Kites e In the Breeze", "Especialistas norteamericanos en diseños celulares, Rokkaku, parafoils coloridos, bobinas resistentes y accesorios de exhibición.", ["Premier Kites Box Kite", "Premier Kites Rokkaku", "In the Breeze Rainbow Parafoil"]],
  ["mejores-cometas-wolkensturmer-cross-kites", C_TRA, "brand", "mejores cometas wolkensturmer cross kites", "Mejores Cometas Wolkenstürmer y Cross Kites", "Alternativas europeas de gran relación calidad-precio a Invento HQ en foils de tracción, trainer kites y modelos de playa.", ["Wolkenstürmer Paraflex 1.7", "Cross Kites Air 1.8", "Cross Kites Quattro"]],

  // === 14 VS-COMPARISON (0 WITH IMAGE) ===
  ["prism-synapse-140-vs-170-comparativa", C_ACR, "vs-comparison", "prism synapse 140 vs 170", "Prism Synapse 140 vs 170: Diferencias y Cuál Elegir", "Duelo directo entre las dos tallas más buscadas de Prism Synapse: velocidad, tracción en 25 km/h y cuál conviene a tu peso.", ["Prism Synapse 140", "Prism Synapse 170"]],
  ["prism-synapse-140-vs-hq-symphony-beach-iii-1-8", C_ACR, "vs-comparison", "prism synapse 140 vs hq symphony beach iii 1.8", "Prism Synapse 140 vs HQ Symphony Beach III 1.8", "Las dos foils acrobáticas de iniciación más vendidas en Amazon USA y España frente a frente en rango de viento, líneas y durabilidad.", ["Prism Synapse 140", "HQ Symphony Beach III 1.8"]],
  ["prism-jazz-2-0-vs-nexus-2-0", C_ACR, "vs-comparison", "prism jazz 2.0 vs nexus 2.0", "Prism Jazz 2.0 vs Prism Nexus 2.0: Comparativa Real", "Comparamos tamaño, velocidad de giro, tracción, resistencia a impactos y precio entre las dos acrobáticas de entrada de Prism.", ["Prism Jazz 2.0", "Prism Nexus 2.0"]],
  ["prism-nexus-2-0-vs-quantum-2-0", C_ACR, "vs-comparison", "prism nexus 2.0 vs quantum 2.0", "Prism Nexus 2.0 vs Quantum 2.0: ¿Merece el Salto?", "Análisis cara a cara entre la polivalente Nexus 2.0 y la más grande Quantum 2.0 para pilotos que buscan trucos y precisión.", ["Prism Nexus 2.0", "Prism Quantum 2.0"]],
  ["prism-quantum-2-0-vs-hq-maestro-iii", C_ACR, "vs-comparison", "prism quantum 2.0 vs hq maestro iii", "Prism Quantum 2.0 vs HQ Maestro III: Duelo de Carbono", "Dos acrobáticas de más de 2 metros cara a cara en capacidad freestyle, rango de brisa, calidad de líneas y repuestos.", ["Prism Quantum 2.0", "HQ Maestro III"]],
  ["hq-symphony-beach-iii-vs-symphony-pro", C_TRA, "vs-comparison", "hq symphony beach iii vs pro", "HQ Symphony Beach III vs Symphony Pro: ¿Cuál Comprar?", "Diferencias reales en líneas (poliéster vs Dyneema), respuesta en giros, tracción y si compensa pagar la diferencia de precio.", ["HQ Symphony Beach III 2.2", "HQ Symphony Pro 2.2"]],
  ["prism-tantrum-250-vs-hq4-rush-pro-300", C_TRA, "vs-comparison", "prism tantrum 250 vs hq4 rush pro 300", "Prism Tantrum 250 vs HQ4 Rush Pro 300: Comparativa Trainer", "Enfrentamiento de dos trainer kites con barra muy populares: 2 hilos vs 3ª línea de freno, potencia y facilidad de relanzamiento.", ["Prism Tantrum 250", "HQ4 Rush Pro 300"]],
  ["peter-lynn-uniq-trainer-vs-hq4-hydra-ii", C_TRA, "vs-comparison", "peter lynn uniq trainer vs hq4 hydra ii", "Peter Lynn Uniq Trainer vs HQ4 Hydra II 300", "Monocapa indestructible frente a celdas cerradas relanzables en agua: qué trainer te prepara mejor para el kitesurf.", ["Peter Lynn Uniq Trainer 2.0", "HQ4 Hydra II 300"]],
  ["revolution-exp-vs-hq4-mojo", C_ACR, "vs-comparison", "revolution exp vs hq4 mojo", "Revolution EXP vs HQ4 Mojo: Duelo de 4 Líneas", "Comparamos el icono americano de quad-line frente a la alternativa económica europea de HQ4 para decidir con datos claros.", ["Revolution EXP", "HQ4 Mojo"]],
  ["mints-delta-vs-honbo-large-delta", C_INF, "vs-comparison", "mints colorful life delta vs honbo delta", "Mint's Colorful Life Delta vs HONBO Large Delta", "Las dos cometas familiares de una línea más vendidas en Amazon comparadas en elevación con brisa suave, varillas y bobina incluida.", ["Mint's Colorful Life Delta", "HONBO Large Delta"]],
  ["prism-vertex-vs-mints-delta", C_INF, "vs-comparison", "prism vertex vs mints colorful life delta", "Prism Vertex Diamond vs Mint's Colorful Life Delta", "Diamante premium con triple cola frente a delta económica familiar: cuál resiste mejor el viento de playa y cuál es más fácil.", ["Prism Vertex Diamond", "Mint's Colorful Life Delta"]],
  ["prism-bora-7-vs-hengda-octopus", C_GIG, "vs-comparison", "prism bora 7 vs hengda octopus", "Prism Bora 7 vs Hengda Soft Octopus: Parafoils de Playa", "Estabilidad compacta de precisión frente a espectáculo visual con tentáculos gigantes: dos cometas sin varillas analizadas.", ["Prism Bora 7", "Hengda Soft Octopus"]],
  ["linea-dyneema-vs-dacron-vs-kevlar", C_ACC, "vs-comparison", "dyneema vs dacron vs kevlar cometas", "Dyneema vs Dacron vs Kevlar en Cometas: Comparativa Técnica", "Tabla de estiramiento, resistencia a la abrasión, temperatura de fricción y diámetro para saber qué hilo comprar en cada modalidad.", ["Emma Kites Dyneema", "Emma Kites Dacron", "Emma Kites Kevlar"]],
  ["carrete-abs-vs-aluminio-cnc", C_ACC, "vs-comparison", "carrete abs vs aluminio cnc cometas", "Carrete ABS con Freno vs Aluminio CNC: ¿Cuál Necesitas?", "Peso, durabilidad con salitre marino, suavidad de rodamientos y precio comparados para cometas de 1 hilo pequeñas y gigantes.", ["Emma Kites ABS Reel", "Emma Kites Aluminum CNC Reel"]],
];

/**
 * 140 Informational Articles (Trends, DIY, Flight Techniques, Aerodynamics, Repair, Knots, Safety, Festivals)
 * ZERO regional duplicates (cometa/papalote/barrilete/volantín unified naturally).
 */
const INFO_RAW = [
  // C_INF (23)
  ["como-volar-cometa-primera-vez-paso-a-paso", C_INF, "como volar una cometa paso a paso", "Cómo Volar una Cometa por Primera Vez Paso a Paso"],
  ["mejor-edad-cometa-ninos-seguridad", C_INF, "edad recomendada cometa ninos", "A Qué Edad Pueden Volar una Cometa los Niños con Seguridad"],
  ["como-lanzar-cometa-sin-correr", C_INF, "lanzar cometa sin correr", "Cómo Lanzar una Cometa sin Correr Usando la Tensión del Viento"],
  ["por-que-mi-cometa-da-vueltas-y-cae", C_INF, "por que mi cometa da vueltas y cae", "Por Qué Mi Cometa Da Vueltas, Se Inclina o Cae en Picado"],
  ["como-equilibrar-cola-cometa-estabilidad", C_INF, "cola cometa estabilidad largo", "Cuánto Debe Medir la Cola de una Cometa para Vuelo Estable"],
  ["cometa-delta-vs-diamante-diferencias", C_INF, "cometa delta vs diamante", "Cometa Delta vs Diamante: Diferencias Reales en Viento y Facilidad"],
  ["nombres-cometa-espana-latinoamerica", C_INF, "nombres cometa papalote barrilete volantin", "Cometa, Papalote, Barrilete o Volantín: Nombres en Todo el Mundo Hispano"],
  ["beneficios-psicomotores-volar-cometas-ninos", C_INF, "beneficios volar cometas ninos", "Beneficios Educativos y Psicomotores de Volar Cometas con Niños"],
  ["errores-principiantes-al-volar-cometa", C_INF, "errores comunes volar cometa", "Los 9 Errores Más Comunes al Volar una Cometa y Cómo Evitarlos"],
  ["mejores-lugares-abiertos-volar-cometa-sin-turbulencia", C_INF, "donde volar cometa sin turbulencias", "Dónde Volar una Cometa: Regla 7x de Obstáculos y Turbulencias"],
  ["que-hacer-cuando-no-hay-viento-cometa", C_INF, "volar cometa poco viento", "Qué Hacer si Hay Poco Viento: Trucos para Elevar tu Cometa"],
  ["como-recoger-cometa-viento-fuerte-sin-quemaduras", C_INF, "bajar cometa con mucho viento", "Cómo Bajar una Cometa en Viento Fuerte sin Quemarte las Manos"],
  ["como-desenredar-hilo-cometa-rapido", C_INF, "como desenredar hilo cometa", "Cómo Desenredar el Hilo y la Brida de una Cometa sin Cortar Nada"],
  ["seguridad-cables-electricos-tormentas-cometas", C_INF, "seguridad volar cometas cables electricos", "Seguridad al Volar Cometas: Cables Eléctricos, Tormentas y Playas"],
  ["volar-cometa-en-la-playa-brisa-marina", C_INF, "volar cometa en la playa brisa", "Cómo Aprovechar la Brisa Marina para Volar Cometas en la Playa"],
  ["diferencia-cometa-una-dos-cuatro-lineas", C_INF, "diferencia cometa 1 2 4 lineas", "Diferencia Entre Cometas de 1, 2 y 4 Líneas: Cuál Aprender Primero"],
  ["que-hacer-si-cometa-cae-al-agua", C_INF, "cometa cae al agua que hacer", "Qué Hacer si Tu Cometa Cae al Agua de Mar y Cómo Enjuagarla"],
  ["como-montar-cometa-delta-paso-a-paso", C_INF, "como armar cometa delta", "Cómo Armar una Cometa Delta Correctamente: Varilla Central y Spreader"],
  ["como-volar-dos-cometas-juntas-sin-enredar", C_INF, "volar varias cometas juntas", "Cómo Volar Varias Cometas a la Vez en Familia sin Cruzar Líneas"],
  ["actividades-aire-libre-primavera-verano-cometas", C_INF, "juegos cometa playa parque familia", "Juegos y Retos Familiares con Cometas para Playa y Parque"],
  ["como-guardar-transportar-cometa-sin-doblar", C_INF, "como guardar cometa varillas", "Cómo Doblar, Enrollar y Guardar una Cometa para Que Dure Años"],
  ["cuando-volar-cometa-mejor-hora-dia", C_INF, "mejor hora del dia volar cometa", "Cuál es la Mejor Hora del Día para Volar Cometas (Térmicas y Calma)"],
  ["mitos-cometa-correr-contra-el-viento", C_INF, "hay que correr para volar cometa", "¿Hace Falta Correr para Volar una Cometa? Física del Despegue"],

  // C_ACR (24)
  ["ventana-de-viento-cometas-acrobaticas", C_ACR, "ventana de viento cometa acrobatica", "Ventana de Viento Explicada: Zona de Potencia, Borde y Cenit"],
  ["como-volar-cometa-acrobatica-dos-lineas", C_ACR, "como volar cometa acrobatica 2 lineas", "Cómo Volar una Cometa Acrobática de 2 Líneas: Guía de Iniciación"],
  ["despegue-aterrizaje-en-solitario-2-lineas", C_ACR, "despegar cometa acrobatica solo", "Cómo Despegar y Aterrizar una Cometa Acrobática en Solitario"],
  ["como-hacer-el-ocho-infinito-cometa", C_ACR, "figura ocho cometa acrobatica", "Cómo Trazar la Figura del Ocho Horizontal y Vertical con Precisión"],
  ["truco-stall-parada-cometa-acrobatica", C_ACR, "como hacer stall cometa acrobatica", "Cómo Hacer un Stall (Parada en el Aire) con Cometa de 2 Hilos"],
  ["truco-axel-cometa-acrobatica", C_ACR, "como hacer axel cometa acrobatica", "Cómo Hacer el Truco Axel Paso a Paso con Línea Floja (Slackline)"],
  ["truco-half-axel-cascade-cometa", C_ACR, "half axel cascade cometa", "Cómo Encadenar Half-Axel y Cascade en Vuelo Freestyle"],
  ["truco-fade-cometa-acrobatica", C_ACR, "truco fade cometa acrobatica", "Cómo Entrar y Mantener un Fade Boca Arriba con Tu Acrobática"],
  ["truco-backspin-cometa-acrobatica", C_ACR, "truco backspin cometa acrobatica", "Guía del Backspin: Cómo Ejecutar Giros Horizontales desde el Fade"],
  ["truco-turtle-lazy-susan-cometa", C_ACR, "turtle lazy susan cometa", "Cómo Hacer Turtle y Lazy Susan con una Cometa Acrobática"],
  ["truco-two-point-landing-cometa", C_ACR, "two point landing cometa", "Cómo Lograr un Aterrizaje de Dos Puntos (Two-Point Landing)"],
  ["truco-slide-deslizamiento-lateral-cometa", C_ACR, "side slide cometa acrobatica", "Cómo Hacer un Side Slide o Deslizamiento Lateral Limpio"],
  ["como-recuperar-cometa-acrobatica-lineas-cruzadas", C_ACR, "lineas torcidas cometa acrobatica", "Cuántas Vueltas Soportan 2 Líneas Cruzadas y Cómo Destorcerlas"],
  ["como-ajustar-brida-cometa-acrobatica", C_ACR, "ajustar brida cometa acrobatica", "Cómo Ajustar la Brida de 3 Puntos Según la Intensidad del Viento"],
  ["que-son-standoffs-y-whiskers-cometa", C_ACR, "standoffs whiskers cometa", "Qué Son los Standoffs y Whiskers y Cómo Cambian el Vuelo"],
  ["cometa-acrobatica-rigida-vs-foil", C_ACR, "cometa acrobatica rigida vs foil", "Cometa Acrobática Rígida (Varillas) vs Foil Blanda: Cuál Conviene"],
  ["como-empezar-cometa-cuatro-lineas-quad", C_ACR, "como volar cometa 4 lineas quad", "Cómo Volar una Cometa de 4 Líneas (Quad-Line): Primeros Pasos"],
  ["hover-vuelo-estatico-cometa-cuatro-lineas", C_ACR, "hover vuelo estatico 4 lineas", "Cómo Dominar el Hover y el Vuelo Marcha Atrás en 4 Hilos"],
  ["vuelo-sincronizado-equipos-ballet-cometas", C_ACR, "vuelo sincronizado equipo cometas", "Vuelo en Equipo y Ballet Acrobático con Cometas: Rutinas Básicas"],
  ["como-hacer-vuelo-indoor-sin-viento", C_ACR, "volar cometa indoor sin viento", "Vuelo Indoor (Cometas de Interior): Técnica de Paso Atrás y Materiales"],
  ["diferencia-precision-vs-freestyle-stunt-kites", C_ACR, "precision vs freestyle cometa", "Precisión vs Freestyle (Slackline): Qué Geometría de Vela Elegir"],
  ["longitud-ideal-lineas-acrobaticas", C_ACR, "largo ideal lineas cometa acrobatica", "¿Líneas de 18 m, 25 m o 35 m? Cómo Cambia la Ventana Acrobática"],
  ["por-que-zumba-mi-cometa-acrobatica", C_ACR, "por que vibra zumba cometa", "Por Qué Vibra o Zumba el Borde de Fuga de una Cometa y Cómo Silenciarlo"],
  ["ejercicios-coordinacion-primeros-30-minutos-2-lineas", C_ACR, "practicar cometa dos lineas", "Rutina de 30 Minutos para Dominar una Cometa de 2 Hilos sin Estrellarla"],

  // C_TRA (23)
  ["guia-iniciacion-power-kiting-traccion", C_TRA, "iniciacion power kiting cometa traccion", "Iniciación al Power Kiting: Qué Esperar de tu Primera Cometa de Tracción"],
  ["como-elegir-tamano-cometa-traccion-peso-viento", C_TRA, "tamano cometa traccion peso viento", "Cómo Calcular los Metros Cuadrados de una Power Kite Según Peso y Viento"],
  ["kitesurf-para-principiantes-cuanto-sirve-trainer", C_TRA, "trainer kite antes de kitesurf", "Cuánto Ayuda Practicar con una Trainer Kite Antes del Curso de Kitesurf"],
  ["barra-control-vs-manijas-quad-power-kite", C_TRA, "barra vs manijas power kite", "Barra de Control vs Manijas Quad en Power Kites: Ventajas y Riesgos"],
  ["como-usar-safety-leash-cometa-traccion", C_TRA, "safety leash cometa traccion", "Cómo Funciona el Safety Leash (Suelta Rápida) en Cometas de Tracción"],
  ["como-relanzar-power-kite-boca-abajo", C_TRA, "relanzar power kite 3 y 4 lineas", "Cómo Relanzar una Cometa de Tracción Boca Abajo Usando el Freno"],
  ["como-aterrizar-power-kite-en-solitario", C_TRA, "aterrizar power kite solo", "Cómo Aterrizar y Anclar una Power Kite en Solitario con Seguridad"],
  ["que-es-kite-buggy-material-basico", C_TRA, "que es kite buggy iniciacion", "Qué Es el Kite Buggy: Viento, Terreno y Cometa Ideal para Empezar"],
  ["que-es-kite-landboard-mountainboard", C_TRA, "que es kite landboard", "Kite Landboard (Mountainboard): Cómo Funciona y Qué Tracción Requiere"],
  ["que-es-snowkiting-viento-montana", C_TRA, "snowkiting iniciacion cometa", "Snowkiting para Principiantes: Diferencias de Tracción en Nieve y Altura"],
  ["diferencia-foil-celdas-abiertas-vs-cerradas", C_TRA, "foil celdas abiertas vs cerradas", "Foil de Celdas Abiertas vs Celdas Cerradas vs Hinchables (LEI)"],
  ["aspect-ratio-en-cometas-de-traccion", C_TRA, "aspect ratio cometa traccion", "Aspect Ratio (Alargamiento) en Power Kites: Potencia vs Estabilidad"],
  ["como-evitar-lofting-en-viento-racheado", C_TRA, "evitar lofting cometa traccion", "Qué Es el Lofting en Power Kites y Cómo Evitar Ráfagas Peligrosas"],
  ["equipo-proteccion-power-kiting-casco-guantes", C_TRA, "equipo proteccion power kiting", "Equipo de Protección para Power Kiting: Casco, Guantes, Arnés y Gafas"],
  ["como-limpiar-quitar-arena-celdas-foil", C_TRA, "limpiar arena interior cometa foil", "Cómo Vaciar la Arena y Salitre del Interior de una Cometa Foil"],
  ["diferencia-power-kite-fija-vs-depower", C_TRA, "brida fija vs depower cometa", "Brida Fija (Fixed Bridle) vs Depower: Cuál Necesitas en Tu Progresión"],
  ["uso-arnes-y-estrop-cometa-4-lineas", C_TRA, "arnes cometa traccion 4 lineas", "Cuándo Usar Arnés y Strop con una Cometa de 4 Líneas y Riesgos"],
  ["como-plegar-cometa-foil-sin-enredar-bridas", C_TRA, "como doblar cometa foil bridas", "Cómo Recoger y Plegar una Cometa Foil sin Enredar Nunca las Bridas"],
  ["viento-onshore-side-shore-offshore-playa", C_TRA, "viento onshore sideshore offshore", "Viento Onshore, Side-Shore y Offshore: Cuál Es Seguro en la Playa"],
  ["cometas-traccion-para-peso-ligero-mujeres-jovenes", C_TRA, "cometa traccion principiante ligero", "Cómo Elegir una Cometa de Tracción Segura para Pilotos de Menos de 65 kg"],
  ["diferencia-tercera-linea-freno-vs-cuatro-lineas", C_TRA, "tercera linea trainer vs 4 lineas", "Trainer de 3 Líneas vs Power Kite de 4 Líneas: Qué Control Aporta Cada Una"],
  ["nudos-conexion-lineas-traccion-lark-head", C_TRA, "conectar lineas cometa traccion", "Cómo Revisar y Conectar los Juegos de Líneas de una Power Kite"],
  ["que-es-kiting-urbano-street-kiting-skate", C_TRA, "street kiting longboard cometa", "Street Kiting con Longboard o Patines: Viento Mínimo y Precauciones"],

  // C_GIG (23)
  ["aerodinamica-cometas-como-vuelan-sustentacion", C_GIG, "como vuela una cometa aerodinamica", "Aerodinámica Básica: Cómo Vuela una Cometa (Sustentación, Arrastre y Ángulo)"],
  ["que-es-una-cometa-piloto-lifter", C_GIG, "cometa piloto lifter para que sirve", "Qué Es una Cometa Piloto (Lifter) y Cómo Eleva Adornos de Línea"],
  ["como-colgar-line-laundry-adornos-linea", C_GIG, "como colgar adornos linea cometa", "Cómo Enganchar Line Laundry (Turbinas, Pulpos y Mangas) sin Frenar la Cometa"],
  ["fotografia-aerea-con-cometas-kap-guia", C_GIG, "fotografia aerea con cometas kap", "Fotografía Aérea con Cometas (KAP): Qué Cometa y Soporte Usar"],
  ["como-volar-cometas-gigantes-anclaje-estaca", C_GIG, "como anclar cometa gigante arena", "Cómo Anclar Cometas Gigantes en Arena y Césped con Estacas y Sacos"],
  ["diferencia-cometa-parafoil-vs-delta-3d", C_GIG, "parafoil vs delta 3d diferencias", "Parafoil sin Varillas vs Delta 3D: Qué Aguanta Mejor el Paso del Tiempo"],
  ["como-volar-cometas-de-noche-tiras-led", C_GIG, "cometas nocturnas luces led", "Vuelo Nocturno con Cometas LED: Qué Luces Ligeras Funcionan Mejor"],
  ["que-es-efecto-magnus-cometa-rotor", C_GIG, "efecto magnus cometa rotor", "El Efecto Magnus en Cometas Giratorias y Cilíndricas (Rotores)"],
  ["por-que-las-cometas-celulares-vuelan-alto", C_GIG, "cometa celular caja angulo alto", "Por Qué las Cometas de Caja (Box) Soportan Rachas y Vuelan tan Alto"],
  ["record-mundial-altura-y-cometa-mas-grande", C_GIG, "record mundial cometa mas alta grande", "Récords Mundiales de Cometas: Mayor Altura y Mayor Superficie Volada"],
  ["tension-y-tiro-de-cometas-gigantes-calculo", C_GIG, "fuerza tiro cometa gigante", "Cuántos Kilos de Tiro Genera una Cometa Gigante de 7 a 15 Metros"],
  ["tren-de-cometas-como-unir-varias-en-linea", C_GIG, "tren de cometas en linea", "Cómo Montar un Tren de Cometas (Kite Stack) en Una Sola Línea"],
  ["diferencia-rokkaku-vs-delta-gigante", C_GIG, "rokkaku vs delta gigante", "Rokkaku Japonesa vs Delta Gigante: Cuál Sube Más Vertical"],
  ["como-usar-cometas-en-agricultura-ahuyentador-aves", C_GIG, "cometa espantapajaros halcon huertos", "Cometas Espantapájaros con Forma de Halcón: ¿Realmente Funcionan?"],
  ["viento-laminar-vs-turbulento-cometas-grandes", C_GIG, "viento laminar vs turbulento cometas", "Viento Laminar vs Turbulento: Por Qué en Playa Vuela Todo Mejor"],
  ["como-leer-nubes-rachas-antes-de-volar", C_GIG, "prevision viento rachas cometas", "Cómo Leer Previsiones de Viento y Ráfagas (Windy y Windguru) para Cometas"],
  ["influencia-humedad-rocio-salitre-velas", C_GIG, "humedad rocío salitre vela cometa", "Cómo Afectan la Humedad, el Salitre y los Rayos UV a la Tela Ripstop"],
  ["por-que-se-desinfla-una-cometa-pulpo-en-el-aire", C_GIG, "cometa pulpo se desinfla cae", "Por Qué Se Desinfla una Cometa Pulpo o Trilobite y Cómo Estabilizarla"],
  ["historia-cometas-gigantes-guatemala-barriletes", C_GIG, "historia barriletes gigantes sumpango", "Historia y Técnica de los Barriletes Gigantes de Sumpango y Santiago"],
  ["diferencia-nylon-ripstop-vs-poliester-gigantes", C_GIG, "nylon ripstop vs poliester cometas", "Nylon Ripstop vs Poliéster Ripstop en Cometas Grandes: Peso y Elongación"],
  ["cometas-para-meteorologia-ciencia-historia", C_GIG, "uso cientifico meteorologia cometas", "De Benjamin Franklin a la Energía Eólica: Historia Científica de las Cometas"],
  ["que-es-la-energia-eolica-aerotransportada-awe", C_GIG, "energia eolica cometas airborne wind", "Energía Eólica con Cometas (Airborne Wind Energy): Cómo Genera Electricidad"],
  ["altura-maxima-legal-volar-cometas-espana-latam", C_GIG, "altura maxima legal volar cometas", "Altura Máxima Legal para Volar Cometas en España (AESA), EE. UU. (FAA) y Latam"],

  // C_ACC (23)
  ["escala-beaufort-explicada-para-cometas", C_ACC, "escala beaufort para volar cometas", "Escala Beaufort Aplicada al Vuelo de Cometas (Fuerzas 0 a 7)"],
  ["conversor-unidades-viento-kmh-mph-nudos-ms", C_ACC, "convertir nudos mph kmh viento", "Cómo Convertir Velocidad del Viento: km/h, mph, Nudos y m/s"],
  ["diferencia-libras-lb-kp-dan-lineas-cometa", C_ACC, "diferencia lb kp dan lineas cometa", "Qué Significan lb, kp y daN en los Hilos y Líneas de Vuelo"],
  ["nudo-cabeza-de-alondra-cometas", C_ACC, "nudo cabeza de alondra cometa", "Cómo Hacer el Nudo Cabeza de Alondra (Lark's Head) para Cometas"],
  ["nudo-ocho-lazada-lineas-cometas", C_ACC, "nudo en ocho lazada cometa", "Nudo en Ocho, As de Guía y Nudo de Prusik Aplicados a Cometas"],
  ["como-hacer-sleeving-fundas-lineas-dyneema", C_ACC, "como poner fundas sleeving lineas", "Cómo Colocar Fundas Protectoras (Sleeving) en Líneas Dyneema y Spectra"],
  ["como-igualar-dos-lineas-estiradas", C_ACC, "igualar longitud dos lineas cometa", "Cómo Medir e Igualar Dos Líneas de Cometa Estiradas Paso a Paso"],
  ["como-enrollar-lineas-en-ocho-winder", C_ACC, "enrollar lineas figura ocho winder", "Cómo Enrollar Líneas Acrobáticas en Figura de Ocho sin Torsión"],
  ["como-usar-carrete-con-freno-antirretorno", C_ACC, "como usar carrete cometa freno", "Cómo Manejar un Carrete con Rodamientos y Freno sin Enredar la Bobina"],
  ["como-elegir-grosor-linea-segun-envergadura", C_ACC, "que resistencia hilo necesito cometa", "Tabla Maestra: Qué Resistencia de Línea Usar Según Envergadura y Viento"],
  ["mosquetones-giratorios-swivels-cometas", C_ACC, "mosqueton giratorio swivel cometa", "Mosquetones y Giratorios (Swivels): Cuál Usar para Evitar Nudos"],
  ["guantes-de-vuelo-evitar-quemaduras-hilo", C_ACC, "guantes para volar cometas grandes", "Por Qué Usar Guantes de Vuelo y Cuáles Protegen Mejor contra Cortes"],
  ["diferencia-polyester-vs-nylon-vs-algodon-hilo", C_ACC, "hilo poliester vs nylon vs algodon cometa", "Hilo de Algodón vs Poliéster vs Nylon para Cometas Recreativas y DIY"],
  ["que-es-hilo-curado-riesgos-prohibicion", C_ACC, "peligro hilo curado vidrio prohibicion", "Por Qué el Hilo Curado (Con Vidrio) Está Prohibido y Es Mortal"],
  ["como-mantener-rodamientos-carrete-arena-sal", C_ACC, "limpiar rodamientos carrete cometa", "Mantenimiento de Carretes de Cometa: Cómo Quitar Arena y Salitre"],
  ["como-hacer-cola-tubular-casera-tela", C_ACC, "como coser cola tubular cometa", "Cómo Calcular y Coser una Cola Tubular de Repuesto para tu Cometa"],
  ["cuanta-longitud-de-linea-comprar-parque-playa", C_ACC, "cuantos metros hilo cometa", "¿30 m, 60 m, 100 m o 300 m? Cuánto Hilo Comprar Según el Lugar"],
  ["como-medir-viento-sin-anemometro-senales", C_ACC, "como saber fuerza viento sin anemometro", "Cómo Estimar la Velocidad del Viento sin Anemómetro (Hojas, Banderas y Mar)"],
  ["que-son-winders-en-forma-de-y-o-h", C_ACC, "tipos devanador winder cometa", "Bobina de Mano, Carrete de Pesca o Winder en H: Cuál Conviene"],
  ["como-unir-dos-tramos-linea-cometa-nudo", C_ACC, "como unir dos hilos cometa", "Cómo Unir Dos Tramos de Línea de Cometa sin Perder Resistencia"],
  ["por-que-se-rompe-el-hilo-de-la-cometa-en-el-nudo", C_ACC, "nudo debilita hilo cometa", "Por Qué un Nudo Simple Reduce Hasta un 50% la Resistencia del Hilo"],
  ["como-reemplazar-correas-mano-desgastadas", C_ACC, "correas muneca cometa acrobatica", "Cuándo Cambiar las Correas de Muñeca y Cómo Ajustar el Agarre"],
  ["mochilas-y-bolsas-tubo-transporte-cometas", C_ACC, "bolsa tubo transporte cometas", "Cómo Organizar Tu Bolsa de Cometas: Varillas, Estacas, Colas y Carrete"],

  // C_DIY (24)
  ["como-hacer-cometa-tradicional-rombo-paso-a-paso", C_DIY, "como hacer cometa tradicional rombo", "Cómo Hacer una Cometa Tradicional de Rombo (Diamante) Paso a Paso"],
  ["como-hacer-cometa-hexagonal-estrellas-cana", C_DIY, "como hacer cometa hexagonal papel", "Cómo Hacer una Cometa Hexagonal o de Estrella con Caña y Papel de Seda"],
  ["como-hacer-cometa-delta-casera-planos", C_DIY, "como hacer cometa delta casera planos", "Planos y Medidas para Hacer una Cometa Delta Casera que Vuele Bien"],
  ["como-hacer-cometa-sled-trineo-bolsa-plastico", C_DIY, "como hacer cometa sled trineo", "Cómo Hacer una Cometa Sled (Trineo) sin Varilla Transversal en 15 Minutos"],
  ["como-hacer-cometa-rokkaku-artesanal-bambu", C_DIY, "como hacer cometa rokkaku bambu", "Cómo Construir una Cometa Rokkaku Artesanal de Bambú o Carbono"],
  ["como-hacer-cometa-caja-box-kite-casera", C_DIY, "como hacer cometa de caja box kite", "Planos de Cometa de Caja (Box Kite) Casera con Varillas Ligeras"],
  ["como-hacer-cometa-material-reciclado-paraguas", C_DIY, "cometa casera material reciclado", "Cómo Hacer una Cometa con Material Reciclado (Bolsas, Pajitas y Paraguas)"],
  ["como-hacer-cometa-sin-cola-avanzada", C_DIY, "como hacer cometa sin cola", "Cómo Hacer una Cometa que Vuele Estable sin Cola (Diedro y Quilla)"],
  ["que-es-el-angulo-diedro-en-cometas", C_DIY, "angulo diedro cometa estabilidad", "Qué Es el Ángulo Diedro en una Cometa y Cómo Darlo con Bambú"],
  ["como-hacer-una-brida-perfecta-calculo", C_DIY, "como hacer brida cometa medidas", "Cómo Calcular y Atar una Brida de 2 y 3 Puntos en Cometas Caseras"],
  ["papel-china-seda-vs-plastico-vs-tyvek-diy", C_DIY, "mejor papel hacer cometas caseras", "Papel de Seda/China vs Plástico vs Tyvek para Fabricar Cometas"],
  ["madera-bambu-vs-fibra-vidrio-vs-carbono-diy", C_DIY, "mejor madera varillas cometa casera", "Bambú, Pino, Fibra de Vidrio o Carbono: Qué Armazón Usar en DIY"],
  ["como-reparar-rasgadura-vela-ripstop", C_DIY, "como reparar vela rota cometa", "Cómo Reparar una Vela de Ripstop Nylon o Poliéster Rasgada sin Coser"],
  ["como-reemplazar-varilla-rota-cometa", C_DIY, "como cambiar varilla rota cometa", "Cómo Medir y Reemplazar una Varilla Rota de Fibra de Vidrio o Carbono"],
  ["como-pegar-conector-apa-cruceta-central", C_DIY, "cambiar conector central cruceta cometa", "Cómo Reparar o Sustituir la Cruceta Central y Conectores APA/T"],
  ["como-coser-cometa-en-maquina-puntadas", C_DIY, "como coser cometa maquina coser", "Puntadas y Costura Francesa (Flat-Felled) para Fabricar Cometas en Casa"],
  ["como-lavar-secar-guardar-cometa-playa", C_DIY, "como lavar limpiar cometa salitre", "Cómo Lavar, Desalar y Secar Tu Cometa Tras Un Día de Playa"],
  ["como-sellar-desgarro-mylar-icarex-pc31", C_DIY, "reparar vela icarex mylar", "Cómo Reparar Paneles de Icarex PC31 y Mylar con Cinta Tedlar"],
  ["historia-cometas-china-japon-europa", C_DIY, "historia origen de las cometas", "Historia de las Cometas: Desde China Antigua Hasta el Vuelo Deportivo"],
  ["festival-viento-y-cometas-villa-de-leyva", C_DIY, "festival del viento y las cometas villa de leyva", "Festival del Viento y las Cometas en Villa de Leyva: Cuándo Ir y Qué Llevar"],
  ["fiestas-patrias-chile-volantines-tradicion", C_DIY, "tradicion volantin septiembre chile", "El Volantín en Septiembre: Historia, Técnicas y Seguridad en Chile"],
  ["festival-internacional-cometas-corralejo-fuerteventura", C_DIY, "festival cometas corralejo fuerteventura", "Festival Internacional de Cometas de Corralejo (Fuerteventura): Guía"],
  ["festival-cometas-valencia-playa-malvarrosa", C_DIY, "festival cometas valencia malvarrosa", "Festival del Viento de Valencia (Playa de la Malvarrosa) y Cachirulos"],
  ["festival-internacional-cometas-weifang-china", C_DIY, "festival cometas weifang china", "Weifang: La Capital Mundial de las Cometas y Su Festival Internacional"],
];

// Verify raw input counts before scheduling
const txCount = TX_ENTRIES.length;
const infoCount = INFO_RAW.length;
if (txCount !== 120 || infoCount !== 140) {
  console.error(`Expected 120 TX and 140 INFO, got ${txCount} TX and ${infoCount} INFO`);
  process.exit(1);
}

const clusterLabels = {
  [C_INF]: "cometas infantiles y familiares",
  [C_ACR]: "cometas acrobáticas",
  [C_TRA]: "cometas de tracción",
  [C_GIG]: "cometas gigantes y parafoil",
  [C_ACC]: "carretes, líneas y accesorios",
  [C_DIY]: "fabricación y mantenimiento de cometas",
};

const txItems = TX_ENTRIES.map((e, i) => {
  const [slug, cluster, subtype, kw, title, desc, brandsModels, visualBrief] = e;
  const requiresImage = Boolean(visualBrief);
  return {
    id: `tx-${i + 1}`,
    type: "transactional",
    transactionalSubtype: subtype,
    cluster,
    slug,
    primaryKeyword: kw,
    secondaryKeywords: [
      `${kw} amazon`,
      brandsModels[0].toLowerCase(),
      clusterLabels[cluster],
      `${subtype === "vs-comparison" ? "diferencias" : "opiniones"} ${kw}`.slice(0, 58),
    ],
    searchIntentSummary:
      subtype === "single-product"
        ? `Análisis comercial en profundidad de ${brandsModels[0]} en Amazon ES/USA.`
        : subtype === "vs-comparison"
        ? `Comparativa directa cara a cara entre ${brandsModels.join(" y ")}.`
        : subtype === "brand"
        ? `Guía comercial de modelos de la marca protagonista en Amazon.`
        : subtype === "product-type"
        ? `Comparativa comercial de la subcategoría ${kw} con modelos reales.`
        : `Ranking pilar comercial de ${kw} en Amazon ES y USA/Latam.`,
    title,
    metaDescription: desc.slice(0, 155),
    relatedClusterSlugs: [],
    amazonBrandsModels: brandsModels,
    minWords: 1100,
    targetWords: "1200-1800",
    requiresImage,
    uniqueVisualBrief: visualBrief || null,
    seoStatus: "vault",
    releaseAt: "",
    status: "pending",
  };
});

const infoItems = INFO_RAW.map((e, i) => {
  const [slug, cluster, kw, title] = e;
  return {
    id: `info-${i + 1}`,
    type: "informational",
    transactionalSubtype: null,
    cluster,
    slug,
    primaryKeyword: kw,
    secondaryKeywords: [
      `${kw} guia`,
      `consejos ${clusterLabels[cluster]}`,
      `${kw} paso a paso`.slice(0, 55),
    ],
    searchIntentSummary: `Guía informativa técnica y práctica sobre ${kw}.`,
    title,
    metaDescription: `${title}. Guía técnica en español con tabla de datos reales, consejos de seguridad, equipo recomendado y preguntas frecuentes.`,
    relatedClusterSlugs: [],
    amazonBrandsModels:
      cluster === C_INF
        ? ["Mint's Colorful Life Delta", "HONBO Large Delta"]
        : cluster === C_ACR
        ? ["Prism Synapse 140", "Prism Jazz 2.0"]
        : cluster === C_TRA
        ? ["HQ Symphony Beach III 1.8", "Peter Lynn Uniq Trainer"]
        : cluster === C_GIG
        ? ["Hengda Soft Octopus", "Prism Bora 7"]
        : cluster === C_ACC
        ? ["Emma Kites ABS Reel", "Emma Kites Dyneema"]
        : ["9KM DWLIFE Carbon Tubes", "9KM DWLIFE Ripstop Tape"],
    minWords: 850,
    targetWords: "900-1300",
    requiresImage: false,
    uniqueVisualBrief: null,
    seoStatus: "vault",
    releaseAt: "",
    status: "pending",
  };
});

// Select EXACT 52 Wave 1 indexed items:
// 1. All 20 requiresImage=true TX items
// 2. 10 extra key TX items (balanced across clusters)
// 3. 22 key INFO items (balanced across clusters)
const indexedSet = new Set();
for (const it of txItems) {
  if (it.requiresImage) indexedSet.add(it.slug);
}
const extraTxSlugs = [
  "mejores-cometas-viaje-plegables",
  "mejores-cometas-trucos-freestyle-slackline",
  "mejores-packs-familiares-cometas",
  "mejores-accesorios-reparacion-cometas",
  "mejores-cometas-prism-kite-technology",
  "mejores-cometas-invento-hq-hq4",
  "prism-synapse-140-vs-hq-symphony-beach-iii-1-8",
  "linea-dyneema-vs-dacron-vs-kevlar",
  "mints-delta-vs-honbo-large-delta",
  "varillas-fibra-carbono-vidrio-cometas",
];
for (const s of extraTxSlugs) indexedSet.add(s);

const extraInfoByCluster = {
  [C_INF]: [
    "como-volar-cometa-primera-vez-paso-a-paso",
    "mejor-edad-cometa-ninos-seguridad",
    "cometa-delta-vs-diamante-diferencias",
    "nombres-cometa-espana-latinoamerica",
  ],
  [C_ACR]: [
    "ventana-de-viento-cometas-acrobaticas",
    "como-volar-cometa-acrobatica-dos-lineas",
    "cometa-acrobatica-rigida-vs-foil",
  ],
  [C_TRA]: [
    "guia-iniciacion-power-kiting-traccion",
    "como-elegir-tamano-cometa-traccion-peso-viento",
    "kitesurf-para-principiantes-cuanto-sirve-trainer",
    "diferencia-foil-celdas-abiertas-vs-cerradas",
  ],
  [C_GIG]: [
    "aerodinamica-cometas-como-vuelan-sustentacion",
    "que-es-una-cometa-piloto-lifter",
    "como-volar-cometas-gigantes-anclaje-estaca",
  ],
  [C_ACC]: [
    "escala-beaufort-explicada-para-cometas",
    "diferencia-libras-lb-kp-dan-lineas-cometa",
    "nudo-cabeza-de-alondra-cometas",
    "como-elegir-grosor-linea-segun-envergadura",
  ],
  [C_DIY]: [
    "como-hacer-cometa-tradicional-rombo-paso-a-paso",
    "como-hacer-cometa-delta-casera-planos",
    "como-reparar-rasgadura-vela-ripstop",
    "como-reemplazar-varilla-rota-cometa",
  ],
};
for (const arr of Object.values(extraInfoByCluster)) {
  for (const s of arr) indexedSet.add(s);
}

const allItems = [...txItems, ...infoItems];
const wave1 = [];
const vaultBuckets = new Map();
const clusters = [C_INF, C_ACR, C_TRA, C_GIG, C_ACC, C_DIY];
for (const c of clusters) vaultBuckets.set(c, []);

for (const it of allItems) {
  if (indexedSet.has(it.slug)) {
    it.seoStatus = "indexed";
    it.releaseAt = LAUNCH_DATE;
    wave1.push(it);
  } else {
    it.seoStatus = "vault";
    vaultBuckets.get(it.cluster).push(it);
  }
}

if (wave1.length !== 52) {
  console.error(`Expected 52 indexed Wave 1 items, got ${wave1.length}`);
  process.exit(1);
}

// Alternate TX / INFO inside each cluster bucket
for (const c of clusters) {
  const b = vaultBuckets.get(c);
  const txs = b.filter((x) => x.type === "transactional");
  const ifs = b.filter((x) => x.type === "informational");
  const mixed = [];
  const maxL = Math.max(txs.length, ifs.length);
  for (let i = 0; i < maxL; i++) {
    if (txs[i]) mixed.push(txs[i]);
    if (ifs[i]) mixed.push(ifs[i]);
  }
  vaultBuckets.set(c, mixed);
}

// Round-Robin across all 6 clusters for the 208 vault articles
const roundRobinVault = [];
let added = true;
while (added) {
  added = false;
  for (const c of clusters) {
    const b = vaultBuckets.get(c);
    if (b.length > 0) {
      roundRobinVault.push(b.shift());
      added = true;
    }
  }
}

// Distribute 208 vault articles across exactly 120 days (2026-12-31 .. 2027-04-29) => 52/month!
const baseDate = new Date("2026-12-31T00:00:00Z");
for (let i = 0; i < roundRobinVault.length; i++) {
  const dayOffset = Math.floor((i * 120) / roundRobinVault.length);
  const d = new Date(baseDate.getTime() + dayOffset * 86400 * 1000);
  roundRobinVault[i].releaseAt = d.toISOString().slice(0, 10);
}

// Build safe progressive relatedClusterSlugs (strictly releaseAt <= own releaseAt!)
const finalPlan = [...wave1, ...roundRobinVault];
const byCluster = new Map();
for (const c of clusters) byCluster.set(c, []);
for (const it of finalPlan) byCluster.get(it.cluster).push(it);

for (const it of finalPlan) {
  const sameCluster = (byCluster.get(it.cluster) || [])
    .filter((x) => x.slug !== it.slug && x.releaseAt <= it.releaseAt)
    .sort((a, b) => {
      if (a.seoStatus !== b.seoStatus) return a.seoStatus === "indexed" ? -1 : 1;
      return a.slug.localeCompare(b.slug);
    })
    .slice(0, 4)
    .map((x) => x.slug);
  it.relatedClusterSlugs = sameCluster;
}

fs.mkdirSync(path.dirname(OUT_PATH), { recursive: true });
const lines = finalPlan.map((it) => "  " + JSON.stringify(it));
fs.writeFileSync(OUT_PATH, "[\n" + lines.join(",\n") + "\n]\n", "utf8");
console.log(`Generated ${finalPlan.length} entries in data/seo-plan.json (${wave1.length} indexed, ${roundRobinVault.length} vault).`);
