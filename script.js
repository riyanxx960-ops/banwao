/* ============================================================
   BANWAO — interactions
   Vanilla JS. No dependencies.
   ============================================================ */
(function () {
  "use strict";

  var cfg = window.BANWAO_CONFIG || {};
  var waNumber = String(cfg.whatsapp || "").replace(/\D/g, "");
  var email = String(cfg.email || "").trim();
  var instagram = String(cfg.instagram || "").trim();
  var endpoint = String(cfg.formEndpoint || "").trim();
  var hasWhatsApp = waNumber.length >= 10;
  var hasEmail = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email);
  var hasEndpoint = /^https?:\/\//i.test(endpoint);

  var $ = function (selector, root) { return (root || document).querySelector(selector); };
  var $$ = function (selector, root) {
    return Array.prototype.slice.call((root || document).querySelectorAll(selector));
  };

  function digits(value) { return String(value || "").replace(/\D/g, ""); }

  function escapeHTML(value) {
    return String(value == null ? "" : value).replace(/[&<>"']/g, function (char) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[char];
    });
  }

  document.addEventListener("DOMContentLoaded", function () {
    var params = new URLSearchParams(window.location.search);
    // Small QA/preview helpers: ?noanim=1 shows every section without reveals.
    if (params.has("noanim")) document.documentElement.classList.remove("js");
    if (params.has("scroll")) {
      var scrollTarget = parseInt(params.get("scroll"), 10);
      if (!Number.isNaN(scrollTarget)) {
        window.setTimeout(function () { window.scrollTo(0, scrollTarget); }, 250);
      }
    }
    if (params.has("scrollTo")) {
      var scrollNode = document.querySelector(params.get("scrollTo"));
      if (scrollNode) {
        window.setTimeout(function () {
          scrollNode.scrollIntoView({ behavior: "auto", block: "start" });
        }, 300);
      }
    }

    var year = $("#year");
    if (year) year.textContent = new Date().getFullYear();

    initContactLinks();
    initHeader();
    initReveal();
    initFaqFallback();
    initMobileCta();
    initForm();

    if (!hasWhatsApp && !hasEmail && !hasEndpoint) {
      console.warn(
        "[Banwao] Setup baaki hai: config.js me apna WhatsApp number, email ya formEndpoint add karein."
      );
    }
  });

  /* ------------------------------------------------------------
     Contact links (WhatsApp / email / Instagram)
     ------------------------------------------------------------ */
  function initContactLinks() {
    var waHref = hasWhatsApp
      ? "https://wa.me/" + waNumber + "?text=" + encodeURIComponent(
          "Hi Banwao! I want to get a website built. Delivery in about 1 month, please. Can you share the price and next steps?"
        )
      : "";
    var emailHref = hasEmail
      ? "mailto:" + email + "?subject=" + encodeURIComponent("Website project inquiry — Banwao")
      : "";

    $$("[data-wa]").forEach(function (link) {
      var item = link.closest("[data-contact-item]");
      if (!hasWhatsApp) {
        if (item) item.hidden = true;
        link.hidden = true;
        return;
      }
      link.href = waHref;
      link.target = "_blank";
      link.rel = "noopener";
      link.hidden = false;
      if (item) item.hidden = false;
    });

    $$("[data-email]").forEach(function (link) {
      var item = link.closest("[data-contact-item]");
      if (!hasEmail) {
        if (item) item.hidden = true;
        link.hidden = true;
        return;
      }
      link.href = emailHref;
      link.hidden = false;
      if (item) item.hidden = false;
    });

    $$("[data-instagram]").forEach(function (link) {
      var item = link.closest("[data-contact-item]");
      if (!instagram) {
        if (item) item.hidden = true;
        link.hidden = true;
        return;
      }
      link.href = instagram;
      link.target = "_blank";
      link.rel = "noopener";
      link.hidden = false;
      if (item) item.hidden = false;
    });

    var direct = $("#directContact");
    if (direct) direct.hidden = !(hasWhatsApp || hasEmail);
  }

  /* ------------------------------------------------------------
     Header / mobile nav
     ------------------------------------------------------------ */
  function initHeader() {
    var header = $("#siteHeader");
    var toggle = $("#navToggle");
    var nav = $("#siteNav");
    if (!header || !toggle || !nav) return;

    var setScrolled = function () {
      header.classList.toggle("is-scrolled", window.scrollY > 16);
    };
    setScrolled();
    window.addEventListener("scroll", setScrolled, { passive: true });

    var close = function () {
      header.classList.remove("nav-open");
      document.body.classList.remove("nav-open");
      toggle.setAttribute("aria-expanded", "false");
      toggle.setAttribute("aria-label", "Open menu");
    };

    toggle.addEventListener("click", function () {
      var open = !header.classList.contains("nav-open");
      header.classList.toggle("nav-open", open);
      document.body.classList.toggle("nav-open", open);
      toggle.setAttribute("aria-expanded", String(open));
      toggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
    });

    $$("a", nav).forEach(function (link) {
      link.addEventListener("click", close);
    });

    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape") close();
    });

    document.addEventListener("click", function (event) {
      if (!header.classList.contains("nav-open")) return;
      if (!header.contains(event.target)) close();
    });

    window.addEventListener("resize", function () {
      if (window.innerWidth > 960) close();
    });
  }

  /* ------------------------------------------------------------
     Scroll reveal
     ------------------------------------------------------------ */
  function initReveal() {
    var items = $$(".reveal");
    if (!items.length) return;

    var reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!("IntersectionObserver" in window) || reduced) {
      items.forEach(function (item) { item.classList.add("is-in"); });
      return;
    }

    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("is-in");
        observer.unobserve(entry.target);
      });
    }, { threshold: 0.1, rootMargin: "0px 0px -35px 0px" });

    items.forEach(function (item, index) {
      item.style.transitionDelay = (index % 4) * 55 + "ms";
      observer.observe(item);
    });
  }

  /* ------------------------------------------------------------
     FAQ: one open at a time (fallback for browsers without name="")
     ------------------------------------------------------------ */
  function initFaqFallback() {
    var items = $$(".faq-item");
    if (!items.length) return;
    items.forEach(function (item) {
      item.addEventListener("toggle", function () {
        if (!item.open) return;
        items.forEach(function (other) {
          if (other !== item && other.open) other.open = false;
        });
      });
    });
  }

  /* ------------------------------------------------------------
     Mobile sticky CTA
     ------------------------------------------------------------ */
  function initMobileCta() {
    var cta = $("#mobileCta");
    var brief = $("#brief");
    if (!cta || !brief) return;

    var briefVisible = false;
    var update = function () {
      var show = window.scrollY > 620 && !briefVisible && window.innerWidth <= 760;
      cta.classList.toggle("is-visible", show);
    };

    if ("IntersectionObserver" in window) {
      new IntersectionObserver(function (entries) {
        briefVisible = entries[0].isIntersecting;
        update();
      }, { threshold: 0.03 }).observe(brief);
    }

    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
  }

  /* ------------------------------------------------------------
     Brief form
     ------------------------------------------------------------ */
  function initForm() {
    var form = $("#briefForm");
    if (!form) return;

    var formCard = form.closest(".form-card");
    var steps = $$(".form-step", form);
    var stepNow = $("#stepNow");
    var progressBar = $("#progressBar");
    var progressWrap = $("#formProgress");
    var desc = $("#description");
    var descCount = $("#descCount");
    var success = $("#formSuccess");
    var submitBtn = $("#submitBtn");
    var successName = $("#successName");
    var successLead = $("#successLead");
    var successSummary = $("#successSummary");
    var waSend = $("#waSend");
    var emailSend = $("#emailSend");
    var setupNote = $("#successSetupNote");
    var toastEl = $("#toast");
    var current = 0;
    var lastBrief = "";
    var submitLabel = submitBtn ? submitBtn.innerHTML : "";
    var toastTimer;

    function val(name) {
      var field = form.elements[name];
      return field ? String(field.value || "").trim() : "";
    }

    function radio(name) {
      return form.querySelector('input[name="' + name + '"]:checked');
    }

    function features() {
      return $$('input[name="features"]:checked', form).map(function (input) {
        return input.value;
      });
    }

    function setError(name, message) {
      var field = form.querySelector('[data-field="' + name + '"]');
      var error = form.querySelector('[data-error-for="' + name + '"]');
      if (field) field.classList.toggle("has-error", Boolean(message));
      if (error) error.textContent = message || "";
    }

    function clearError(name) {
      if (name) setError(name, "");
    }

    function focusFirstError() {
      var active = form.querySelector(".form-step.is-active");
      if (!active) return;
      var field = active.querySelector(".field.has-error input, .field.has-error textarea, .field.has-error button");
      if (field) field.focus({ preventScroll: false });
    }

    function validate(stepIndex) {
      var ok = true;

      if (stepIndex === 0) {
        if (!radio("projectType")) {
          setError("projectType", "Ek option chunein — aapko kya banwana hai.");
          ok = false;
        }
        var description = val("description");
        if (description.length < 10) {
          setError(
            "description",
            description
              ? "Thoda aur detail likhein (kam se kam 10 characters)."
              : "Apne project ke baare me likhna zaroori hai."
          );
          ok = false;
        }
      }

      if (stepIndex === 1) {
        if (!radio("budget")) {
          setError("budget", "Budget range chunein — ya “Not sure”.");
          ok = false;
        }
        if (!radio("timeline")) {
          setError("timeline", "Timeline chunein — ya “Flexible”.");
          ok = false;
        }
      }

      if (stepIndex === 2) {
        if (val("name").length < 2) {
          setError("name", "Apna naam likhein.");
          ok = false;
        }
        var phone = digits(val("phone"));
        if (phone.length < 10 || phone.length > 13) {
          setError("phone", "Sahi WhatsApp number likhein (10–13 digits).");
          ok = false;
        }
        var emailValue = val("email");
        if (emailValue && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(emailValue)) {
          setError("email", "Email sahi format me likhein.");
          ok = false;
        }
        var consent = form.querySelector("#consent");
        if (!consent || !consent.checked) {
          setError("consent", "Aage badhne ke liye box tick karein.");
          ok = false;
        }
      }

      if (!ok) focusFirstError();
      return ok;
    }

    function setStep(index) {
      current = Math.max(0, Math.min(index, steps.length - 1));
      steps.forEach(function (step, i) {
        step.classList.toggle("is-active", i === current);
      });
      if (stepNow) stepNow.textContent = String(current + 1);
      if (progressBar) progressBar.style.width = ((current + 1) / steps.length) * 100 + "%";
      if (progressWrap) progressWrap.setAttribute("aria-valuenow", String(current + 1));
      if (current === 2) updateMiniSummary();

      if (window.innerWidth <= 760 && index !== 0 && formCard) {
        var top = formCard.getBoundingClientRect().top + window.scrollY - 90;
        window.scrollTo({ top: top, behavior: "smooth" });
      }
    }

    function updateSelectedTypes() {
      $$(".type-card", form).forEach(function (card) {
        var input = card.querySelector("input");
        card.classList.toggle("is-selected", Boolean(input && input.checked));
      });
    }

    function updateMiniSummary() {
      var project = $("#sumType");
      var budget = $("#sumBudget");
      var timeline = $("#sumTimeline");
      if (project) project.textContent = radio("projectType") ? radio("projectType").value : "—";
      if (budget) budget.textContent = radio("budget") ? radio("budget").value : "—";
      if (timeline) timeline.textContent = radio("timeline") ? radio("timeline").value : "—";
    }

    function collect() {
      return {
        projectType: radio("projectType") ? radio("projectType").value : "",
        businessName: val("businessName"),
        description: val("description"),
        features: features(),
        budget: radio("budget") ? radio("budget").value : "",
        timeline: radio("timeline") ? radio("timeline").value : "",
        name: val("name"),
        phone: val("phone"),
        email: val("email"),
        createdAt: new Date().toISOString(),
        id: "lead_" + Date.now().toString(36) + Math.random().toString(36).slice(2, 7),
        source: window.location.href
      };
    }

    function buildBrief(data) {
      var lines = [
        "NEW WEBSITE BRIEF — Banwao",
        "--------------------------------",
        "Name: " + data.name,
        "WhatsApp: " + data.phone,
        data.email ? "Email: " + data.email : null,
        data.businessName ? "Business: " + data.businessName : null,
        "",
        "Project: " + data.projectType,
        "Features: " + (data.features.length ? data.features.join(", ") : "Not decided yet"),
        "Budget: " + data.budget,
        "Timeline: " + data.timeline,
        "Typical delivery: ~1 month",
        "",
        "Project details:",
        data.description,
        "",
        "Brief time: " + new Date(data.createdAt).toLocaleString("en-IN")
      ];
      return lines.filter(function (line) { return line !== null; }).join("\n");
    }

    function showToast(message) {
      if (!toastEl) return;
      toastEl.textContent = message;
      toastEl.classList.add("is-show");
      window.clearTimeout(toastTimer);
      toastTimer = window.setTimeout(function () {
        toastEl.classList.remove("is-show");
      }, 2800);
    }

    function saveLocal(data) {
      try {
        var key = "banwao_leads";
        var saved = JSON.parse(window.localStorage.getItem(key) || "[]");
        saved.unshift(data);
        window.localStorage.setItem(key, JSON.stringify(saved.slice(0, 100)));
      } catch (error) {
        /* localStorage unavailable — ignore */
      }
    }

    function setLoading(loading) {
      if (!submitBtn) return;
      submitBtn.disabled = loading;
      submitBtn.innerHTML = loading ? "Sending…" : submitLabel;
    }

    function showSuccess(data, sent) {
      lastBrief = buildBrief(data);
      saveLocal(data);

      if (successName) {
        var firstName = data.name.trim().split(/\s+/)[0] || "dost";
        successName.textContent = firstName;
      }

      if (successLead) {
        if (sent) {
          successLead.textContent = "Aapka brief receive ho gaya. Main 24 ghante me WhatsApp par reply karunga. Typical delivery ~1 month.";
        } else if (hasWhatsApp) {
          successLead.textContent = "Aapka brief ready hai. Neeche WhatsApp button se message karein — call nahi. Main 24 ghante me reply karunga.";
        } else if (hasEmail) {
          successLead.textContent = "Aapka brief ready hai. Neeche email button se bhejein — main 24 ghante me reply karunga.";
        } else {
          successLead.textContent = "Aapka brief ready hai. Neeche se copy ya .txt download karein.";
        }
      }

      if (successSummary) {
        var rows = [
          ["Project", data.projectType],
          ["Budget", data.budget],
          ["Timeline", data.timeline],
          ["WhatsApp", data.phone]
        ];
        successSummary.innerHTML = rows.map(function (row) {
          return "<div><span>" + escapeHTML(row[0]) + "</span><b>" + escapeHTML(row[1]) + "</b></div>";
        }).join("");
      }

      if (waSend) {
        if (hasWhatsApp) {
          waSend.href = "https://wa.me/" + waNumber + "?text=" + encodeURIComponent(lastBrief);
          waSend.hidden = false;
        } else {
          waSend.hidden = true;
        }
      }

      if (emailSend) {
        if (hasEmail) {
          var subject = "Website brief — " + data.name + " (" + data.projectType + ")";
          emailSend.href = "mailto:" + email + "?subject=" + encodeURIComponent(subject) + "&body=" + encodeURIComponent(lastBrief);
          emailSend.hidden = false;
        } else {
          emailSend.hidden = true;
        }
      }

      if (setupNote) {
        setupNote.hidden = !(!hasWhatsApp && !hasEmail && !sent);
      }

      if (formCard) formCard.classList.add("is-success");
      form.hidden = true;
      if (success) {
        success.hidden = false;
        success.setAttribute("tabindex", "-1");
        success.focus({ preventScroll: true });
      }

      if (formCard) {
        var top = formCard.getBoundingClientRect().top + window.scrollY - 100;
        window.scrollTo({ top: top, behavior: "smooth" });
      }
    }

    function resetForm() {
      form.reset();
      updateSelectedTypes();
      if (descCount) descCount.textContent = "0 / 500";
      if (success) success.hidden = true;
      form.hidden = false;
      if (formCard) formCard.classList.remove("is-success");
      $$(".field", form).forEach(function (field) { field.classList.remove("has-error"); });
      $$(".field-error", form).forEach(function (error) { error.textContent = ""; });
      lastBrief = "";
      setStep(0);
      if (formCard) {
        var top = formCard.getBoundingClientRect().top + window.scrollY - 100;
        window.scrollTo({ top: top, behavior: "smooth" });
      }
    }

    function copyBrief() {
      if (!lastBrief) return;
      var done = function () { showToast("Brief copied"); };
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(lastBrief).then(done).catch(function () {
          fallbackCopy();
        });
      } else {
        fallbackCopy();
      }

      function fallbackCopy() {
        var area = document.createElement("textarea");
        area.value = lastBrief;
        area.setAttribute("readonly", "");
        area.style.position = "fixed";
        area.style.opacity = "0";
        document.body.appendChild(area);
        area.select();
        try { document.execCommand("copy"); done(); }
        catch (error) { showToast("Copy failed — select manually."); }
        area.remove();
      }
    }

    function downloadBrief() {
      if (!lastBrief) return;
      var blob = new Blob([lastBrief], { type: "text/plain;charset=utf-8" });
      var url = URL.createObjectURL(blob);
      var link = document.createElement("a");
      link.href = url;
      link.download = "banwao-brief-" + new Date().toISOString().slice(0, 10) + ".txt";
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.setTimeout(function () { URL.revokeObjectURL(url); }, 1000);
      showToast("Brief downloaded");
    }

    $$("[data-next]", form).forEach(function (button) {
      button.addEventListener("click", function () {
        if (!validate(current)) return;
        setStep(current + 1);
      });
    });

    $$("[data-back]", form).forEach(function (button) {
      button.addEventListener("click", function () {
        setStep(current - 1);
      });
    });

    form.addEventListener("input", function (event) {
      var name = event.target.name;
      if (name === "description" && descCount) {
        descCount.textContent = event.target.value.length + " / 500";
      }
      if (name) clearError(name);
    });

    form.addEventListener("change", function (event) {
      var name = event.target.name;
      if (name) clearError(name);
      if (name === "projectType") updateSelectedTypes();
    });

    form.addEventListener("submit", function (event) {
      event.preventDefault();

      // Enter key on step 1/2 should advance, not validate the hidden contact step.
      if (current < 2) {
        if (validate(current)) setStep(current + 1);
        return;
      }

      if (!validate(2)) return;

      var data = collect();

      // Simple bot trap. Bots fill hidden fields; humans never see them.
      var trap = form.elements.botcheck;
      if (trap && String(trap.value || "").trim()) {
        showSuccess(data, false);
        return;
      }

      if (!hasEndpoint) {
        showSuccess(data, false);
        return;
      }

      setLoading(true);
      fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify(data)
      })
        .then(function (response) {
          if (!response.ok) throw new Error("Request failed: " + response.status);
          showSuccess(data, true);
        })
        .catch(function (error) {
          console.error("[Banwao] Brief send failed:", error);
          showSuccess(data, false);
          showToast("Auto-send failed — send it via WhatsApp/email.");
        })
        .finally(function () {
          setLoading(false);
        });
    });

    var copyButton = $("#copyBrief");
    var downloadButton = $("#downloadBrief");
    var newButton = $("#newBrief");
    if (copyButton) copyButton.addEventListener("click", copyBrief);
    if (downloadButton) downloadButton.addEventListener("click", downloadBrief);
    if (newButton) newButton.addEventListener("click", resetForm);

    updateSelectedTypes();
    setStep(0);
  }
})();
