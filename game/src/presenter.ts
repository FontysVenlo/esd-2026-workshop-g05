// on our own laptop at the projector: open the game with ?presenter.
// bigger text, and we can end the final quiz early if we're behind time.
// unlocking still needs the codeword, same as for everyone
export const presenter = new URLSearchParams(location.search).has("presenter");

const ZOOM_KEY = "graphql-workshop:zoom";

export function savedZoom() {
  const zoom = Number(localStorage.getItem(ZOOM_KEY));
  if (zoom >= 0.8 && zoom <= 2) return zoom;
  return presenter ? 1.4 : 1;
}

// only save what someone picked with A− / A+, otherwise the presenter default
// would never win after the game was opened once without ?presenter
export function applyZoom(zoom: number, save = false) {
  if (save) localStorage.setItem(ZOOM_KEY, String(zoom));
  document.documentElement.style.zoom = String(zoom);
}
