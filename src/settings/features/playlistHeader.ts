import { updateStyle } from '../shared';

const STYLE_ID = "glowify-playlist-header-style";

const HEADER = ".main-entityHeader-container";

function updatePlaylistHeaderCss(show: boolean) {
  const css = show
    ? ""
    : `${HEADER} { backdrop-filter: none !important; -webkit-backdrop-filter: none !important; box-shadow: none !important; }`;
  updateStyle(STYLE_ID, css);
}

export function applyPlaylistHeader(mode: string) {
  const m = mode === "show" ? "show" : "hide";
  localStorage.setItem("glowify-playlist-header-mode", m);
  updatePlaylistHeaderCss(m === "show");
}

export function applySavedPlaylistHeader() {
  const saved = localStorage.getItem("glowify-playlist-header-mode") || "show";
  updatePlaylistHeaderCss(saved === "show");
}