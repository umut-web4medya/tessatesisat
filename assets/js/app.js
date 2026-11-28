/* TESSA TESİSAT — app.js  (üçüncü parti kütüphane YOK) */
(function () {
  "use strict";

  var azHareket = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ── Mobil menü ─────────────────────────────────────────────────────── */
  var ac = document.querySelector(".mnu-ac");
  var menu = document.querySelector(".menu");
  if (ac && menu) {
    ac.addEventListener("click", function () {
      var acik = menu.classList.toggle("acik");
      ac.setAttribute("aria-expanded", acik ? "true" : "false");
      document.documentElement.style.overflow = acik ? "hidden" : "";
    });
  }

  /* ── Kullanıcı giriş kutusu ─────────────────────────────────────────── */
  var kul = document.getElementById("kul-giris");
  if (kul && kul.showModal) {
    document.querySelectorAll("[data-kul-ac]").forEach(function (d) {
      d.addEventListener("click", function () {
        if (menu && menu.classList.contains("acik")) {
          menu.classList.remove("acik");
          document.documentElement.style.overflow = "";
          if (ac) ac.setAttribute("aria-expanded", "false");
        }
        kul.showModal();
      });
    });
    kul.addEventListener("click", function (o) {
      if (o.target === kul || o.target.hasAttribute("data-kul-kapat")) kul.close();
    });
  }

  /* ── Hizmetler açılır listesi ───────────────────────────────────────── */
  document.querySelectorAll(".acilir").forEach(function (k) {
    var dg = k.querySelector("button");
    if (!dg) return;
    dg.addEventListener("click", function (o) {
      o.stopPropagation();
      var acik = k.hasAttribute("data-ac");
      document.querySelectorAll(".acilir[data-ac]").forEach(function (d) {
        d.removeAttribute("data-ac");
        var b = d.querySelector("button");
        if (b) b.setAttribute("aria-expanded", "false");
      });
      if (!acik) { k.setAttribute("data-ac", ""); dg.setAttribute("aria-expanded", "true"); }
    });
  });
  document.addEventListener("click", function () {
    document.querySelectorAll(".acilir[data-ac]").forEach(function (d) {
      d.removeAttribute("data-ac");
      var b = d.querySelector("button");
      if (b) b.setAttribute("aria-expanded", "false");
    });
  });
  document.addEventListener("keydown", function (o) {
    if (o.key === "Escape") {
      document.querySelectorAll(".acilir[data-ac]").forEach(function (d) { d.removeAttribute("data-ac"); });
      if (menu && menu.classList.contains("acik")) {
        menu.classList.remove("acik");
        document.documentElement.style.overflow = "";
        if (ac) ac.setAttribute("aria-expanded", "false");
      }
    }
  });

  /* ── Harita facade ──────────────────────────────────────────────────── */
  /* iframe tıklanana kadar DOM'a girmiyor → ilk yükte 0 üçüncü parti istek. */
  document.querySelectorAll(".harita-ac").forEach(function (dg) {
    dg.addEventListener("click", function () {
      var kap = dg.parentNode, src = kap.getAttribute("data-src");
      if (!src) return;
      var f = document.createElement("iframe");
      f.src = src;
      f.loading = "lazy";
      f.title = kap.getAttribute("data-baslik") || "Harita";
      f.referrerPolicy = "strict-origin-when-cross-origin";
      f.allowFullscreen = true;
      kap.appendChild(f);
      dg.remove();
    });
  });

  /* ── Video facade ───────────────────────────────────────────────────── */
  /* ⚠️ 4 video ~11 MB. <video> DOM'a tıklanana kadar GİRMİYOR; poster
     görünür, tıklanınca gerçek oynatıcı takılıyor. ⛔ preload açma. */
  document.querySelectorAll(".reel-ac").forEach(function (dg) {
    dg.addEventListener("click", function () {
      var src = dg.getAttribute("data-video");
      if (!src) return;
      var poster = dg.querySelector("img");
      var v = document.createElement("video");
      v.src = src;
      v.controls = true;
      v.autoplay = true;
      v.playsInline = true;
      v.setAttribute("playsinline", "");
      v.preload = "auto";
      if (poster) v.poster = poster.getAttribute("src");
      dg.parentNode.insertBefore(v, dg);
      dg.remove();
      var o = v.play();
      if (o && o.catch) o.catch(function () { /* otomatik oynatma engellenebilir */ });
    });
  });

  /* ── Üst başlık yoğunlaşması ────────────────────────────────────────── */
  var ust = document.querySelector(".ust");

  /* ── Yüzen yığın ────────────────────────────────────────────────────── */
  /* ⚠️ Sayfa dibine yaklaşınca gizlenir. Sabit kalırsa mobilde Web4Medya
     imzasının tam üstüne oturuyor ve imza tıklanamaz hâle geliyor. */
  var dock = document.querySelector(".dock");

  /* ── Kaydırma açılışı ───────────────────────────────────────────────── */
  /* ⚠️ Başlangıç durumunu CSS/HTML DEĞİL, bu betik kuruyor. JS çalışmazsa
     içerik olduğu gibi görünür. ⛔ .rv'yi HTML'e yazma.
     ⚠️ IntersectionObserver ile denendi ve 20 öğe hiç açılmadan kaldı
        (Playwright ile yakalandı) — görünmez içerik demekti. Artık açılma
        kaydırma döngüsünün İÇİNDE, düz dikdörtgen kontrolüyle yapılıyor:
        gözcü geri çağırması kaçsa bile her karede yeniden denenir.
     ⛔ Buradaki güvenlik ağını (bekleyenler listesi) kaldırma. */
  var bekleyen = [];
  if (!azHareket) {
    [".b-ust", ".kart", ".fk", ".fs-k", ".reel", ".ist-k", ".yan-kutu",
     ".sss details", ".cta", ".cip-grup", ".fiyat-gorsel", ".tbl"].forEach(function (sec) {
      document.querySelectorAll(sec).forEach(function (el) {
        /* İlk ekranda zaten görünen öğeyi gizleyip geri açmak titreme yapıyor */
        if (el.getBoundingClientRect().top < window.innerHeight * 0.92) return;
        el.classList.add("rv");
        bekleyen.push(el);
      });
    });
    bekleyen.forEach(function (el, i) {
      el.style.transitionDelay = (Math.min(i % 4, 3) * 70) + "ms";
    });
  }

  var bekle = false;
  var tazele = function () {
    var y = window.scrollY || window.pageYOffset;
    var gorunen = window.innerHeight;

    if (ust) ust.classList.toggle("kucuk", y > 12);
    if (dock) {
      var toplam = document.documentElement.scrollHeight;
      dock.classList.toggle("gizli", (toplam - (y + gorunen)) < 280);
    }
    if (bekleyen.length) {
      var kalan = [];
      for (var i = 0; i < bekleyen.length; i++) {
        var el = bekleyen[i];
        var k = el.getBoundingClientRect();
        /* Görüş alanına girdiyse VEYA yukarıda kaldıysa (hızlı kaydırma) aç */
        if (k.top < gorunen * 0.94) { el.classList.add("gor"); }
        else { kalan.push(el); }
      }
      bekleyen = kalan;
    }
    bekle = false;
  };
  window.addEventListener("scroll", function () {
    if (!bekle) { bekle = true; requestAnimationFrame(tazele); }
  }, { passive: true });
  window.addEventListener("resize", tazele, { passive: true });
  /* Son güvenlik ağı: 6 sn sonra hâlâ kapalı kalan varsa koşulsuz aç.
     Görünmez içerik bırakmaktansa efekti kaybetmek yeğdir. */
  setTimeout(function () {
    bekleyen.forEach(function (el) { el.classList.add("gor"); });
    bekleyen = [];
  }, 6000);
  tazele();
})();

/* ── Google Ads dönüşüm ölçümü ─────────────────────────────────────────
   window.TESSA_ADS yalnızca data.ADS["etiket"] doluysa sayfaya basılır.
   gtag.js "load" olayından SONRA iner → ilk açılışta üçüncü parti istek yok.
   Tıklama gtag inmeden olursa olay dataLayer kuyruğunda bekler (tel: ve
   wa.me yeni sekme sayfayı kapatmaz, kuyruk kaybolmaz). */
(function () {
  "use strict";
  var A = window.TESSA_ADS;
  if (!A || !A.etiket) return;

  window.dataLayer = window.dataLayer || [];
  window.gtag = function () { window.dataLayer.push(arguments); };
  gtag("js", new Date());
  gtag("config", A.etiket);

  function yukle() {
    var s = document.createElement("script");
    s.async = true;
    s.src = "https://www.googletagmanager.com/gtag/js?id=" + encodeURIComponent(A.etiket);
    document.head.appendChild(s);
  }
  if (document.readyState === "complete") yukle();
  else window.addEventListener("load", yukle, { once: true });

  /* Tek dinleyici: 62 sayfadaki tüm Ara / WhatsApp düğmelerini kapsar */
  document.addEventListener("click", function (o) {
    var a = o.target.closest && o.target.closest("a[href]");
    if (!a) return;
    var h = a.getAttribute("href") || "";
    var hedef = h.indexOf("tel:") === 0 ? A.tel
              : (h.indexOf("wa.me/") > -1 || h.indexOf("api.whatsapp.com") > -1) ? A.wa
              : "";
    if (hedef) gtag("event", "conversion", { send_to: hedef, transport_type: "beacon" });
  }, true);
})();

/* ── Nöbetçi ekip penceresi ────────────────────────────────────────────
   Sayfaya girer girmez DEĞİL: 4 sn sonra (kullanıcı istedi) ya da sayfanın üçte biri
   kaydırılınca açılır (hangisi önce olursa). Bir kez göründükten sonra
   12 saat, ziyaretçi arama / WhatsApp düğmesine bastıysa 24 saat çıkmaz.
   Deneme: adresin sonuna ?np=1 → hemen açılır, bekleme kuralı sayılmaz. */
(function () {
  "use strict";
  var np = document.getElementById("nobetci");
  if (!np || !np.showModal) return;

  var AN = "tessa_np", SAAT = 3600000;
  function sustur(saat) {
    try { localStorage.setItem(AN, String(Date.now() + saat * SAAT)); } catch (h) { /* gizli sekme */ }
  }
  function suskun() {
    try { return Number(localStorage.getItem(AN) || 0) > Date.now(); } catch (h) { return false; }
  }

  function kapat() { if (np.open) np.close(); }
  np.addEventListener("click", function (o) {
    if (o.target === np || (o.target.closest && o.target.closest("[data-np-kapat]"))) kapat();
  });

  /* Arayan / yazan ziyaretçiye bir gün boyunca gösterme */
  document.addEventListener("click", function (o) {
    var a = o.target.closest && o.target.closest("a[href]");
    if (!a) return;
    var h = a.getAttribute("href") || "";
    if (h.indexOf("tel:") === 0 || h.indexOf("wa.me/") > -1) {
      sustur(24);
      setTimeout(kapat, 400);
    }
  }, true);

  var deneme = /[?&]np=1\b/.test(location.search);
  if (!deneme && suskun()) return;

  var acildi = false, sayac = null;
  function ac() {
    if (acildi) return;
    /* Menü ya da başka bir kutu açıkken araya girme; biraz sonra yeniden dene */
    if (document.querySelector("dialog[open]") || document.querySelector(".menu.acik")) {
      sayac = setTimeout(ac, 4000);
      return;
    }
    acildi = true;
    clearTimeout(sayac);
    window.removeEventListener("scroll", kaydi);
    np.showModal();
    if (!deneme) sustur(12);
  }
  function kaydi() {
    var y = window.scrollY || window.pageYOffset;
    var boy = document.documentElement.scrollHeight - window.innerHeight;
    if (boy > 0 && y / boy > 0.33) ac();
  }
  if (deneme) { ac(); return; }
  sayac = setTimeout(ac, 4000);
  window.addEventListener("scroll", kaydi, { passive: true });
})();
