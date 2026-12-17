// Mi día: lo que queda por hacer hoy en el dashboard de Andrea, con el menú del día.
const FULL = { maxWidth: "infinity", maxHeight: "infinity" };
const system = ({ ground = { light: "#FFFFFF", dark: "#1F1F1F" }, well = { light: "#F4F4F4", dark: "#2C2C2C" }, ink = { light: "#1A1A1A", dark: "#EFEFEF" }, gray = { light: "#1A1A1AB3", dark: "#EFEFEFB3" }, accent = ink, muted = { light: "#1A1A1A9E", dark: "#EFEFEF8C" } } = {}) => {
  const t = (s, font, weight, o = {}) => Text(String(s), { font, weight, color: ink, lineLimit: 1, ...o }), pill = (label, color, { icon, font = 15, ...o }) => HStack({ spacing: 6, clip: "capsule", ...o }, icon ? Icon(icon, { font: 17, weight: "semibold", color }) : null, t(label, font, "semibold", { color, padding: { trailing: icon ? 4 : 0 } }));
  return { ground, well, ink, gray, accent, muted, t, second: (s, font = 15, o = {}) => t(s, font, "regular", { color: gray, ...o }),
    main: (label, action, args, o = {}) => Button({ action, args }, pill(label, ground, { height: 40, padding: { horizontal: 16 }, background: ink, ...o })),
    quiet: (label, action, args, o = {}) => Button({ action, args }, pill(label, ink, { height: 32, padding: { horizontal: 12 }, border: { color: { color: ink, opacity: 0.2 }, width: 1 }, ...o })),
    round: (icon, label, action, args, o = {}) => Button({ action, args }, Icon(icon, { label, font: 17, color: gray, width: 32, height: 32, ...o })),
    tile: (name, o = {}) => Icon(name, { font: 20, color: accent, width: 36, height: 36, background: well, cornerRadius: 12, ...o }),
    hero: (label, value, font = 34, o = {}) => VStack({ align: "leading", spacing: 2 }, t(label, 15, "regular", { color: gray }), t(value, font, "bold", { contentTransition: "numericText", accentable: true, ...o })),
    pair: (title, line, font = 15, o = {}) => VStack({ align: "leading", spacing: font > 13 ? 6 : 4, maxWidth: "infinity", frameAlign: "leading" }, t(title, font, "semibold", o), line ? t(line, font, "regular", { color: gray, ...o }) : null),
    chip: (value, font = 15, o = {}) => t(value, font, "bold", { color: ground, background: accent, cornerRadius: 10, height: 36, padding: { horizontal: 8 }, ...o }),
    box: (o, ...kids) => VStack({ align: "leading", spacing: 6, padding: 12, background: well, cornerRadius: 16, ...o }, kids),
    root: { containerBackground: { linear: [ground, ground] }, tint: accent, color: ink, lineGap: 3, padding: 4, ...FULL } }; };
const P = (light, dark) => ({ light, dark });
const BERRY = P("#D6337F", "#F27AB0"), LATE = P("#A81C5C", "#FF9CC8");
const { t, second, ink, gray, muted, root } = system({ ground: P("#FCE4EE", "#2A1520"), well: P("#F8CFE0", "#3A1F2D"), ink: P("#3B1729", "#FCE4EE"), gray: P("#3B1729B8", "#FCE4EEB8"), muted: P("#3B17299E", "#FCE4EE8C"), accent: BERRY });
const SECTIONS = { martina: ["Martina", P("#D6337F", "#F27AB0")], personal: ["Yo", P("#C8961E", "#F2C75C")], trabajo: ["Trabajo", P("#4A63C9", "#8FA4F2")], hogar: ["Hogar", P("#4E8A3A", "#8FCB78")], cocina: ["Cocina", P("#D9653B", "#F59A78")] };
const MEALS = [["desayuno", "Desayuno"], ["comida", "Comida"], ["snack", "Snack"], ["cena", "Cena"]];
const DAY = 86400000, LEFT = { maxWidth: "infinity", frameAlign: "leading" };
const dayAt = (year, month, day) => Date.UTC(year, month - 1, day) / DAY;
const FORMATS = new Map(), formatOf = (locale, options) => { const key = locale + JSON.stringify(options); if (!FORMATS.has(key)) FORMATS.set(key, new Intl.DateTimeFormat(locale, options)); return FORMATS.get(key); };
const sayDay = (day, locale, options = { weekday: "short", month: "short", day: "numeric" }) => formatOf(locale, { ...options, timeZone: "UTC" }).format(new Date(day * DAY));
const share = (part, whole) => (!(whole > 0) || !(part > 0) ? 0 : part >= whole ? 100 : Math.min(Math.max(Math.round(part / whole * 100), 1), 99));
const text = v => (typeof v === "string" ? v.trim() : "");
const num = v => (Number.isFinite(v) && v >= 0 ? Math.round(v) : 0);

// The ring: share of today done, the count left in its middle.
const ring = (d, s, big, small) => {
  const lw = d > 90 ? 12 : d > 40 ? 8 : 4, whole = s.left + s.done, frac = whole > 0 ? s.done / whole : 0, clear = s.at && s.left === 0;
  return ZStack({ width: d, height: d, accentable: true, label: frac >= 1 ? "Todo hecho hoy" : frac > 0 ? "En camino hoy" : "Sin empezar hoy" },
    Circle({ stroke: { color: ink, opacity: 0.16 }, lineWidth: lw, width: d - lw, height: d - lw }),
    Circle({ trim: [0, Math.max(frac, 0.001)], stroke: BERRY, lineWidth: lw, lineCap: "round", rotation: -90, width: d - lw, height: d - lw, hidden: frac <= 0 }),
    clear ? Icon("check", { font: big, weight: "bold", color: BERRY, label: "Todo listo" })
      : VStack({ spacing: 0 }, t(s.at ? s.left : "–", big, "bold", { contentTransition: "numericText", accentable: true }), small ? second(small, 15) : null));
};
const meta = (it, sec) => (sec && SECTIONS[it.s] ? SECTIONS[it.s][0] + " · " : "") + it.w;
const row = (it, h, z, sec, lines = 1) => HStack({ spacing: 10, height: h, ...LEFT },
  Circle({ fill: (SECTIONS[it.s] || ["", BERRY])[1], width: 10, height: 10 }),
  VStack({ align: "leading", spacing: 6, ...LEFT },
    t(it.t, z, "semibold", { lineLimit: lines, ...LEFT, privacy: true }),
    t(meta(it, sec), z, it.late ? "semibold" : "regular", { color: it.late ? LATE : gray, ...LEFT })));

widget = {
  layout: 2,
  initialState: { at: 0, day: "", left: 0, done: 0, items: [], menu: {} },
  refreshMinutes: 60,
  // The iPhone puts the newest data.json under "data", then runs load().
  async load(ctx) {
    const d = storage.get("data", null), at = d && typeof d.at === "string" ? Date.parse(d.at) : NaN, s = ctx.state;
    s.at = isNaN(at) ? 0 : at;
    s.day = d && /^\d{4}-\d{2}-\d{2}$/.test(d.day) ? d.day : "";
    s.left = num(d && d.left); s.done = num(d && d.done);
    s.items = (d && Array.isArray(d.items) ? d.items : []).filter(i => i && text(i.t)).slice(0, 8).map(i => ({ t: text(i.t), s: text(i.s), w: text(i.w) || "Sin fecha", late: i.late === true }));
    const m = d && d.menu && typeof d.menu === "object" ? d.menu : {};
    s.menu = Object.fromEntries(MEALS.map(([k]) => [k, text(m[k])]));
  },
  render(ctx) {
    const s = ctx.state, f = ctx.family, H = ctx.height, items = s.items, tall = f === "large" || f === "extraLarge", xl = f === "extraLarge";
    const base = { ...root, spacing: 0, align: "leading" };
    const old = s.at > 0 && ctx.now - s.at > 2 * DAY;
    const age = z => HStack({ spacing: 4, ...LEFT }, second("Datos de", z), Text({ date: s.at, style: "relative", font: z, color: gray, lineLimit: 1, ...LEFT }));
    const late = items.filter(i => i.late).length;
    const verdict = !s.at ? "Aún sin datos" : s.left === 0 ? "Todo listo" : late ? (late === 1 ? "1 atrasada" : late + " atrasadas") : "Vas bien";
    const empty = z => VStack({ align: "leading", spacing: 4, ...FULL, frameAlign: "leading" }, t(s.at ? "Nada pendiente" : "Aún sin datos", z, "semibold", LEFT), second(s.at ? "Disfruta el día" : "Llega cada mañana", 15, LEFT));

    // small and medium: a small ring with the count leads the Header, the items page under it.
    const head = (d, label, z) => Header({ spacing: 8, height: 32 }, ring(d, s, 15, false), z ? age(z) : t(label, 15, "semibold", { ...LEFT, minScale: 0.9 }));
    if (f === "small") {
      const h = H - 68;
      const one = i => VStack({ align: "leading", spacing: 4, height: h, ...LEFT }, t(i.t, 15, "semibold", { lineLimit: 3, ...LEFT, privacy: true }), Spacer({ minLength: 0 }), old ? Text({ date: s.at, style: "relative", font: 13, color: gray, lineLimit: 1, ...LEFT }) : t(i.w, 13, i.late ? "semibold" : "regular", { color: i.late ? LATE : gray, ...LEFT }));
      return VStack({ ...base, padding: { horizontal: 4, bottom: 4 } },
        items.length ? List({ id: "items", spacing: 0 }, head(30, "hoy"), items.map(one))
          : VStack({ align: "leading", spacing: 8, ...FULL, frameAlign: "topLeading", padding: { top: 4 } }, ring(56, s, 20, false), Spacer({ minLength: 0 }), t(verdict, 17, "semibold"), second(s.at ? "Nada pendiente" : "Llega cada mañana", 13)));
    }

    if (f === "medium") {
      const rh = (H - 72) / 2;
      return VStack({ ...base, padding: { horizontal: 4, bottom: 4 } },
        items.length ? List({ id: "items", spacing: 0 }, head(30, s.at && !s.left ? verdict : "por hacer hoy", old ? 15 : 0), items.map(i => row(i, rh, 13, true)))
          : HStack({ spacing: 20, ...FULL }, ring(104, s, 34, "por hacer"), empty(20)));
    }

    // large and extraLarge: the ring and the day on top, then the List; extraLarge adds today's menu.
    const day = s.day ? sayDay(dayAt(+s.day.slice(0, 4), +s.day.slice(5, 7), +s.day.slice(8, 10)), "es", { weekday: "long", day: "numeric", month: "long" }) : "Mi día";
    const wide = f === "extraWide", d = wide ? 120 : 72;
    const top = HStack({ spacing: 16, height: d }, ring(d, s, wide ? 34 : 28, wide ? "por hacer" : "hoy"),
      VStack({ align: "leading", spacing: 6, ...LEFT }, old ? age(15) : second(day.charAt(0).toUpperCase() + day.slice(1), 15, LEFT),
        t(verdict, 20, "semibold", { color: late ? LATE : ink, ...LEFT }),
        second(s.at ? s.done + " de " + (s.left + s.done) + " hechas hoy" : "Se llena cada mañana", 15, LEFT)));
    const cell = ([k, label]) => { const v = s.menu[k] && s.menu[k] !== "Aún sin planear" ? s.menu[k] : "";
      return VStack({ align: "leading", spacing: 2, ...LEFT }, second(label, 13), t(v || "Aún sin planear", 15, v ? "semibold" : "regular", { color: v ? ink : muted, ...LEFT, privacy: !!v })); };
    const menu = VStack({ align: "leading", spacing: 8, ...LEFT, height: 110 },
      HStack({ spacing: 6 }, Icon("fork-knife", { font: 17, color: BERRY }), t("Menú de hoy", 15, "semibold")),
      Grid({ hSpacing: 16, vSpacing: 8 }, GridRow(cell(MEALS[0]), cell(MEALS[1])), GridRow(cell(MEALS[2]), cell(MEALS[3]))));
    const listH = wide ? H - 40 : H - 40 - d - 16 - (xl ? 130 : 0), n = wide || xl ? 5 : 4, rh = Math.floor((listH - 32) / n);
    const list = items.length ? List({ id: "items", spacing: 0 }, Header({ height: 32 }, t("Pendientes", 17, "semibold", { ...LEFT, minScale: 0.9 })), items.map(i => row(i, rh, wide ? 15 : 13, true))) : empty(20);
    if (wide) return HStack({ ...base, spacing: 32, padding: { horizontal: 4, top: 4, bottom: 4 } },
      VStack({ align: "leading", spacing: 0, ...FULL }, top, Spacer({ minLength: 16 }), menu), VStack({ spacing: 0, ...FULL }, list));
    return VStack({ ...base, spacing: 16, padding: { horizontal: 4, top: 4, bottom: xl ? 4 : 0 } }, top, list, xl ? menu : null);
  },
  lockScreen: {
    circular: ctx => Gauge({ value: ctx.state.done, min: 0, max: Math.max(1, ctx.state.left + ctx.state.done), style: "circularCapacity", label: "Mi día", valueLabel: String(ctx.state.left) }),
    rectangular: ctx => { const s = ctx.state, i = s.items[0]; return VStack({ align: "leading", spacing: 0, ...LEFT }, Text(s.at ? s.left + " por hacer" : "Mi día", { font: 15, weight: "semibold", lineLimit: 1 }), i ? Text(i.t, { font: 13, lineLimit: 1, privacy: true }) : Text("Nada pendiente", { font: 13, lineLimit: 1 }), i ? Text(i.w, { font: 13, lineLimit: 1, color: "secondary" }) : null); },
    inline: ctx => Text(ctx.state.at ? ctx.state.left + " por hacer hoy" : "Mi día"),
  },
  extraWide: ctx => widget.render(ctx),
};
