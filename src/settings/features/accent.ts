import { readNum, updateStyle } from '../shared';
import { Rgb, harmonize, parseColor, readableTextOn, toCss } from './color';
import { paletteColor, sampleImageColor } from './accentColor';
import { patch, patchDescriptor } from '../../lifecycle/runtime';
import { applyDefaultGlowAccent } from './glow';
import { host } from '../../host';

const STORAGE = {
  mode: 'glowify-accent-mode',
  custom: 'glowify-custom-color',
  source: 'glowify-accent-source',
  saturation: 'glowify-accent-sat-boost',
  lightness: 'glowify-accent-light-boost',
};

const DEFAULTS = {
  mode: 'dynamic',
  custom: '#1DB954',
  source: 'background',
  saturation: 17,
  lightness: 11,
};

const SPOTIFY_GREEN: Rgb = [30, 215, 96];
const CACHE_LIMIT = 48;
const STYLE_ID = 'glowify-accent-style';
const READY_EVENT = 'glowifyAccentColorReady';
const SPOTIFY_CANVAS_GREEN = /^rgba?\(11%, 73%, 33%(?:, ([\d.]+%?))?\)$/;
const SPOTIFY_CANVASES = '.x-settings-equalizerPanelCanvas';
const BUSY_ANIMATIONS = '.glowify-player-icon.is-skipping';
const BUSY_RETRY_MS = 120;
const ACCENT_CSS = `
  .encore-dark-theme,
  .encore-base-set,
  .encore-inverted-set,
  .encore-inverted-dark-set,
  .encore-muted-accent-set,
  .encore-app-frame-set {
    --text-bright-accent: var(--glowify-accent) !important;
    --essential-bright-accent: var(--glowify-accent) !important;
    --text-positive: var(--glowify-accent) !important;
    --essential-positive: var(--glowify-accent) !important;
  }

  .encore-bright-accent-set,
  .encore-positive-set,
  :is(.e-10860-button-primary__inner, .e-101040-button-primary__inner, .e-101111-button-primary__inner),
  :is(.e-10860-legacy-chip__inner--selected, .e-101040-legacy-chip__inner--selected, .e-101111-legacy-chip__inner--selected),
  .ROfvcnNlxs6JfVH_rwuP [class*="-set"],
  .xVXuIjA9EC0vhgBkCebt {
    --background-base: var(--glowify-accent) !important;
    --background-highlight: var(--glowify-accent) !important;
    --background-press: var(--glowify-accent) !important;
    --background-elevated-base: var(--glowify-accent) !important;
    --background-elevated-highlight: var(--glowify-accent) !important;
    --background-elevated-press: var(--glowify-accent) !important;
    --background-tinted-base: var(--glowify-accent) !important;
    --background-tinted-highlight: var(--glowify-accent) !important;
    --background-tinted-press: var(--glowify-accent) !important;
    --decorative-subdued: var(--glowify-accent) !important;
    --text-base: var(--glowify-on-accent) !important;
  }

  .progress-bar {
    --is-active-fg-color: var(--glowify-accent) !important;
  }

  .main-contextMenu-menuItemButton[role="menuitemradio"][aria-checked="true"],
  .oiXDXjOV8uGz9xqtXOX0,
  .sodBS5DwlenOKgjOJ6yN,
  ._TG8k3eXXLkGbQ0UvRsu,
  .gCrpEv9v4Ys5hFfpLSzj:hover,
  .main-genericButton-button.main-genericButton-buttonActive,
  .oBOm_zADJabz8t7cxZKa,
  .cQ6_F8DdHO2G58RcKiAC,
  .H1DiWdN8wxz7SJd6u0qB button > svg,
  .jbXAJSMf8x8AAsj1HGlD,
  .nav-link.nav-link.nav-link:hover,
  .nav-link.nav-link.nav-link:focus,
  .bottom-link.bottom-link.bottom-link:hover,
  .footer--full .bottom-link--small.bottom-link--small.bottom-link--small:hover,
  .footer--full .bottom-button.bottom-button.bottom-button:hover,
  .footer--full .bottom-button.bottom-button.bottom-button span:hover,
  .x-settings-zoomButtonIcon[data-selected="true"],
  .ll8yckc2gXgpmL3jyAnc .dw8OGm5aUYYy8i0MtVly,
  .CDEzy64vbiIOxCrXhaK6.Sz5qb6J6p7kdGajxuIzD .DCIAhExFiXeTsHrcU1IL,
  .srWjKiIJaRkt41AsZluQ.NS0ylkbcmzfCwaHiPs_q .X9kLmfBS4n9c4182e7dO,
  .FgDXOXUPNW52mviPfMEp.Zb4Exze4HiVZ2jMxA4zh,
  .bKEhfxRlDp0lshCklPj4,
  .Gno_6Oax78goKeHdKbM1,
  .iM9i0_UuOL3gO1EdOUXv,
  .Lh8zwGVBO7koPfxXCZ3e {
    color: var(--glowify-accent) !important;
  }

  .p33yChVb9wlXzbQTPRxi,
  .LOqkT7y7zaLGQ1ljCnbX {
    border-bottom-color: var(--glowify-accent) !important;
  }

  ._TG8k3eXXLkGbQ0UvRsu {
    border-color: var(--glowify-accent) !important;
  }

  .xv7LCaMR_vWH_rO6npSg:focus-visible {
    outline-color: var(--glowify-accent) !important;
  }

  .V_vCWglT6t2SBC1_Cu4a {
    stroke: var(--glowify-accent) !important;
  }

  .NE4yAlqQDoSWgZD0pp36 [id*="-green"] stop {
    stop-color: var(--glowify-accent) !important;
  }

  .NE4yAlqQDoSWgZD0pp36 circle[stroke^="#1ED7" i] {
    stroke: var(--glowify-accent) !important;
  }

  .xVXuIjA9EC0vhgBkCebt,
  :is(.e-10860-chip-clear, .e-101040-chip-clear, .e-101111-chip-clear),
  .hJaHs3y_Xq6JdoHwJDZA,
  .LG6DAKWydhvZuZ7HhHfL,
  .gpCYVSooVl6Jo7VWniPJ,
  .KGLeC07fonh81Z2MeCMY,
  ._TG8k3eXXLkGbQ0UvRsu::after,
  .main-genericButton-button.main-genericButton-buttonActiveDot::after,
  input:checked ~ .x-toggle-indicatorWrapper,
  .pKI15pBUd31t0xpR9bub,
  .d1OekHbtrOgyuAV6E5U9[aria-checked="true"],
  .O4nOeARG2f4ThnHC5zX1 .cVEwXx8MP4bruicj2OLj,
  .wwpHnf5b7b0XB8cTEg_W:active {
    background-color: var(--glowify-accent) !important;
    color: var(--glowify-on-accent) !important;
  }

  .Gf9V3C4X_WPPfvjwXujC .gSipbKMQml_CRoFTzbDP:hover {
    background: color-mix(in srgb, var(--glowify-accent) 8%, transparent) !important;
  }

  .Gf9V3C4X_WPPfvjwXujC .gSipbKMQml_CRoFTzbDP:active {
    background: color-mix(in srgb, var(--glowify-accent) 12%, transparent) !important;
  }

  .FqiWi154c3cJkEYX_2ap {
    background: radial-gradient(
      82.95% 283.44% at 50% -160.29%,
      color-mix(in srgb, var(--glowify-accent) 30%, transparent) 0%,
      var(--gradient-color-bottom) 100%
    ) !important;
  }

  img[src*="equaliser-animated-green"],
  img[src*="equaliser-green"] {
    object-position: -100vw 0;
    background-color: var(--glowify-accent);
    mask: url("images/equaliser-animated-green.gif") center / contain no-repeat;
  }

  img[src*="equaliser-green.svg"] {
    mask-image: url("images/equaliser-green.svg");
  }
`;

const sampledColors = new Map<string, Rgb>();
const writtenVariables = new Map<string, string>();
let images: { backdrop: string | null; cover: string | null } = { backdrop: null, cover: null };
let requestedImage: string | null = null;
let dynamicBase: Rgb | null = null;
let activeColor: Rgb = SPOTIFY_GREEN;
let deferredRender = 0;

export function startAccent(): void {
  updateStyle(STYLE_ID, ACCENT_CSS);
  recolorSpotifyCanvases();
  render();
}

export function syncAccent(backdrop: string | null, cover: string | null): void {
  images = { backdrop, cover };
  void resolveDynamicBase();
}

export function refreshAccent(): void {
  requestedImage = null;
  render();
  void resolveDynamicBase();
}

export function selectAccentMode(mode: string): void {
  localStorage.setItem(STORAGE.mode, mode);
  render();
}

export function selectCustomAccent(color: string): void {
  localStorage.setItem(STORAGE.custom, color);
  render();
}

export function selectAccentSource(source: string): void {
  localStorage.setItem(STORAGE.source, source);
  void resolveDynamicBase();
}

export function setAccentSaturation(value: number): void {
  localStorage.setItem(STORAGE.saturation, String(value));
  render();
}

export function setAccentLightness(value: number): void {
  localStorage.setItem(STORAGE.lightness, String(value));
  render();
}

export function resetAccent(): void {
  Object.values(STORAGE).forEach((key) => localStorage.removeItem(key));
  refreshAccent();
}

export function applyGlowAccent(color: string): void {
  document.documentElement.style.setProperty('--glowify-glow-accent', color);
  localStorage.setItem('glowify-glow-mode', 'custom');
  localStorage.setItem('glowify-glow-color', color);
}

export function resetGlowAccentToDefault(): void {
  localStorage.setItem('glowify-glow-mode', 'default');
  applyDefaultGlowAccent();
}

function render(): void {
  window.clearTimeout(deferredRender);
  // A :root restyle mid-skip stutters the icon animation.
  if (document.querySelector(BUSY_ANIMATIONS)) {
    deferredRender = window.setTimeout(render, BUSY_RETRY_MS);
    return;
  }

  const dynamic = dynamicBase ? harmonize(dynamicBase, saturationFactor(), lightnessFactor()) : SPOTIFY_GREEN;
  const accent = activeAccent(dynamic);
  activeColor = accent;

  const dynamicChanged = writeVariable('--accent-color', toCss(dynamic));
  if (writeVariable('--glowify-accent', toCss(accent))) redrawSpotifyCanvases();
  writeVariable('--glowify-on-accent', readableTextOn(accent));

  if (dynamicChanged) window.dispatchEvent(new Event(READY_EVENT));
}

function activeAccent(dynamic: Rgb): Rgb {
  const mode = localStorage.getItem(STORAGE.mode) || DEFAULTS.mode;
  if (mode === 'dynamic') return dynamic;
  if (mode === 'custom') return parseColor(localStorage.getItem(STORAGE.custom) || DEFAULTS.custom) ?? SPOTIFY_GREEN;
  return SPOTIFY_GREEN;
}

function saturationFactor(): number {
  return readNum(STORAGE.saturation, DEFAULTS.saturation) / DEFAULTS.saturation;
}

function lightnessFactor(): number {
  return readNum(STORAGE.lightness, DEFAULTS.lightness) / DEFAULTS.lightness;
}

async function resolveDynamicBase(): Promise<void> {
  const image = accentImage();
  if (!image || image === requestedImage) return;
  requestedImage = image;

  const color = await colorOf(image);
  if (image !== requestedImage) return;

  dynamicBase = color;
  render();
}

function accentImage(): string | null {
  const source = localStorage.getItem(STORAGE.source) || DEFAULTS.source;
  return source === 'cover' ? images.cover : images.backdrop ?? images.cover;
}

async function colorOf(image: string): Promise<Rgb> {
  const cached = sampledColors.get(image);
  if (cached) return cached;

  const sampled = await sampleImageColor(image);
  if (sampled) {
    remember(image, sampled);
    return sampled;
  }

  const cover = images.cover && images.cover !== image ? await sampleImageColor(images.cover) : null;
  return cover ?? (await paletteColor(host.Player?.track?.uri)) ?? SPOTIFY_GREEN;
}

function remember(image: string, color: Rgb): void {
  if (sampledColors.size >= CACHE_LIMIT) sampledColors.delete(sampledColors.keys().next().value!);
  sampledColors.set(image, color);
}

function recolorSpotifyCanvases(): void {
  const strokeStyle = Object.getOwnPropertyDescriptor(CanvasRenderingContext2D.prototype, 'strokeStyle');
  if (!strokeStyle?.set) return;
  patchDescriptor(CanvasRenderingContext2D.prototype, 'strokeStyle', {
    ...strokeStyle,
    set(value: string | CanvasGradient | CanvasPattern) {
      strokeStyle.set!.call(this, typeof value === 'string' ? canvasAccent(value) : value);
    },
  });

  const addColorStop = CanvasGradient.prototype.addColorStop;
  patch(CanvasGradient.prototype, 'addColorStop', function (this: CanvasGradient, offset: number, color: string) {
    addColorStop.call(this, offset, canvasAccent(color));
  });
}

function redrawSpotifyCanvases(): void {
  document.querySelectorAll<HTMLCanvasElement>(SPOTIFY_CANVASES).forEach((canvas) => {
    canvas.style.width = 'calc(100% - 1px)';
    requestAnimationFrame(() => requestAnimationFrame(() => canvas.style.removeProperty('width')));
  });
}

function canvasAccent(color: string): string {
  const match = SPOTIFY_CANVAS_GREEN.exec(color);
  if (!match) return color;
  const [r, g, b] = activeColor.map(Math.round);
  return `rgba(${r}, ${g}, ${b}, ${match[1] ?? 1})`;
}

function writeVariable(name: string, value: string): boolean {
  if (writtenVariables.get(name) === value) return false;
  writtenVariables.set(name, value);
  document.documentElement.style.setProperty(name, value);
  return true;
}