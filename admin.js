/* ============================================================
   BANWAO — admin lead desk
   Client-side passcode gate + local brief viewer.
   No dependencies, no build step.
   ============================================================ */
(function () {
  "use strict";

  var cfg = window.BANWAO_CONFIG || {};
  var PASS_HASH = String(cfg.adminPassHash || "").trim().toLowerCase();
  var WA_NUMBER = String(cfg.whatsapp || "").replace(/\D/g, "");
  var LEADS_ENDPOINT = String(cfg.leadsEndpoint || "").trim();
  var STORAGE_KEY = "banwao_leads";
  var SESSION_KEY = "banwao_admin_session";
  var SESSION_MS = 2 * 60 * 60 * 1000; // 2 hours

  var $ = function (selector, root) { return (root || document).querySelector(selector); };
  var $$ = function (selector, root) {
    return Array.prototype.slice.call((root || document).querySelectorAll(selector));
  };

  var loginView, dashboardView, loginForm, passcode, loginError, loginBtn, logoutBtn;
  var leadList, emptyState, searchInput, filterType, sortBy, sourceNote, toastEl;
  var statTotal, statWeek, statTop, openWa;
  var allLeads = [];
  var toastTimer;

  function digits(value) { return String(value || "").replace(/\D/g, ""); }

  function escapeHTML(value) {
    return String(value == null ? "" : value).replace(/[&<>"']/g, function (char) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[char];
    });
  }

  function safeStorageGet(storage, key) {
    try { return storage.getItem(key); } catch (error) { return null; }
  }

  function safeStorageSet(storage, key, value) {
    try { storage.setItem(key, value); return true; } catch (error) { return false; }
  }

  function safeStorageRemove(storage, key) {
    try { storage.removeItem(key); } catch (error) { /* ignore */ }
  }

  function sha256(value) {
    if (!window.crypto || !window.crypto.subtle || !window.TextEncoder) {
      return Promise.reject(new Error("Secure context unavailable"));
    }
    var bytes = new TextEncoder().encode(value);
    return window.crypto.subtle.digest("SHA-256", bytes).then(function (buffer) {
      return Array.prototype.map.call(new Uint8Array(buffer), function (byte) {
        return byte.toString(16).padStart(2, "0");
      }).join("");
    });
  }

  function sessionValid() {
    var raw = safeStorageGet(window.sessionStorage, SESSION_KEY);
    if (!raw) return false;
    try {
      var data = JSON.parse(raw);
      if (data && Number(data.expires) > Date.now()) return true;
    } catch (error) { /* ignore */ }
    safeStorageRemove(window.sessionStorage, SESSION_KEY);
    return false;
  }

  function startSession() {
    safeStorageSet(window.sessionStorage, SESSION_KEY, JSON.stringify({
      started: Date.now(),
      expires: Date.now() + SESSION_MS
    }));
  }

  function showToast(message) {
    if (!toastEl) return;
    toastEl.textContent = message;
    toastEl.classList.add("is-show");
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(function () {
      toastEl.classList.remove("is-show");
    }, 2600);
  }

  /* ------------------------------------------------------------
     Login
     ------------------------------------------------------------ */
  function showLogin() {
    if (loginView) loginView.hidden = false;
    if (dashboardView) dashboardView.hidden = true;
    if (logoutBtn) logoutBtn.hidden = true;
    if (passcode) {
      passcode.value = "";
      window.setTimeout(function () { passcode.focus(); }, 80);
    }
  }

  function showDashboard() {
    if (loginView) loginView.hidden = true;
    if (dashboardView) dashboardView.hidden = false;
    if (logoutBtn) logoutBtn.hidden = false;
    var heading = dashboardView ? $("h1", dashboardView) : null;
    if (heading) {
      heading.setAttribute("tabindex", "-1");
      heading.focus({ preventScroll: true });
    }
    loadLeads();
  }

  function setLoginError(message) {
    if (!loginError) return;
    loginError.textContent = message || "";
    loginError.hidden = !message;
    if (message) {
      var card = $(".login-card");
      if (card) {
        card.classList.remove("is-shaking");
        // Restart the animation.
        void card.offsetWidth;
        card.classList.add("is-shaking");
      }
    }
  }

  function handleLogin(event) {
    event.preventDefault();
    setLoginError("");

    var value = passcode ? passcode.value : "";
    if (!value.trim()) {
      setLoginError("Passcode daalein.");
      if (passcode) passcode.focus();
      return;
    }

    if (!PASS_HASH) {
      setLoginError("Admin passcode set nahi hai. config.js me adminPassHash add karein.");
      return;
    }

    if (loginBtn) {
      loginBtn.disabled = true;
      loginBtn.textContent = "Checking…";
    }

    sha256(value.trim()).then(function (hash) {
      if (hash === PASS_HASH) {
        startSession();
        showDashboard();
      } else {
        setLoginError("Galat passcode. Dobara try karein.");
        if (passcode) {
          passcode.select();
          passcode.focus();
        }
      }
    }).catch(function () {
      setLoginError("Is browser me secure login support nahi hai. Site ko HTTPS par kholein.");
    }).finally(function () {
      if (loginBtn) {
        loginBtn.disabled = false;
        loginBtn.textContent = "Unlock lead desk";
      }
    });
  }

  function togglePasscode() {
    if (!passcode) return;
    var show = passcode.type === "password";
    passcode.type = show ? "text" : "password";
    var button = $("#togglePass");
    if (button) {
      button.textContent = show ? "Hide" : "Show";
      button.setAttribute("aria-label", show ? "Hide passcode" : "Show passcode");
      button.setAttribute("aria-pressed", String(show));
    }
    passcode.focus();
  }

  function logout() {
    safeStorageRemove(window.sessionStorage, SESSION_KEY);
    showLogin();
    showToast("Logged out");
  }

  /* ------------------------------------------------------------
     Lead data
     ------------------------------------------------------------ */
  function normalizeFeatures(value) {
    if (Array.isArray(value)) return value.map(String).filter(Boolean);
    if (typeof value === "string" && value.trim()) {
      return value.split(/\s*,\s*/).map(function (item) { return item.trim(); }).filter(Boolean);
    }
    return [];
  }

  function normalizeLead(raw) {
    if (!raw || typeof raw !== "object") return null;
    var dateValue = raw.createdAt || raw.created_at || "";
    var date = dateValue ? new Date(dateValue) : null;
    var validDate = date && !Number.isNaN(date.getTime());
    return {
      id: String(raw.id || ("lead_" + Math.random().toString(36).slice(2, 10))),
      name: String(raw.name || "Unknown"),
      phone: String(raw.phone || raw.whatsapp || ""),
      email: String(raw.email || ""),
      businessName: String(raw.businessName || raw.business || ""),
      projectType: String(raw.projectType || raw.project || "Website"),
      description: String(raw.description || ""),
      features: normalizeFeatures(raw.features),
      budget: String(raw.budget || "—"),
      timeline: String(raw.timeline || "—"),
      createdAt: validDate ? date.toISOString() : "",
      source: String(raw.source || "")
    };
  }

  function leadKey(lead) {
    return lead.id || (lead.createdAt + "|" + lead.phone);
  }

  function mergeLeads(list) {
    var map = new Map();
    list.forEach(function (lead) {
      if (!lead) return;
      var key = leadKey(lead);
      if (!map.has(key)) map.set(key, lead);
    });
    return Array.from(map.values());
  }

  function readLocalLeads() {
    var raw = safeStorageGet(window.localStorage, STORAGE_KEY);
    if (!raw) return [];
    try {
      var parsed = JSON.parse(raw);
      if (!Array.isArray(parsed)) return [];
      return parsed.map(normalizeLead).filter(Boolean);
    } catch (error) {
      return [];
    }
  }

  function loadLeads() {
    allLeads = readLocalLeads();
    if (sourceNote) {
      sourceNote.textContent = LEADS_ENDPOINT
        ? "Source: live endpoint + this browser · Live leads: WhatsApp"
        : "Source: this browser only · Live leads: WhatsApp";
    }
    render();

    if (!LEADS_ENDPOINT) return;

    fetch(LEADS_ENDPOINT, { headers: { Accept: "application/json" } })
      .then(function (response) {
        if (!response.ok) throw new Error("HTTP " + response.status);
        return response.json();
      })
      .then(function (payload) {
        var list = Array.isArray(payload) ? payload : (payload && Array.isArray(payload.leads) ? payload.leads : []);
        var remote = list.map(normalizeLead).filter(Boolean);
        allLeads = mergeLeads(remote.concat(readLocalLeads()));
        if (sourceNote) {
          sourceNote.textContent = "Source: live endpoint + this browser · Live leads: WhatsApp";
        }
        render();
      })
      .catch(function (error) {
        console.warn("[Banwao admin] Leads endpoint unavailable:", error);
        if (sourceNote) {
          sourceNote.textContent = "Source: this browser only · Live endpoint unavailable · Live leads: WhatsApp";
        }
      });
  }

  function leadTime(lead) {
    var value = Date.parse(lead.createdAt);
    return Number.isNaN(value) ? 0 : value;
  }

  function filterLeads() {
    var query = searchInput ? searchInput.value.trim().toLowerCase() : "";
    var type = filterType ? filterType.value : "";
    var sort = sortBy ? sortBy.value : "newest";

    var list = allLeads.filter(function (lead) {
      if (type && lead.projectType !== type) return false;
      if (!query) return true;
      return [
        lead.name, lead.phone, lead.email, lead.businessName,
        lead.projectType, lead.description, lead.budget, lead.timeline,
        lead.features.join(" ")
      ].join(" ").toLowerCase().indexOf(query) !== -1;
    });

    list.sort(function (a, b) {
      return sort === "oldest" ? leadTime(a) - leadTime(b) : leadTime(b) - leadTime(a);
    });

    return list;
  }

  function formatDate(iso) {
    if (!iso) return "Date unknown";
    var date = new Date(iso);
    if (Number.isNaN(date.getTime())) return "Date unknown";
    return date.toLocaleString("en-IN", {
      day: "numeric", month: "short", year: "numeric",
      hour: "numeric", minute: "2-digit"
    });
  }

  function waPhone(value) {
    var raw = digits(value);
    if (raw.length === 10) return "91" + raw;
    if (raw.length === 11 && raw.charAt(0) === "0") return "91" + raw.slice(1);
    return raw;
  }

  function renderStats() {
    if (statTotal) statTotal.textContent = String(allLeads.length);

    var weekAgo = Date.now() - 7 * 24 * 60 * 60 * 1000;
    var thisWeek = allLeads.filter(function (lead) {
      return leadTime(lead) && leadTime(lead) >= weekAgo;
    }).length;
    if (statWeek) statWeek.textContent = String(thisWeek);

    var counts = {};
    allLeads.forEach(function (lead) {
      counts[lead.projectType] = (counts[lead.projectType] || 0) + 1;
    });
    var top = "";
    var topCount = 0;
    Object.keys(counts).forEach(function (key) {
      if (counts[key] > topCount) {
        top = key;
        topCount = counts[key];
      }
    });
    if (statTop) {
      statTop.textContent = top || "—";
      statTop.title = top || "";
    }
  }

  function renderTypeFilter() {
    if (!filterType) return;
    var current = filterType.value;
    var types = [];
    allLeads.forEach(function (lead) {
      if (types.indexOf(lead.projectType) === -1) types.push(lead.projectType);
    });
    types.sort();
    filterType.innerHTML = '<option value="">All projects</option>' + types.map(function (type) {
      return '<option value="' + escapeHTML(type) + '">' + escapeHTML(type) + "</option>";
    }).join("");
    filterType.value = types.indexOf(current) !== -1 ? current : "";
  }

  function leadCard(lead, index) {
    var phone = waPhone(lead.phone);
    var waHref = phone.length >= 10
      ? "https://wa.me/" + phone + "?text=" + encodeURIComponent(
          "Hi " + lead.name + ", Banwao here. I received your website brief for " + lead.projectType + ". I will reply within 24 hours."
        )
      : "";
    var emailHref = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(lead.email) ? "mailto:" + lead.email : "";
    var description = lead.description || "";
    var shortDescription = description.length > 220 ? description.slice(0, 220).trim() + "…" : description;
    var hasMore = lead.features.length > 0 || description.length > 220 || lead.source;
    var moreID = "lead-more-" + index;

    var actions = [];
    if (waHref) {
      actions.push('<a class="mini-btn mini-btn--wa" href="' + escapeHTML(waHref) + '" target="_blank" rel="noopener">WhatsApp</a>');
    }
    if (lead.phone) {
      actions.push('<button class="mini-btn" type="button" data-copy="' + escapeHTML(lead.phone) + '">Copy number</button>');
    }
    if (emailHref) {
      actions.push('<a class="mini-btn" href="' + escapeHTML(emailHref) + '">Email</a>');
    }
    if (hasMore) {
      actions.push('<button class="mini-btn" type="button" data-more="' + index + '" aria-expanded="false" aria-controls="' + moreID + '">Details</button>');
    }

    var more = hasMore
      ? '<div class="lead-more" id="' + moreID + '" hidden>' +
          (lead.features.length
            ? '<div><h3>Features</h3><div class="chips">' + lead.features.map(function (feature) {
                return "<span>" + escapeHTML(feature) + "</span>";
              }).join("") + "</div></div>"
            : "") +
          (description.length > 220
            ? "<div><h3>Full description</h3><p>" + escapeHTML(description) + "</p></div>"
            : "") +
          (lead.source
            ? '<p class="lead-meta-line">Source: ' + escapeHTML(lead.source) + "</p>"
            : "") +
        "</div>"
      : "";

    return '<article class="lead">' +
      '<div class="lead-top">' +
        "<div>" +
          '<span class="lead-date">' + escapeHTML(formatDate(lead.createdAt)) + "</span>" +
          "<h2>" + escapeHTML(lead.name) +
            (lead.businessName ? " <span>· " + escapeHTML(lead.businessName) + "</span>" : "") +
          "</h2>" +
        "</div>" +
        '<span class="lead-type">' + escapeHTML(lead.projectType) + "</span>" +
      "</div>" +
      '<div class="lead-facts">' +
        "<div><span>Budget</span><b>" + escapeHTML(lead.budget) + "</b></div>" +
        "<div><span>Timeline</span><b>" + escapeHTML(lead.timeline) + "</b></div>" +
        "<div><span>WhatsApp</span><b>" + escapeHTML(lead.phone || "—") + "</b></div>" +
      "</div>" +
      (shortDescription ? '<p class="lead-desc">' + escapeHTML(shortDescription) + "</p>" : "") +
      '<div class="lead-actions">' + actions.join("") + "</div>" +
      more +
    "</article>";
  }

  function render() {
    if (!leadList) return;
    renderTypeFilter();
    renderStats();

    var list = filterLeads();
    leadList.innerHTML = list.map(leadCard).join("");
    leadList.hidden = list.length === 0;

    if (emptyState) {
      emptyState.hidden = list.length !== 0;
      if (list.length === 0) {
        var heading = $("h2", emptyState);
        var copy = $("p", emptyState);
        if (allLeads.length === 0) {
          if (heading) heading.textContent = "No briefs on this device yet.";
          if (copy) copy.textContent = "Form submit karke test karein. Real leads WhatsApp par aate hain — yahan sirf is browser ke saved briefs dikhte hain.";
        } else {
          if (heading) heading.textContent = "No matching briefs.";
          if (copy) copy.textContent = "Search ya filter change karke dekhein.";
        }
      }
    }
  }

  /* ------------------------------------------------------------
     CSV / copy / clear
     ------------------------------------------------------------ */
  function csvCell(value) {
    var text = String(value == null ? "" : value);
    // Prevent spreadsheet formula injection from user-submitted fields.
    if (/^[=+\-@\t\r]/.test(text)) text = "'" + text;
    return '"' + text.replace(/"/g, '""') + '"';
  }

  function exportCsv() {
    var list = filterLeads();
    if (!list.length) {
      showToast("Export karne ke liye koi brief nahi hai.");
      return;
    }
    var headers = ["Name", "WhatsApp", "Email", "Business", "Project", "Features", "Budget", "Timeline", "Description", "Created"];
    var rows = list.map(function (lead) {
      return [
        lead.name, lead.phone, lead.email, lead.businessName, lead.projectType,
        lead.features.join(" | "), lead.budget, lead.timeline, lead.description, lead.createdAt
      ].map(csvCell).join(",");
    });
    var csv = "\ufeff" + headers.map(csvCell).join(",") + "\n" + rows.join("\n");
    var blob = new Blob([csv], { type: "text/csv;charset=utf-8" });
    var url = URL.createObjectURL(blob);
    var link = document.createElement("a");
    link.href = url;
    link.download = "banwao-leads-" + new Date().toISOString().slice(0, 10) + ".csv";
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.setTimeout(function () { URL.revokeObjectURL(url); }, 800);
    showToast("CSV exported");
  }

  function copyText(value) {
    var text = String(value || "");
    if (!text) return;
    var done = function () { showToast("Copied: " + text); };
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(done).catch(fallback);
    } else {
      fallback();
    }

    function fallback() {
      var area = document.createElement("textarea");
      area.value = text;
      area.setAttribute("readonly", "");
      area.style.position = "fixed";
      area.style.opacity = "0";
      document.body.appendChild(area);
      area.select();
      try { document.execCommand("copy"); done(); }
      catch (error) { showToast("Copy failed."); }
      area.remove();
    }
  }

  function clearLocalLeads() {
    var local = readLocalLeads();
    if (!local.length) {
      showToast("Is device par koi saved brief nahi hai.");
      return;
    }
    var message = "Is browser ke " + local.length + " saved briefs delete karein?";
    if (LEADS_ENDPOINT) message += " Live endpoint ka data delete nahi hoga.";
    if (!window.confirm(message)) return;
    safeStorageRemove(window.localStorage, STORAGE_KEY);
    showToast("Local briefs cleared");
    loadLeads();
  }

  /* ------------------------------------------------------------
     Wiring
     ------------------------------------------------------------ */
  function init() {
    loginView = $("#loginView");
    dashboardView = $("#dashboardView");
    loginForm = $("#loginForm");
    passcode = $("#passcode");
    loginError = $("#loginError");
    loginBtn = $("#loginBtn");
    logoutBtn = $("#logoutBtn");
    leadList = $("#leadList");
    emptyState = $("#emptyState");
    searchInput = $("#search");
    filterType = $("#filterType");
    sortBy = $("#sortBy");
    sourceNote = $("#sourceNote");
    toastEl = $("#toast");
    statTotal = $("#statTotal");
    statWeek = $("#statWeek");
    statTop = $("#statTop");
    openWa = $("#openWa");

    if (loginForm) loginForm.addEventListener("submit", handleLogin);
    var toggle = $("#togglePass");
    if (toggle) toggle.addEventListener("click", togglePasscode);
    if (logoutBtn) logoutBtn.addEventListener("click", logout);

    if (searchInput) searchInput.addEventListener("input", render);
    if (filterType) filterType.addEventListener("change", render);
    if (sortBy) sortBy.addEventListener("change", render);

    var exportBtn = $("#exportBtn");
    var clearBtn = $("#clearBtn");
    if (exportBtn) exportBtn.addEventListener("click", exportCsv);
    if (clearBtn) clearBtn.addEventListener("click", clearLocalLeads);

    if (leadList) {
      leadList.addEventListener("click", function (event) {
        var copyButton = event.target.closest("[data-copy]");
        if (copyButton) {
          copyText(copyButton.getAttribute("data-copy"));
          return;
        }
        var moreButton = event.target.closest("[data-more]");
        if (moreButton) {
          var index = moreButton.getAttribute("data-more");
          var panel = document.getElementById("lead-more-" + index);
          if (!panel) return;
          var open = panel.hidden;
          panel.hidden = !open;
          moreButton.setAttribute("aria-expanded", String(open));
          moreButton.textContent = open ? "Hide details" : "Details";
        }
      });
    }

    if (openWa) {
      if (WA_NUMBER) {
        var isMobile = /Android|iPhone|iPad|iPod/i.test(navigator.userAgent);
        openWa.href = isMobile ? "whatsapp://" : "https://web.whatsapp.com/";
        openWa.target = "_blank";
        openWa.rel = "noopener";
      } else {
        openWa.href = "index.html#brief";
        openWa.removeAttribute("target");
        openWa.removeAttribute("rel");
        openWa.textContent = "Open brief form";
      }
    }

    if (sessionValid()) {
      showDashboard();
    } else {
      showLogin();
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
