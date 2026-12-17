/* 화면 동작 파일 — 내용 수정은 data.js 에서 하시면 됩니다. */
(function () {
  var S = window.SITE || {};
  var c = S.company || {};

  function el(tag, cls, text) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text) e.textContent = text;
    return e;
  }
  function setText(id, text) {
    var e = document.getElementById(id);
    if (e) e.textContent = text || "";
  }
  function safeLink(url) {
    return /^https?:\/\//i.test(url || "") ? url : "";
  }

  /* 사진 */
  var ph = S.photos || {};
  if (ph.hero) document.documentElement.style.setProperty("--hero-photo", 'url("' + ph.hero.replace(/["\\)]/g, "") + '")');
  /* 회사 소개: 거래 선사 여객선 사진이 차례로 바뀝니다 */
  var slideBox = document.getElementById("about-slides");
  var ships = (S.carriers || []).filter(function (v) { return v.photo; });
  if (slideBox) {
    if (!ships.length) slideBox.parentNode.style.display = "none";
    var slides = ships.map(function (v, i) {
      var f = el("figure", "slide" + (i === 0 ? " on" : ""));
      var img = el("img");
      img.src = v.photo; img.alt = v.company + " " + v.ship;
      f.appendChild(img);
      var cap = el("figcaption", "", v.ship);
      cap.appendChild(el("small", "", v.company));
      f.appendChild(cap);
      slideBox.appendChild(f);
      return f;
    });
    if (slides.length > 1) {
      var cur = 0;
      setInterval(function () {
        slides[cur].classList.remove("on");
        cur = (cur + 1) % slides.length;
        slides[cur].classList.add("on");
      }, 4000);
    }
  }

  /* 인트로 화면 */
  var intro = document.getElementById("intro");
  var root = document.documentElement;
  if (intro && root.className.indexOf("no-intro") < 0) {
    root.classList.add("intro-open");
    document.getElementById("intro-enter").addEventListener("click", function () {
      try { sessionStorage.setItem("introSeen", "1"); } catch (e) {}
      intro.classList.add("leave");
      root.classList.remove("intro-open");
      setTimeout(function () { intro.style.display = "none"; }, 700);
    });
  }

  /* 선사 카드 */
  var carrierBox = document.getElementById("carrier-list");
  (S.carriers || []).forEach(function (v) {
    var card = el("article", "card carrier");
    if (v.photo) {
      var pic = el("img", "card-photo");
      pic.src = v.photo; pic.alt = v.company + " " + v.ship; pic.loading = "lazy";
      card.appendChild(pic);
    }
    card.appendChild(el("span", "chip", v.route));
    card.appendChild(el("h3", "", v.ship));
    card.appendChild(el("p", "carrier-co", v.company));
    card.appendChild(el("p", "", v.desc));
    var url = safeLink(v.link);
    if (url) {
      var a = el("a", "more", "선사 홈페이지 →");
      a.href = url; a.target = "_blank"; a.rel = "noopener";
      card.appendChild(a);
    }
    carrierBox.appendChild(card);
  });

  /* 민숙 카드 */
  var minBox = document.getElementById("minshuku-list");
  var list = S.minshuku || [];
  if (!list.length) {
    var empty = el("div", "empty");
    empty.appendChild(el("strong", "", "제휴 민숙 목록을 준비하고 있습니다"));
    empty.appendChild(el("p", "", "곧 대마도 현지 제휴 민숙을 소개해 드리겠습니다."));
    minBox.classList.add("is-empty");
    minBox.appendChild(empty);
  }
  list.forEach(function (m) {
    var card = el("article", "card minshuku");
    if (m.photo) {
      var img = el("img", "minshuku-photo");
      img.src = m.photo; img.alt = m.name; img.loading = "lazy";
      card.appendChild(img);
    }
    if (m.area) card.appendChild(el("span", "chip", m.area));
    card.appendChild(el("h3", "", m.name));
    if (m.desc) card.appendChild(el("p", "", m.desc));
    var url = safeLink(m.link);
    if (url) {
      var a = el("a", "more", "자세히 보기 →");
      a.href = url; a.target = "_blank"; a.rel = "noopener";
      card.appendChild(a);
    }
    minBox.appendChild(card);
  });

  /* 연락처 · 하단 정보 */
  setText("c-phone", c.phone);
  setText("c-kakao", c.kakao);
  setText("c-hours", c.hours);
  var phoneLink = document.getElementById("c-phone-link");
  /* 휴대폰에서는 누르면 전화 연결, PC에서는 번호 복사 */
  var isPhone = window.matchMedia && window.matchMedia("(pointer: coarse)").matches;
  function toast(msg) {
    var t = document.getElementById("toast");
    if (!t) { t = el("div", "toast"); t.id = "toast"; t.setAttribute("role", "status"); document.body.appendChild(t); }
    t.textContent = msg;
    t.classList.add("show");
    clearTimeout(toast.timer);
    toast.timer = setTimeout(function () { t.classList.remove("show"); }, 2200);
  }
  function copyOnClick(node, text, label) {
    node.setAttribute("role", "button");
    node.setAttribute("tabindex", "0");
    node.classList.add("copyable");
    function run(e) {
      e.preventDefault();
      var done = function () { toast(label + " 복사되었습니다: " + text); };
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(done, function () { toast(text); });
      } else { toast(text); }
    }
    node.addEventListener("click", run);
    node.addEventListener("keydown", function (e) { if (e.key === "Enter" || e.key === " ") run(e); });
  }
  if (phoneLink && c.phone) {
    if (isPhone) phoneLink.href = "tel:" + c.phone.replace(/[^0-9+]/g, "");
    else { phoneLink.removeAttribute("href"); copyOnClick(phoneLink, c.phone, "전화번호가"); }
  }
  var kakaoLink = document.getElementById("c-kakao-link");
  if (kakaoLink) {
    var k = safeLink(c.kakaoLink);
    if (k) { kakaoLink.href = k; kakaoLink.target = "_blank"; kakaoLink.rel = "noopener"; }
    else { kakaoLink.removeAttribute("href"); if (c.kakao) copyOnClick(kakaoLink, c.kakao, "카카오톡 ID가"); }
  }
  setText("f-name", c.name);
  setText("f-ceo", c.ceo);
  setText("f-biz", c.bizNo);
  setText("f-addr", c.address);
  setText("f-phone", c.phone);
  setText("f-email", c.email);
  setText("f-year", String(new Date().getFullYear()));

  /* 따라다니는 문의하기 버튼: 문의 구역이 보일 때는 숨깁니다 */
  var fab = document.getElementById("fab");
  var contactSec = document.getElementById("contact");
  if (fab && contactSec && "IntersectionObserver" in window) {
    new IntersectionObserver(function (entries) {
      fab.classList.toggle("hide", entries[0].isIntersecting);
    }, { threshold: 0.25 }).observe(contactSec);
  }

  /* 모바일 메뉴 */
  var btn = document.querySelector(".menu-btn");
  var nav = document.querySelector(".nav");
  btn.addEventListener("click", function () {
    var open = nav.classList.toggle("open");
    btn.setAttribute("aria-expanded", open ? "true" : "false");
  });
  nav.addEventListener("click", function (e) {
    if (e.target.tagName === "A") {
      nav.classList.remove("open");
      btn.setAttribute("aria-expanded", "false");
    }
  });
})();
