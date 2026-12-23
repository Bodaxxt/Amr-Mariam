/* Amr & Mariam — the memory book
   Plain JavaScript, no libraries. The rules this file follows:
   1. The HTML is readable without it. Animation is added, never gated.
   2. Nothing the guest hasn't reached may stay hidden if a trigger
      misfires — one IntersectionObserver, plus a sweep that reveals
      anything already scrolled past.
   3. Scrolling stays native. No smooth-scroll library, no scrubbed
      opacity: a phone already knows how to scroll. */
(function () {
  "use strict";
  const $  = s => document.querySelector(s);
  const $$ = s => Array.from(document.querySelectorAll(s));
  const params  = new URLSearchParams(location.search);
  const reduced = false;
  const eventDate = new Date(CONFIG.dateISO);
  let opened = false;

  /* ---------- photo slots (empty = the paper card stays) ---------- */
  Object.keys(CONFIG.photos).forEach(key => {
    if (key === "gallery" || !CONFIG.photos[key]) return;
    $$(`[data-photo="${key}"]`).forEach(slot => {
      const img = document.createElement("img");
      img.src = CONFIG.photos[key];
      img.alt = CONFIG.groom + " & " + CONFIG.bride;
      img.loading = "lazy";
      slot.appendChild(img);
    });
  });

  /* ---------- guest name, directions, map on tap ---------- */
  const guest = (params.get(CONFIG.guestNameParam) || "").trim().slice(0, 60);
  if (guest) { $("#guest-name").hidden = false; $("#guest-name-text").textContent = guest; }
  $("#directions-btn").href = CONFIG.mapsUrl;
  const mapFrame = $("#map-iframe");
  mapFrame.addEventListener("load", () => { if (mapFrame.src) mapFrame.classList.add("loaded"); });
  $("#map-load-btn").addEventListener("click", function () {
    this.textContent = "Loading…";
    mapFrame.loading = "eager";
    mapFrame.src = CONFIG.mapsEmbed;
  });

  /* ---------- calendar, built from CONFIG.dateISO ---------- */
  (function calendar() {
    const grid = $("#cal-grid"), y = eventDate.getFullYear(), m = eventDate.getMonth(), day = eventDate.getDate();
    $("#cal-month").firstChild.textContent =
      eventDate.toLocaleDateString("en-GB", { month: "long" }) + " " + y;
    const cell = (cls, txt) => { const d = document.createElement("div"); d.className = cls; d.textContent = txt; grid.appendChild(d); return d; };
    ["Mon","Tue","Wed","Thu","Fri","Sat","Sun"].forEach(d => cell("dow", d));
    const lead = (new Date(y, m, 1).getDay() + 6) % 7;
    const days = new Date(y, m + 1, 0).getDate(), prev = new Date(y, m, 0).getDate();
    for (let i = lead - 1; i >= 0; i--) cell("cal-day dim", prev - i);
    for (let d = 1; d <= days; d++) {
      const el = cell("cal-day" + (d === day ? " event" : ""), d);
      if (d === day) el.innerHTML = d + `<svg class="ring-svg" viewBox="0 0 60 54" aria-hidden="true">
        <path id="cal-ring" d="M31 4 C46 3 57 13 56 27 C55 42 43 51 29 50 C15 49 4 40 5 26 C6 12 18 4 34 5 C42 6 50 10 54 17"/></svg>`;
    }
    const tail = (7 - ((lead + days) % 7)) % 7;
    for (let d = 1; d <= tail; d++) cell("cal-day dim", d);
  })();

  /* ---------- countdown ---------- */
  const flipEls = {};
  $$(".flip-num").forEach(el => flipEls[el.dataset.unit] = el);
  function setFlip(unit, v) {
    const el = flipEls[unit], txt = String(v).padStart(2, "0");
    if (!el || el.textContent === txt) return;
    el.textContent = txt;
    if (!reduced && opened) { el.classList.remove("flipping"); void el.offsetWidth; el.classList.add("flipping"); }
  }
  function tick() {
    let d = Math.max(0, eventDate - Date.now());
    const days = Math.floor(d/864e5); d -= days*864e5;
    const h = Math.floor(d/36e5);     d -= h*36e5;
    const mi = Math.floor(d/6e4);
    setFlip("days", days); setFlip("hours", h);
    setFlip("minutes", mi); setFlip("seconds", Math.floor((d - mi*6e4)/1e3));
  }
  tick(); setInterval(tick, 1000);

  $("#ics-btn").addEventListener("click", () => {
    const fmt = d => d.toISOString().replace(/[-:]/g, "").split(".")[0] + "Z";
    const ics = ["BEGIN:VCALENDAR","VERSION:2.0","PRODID:-//Amr and Mariam//Engagement//EN",
      "BEGIN:VEVENT","UID:amr-mariam-engagement-20270202@memory-book",
      "DTSTAMP:" + fmt(new Date()), "DTSTART:" + fmt(eventDate),
      "DTEND:" + fmt(new Date(eventDate.getTime() + 3*36e5)),
      "SUMMARY:The Engagement of Amr & Mariam",
      "DESCRIPTION:Where our forever begins. " + CONFIG.venue + ", " + CONFIG.venueAddress + ".",
      "LOCATION:" + CONFIG.venue + "\\, " + CONFIG.venueAddress,
      "END:VEVENT","END:VCALENDAR"].join("\r\n");
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([ics], { type: "text/calendar;charset=utf-8" }));
    a.download = "Amr-and-Mariam-Engagement.ics";
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 4000);
  });

  /* ---------- music (only ever starts from a tap) ---------- */
  const audio = $("#audio"), vinyl = $("#vinyl"), tonearm = $("#tonearm");
  let songIndex = 0, isPlaying = false, userPaused = false, songMissing = false, vinylRaf = 0, vinylAngle = 0, vinylLast = 0;
  const note = m => $("#song-note").textContent = m || "";
  function playUI() {
    $("#play-icon").style.display = isPlaying ? "none" : "";
    $("#pause-icon").style.display = isPlaying ? "" : "none";
    const soundOff = audio.muted || !isPlaying;
    $("#sound-on-icon").style.display = soundOff ? "none" : "";
    $("#sound-off-icon").style.display = soundOff ? "" : "none";
  }
  function spin(now) {
    vinylRaf = requestAnimationFrame(spin);
    const dt = Math.min(.05, (now - vinylLast)/1000 || .016); vinylLast = now;
    vinylAngle = (vinylAngle + dt*110) % 360;
    vinyl.style.transform = `rotate(${vinylAngle}deg)`;
  }
  function spinning(on) {
    if (on && !vinylRaf && !reduced) { vinylLast = performance.now(); vinylRaf = requestAnimationFrame(spin); }
    if (!on && vinylRaf) { cancelAnimationFrame(vinylRaf); vinylRaf = 0; }
  }
  function setSong(i, autoplay) {
    songIndex = (i + CONFIG.songs.length) % CONFIG.songs.length;
    $("#song-title").textContent = CONFIG.songs[songIndex].title;
    $("#song-sub").textContent   = CONFIG.songs[songIndex].titleAr;
    songMissing = false;
    audio.src = CONFIG.songs[songIndex].file;
    $("#progress-fill").style.width = "0%";
    if (autoplay) play(0);
  }
  function play(fade) {
    if (!audio.src) setSong(songIndex, false);
    userPaused = false;
    audio.muted = false;
    audio.volume = fade ? 0.35 : 1;
    const p = audio.play();
    if (p) p.then(() => {
      isPlaying = true; songMissing = false; note(""); playUI(); spinning(true);
      if (fade && !reduced) {                       // gentle fade-in, no library needed
        const t0 = performance.now();
        (function f(now) { const k = Math.min(1, (now-t0)/(fade*1000));
          audio.volume = 0.35 + 0.65 * k; if (k < 1 && isPlaying) requestAnimationFrame(f); })(t0);
      } else audio.volume = 1;
    }).catch(() => { isPlaying = false; playUI(); spinning(false);
      if (songMissing) note("Add " + CONFIG.songs[songIndex].file + " next to index.html and the record will play."); });
  }
  function pause() { userPaused = true; audio.pause(); isPlaying = false; playUI(); spinning(false); }
  audio.addEventListener("error", () => { songMissing = true; isPlaying = false; playUI(); spinning(false);
    if (opened) note("Add " + CONFIG.songs[songIndex].file + " next to index.html and the record will play."); }, true);
  audio.addEventListener("ended", () => setSong(songIndex + 1, true));
  audio.addEventListener("timeupdate", () => {
    if (audio.duration > 0) { const r = audio.currentTime/audio.duration;
      $("#progress-fill").style.width = (r*100).toFixed(1) + "%";
      tonearm.style.transform = `rotate(${(-16 + r*26).toFixed(2)}deg)`; }
  });
  $("#play-btn").addEventListener("click", () => isPlaying ? pause() : play(0));
  $("#next-btn").addEventListener("click", () => setSong(songIndex + 1, opened));
  $("#prev-btn").addEventListener("click", () => setSong(songIndex - 1, opened));
  $("#mute-btn").addEventListener("click", () => {
    if (!isPlaying && !songMissing) { audio.muted = false; play(0); return; }
    audio.muted = !audio.muted;
    playUI();
  });
  tonearm.style.transform = "rotate(-16deg)";
  setSong(0, false);
  // Try autoplay on load; if blocked by browser policy, start on the very first interaction
  play(0);
  function unlockAudio() {
    if (!isPlaying && !userPaused && !songMissing && !audio.muted) play(0);
    if (isPlaying) {
      document.removeEventListener("pointerdown", unlockAudio, true);
      document.removeEventListener("click", unlockAudio, true);
      document.removeEventListener("touchend", unlockAudio, true);
    }
  }
  document.addEventListener("pointerdown", unlockAudio, true);
  document.addEventListener("click", unlockAudio, true);
  document.addEventListener("touchend", unlockAudio, true);

  /* ---------- the rose stem ---------- */
  const lives = $("#lives"), threadPath = $("#thread-path"), threadRect = $("#thread-clip-rect");
  let livesH = 0, threadQueued = false;
  function buildThread() {
    if (!lives || !threadPath) return;
    livesH = lives.offsetHeight;
    $("#thread-svg").setAttribute("viewBox", `0 0 60 ${livesH}`);
    const steps = Math.max(4, Math.round(livesH/150));
    let d = "M30 0";
    for (let i = 1; i <= steps; i++) {
      const y = livesH/steps*i, sway = i % 2 ? 15 : -15;
      d += ` C ${30+sway} ${y-livesH/steps*.66}, ${30-sway} ${y-livesH/steps*.33}, 30 ${y}`;
    }
    threadPath.setAttribute("d", d);
    drawThread();
  }
  function drawThread() {
    threadQueued = false;
    if (!lives || reduced) { if (threadRect) threadRect.setAttribute("height", livesH || 99999); return; }
    const r = lives.getBoundingClientRect();
    const p = Math.min(1, Math.max(0, (innerHeight*.82 - r.top) / (r.height + innerHeight*.3)));
    threadRect.setAttribute("height", (livesH * p).toFixed(1));
  }
  addEventListener("scroll", () => {
    if (!threadQueued) { threadQueued = true; requestAnimationFrame(drawThread); }
  }, { passive: true });
  addEventListener("resize", buildThread);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(buildThread);
  buildThread();

  /* ---------- reveals: one observer, early and short ---------- */
  const revealEls = $$(".reveal, .drift-his, .drift-hers, #arch, #tucked-print");
  function armReveals() {
    if (reduced || !("IntersectionObserver" in window)) return;  // stays visible
    const strokes = $$(".knot-path, #cal-ring");
    strokes.forEach(p => {
      const len = p.getTotalLength();
      p.style.strokeDasharray = len; p.style.strokeDashoffset = len;
      p.classList.add("draw-stroke");
    });
    const io = new IntersectionObserver(entries => {
      entries.forEach(e => {
        if (!e.isIntersecting) return;
        e.target.classList.add("in");
        if (e.target.classList.contains("draw-stroke")) e.target.style.strokeDashoffset = "0";
        io.unobserve(e.target);
      });
    }, { rootMargin: "0px 0px 12% 0px", threshold: 0.02 });   // start before it's on screen
    revealEls.forEach(el => {
      if (el.getBoundingClientRect().top > innerHeight * 0.92) el.classList.add("will-reveal");
      io.observe(el);
    });
    strokes.forEach(p => io.observe(p));
    // safety sweep: a fast flick can outrun the observer's bookkeeping,
    // so anything already above the fold gets revealed, no exceptions.
    let sweeping = false;
    addEventListener("scroll", () => {
      if (sweeping) return; sweeping = true;
      requestAnimationFrame(() => {
        sweeping = false;
        $$(".will-reveal:not(.in)").forEach(el => {
          if (el.getBoundingClientRect().top < innerHeight) el.classList.add("in");
        });
      });
    }, { passive: true });
  }

  /* ---------- the envelope: any tap opens it, scroll frees at once ---------- */
  const scene = $("#envelope-scene");
  function finishOpening(withMusic) {
    opened = true;
    document.documentElement.classList.remove("locked");
    $("#mute-btn").classList.add("show");
    if (window.MBRoses) MBRoses.release();
    if (withMusic && !isPlaying) play(0);
    playUI();
  }
  function openEnvelope() {
    if (opened) return;
    finishOpening(!reduced);                     // unlocked NOW, animation follows
    $$(".write-name").forEach(el => { if (!reduced) el.classList.add("will-write"); });
    requestAnimationFrame(() => requestAnimationFrame(() =>
      $$(".write-name").forEach(el => el.classList.add("in"))));
    if (reduced || !scene) { if (scene) scene.remove(); return; }
    scene.classList.add("opening");
    setTimeout(() => scene.remove(), 2400);      // CSS does the whole sequence
  }
  if (scene) {
    scene.addEventListener("click", openEnvelope);
    scene.addEventListener("keydown", e => { if (e.key === "Enter" || e.key === " ") openEnvelope(); });
  }
  armReveals();
  if (params.get("open") === "1" || !scene) { if (scene) scene.remove(); finishOpening(false); }
  window.__MB_READY = true;

  /* ---------- page stack ---------- */
  const stack = $("#stack");
  if (stack) {
  const PAGES = [
    { tone:"tone-brown", tape:"beige",    script:"A",     label:"his page", caption:"his colour, warm brown",   ar:"لونه، البني الدافي" },
    { tone:"tone-rose",  tape:"rose",     script:"M",     label:"her page", caption:"her colour, dusty rose",   ar:"لونها، الروز الهادي" },
    { tone:"tone-ivory", tape:"red",      script:"A·M",   label:"together", caption:"two stories, one rose stem", ar:"حكايتين وساق وردة واحدة" },
    { tone:"tone-ivory", tape:"beige",    script:"02·02", label:"the day",  caption:"where forever begins",     ar:"حيث تبدأ الأبدية" }
  ];
  const pageEls = PAGES.map((p, i) => {
    const fig = document.createElement("figure"); fig.className = "print";
    const photo = CONFIG.photos.gallery[i];
    fig.innerHTML = `<span class="tape ${p.tape}" aria-hidden="true"></span>
      <div class="ph ${p.tone}">${photo
        ? `<img src="${photo}" alt="${CONFIG.groom} &amp; ${CONFIG.bride}" loading="lazy">`
        : `<svg class="sprig" viewBox="0 0 80 52" aria-hidden="true"><g fill="none" stroke="#66703F" stroke-width="1.5" stroke-linecap="round"><path d="M40 50 C40 34 40 20 40 6"/><path d="M40 38 q-14 -2 -18 -16 q14 0 18 14"/><path d="M40 38 q14 -2 18 -16 q-14 0 -18 14"/><path d="M40 22 q-11 -2 -14 -13 q11 0 14 11"/><path d="M40 22 q11 -2 14 -13 q-11 0 -14 11"/></g></svg>
           <div class="big-script">${p.script}</div><div class="ph-label">${p.label}</div>`}
      </div><figcaption>${p.caption}<span class="ar">${p.ar}</span></figcaption>`;
    stack.appendChild(fig); return fig;
  });
  let order = pageEls.map((_, i) => i), flying = false;
  function layoutStack() {
    order.forEach((idx, depth) => {
      const el = pageEls[idx];
      el.style.zIndex = String(20 - depth);
      el.style.opacity = "1";
      const rot = [-2.2, 2.6, -3.4, 1.8][idx] + depth*(depth % 2 ? 1.6 : -1.4);
      el.style.transform = `translate(${depth*(depth%2?7:-7)}px,${depth*7}px) rotate(${rot}deg) scale(${1-depth*.022})`;
    });
  }
  layoutStack();
  function sendTopToBack(dir) {
    if (flying) return; flying = true;
    const top = pageEls[order[0]];
    const done = () => { top.classList.remove("flying"); order.push(order.shift()); layoutStack(); flying = false; };
    if (reduced) return done();
    top.classList.add("flying");
    top.style.transform = `translate(${dir*innerWidth*.75}px,0) rotate(${dir*16}deg)`;
    top.style.opacity = ".4";
    setTimeout(done, 470);
  }
  $("#stack-next").addEventListener("click", () => sendTopToBack(1));
  (function drag() {
    let sx = 0, sy = 0, dx = 0, on = false, top = null;
    stack.style.touchAction = "pan-y";           // vertical scroll still works over the stack
    stack.addEventListener("pointerdown", e => {
      if (flying) return;
      top = pageEls[order[0]]; on = true; dx = 0; sx = e.clientX; sy = e.clientY;
      top.classList.add("dragging");
      if (stack.setPointerCapture) try { stack.setPointerCapture(e.pointerId); } catch (err) {}
    });
    stack.addEventListener("pointermove", e => {
      if (!on || !top) return;
      dx = e.clientX - sx;
      top.style.transform = `translate(${dx}px,${(e.clientY-sy)*.35}px) rotate(${dx*.055}deg)`;
    });
    const release = () => {
      if (!on) return; on = false;
      if (top) top.classList.remove("dragging");
      Math.abs(dx) > 82 ? sendTopToBack(dx > 0 ? 1 : -1) : layoutStack();
      dx = 0; top = null;
    };
    stack.addEventListener("pointerup", release);
    stack.addEventListener("pointercancel", release);
  })();
  }

  /* ---------- RSVP ---------- */
  let guests = 2;
  const setGuests = n => { guests = Math.max(1, Math.min(12, n)); $("#guests-val").textContent = guests; };
  $("#guests-minus").addEventListener("click", () => setGuests(guests - 1));
  $("#guests-plus").addEventListener("click",  () => setGuests(guests + 1));
  $$('input[name="attending"]').forEach(r => r.addEventListener("change", () => {
    const yes = $('input[name="attending"]:checked').value === "yes";
    $("#guests-field").style.opacity = yes ? "1" : ".38";
    $("#guests-field").style.pointerEvents = yes ? "" : "none";
  }));
  $("#rsvp-form").addEventListener("submit", e => {
    e.preventDefault();
    const name = $("#rsvp-name").value.trim();
    if (!name) { $("#form-error").textContent = "Please write your name first — اكتب اسمك الأول"; $("#rsvp-name").focus(); return; }
    $("#form-error").textContent = "";
    const yes = $('input[name="attending"]:checked').value === "yes";
    const noteTxt = $("#rsvp-msg").value.trim();
    const lines = ["السلام عليكم،",
      yes ? `أنا ${name}، وبأكد حضوري خطوبة عمرو ومريم يوم ٢ فبراير ٢٠٢٧، وعددنا ${guests}.`
          : `أنا ${name}، وللأسف مش هقدر أحضر خطوبة عمرو ومريم يوم ٢ فبراير ٢٠٢٧.`,
      yes ? "مبروك للعروسين، ونشوفكم على خير!" : "مبروك للعروسين، وربنا يتمم بخير!"];
    if (noteTxt) lines.push("“" + noteTxt + "”");
    lines.push("— " + name);
    const msg = lines.join("\n"), actions = $("#rsvp-actions");
    $("#rsvp-msg-out").textContent = msg; actions.innerHTML = "";
    const number = (CONFIG.rsvpWhatsApp || "").replace(/[^\d]/g, "");
    if (number) {
      const a = document.createElement("a");
      a.className = "btn btn-solid"; a.target = "_blank"; a.rel = "noopener";
      a.href = "https://wa.me/" + number + "?text=" + encodeURIComponent(msg);
      a.textContent = "Send on WhatsApp"; actions.appendChild(a);
    } else {
      const b = document.createElement("button");
      b.type = "button"; b.className = "btn btn-solid"; b.textContent = "Copy our reply";
      b.addEventListener("click", async () => {
        try { await navigator.clipboard.writeText(msg); }
        catch (err) { const ta = document.createElement("textarea"); ta.value = msg;
          document.body.appendChild(ta); ta.select(); document.execCommand("copy"); ta.remove(); }
        b.textContent = "Copied ✓"; setTimeout(() => b.textContent = "Copy our reply", 2600);
      });
      actions.appendChild(b);
      if (navigator.share) {
        const s = document.createElement("button");
        s.type = "button"; s.className = "btn btn-line"; s.textContent = "Share";
        s.addEventListener("click", () => navigator.share({ title: "RSVP — Amr & Mariam", text: msg }).catch(() => {}));
        actions.appendChild(s);
      }
    }
    $("#rsvp-out").classList.add("show");
    $("#rsvp-out").scrollIntoView({ behavior: reduced ? "auto" : "smooth", block: "nearest" });
  });
})();
