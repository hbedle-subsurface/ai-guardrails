/* Write Congress About AI Guardrails — app logic (no build step, no dependencies) */
(function () {
  "use strict";

  // ---------------------------------------------------------------
  // Config
  // ---------------------------------------------------------------
  var LEGISLATORS_URL = "https://unitedstates.github.io/congress-legislators/legislators-current.json";
  var GEOCODER_BASE = "https://geocoding.geo.census.gov/geocoder/geographies/";
  var GEOCODER_PARAMS = "benchmark=Public_AR_Current&vintage=Current_Current&layers=all";

  var STATES = [
    ["AL","Alabama"],["AK","Alaska"],["AZ","Arizona"],["AR","Arkansas"],["CA","California"],["CO","Colorado"],
    ["CT","Connecticut"],["DE","Delaware"],["DC","District of Columbia"],["FL","Florida"],["GA","Georgia"],["HI","Hawaii"],
    ["ID","Idaho"],["IL","Illinois"],["IN","Indiana"],["IA","Iowa"],["KS","Kansas"],["KY","Kentucky"],["LA","Louisiana"],
    ["ME","Maine"],["MD","Maryland"],["MA","Massachusetts"],["MI","Michigan"],["MN","Minnesota"],["MS","Mississippi"],
    ["MO","Missouri"],["MT","Montana"],["NE","Nebraska"],["NV","Nevada"],["NH","New Hampshire"],["NJ","New Jersey"],
    ["NM","New Mexico"],["NY","New York"],["NC","North Carolina"],["ND","North Dakota"],["OH","Ohio"],["OK","Oklahoma"],
    ["OR","Oregon"],["PA","Pennsylvania"],["RI","Rhode Island"],["SC","South Carolina"],["SD","South Dakota"],
    ["TN","Tennessee"],["TX","Texas"],["UT","Utah"],["VT","Vermont"],["VA","Virginia"],["WA","Washington"],
    ["WV","West Virginia"],["WI","Wisconsin"],["WY","Wyoming"],
    ["AS","American Samoa"],["GU","Guam"],["MP","Northern Mariana Islands"],["PR","Puerto Rico"],["VI","U.S. Virgin Islands"]
  ];
  var NO_SENATORS = { DC: 1, AS: 1, GU: 1, MP: 1, PR: 1, VI: 1 };

  // ---------------------------------------------------------------
  // Pure helpers (also exported for tests)
  // ---------------------------------------------------------------
  function todayISO(now) {
    var d = now || new Date();
    var m = String(d.getMonth() + 1).padStart(2, "0");
    var day = String(d.getDate()).padStart(2, "0");
    return d.getFullYear() + "-" + m + "-" + day;
  }

  /** Turn the congress-legislators JSON into a flat list of current members. */
  function normalizeMembers(json, now) {
    var today = todayISO(now);
    var out = [];
    (json || []).forEach(function (p) {
      if (!p || !p.terms || !p.terms.length) return;
      // Pick the term covering today; fall back to the latest term.
      var term = null;
      for (var i = p.terms.length - 1; i >= 0; i--) {
        var t = p.terms[i];
        if (t.start <= today && today <= t.end) { term = t; break; }
      }
      var current = !!term;
      if (!term) term = p.terms[p.terms.length - 1];
      var n = p.name || {};
      out.push({
        id: (p.id && p.id.bioguide) || (n.first + n.last),
        fullName: n.official_full || [n.first, n.middle, n.last, n.suffix].filter(Boolean).join(" "),
        last: n.last || "",
        type: term.type,               // "sen" | "rep"
        state: term.state,
        district: typeof term.district === "number" ? term.district : null,
        party: term.party || "",
        url: term.url || "",
        contactForm: term.contact_form || "",
        phone: term.phone || "",
        address: term.address || "",
        start: term.start,
        end: term.end,
        current: current
      });
    });
    return out;
  }

  /** True if the data still lists members whose terms have already ended (e.g. right after Jan 3). */
  function dataLooksStale(members, now) {
    var today = todayISO(now);
    return members.some(function (m) { return m.end && m.end < today; });
  }

  /** Normalize a Census district code to the number used in congress-legislators (0 = at-large). */
  function districtNumber(raw) {
    if (raw === null || raw === undefined) return null;
    var s = String(raw).trim();
    if (!/^\d+$/.test(s)) return null;      // e.g. "ZZ" (water / undefined)
    var n = parseInt(s, 10);
    if (n === 0 || n === 98) return 0;      // at-large or non-voting delegate
    return n;
  }

  /** Extract {state, district, layer} from a Census geocoder "geographies" response. */
  function parseGeocode(data) {
    try {
      var matches = data && data.result && data.result.addressMatches;
      if (!matches || !matches.length) return null;
      var m = matches[0];
      var geos = m.geographies || {};
      // Prefer the newest Congress layer available (e.g. "120th Congressional Districts" over "119th ...").
      var best = null, bestNum = -1;
      Object.keys(geos).forEach(function (k) {
        if (!/congressional district/i.test(k)) return;
        var num = parseInt(k, 10);
        if (isNaN(num)) num = 0;
        if (num > bestNum && geos[k] && geos[k].length) { best = k; bestNum = num; }
      });
      var district = null;
      if (best) {
        var g = geos[best][0];
        var key = Object.keys(g).filter(function (f) { return /^CD\d+$/i.test(f); })[0];
        district = districtNumber(key ? g[key] : g.BASENAME);
        if (district === null && g.BASENAME && /at large/i.test(g.BASENAME)) district = 0;
      }
      var comps = m.addressComponents || {};
      return {
        state: (comps.state || "").toUpperCase(),
        district: district,
        layer: best,
        matchedAddress: m.matchedAddress || ""
      };
    } catch (e) {
      return null;
    }
  }

  function titleFor(member) {
    if (member.type === "sen") return "Senator";
    if (member.state === "PR") return "Resident Commissioner";
    if (NO_SENATORS[member.state]) return "Delegate";
    return "Representative";
  }

  function roleLabel(member) {
    if (member.type === "sen") return "Your U.S. Senator";
    var d = member.district === 0 ? "" : " (District " + member.district + ")";
    return "Your U.S. " + titleFor(member) + d;
  }

  function partyShort(p) {
    if (/^dem/i.test(p)) return "D";
    if (/^rep/i.test(p)) return "R";
    if (/^ind/i.test(p)) return "I";
    return p ? p.charAt(0) : "";
  }

  function cityLine(sender) {
    return (sender.city ? sender.city + ", " : "") + sender.state + " " + sender.zip;
  }

  /** Build {subject, body} for one recipient. */
  function buildLetter(opts) {
    var m = opts.member, s = opts.sender, now = opts.now || new Date();
    var site = (typeof window !== "undefined" && window.SITE) || {};
    var newCongress = new Date(site.newCongressDate || "2027-01-03");
    var intro = now < newCongress
      ? "I'm writing because I'm worried about artificial intelligence (AI). As the new Congress starts in January, I'm asking you to make strong safety rules for AI a top priority."
      : "I'm writing because I'm worried about artificial intelligence (AI). I'm asking you to make strong safety rules for AI a top priority in this Congress.";

    var parts = [];
    parts.push("Dear " + titleFor(m) + " " + m.last + ",");
    parts.push("My name is " + s.name + ", and I live in " + cityLine(s) + ". " + intro);
    if (opts.story && opts.story.trim()) parts.push(opts.story.trim());
    (opts.concerns || []).forEach(function (c) { parts.push(c.letter); });
    parts.push("Please write back and let me know where you stand and what you will do. Thank you for your time.");
    var sig = "Sincerely,\n" + s.name + "\n" + s.street + "\n" + cityLine(s);
    if (s.email) sig += "\n" + s.email;
    parts.push(sig);

    return {
      subject: "Please set strong rules for AI",
      body: parts.join("\n\n")
    };
  }

  // Export pure helpers for Node tests.
  if (typeof module !== "undefined" && module.exports) {
    module.exports = {
      normalizeMembers: normalizeMembers, parseGeocode: parseGeocode, districtNumber: districtNumber,
      buildLetter: buildLetter, titleFor: titleFor, roleLabel: roleLabel, dataLooksStale: dataLooksStale
    };
  }
  if (typeof document === "undefined") return;

  // ---------------------------------------------------------------
  // DOM helpers
  // ---------------------------------------------------------------
  function $(id) { return document.getElementById(id); }
  function el(tag, attrs, children) {
    var e = document.createElement(tag);
    if (attrs) Object.keys(attrs).forEach(function (k) {
      if (k === "text") e.textContent = attrs[k];
      else if (k === "class") e.className = attrs[k];
      else e.setAttribute(k, attrs[k]);
    });
    (children || []).forEach(function (c) { if (c) e.appendChild(typeof c === "string" ? document.createTextNode(c) : c); });
    return e;
  }
  function setStatus(id, msg, kind) {
    var s = $(id); s.textContent = msg || ""; s.className = "status" + (kind ? " " + kind : "");
  }
  function safeUrl(u) { return /^https?:\/\//i.test(u || "") ? u : ""; }

  function jsonp(url, timeoutMs) {
    return new Promise(function (resolve, reject) {
      var cb = "__geo_" + Date.now() + "_" + Math.floor(Math.random() * 1e6);
      var script = document.createElement("script");
      var timer = setTimeout(function () { cleanup(); reject(new Error("timeout")); }, timeoutMs || 15000);
      function cleanup() { clearTimeout(timer); try { delete window[cb]; } catch (e) { window[cb] = undefined; } script.remove(); }
      window[cb] = function (data) { cleanup(); resolve(data); };
      script.onerror = function () { cleanup(); reject(new Error("network")); };
      script.src = url + "&format=jsonp&callback=" + cb;
      document.head.appendChild(script);
    });
  }

  function copyText(text) {
    if (navigator.clipboard && window.isSecureContext) return navigator.clipboard.writeText(text);
    return new Promise(function (resolve, reject) {
      var ta = el("textarea"); ta.value = text; ta.style.position = "fixed"; ta.style.opacity = "0";
      document.body.appendChild(ta); ta.select();
      try { document.execCommand("copy") ? resolve() : reject(); } catch (e) { reject(e); }
      ta.remove();
    });
  }

  // ---------------------------------------------------------------
  // State
  // ---------------------------------------------------------------
  var app = {
    members: [],
    membersReady: null,
    senators: [],
    stateReps: [],
    rep: null,
    include: {},     // member id -> bool
    sender: null
  };

  // ---------------------------------------------------------------
  // Render: news + concerns
  // ---------------------------------------------------------------
  function renderNews() {
    $("asOf").textContent = (window.SITE && window.SITE.asOf) || "";
    var ul = $("newsList");
    (window.NEWS || []).forEach(function (n) {
      var link = safeUrl(n.url) ? el("a", { href: n.url, target: "_blank", rel: "noopener", text: "Source" }) : null;
      ul.appendChild(el("li", null, [
        el("div", { class: "d", text: n.date }),
        el("div", null, [n.text + " ", link])
      ]));
    });
  }

  function renderLeaders() {
    var wrap = $("leaderList"); if (!wrap) return;
    (window.LEADERS || []).forEach(function (l) {
      var src = el("p", { class: "leader-src" });
      (l.sources || []).forEach(function (s, i) {
        if (!safeUrl(s.url)) return;
        if (src.childNodes.length) src.appendChild(document.createTextNode(", "));
        src.appendChild(el("a", { href: s.url, target: "_blank", rel: "noopener", text: s.label }));
      });
      if (src.childNodes.length) src.insertBefore(document.createTextNode("Source: "), src.firstChild);
      wrap.appendChild(el("article", { class: "leader" }, [
        el("p", { class: "leader-said", text: l.said }),
        el("p", { class: "leader-who" }, [el("strong", { text: l.name }), el("span", { text: l.role + ", " + l.when })]),
        src
      ]));
    });
  }

  function iconSvg(id) {
    var inner = (window.ICONS && window.ICONS[id]) || '<circle cx="16" cy="16" r="10"/>';
    return '<svg viewBox="0 0 32 32" width="32" height="32" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + inner + "</svg>";
  }

  function renderConcerns() {
    var wrap = $("concernList");
    (window.CONCERNS || []).forEach(function (c) {
      var box = el("input", { type: "checkbox", id: "c_" + c.id, value: c.id, class: "tile-check" });
      var icon = el("span", { class: "tile-icon", "aria-hidden": "true" }); icon.innerHTML = iconSvg(c.id);
      var tick = el("span", { class: "tile-tick", "aria-hidden": "true" });
      tick.innerHTML = '<svg viewBox="0 0 20 20" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M4.5 10.5l3.5 3.5 7.5-8"/></svg>';
      var hit = el("label", { class: "tile-hit", for: "c_" + c.id }, [
        box, icon, tick,
        el("span", { class: "tile-title", text: c.title }),
        el("span", { class: "tile-sum", text: c.summary })
      ]);
      var more = el("button", { type: "button", class: "tile-more", text: "Learn more", "aria-label": "Learn more: " + c.title });
      more.addEventListener("click", function () { openLearn(c); });
      var tile = el("div", { class: "tile" }, [hit, more]);
      box.addEventListener("change", function () { tile.classList.toggle("on", box.checked); updatePickCount(); });
      wrap.appendChild(tile);
    });
    $("learnClose").addEventListener("click", function () { $("learnDialog").close(); });
    $("learnDialog").addEventListener("click", function (e) { if (e.target === $("learnDialog")) $("learnDialog").close(); });
  }

  function updatePickCount() {
    var n = selectedConcerns().length;
    var msg = n === 0 ? "" : n === 1 ? "1 picked. You can pick up to 2 more, or go on below." :
      n <= 3 ? n + " picked." + (n < 3 ? " You can pick 1 more, or go on below." : " Great, that's a strong letter.") :
      n + " picked. Tip: letters about 1 to 3 issues usually work best.";
    $("pickCount").textContent = msg;
    setStatus("buildStatus", "");
  }

  function openLearn(c) {
    var d = $("learnDialog");
    $("learnIcon").innerHTML = iconSvg(c.id);
    $("learnTitle").textContent = c.title;
    $("learnText").textContent = c.now;
    var src = $("learnSources"); src.innerHTML = "";
    (c.sources || []).forEach(function (s) {
      if (safeUrl(s.url)) src.appendChild(el("a", { href: s.url, target: "_blank", rel: "noopener", text: s.label }));
    });
    var box = $("c_" + c.id), add = $("learnAdd");
    add.textContent = box.checked ? "Remove from my letter" : "Add this to my letter";
    add.onclick = function () {
      box.checked = !box.checked; box.dispatchEvent(new Event("change")); d.close();
    };
    if (d.showModal) d.showModal(); else d.setAttribute("open", "");
  }

  function selectedConcerns() {
    return (window.CONCERNS || []).filter(function (c) {
      var b = $("c_" + c.id); return b && b.checked;
    });
  }

  // ---------------------------------------------------------------
  // Members
  // ---------------------------------------------------------------
  function loadMembers() {
    app.membersReady = fetch(LEGISLATORS_URL, { cache: "no-cache" })
      .then(function (r) { if (!r.ok) throw new Error("HTTP " + r.status); return r.json(); })
      .then(function (json) {
        app.members = normalizeMembers(json);
        var now = new Date();
        var nc = new Date((window.SITE && window.SITE.newCongressDate) || "2027-01-03");
        if (now >= nc && dataLooksStale(app.members, now)) {
          var b = $("staleBanner");
          b.textContent = "Heads up: a new Congress just started, and our list of members may still be updating. Before you send, you can double-check your members at senate.gov and house.gov.";
          b.hidden = false;
        }
        return app.members;
      })
      .catch(function (err) {
        console.error(err);
        setStatus("lookupStatus", "Sorry, something went wrong loading the list of members of Congress. Please refresh the page and try again.", "err");
        throw err;
      });
  }

  function memberCard(m, opts) {
    opts = opts || {};
    var links = el("div", { class: "links" });
    var form = safeUrl(m.contactForm) || safeUrl(m.url);
    if (form) links.appendChild(el("a", { href: form, target: "_blank", rel: "noopener", text: "Message form" }));
    if (m.phone) links.appendChild(el("a", { href: "tel:" + m.phone.replace(/[^\d+]/g, ""), text: "Call " + m.phone }));

    var include = el("input", { type: "checkbox", id: "inc_" + m.id });
    include.checked = app.include[m.id] !== false;
    include.addEventListener("change", function () { app.include[m.id] = include.checked; });

    var children = [
      el("p", { class: "role", text: roleLabel(m) }),
      el("p", { class: "name", text: m.fullName + (m.party ? " (" + partyShort(m.party) + ")" : "") }),
      links
    ];
    if (opts.note) children.push(el("p", { class: "meta small", text: opts.note }));
    children.push(el("label", { class: "include" }, [include, "Send a letter"]));
    return el("div", { class: "member" }, children);
  }

  function renderMembers(stateCode, geo) {
    var cards = $("memberCards");
    cards.innerHTML = "";
    var now = new Date();
    var nc = new Date((window.SITE && window.SITE.newCongressDate) || "2027-01-03");

    app.senators = app.members.filter(function (m) { return m.type === "sen" && m.state === stateCode; });
    app.stateReps = app.members.filter(function (m) { return m.type === "rep" && m.state === stateCode; })
      .sort(function (a, b) { return (a.district || 0) - (b.district || 0); });

    // Pick the representative.
    app.rep = null;
    if (app.stateReps.length === 1) app.rep = app.stateReps[0];
    else if (geo && geo.district !== null && geo.district !== undefined) {
      app.rep = app.stateReps.filter(function (m) { return m.district === geo.district; })[0] || null;
    }

    if (NO_SENATORS[stateCode]) {
      cards.appendChild(el("div", { class: "member missing" }, [
        el("p", { class: "role", text: "U.S. Senate" }),
        el("p", { class: "meta", text: "People who live in " + stateName(stateCode) + " don't have U.S. senators. You can still write to your member of the House below." })
      ]));
    } else {
      app.senators.forEach(function (m) { cards.appendChild(memberCard(m)); });
      if (app.senators.length < 2) {
        cards.appendChild(el("div", { class: "member missing" }, [
          el("p", { class: "role", text: "U.S. Senate" }),
          el("p", { class: "meta", text: "We couldn't find one of your senators. The seat may be empty or our list may be updating. You can check senate.gov." })
        ]));
      }
    }

    if (app.rep) {
      cards.appendChild(memberCard(app.rep));
    } else {
      cards.appendChild(el("div", { class: "member missing" }, [
        el("p", { class: "role", text: "U.S. House" }),
        el("p", { class: "meta", text: "We couldn't find your representative from your address. Please pick them from the list below." })
      ]));
    }

    // Representative picker (always available for multi-district states).
    var picker = $("repPicker"), sel = $("repSelect");
    sel.innerHTML = "";
    if (app.stateReps.length > 1) {
      sel.appendChild(el("option", { value: "", text: app.rep ? "(The one shown above is right)" : "Pick your representative" }));
      app.stateReps.forEach(function (m) {
        var o = el("option", { value: m.id, text: "District " + m.district + " — " + m.fullName + " (" + partyShort(m.party) + ")" });
        sel.appendChild(o);
      });
      picker.hidden = false;
    } else {
      picker.hidden = true;
    }

    if (now < nc) {
      cards.appendChild(el("div", { class: "member notice" }, [
        el("p", { class: "role", text: "Good to know" }),
        el("p", { class: "meta", text: "A new Congress starts on January 3, 2027. If one of these people is leaving office, come back after January 3. This page will then show your new members, and you can write to them too." })
      ]));
    }

    $("members").hidden = false;
    $("whoPanel").hidden = true;
  }

  function stateName(code) {
    var f = STATES.filter(function (s) { return s[0] === code; })[0];
    return f ? f[1] : code;
  }

  // ---------------------------------------------------------------
  // Lookup flow
  // ---------------------------------------------------------------
  function readSender() {
    return {
      name: $("fullName").value.trim(),
      street: $("street").value.trim(),
      city: $("city").value.trim(),
      state: $("state").value,
      zip: $("zip").value.trim(),
      email: $("email").value.trim()
    };
  }

  function geocode(s) {
    var url1 = GEOCODER_BASE + "address?" + GEOCODER_PARAMS +
      "&street=" + encodeURIComponent(s.street) +
      (s.city ? "&city=" + encodeURIComponent(s.city) : "") +
      "&state=" + encodeURIComponent(s.state) +
      "&zip=" + encodeURIComponent(s.zip.slice(0, 5));
    return jsonp(url1, 15000).then(function (data) {
      var g = parseGeocode(data);
      if (g) return g;
      var one = [s.street, s.city, s.state + " " + s.zip].filter(Boolean).join(", ");
      var url2 = GEOCODER_BASE + "onelineaddress?" + GEOCODER_PARAMS + "&address=" + encodeURIComponent(one);
      return jsonp(url2, 15000).then(parseGeocode);
    });
  }

  function onLookup(ev) {
    ev.preventDefault();
    var s = readSender();
    if (!s.name || !s.street || !s.state || !/^\d{5}(-\d{4})?$/.test(s.zip)) {
      setStatus("lookupStatus", "Please fill in your name, street address, state, and 5-digit ZIP code.", "err");
      return;
    }
    app.sender = s;
    var btn = $("lookupBtn"); btn.disabled = true;
    setStatus("lookupStatus", "Looking you up… this takes a few seconds.");

    app.membersReady.then(function () {
      return geocode(s).catch(function (e) { console.warn("Geocoder error", e); return null; });
    }).then(function (geo) {
      var stateCode = (geo && geo.state) || s.state;
      if (geo && geo.state && geo.state !== s.state) stateCode = s.state; // trust the user's state if they disagree
      renderMembers(stateCode, geo && geo.state === stateCode ? geo : null);
      if (!geo) setStatus("lookupStatus", "We found your senators. We couldn't find your exact address, so please pick your representative from the list.", "err");
      else if (!app.rep) setStatus("lookupStatus", "We found your senators. Please pick your representative from the list.", "err");
      else setStatus("lookupStatus", "Found them! Now go to Step 2 below.", "ok");
      track("found-members", "Found their members of Congress");
    }).catch(function () {
      // members failed to load — message already shown
    }).then(function () { btn.disabled = false; });
  }

  function onRepPick() {
    var id = $("repSelect").value;
    if (!id) return;
    var m = app.stateReps.filter(function (r) { return r.id === id; })[0];
    if (!m) return;
    app.rep = m;
    // Re-render cards keeping the manual choice.
    var stateCode = m.state;
    renderMembers(stateCode, { district: m.district, layer: null });
    $("repSelect").value = id;
    setStatus("lookupStatus", "Got it. Your representative is updated.", "ok");
  }

  // ---------------------------------------------------------------
  // Letters
  // ---------------------------------------------------------------
  function recipients() {
    var list = app.senators.slice();
    if (app.rep) list.push(app.rep);
    return list.filter(function (m) { return app.include[m.id] !== false; });
  }

  function onBuild() {
    if (!app.sender) {
      setStatus("buildStatus", "Please do Step 1 first so we know who to send your letters to.", "err");
      $("step1").scrollIntoView(); return;
    }
    // Pick up any edits to name/email made after lookup.
    var fresh = readSender();
    app.sender.name = fresh.name || app.sender.name;
    app.sender.email = fresh.email;

    var concerns = selectedConcerns();
    var story = $("story").value;
    if (!concerns.length && !story.trim()) {
      setStatus("buildStatus", "Please check at least one box, or write a few words of your own.", "err");
      return;
    }
    var rec = recipients();
    if (!rec.length) {
      setStatus("buildStatus", "Please check \"Send a letter to this person\" for at least one person in Step 1.", "err");
      return;
    }
    setStatus("buildStatus", "");
    app.letters = rec.map(function (m) {
      var L = buildLetter({ member: m, sender: app.sender, concerns: concerns, story: story });
      return { m: m, subject: L.subject, body: L.body, sent: false };
    });
    app.current = 0;
    $("allDone").hidden = true;
    renderWizard();
    track("letters-written", "Wrote letters (" + rec.length + ")");
    concerns.forEach(function (c) { track("issue-" + c.id, "Issue: " + c.title); });
    $("step3").hidden = false;
    $("step3").scrollIntoView();
  }

  // ---------------------------------------------------------------
  // Step 3: guided, one letter at a time
  // ---------------------------------------------------------------
  function shortName(m) { return (m.type === "sen" ? "Sen. " : m.state === "PR" ? "Res. Comm. " : NO_SENATORS[m.state] ? "Del. " : "Rep. ") + m.last; }

  function renderWizard() {
    var out = $("letters"); out.innerHTML = "";
    var items = app.letters, i = app.current, it = items[i], m = it.m;
    var sentCount = items.filter(function (x) { return x.sent; }).length;

    // progress + letter tabs
    var bar = el("div", { class: "progress-bar", role: "progressbar", "aria-valuemin": "0", "aria-valuemax": String(items.length), "aria-valuenow": String(sentCount), "aria-label": "Letters sent" });
    var fill = el("span"); fill.style.width = (100 * sentCount / items.length) + "%"; bar.appendChild(fill);
    var pills = el("div", { class: "pills", role: "tablist", "aria-label": "Your letters" });
    items.forEach(function (x, k) {
      var b = el("button", { type: "button", class: "pill" + (k === i ? " current" : "") + (x.sent ? " sent" : ""), role: "tab", "aria-selected": k === i ? "true" : "false" },
        [el("span", { class: "pill-num", text: x.sent ? "\u2713" : String(k + 1) }), shortName(x.m)]);
      b.addEventListener("click", function () { app.current = k; renderWizard(); });
      pills.appendChild(b);
    });
    out.appendChild(el("div", { class: "progress" }, [
      el("p", { class: "progress-text", text: "Letter " + (i + 1) + " of " + items.length + (sentCount ? "  (" + sentCount + " sent)" : "") }),
      bar, pills
    ]));

    // the letter
    var ta = el("textarea", { class: "sheet-input", "aria-label": "Letter to " + m.fullName });
    ta.value = it.body;
    ta.addEventListener("input", function () { it.body = ta.value; });
    var subj = el("input", { value: it.subject, "aria-label": "Subject line" });
    subj.addEventListener("input", function () { it.subject = subj.value; });
    var letterCol = el("div", { class: "letter" }, [
      el("div", { class: "letter-head" }, [
        el("h3", { text: "Your letter to " + titleFor(m) + " " + m.fullName }),
        el("p", { class: "small", text: roleLabel(m) + ". You can change any words before you send it." })
      ]),
      el("label", { class: "subject" }, ["Subject line", subj]),
      ta
    ]);

    // the four steps
    var link = contactLink(m);
    var s1status = el("span", { class: "status", role: "status", "aria-live": "polite" });
    var copyBtn = el("button", { type: "button", class: "btn primary", text: "Copy my letter" });
    copyBtn.addEventListener("click", function () {
      track("letter-copied", "Copied a letter");
      copyText(ta.value).then(function () { s1status.textContent = "Copied! Now do step 2."; s1status.className = "status ok"; },
        function () { ta.focus(); ta.select(); s1status.textContent = "Your letter is highlighted. Press Ctrl+C (or Cmd+C on a Mac) to copy it."; s1status.className = "status err"; });
    });

    var step2 = [el("h4", { text: "Open their message form" })];
    if (link) {
      var open = el("a", { class: "btn", href: link.url, target: "_blank", rel: "noopener",
        text: link.kind === "form" ? "Open " + shortName(m) + "'s message form" : link.kind === "contact" ? "Open " + shortName(m) + "'s contact page" : "Open " + shortName(m) + "'s website" });
      open.addEventListener("click", function () { track("form-opened-" + m.type, "Opened a " + (m.type === "sen" ? "senator's" : "representative's") + " message form"); });
      step2.push(open);
      var tip = link.kind === "form"
        ? "It opens in a new tab. Keep this page open, because you'll come back here."
        : link.kind === "contact"
        ? "It opens in a new tab. Look for a button like \u201cEmail Me,\u201d \u201cWrite Me,\u201d or \u201cContact Form.\u201d They may ask for your ZIP code or address first, to check that you live in their district. That's normal."
        : "It opens their website in a new tab. Look for \u201cContact\u201d at the top of the page.";
      step2.push(el("p", { class: "tip", text: tip }));
      if (link.home && link.home !== link.url) {
        step2.push(el("p", { class: "tip" }, ["Page didn't load? ", el("a", { href: link.home, target: "_blank", rel: "noopener", text: "Try their homepage" }), " and click \u201cContact.\u201d"]));
      }
    } else {
      step2.push(el("p", { class: "tip" }, ["We don't have a link for this office. Find them at ",
        el("a", { href: m.type === "sen" ? "https://www.senate.gov/senators/senators-contact.htm" : "https://www.house.gov/representatives", target: "_blank", rel: "noopener", text: m.type === "sen" ? "senate.gov" : "house.gov" }), "."]));
    }

    var s = app.sender, parts = s.name.trim().split(/\s+/);
    var rows = [
      ["First name", parts.length > 1 ? parts.slice(0, -1).join(" ") : parts[0] || ""], ["Last name", parts.length > 1 ? parts[parts.length - 1] : ""],
      ["Street address", s.street], ["City", s.city], ["State", stateName(s.state)], ["ZIP code", s.zip],
      ["Email", s.email], ["Subject", it.subject]
    ].filter(function (r) { return r[1]; });
    var table = el("dl", { class: "fields" });
    rows.forEach(function (r) {
      var b = el("button", { type: "button", class: "copy-mini", text: "Copy", "aria-label": "Copy " + r[0] });
      b.addEventListener("click", function () {
        var val = r[0] === "Subject" ? subj.value : r[1];
        copyText(val).then(function () { b.textContent = "Copied"; b.classList.add("done"); setTimeout(function () { b.textContent = "Copy"; b.classList.remove("done"); }, 1800); });
      });
      table.appendChild(el("div", { class: "field" }, [el("dt", { text: r[0] }), el("dd", { text: r[1] }), b]));
    });
    var tips = el("ul", { class: "form-tips" }, [
      el("li", null, [el("strong", { text: "Title or prefix: " }), "pick Mr., Mrs., Ms., or whatever you like."]),
      el("li", null, [el("strong", { text: "Topic or issue: " }), "choose Technology, Science, Energy, or Other."]),
      el("li", null, [el("strong", { text: "Want a response? " }), "choose Yes."]),
      el("li", null, [el("strong", { text: "Message box: " }), "click inside it and paste your letter. On a computer, right-click and choose Paste, or press Ctrl+V. On a phone, press and hold, then tap Paste."]),
      el("li", null, [el("strong", { text: "\u201cI'm not a robot\u201d box: " }), "just check it."])
    ]);

    var last = items.every(function (x, k) { return x.sent || k === i; });
    var sentBtn = el("button", { type: "button", class: "btn primary", text: it.sent ? "Already sent. Go to the next letter" : last ? "I sent it. I'm all done!" : "I sent it. Next letter" });
    sentBtn.addEventListener("click", function () {
      if (!it.sent) { it.sent = true; track("letter-sent-" + m.type, "Sent a letter to a " + (m.type === "sen" ? "senator" : "representative")); }
      var next = -1;
      for (var k = 1; k <= items.length; k++) { var j = (i + k) % items.length; if (!items[j].sent) { next = j; break; } }
      if (next === -1) {
        renderWizard(); $("allDone").hidden = false; $("allDone").scrollIntoView({ block: "center" });
        track("all-letters-sent", "Sent all letters");
      } else { app.current = next; renderWizard(); $("step3").scrollIntoView(); }
    });

    var dl = el("button", { type: "button", class: "linklike", text: "Save a copy" });
    dl.addEventListener("click", function () {
      var blob = new Blob(["Subject: " + subj.value + "\n\n" + ta.value], { type: "text/plain" });
      var a = el("a", { href: URL.createObjectURL(blob), download: "Letter to " + titleFor(m) + " " + m.last + ".txt" });
      document.body.appendChild(a); a.click(); setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 500);
    });
    var pr = el("button", { type: "button", class: "linklike", text: "Print it to mail" });
    pr.addEventListener("click", function () { track("letter-printed", "Printed a letter"); printLetter(m, ta.value); });
    var help = el("details", { class: "trouble" }, [
      el("summary", { text: "Having trouble? Other ways to reach them" }),
      el("p", null, [el("strong", { text: "Call: " }), m.phone ? el("a", { href: "tel:" + m.phone.replace(/[^\d+]/g, ""), text: m.phone }) : "their office", ". Say:"]),
      el("p", { class: "script", text: "\u201cHi, my name is " + s.name + ", and I live in " + s.zip + ". I'm calling to ask " + titleFor(m) + " " + m.last + " to support strong rules for AI. Thank you.\u201d" }),
      el("p", null, [el("strong", { text: "Mail: " }), titleFor(m) + " " + m.fullName + (m.address ? ", " + m.address : "") + ". ", pr, " or ", dl, "."])
    ]);

    var steps = el("ol", { class: "send-steps" }, [
      el("li", null, [el("h4", { text: "Copy your letter" }), copyBtn, s1status]),
      el("li", null, step2),
      el("li", null, [el("h4", { text: "Fill in their form" }), el("p", { class: "tip", text: "Tap Copy next to anything their form asks for, then paste it in." }), table, tips]),
      el("li", null, [el("h4", { text: "Send it, then come back" }), el("p", { class: "tip", text: "Click Submit or Send on their form. Then come back to this tab and tap the button below." }), sentBtn])
    ]);
    var stepsCol = el("aside", { class: "send-panel", "aria-label": "How to send this letter" }, [
      el("h3", { text: "Send it in 4 steps" }), steps, help
    ]);

    out.appendChild(el("div", { class: "two-col send" }, [letterCol, stepsCol]));
  }

  /** Best link for sending a message: a direct form if we know it, else the House "contact" page, else the homepage. */
  function contactLink(m) {
    var o = (typeof window !== "undefined" && window.CONTACT_OVERRIDES) || {};
    if (safeUrl(o[m.id])) return { url: o[m.id], kind: "form", home: safeUrl(m.url) };
    if (safeUrl(m.contactForm)) return { url: m.contactForm, kind: "form", home: safeUrl(m.url) };
    var home = safeUrl(m.url);
    if (home && m.type === "rep" && /\.house\.gov/i.test(home)) return { url: home.replace(/\/+$/, "") + "/contact", kind: "contact", home: home };
    if (home) return { url: home, kind: "home", home: home };
    return null;
  }

  function printLetter(m, body) {
    var w = window.open("", "_blank");
    if (!w) { alert("Your browser blocked the print window. Please allow pop-ups for this page and try again."); return; }
    var esc = function (t) { return t.replace(/[&<>]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;" }[c]; }); };
    var date = new Date().toLocaleDateString(undefined, { year: "numeric", month: "long", day: "numeric" });
    var addr = titleFor(m) + " " + m.fullName + (m.address ? "\n" + m.address : "");
    w.document.write("<!DOCTYPE html><html><head><meta charset='utf-8'><title>Letter to " + esc(m.fullName) +
      "</title><style>body{font:12pt/1.5 Georgia,serif;margin:1in;white-space:pre-wrap;color:#000}</style></head><body>" +
      esc(date + "\n\n" + addr + "\n\n" + body) + "</body></html>");
    w.document.close(); w.focus(); w.print();
  }

  // ---------------------------------------------------------------
  // Visit counter (GoatCounter) — anonymous, no cookies
  // ---------------------------------------------------------------
  function loadCounter() {
    var code = ((window.SITE && window.SITE.goatcounter) || "").trim().replace(/^https?:\/\//, "").replace(/\.goatcounter\.com.*$/, "");
    if (!code || !/^[a-z0-9-]+$/i.test(code)) return;
    var sc = document.createElement("script");
    sc.async = true;
    sc.src = "https://gc.zgo.at/count.js";
    sc.setAttribute("data-goatcounter", "https://" + code + ".goatcounter.com/count");
    document.body.appendChild(sc);
  }
  /** Count a step people take (shows up under "Events" in GoatCounter). */
  function track(name, title) {
    try {
      if (window.goatcounter && window.goatcounter.count) {
        window.goatcounter.count({ path: name, title: title || name, event: true });
      }
    } catch (e) { /* counting must never break the page */ }
  }

  // ---------------------------------------------------------------
  // Sharing
  // ---------------------------------------------------------------
  function pageUrl() { return location.href.split("#")[0].split("?")[0].replace(/index\.html$/, ""); }
  function shareMessage() {
    var msg = (window.SITE && window.SITE.shareMessage) || "Write to Congress about AI safety. It takes about 5 minutes:";
    return msg + " " + pageUrl();
  }
  function setupSharing() {
    var msg = shareMessage(), url = pageUrl();
    var isApple = /iPhone|iPad|Macintosh/.test(navigator.userAgent);
    $("shareBlurb").value = msg;
    $("shareText").href = "sms:" + (isApple ? "&" : "?") + "body=" + encodeURIComponent(msg);
    $("shareEmail").href = "mailto:?subject=" + encodeURIComponent("Have 5 minutes? Tell Congress to set rules for AI") +
      "&body=" + encodeURIComponent("Hi,\n\n" + msg + "\n\nI just did it and it was easy. Thought you might want to as well.\n");
    $("shareFacebook").href = "https://www.facebook.com/sharer/sharer.php?u=" + encodeURIComponent(url);
    $("shareText").addEventListener("click", function () { track("share-text", "Shared by text"); });
    $("shareEmail").addEventListener("click", function () { track("share-email", "Shared by email"); });
    $("shareFacebook").addEventListener("click", function () { track("share-facebook", "Shared on Facebook"); });
    $("shareCopyLink").addEventListener("click", function () {
      track("share-copy-link", "Copied the link");
      if (navigator.share && /Mobi|Android|iPhone|iPad/.test(navigator.userAgent)) {
        navigator.share({ title: document.title, text: (window.SITE && window.SITE.shareMessage) || "", url: url }).catch(function () {});
        return;
      }
      copyText(url).then(function () { setStatus("shareStatus", "Link copied. Paste it anywhere.", "ok"); });
    });
    $("copyBlurb").addEventListener("click", function () {
      track("share-copy-message", "Copied the bulletin message");
      copyText($("shareBlurb").value).then(function () { setStatus("blurbStatus", "Copied. Paste it into your bulletin, newsletter, or group chat.", "ok"); },
        function () { $("shareBlurb").select(); setStatus("blurbStatus", "The message is highlighted. Press Ctrl+C (or Cmd+C on a Mac) to copy it.", "err"); });
    });
    $("printFlyer").addEventListener("click", function () { track("print-flyer", "Printed a flyer"); printFlyer(); });
  }
  function printFlyer() {
    var w = window.open("flyer.html?print=1", "_blank");
    if (!w) location.href = "flyer.html";
  }

  // ---------------------------------------------------------------
  // Init
  // ---------------------------------------------------------------
  function init() {
    var sel = $("state");
    STATES.forEach(function (s) { sel.appendChild(el("option", { value: s[0], text: s[1] })); });
    renderNews();
    renderConcerns();
    renderLeaders();
    loadMembers();
    $("lookupForm").addEventListener("submit", onLookup);
    $("repSelect").addEventListener("change", onRepPick);
    $("buildBtn").addEventListener("click", onBuild);
    Array.prototype.forEach.call(document.querySelectorAll("#starters .chip"), function (b) {
      b.addEventListener("click", function () {
        var ta = $("story"); var t = b.getAttribute("data-text");
        ta.value = ta.value.trim() ? ta.value.trim() + " " + t : t;
        ta.focus(); ta.setSelectionRange(ta.value.length, ta.value.length);
      });
    });
    setupSharing();
    loadCounter();
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init); else init();
})();
