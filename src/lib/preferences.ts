/*
 * User preferences shared between paxa.dev and en.paxa.dev.
 *
 * localStorage is isolated per subdomain, so preferences live in a cookie
 * scoped to the parent domain. localStorage remains as a fallback for
 * preferences saved before the cookie existed and for blocked cookies.
 */

export const THEME_KEY = "paxa-theme";
export const FONT_SIZE_KEY = "paxa-font-size";
export const LOCALE_KEY = "paxa-locale";

const MAX_AGE = 60 * 60 * 24 * 365;

export function readPreference(key: string): string | null {
  try {
    const prefix = `${key}=`;
    const entry = document.cookie
      .split("; ")
      .find((item) => item.startsWith(prefix));
    if (entry) return decodeURIComponent(entry.slice(prefix.length));
  } catch {}
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}

export function writePreference(key: string, value: string): void {
  const { hostname, protocol } = window.location;
  const isProduction =
    hostname === "paxa.dev" || hostname.endsWith(".paxa.dev");
  const domain = isProduction ? "; Domain=paxa.dev" : "";
  const secure = protocol === "https:" ? "; Secure" : "";
  try {
    // biome-ignore lint/suspicious/noDocumentCookie: Cookie Store API lacks full browser support
    document.cookie = `${key}=${encodeURIComponent(value)}; Path=/; Max-Age=${MAX_AGE}; SameSite=Lax${domain}${secure}`;
  } catch {}
  try {
    localStorage.setItem(key, value);
  } catch {}
}

/** Runs in <head>, before first paint, to avoid a flash of the wrong style. */
export const preferencesScript = `(function(){
function read(k){
try{var m=document.cookie.match(new RegExp("(?:^|; )"+k+"=([^;]*)"));if(m)return decodeURIComponent(m[1])}catch(e){}
try{return localStorage.getItem(k)}catch(e){return null}
}
var d=document.documentElement,t=read("${THEME_KEY}"),s=read("${FONT_SIZE_KEY}");
if(t!=="light"&&t!=="dark")t=window.matchMedia&&matchMedia("(prefers-color-scheme: light)").matches?"light":"dark";
d.setAttribute("data-theme",t);
if(s&&/^[0-9]{2}px$/.test(s))d.style.fontSize=s;
})()`;
