// Novidades do Claude e do motion design com IA: cada novidade é um quadro de filme na própria cor,
// com o objeto 3D do widget da web renderizado como imagem (pasta img/ do repositório).
const IMG = "https://raw.githubusercontent.com/julianomds/widget-3d-sobre-novidades-do-claude/main/iphone-widget/img/";
const NEWS = [
  { g: "Claude", img: "quebra-cabeca", name: "Opus 5.6", title: "Opus 5.6 e Sonnet 5.6", text: "Enxergam melhor e entendem espaço", when: "21 dez", who: "Sonnet no plano Free", url: "https://www.anthropic.com/claude-opus-5-6-and-sonnet-5-6", bg: "#FF6F4D", ink: "#240B05", deep: "#5E1F0E" },
  { g: "Claude", img: "impressora", name: "3D Builds", title: "Claude 3D Builds", text: "Descreva um objeto, receba em 3D", when: "21 dez", who: "Pro, Max e Ultra", url: "https://claude.com/changelog/design-3d-parts-in-claude", bg: "#2743E6", ink: "#FFFFFF", deep: "#14226E" },
  { g: "Claude", img: "design", name: "Design", title: "Claude Design no chat", text: "Da ideia ao layout na mesma conversa", when: "14 dez", who: "Todos os planos", url: "https://claude.com/changelog/claude-design-built-into-claude", bg: "#FFCB2E", ink: "#241A00", deep: "#4A3700" },
  { g: "Claude", img: "celular", name: "Widgets", title: "Widgets do Claude", text: "Peça no chat, use na tela inicial", when: "14 dez", who: "Pro, Max e Ultra", url: "https://claude.com/changelog/home-screen-widgets-from-claude", bg: "#FFB0CF", ink: "#33071C", deep: "#5C1535" },
  { g: "Motion", img: "motion", name: "Motion", title: "Motion saiu do beta", text: "Anima gráficos e textos com código", when: "17 dez", who: "Team e Enterprise", url: "https://claude.com/changelog/claude-motion-is-now-generally-available", bg: "#CF2622", ink: "#FFFFFF", deep: "#6B1210" },
  { g: "Motion", img: "camera", name: "Kling 4.5", title: "Kling 4.5 no Runway", text: "Clipes de 3 a 45 s, com áudio nativo", when: "15 dez", who: "Versão prévia", url: "https://runway.com/changelog", bg: "#4A4349", ink: "#FFFFFF", deep: "#2E292D" },
  { g: "Motion", img: "personagem", name: "Runway", title: "Troca de personagem", text: "Mande vídeo e foto, troque quem aparece", when: "15 dez", who: "Runway pago", url: "https://runway.com/changelog", bg: "#86CDFF", ink: "#04203A", deep: "#0E3B5E" },
  { g: "Motion", img: "filme", name: "HTML", title: "HTML vira vídeo", text: "HyperFrames renderiza código em MP4", when: "GitHub", who: "Grátis e aberto", url: "https://github.com/heygen-com/hyperframes", bg: "#FF9A2E", ink: "#2A1200", deep: "#5A2A00" },
];
const FILM = "#151214", PAPER = "#FFF3EA", SLOT = 3 * 3600000, ALL = "Tudo";
const FULL = { maxWidth: "infinity", maxHeight: "infinity" };
const LEFT = { maxWidth: "infinity", frameAlign: "leading", textAlign: "leading" };
const settingsOf = ctx => ctx.settings ?? Object.fromEntries(Object.entries(widget.settings).map(([key, s]) => [key, s.default]));
const itemsOf = ctx => { const c = settingsOf(ctx).category; return c === "Claude" ? NEWS.slice(0, 4) : c === "Motion com IA" ? NEWS.slice(4) : NEWS; };
// A novidade da vez anda sozinha a cada 3 horas; os botões somam a esse passo.
const mod = (a, n) => ((a % n) + n) % n, stepOf = ctx => Math.floor(ctx.now / SLOT), at = ctx => mod(stepOf(ctx) + ctx.state.shift, itemsOf(ctx).length);
const pin = (x, y, w, h, node) => ZStack({ width: w, height: h, offset: { x, y } }, node);

// Película em UM Path: o que sobra depois dos furos. wide: corre na horizontal.
const film = (w, h, wide) => {
  const L = wide ? w : h, S = wide ? h : w, n = Math.min(18, Math.round(L / 20)), p = L / n, d = [];
  const r = (a0, b0, a1, b1) => { const q = (a, b) => (wide ? [a / L, b / S] : [b / S, a / L]); d.push(["M", ...q(a0, b0)], ["L", ...q(a1, b0)], ["L", ...q(a1, b1)], ["L", ...q(a0, b1)], ["Z"]); };
  r(0, 0, L, 5); r(0, 11, L, S - 11); r(0, S - 5, L, S);
  for (let i = 0; i < n; i++) { r(i * p, 4.5, i * p + p / 2, 11.5); r(i * p, S - 11.5, i * p + p / 2, S - 4.5); }
  return Path({ d, fill: FILM, width: w, height: h });
};
const pic = (n, w, h, pad = 0) => Image(IMG + n.img + ".png", { mode: "fit", media: true, label: n.name, width: w - 2 * pad, height: h - 2 * pad });
// O quadro na cor da novidade; o objeto 3D é maior que ele e salta para fora.
const cel = (n, w, h) => RoundedRectangle({ radius: 6, fill: n.bg, width: w, height: h });

widget = {
  layout: 2,
  settings: { category: { title: "Categoria", type: "list", choices: [ALL, "Claude", "Motion com IA"], default: ALL } },
  initialState: { shift: 0 },
  refreshMinutes: 720,
  timeline(ctx) { const s = stepOf(ctx); return Array.from({ length: 9 }, (_, i) => ({ at: (s + 1 + i) * SLOT + 1000, state: {} })); },
  actions: {
    next(ctx) { ctx.state.shift = mod(ctx.state.shift + 1, 840); },
    back(ctx) { ctx.state.shift = mod(ctx.state.shift - 1, 840); },
    pick(ctx, a) { ctx.state.shift = mod(ctx.state.shift + a.i - at(ctx), 840); },
  },
  leftOut: { small: ["back", "pick"], medium: ["pick"], large: ["next", "back"], extraLarge: ["pick"] },
  render(ctx) {
    const W = ctx.width, H = ctx.height, f = ctx.family, items = itemsOf(ctx), N = items.length, i = at(ctx), n = items[i], before = items[mod(i - 1, N)], after = items[mod(i + 1, N)];
    const ink = { light: n.ink, dark: "#FFFFFF" }, soft = { light: n.ink + "CC", dark: "#FFFFFFCC" }, ground = { light: n.bg, dark: n.deep };
    const root = { containerBackground: { linear: [ground, ground] }, fullBleed: true, padding: 0, align: "topLeading", frameAlign: "topLeading", tint: ink, color: ink, lineGap: 3, ...FULL };
    const t = (s, font, weight, o = {}) => Text(s, { font, weight, lineLimit: 1, color: ink, ...o }), gray = (s, o) => t(s, 13, "regular", { color: soft, ...o });
    const arrow = (icon, label, action) => Button({ action }, Icon(icon, { label, font: 17, weight: "bold", color: ground, width: 32, height: 32, background: ink, clip: "circle" }));
    const move = { id: "n" + n.img, transition: "push:trailing", animation: { curve: "bouncy", value: n.img } };

    const words = (w, size, lines) => VStack({ align: "leading", spacing: 6, width: w }, t(n.title, size, "bold", { lineLimit: 2, ...LEFT, accentable: true }), gray(n.text, { font: 15, lineLimit: lines, ...LEFT }), t(n.when + " · " + n.who, 15, "semibold", { lineLimit: 2, ...LEFT }));
    const arrows = () => HStack({ spacing: 8, margin: { leading: -4 } }, arrow("caret-left", "Novidade anterior", "back"), arrow("caret-right", "Próxima novidade", "next"));

    // Pequeno: a película passa por cima e o próximo quadro entra pela direita, com o botão.
    if (f === "small") {
      const S = 80, fw = 78, fh = 48, x = 30, top = S + 8, h = H - top - 18;
      return ZStack(root, film(W, S, true), pin(x - fw - 6, 16, fw, fh, cel(before, fw, fh)), pin(x, 16, fw, fh, cel(n, fw, fh)), pin(x + fw + 6, 16, fw, fh, cel(after, fw, fh)),
        pin(x + 1, 2, 76, 76, ZStack(move, pic(n, 76, 76))),
        pin(W - 48, 24, 32, 32, Button({ action: "next" }, Icon("caret-right", { label: "Próxima novidade", font: 17, weight: "bold", color: FILM, width: 32, height: 32, background: PAPER, clip: "circle" }))),
        ZStack({ align: "topLeading", width: W - 40, height: h, offset: { x: 20, y: top } }, VStack({ align: "leading", spacing: 0, width: W - 40, height: h }, Link(n.url, t(n.title, 13, "bold", { lineLimit: 2, ...LEFT, height: 36, frameAlign: "topLeading", accentable: true })), Spacer({ minLength: 0 }), gray(n.when, LEFT))));
    }
    // Médio: a película desce pela direita; à esquerda, o que é, em uma frase.
    if (f === "medium") {
      const S = 134, fw = S - 32, fh = 100, y = (H - fh) / 2, sx = W - S - 16, w = sx - 20 - 12;
      return ZStack(root, pin(sx, 0, S, H, film(S, H, false)), [[before, y - fh - 6], [n, y], [after, y + fh + 6]].map(([m, yy]) => pin(sx + 16, yy, fw, fh, cel(m, fw, fh))),
        pin(sx + 3, (H - 128) / 2, 128, 128, ZStack({ ...move, transition: "push:bottom" }, pic(n, 128, 128))),
        VStack({ align: "leading", spacing: 0, width: w, height: H - 36, offset: { x: 20, y: 20 } },
          Link(n.url, VStack({ align: "leading", spacing: 6, width: w }, t(n.title, 15, "bold", { lineLimit: 2, ...LEFT, accentable: true }), gray(n.text, { lineLimit: 2, ...LEFT }))), Spacer({ minLength: 0 }),
          HStack({ spacing: 12 }, arrows(), gray(n.when))));
    }
    // Grande: a novidade da vez e a folha de contato, onde cada quadro é um botão.
    const PW = f === "extraWide" ? 351 : W, rows = N > 4 ? 2 : 1, sheetH = 144, SH = rows > 1 ? 68 : 144, top = H - sheetH - 20, cw = (PW - 32 - 18) / 4, big = 130;
    const cell = (m, k) => Button({ action: "pick", args: { i: k }, label: m.title + (k === i ? ", na tela" : "") }, ZStack({ width: cw, height: SH - 30, background: m.bg, cornerRadius: 6, border: k === i ? { color: PAPER, width: 3 } : undefined }, pic(m, cw, SH - 30, 3)));
    const sheet = () => pin(0, top, PW, sheetH, VStack({ spacing: 8 }, Array.from({ length: rows }, (_, r) => ZStack({ width: PW, height: SH }, film(PW, SH, true), HStack({ spacing: 6 }, items.slice(r * 4, r * 4 + 4).map((m, c) => cell(m, r * 4 + c)))))));
    const hero = (h, iw, foot) => ZStack({ align: "topLeading", width: PW - 40, height: h, offset: { x: 20, y: 20 } }, HStack({ align: "top", spacing: 12, width: PW - 40, height: h, frameAlign: "top" },
      VStack({ align: "leading", spacing: 0, width: PW - 52 - iw, height: h, frameAlign: "topLeading" }, Link(n.url, words(PW - 52 - iw, 17, 3)), foot ? Spacer({ minLength: 0 }) : null, foot), ZStack({ width: iw, height: h }, ZStack(move, pic(n, iw, iw)))));
    // A lista corre ao lado de uma película vertical: cada linha tem o seu quadro.
    const list = (x, w, h) => { const rh = (h - 32) / N, q = Math.min(rh - 8, 44);
      return [pin(x - 20, H - 20 - h + 34, 70, h - 14, film(70, h - 14, false)), ZStack({ width: w, height: h, offset: { x, y: H - 20 - h } }, List({ id: "todas", spacing: 0 }, Header({ height: 32 }, t(N + " novidades", 17, "semibold", LEFT)),
        items.map(m => Link(m.url, HStack({ spacing: 12, height: rh, ...LEFT }, ZStack({ align: "leading", width: 46, height: rh, frameAlign: "leading" }, cel(m, 30, rh - 8), pic(m, 30, q)), t(m.title, 13, "semibold", LEFT), gray(m.when, { fixedSize: true }))))))]; };
    if (f === "extraLarge") return ZStack(root, hero(H - 340, 150, arrows()), list(20, W - 40, 288));
    return ZStack(root, hero(top - 32, big), sheet(), f === "extraWide" ? list(PW + 32, W - PW - 52, H - 40) : null);
  },
  extraWide: ctx => widget.render(ctx),
};
