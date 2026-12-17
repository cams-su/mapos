// Saves and loads facilities and events in the browser (localStorage).
// If nothing was saved yet, the sample data from data.js is used.
const FACILITIES_KEY = "maposFacilities";
const EVENTS_KEY = "maposEvents";

function loadList(key, defaults) {
  try {
    const raw = localStorage.getItem(key);
    if (raw) return JSON.parse(raw);
  } catch (e) {
    // fall through to defaults
  }
  return JSON.parse(JSON.stringify(defaults));
}

function saveList(key, list) {
  try {
    localStorage.setItem(key, JSON.stringify(list));
    return true;
  } catch (e) {
    return false;
  }
}

function getFacilities() { return loadList(FACILITIES_KEY, facilities); }
function saveFacilities(list) { return saveList(FACILITIES_KEY, list); }

function getEvents() { return loadList(EVENTS_KEY, events); }
function saveEvents(list) { return saveList(EVENTS_KEY, list); }

// Bring back the sample data from data.js
function resetSampleData() {
  localStorage.removeItem(FACILITIES_KEY);
  localStorage.removeItem(EVENTS_KEY);
}

function nextId(list) {
  return list.reduce((max, item) => Math.max(max, item.id), 0) + 1;
}

// Makes text safe to put inside HTML
function esc(text) {
  return String(text == null ? "" : text).replace(/[&<>"']/g, (c) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;",
  })[c]);
}