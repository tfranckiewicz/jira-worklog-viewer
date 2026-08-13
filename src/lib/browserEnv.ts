/**
 * Extension pages are served from a browser-specific protocol:
 * "chrome-extension:" in Chrome/Edge, "moz-extension:" in Firefox.
 * Checking only the Chrome variant hides the popup-only UI in Firefox.
 */
export function isExtensionPage(): boolean {
  return window.location.protocol === "chrome-extension:" || window.location.protocol === "moz-extension:"
}
