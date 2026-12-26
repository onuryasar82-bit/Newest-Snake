// Kitap Kurdu: kitabı kaldığı yerden açar, haftanın okunan günlerini piksel bir kurtla gösterir.
const BOOK = "https://claude.ai/artifact/L2zPpQt6rfm8oc2S44NX88";
const settingsOf = ctx => ctx.settings ?? Object.fromEntries(Object.entries(widget.settings).map(([key, s]) => [key, s.default]));
const FULL = { maxWidth: "infinity", maxHeight: "infinity" }, LEFT = { maxWidth: "infinity", frameAlign: "leading" };
const DAY = 86400000;
const dayAt = (year, month, day) => Date.UTC(year, month - 1, day) / DAY;
const FORMATS = new Map(), formatOf = (locale, options) => { const key = locale + JSON.stringify(options); if (!FORMATS.has(key)) FORMATS.set(key, new Intl.DateTimeFormat(locale, options)); return FORMATS.get(key); };
const dayOf = (when, zone) => {
  if (typeof when === "string" && /^\d{4}-\d{2}-\d{2}([T ][\d:.]+)?$/.test(when)) return dayAt(+when.slice(0, 4), +when.slice(5, 7), +when.slice(8, 10));
  if (typeof when === "number" && Math.abs(when) < 1e7) return when;
  const date = new Date(typeof when === "number" && when >= 1e9 && when < 4e9 ? when * 1000 : when ?? NaN), p = {};
  if (isNaN(date)) return NaN;
  for (const { type, value } of formatOf("en-US", { timeZone: zone, year: "numeric", month: "numeric", day: "numeric" }).formatToParts(date)) p[type] = +value;
  return dayAt(p.year, p.month, p.day);
};
const partsOf = day => { const d = new Date(day * DAY); return { year: d.getUTCFullYear(), month: d.getUTCMonth() + 1, n: d.getUTCDate(), weekday: d.getUTCDay() }; };
const daysFrom = (first, n) => Array.from({ length: n }, (_, i) => first + i);
const midnights = (now, n = 3) => Array.from({ length: n }, (_, i) => { const d = new Date(now); return { at: new Date(d.getFullYear(), d.getMonth(), d.getDate() + i + 1).getTime() + 1000, state: {} }; });
const weekOf = (day, firstWeekday = 0) => daysFrom(day - (partsOf(day).weekday - firstWeekday + 7) % 7, 7);
const monthGrid = (year, month, firstWeekday = 0) => { const first = weekOf(dayAt(year, month, 1), firstWeekday)[0], weeks = Math.ceil((dayAt(year, month + 1, 1) - first) / 7); return Array.from({ length: weeks }, (_, w) => daysFrom(first + w * 7, 7).map(day => ({ day, n: partsOf(day).n, inMonth: partsOf(day).month === (month + 11) % 12 + 1 }))); };
const streak = (markOf, today) => { if (markOf(today) === false) return 0; let n = 0; for (let day = markOf(today) ? today : today - 1; markOf(day) && n < 3660; day--) n++; return n; };

const SHORT = ["Pzt", "Sal", "Çar", "Per", "Cum", "Cmt", "Paz"];
const MONTHS = ["Ocak", "Şubat", "Mart", "Nisan", "Mayıs", "Haziran", "Temmuz", "Ağustos", "Eylül", "Ekim", "Kasım", "Aralık"];
const C = { ground: { light: "#A9C022", dark: "#12180A" }, ink: { light: "#1B2405", dark: "#B9D148" }, gray: { light: "#1B2405D9", dark: "#B9D148C8" }, food: { light: "#B3261E", dark: "#FF7A5C" } };
const t = (s, font, weight = "regular", o = {}) => Text(String(s), { font, weight, color: C.ink, lineLimit: 1, ...o });
const ROOT = { containerBackground: { linear: [C.ground, C.ground] }, tint: C.ink, color: C.ink, lineGap: 3, padding: 4, align: "leading", spacing: 0, ...FULL };

const info = ctx => {
  const today = dayOf(ctx.now, ctx.timeZone), log = ctx.state.log, read = d => (log[d] ? true : undefined), week = weekOf(today, 1);
  return { today, read, week, n: week.filter(read).length, done: !!read(today), run: streak(read, today), book: String(settingsOf(ctx).title || "").trim() || "Kitabım" };
};
// Kurt: her gün 5 x 5 piksel. Okunan gün gövde, bugün baş, gelecek gün yem, okunmayan gün tek nokta. per: bir sıradaki gün
const worm = (i, per, width) => {
  const rows = Math.ceil(7 / per), cols = per * 6 - 1, R = rows * 6 - 1, g = Array(cols * R).fill(null), put = (r, c, v) => { g[r * cols + c] = v; };
  const at = k => { const r = Math.floor(k / per), back = r % 2 === 1, c = back ? per - 1 - k % per : k % per; return { r: r * 6, c: c * 6, back }; };
  i.week.forEach((d, k) => {
    const p = at(k), on = i.read(d), now = d === i.today;
    if (on || now) for (let y = 0; y < 5; y++) for (let x = 0; x < 5; x++) put(p.r + y, p.c + x, now && y === 1 && x === (p.back ? 1 : 3) ? null : on ? 1 : 0.3);
    else if (d > i.today) for (const [y, x] of [[1, 2], [2, 1], [2, 3], [3, 2]]) put(p.r + y, p.c + x, C.food);
    else put(p.r + 2, p.c + 2, 0.45);
    if (k && on && i.read(d - 1)) { const q = at(k - 1); for (let s = 1; s < 4; s++) q.r === p.r ? put(p.r + s, Math.min(p.c, q.c) + 5, 1) : put(q.r + 5, p.c + s, 1); }
  });
  return Dots({ data: g, columns: cols, gap: 0.12, shape: "square", color: C.ink, empty: "clear", width, height: width * R / cols, accentable: true, label: "Bu hafta okunan gün: " + i.n });
};
const go = ({ margin, ...o } = {}) => Link(BOOK, { margin }, HStack({ spacing: 6, height: 40, background: C.ink, clip: "capsule", padding: { horizontal: 16 }, ...o }, o.icon === false ? null : Icon("book-open", { font: 17, color: C.ground, style: "fill" }), t("Devam et", o.font ?? 15, "semibold", { color: C.ground, padding: { trailing: o.icon === false ? 0 : 4 } })));
const tick = (i, { margin, ...o } = {}) => Button({ action: "mark", margin }, HStack({ spacing: 6, height: 32, padding: { horizontal: 12 }, border: { color: { color: C.ink, opacity: 0.35 }, width: 1 }, clip: "capsule", ...o },
  Icon(i.done ? "check-circle" : "circle", { label: i.done ? "Bugün okundu" : "Bugün okunmadı", font: 17, color: C.ink, style: i.done ? "fill" : "regular", effect: { value: i.done ? 1 : 0 } }), t("Okudum", 15, "semibold", { padding: { trailing: 4 } })));
const hero = i => VStack({ align: "leading", spacing: 2 }, t("Bu hafta", 15, "regular", { color: C.gray }), t(i.n + " gün", 34, "bold", { contentTransition: "numericText" }));
const names = (w, list) => HStack({ spacing: w / 23, width: w }, list.map(k => t(k === null ? " " : SHORT[k], w > 310 ? 15 : 13, "regular", { color: C.gray, width: w * 5 / 23 })));
// Büyük boyların gövdesi: sayı, kıvrılan kurt, kitap ve düğme
const main = (i, w) => VStack({ align: "leading", spacing: 0, width: w, height: 318 },
  HStack({ align: "top", spacing: 8, maxWidth: "infinity" }, hero(i), Spacer(), tick(i, { margin: { trailing: -4 } })),
  Spacer({ minLength: 8 }), names(w, [0, 1, 2, 3]), VStack({ spacing: 0, padding: { vertical: w > 310 ? 1 : 6 } }, worm(i, 4, w)), names(w, [null, 6, 5, 4]), Spacer({ minLength: 8 }),
  HStack({ spacing: 12, maxWidth: "infinity" }, t(i.book, 17, "semibold", { lineLimit: 2, minScale: 0.8, ...LEFT }), go({ margin: { trailing: -4 } })));
const month = (i, w, pitch) => {
  const p = partsOf(i.today), grid = monthGrid(p.year, p.month, 1), all = grid.flat().filter(c => c.inMonth && i.read(c.day)).length;
  return VStack({ align: "leading", spacing: 0, width: w },
    HStack({ spacing: 8, maxWidth: "infinity", padding: { bottom: 8 } }, t(MONTHS[p.month - 1], 17, "semibold", LEFT), t(i.run > 1 ? "Seri " + i.run + " gün" : all + " gün okundu", 15, "regular", { color: C.gray })),
    grid.map(row => HStack({ spacing: 0, maxWidth: "infinity", height: pitch }, row.map(c => {
      const on = c.inMonth && i.read(c.day), now = c.day === i.today;
      return t(c.inMonth ? c.n : " ", 13, on || now ? "bold" : "regular", { monospacedDigit: true, width: w / 7 - 4, height: pitch - 3, margin: { horizontal: 2 }, color: on ? C.ground : C.ink, background: on ? C.ink : now ? { color: C.ink, opacity: 0.2 } : "clear", border: on ? { color: C.ink, width: 2 } : undefined });
    }))));
};

widget = {
  layout: 2,
  initialState: { log: {} },
  refreshMinutes: 720,
  settings: { title: { title: "Başlık", type: "text", default: "" } },
  timeline(ctx) { return midnights(ctx.now); },
  actions: {
    async mark(ctx) { const d = dayOf(ctx.now, ctx.timeZone), log = ctx.state.log; if (log[d]) delete log[d]; else log[d] = 1; for (const k of Object.keys(log)) if (+k < d - 1000) delete log[k]; },
    async log(ctx) { ctx.state.log[dayOf(ctx.now, ctx.timeZone)] = 1; },
  },
  render(ctx) {
    const i = info(ctx), f = ctx.family, w = ctx.width - 40, long = i.book.length > 11;
    if (f === "small") return VStack(ROOT, worm(i, 4, long ? w * 0.86 : w), Spacer({ minLength: 0 }), t(i.book, long ? 13 : 17, "bold", { lineLimit: long ? 2 : 1, lineGap: 0, ...LEFT }), Spacer({ minLength: 0 }),
      HStack({ spacing: 8, margin: { horizontal: -4, bottom: -4 } }, go({ icon: false, height: 36, font: 13, padding: 0, width: w - 36 }),
        Button({ action: "mark" }, Icon(i.done ? "check-circle" : "circle", { label: i.done ? "Bugün okundu" : "Bugün okudum", font: 20, color: C.ink, style: i.done ? "fill" : "regular", width: 36, height: 36, effect: { value: i.done ? 1 : 0 } }))));
    if (f === "medium") return VStack(ROOT,
      HStack({ spacing: 8, maxWidth: "infinity" }, t(i.book, 17, "semibold", { minScale: 0.8, ...LEFT }), tick(i, { margin: { trailing: -4 } })),
      Spacer({ minLength: 4 }), worm(i, 7, w), Spacer({ minLength: 4 }),
      HStack({ spacing: 8, maxWidth: "infinity", margin: { bottom: -4 } }, t("Bu hafta " + i.n + " gün", 15, "regular", { color: C.gray, contentTransition: "numericText", ...LEFT }), go({ height: 36, margin: { trailing: -4 } })));
    if (f === "large") return VStack(ROOT, main(i, w));
    if (f === "extraWide") { const h = (w - 32) / 2; return HStack({ ...ROOT, align: "top", spacing: 32 }, main(i, h), month(i, h, 48)); }
    return VStack(ROOT, main(i, w), Spacer({ minLength: 16 }), month(i, w, 25));
  },
  extraWide: ctx => widget.render(ctx),
  lockScreen: {
    circular: ctx => { const i = info(ctx); return Gauge({ value: i.n, max: 7, valueLabel: String(i.n), label: "gün", style: "circularCapacity" }); },
    rectangular: ctx => { const i = info(ctx); return VStack({ align: "leading", spacing: 3, ...LEFT }, HStack({ spacing: 4 }, Icon("book-open", { font: 14, style: "fill" }), Text("Kitap Kurdu", { font: 15, weight: "semibold", lineLimit: 1 })), Text("Bu hafta " + i.n + " gün", { font: 15, lineLimit: 1 }), Progress({ value: i.n, total: 7 })); },
    inline: ctx => Text("Bu hafta " + info(ctx).n + " gün okudun"),
  },
  control: ctx => { const i = info(ctx); return { title: "Okudum", value: i.done ? "Bugün okundu" : "Bugün bekliyor", icon: "book-open", action: "log" }; },
};
