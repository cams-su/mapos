// ---------- Map setup ----------
const DEFAULT_CENTER = [14.27, 121.125];
const DEFAULT_ZOOM = 13;

const map = L.map("map").setView(DEFAULT_CENTER, DEFAULT_ZOOM);

L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
  maxZoom: 19,
  attribution: "&copy; OpenStreetMap contributors",
}).addTo(map);

// All facility pins live in one layer so we can clear and redraw them
const pinLayer = L.layerGroup().addTo(map);

// ---------- Page elements ----------
const tabFacilities = document.getElementById("tab-facilities");
const tabEvents = document.getElementById("tab-events");
const sectionFacilities = document.getElementById("section-facilities");
const sectionEvents = document.getElementById("section-events");

const facilityListEl = document.getElementById("facility-list");
const facilityCountEl = document.getElementById("facility-count");
const facilitySearchEl = document.getElementById("facility-search");
const facilityTypeEl = document.getElementById("facility-type-filter");
const facilityBarangayEl = document.getElementById("facility-barangay-filter");
const clearFacilityFiltersEl = document.getElementById("clear-facility-filters");

const filterEl = document.getElementById("disability-filter");
const freeOnlyEl = document.getElementById("free-only");
const eventListEl = document.getElementById("event-list");
const eventCountEl = document.getElementById("event-count");

const dialogEl = document.getElementById("event-dialog");
const dialogBodyEl = document.getElementById("event-dialog-body");
const dialogCloseEl = document.getElementById("event-dialog-close");

// Data comes from store.js (saved edits, or the sample data)
const allFacilities = getFacilities();
const allEvents = getEvents();

// ---------- Facilities ----------
function popupHtml(f) {
  const features = f.features.length ? f.features.join(", ") : "None listed";
  const contact = f.contact ? f.contact : "Not available";
  return `
    <div class="popup-title">${esc(f.name)}</div>
    <div class="popup-line"><b>Type:</b> ${esc(f.type)}</div>
    <div class="popup-line"><b>Barangay:</b> ${esc(f.barangay)}</div>
    <div class="popup-line"><b>Address:</b> ${esc(f.address)}</div>
    <div class="popup-line"><b>Contact:</b> ${esc(contact)}</div>
    <div class="popup-line"><b>Accessibility:</b> ${esc(features)}</div>
  `;
}

// Fill a dropdown with the unique values found in the facilities
function fillFacilityDropdown(selectEl, placeholder, values) {
  selectEl.innerHTML = "";

  const first = document.createElement("option");
  first.value = "";
  first.textContent = placeholder;
  selectEl.appendChild(first);

  Array.from(new Set(values))
    .sort((a, b) => a.localeCompare(b))
    .forEach((value) => {
      const option = document.createElement("option");
      option.value = value;
      option.textContent = value;
      selectEl.appendChild(option);
    });
}

function matchesFacility(f, text, type, barangay) {
  if (type && f.type !== type) return false;
  if (barangay && f.barangay !== barangay) return false;
  if (text) {
    const haystack = (f.name + " " + f.address).toLowerCase();
    if (!haystack.includes(text)) return false;
  }
  return true;
}

function renderFacilities(shouldZoom) {
  const text = facilitySearchEl.value.trim().toLowerCase();
  const type = facilityTypeEl.value;
  const barangay = facilityBarangayEl.value;

  const visible = allFacilities.filter((f) =>
    matchesFacility(f, text, type, barangay)
  );

  pinLayer.clearLayers();
  facilityListEl.innerHTML = "";
  facilityCountEl.textContent =
    "Showing " + visible.length + " of " + allFacilities.length + " facilities";

  if (visible.length === 0) {
    facilityListEl.innerHTML =
      '<li class="empty">No facilities match your search or filters.</li>';
    return;
  }

  const bounds = [];

  visible.forEach((f) => {
    const marker = L.marker([f.lat, f.lng]);
    marker.bindPopup(popupHtml(f));
    pinLayer.addLayer(marker);
    bounds.push([f.lat, f.lng]);

    const li = document.createElement("li");
    li.className = "clickable";
    li.tabIndex = 0;
    li.innerHTML = `
      <div class="name">${esc(f.name)}</div>
      <div class="meta">${esc(f.type)} &bull; ${esc(f.barangay)}</div>
    `;

    function showOnMap() {
      map.flyTo([f.lat, f.lng], 16);
      marker.openPopup();
    }

    li.addEventListener("click", showOnMap);
    li.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        showOnMap();
      }
    });
    facilityListEl.appendChild(li);
  });

  // Zoom the map to the matching pins (only when the user changed a filter)
  if (shouldZoom) {
    if (bounds.length === 1) {
      map.flyTo(bounds[0], 15);
    } else {
      map.flyToBounds(bounds, { padding: [40, 40], maxZoom: 16 });
    }
  }
}

function clearFacilityFilters() {
  facilitySearchEl.value = "";
  facilityTypeEl.value = "";
  facilityBarangayEl.value = "";
  renderFacilities(false);
  map.flyTo(DEFAULT_CENTER, DEFAULT_ZOOM);
}

facilitySearchEl.addEventListener("input", () => renderFacilities(true));
facilityTypeEl.addEventListener("change", () => renderFacilities(true));
facilityBarangayEl.addEventListener("change", () => renderFacilities(true));
clearFacilityFiltersEl.addEventListener("click", clearFacilityFilters);

// ---------- Programs & Events ----------
function formatDate(isoDate) {
  const d = new Date(isoDate + "T00:00:00");
  return d.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

function labelFor(typeId) {
  const found = disabilityTypes.find((t) => t.id === typeId);
  return found ? found.label : typeId;
}

function isFree(ev) {
  return ev.cost.trim().toLowerCase() === "free";
}

function fillFilterOptions() {
  filterEl.innerHTML = "";

  const allOption = document.createElement("option");
  allOption.value = "";
  allOption.textContent = "All types of disability";
  filterEl.appendChild(allOption);

  disabilityTypes.forEach((t) => {
    const option = document.createElement("option");
    option.value = t.id;
    option.textContent = t.label;
    filterEl.appendChild(option);
  });
}

// Events tagged "all" are open to everyone, so they always match the type filter.
function matchesFilter(ev, selectedType, freeOnly) {
  if (freeOnly && !isFree(ev)) return false;
  if (selectedType === "") return true;
  if (ev.disabilityTypes.includes("all")) return true;
  return ev.disabilityTypes.includes(selectedType);
}

function typeTagsHtml(ev) {
  if (ev.disabilityTypes.includes("all")) {
    return '<span class="tag all">All types of disability</span>';
  }
  return ev.disabilityTypes
    .map((id) => `<span class="tag">${esc(labelFor(id))}</span>`)
    .join("");
}

function renderEvents() {
  const selected = filterEl.value;
  const freeOnly = freeOnlyEl.checked;
  const visible = allEvents.filter((ev) => matchesFilter(ev, selected, freeOnly));

  eventListEl.innerHTML = "";
  eventCountEl.textContent =
    "Showing " + visible.length + " of " + allEvents.length + " programs & events";

  if (visible.length === 0) {
    eventListEl.innerHTML =
      '<li class="empty">No programs or events match your filters.</li>';
    return;
  }

  visible.forEach((ev) => {
    const li = document.createElement("li");
    li.className = "clickable";
    li.tabIndex = 0;
    li.innerHTML = `
      <div class="name">${esc(ev.title)}</div>
      <div class="meta">${formatDate(ev.date)} &bull; ${esc(ev.time)}</div>
      <div class="meta">${esc(ev.venue)}</div>
      <div class="tags">
        <span class="tag kind">${esc(ev.type)}</span>
        <span class="tag ${isFree(ev) ? "free" : "kind"}">${esc(ev.cost)}</span>
        ${typeTagsHtml(ev)}
      </div>
      <div class="hint">Click for details</div>
    `;
    li.addEventListener("click", () => openEventDetails(ev));
    li.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        openEventDetails(ev);
      }
    });
    eventListEl.appendChild(li);
  });
}

// ---------- Event details card ----------
function openEventDetails(ev) {
  const contact = ev.contact ? ev.contact : "Not available";
  const linkButton = ev.link
    ? `<a class="btn primary" href="${esc(ev.link)}" target="_blank" rel="noopener noreferrer">More info</a>`
    : "";

  dialogBodyEl.innerHTML = `
    <h2>${esc(ev.title)}</h2>
    <div class="tags">
      <span class="tag kind">${esc(ev.type)}</span>
      <span class="tag ${isFree(ev) ? "free" : "kind"}">${esc(ev.cost)}</span>
      <span class="tag audience">${esc(ev.audience)}</span>
    </div>
    <div class="row"><b>Date:</b> ${formatDate(ev.date)}</div>
    <div class="row"><b>Time:</b> ${esc(ev.time)}</div>
    <div class="row"><b>Venue:</b> ${esc(ev.venue)}</div>
    <div class="row"><b>Cost:</b> ${esc(ev.cost)}</div>
    <div class="row"><b>Who can join:</b> ${esc(ev.audience)}</div>
    <div class="row"><b>Disability:</b></div>
    <div class="tags">${typeTagsHtml(ev)}</div>
    <div class="row"><b>Contact:</b> ${esc(contact)}</div>
    <div class="row"><b>About:</b> ${esc(ev.description)}</div>
    ${linkButton}
  `;
  dialogEl.showModal();
}

dialogCloseEl.addEventListener("click", () => dialogEl.close());

// Clicking the dark area outside the card also closes it
dialogEl.addEventListener("click", (e) => {
  if (e.target === dialogEl) dialogEl.close();
});

// ---------- Tabs ----------
function showTab(name) {
  const isFacilities = name === "facilities";
  sectionFacilities.classList.toggle("hidden", !isFacilities);
  sectionEvents.classList.toggle("hidden", isFacilities);
  tabFacilities.classList.toggle("active", isFacilities);
  tabEvents.classList.toggle("active", !isFacilities);
}

tabFacilities.addEventListener("click", () => showTab("facilities"));
tabEvents.addEventListener("click", () => showTab("events"));
filterEl.addEventListener("change", renderEvents);
freeOnlyEl.addEventListener("change", renderEvents);

// ---------- Start ----------
fillFacilityDropdown(
  facilityTypeEl,
  "All types of service",
  allFacilities.map((f) => f.type)
);
fillFacilityDropdown(
  facilityBarangayEl,
  "All barangays",
  allFacilities.map((f) => f.barangay)
);
renderFacilities(false);
fillFilterOptions();
renderEvents();