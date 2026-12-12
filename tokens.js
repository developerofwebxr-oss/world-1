// The pocket's look, in one place (Part S). Taken from the Kepta website's own style.css (its :root block, buttons and
// panels), not invented here. The page turns these into CSS variables (applyTokens); the in-world panel, the stage
// and the thumbnails read the same values. A JS module rather than a stylesheet so that every list of the pocket's
// files that follows imports (deploy/stage.mjs, the host kit) carries it.
export const TOKENS = Object.freeze({
  // style.css :root, unchanged
  bg: '#000000', panel: '#090c0b', 'panel-2': '#101514', line: '#1e2925', 'line-2': '#2f3f39',
  text: '#f1f5f3', body: '#b6c0bb', muted: '#909b96', mint: '#a4ffd5', 'mint-ink': '#00160c', pink: '#ff3d9e',
  sans: 'system-ui, -apple-system, "Segoe UI Variable Text", "Segoe UI", Roboto, "Helvetica Neue", sans-serif',
  data: 'ui-monospace, "SF Mono", Menlo, Consolas, "Roboto Mono", monospace',
  ease: 'cubic-bezier(0.16, 1, 0.3, 1)',
  'r-panel': '1.5rem', 'r-inner': '1rem',       // --r-panel (its smaller end) and --r-inner
  // values the site writes in its rules: .btn:hover, .btn and .nav radius, .hero gradient ends
  'mint-hover': '#c9ffe6', 'r-btn': '0.75rem', 'r-bar': '1.125rem', 'stage-top': '#050706', 'stage-low': '#070a09',
  // The pocket's own warning colours (ruling S6): test invoice and real money. The website has none, and is not changed
  warn: '#e6c229', 'warn-ink': '#111111', real: '#8a1c1c',
});
/** A three.js-friendly number: hex('mint') → 0xa4ffd5. */
export const hex = (name) => parseInt(TOKENS[name].slice(1), 16);
export function applyTokens(root = document.documentElement) { for (const [k, v] of Object.entries(TOKENS)) root.style.setProperty('--' + k, v); }
