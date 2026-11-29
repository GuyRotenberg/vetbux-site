// Runs only when no static file matches the path (html_handling is "none", so files such as the
// Google Search Console verification page are served at their exact .html path, with no redirect).
// A path ending in "/" serves that folder's index.html; anything else is a plain 404.
export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname.endsWith("/")) {
      url.pathname += "index.html";
      const res = await env.ASSETS.fetch(new Request(url, request));
      if (res.ok) return res;
    }
    return new Response("Not found", { status: 404, headers: { "content-type": "text/plain; charset=utf-8" } });
  },
};
