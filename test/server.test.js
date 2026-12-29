import assert from "node:assert/strict";
import { once } from "node:events";
import { after, before, test } from "node:test";

import { createApp } from "../src/server.js";

let app;
let base;
before(async () => {
  app = createApp().listen(0, "127.0.0.1");
  await once(app, "listening");
  base = `http://127.0.0.1:${app.address().port}`;
});
after(() => app.close());

const post = (body) => fetch(`${base}/api/notes`, { method: "POST", body });

test("a note is added, listed and deleted", async () => {
  const added = await post(JSON.stringify({ text: "Buy milk" }));
  assert.equal(added.status, 201);
  const { id } = await added.json();
  assert.deepEqual(await (await fetch(`${base}/api/notes`)).json(), [{ id, text: "Buy milk" }]);
  assert.equal((await fetch(`${base}/api/notes/${id}`, { method: "DELETE" })).status, 204);
  assert.equal((await fetch(`${base}/api/notes/${id}`, { method: "DELETE" })).status, 404);
  assert.deepEqual(await (await fetch(`${base}/api/notes`)).json(), []);
});

test("what cannot be a note is refused with a reason", async () => {
  for (const body of ["{}", "null", "not json", JSON.stringify({ text: " " })]) {
    const answer = await post(body);
    assert.equal(answer.status, 400, body);
    assert.equal(typeof (await answer.json()).error, "string");
  }
});

test("the page is served, and nothing else from the folder", async () => {
  const page = await fetch(base);
  assert.equal(page.status, 200);
  assert.match(await page.text(), /<title>Notes<\/title>/);
  assert.equal((await fetch(`${base}/package.json`)).status, 404);
});
