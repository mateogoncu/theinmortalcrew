/* Datos de ejemplo del mockup. En la versión real esto vendría de una base de datos. */
(function () {
  const day = 864e5;
  const ago = n => new Date(Date.now() - n * day).toISOString().slice(0, 10);

  const growBase = {
    env: "Indoor", room: "Carpa 1,2 × 1,2 m", light: "LED 480 W full spectrum",
    co2: false, medium: "Sustrato + perlita", nutrients: "Orgánico (té de compost)", training: "LST",
  };

  window.SEED_SETTINGS = {
    club: "The Inmortal Crew",
    whatsapp: "59899000000",
    limit: 40,
    greeting: "Hola Inmortales! 🌿 Quiero reservar:",
  };

  window.SEED_STRAINS = [
    {
      id: "temptation", name: "Temptation", batch: 15, status: "published", available: true,
      type: "Híbrida", ratio: "50/50", genetics: "Ice Cream Cake × Jealousy", breeder: "Barney's Farm",
      thc: [20, 30], cbd: "< 1 %", moment: ["Tarde"], colors: ["#d77fa1", "#5b3a6e"],
      flavors: ["Diesel", "Arándano", "Frutilla", "Crema dulce"],
      effects: ["Eufórica", "Creativa", "Energizante", "Relajante"],
      terpenes: ["Limoneno", "Cariofileno", "Pineno"],
      updated: ago(2),
      grow: { env: "Indoor", room: "Sala 2 · 3 × 3 m", light: "LED 4 × 720 W", co2: true, co2ppm: 1200,
        medium: "Fibra de coco", nutrients: "Mineral (Athena)", training: "SCROG",
        planted: ago(160), flower: ago(118), harvest: ago(55), cure: 28 },
      blog: [
        { t: "text", md: "## La estrella de la sala 2\nEsta tanda de **Temptation** salió de 6 plantas en SCROG. Le metimos CO₂ desde la semana 2 de flora y se notó: cogollos duros, cargados de resina y con un olor a frutos rojos que inundaba el pasillo." },
        { t: "image", src: "svg:plant", caption: "Semana 6 de flora, ya con las colas armadas." },
        { t: "text", md: "La cosechamos a los 63 días con los tricomas mayormente lechosos y algo de ámbar. Secado de 12 días a 18 °C y 60 % de humedad, y después a frasco." },
        { t: "video", src: "", poster: "svg:plant", caption: "Recorrida por la sala el día del corte (0:48)" },
        { t: "image", src: "svg:jar", caption: "Curando en frascos con bovedas al 62 %." },
        { t: "text", md: "## Lo que dicen los socios\nArranca en la cabeza, eufórica y charlatana, y después afloja el cuerpo sin tirarte. Ideal para la tarde. Ojo que en dosis altas puede dar algo de paranoia." },
      ],
    },
    {
      id: "solid-gold", name: "Solid Gold", batch: 14, status: "published", available: true,
      type: "Híbrida", ratio: "Sativa dom.", genetics: "24k Gold × 24k Gold (dos fenos)", breeder: "Genetico Seeds",
      thc: [18, 24], cbd: "", moment: ["Tarde"], colors: ["#e0a526", "#8c5a12"],
      flavors: ["Mandarina", "Cítrico", "Kush gas"], effects: ["Eufórica", "Creativa", "Relajante"],
      terpenes: ["Mirceno", "Pineno", "Limoneno"], updated: ago(9),
      grow: { env: "Invernadero", room: "Invernadero 6 × 4 m", light: "Sol + apoyo LED en otoño", co2: false,
        medium: "Tierra viva en cama", nutrients: "Orgánico", training: "Topping + tutores",
        planted: ago(230), flower: ago(140), harvest: ago(70), cure: 35 },
      blog: [
        { t: "text", md: "## Bajo el sol de Canelones\nVariedad premiada de un breeder uruguayo. La cultivamos en el invernadero con tierra viva y casi sin intervenir: agua, compost y paciencia." },
        { t: "image", src: "svg:plant", caption: "Plantas de casi 2 m antes del corte." },
        { t: "text", md: "Huele a mandarina recién pelada con un fondo de kush. Pega arriba, te pone creativo, y termina en una relajación larga." },
        { t: "image", src: "svg:jar", caption: "35 días de curado. Sale suavecita." },
      ],
    },
    {
      id: "tropicana-cherry", name: "Tropicana × Cherry", batch: 15, status: "published", available: true,
      type: "Sativa", ratio: "60/40", genetics: "Tropicana Cookies × Cherry Cookies F3", breeder: "Relentless Genetics",
      thc: [16, 24], cbd: "", moment: ["Día"], colors: ["#c0264b", "#ff7b39"],
      flavors: ["Cereza", "Cítrico", "Ponche tropical"], effects: ["Energizante", "Eufórica", "Concentración"],
      terpenes: ["Limoneno", "Cariofileno"], updated: ago(1),
      grow: { ...growBase, planted: ago(140), flower: ago(100), harvest: ago(40), cure: 21 },
      blog: [
        { t: "text", md: "## Para arrancar el día\nSegundo puesto en híbridas en el THC Classic de Colorado 2020. Poco couchlock, mucha cabeza: buena para salir a caminar o ponerse a hacer cosas." },
        { t: "image", src: "svg:jar", caption: "Colores rojizos en los pistilos." },
      ],
    },
    {
      id: "banazaza", name: "Banazaza", batch: 15, status: "published", available: true,
      type: "Híbrida", ratio: "Índica dom.", genetics: "Banana × Zaza (probable)", breeder: "",
      thc: [20, 26], cbd: "", moment: ["Noche"], colors: ["#f2c94c", "#7a9a3a"],
      flavors: ["Banana", "Dulce cremoso", "Gas"], effects: ["Relajante", "Feliz"],
      terpenes: ["Mirceno", "Limoneno"], updated: ago(3),
      grow: { ...growBase, planted: ago(150), flower: ago(108), harvest: ago(48), cure: 21 }, blog: [],
    },
    {
      id: "pomelaya", name: "Pomelaya", batch: 14, status: "published", available: true,
      type: "Híbrida", ratio: "Sativa dom.", genetics: "Pomelo × Papaya (probable)", breeder: "",
      thc: [18, 24], cbd: "", moment: ["Día"], colors: ["#f6a28b", "#e86a5c"],
      flavors: ["Pomelo", "Durazno", "Tropical"], effects: ["Feliz", "Social"],
      terpenes: ["Linalool", "Limoneno", "Mirceno"], updated: ago(12),
      grow: { ...growBase, planted: ago(170), flower: ago(125), harvest: ago(62), cure: 30 }, blog: [],
    },
    {
      id: "tropical-mami", name: "Tropical Mami", batch: 14, status: "published", available: true,
      type: "Sativa", ratio: "Sativa dom.", genetics: "Desconocida", breeder: "",
      thc: [20, 25], cbd: "", moment: ["Día"], colors: ["#2ec4b6", "#ff6f91"],
      flavors: ["Tropical", "Cítrico"], effects: ["Creativa", "Social", "Energizante"],
      terpenes: [], updated: ago(14),
      grow: { ...growBase, planted: ago(175), flower: ago(128), harvest: ago(65), cure: 30 }, blog: [],
    },
    {
      id: "tropi-24", name: "Tropi × 24", batch: 14, status: "published", available: true,
      type: "Sativa", ratio: "Sativa dom.", genetics: "Tropicana × 24k Gold (probable)", breeder: "",
      thc: [18, 24], cbd: "", moment: ["Día", "Tarde"], colors: ["#ff9f1c", "#f4d35e"],
      flavors: ["Naranja", "Mandarina", "Tropical"], effects: ["Eufórica", "Relajante"],
      terpenes: ["Mirceno", "Pineno", "Limoneno"], updated: ago(11),
      grow: { ...growBase, planted: ago(168), flower: ago(122), harvest: ago(60), cure: 28 }, blog: [],
    },
    {
      id: "radical-juice", name: "Radical Juice", batch: 13, status: "published", available: true,
      type: "Híbrida", ratio: "50/50", genetics: "Híbrido de Ripper Seeds", breeder: "Ripper Seeds",
      thc: [20, 25], cbd: "0,1 %", moment: ["Tarde"], colors: ["#f08a3c", "#c0392b"],
      flavors: ["Frutal", "Cítrico", "Terroso"], effects: ["Feliz", "Apetito", "Relajante"],
      terpenes: ["Cariofileno"], updated: ago(25),
      grow: { ...growBase, planted: ago(190), flower: ago(140), harvest: ago(75), cure: 30 }, blog: [],
    },
    {
      id: "papaya-24", name: "Papaya × 24", batch: 13, status: "published", available: true,
      type: "Índica", ratio: "Índica dom.", genetics: "Papaya × 24k Gold", breeder: "",
      thc: [18, 24], cbd: "", moment: ["Noche"], colors: ["#ff8c42", "#3d8b5f"],
      flavors: ["Papaya", "Mango", "Cítrico", "Madera"], effects: ["Relajante", "Feliz"],
      terpenes: ["Mirceno", "Limoneno", "Pineno"], updated: ago(27),
      grow: { ...growBase, planted: ago(195), flower: ago(145), harvest: ago(80), cure: 30 }, blog: [],
    },
    {
      id: "yeezy-24", name: "Yeezy OG × 24", batch: 13, status: "published", available: true,
      type: "Índica", ratio: "Índica dom.", genetics: "Yeezy OG × 24k Gold", breeder: "LIT Farms (madre)",
      thc: [20, 26], cbd: "", moment: ["Noche"], colors: ["#556b2f", "#c9a227"],
      flavors: ["Diesel", "Pino", "Cítrico", "Vainilla"], effects: ["Eufórica", "Cuerpo pesado", "Sueño"],
      terpenes: ["Cariofileno", "Limoneno", "Mirceno"], updated: ago(28),
      grow: { ...growBase, planted: ago(196), flower: ago(146), harvest: ago(82), cure: 30 }, blog: [],
    },
    {
      id: "banana-modify", name: "Banana × Modify", batch: 12, status: "published", available: false,
      type: "Índica", ratio: "Índica dom.", genetics: "GMO × Banana OG", breeder: "",
      thc: [28, 31], cbd: "", moment: ["Noche"], colors: ["#e9c46a", "#6b705c"],
      flavors: ["Banana madura", "Nafta", "Ajo"], effects: ["Sueño", "Apetito", "Cuerpo pesado"],
      terpenes: ["Mirceno", "Limoneno", "Cariofileno"], updated: ago(40),
      grow: { ...growBase, planted: ago(210), flower: ago(160), harvest: ago(95), cure: 30 }, blog: [],
    },
    {
      id: "sloppy-cat", name: "Sloppy Cat", batch: 16, status: "draft", available: true,
      type: "Híbrida", ratio: "", genetics: "Desconocida", breeder: "",
      thc: null, cbd: "", moment: [], colors: ["#8e7cc3", "#3b3355"],
      flavors: [], effects: [], terpenes: [], updated: ago(0),
      grow: { ...growBase, planted: ago(120), flower: ago(80), harvest: ago(15), cure: 0 }, blog: [],
    },
  ];
})();
