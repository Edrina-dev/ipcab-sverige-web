(function () {
  "use strict";

  // --- Mobilmeny ---
  var toggle = document.querySelector(".menu-toggle");
  var menuLinks = document.querySelectorAll(".mainmenu a");

  function setMenu(open) {
    document.body.classList.toggle("menu-open", open);
    toggle.setAttribute("aria-expanded", String(open));
    toggle.setAttribute("aria-label", open ? "Stäng meny" : "Öppna meny");
  }

  toggle.addEventListener("click", function () {
    setMenu(!document.body.classList.contains("menu-open"));
  });
  menuLinks.forEach(function (a) {
    a.addEventListener("click", function () { setMenu(false); });
  });

  // --- Markera aktiv menypunkt vid scroll ---
  if ("IntersectionObserver" in window) {
    var byId = {};
    menuLinks.forEach(function (a) { byId[a.getAttribute("href").slice(1)] = a; });
    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting && byId[entry.target.id]) {
          menuLinks.forEach(function (a) { a.classList.remove("active"); });
          byId[entry.target.id].classList.add("active");
        }
      });
    }, { rootMargin: "-40% 0px -55% 0px" });
    Object.keys(byId).forEach(function (id) {
      var el = document.getElementById(id);
      if (el) observer.observe(el);
    });
  }

  // --- Årtal i sidfoten ---
  var year = document.getElementById("year");
  if (year) year.textContent = new Date().getFullYear();

  // --- Kontaktformulär ---
  var form = document.getElementById("contact-form");
  if (!form) return;
  var status = form.querySelector(".form-status");
  var button = form.querySelector(".submit");

  form.addEventListener("submit", function (e) {
    e.preventDefault();

    var ok = true;
    form.querySelectorAll("[required]").forEach(function (field) {
      var valid = field.value.trim().length > 0 && (field.type !== "email" || field.checkValidity());
      field.classList.toggle("invalid", !valid);
      if (!valid) ok = false;
    });
    if (!ok) {
      status.textContent = "Fyll i namn, en giltig e-postadress och ett meddelande.";
      return;
    }

    button.disabled = true;
    status.textContent = "Skickar…";

    fetch(form.action, {
      method: "POST",
      body: new FormData(form),
      headers: { Accept: "application/json" }
    })
      .then(function (res) {
        return res.json().catch(function () { return {}; }).then(function (data) {
          if (!res.ok || !data.ok) throw new Error(data.error || "Okänt fel");
        });
      })
      .then(function () {
        form.reset();
        status.textContent = "Tack! Ditt meddelande har skickats.";
      })
      .catch(function () {
        status.innerHTML = 'Meddelandet kunde inte skickas. Mejla oss på <a href="mailto:ipcab@ipcab.org">ipcab@ipcab.org</a> eller ring 073-989 65 08.';
      })
      .finally(function () {
        button.disabled = false;
      });
  });
})();
