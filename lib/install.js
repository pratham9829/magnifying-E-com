// Inline script for the root layout: captures the browser's one-time `beforeinstallprompt` event as early as
// possible (before React hydrates) so the "Install app" buttons in components/InstallApp.js can use it.
export const INSTALL_CAPTURE_SCRIPT = `window.addEventListener("beforeinstallprompt",function(e){e.preventDefault();window.__bip=e;window.dispatchEvent(new Event("bip-ready"));});window.addEventListener("appinstalled",function(){window.__bip=null;window.__appInstalled=true;window.dispatchEvent(new Event("bip-ready"));});`;
