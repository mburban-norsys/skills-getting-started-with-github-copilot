const assert = require("node:assert/strict");
const { readFileSync } = require("node:fs");
const { join } = require("node:path");
const test = require("node:test");
const vm = require("node:vm");

const app = readFileSync(join(__dirname, "../src/static/app.js"), "utf8");

class Element {
  constructor() {
    this.children = [];
    this.value = "";
    this.classList = { add() {}, remove() {} };
  }
  appendChild(child) { this.children.push(child); }
  addEventListener(event, callback) { this[event] = callback; }
  setAttribute() {}
  set innerHTML(value) { this.html = value; this.children = []; }
  reset() {}
}

async function setup() {
  const elements = Object.fromEntries(
    ["activities-list", "activity", "signup-form", "message", "email"].map(
      (id) => [id, new Element()]
    )
  );
  const data = {
    Chess: { description: "Chess", schedule: "Friday", max_participants: 4, participants: [] },
  };
  let cached;
  let holdNextRefresh = false;
  let releaseRefresh;
  const requests = [];
  const fetch = async (url, options = {}) => {
    if (options.method === "POST") {
      data.Chess.participants.push(new URL(url, "http://localhost").searchParams.get("email"));
      return { ok: true, json: async () => ({ message: "Signed up" }) };
    }
    requests.push(options);
    const snapshot = JSON.parse(JSON.stringify(data));
    if (!cached) cached = snapshot;
    const result = options.cache === "no-store" ? snapshot : cached;
    if (holdNextRefresh) {
      holdNextRefresh = false;
      await new Promise((resolve) => { releaseRefresh = resolve; });
    }
    return { ok: true, json: async () => result };
  };
  const document = {
    getElementById: (id) => elements[id],
    createElement: () => new Element(),
    addEventListener: (_, callback) => callback(),
  };
  vm.runInNewContext(app, { document, fetch, console, setTimeout() {} });
  await new Promise(setImmediate);
  return {
    elements,
    requests,
    holdRefresh() { holdNextRefresh = true; },
    releaseRefresh() { releaseRefresh(); },
    signup(email) {
      elements.email.value = email;
      elements.activity.value = "Chess";
      return elements["signup-form"].submit({ preventDefault() {} });
    },
    card() { return elements["activities-list"].children[0]; },
  };
}

test("signup refreshes the participant list and availability without cached data", async () => {
  const ui = await setup();
  await ui.signup("alice@example.com");
  const card = ui.card();
  assert.match(card.html, /3 spots left/);
  assert.equal(card.children[0].children[0].textContent, "Participants (1)");
  assert.equal(card.children[0].children[1].children[0].children[0].textContent, "alice@example.com");
  assert.equal(ui.elements.activity.children.length, 1);
  assert.equal(ui.requests.at(-1).cache, "no-store");
});

test("an older refresh cannot overwrite the latest signup", async () => {
  const ui = await setup();
  ui.holdRefresh();
  const firstSignup = ui.signup("alice@example.com");
  await new Promise(setImmediate);
  await ui.signup("bob@example.com");
  ui.releaseRefresh();
  await firstSignup;
  const card = ui.card();
  assert.match(card.html, /2 spots left/);
  assert.equal(card.children[0].children[0].textContent, "Participants (2)");
  assert.equal(card.children[0].children[1].children.length, 2);
});
