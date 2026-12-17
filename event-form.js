const checksEl = document.getElementById("disability-checks");
const venueListEl = document.getElementById("venue-options");
const errorEl = document.getElementById("form-error");

// Venue suggestions come from the saved facilities (staff can still type any venue)
getFacilities().forEach((f) => {
  const option = document.createElement("option");
  option.value = f.name;
  venueListEl.appendChild(option);
});

// Disability checklist: "All" first, then each type from data.js
function addCheck(value, text, id) {
  const label = document.createElement("label");
  label.className = "check-item";
  label.innerHTML = `<input type="checkbox" value="${esc(value)}" id="${id}" /> ${esc(text)}`;
  checksEl.appendChild(label);
}

addCheck("all", "All types of disability (open to everyone)", "dis-all");
disabilityTypes.forEach((t, i) => addCheck(t.id, t.label, "dis-" + i));

const allBox = document.getElementById("dis-all");
const typeBoxes = Array.from(checksEl.querySelectorAll("input")).filter(
  (box) => box !== allBox
);

// When "All types" is ticked, the specific types are turned off
function syncAllBox() {
  typeBoxes.forEach((box) => {
    if (allBox.checked) box.checked = false;
    box.disabled = allBox.checked;
  });
}

allBox.addEventListener("change", syncAllBox);

// Add mode or edit mode (?id=2)
const idParam = new URLSearchParams(window.location.search).get("id");
const editId = idParam ? Number(idParam) : null;

if (editId !== null) {
  const existing = getEvents().find((ev) => ev.id === editId);
  if (!existing) {
    window.location.href = "admin-events.html";
  } else {
    document.getElementById("form-title").textContent = "Edit Program / Event";
    document.getElementById("save-button").textContent = "Save changes";
    document.getElementById("title").value = existing.title;
    document.getElementById("type").value = existing.type;
    document.getElementById("date").value = existing.date;
    document.getElementById("time").value = existing.time || "";
    document.getElementById("venue").value = existing.venue;
    document.getElementById("cost").value = existing.cost;
    document.getElementById("contact").value = existing.contact || "";
    document.getElementById("audience").value = existing.audience;
    document.getElementById("link").value = existing.link || "";
    document.getElementById("description").value = existing.description || "";

    if (existing.disabilityTypes.includes("all")) {
      allBox.checked = true;
    } else {
      typeBoxes.forEach((box) => {
        box.checked = existing.disabilityTypes.includes(box.value);
      });
    }
    syncAllBox();
  }
} else {
  // Sensible starting values for a new entry
  document.getElementById("cost").value = "Free";
  document.getElementById("audience").value = "Open to everyone";
}

function showError(message) {
  errorEl.textContent = message;
  errorEl.classList.remove("hidden");
}

document.getElementById("event-form").addEventListener("submit", (e) => {
  e.preventDefault();

  const title = document.getElementById("title").value.trim();
  const type = document.getElementById("type").value;
  const date = document.getElementById("date").value;
  const time = document.getElementById("time").value.trim();
  const venue = document.getElementById("venue").value.trim();
  const cost = document.getElementById("cost").value.trim();
  const contact = document.getElementById("contact").value.trim();
  const audience = document.getElementById("audience").value.trim();
  const link = document.getElementById("link").value.trim();
  const description = document.getElementById("description").value.trim();

  if (!title || !type || !date || !venue || !cost || !audience) {
    showError("Please fill in all fields marked with *.");
    return;
  }

  // Which disability types were chosen
  let chosen;
  if (allBox.checked) {
    chosen = ["all"];
  } else {
    chosen = typeBoxes.filter((box) => box.checked).map((box) => box.value);
  }
  if (chosen.length === 0) {
    showError("Please choose at least one type of disability, or tick 'All types'.");
    return;
  }

  // Only web links are allowed (blocks unsafe links)
  if (link && !/^https?:\/\//i.test(link)) {
    showError("The link must start with http:// or https://");
    return;
  }

  const list = getEvents();
  const record = {
    title,
    type,
    date,
    time,
    venue,
    description,
    disabilityTypes: chosen,
    cost,
    audience,
    link,
    contact,
  };

  if (editId !== null) {
    const index = list.findIndex((ev) => ev.id === editId);
    list[index] = Object.assign({ id: editId }, record);
  } else {
    list.push(Object.assign({ id: nextId(list) }, record));
  }

  if (!saveEvents(list)) {
    showError("Could not save. Your browser may be blocking storage.");
    return;
  }
  window.location.href = "admin-events.html";
});