const [form, text, search, message, list] = ["new", "text", "search", "message", "notes"].map((id) =>
  document.getElementById(id),
);

async function call(path, options) {
  const response = await fetch(path, options);
  if (response.status === 204) return null;
  const body = await response.json();
  if (!response.ok) throw new Error(body.error);
  return body;
}

async function show() {
  const notes = await call(`/api/notes?search=${encodeURIComponent(search.value)}`);
  list.replaceChildren(
    ...notes.map((note) => {
      const item = document.createElement("li");
      const words = document.createElement("span");
      words.textContent = note.text;
      const remove = document.createElement("button");
      remove.type = "button";
      remove.textContent = "Delete";
      remove.addEventListener("click", () => run(() => call(`/api/notes/${note.id}`, { method: "DELETE" })));
      item.append(words, remove);
      return item;
    }),
  );
  message.textContent = notes.length === 0 ? "No notes." : "";
}

async function run(action) {
  try {
    await action();
    await show();
  } catch (error) {
    message.textContent = error.message;
  }
}

form.addEventListener("submit", (event) => {
  event.preventDefault();
  run(async () => {
    await call("/api/notes", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ text: text.value }),
    });
    form.reset();
  });
});
search.addEventListener("input", () => run(async () => {}));
run(async () => {});
