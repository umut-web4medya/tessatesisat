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

/* ── WhatsApp sohbet penceresi ─────────────────────────────────────────
   web4medya.com'daki düzenin aynısı (kullanıcı öyle istedi).
   Girişten 4 sn sonra bildirim sesi + yüzen WhatsApp düğmesinde kırmızı "1".
   Düğmeye basınca WhatsApp açılmaz; sohbet penceresi açılır, "yazıyor…"
   ardından mesaj gelir. "Görüşme başlat" → wa.me (dönüşüm orada sayılır;
   düğmenin href'i kaldırıldığı için düğmeye basmak dönüşüm sayılmaz).
   Oturum durumu sessionStorage "tessa-sohbet": t0 ilk giriş, zil ses çaldı,
   okundu pencere açıldı (rozet o oturumda bir daha gelmez).
   Ses: tarayıcı, ziyaretçi sayfaya dokunmadan ses çaldırmaz → 4. sn'de
   engellenirse ilk dokunuşta çalar. */
(function () {
  "use strict";
  var dg = document.querySelector(".dock .d-wa"), sb = document.getElementById("sohbet");
  if (!dg || !sb) return;
  var rozet = dg.querySelector(".d-yeni"),
      yaziyor = sb.querySelector(".sb-yaziyor"), mesaj = sb.querySelector(".sb-mesaj"),
      saat = mesaj.querySelector("time"), git = sb.querySelector(".sb-git");

  var AN = "tessa-sohbet", d = {};
  try { d = JSON.parse(sessionStorage.getItem(AN) || "{}") || {}; } catch (h) { /* gizli sekme */ }
  function yaz() { try { sessionStorage.setItem(AN, JSON.stringify(d)); } catch (h) { /* yok say */ } }
  if (!d.t0) { d.t0 = Date.now(); yaz(); }

  var ses = null, bekleyen = false;
  function cal() {
    if (d.zil) return;
    try {
      if (!ses) { ses = new Audio(sb.getAttribute("data-ses")); ses.volume = 0.7; }
      var s = ses.play();
      if (s && s.then) s.then(function () { d.zil = 1; bekleyen = false; yaz(); }, function () { bekleyen = true; });
    } catch (h) { bekleyen = true; }
  }
  function dokunus() { if (bekleyen) cal(); }
  document.addEventListener("pointerdown", dokunus, true);
  document.addEventListener("keydown", dokunus, true);

  function bildir() {
    if (d.okundu || sb.classList.contains("acik")) return;
    if (rozet) rozet.hidden = false;
    dg.setAttribute("aria-label", "WhatsApp: 1 yeni mesaj");
    cal();
  }
  function simdi() {
    var t = new Date();
    return ("0" + t.getHours()).slice(-2) + ":" + ("0" + t.getMinutes()).slice(-2);
  }
  var geldi = false;
  function ac() {
    sb.hidden = false;
    requestAnimationFrame(function () { requestAnimationFrame(function () { sb.classList.add("acik"); }); });
    if (rozet) rozet.hidden = true;
    d.okundu = 1; yaz();
    dg.setAttribute("aria-expanded", "true");
    dg.setAttribute("aria-label", "WhatsApp sohbeti");
    if (!geldi) {
      yaziyor.hidden = false;
      setTimeout(function () {
        yaziyor.hidden = true; saat.textContent = simdi(); mesaj.hidden = false; geldi = true;
      }, 1300);
    }
    setTimeout(function () { try { git.focus({ preventScroll: true }); } catch (h) { /* yok say */ } }, 350);
  }
  function kapat() {
    sb.classList.remove("acik");
    dg.setAttribute("aria-expanded", "false");
    setTimeout(function () { if (!sb.classList.contains("acik")) sb.hidden = true; }, 280);
  }
  function degistir(o) { o.preventDefault(); if (sb.classList.contains("acik")) kapat(); else ac(); }

  /* Düğme artık bağlantı değil: pencereyi açar */
  dg.removeAttribute("href"); dg.removeAttribute("target"); dg.removeAttribute("rel");
  dg.setAttribute("role", "button"); dg.setAttribute("tabindex", "0");
  dg.setAttribute("aria-haspopup", "dialog"); dg.setAttribute("aria-expanded", "false");
  dg.setAttribute("aria-label", "WhatsApp sohbeti");
  dg.addEventListener("click", degistir);
  dg.addEventListener("keydown", function (o) { if (o.key === "Enter" || o.key === " ") degistir(o); });
  sb.querySelector(".sb-kapat").addEventListener("click", kapat);
  document.addEventListener("keydown", function (o) {
    if (o.key === "Escape" && sb.classList.contains("acik")) kapat();
  });

  if (!d.okundu) setTimeout(bildir, Math.max(0, 4000 - (Date.now() - d.t0)));
})();
