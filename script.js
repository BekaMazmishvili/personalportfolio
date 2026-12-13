var WEB3FORMS_KEY = "edd1829d-737e-4849-bcfe-5656e07da2d7";

(function () {
  var T = window.T;
  var D = window.DATA;
  var lang = localStorage.getItem("portfolio-language") || "en";
  if (!T[lang]) lang = "en";

  var filter = "All";

  function t(k) {
    return T[lang][k] || T.en[k] || k;
  }

  function apply() {
    document.documentElement.lang = lang;

    document.querySelectorAll("[data-t]").forEach(function (e) {
      e.textContent = t(e.dataset.t);
    });

    document.querySelectorAll("[data-tp]").forEach(function (e) {
      e.placeholder = t(e.dataset.tp);
    });

    document.querySelectorAll(".lang button").forEach(function (b) {
      b.classList.toggle("on", b.dataset.l === lang);
    });

    render();
  }

  function render() {
    var s = document.getElementById("skillsGrid");
    if (s) {
      s.innerHTML = D.skills.map(function (k) {
        var n = k.name === "IT Support"
          ? t("itSupport")
          : k.name === "Automotive tech"
            ? t("automotive")
            : k.name;

        return '<div class="card">' +
          '<div class="row"><h3>' + n + '</h3><span class="muted">' + k.level + '%</span></div>' +
          (k.note ? '<p class="muted">🚗 ' + t("automotiveNote") + '</p>' : '') +
          '<div class="bar"><i style="width:' + k.level + '%"></i></div>' +
          '</div>';
      }).join("");
    }

    var l = document.getElementById("langGrid");
    if (l) {
      l.innerHTML = D.languages.map(function (k) {
        return '<div class="card">' +
          '<div class="row"><h3>' + t(k.name.toLowerCase()) + '</h3><span class="muted">' + (k.name === "Georgian" ? t("native") : k.label) + '</span></div>' +
          '<div class="bar g"><i style="width:' + k.level + '%"></i></div>' +
          '</div>';
      }).join("");
    }

    var f = document.getElementById("filters");
    if (f) {
      f.innerHTML = ["All", "Websites", "Pages", "Components", "Games"].map(function (c) {
        return '<button type="button" data-f="' + c + '" class="' + (c === filter ? "on" : "") + '">' +
          (c === "All" ? t("all") : t(c)) +
          '</button>';
      }).join("");
    }

    var p = document.getElementById("projGrid");
    if (p) {
      p.innerHTML = D.projects
        .filter(function (x) {
          return filter === "All" || x.category === filter;
        })
        .map(function (x) {
          return '<a class="proj" href="' + x.href + '" target="_blank" rel="noopener noreferrer">' +
            '<div class="im"><img src="images/' + x.image + '.webp" alt="' + x.title + ' preview" loading="lazy"></div>' +
            '<div class="body">' +
            '<div class="row"><h3>' + x.title + '</h3><span class="muted">↗</span></div>' +
            '<div class="tags">' + x.tags.map(function (g) {
              return '<span>' + (g === "My business" ? t("myBusiness") : g) + '</span>';
            }).join("") + '</div>' +
            '</div>' +
            '</a>';
        })
        .join("");
    }
  }

  document.addEventListener("click", function (e) {
    var b = e.target.closest("[data-l]");
    if (b) {
      lang = b.dataset.l;
      localStorage.setItem("portfolio-language", lang);
      apply();
    }

    var fb = e.target.closest("[data-f]");
    if (fb) {
      filter = fb.dataset.f;
      render();
    }

    if (e.target.closest(".burger")) {
      var m = document.querySelector(".mobile");
      m.classList.toggle("open");
      e.target.closest(".burger").textContent = m.classList.contains("open") ? "✕" : "☰";
    }

    if (e.target.closest(".mobile a")) {
      document.querySelector(".mobile").classList.remove("open");
      document.querySelector(".burger").textContent = "☰";
    }
  });

  if (document.getElementById("main")) {
    var ids = ["main", "about", "skills", "projects"];
    var spy = function () {
      var y = innerHeight * 0.4;
      var cur = "main";

      ids.forEach(function (id) {
        var el = document.getElementById(id);
        if (el && el.getBoundingClientRect().top <= y) cur = id;
      });

      document.querySelectorAll(".links a").forEach(function (a) {
        a.classList.toggle("active", a.dataset.s === cur);
      });
    };

    addEventListener("scroll", spy, { passive: true });
    addEventListener("resize", spy);
    spy();
  }

  var y = document.getElementById("year");
  if (y) y.textContent = new Date().getFullYear();

  var form = document.getElementById("contactForm");
  if (form) {
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var st = document.getElementById("status");
      var btn = form.querySelector("button");

      if (!WEB3FORMS_KEY) {
        st.className = "err";
        st.textContent = "Form is not connected yet (add your Web3Forms key in script.js).";
        return;
      }

      var fd = new FormData(form);
      fd.append("access_key", WEB3FORMS_KEY);
      fd.append("subject", "New contact form message");

      btn.disabled = true;
      btn.textContent = t("sending");

      fetch("https://api.web3forms.com/submit", {
        method: "POST",
        body: fd
      })
        .then(function (r) {
          return r.json();
        })
        .then(function (j) {
          if (j.success) {
            form.reset();
            st.className = "ok";
            st.textContent = t("messageSent");
          } else {
            st.className = "err";
            st.textContent = t("messageError");
          }
        })
        .catch(function () {
          st.className = "err";
          st.textContent = t("messageError");
        })
        .finally(function () {
          btn.disabled = false;
          btn.textContent = t("sendMessage");
        });
    });
  }

  apply();
})();
