const TYPES = [
  "Government office",
  "Therapy & Rehab",
  "Education",
  "Clinic",
  "Accessible place",
];

// Please check this list against the official barangays of Cabuyao.
const BARANGAYS = [
  "Baclaran", "Banay-Banay", "Banlic", "Bigaa", "Butong", "Casile",
  "Diezmo", "Gulod", "Mamatid", "Marinig", "Niugan", "Pittland",
  "Poblacion Dos", "Poblacion Tres", "Poblacion Uno", "Pulo",
  "Sala", "San Isidro",
];

const FEATURES = ["Ramp", "Accessible restroom", "PWD parking", "Braille signage"];

const typeEl = document.getElementById("type");
const barangayEl = document.getElementById("barangay");
const featuresEl = document.getElementById("features");
const errorEl = document.getElementById("form-error");

function fillSelect(selectEl, placeholder, options) {
  selectEl.innerHTML = "";
  const first = document.createElement("option");
  first.value = "";
  first.textContent = placeholder;
  selectEl.appendChild(first);
  options.forEach((text) => {
    const option = document.createElement("option");
    option.value = text;
    option.textContent = text;
    selectEl.appendChild(option);
  });
}

fillSelect(typeEl, "Select type", TYPES);
fillSelect(barangayEl, "Select barangay", BARANGAYS);

FEATURES.forEach((name, i) => {
  const label = document.createElement("label");
  label.className = "check-item";
  label.innerHTML = `<input type="checkbox" value="${esc(name)}" id="feature-${i}" /> ${esc(name)}`;
  featuresEl.appendChild(label);
});

// Add mode or edit mode (?id=2)
const idParam = new URLSearchParams(window.location.search).get("id");
const editId = idParam ? Number(idParam) : null;

if (editId !== null) {
  const existing = getFacilities().find((f) => f.id === editId);
  if (!existing) {
    window.location.href = "admin-facilities.html";
  } else {
    document.getElementById("form-title").textContent = "Edit Facility";
    document.getElementById("save-button").textContent = "Save changes";
    document.getElementById("name").value = existing.name;
    typeEl.value = existing.type;
    barangayEl.value = existing.barangay;
    document.getElementById("address").value = existing.address;
    document.getElementById("contact").value = existing.contact || "";
    document.getElementById("lat").value = existing.lat;
    document.getElementById("lng").value = existing.lng;
    featuresEl.querySelectorAll("input").forEach((box) => {
      box.checked = existing.features.includes(box.value);
    });
  }
}

function showError(message) {
  errorEl.textContent = message;
  errorEl.classList.remove("hidden");
}

document.getElementById("facility-form").addEventListener("submit", (e) => {
  e.preventDefault();

  const name = document.getElementById("name").value.trim();
  const type = typeEl.value;
  const barangay = barangayEl.value;
  const address = document.getElementById("address").value.trim();
  const contact = document.getElementById("contact").value.trim();
  const lat = parseFloat(document.getElementById("lat").value);
  const lng = parseFloat(document.getElementById("lng").value);

  if (!name || !type || !barangay || !address) {
    showError("Please fill in all fields marked with *.");
    return;
  }
  if (Number.isNaN(lat) || Number.isNaN(lng)) {
    showError("Latitude and longitude must be numbers, for example 14.2700 and 121.1250.");
    return;
  }
  if (lat < -90 || lat > 90 || lng < -180 || lng > 180) {
    showError("Latitude or longitude is out of range.");
    return;
  }

  const features = Array.from(featuresEl.querySelectorAll("input:checked")).map(
    (box) => box.value
  );

  const list = getFacilities();
  const record = { name, type, barangay, address, contact, lat, lng, features };

  if (editId !== null) {
    const index = list.findIndex((f) => f.id === editId);
    list[index] = Object.assign({ id: editId }, record);
  } else {
    list.push(Object.assign({ id: nextId(list) }, record));
  }

  if (!saveFacilities(list)) {
    showError("Could not save. Your browser may be blocking storage.");
    return;
  }
  window.location.href = "admin-facilities.html";
});