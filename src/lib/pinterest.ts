const PINTEREST_HOST = /^([a-z0-9-]+\.)*pinterest(\.[a-z]{2,3}){1,2}$/;

export const isPinterestHost = (host: string) => host === "pin.it" || PINTEREST_HOST.test(host);

/** True for a link to a pin's page (or a pin.it share link), which is a web page rather than an image. */
export function isPinLink(src: string) {
  try {
    const { hostname, pathname } = new URL(src);
    return isPinterestHost(hostname) && (hostname === "pin.it" ? pathname.length > 1 : pathname.startsWith("/pin/"));
  } catch {
    return false;
  }
}

/** The picture a pin page advertises to link previews, if it's on Pinterest's image host. */
export function pinImage(html: string): URL | null {
  const tag = html.match(/<meta\b[^>]*\bproperty="og:image"[^>]*>/i)?.[0];
  const content = tag?.match(/\bcontent="([^"]+)"/i)?.[1];
  if (!content) return null;
  try {
    const url = new URL(content.replaceAll("&amp;", "&"));
    return url.protocol === "https:" && url.hostname.endsWith(".pinimg.com") ? url : null;
  } catch {
    return null;
  }
}
