// Static files are served directly by Cloudflare. This script runs only for:
// 1. Paths with no matching file (html_handling is "none", so files such as the Google Search Console
//    verification page keep their exact .html path, with no redirect). A path ending in "/" serves that
//    folder's index.html; the same path without the slash redirects to it; anything else is a plain 404.
// 2. Video files (run_worker_first in wrangler.jsonc), to answer HTTP Range requests with 206.
//    Safari on iPhone will not play a <video> whose server ignores Range.
export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    if (url.pathname.endsWith(".mp4")) return serveVideo(request, env);

    if (url.pathname.endsWith("/")) {
      url.pathname += "index.html";
      const res = await env.ASSETS.fetch(new Request(url, request));
      if (res.ok) return res;
    } else if (!/\.[a-z0-9]+$/i.test(url.pathname)) {
      // "/pricing" → 301 to "/pricing/" when that folder has an index.html, so links without the slash work.
      const probe = new URL(url);
      probe.pathname += "/index.html";
      const res = await env.ASSETS.fetch(new Request(probe, { method: "HEAD" }));
      if (res.ok) {
        url.pathname += "/";
        return Response.redirect(url.toString(), 301);
      }
    }
    return new Response("Not found", { status: 404, headers: { "content-type": "text/plain; charset=utf-8" } });
  },
};

async function serveVideo(request, env) {
  const headers = new Headers(request.headers);
  headers.delete("range");
  const full = await env.ASSETS.fetch(new Request(request.url, { method: "GET", headers }));
  if (!full.ok) return full;

  const range = request.headers.get("range");
  const match = range && /^bytes=(\d*)-(\d*)$/.exec(range.trim());
  const out = new Headers(full.headers);
  out.set("accept-ranges", "bytes");

  if (!match || (match[1] === "" && match[2] === "")) {
    return new Response(request.method === "HEAD" ? null : full.body, { status: 200, headers: out });
  }

  const body = await full.arrayBuffer();
  const size = body.byteLength;
  let start, end;
  if (match[1] === "") {
    start = Math.max(0, size - Number(match[2]));
    end = size - 1;
  } else {
    start = Number(match[1]);
    end = match[2] === "" ? size - 1 : Math.min(Number(match[2]), size - 1);
  }
  if (start >= size || start > end) {
    out.set("content-range", `bytes */${size}`);
    out.delete("content-length");
    return new Response(null, { status: 416, headers: out });
  }
  out.set("content-range", `bytes ${start}-${end}/${size}`);
  out.set("content-length", String(end - start + 1));
  return new Response(request.method === "HEAD" ? null : body.slice(start, end + 1), { status: 206, headers: out });
}
