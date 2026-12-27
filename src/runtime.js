// Yaffle runtime: Supabase login gate + the small data API the app expects
// (window.claude.use('db' | 'user' | 'assets')). Swapping Claude's built-in
// storage for Supabase here means src/app.js stays almost unchanged.
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.117.3";
import * as CONFIG from "./config.js?v=20261227a";
const { SUPABASE_URL, SUPABASE_ANON_KEY, BUCKET } = CONFIG;

const LOGO = '<svg viewBox="24 24 208 208" aria-hidden="true"><path fill="currentColor" fill-rule="evenodd" d="M84 24H172C201.76 24 232 54.24 232 84V172C232 201.76 201.76 232 172 232H84C54.24 232 24 201.76 24 172V84C24 54.24 54.24 24 84 24ZM67 57H85A10 10 0 0 1 95 67V85A10 10 0 0 1 85 95H67A10 10 0 0 1 57 85V67A10 10 0 0 1 67 57ZM119 57H137A10 10 0 0 1 147 67V85A10 10 0 0 1 137 95H119A10 10 0 0 1 109 85V67A10 10 0 0 1 119 57ZM171 57H189A10 10 0 0 1 199 67V85A10 10 0 0 1 189 95H171A10 10 0 0 1 161 85V67A10 10 0 0 1 171 57ZM67 109H85A10 10 0 0 1 95 119V137A10 10 0 0 1 85 147H67A10 10 0 0 1 57 137V119A10 10 0 0 1 67 109ZM128 148.85C110.75 137.35 103.85 125.85 105 116.65C106.15 107.45 114.2 102.85 119.95 102.85C124.55 102.85 126.85 106.3 128 109.75C129.15 106.3 131.45 102.85 136.05 102.85C141.8 102.85 149.85 107.45 151 116.65C152.15 125.85 145.25 137.35 128 148.85ZM171 109H189A10 10 0 0 1 199 119V137A10 10 0 0 1 189 147H171A10 10 0 0 1 161 137V119A10 10 0 0 1 171 109ZM67 161H85A10 10 0 0 1 95 171V189A10 10 0 0 1 85 199H67A10 10 0 0 1 57 189V171A10 10 0 0 1 67 161ZM119 161H137A10 10 0 0 1 147 171V189A10 10 0 0 1 137 199H119A10 10 0 0 1 109 189V171A10 10 0 0 1 119 161ZM171 161H189A10 10 0 0 1 199 171V189A10 10 0 0 1 189 199H171A10 10 0 0 1 161 189V171A10 10 0 0 1 171 161Z"></path></svg>';
const app = document.getElementById("app");
const h = (tag, attrs = {}, ...kids) => {
  const el = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs || {})) {
    if (v == null || v === false) continue;
    if (k === "class") el.className = v;
    else if (k.startsWith("on")) el.addEventListener(k.slice(2), v);
    else el.setAttribute(k, v === true ? "" : v);
  }
  for (const c of kids.flat())
    if (c != null && c !== false)
      el.append(c instanceof Node ? c : document.createTextNode(String(c)));
  return el;
};
const mark = (cls) => { const m = document.createElement("span"); m.className = cls; m.setAttribute("aria-hidden", "true"); m.innerHTML = LOGO; return m; };
const brand = () => h("div", { class: "top" }, h("div", { class: "brand" }, mark("brandmark"), h("span", { class: "wordmark" }, "Yaffle")));

if (!SUPABASE_URL || /DITT-PROSJEKT|xxxxx/.test(SUPABASE_URL) || !SUPABASE_ANON_KEY || /…|LIM-INN/.test(SUPABASE_ANON_KEY)) {
  app.replaceChildren(
    brand(),
    h(
      "div",
      { class: "onboard" },
      h("h2", null, "Nesten klar"),
      h(
        "p",
        null,
        "Legg inn Supabase-URL og anon-nøkkel i src/config.js, så er Yaffle klar til bruk.",
      ),
    ),
  );
  throw new Error("Supabase is not configured");
}

const sb = createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
  auth: {
    persistSession: true,
    detectSessionInUrl: true,
    flowType: "implicit",
  },
});

/* ---------- login screens ---------- */
// Invitasjonskode fra lenken (?bli-med=KODE) huskes til man er logget inn.
const INVITE_KEY = "yaffle-invite";
// Startsiden: logo, navn og innlogging rett på siden. Ny konto har egen side.
function startPage(form) {
  document.body.classList.add("has-welcome");
  app.replaceChildren(h("div", { class: "welcome" }, h("div", { class: "welcome-logo" }, mark("welcome-mark"), h("h1", null, "Yaffle"), h("p", null, "Planlegg sammen.")), form));
}
function loadingScreen() {
  const v = document.createElement("video");
  v.src = "/brand/welcome/yaffle-loading.mp4";
  v.poster = "/brand/welcome/loading-poster.jpg";
  v.autoplay = true; v.loop = true; v.muted = true; v.playsInline = true;
  v.setAttribute("muted", ""); v.setAttribute("playsinline", ""); v.setAttribute("aria-hidden", "true");
  return h("div", { class: "loading", role: "status" }, v, h("span", { class: "sr" }, "Laster …"));
}
function leaveWelcome() { document.body.classList.remove("has-welcome"); }
(() => {
  const code = new URLSearchParams(location.search).get("bli-med");
  if (code) { try { sessionStorage.setItem(INVITE_KEY, code); } catch (e) {} }
})();
const pendingInvite = () => { try { return sessionStorage.getItem(INVITE_KEY); } catch (e) { return null; } };

function loginScreen(note, mode) {
  leaveWelcome();
  mode = mode || (pendingInvite() ? "signup" : "login");
  const signup = mode === "signup";
  const name = h("input", { class: "input", id: "login-name", autocomplete: "given-name", placeholder: "Fornavn", maxlength: "24", "aria-label": "Fornavn" });
  const email = h("input", { class: "input", id: "login-email", type: "email", autocomplete: signup ? "email" : "username", placeholder: "navn@epost.no", required: true, "aria-label": "E-post" });
  const pass = h("input", { class: "input", id: "login-pass", type: "password", autocomplete: signup ? "new-password" : "current-password", placeholder: signup ? "Velg et passord (minst 8 tegn)" : "Passord", required: true, "aria-label": "Passord" });
  const show = h("button", { type: "button", class: "linkbtn", style: "font-size:14px;color:var(--muted);align-self:flex-end", onclick: () => {
    const on = pass.type === "password"; pass.type = on ? "text" : "password"; show.textContent = on ? "Skjul passord" : "Vis passord";
  } }, "Vis passord");
  const btn = h("button", { class: "btn dark", type: "submit" }, signup ? "Lag konto" : "Logg inn");
  const msg = h("p", { role: "status" }, note || (pendingInvite()
    ? (signup ? "Du er invitert på tur! Lag en konto for å bli med." : "Du er invitert på tur! Logg inn for å bli med.")
    : (signup ? "Lag en konto med e-post og passord." : "Logg inn med e-post og passord.")));
  const fail = (text) => { btn.disabled = false; btn.textContent = signup ? "Lag konto" : "Logg inn"; msg.style.color = "var(--red)"; msg.textContent = text; };
  const form = h("form", { class: "onboard", style: "gap:12px", onsubmit: async (e) => {
    e.preventDefault();
    const v = email.value.trim(); if (!v) return email.focus(); if (!pass.value) return pass.focus();
    if (signup && !name.value.trim()) return name.focus();
    if (signup && pass.value.length < 8) return fail("Passordet må ha minst 8 tegn.");
    btn.disabled = true; btn.textContent = signup ? "Lager konto …" : "Logger inn …";
    if (signup) {
      const { data, error } = await sb.auth.signUp({ email: v, password: pass.value });
      if (error) return fail(/registered|exists/i.test(error.message) ? "Det finnes allerede en konto med denne e-posten. Logg inn i stedet."
        : /password/i.test(error.message) ? "Passordet er for svakt. Prøv et lengre." : /rate|limit/i.test(error.message) ? "For mange forsøk. Vent litt og prøv igjen." : "Fikk ikke laget kontoen. Prøv igjen.");
      try { sessionStorage.setItem("yaffle-nick", name.value.trim()); } catch (e) {}
      if (data && data.session) return start(data.session);
      form.replaceChildren(h("h2", null, "Sjekk e-posten din"), h("p", null, "Trykk på lenken i e-posten for å bekrefte kontoen, og logg så inn."),
        h("button", { class: "btn ghost", type: "button", onclick: () => loginScreen(null, "login") }, "Til innlogging"));
      return;
    }
    const { data, error } = await sb.auth.signInWithPassword({ email: v, password: pass.value });
    if (error) {
      pass.select();
      return fail(/invalid login credentials/i.test(error.message) ? "Feil e-post eller passord. Prøv igjen."
        : /not confirmed/i.test(error.message) ? "Kontoen er ikke bekreftet ennå. Sjekk e-posten din."
        : /rate|limit|too many/i.test(error.message) ? "For mange forsøk. Vent et par minutter og prøv igjen."
        : "Fikk ikke logget inn. Sjekk nettet og prøv igjen.");
    }
    if (data && data.session) start(data.session);
  } },
    h("h2", { style: "margin-bottom:6px" }, signup ? "Lag konto" : "Logg inn"), msg,
    signup ? name : null, email, pass, show, btn,
    h("button", { type: "button", class: "linkbtn", style: "margin-top:12px;align-self:flex-start", onclick: () => loginScreen(null, signup ? "login" : "signup") },
      signup ? "Har du konto? Logg inn" : "Ny her? Lag konto"));
  if (!signup) {
    if (!note && !pendingInvite()) msg.textContent = "";
    form.className = "onboard welcome-bottom"; form.removeAttribute("style");
    form.replaceChildren(msg, email, pass, btn,
      h("button", { type: "button", class: "linkbtn", onclick: () => loginScreen(null, "signup") }, "Ny her? Lag konto"));
    return startPage(form);
  }
  const back = h("div", { class: "authtop" }, h("button", { class: "authback", type: "button", "aria-label": "Tilbake", onclick: () => loginScreen(null, "login") }, "←"));
  app.replaceChildren(back, form);
  setTimeout(() => name.focus(), 50);
}

// Lar hver person bytte fra passordet de fikk til sitt eget.
window.yaffleChangePassword = () => {
  const dlg = h("dialog", { class: "sheet" });
  const p1 = h("input", { class: "input", id: "new-pass", type: "password", autocomplete: "new-password", minlength: "8", placeholder: "Minst 8 tegn", "aria-label": "Nytt passord" });
  const p2 = h("input", { class: "input", id: "new-pass2", type: "password", autocomplete: "new-password", placeholder: "Gjenta passordet", "aria-label": "Gjenta passordet" });
  const msg = h("p", { role: "status", class: "muted", style: "margin:0" }, "Velg et passord bare du vet.");
  const btn = h("button", { class: "btn primary", type: "submit" }, "Lagre passord");
  const form = h("form", { class: "form", onsubmit: async (e) => {
    e.preventDefault();
    if (p1.value.length < 8) { msg.textContent = "Passordet må ha minst 8 tegn."; return p1.focus(); }
    if (p1.value !== p2.value) { msg.textContent = "Passordene er ikke like."; return p2.focus(); }
    btn.disabled = true;
    const { error } = await sb.auth.updateUser({ password: p1.value });
    btn.disabled = false;
    if (error) { msg.textContent = /same|different/i.test(error.message) ? "Velg et annet passord enn det du har nå." : /weak|short|length/i.test(error.message) ? "Passordet er for svakt. Prøv et lengre." : "Fikk ikke lagret. Prøv igjen."; return; }
    form.replaceChildren(h("h2", null, "Passordet er byttet"), h("p", null, "Bruk det nye passordet neste gang du logger inn."), h("button", { class: "btn dark", type: "button", onclick: () => dlg.close() }, "Ferdig"));
  } }, h("h2", null, "Bytt passord"), msg, p1, p2, h("div", { class: "actions" }, h("button", { type: "button", class: "linkbtn", onclick: () => dlg.close() }, "Avbryt"), btn));
  dlg.append(h("div", { class: "sheet-in" }, h("div", { class: "grab", "aria-hidden": "true" }), form));
  dlg.addEventListener("close", () => dlg.remove());
  dlg.addEventListener("click", (e) => { if (e.target === dlg) dlg.close(); });
  document.body.append(dlg); dlg.showModal(); setTimeout(() => p1.focus(), 30);
};

function noAccessScreen(emailAddr) {
  app.replaceChildren(
    brand(),
    h(
      "div",
      { class: "onboard" },
      h("h2", null, "Ingen tilgang ennå"),
      h(
        "p",
        null,
        "Du er logget inn som ",
        h("b", { style: "color:var(--ink)" }, emailAddr || "ukjent"),
        ", men denne e-posten er ikke lagt til på turen. Be den som administrerer turen om å legge deg til.",
      ),
      h(
        "button",
        {
          class: "btn ghost",
          onclick: async () => {
            await sb.auth.signOut();
            loginScreen();
          },
        },
        "Logg inn med en annen e-post",
      ),
    ),
  );
}

window.yaffleSignOut = async () => {
  await sb.auth.signOut();
  location.reload();
};

/* ---------- data layer ---------- */
const colOf = (path) => path.split("/").slice(0, -1).join("/");
const cache = new Map(); // path -> data
const listeners = new Set(); // {type, key, next}
let loaded = null;

const meta = { fromCache: false, hasPendingWrites: false };
const snapDoc = (path) => {
  const d = cache.get(path);
  return {
    id: path.split("/").pop(),
    exists: d !== undefined,
    data: () => d,
    metadata: meta,
  };
};
const snapCol = (col) => {
  const docs = [...cache.keys()]
    .filter((p) => colOf(p) === col)
    .sort()
    .map(snapDoc);
  return {
    docs,
    size: docs.length,
    empty: !docs.length,
    docChanges: () => [],
    metadata: meta,
  };
};
function notify(path) {
  for (const l of listeners) {
    if (l.type === "doc" && l.key === path) l.next(snapDoc(path));
    if (l.type === "col" && l.key === colOf(path)) l.next(snapCol(l.key));
  }
}
function notifyAll() {
  for (const l of listeners)
    l.next(l.type === "doc" ? snapDoc(l.key) : snapCol(l.key));
}

async function loadAll() {
  const { data, error } = await sb.from("docs").select("path,data");
  if (error) throw error;
  cache.clear();
  for (const r of data) cache.set(r.path, r.data);
}

function deepMerge(a, b) {
  if (
    !a ||
    typeof a !== "object" ||
    Array.isArray(a) ||
    !b ||
    typeof b !== "object" ||
    Array.isArray(b)
  )
    return b;
  const out = { ...a };
  for (const [k, v] of Object.entries(b)) out[k] = deepMerge(a[k], v);
  return out;
}
const dbError = (error) => ({
  code:
    error &&
    (error.code === "42501" ||
      /row-level security|permission/i.test(error.message || ""))
      ? "invalid_argument"
      : "unavailable",
  message: (error && error.message) || "Feil",
});

async function revert(path) {
  const { data } = await sb
    .from("docs")
    .select("data")
    .eq("path", path)
    .maybeSingle();
  if (data) cache.set(path, data.data);
  else cache.delete(path);
  notify(path);
}

function docRef(path) {
  return {
    path,
    id: path.split("/").pop(),
    async get() {
      await loaded;
      return snapDoc(path);
    },
    async set(data) {
      cache.set(path, data);
      notify(path);
      const { error } = await sb
        .from("docs")
        .upsert({ path, collection: colOf(path), data });
      if (error) {
        await revert(path);
        throw dbError(error);
      }
    },
    async update(patch) {
      const cur = cache.get(path);
      if (cur === undefined)
        throw { code: "invalid_argument", message: "Dokumentet finnes ikke" };
      cache.set(path, deepMerge(cur, patch));
      notify(path);
      const { error } = await sb.rpc("doc_merge", {
        p_path: path,
        p_patch: patch,
      });
      if (error) {
        await revert(path);
        throw dbError(error);
      }
    },
    async delete() {
      cache.delete(path);
      notify(path);
      const { error } = await sb.from("docs").delete().eq("path", path);
      if (error) {
        await revert(path);
        throw dbError(error);
      }
    },
    onSnapshot(next, onError) {
      const l = { type: "doc", key: path, next };
      listeners.add(l);
      loaded.then(
        () => listeners.has(l) && next(snapDoc(path)),
        (e) => onError && onError(dbError(e)),
      );
      return () => listeners.delete(l);
    },
    collection(sub) {
      return colRef(path + "/" + sub);
    },
  };
}
function colRef(col) {
  return {
    path: col,
    doc(id) {
      return docRef(
        col +
          "/" +
          (id ||
            (crypto.randomUUID
              ? crypto.randomUUID().replace(/-/g, "").slice(0, 20)
              : Date.now().toString(36) + Math.random().toString(36).slice(2))),
      );
    },
    async add(data) {
      const r = this.doc();
      await r.set(data);
      return r;
    },
    async get() {
      await loaded;
      return snapCol(col);
    },
    onSnapshot(next, onError) {
      const l = { type: "col", key: col, next };
      listeners.add(l);
      loaded.then(
        () => listeners.has(l) && next(snapCol(col)),
        (e) => onError && onError(dbError(e)),
      );
      return () => listeners.delete(l);
    },
  };
}
const db = { doc: docRef, collection: colRef };

function subscribeRealtime() {
  sb.channel("docs-changes")
    .on(
      "postgres_changes",
      { event: "*", schema: "public", table: "docs" },
      (p) => {
        if (p.eventType === "DELETE") {
          const path = p.old && p.old.path;
          if (path) {
            cache.delete(path);
            notify(path);
          }
          return;
        }
        const r = p.new;
        if (!r || !r.path) return;
        cache.set(r.path, r.data);
        notify(r.path);
      },
    )
    .subscribe();
  // Catch up after the phone has been asleep or offline.
  document.addEventListener("visibilitychange", async () => {
    if (document.visibilityState === "visible") {
      try {
        await loadAll();
        notifyAll();
      } catch (e) {
        /* keep last view */
      }
    }
  });
}

/* ---------- files (private bucket, signed URLs) ---------- */
const urlCache = new Map();
const pendingUrls = new Set();
let urlTimer = null;
function flushUrls() {
  const paths = [...pendingUrls];
  pendingUrls.clear();
  urlTimer = null;
  sb.storage
    .from(BUCKET)
    .createSignedUrls(paths, 60 * 60 * 6)
    .then(({ data }) => {
      for (const r of data || [])
        if (r.signedUrl) urlCache.set(r.path, r.signedUrl);
      window.dispatchEvent(new Event("yaffle:files"));
    });
}
window.yaffleFiles = {
  url(id) {
    if (!id) return undefined;
    if (urlCache.has(id)) return urlCache.get(id);
    if (!pendingUrls.has(id)) {
      pendingUrls.add(id);
      if (!urlTimer) urlTimer = setTimeout(flushUrls, 30);
    }
    return undefined;
  },
};
const OK_TYPES = [
  "image/png",
  "image/jpeg",
  "image/webp",
  "image/gif",
  "application/pdf",
];
const assets = {
  async upload(file, opts = {}) {
    const type = opts.type || file.type;
    if (!OK_TYPES.includes(type))
      throw { code: "unsupported_type", message: type };
    if (file.size > 20 * 1024 * 1024)
      throw { code: "too_large", message: "For stor" };
    const ext = {
      "image/png": "png",
      "image/jpeg": "jpg",
      "image/webp": "webp",
      "image/gif": "gif",
      "application/pdf": "pdf",
    }[type];
    const id = (opts.folder ? String(opts.folder).replace(/[^a-zA-Z0-9_\/-]/g, '') + "/" : "") + crypto.randomUUID() + "." + ext;
    const { error } = await sb.storage
      .from(BUCKET)
      .upload(id, file, { contentType: type, upsert: false });
    if (error)
      throw {
        code: /size|large/i.test(error.message)
          ? "too_large"
          : /mime|type/i.test(error.message)
            ? "unsupported_type"
            : "upstream_error",
        message: error.message,
      };
    return { id, url: "", sizeBytes: file.size, contentType: type };
  },
  async delete(id) {
    const { error } = await sb.storage.from(BUCKET).remove([id]);
    if (error) throw { code: "upstream_error", message: error.message };
    return { deleted: true };
  },
  async list() {
    return { assets: [], usage: {} };
  },
};

/* ---------- user ---------- */
const PALETTE = ['#c23f66','#8e2547','#4f6b16','#2a0e18','#a34d2f','#35687c','#6b4a9c','#1f6b52'];
const colorFor = (s) => {
  let x = 0;
  for (const c of String(s)) x = (x * 31 + c.charCodeAt(0)) | 0;
  return PALETTE[Math.abs(x) % PALETTE.length];
};
function makeUser(session) {
  const id = session.user.id,
    email = session.user.email || null;
  return {
    async id() {
      return id;
    },
    async isOwner() {
      return false;
    },
    async canEdit() {
      return true;
    },
    async can() {
      return true;
    },
    async me() {
      return {
        id,
        name: "",
        avatarUrl: "",
        color: colorFor(id),
        email,
        isOwner: false,
        canEdit: true,
      };
    },
    async profiles(ids) {
      const list = Array.isArray(ids) ? ids : [ids];
      return Object.fromEntries(
        list.map((x) => [
          x,
          {
            id: x,
            name: "",
            avatarUrl: "",
            color: colorFor(x),
            email: null,
            isMe: x === id,
            guest: false,
          },
        ]),
      );
    },
    async name() {
      return "";
    },
    async search() {
      return [];
    },
  };
}

/* ---------- boot ---------- */
let started = false;
let alert_msg = null;
async function start(session) {
  if (started) return;
  started = true;
  leaveWelcome();
  app.replaceChildren(loadingScreen());
  // Godta invitasjon fra lenken
  const code = pendingInvite();
  if (code) {
    const { data: tid, error } = await sb.rpc("accept_invite", { p_code: code });
    try { sessionStorage.removeItem(INVITE_KEY); } catch (e) {}
    if (error) {
      app.replaceChildren(brand(), h("div", { class: "notice", style: "margin-top:40px" }, "Får ikke kontakt med databasen. Sjekk at migrate-flere-turer.sql er kjørt i Supabase."));
      return;
    }
    if (tid) { try { await sb.rpc("befriend_trip", { p_trip: tid }); } catch (e) {} }
    if (tid) { try { localStorage.setItem("yaffle-trip", tid); } catch (e) {} history.replaceState(null, "", location.pathname + "?tur=" + encodeURIComponent(tid) + "#plan"); }
    else { history.replaceState(null, "", location.pathname); alert_msg = "Invitasjonslenken virker ikke lenger. Be om en ny."; }
  }
  // Navn fra registreringen
  let nick = null; try { nick = sessionStorage.getItem("yaffle-nick"); sessionStorage.removeItem("yaffle-nick"); } catch (e) {}
  if (nick) { await sb.from("docs").upsert({ path: "profiles/" + session.user.id, collection: "profiles", data: { nick } }); }
  window.yaffleRpc = (name, args) => sb.rpc(name, args);
  // Henter navn, adresse, bilde og koordinater fra en lenke via /api/lenke (krever innlogging)
  window.yaffleLinkInfo = async (url) => {
    const { data } = await sb.auth.getSession();
    const token = data && data.session && data.session.access_token;
    const r = await fetch("/api/lenke?url=" + encodeURIComponent(url), { headers: token ? { Authorization: "Bearer " + token } : {} });
    let j = null; try { j = await r.json(); } catch (e) {}
    if (!r.ok) throw new Error((j && j.error) || "Fikk ikke hentet lenken");
    return j;
  };
  // Fjerner alle opplastede filer for en tur (kvitteringer, bilder) før turen slettes.
  window.yaffleRemoveTripFiles = async (tid) => {
    const folder = String(tid).replace(/[^a-zA-Z0-9_-]/g, "");
    if (!folder) return;
    for (let round = 0; round < 20; round++) {
      const { data, error } = await sb.storage.from(BUCKET).list(folder, { limit: 100 });
      if (error) throw error;
      const files = (data || []).filter(f => f.id).map(f => folder + "/" + f.name);
      if (!files.length) return;
      const { error: e2 } = await sb.storage.from(BUCKET).remove(files);
      if (e2) throw e2;
    }
  };
  window.yaffleCartoKey = CONFIG.CARTO_KEY || "";
  window.yaffleNotice = alert_msg;
  loaded = loadAll();
  try {
    await loaded;
  } catch (e) {
    /* listeners get the error */
  }
  subscribeRealtime();
  const user = makeUser(session);
  window.claude = {
    use: async (name) =>
      name === "db"
        ? db
        : name === "user"
          ? user
          : name === "assets"
            ? assets
            : null,
  };
  await import("./app.js?v=20261227a");
}

const {
  data: { session },
} = await sb.auth.getSession();
if (session) start(session);
else loginScreen();
sb.auth.onAuthStateChange((event, s) => {
  if (event === "SIGNED_IN" && s) start(s);
  if (event === "SIGNED_OUT") {
    started = false;
  }
});
