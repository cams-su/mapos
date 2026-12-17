const rowsEl = document.getElementById("facility-rows");

function renderRows() {
  const list = getFacilities();
  rowsEl.innerHTML = "";

  if (list.length === 0) {
    rowsEl.innerHTML =
      '<tr><td colspan="4" class="empty-cell">No facilities yet. Click "+ Add Facility".</td></tr>';
    return;
  }

  list.forEach((f) => {
    const tr = document.createElement("tr");
    tr.innerHTML = `
      <td><strong>${esc(f.name)}</strong></td>
      <td>${esc(f.type)}</td>
      <td>${esc(f.barangay)}</td>
      <td class="actions">
        <a class="btn small" href="facility-form.html?id=${f.id}">Edit</a>
        <button class="btn small danger" type="button" data-id="${f.id}">Delete</button>
      </td>
    `;
    rowsEl.appendChild(tr);
  });
}

rowsEl.addEventListener("click", (e) => {
  const button = e.target.closest("button[data-id]");
  if (!button) return;

  const id = Number(button.dataset.id);
  const list = getFacilities();
  const facility = list.find((f) => f.id === id);
  if (!facility) return;

  if (confirm('Delete "' + facility.name + '"? This cannot be undone.')) {
    saveFacilities(list.filter((f) => f.id !== id));
    renderRows();
  }
});

document.getElementById("reset-data").addEventListener("click", () => {
  if (confirm("Reset facilities AND events back to the sample data?")) {
    resetSampleData();
    renderRows();
  }
});

renderRows();