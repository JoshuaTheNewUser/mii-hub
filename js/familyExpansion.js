/*
 * familyExpansion.js
 * Family, generations, story scenes and destination activities.
 * This is deliberately additive: it does not replace the existing town/life systems.
 */
(function (root) {
  "use strict";

  const KEY = "mii-hub-family-expansion-v1";
  const STAGES = ["Baby", "Toddler", "Child", "Teenager", "Adult"];
  const LOCATIONS = [
    { id: "hospital", name: "Hospital", icon: "🏥", activities: ["Family arrival", "Health check-up", "Visit a Mii"] },
    { id: "mall", name: "Mall", icon: "🛍️", activities: ["Family shopping", "Food court", "Browse the stores"] },
    { id: "city", name: "City", icon: "🏙️", activities: ["Family outing", "Meet Miis", "Explore downtown"] }
  ];
  const SCENES = {
    arrival: [
      ["Narrator", "A new little Mii is joining the family!"],
      ["Parent", "Welcome to the family!"],
      ["Narrator", "A new chapter begins."]
    ],
    toddler: [
      ["Narrator", "A little milestone! This Mii is ready to explore on their own."],
      ["Parent", "Look at you go!"],
      ["Narrator", "The toddler years begin."]
    ],
    child: [
      ["Narrator", "Growing up means new adventures."],
      ["Parent", "There's so much to discover!"]
    ],
    teenager: [
      ["Narrator", "A new stage of life begins."],
      ["Mii", "I'm ready for more independence!"]
    ],
    adult: [
      ["Narrator", "A new generation steps into adulthood."],
      ["Mii", "Time to make my own way."]
    ]
  };

  function read() {
    try {
      const value = JSON.parse(localStorage.getItem(KEY) || "{}");
      return {
        miis: Array.isArray(value.miis) ? value.miis : [],
        families: Array.isArray(value.families) ? value.families : [],
        lastLocation: LOCATIONS.some(x => x.id === value.lastLocation) ? value.lastLocation : "hospital"
      };
    } catch (_) { return { miis: [], families: [], lastLocation: "hospital" }; }
  }
  let state = read();\n  let hooks = {};
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (_) {} };
  const id = () => "family-" + Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
  const escapeHTML = (s) => String(s == null ? "" : s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const stageOf = (m) => STAGES[Math.max(0, Math.min(4, Number(m.stageIndex) || 0))];

  function registerMii(mii) {
    if (!mii || !mii.name) return null;
    let found = state.miis.find(x => x.id === mii.id);
    if (found) { Object.assign(found, mii); }
    else { found = Object.assign({ id: mii.id || id(), stageIndex: 4, parents: [], children: [], traits: {} }, mii); state.miis.push(found); }
    save(); return found;
  }
  function createBaby(name, parentAId, parentBId) {
    const a = state.miis.find(x => x.id === parentAId), b = state.miis.find(x => x.id === parentBId);
    if (!name.trim() || !a || !b || a.id === b.id) throw new Error("Choose two different parents and enter a name.");
    const inherited = {};
    ["hair", "eyes", "skin"].forEach(key => {
      const source = Math.random() < 0.5 ? a : b;
      if (source.traits && source.traits[key]) inherited[key] = source.traits[key];
    });
    const baby = { id: id(), name: name.trim(), stageIndex: 0, parents: [a.id, b.id], children: [], traits: inherited, createdAt: Date.now() };
    a.children = a.children || []; b.children = b.children || [];
    a.children.push(baby.id); b.children.push(baby.id);
    state.miis.push(baby); state.families.push({ id: id(), members: [a.id, b.id, baby.id] });
    save(); return baby;
  }
  function growUp(miiId) {
    const mii = state.miis.find(x => x.id === miiId);
    if (!mii || mii.stageIndex >= STAGES.length - 1) return false;
    mii.stageIndex++;
    save();
    playCutscene(SCENES[STAGES[mii.stageIndex].toLowerCase()] || SCENES.adult, () => {});
    return true;
  }
  function playCutscene(lines, done) {
    const veil = document.createElement("div");
    veil.className = "fx-cutscene";
    veil.innerHTML = '<div class="fx-scene-card"><div class="fx-scene-label">MII HUB · STORY</div><div class="fx-scene-speaker"></div><p class="fx-scene-line"></p><div class="fx-scene-controls"><button type="button" class="fx-scene-skip">Skip</button><button type="button" class="fx-scene-next">Next →</button></div></div>';
    document.body.appendChild(veil);
    let index = 0;
    const speaker = veil.querySelector(".fx-scene-speaker"), line = veil.querySelector(".fx-scene-line");
    function close() { veil.remove(); if (done) done(); }
    function show() {
      if (index >= lines.length) return close();
      speaker.textContent = lines[index][0]; line.textContent = lines[index][1];
      veil.querySelector(".fx-scene-next").textContent = index === lines.length - 1 ? "Finish" : "Next →";
    }
    veil.querySelector(".fx-scene-next").addEventListener("click", () => { index++; show(); });
    veil.querySelector(".fx-scene-skip").addEventListener("click", close);
    show();
  }

  function mount() {
    if (document.getElementById("fx-launcher")) return;
    const launcher = document.createElement("button");
    launcher.id = "fx-launcher"; launcher.type = "button"; launcher.textContent = "👨‍👩‍👧 Family & Places";
    const panel = document.createElement("section");
    panel.id = "fx-panel"; panel.hidden = true; panel.setAttribute("aria-label", "Family and places");
    document.body.append(launcher, panel);
    launcher.addEventListener("click", () => { panel.hidden = !panel.hidden; render(); });
    function render() {
      const options = state.miis.map(m => '<option value="' + escapeHTML(m.id) + '">' + escapeHTML(m.name) + ' (' + stageOf(m) + ')</option>').join("");
      const selected = LOCATIONS.find(x => x.id === state.lastLocation) || LOCATIONS[0];
      panel.innerHTML = '<header class="fx-head"><div><strong>Family & Places</strong><small>Generations, stories and outings</small></div><button type="button" class="fx-close" aria-label="Close">×</button></header>' +
        '<nav class="fx-tabs"><button data-tab="family" class="active">Family</button><button data-tab="places">Places</button><button data-tab="stories">Cutscenes</button></nav>' +
        '<div class="fx-content" id="fx-content">' + familyHTML(options) + '</div>';
      panel.querySelector(".fx-close").onclick = () => { panel.hidden = true; };
      panel.querySelectorAll("[data-tab]").forEach(btn => btn.onclick = () => {
        panel.querySelectorAll("[data-tab]").forEach(x => x.classList.toggle("active", x === btn));
        const content = panel.querySelector("#fx-content");
        content.innerHTML = btn.dataset.tab === "family" ? familyHTML(options) : btn.dataset.tab === "places" ? placesHTML(selected) : storiesHTML();
        wireContent();
      });
      wireContent();
    }
    function familyHTML(opts) {
      const people = state.miis.map(m => '<article class="fx-person"><span class="fx-avatar">' + (m.stageIndex === 0 ? "👶" : m.stageIndex === 1 ? "🧸" : m.stageIndex === 2 ? "🧒" : m.stageIndex === 3 ? "🧑" : "🙂") + '</span><div><b>' + escapeHTML(m.name) + '</b><small>' + stageOf(m) + '</small></div>' + (m.stageIndex < 4 ? '<button data-grow="' + escapeHTML(m.id) + '">Grow up</button>' : '') + '</article>').join("");
      return '<h3>Welcome to the family system</h3><p class="fx-muted">Register your existing Miis, then create a new generation. Each stage unlocks more activities.</p><div class="fx-create"><input id="fx-register-name" placeholder="Existing Mii name" maxlength="32"><button id="fx-register">＋ Register Mii</button></div><div class="fx-create"><input id="fx-name" placeholder="New baby’s name" maxlength="32"><select id="fx-parent-a"><option value="">First parent…</option>' + opts + '</select><select id="fx-parent-b"><option value="">Second parent…</option>' + opts + '</select><button id="fx-create">＋ Welcome a baby</button></div><h3>Family members</h3>' + (people || '<p class="fx-muted">No Miis registered yet. Add two parents to begin.</p>') + '<h3>Family tree</h3><div class="fx-tree">' + state.miis.map(m => '<div><b>' + escapeHTML(m.name) + '</b><small>' + (m.parents || []).map(pid => { const p = state.miis.find(x => x.id === pid); return p ? escapeHTML(p.name) : ""; }).filter(Boolean).join(" + ") + (m.parents && m.parents.length ? " → " : "") + stageOf(m) + '</small></div>').join("") + '</div>';
    }
    function placesHTML() {
      return '<h3>Explore the town</h3><p class="fx-muted">Choose a destination to see its activities and launch a themed story.</p>' + LOCATIONS.map(loc => '<article class="fx-place"><span>' + loc.icon + '</span><div><b>' + loc.name + '</b><small>' + loc.activities.join(" · ") + '</small></div><button data-place="' + loc.id + '">Visit</button></article>').join("") + '<p class="fx-muted">Current destination: ' + (LOCATIONS.find(x => x.id === state.lastLocation).name) + '</p>';
    }
    function storiesHTML() {
      return '<h3>Story scenes</h3><p class="fx-muted">Play milestone scenes again whenever you like.</p>' + Object.keys(SCENES).map(k => '<button class="fx-story" data-story="' + k + '">' + k[0].toUpperCase() + k.slice(1) + ' milestone</button>').join("");
    }
    function wireContent() {
      panel.querySelectorAll("[data-grow]").forEach(b => b.onclick = () => { growUp(b.dataset.grow); render(); });
      const register = panel.querySelector("#fx-register");
      if (register) register.onclick = () => { const name = panel.querySelector("#fx-register-name").value.trim(); if (!name) return; registerMii({ name, stageIndex: 4 }); render(); };
      const create = panel.querySelector("#fx-create");
      if (create) create.onclick = () => {
        try { const baby = createBaby(panel.querySelector("#fx-name").value, panel.querySelector("#fx-parent-a").value, panel.querySelector("#fx-parent-b").value); playCutscene(SCENES.arrival); render(); }
        catch (e) { alert(e.message); }
      };
      panel.querySelectorAll("[data-place]").forEach(b => b.onclick = () => {
        state.lastLocation = b.dataset.place; save();
        if (typeof hooks.onVisitPlace === "function") hooks.onVisitPlace(b.dataset.place);
        const place = LOCATIONS.find(x => x.id === b.dataset.place);
        playCutscene([["Narrator", "Welcome to " + place.name + "!"], ["Narrator", "Available activities: " + place.activities.join(", ") + "."]]);
        render();
      });
      panel.querySelectorAll("[data-story]").forEach(b => b.onclick = () => playCutscene(SCENES[b.dataset.story]));
    }
    render();
  }

  root.MiiFamilyExpansion = {
    stages: STAGES.slice(), locations: LOCATIONS.map(x => Object.assign({}, x)),
    registerMii, createBaby, growUp, playCutscene,\n    setHooks: (next) => { hooks = Object.assign({}, next || {}); },
    clear: () => { state = { miis: [], families: [], lastLocation: "hospital" }; save(); },\n    getMiis: () => state.miis.map(x => Object.assign({}, x)),
    getState: () => JSON.parse(JSON.stringify(state)),
    mount
  };
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", mount);
  else mount();
})(window);
