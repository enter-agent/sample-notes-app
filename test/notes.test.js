import assert from "node:assert/strict";
import { test } from "node:test";

import { MAX_LENGTH, Notes } from "../src/notes.js";

test("the newest note comes first", () => {
  const notes = new Notes();
  notes.add("Buy milk");
  notes.add("Water the plants");
  assert.deepEqual(notes.search(), [
    { id: 2, text: "Water the plants" },
    { id: 1, text: "Buy milk" },
  ]);
});

test("a note is trimmed, and an empty or a very long one is refused", () => {
  const notes = new Notes();
  assert.equal(notes.add("  Buy milk ").text, "Buy milk");
  assert.throws(() => notes.add("   "), RangeError);
  assert.throws(() => notes.add("a".repeat(MAX_LENGTH + 1)), RangeError);
  assert.equal(notes.search().length, 1);
});

test("search finds the notes with a word", () => {
  const notes = new Notes();
  notes.add("Buy milk");
  notes.add("Water the plants");
  assert.deepEqual(
    notes.search("milk").map((note) => note.text),
    ["Buy milk"],
  );
  assert.deepEqual(notes.search("bread"), []);
});

test("a deleted note is gone, and its number is not used again", () => {
  const notes = new Notes();
  const { id } = notes.add("Buy milk");
  assert.equal(notes.remove(id), true);
  assert.equal(notes.remove(id), false);
  assert.equal(notes.add("Buy bread").id, id + 1);
});
