export function sameOrigin(request: Request) {
  const origin = request.headers.get("origin");
  if (!origin) return false;
  try {
    const url = new URL(request.url);
    const source = new URL(origin);
    const requestHost = request.headers.get("host") ?? url.host;
    return source.host.toLowerCase() === requestHost.toLowerCase() && source.protocol === url.protocol;
  } catch { return false; }
}

export const noStore = { "Cache-Control": "no-store" };
