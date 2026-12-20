(function () {
  "use strict";

  var reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  var stage = document.querySelector(".stage");
  var root = document.documentElement;

  var year = document.getElementById("year");
  if (year) year.textContent = new Date().getFullYear();

  /* ---------------------------------------------------------
     Snowfall (canvas). ~120 flakes on desktop, fewer on mobile.
     Pauses when the tab is hidden or the hero is off screen.
     --------------------------------------------------------- */
  function initSnow() {
    var cv = stage.querySelector(".snow");
    var ctx = cv.getContext("2d");
    var COUNT = innerWidth < 700 ? 50 : 120;
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    var w = 0, h = 0, flakes = [], raf = 0, last = 0, t = 0, inView = true;

    function size() {
      w = stage.clientWidth; h = stage.clientHeight;
      cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    function make(initial) {
      var r = 0.8 + Math.random() * 2.2;
      return {
        x: Math.random() * w,
        y: initial ? Math.random() * h : -r * 2,
        r: r,
        vy: 14 + r * 12 + Math.random() * 10,
        amp: 8 + Math.random() * 18,
        freq: 0.4 + Math.random() * 0.9,
        ph: Math.random() * Math.PI * 2,
        a: 0.45 + Math.random() * 0.5
      };
    }
    function tick(now) {
      raf = requestAnimationFrame(tick);
      var dt = Math.min(0.05, (now - last) / 1000 || 0.016);
      last = now; t += dt;
      ctx.clearRect(0, 0, w, h);
      ctx.fillStyle = "#F6EFE2";
      for (var i = 0; i < flakes.length; i++) {
        var f = flakes[i];
        f.y += f.vy * dt;
        if (f.y - f.r > h) { flakes[i] = make(false); continue; }
        ctx.globalAlpha = f.a;
        ctx.beginPath();
        ctx.arc(f.x + Math.sin(t * f.freq + f.ph) * f.amp, f.y, f.r, 0, 6.2832);
        ctx.fill();
      }
    }
    function run() { if (!raf && inView && !document.hidden) { last = performance.now(); raf = requestAnimationFrame(tick); } }
    function stop() { if (raf) { cancelAnimationFrame(raf); raf = 0; } }

    size();
    for (var i = 0; i < COUNT; i++) flakes.push(make(true));
    if (window.ResizeObserver) new ResizeObserver(size).observe(stage);
    else addEventListener("resize", size);
    document.addEventListener("visibilitychange", function () { document.hidden ? stop() : run(); });
    if (window.IntersectionObserver) {
      new IntersectionObserver(function (e) { inView = e[0].isIntersecting; inView ? run() : stop(); }).observe(stage);
    }
    run();
  }

  if (stage && !reduce) initSnow();

  /* Project tags: fallback art if the GitHub preview image fails,
     and a small pointer tilt on desktop. */
  (function () {
    var tags = [].slice.call(document.querySelectorAll(".tag"));
    var tilt = !reduce && matchMedia("(hover: hover) and (pointer: fine)").matches;
    tags.forEach(function (tag) {
      var img = tag.querySelector(".tag-media img");
      var fb = tag.querySelector(".tag-fallback");
      function fail() { tag.classList.add("is-fallback"); if (fb) fb.hidden = false; }
      if (img) {
        img.addEventListener("error", fail);
        if (img.complete && img.naturalWidth === 0 && img.getAttribute("src")) fail();
      }
      if (!tilt) return;
      var raf = 0, nx = 0, ny = 0;
      tag.addEventListener("pointermove", function (e) {
        var r = tag.getBoundingClientRect();
        nx = (e.clientX - r.left) / r.width - 0.5;
        ny = (e.clientY - r.top) / r.height - 0.5;
        if (raf) return;
        raf = requestAnimationFrame(function () {
          raf = 0;
          tag.style.setProperty("--ry", (nx * 8).toFixed(2) + "deg");
          tag.style.setProperty("--rx", (-ny * 6).toFixed(2) + "deg");
        });
      });
      tag.addEventListener("pointerleave", function () {
        tag.style.removeProperty("--rx");
        tag.style.removeProperty("--ry");
      });
    });
  })();

  /* ---------------------------------------------------------
     Music: an ambient loop synthesized with the Web Audio API.
     A low drone a fifth apart, sparse bells on a random walk
     over a pentatonic scale, and quiet filtered-noise wind.
     Off by default and started only from a click. The choice
     is remembered; if it was "on", the next click anywhere
     starts it. Fades run on the audio clock, so they finish
     in a background tab.
     --------------------------------------------------------- */
  function initMusic() {
    var btn = document.getElementById("musicBtn");
    var label = document.getElementById("musicText");
    var AC = window.AudioContext || window.webkitAudioContext;
    if (!btn || !AC) return;
    btn.hidden = false;

    var KEY = "bs-music", LEVEL = 0.25, FADE = 0.6;
    // D major pentatonic, D4 to F#5
    var SCALE = [293.66, 329.63, 369.99, 440.0, 493.88, 587.33, 659.25, 739.99];
    var ctx = null, master = null, bellBus = null, on = false, step = 3, bellTimer = 0, offTimer = 0;

    function save(v) { try { localStorage.setItem(KEY, v ? "on" : "off"); } catch (e) {} }
    function saved() { try { return localStorage.getItem(KEY) === "on"; } catch (e) { return false; } }
    function ui() {
      btn.setAttribute("aria-pressed", on ? "true" : "false");
      btn.setAttribute("aria-label", on ? "Turn music off" : "Turn music on");
      if (label) label.textContent = on ? "Music on" : "Music off";
      btn.classList.toggle("is-playing", on && !!ctx && ctx.state === "running");
    }

    function build() {
      ctx = new AC();
      ctx.onstatechange = ui;
      master = ctx.createGain();
      master.gain.value = 0;
      master.connect(ctx.destination);
      var t = ctx.currentTime;

      // drone: D2 and A2, low-pass filtered, slow LFO on its volume
      var droneLP = ctx.createBiquadFilter();
      droneLP.type = "lowpass"; droneLP.frequency.value = 520; droneLP.Q.value = 0.5;
      var drone = ctx.createGain();
      drone.gain.value = 0.16;
      [[73.42, "triangle", 0.6], [110.0, "sine", 0.45]].forEach(function (d) {
        var o = ctx.createOscillator(), g = ctx.createGain();
        o.type = d[1]; o.frequency.value = d[0]; g.gain.value = d[2];
        o.connect(g); g.connect(droneLP); o.start(t);
      });
      droneLP.connect(drone); drone.connect(master);
      var lfo = ctx.createOscillator(), lfoAmt = ctx.createGain();
      lfo.frequency.value = 0.07; lfoAmt.gain.value = 0.06;
      lfo.connect(lfoAmt); lfoAmt.connect(drone.gain); lfo.start(t);

      // wind: looped white noise through a band-pass whose centre drifts
      var n = ctx.sampleRate * 3, buf = ctx.createBuffer(1, n, ctx.sampleRate), ch = buf.getChannelData(0);
      for (var i = 0; i < n; i++) ch[i] = Math.random() * 2 - 1;
      var noise = ctx.createBufferSource();
      noise.buffer = buf; noise.loop = true;
      var bp = ctx.createBiquadFilter();
      bp.type = "bandpass"; bp.frequency.value = 700; bp.Q.value = 0.8;
      var wind = ctx.createGain();
      wind.gain.value = 0.035;
      var wLfo = ctx.createOscillator(), wAmt = ctx.createGain();
      wLfo.frequency.value = 0.05; wAmt.gain.value = 350;
      wLfo.connect(wAmt); wAmt.connect(bp.frequency);
      noise.connect(bp); bp.connect(wind); wind.connect(master);
      noise.start(t); wLfo.start(t);

      // bells pass through a soft feedback echo
      bellBus = ctx.createGain();
      var echo = ctx.createDelay(2), fb = ctx.createGain(), echoLP = ctx.createBiquadFilter();
      echo.delayTime.value = 0.42; fb.gain.value = 0.32;
      echoLP.type = "lowpass"; echoLP.frequency.value = 2200;
      bellBus.connect(master);
      bellBus.connect(echo); echo.connect(echoLP); echoLP.connect(fb); fb.connect(echo); echoLP.connect(master);
    }

    function bell() {
      // random walk over the scale, so the line is different every time
      step = Math.max(0, Math.min(SCALE.length - 1, step + Math.round((Math.random() - 0.5) * 4)));
      var f = SCALE[step], t = ctx.currentTime + 0.02;
      var dur = 2.2 + Math.random() * 1.6, peak = 0.2 + Math.random() * 0.1;
      [[1, 1, 1], [2.76, 0.18, 0.45]].forEach(function (p) {   // fundamental plus a faint bell partial
        var o = ctx.createOscillator(), g = ctx.createGain();
        o.type = "sine"; o.frequency.value = f * p[0];
        g.gain.setValueAtTime(0.0001, t);
        g.gain.exponentialRampToValueAtTime(peak * p[1], t + 0.012);
        g.gain.exponentialRampToValueAtTime(0.0001, t + dur * p[2]);
        o.connect(g); g.connect(bellBus);
        o.start(t); o.stop(t + dur + 0.1);
      });
    }
    function scheduleBells() {
      clearTimeout(bellTimer);
      bellTimer = setTimeout(function () {
        if (!on) return;
        bell();
        if (Math.random() < 0.25) setTimeout(function () { if (on) bell(); }, 180 + Math.random() * 260);
        scheduleBells();
      }, 1400 + Math.random() * 3600);
    }

    function ramp(to) {
      var g = master.gain, now = ctx.currentTime;
      g.cancelScheduledValues(now);
      g.setValueAtTime(g.value, now);
      g.linearRampToValueAtTime(to, now + FADE);
    }
    function start() {
      on = true;
      clearTimeout(offTimer);
      if (!ctx) build();
      var r = ctx.resume();
      if (r && r.then) r.then(ui, ui);
      ramp(LEVEL);
      scheduleBells();
      ui();
    }
    function stop() {
      on = false;
      clearTimeout(bellTimer);
      if (ctx) {
        ramp(0);
        clearTimeout(offTimer);
        offTimer = setTimeout(function () {
          if (on) return;
          var r = ctx.suspend();
          if (r && r.then) r.then(ui, ui);
        }, FADE * 1000 + 80);
      }
      ui();
    }

    btn.addEventListener("click", function () {
      if (on) { stop(); save(false); } else { start(); save(true); }
    });
    ui();
    if (saved()) {
      var go = function (e) {
        removeEventListener("click", go, true);
        if (!on && !btn.contains(e.target)) start();
      };
      addEventListener("click", go, true);
    }
  }
  initMusic();

  if (!window.gsap || !window.ScrollTrigger) return;
  gsap.registerPlugin(ScrollTrigger);

  // nav height, plus the rail when it sits under the nav (mobile)
  var chromeH = function () {
    var nav = document.querySelector(".nav"), rail = document.querySelector(".rail");
    var h = nav ? nav.offsetHeight : 0;
    if (rail && getComputedStyle(rail).position === "fixed" && getComputedStyle(rail).top !== "auto" && !matchMedia("(min-width: 760px)").matches) h += rail.offsetHeight;
    return h;
  };

  /* ---------------------------------------------------------
     Toy-train rail. The path is rebuilt from the rail's pixel
     size. The train sits at (scroll progress) along it, and each
     station sits where its section starts, so the train reaches
     a stop exactly when that section reaches the top.
     --------------------------------------------------------- */
  function initRail() {
    var rail = document.querySelector(".rail");
    if (!rail) return;
    root.classList.add("has-rail");

    var svg = rail.querySelector(".rail-svg");
    var line = rail.querySelector(".rail-line");
    var paths = [rail.querySelector(".rail-bed"), rail.querySelector(".rail-ties"), line];
    var train = rail.querySelector(".train");
    var stops = [].slice.call(rail.querySelectorAll(".stop"));
    var secs = stops.map(function (a) { return document.querySelector(a.getAttribute("href")); });
    var mq = matchMedia("(min-width: 760px)");
    var len = 1, fr = stops.map(function () { return 0; }), progress = 0, ready = false;

    function build() {
      var vertical = mq.matches;
      var w = rail.clientWidth, h = rail.clientHeight;
      if (!w || !h) return;
      svg.setAttribute("viewBox", "0 0 " + w + " " + h);

      var d = "", x, y;
      var inset = 14;                               // keep end stations fully on screen
      if (vertical) {
        var waves = Math.max(1.5, h / 300), span = h - inset * 2;
        for (y = inset; y <= h - inset + 0.01; y += 6) {
          x = 22 + 9 * Math.sin(((y - inset) / span) * waves * Math.PI * 2);
          d += (d ? " L" : "M") + x.toFixed(1) + " " + y;
        }
      } else {
        var spanX = w - inset * 2;
        for (x = inset; x <= w - inset + 0.01; x += 6) {
          y = 12 + 4 * Math.sin(((x - inset) / spanX) * 2 * Math.PI * 2);
          d += (d ? " L" : "M") + x + " " + y.toFixed(1);
        }
      }
      paths.forEach(function (p) { p.setAttribute("d", d); });
      len = line.getTotalLength();
      ready = true;

      var maxS = Math.max(1, root.scrollHeight - innerHeight);
      var top = chromeH();
      stops.forEach(function (a, i) {
        var s = secs[i].getBoundingClientRect().top + window.scrollY - top;
        fr[i] = Math.min(1, Math.max(0, s / maxS));
        var pt = line.getPointAtLength(fr[i] * len);
        a.style.transform = "translate(" + pt.x.toFixed(1) + "px," + pt.y.toFixed(1) + "px)";
        // keep the horizontal (mobile) label inside the screen
        var nm = a.querySelector(".stop-name"), sx = 0;
        if (!vertical) {
          var half = nm.offsetWidth / 2;
          if (pt.x - half < 8) sx = 8 - (pt.x - half);
          else if (pt.x + half > w - 8) sx = (w - 8) - (pt.x + half);
        }
        a.style.setProperty("--sx", sx.toFixed(1) + "px");
        // keep the vertical (desktop) label inside the rail
        var sy = 0;
        if (vertical) {
          var hh = nm.offsetHeight / 2;
          if (pt.y - hh < 0) sy = hh - pt.y;
          else if (pt.y + hh > h) sy = h - (pt.y + hh);
        }
        a.style.setProperty("--sy", sy.toFixed(1) + "px");
      });
      place(progress);
    }

    function place(p) {
      progress = p;
      if (!ready) return;
      var L = p * len;
      var pt = line.getPointAtLength(L);
      var a = line.getPointAtLength(Math.max(0, L - 3));
      var b = line.getPointAtLength(Math.min(len, L + 3));
      var ang = Math.atan2(b.y - a.y, b.x - a.x) * 180 / Math.PI;
      var sc = mq.matches ? 1 : 0.85;
      train.setAttribute("transform",
        "translate(" + pt.x.toFixed(2) + " " + pt.y.toFixed(2) + ") rotate(" + ang.toFixed(1) + ") scale(" + sc + ")");
      for (var i = 0; i < stops.length; i++) {
        stops[i].classList.toggle("is-passed", p >= fr[i] - 0.002);
      }
    }

    /* Progress: scrubbed (smoothed) normally, direct under reduced motion. */
    if (reduce) {
      ScrollTrigger.create({ start: 0, end: "max", onUpdate: function (self) { place(self.progress); } });
    } else {
      var proxy = { p: 0 };
      gsap.to(proxy, {
        p: 1, ease: "none",
        onUpdate: function () { place(proxy.p); },
        scrollTrigger: { start: 0, end: "max", scrub: 0.4, invalidateOnRefresh: true }
      });
    }

    /* Stations light up while their section is in view. The rail
       also flips light/dark so it stays readable on pale sections. */
    secs.forEach(function (sec, i) {
      function tone() { rail.dataset.tone = sec.dataset.rail || "dark"; }
      ScrollTrigger.create({
        trigger: sec, start: "top 60%", end: "bottom 60%",
        onToggle: function (self) {
          stops[i].classList.toggle("is-active", self.isActive);
          if (self.isActive) stops[i].setAttribute("aria-current", "location");
          else stops[i].removeAttribute("aria-current");
        },
        onEnter: tone, onEnterBack: tone
      });
    });

    // the footer is night: switch the rail back to its light-on-dark style
    var foot = document.querySelector(".footer");
    if (foot) ScrollTrigger.create({
      trigger: foot, start: "top 75%",
      onEnter: function () { rail.dataset.tone = "dark"; },
      onLeaveBack: function () { rail.dataset.tone = "light"; }
    });

    ScrollTrigger.addEventListener("refresh", build);
    mq.addEventListener("change", build);
    build();
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { ScrollTrigger.refresh(); });
  }
  initRail();

  if (reduce) return;       // everything below is motion

  /* ---------------------------------------------------------
     Background tone: fixed layers crossfade as each station is
     approached, dark pine at Siliguri to warm dawn paper at
     Darjeeling. Opacity only.
     --------------------------------------------------------- */
  (function () {
    var layers = gsap.utils.toArray(".tone i");
    if (layers.length < 4) return;
    root.classList.add("has-tone");
    ["#skills", "#projects", "#contact"].forEach(function (id, k) {
      gsap.fromTo(layers[k + 1], { opacity: 0 }, {
        opacity: 1, ease: "none",
        scrollTrigger: { trigger: id, start: "top 95%", end: "top 55%", scrub: true }
      });
    });
  })();

  /* ---------------------------------------------------------
     Section reveals: translate + opacity, once, per section.
     --------------------------------------------------------- */
  [
    ["#about", ".sec-head, .about-body"],
    ["#skills", ".sec-head, .skill-row"],
    ["#projects", ".sec-head, .tag-wrap"],
    ["#contact", ".sec-head, .contact-body, .strip"]
  ].forEach(function (pair) {
    var sec = document.querySelector(pair[0]);
    if (!sec) return;
    gsap.from(sec.querySelectorAll(pair[1]), {
      y: 48, opacity: 0, duration: 0.9, ease: "power3.out", stagger: 0.1,
      scrollTrigger: { trigger: sec, start: "top 72%", once: true }
    });
  });

  /* ---------------------------------------------------------
     Hero: entrance, scroll-linked scene, mouse parallax.
     --------------------------------------------------------- */
  if (stage) {
    var layers = gsap.utils.toArray(".layer");

    gsap.from(".hero-copy .line > span", {
      yPercent: 115, duration: 1.1, stagger: 0.14, delay: 0.2, ease: "power3.out"
    });

    var tl = gsap.timeline({
      defaults: { ease: "none", duration: 1 },
      scrollTrigger: { trigger: ".hero", start: 0, end: "bottom bottom", scrub: 0.5, invalidateOnRefresh: true }
    });
    layers.forEach(function (el) {
      var k = parseFloat(el.dataset.k) || 0;
      tl.to(el, { y: function () { return stage.offsetHeight * k; } }, 0);
    });
    tl.to(".sky--dawn", { opacity: 1 }, 0);
    tl.to(".stars", { opacity: 0, duration: 0.55 }, 0);
    tl.to(".hero-fade", { opacity: 0, y: -36, duration: 0.3 }, 0.1);

    if (matchMedia("(hover: hover) and (pointer: fine)").matches) {
      var movers = [];
      layers.forEach(function (el) {
        var amp = parseFloat(el.dataset.mx) || 0;
        if (!amp) return;
        movers.push({ amp: amp, to: gsap.quickTo(el.querySelector("svg"), "x", { duration: 0.9, ease: "power3.out" }) });
      });
      stage.addEventListener("pointermove", function (e) {
        var nx = (e.clientX / innerWidth - 0.5) * 2;
        for (var i = 0; i < movers.length; i++) movers[i].to(-nx * movers[i].amp);
      });
    }
  }
})();
