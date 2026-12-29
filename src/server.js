import { readFile } from "node:fs/promises";
import { createServer } from "node:http";
import { pathToFileURL } from "node:url";

import { Notes } from "./notes.js";

const PAGES = {
  "/": ["index.html", "text/html; charset=utf-8"],
  "/app.js": ["app.js", "text/javascript; charset=utf-8"],
  "/style.css": ["style.css", "text/css; charset=utf-8"],
};
const MAX_BODY = 10_000;

const json = (response, status, body) => {
  response.writeHead(status, { "content-type": "application/json; charset=utf-8" });
  response.end(JSON.stringify(body));
};

async function bodyOf(request) {
  let text = "";
  for await (const chunk of request) {
    text += chunk;
    if (text.length > MAX_BODY) throw new RangeError("That is too much text.");
  }
  try {
    return JSON.parse(text);
  } catch {
    throw new RangeError("The request is not valid JSON.");
  }
}

export function createApp(notes = new Notes()) {
  return createServer(async (request, response) => {
    const url = new URL(request.url, "http://localhost");
    const one = /^\/api\/notes\/(\d+)$/.exec(url.pathname);
    try {
      if (request.method === "GET" && url.pathname === "/api/notes") {
        return json(response, 200, notes.search(url.searchParams.get("search") ?? ""));
      }
      if (request.method === "POST" && url.pathname === "/api/notes") {
        const body = await bodyOf(request);
        return json(response, 201, notes.add(body?.text));
      }
      if (request.method === "DELETE" && one !== null) {
        if (!notes.remove(Number(one[1]))) return json(response, 404, { error: "There is no such note." });
        response.writeHead(204);
        return response.end();
      }
      const page = request.method === "GET" ? PAGES[url.pathname] : undefined;
      if (page === undefined) return json(response, 404, { error: "Not found." });
      const file = await readFile(new URL(`../public/${page[0]}`, import.meta.url));
      response.writeHead(200, { "content-type": page[1] });
      return response.end(file);
    } catch (error) {
      if (error instanceof RangeError) return json(response, 400, { error: error.message });
      console.error(error);
      return json(response, 500, { error: "Something went wrong." });
    }
  });
}

if (process.argv[1] !== undefined && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const port = Number(process.env.PORT ?? 3000);
  createApp().listen(port, () => console.log(`Listening on http://localhost:${port}`));
}
