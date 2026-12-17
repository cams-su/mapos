const rowsEl = document.getElementById("event-rows");

function formatDate(isoDate) {
  const d = new Date(isoDate + "T00:00:00");
  return d.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

function renderRows() {
  // Earliest date first
  const list = getEvents().sort((a, b) => a.date.localeCompare(b.date));
  rowsEl.innerHTML = "";

  if (list.length === 0) {
    rowsEl.innerHTML =
      '<tr><td colspan="5" class="empty-cell">No programs or events yet. Click "+ Add Program / Event".</td></tr>';
    return;
  }

  list.forEach((ev) => {
    const tr = document.createElement("tr");
    tr.innerHTML = `
      <td><strong>${esc(ev.title)}</strong></td>
      <td>${esc(ev.type)}</td>
      <td>${formatDate(ev.date)}</td>
      <td>${esc(ev.venue)}</td>
      <td class="actions">
        <a class="btn small" href="event-form.html?id=${ev.id}">Edit</a>
        <button class="btn small danger" type="button" data-id="${ev.id}">Delete</button>
      </td>
    `;
    rowsEl.appendChild(tr);
  });
}

rowsEl.addEventListener("click", (e) => {
  const button = e.target.closest("button[data-id]");
  if (!button) return;

  const id = Number(button.dataset.id);
  const list = getEvents();
  const ev = list.find((item) => item.id === id);
  if (!ev) return;

  if (confirm('Delete "' + ev.title + '"? This cannot be undone.')) {
    saveEvents(list.filter((item) => item.id !== id));
    renderRows();
  }
});

renderRows();