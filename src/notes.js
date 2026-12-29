export const MAX_LENGTH = 500;

/** Notes in memory, newest first. */
export class Notes {
  #notes = [];
  #nextId = 1;

  add(text) {
    const trimmed = String(text ?? "").trim();
    if (trimmed === "") throw new RangeError("A note needs some text.");
    if (trimmed.length > MAX_LENGTH) {
      throw new RangeError(`A note can have at most ${MAX_LENGTH} characters.`);
    }
    const note = { id: this.#nextId, text: trimmed };
    this.#nextId += 1;
    this.#notes.unshift(note);
    return note;
  }

  search(word = "") {
    const wanted = word.trim();
    return this.#notes.filter((note) => note.text.includes(wanted));
  }

  remove(id) {
    const before = this.#notes.length;
    this.#notes = this.#notes.filter((note) => note.id !== id);
    return this.#notes.length < before;
  }
}
