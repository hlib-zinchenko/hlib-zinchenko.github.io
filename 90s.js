// Shared script for the 90s homepage: / and /ua/.
(() => {
  // Animations: the star in the tray stops them all, and the choice is remembered.
  // With no saved choice, the system's "reduce motion" setting decides.
  const MOTION_KEY = "hz90s-motion";
  const MOTION_TEXT = {
    en: { stop: "Stop animations", play: "Play animations" },
    uk: { stop: "Зупинити анімацію", play: "Увімкнути анімацію" },
  }[document.documentElement.lang] ?? { stop: "Stop animations", play: "Play animations" };
  let saved = null;
  try { saved = localStorage.getItem(MOTION_KEY); } catch {}
  let motion = saved ? saved === "on" : !matchMedia("(prefers-reduced-motion: reduce)").matches;
  const motionToggle = document.getElementById("motion-toggle");
  const applyMotion = () => {
    document.documentElement.classList.toggle("no-motion", !motion);
    document.documentElement.classList.toggle("motion-on", motion);
    motionToggle.title = motion ? MOTION_TEXT.stop : MOTION_TEXT.play;
    motionToggle.setAttribute("aria-label", motionToggle.title);
  };
  applyMotion();
  motionToggle.addEventListener("click", () => {
    motion = !motion;
    try { localStorage.setItem(MOTION_KEY, motion ? "on" : "off"); } catch {}
    applyMotion();
  });

  // Real counter: AWS Lambda + DynamoDB, see _infra/visitor-counter.
  // Each browser is counted once; later visits only read the number.
  const API_URL = "https://5xswyi5y55xzsyrqgizq2sp3qy0ymcwz.lambda-url.eu-north-1.on.aws/";
  const COUNTER_URL = `${API_URL}?id=90s`;
  const COUNTED_KEY = "hz90s-counted";
  const counter = document.getElementById("counter");

  const show = (text) => {
    counter.setAttribute("aria-label", /^\d+$/.test(text) ? String(Number(text)) : text.replace(/[^\w]/g, "") || "…");
    counter.innerHTML = text
      .padStart(7, "0")
      .split("")
      .map((d) => `<span>${d}</span>`)
      .join("");
  };

  show("???????");

  let counted = false;
  try { counted = localStorage.getItem(COUNTED_KEY) === "1"; } catch {}

  fetch(COUNTER_URL, { method: counted ? "GET" : "POST" })
    .then((r) => (r.ok ? r.json() : Promise.reject(r.status)))
    .then(({ count }) => {
      show(String(count));
      if (!counted) {
        try { localStorage.setItem(COUNTED_KEY, "1"); } catch {}
      }
    })
    .catch(() => show("-ERROR-"));

  // Weather for Kyiv and Kremenchuk. It comes from the same Lambda as the counter, which fetches and
  // caches it, so a visitor's browser never talks to a weather provider. No geolocation, nothing stored.
  // The pictures are clip art in the style of the cloud on the social cards (_og/card-90s.html): it's
  // the very same cloud, and every shape gets its outline the same way, a fat black copy underneath.
  const OUTLINE = 'stroke="#000" stroke-width="3.3" stroke-linejoin="round"';
  const puffs = (circles) => circles.map(([cx, cy, r]) => `<circle cx="${cx}" cy="${cy}" r="${r}"/>`).join("");
  const CLOUD_BODY = puffs([[95, 160, 70], [175, 115, 88], [262, 160, 70], [125, 215, 58], [220, 218, 60], [52, 215, 44], [292, 218, 42], [172, 232, 48]]);
  const CLOUD_BELLY = puffs([[125, 232, 44], [220, 236, 44], [60, 228, 30], [288, 230, 30], [172, 248, 38]]);
  const cloud = (top = "#fff", belly = "#d8ecff") => `<g class="bob"><g transform="translate(18.4 -2.9) scale(.33)">
    <g stroke="#000" stroke-width="10" fill="#000">${CLOUD_BODY}</g><g fill="${top}">${CLOUD_BODY}</g><g fill="${belly}">${CLOUD_BELLY}</g>
  </g></g>`;
  const sun = (cx, cy, r) => {
    const ray = `M${cx - r * 0.24} ${cy - r}L${cx} ${cy - r * 1.42}L${cx + r * 0.24} ${cy - r}Z`;
    const rays = Array.from({ length: 12 }, (_, i) => `<path transform="rotate(${i * 30} ${cx} ${cy})" d="${ray}"/>`);
    return `<g class="rays" fill="#ff9900" stroke="#000" stroke-width="2" stroke-linejoin="round">${rays.join("")}</g>
      <circle cx="${cx}" cy="${cy}" r="${r}" fill="#ffdd00" ${OUTLINE}/>
      <circle cx="${cx - r * 0.42}" cy="${cy - r * 0.45}" r="${r * 0.16}" fill="#fff"/>`;
  };
  const moon = (cx, cy, r) => `<circle cx="${cx}" cy="${cy}" r="${r}" fill="#fff4b8" ${OUTLINE}/>
    <g fill="#ecdc8e">${puffs([[cx - r * 0.6, cy - r * 0.5, r * 0.16], [cx + r * 0.6, cy + r * 0.55, r * 0.2], [cx + r * 0.55, cy - r * 0.55, r * 0.11]])}</g>`;
  const STARS = [[14, 16, 0], [136, 14, 0.4], [20, 92, 0.7], [130, 96, 0.2], [118, 30, 0.9], [34, 52, 0.55]]
    .map(([x, y, delay]) => `<g class="star" style="animation-delay:-${delay}s"><path transform="translate(${x} ${y})" d="M0-5L1.2-1.2 5 0 1.2 1.2 0 5-1.2 1.2-5 0-1.2-1.2Z" fill="#ffff66"/></g>`)
    .join("");
  // Rain and snow fall from under the cloud. Each piece has its own start, so they don't move in step.
  const falling = (kind, shape) => [[40, 0], [58, 0.5], [76, 0.2], [94, 0.7], [112, 0.35]]
    .map(([x, delay]) => `<g class="${kind}" style="animation-delay:-${delay}s"><g transform="translate(${x} 103)">${shape}</g></g>`)
    .join("");
  const DROP = '<path d="M0-6C3-1 4 1 4 3A4 4 0 0 1-4 3C-4 1-3-1 0-6Z" fill="#33aaff" stroke="#000"/>';
  const FLAKE = '<path d="M-5 0H5M-2.5-4.3L2.5 4.3M-2.5 4.3L2.5-4.3" stroke="#fff" stroke-width="2" stroke-linecap="round"/>';
  const FOG = '<g class="fog" stroke="#fff" stroke-width="6" stroke-linecap="round" stroke-dasharray="46 16"><path d="M-40 84H190"/><path d="M-20 96H190" opacity=".8"/><path d="M-50 108H190" opacity=".6"/></g>';
  const STORM = '<path class="bolt" d="M84 76L62 98H74L60 116L94 92H80L94 76Z" fill="#ffee00" stroke="#000" stroke-width="2" stroke-linejoin="round"/>';
  const WEATHER_SCENES = {
    sun: sun(75, 52, 35),
    moon: STARS + moon(75, 52, 36),
    partly: sun(34, 30, 17) + cloud(),
    partlyNight: STARS + moon(34, 28, 16) + cloud(),
    cloud: cloud(),
    fog: cloud() + FOG,
    rain: cloud() + falling("drop", DROP),
    snow: cloud() + falling("flake", FLAKE),
    storm: '<rect class="flash" width="150" height="116" fill="#fff"/>' + cloud("#e4e7f0", "#aeb6cc") + STORM,
    offline: cloud("#d0d0d0", "#a8a8a8"),
  };
  // WMO weather codes, in order: each entry covers the codes up to its upTo.
  const WEATHER_SKIES = [
    { upTo: 0, art: "sun", night: "moon", en: "Clear", uk: "Ясно" },
    { upTo: 1, art: "sun", night: "moon", en: "Mostly clear", uk: "Майже ясно" },
    { upTo: 2, art: "partly", night: "partlyNight", en: "Partly cloudy", uk: "Мінлива хмарність" },
    { upTo: 3, art: "cloud", en: "Overcast", uk: "Похмуро" },
    { upTo: 48, art: "fog", en: "Foggy", uk: "Туман" },
    { upTo: 57, art: "rain", en: "Drizzle", uk: "Мряка" },
    { upTo: 67, art: "rain", en: "Rain", uk: "Дощ" },
    { upTo: 77, art: "snow", en: "SNOW!!!", uk: "СНІГ!!!" },
    { upTo: 82, art: "rain", en: "Showers", uk: "Злива" },
    { upTo: 86, art: "snow", en: "Snow showers", uk: "Снігопад" },
    { upTo: 99, art: "storm", en: "THUNDERSTORM!!!", uk: "ГРОЗА!!!" },
  ];
  // The temperature is colored like the words in the cloud on the card: blue when it's cold, red when it's hot.
  const WEATHER_TEMPS = [
    { upTo: -10, color: "#0000cc" },
    { upTo: 0, color: "#0066cc" },
    { upTo: 10, color: "#008080" },
    { upTo: 20, color: "#00a000" },
    { upTo: 28, color: "#d14800" },
    { upTo: Infinity, color: "#cc0000" },
  ];
  const WEATHER_TEXT = {
    en: { updated: (time) => `${time} Kyiv time.`, offline: "No carrier =(" },
    uk: { updated: (time) => `Станом на ${time}.`, offline: "No carrier =(" },
  };
  const weatherLang = WEATHER_TEXT[document.documentElement.lang] ? document.documentElement.lang : "en";
  const weatherBox = document.getElementById("weather");
  const cities = [...weatherBox.querySelectorAll(".city")];
  const paintSky = (city, art, night = false) => {
    const scene = city.querySelector(".scene");
    scene.dataset.sky = art;
    scene.classList.toggle("night", night);
    city.querySelector(".sky").innerHTML = WEATHER_SCENES[art];
  };
  cities.forEach((city) => paintSky(city, "offline"));
  weatherBox.hidden = false;

  fetch(`${API_URL}?id=weather`)
    .then((r) => (r.ok ? r.json() : Promise.reject(r.status)))
    .then((weather) => {
      cities.forEach((city) => {
        const { temp, code, day } = weather[city.dataset.city];
        const sky = WEATHER_SKIES.find((s) => code <= s.upTo);
        const degrees = Math.round(temp);
        const label = city.querySelector(".temp");
        label.textContent = `${degrees > 0 ? "+" : ""}${degrees}°C`;
        label.style.color = WEATHER_TEMPS.find((t) => degrees <= t.upTo).color;
        paintSky(city, (!day && sky.night) || sky.art, !day);
        city.querySelector(".sky-text").textContent = sky[weatherLang];
      });
      document.getElementById("weather-updated").textContent = WEATHER_TEXT[weatherLang].updated(weather.updated);
    })
    .catch(() => {
      cities.forEach((city) => {
        city.querySelector(".temp").textContent = "--°C";
        city.querySelector(".sky-text").textContent = WEATHER_TEXT[weatherLang].offline;
      });
    });

  // "Who's the best turtle?" The votes sit in the same Lambda and table as the counter, which keep
  // nothing about the voter. Each browser votes once, and its vote is remembered only here.
  const VOTE_KEY = "hz90s-vote";
  const POLL_TEXT = {
    en: { total: (votes) => `Total votes: ${votes}`, offline: "No carrier =(" },
    uk: { total: (votes) => `Усього голосів: ${votes}`, offline: "No carrier =(" },
  };
  const pollText = POLL_TEXT[document.documentElement.lang] ?? POLL_TEXT.en;
  // Each turtle's name and bar are the color of its mask. The names sit on white tiles (see 90s.css),
  // because these colors are unreadable right on the green panel.
  const TURTLE_COLORS = { mikey: "#d14800", leo: "#0000cc", donnie: "#6600cc", raph: "#cc0000" };
  const poll = document.getElementById("poll");
  const pollForm = document.getElementById("poll-form");
  const pollResults = document.getElementById("poll-results");
  const pollNote = document.getElementById("poll-note");
  const pollVote = document.getElementById("poll-vote");
  const turtles = [...pollForm.elements.turtle].map((radio) => {
    radio.parentElement.style.color = TURTLE_COLORS[radio.value];
    return { id: radio.value, name: radio.parentElement.textContent.trim() };
  });
  let myVote = null;
  try { myVote = localStorage.getItem(VOTE_KEY); } catch {}

  const showResults = (votes) => {
    const total = turtles.reduce((sum, { id }) => sum + votes[id], 0);
    const rows = turtles.map(({ id, name }) => {
      const share = total ? Math.round((votes[id] / total) * 100) : 0;
      const mine = id === myVote ? ' <span class="hot">♥</span>' : "";
      return `<p><span class="poll-name" style="color:${TURTLE_COLORS[id]}">${name}${mine}</span><small>${votes[id]} (${share}%)</small><span class="poll-track"><span class="poll-bar" style="width:${share}%;background:${TURTLE_COLORS[id]}"></span></span></p>`;
    });
    pollResults.innerHTML = `${rows.join("")}<p class="poll-total">${pollText.total(total)}</p>`;
    pollResults.hidden = false;
    pollNote.textContent = "";
  };

  const askPoll = (method, query = "") => fetch(`${API_URL}?id=poll${query}`, { method })
    .then((r) => (r.ok ? r.json() : Promise.reject(r.status)));
  const pollOffline = () => { pollNote.textContent = pollText.offline; };
  const loadResults = () => askPoll("GET").then(showResults).catch(pollOffline);

  pollForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const vote = pollForm.elements.turtle.value;
    pollVote.disabled = true; // A double click must not vote twice.
    askPoll("POST", `&vote=${vote}`)
      .then((votes) => {
        myVote = vote;
        try { localStorage.setItem(VOTE_KEY, vote); } catch {}
        showResults(votes);
        pollForm.hidden = true;
        // The focused button just vanished, so keyboard focus moves to what took its place.
        pollResults.focus({ preventScroll: true });
      })
      .catch(pollOffline)
      .finally(() => { pollVote.disabled = false; });
  });
  document.getElementById("poll-show").addEventListener("click", loadResults);

  if (myVote) {
    pollForm.hidden = true;
    loadResults();
  }
  poll.hidden = false;

  // The jukebox: Leontovych's "Shchedryk", all four choir parts as square waves. There's no audio file,
  // the browser makes the sound, and nothing plays until the visitor presses Play.
  // Each note is pitch:length in eighths, and R is a rest. The piece is pickup, body, first ending, body, coda.
  // The last note of the coda is held twice as long, for the slowdown at the very end.
  const BELLS = "Bb4:2 A4:1 Bb4:1 G4:2 ";
  const LOW_BELLS = "Bb3:2 A3:1 Bb3:1 G3:2 ";
  const G_BAR = "G4:2 G4:1 G4:1 G4:2 ";
  const LOW_G_BAR = "G3:2 G3:1 G3:1 G3:2 ";
  const SHCHEDRYK = [
    {
      volume: 0.05,
      pickup: BELLS,
      body: BELLS.repeat(15) + "D5:2 C5:1 D5:1 Bb4:2 ".repeat(4)
        + "G5:2 G5:1 G5:1 F5:1 Eb5:1 D5:2 D5:1 D5:1 C5:1 Bb4:1 C5:2 C5:1 C5:1 D5:1 C5:1 G4:2 G4:1 G4:1 G4:2 "
        + "D4:1 E4:1 F#4:1 G4:1 A4:1 Bb4:1 C5:1 D5:1 C5:2 Bb4:2 ".repeat(2) + BELLS.repeat(4),
      firstEnding: BELLS,
      coda: "G4:18 D5:2 C5:1 D5:1 G4:4",
    },
    {
      volume: 0.03,
      pickup: "R:6 ",
      body: "R:18 " + "G4:6 F4:6 Eb4:6 D4:6 ".repeat(2) + G_BAR.repeat(4) + BELLS.repeat(4) + G_BAR.repeat(4)
        + "D4:6 E4:2 F#4:2 G4:2 ".repeat(2) + "D4:6 C4:6 F4:6 Eb4:6 ",
      firstEnding: "D4:4 R:2 ",
      coda: "D4:18 Bb4:2 A4:1 Bb4:1 G4:4",
    },
    {
      volume: 0.03,
      pickup: "R:6 ",
      body: "R:42 Eb4:6 Bb3:6 C4:6 G3:6 C4:2 C4:1 C4:1 C4:2 D4:2 D4:1 D4:1 D4:2 Eb4:2 Eb4:1 Eb4:1 Eb4:2 D4:2 D4:1 D4:1 D4:2 "
        + "D4:6 E4:6 F4:2 Eb4:2 D4:2 G4:1 F4:1 Eb4:2 D4:2 "
        + "D4:2 Eb4:1 Eb4:1 D4:1 C4:1 D4:2 D4:1 D4:1 D4:2 Eb4:2 Eb4:1 Eb4:1 F4:1 Eb4:1 D4:2 D4:1 D4:1 D4:2 "
        + LOW_BELLS.repeat(4) + "G3:24 ",
      firstEnding: "G3:4 R:2 ",
      coda: LOW_BELLS.repeat(3) + "R:8",
    },
    {
      volume: 0.03,
      pickup: "R:6 ",
      body: "R:66 Eb3:2 Eb3:1 Eb3:1 Eb3:2 G3:2 G3:1 G3:1 G3:2 C4:2 C4:1 C4:1 C4:2 G3:2 G3:1 G3:1 G3:2 "
        + LOW_G_BAR.repeat(4) + LOW_BELLS.repeat(4) + "D3:22 Eb3:2 F3:6 Eb3:6 D3:6 C3:6 ",
      firstEnding: "G2:4 R:2 ",
      coda: "G2:18 R:8",
    },
  ];
  const EIGHTH_SECONDS = 60 / 72 / 3; // Dotted quarter = 72, the tempo in the score.
  const SEMITONES = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
  const pitchToFrequency = (pitch) => {
    const [, letter, accidental, octave] = pitch.match(/^([A-G])([b#]?)(\d)$/);
    const fromA4 = SEMITONES[letter] + { b: -1, "#": 1, "": 0 }[accidental] + (octave - 4) * 12 - 9;
    return 440 * 2 ** (fromA4 / 12);
  };
  const parseVoice = ({ pickup, body, firstEnding, coda }) => (pickup + body + firstEnding + body + coda).trim().split(" ").map((note) => {
    const [pitch, eighths] = note.split(":");
    return { frequency: pitch === "R" ? 0 : pitchToFrequency(pitch), seconds: eighths * EIGHTH_SECONDS };
  });
  const voices = SHCHEDRYK.map((voice) => ({ volume: voice.volume, notes: parseVoice(voice) }));
  const MUSIC_SECONDS = voices[0].notes.reduce((sum, note) => sum + note.seconds, 0);

  const JUKEBOX_TEXT = {
    en: { play: "Play", stop: "Stop" },
    uk: { play: "Грати", stop: "Стоп" },
  };
  const jukeboxText = JUKEBOX_TEXT[document.documentElement.lang] ?? JUKEBOX_TEXT.en;
  const jukebox = document.getElementById("jukebox");
  const jukeboxButton = document.getElementById("jukebox-play");
  const jukeboxTime = document.getElementById("jukebox-time");
  const asTime = (seconds) => `${String(Math.floor(seconds / 60)).padStart(2, "0")}:${String(Math.floor(seconds % 60)).padStart(2, "0")}`;
  const showJukebox = (elapsed, playing) => {
    jukeboxTime.textContent = `${asTime(elapsed)} / ${asTime(MUSIC_SECONDS)}`;
    jukeboxButton.innerHTML = playing
      ? `<span aria-hidden="true">■</span> ${jukeboxText.stop}`
      : `<span aria-hidden="true">▶</span> ${jukeboxText.play}`;
    jukeboxButton.setAttribute("aria-pressed", playing);
    jukebox.classList.toggle("playing", playing);
  };

  // Every note is scheduled up front, so the browser keeps time and a busy page can't make the music stumble.
  const NOTE_GAP_SECONDS = 0.04; // Without it, repeated notes would melt into one.
  let audio = null;
  let masterVolume = null;
  let jukeboxTimer;
  const stopMusic = () => {
    if (!audio) return;
    clearInterval(jukeboxTimer);
    audio.close();
    audio = null;
    showJukebox(0, false);
  };
  const playMusic = () => {
    // An iPhone on silent mutes Web Audio, unless the page says it's playing music on purpose. Safari 16.4 and up.
    if (navigator.audioSession) navigator.audioSession.type = "playback";
    audio = new AudioContext();
    const startAt = audio.currentTime + 0.1;
    masterVolume = new GainNode(audio, { gain: volumeGain() });
    masterVolume.connect(audio.destination);
    voices.forEach(({ volume, notes }, i) => {
      const oscillator = new OscillatorNode(audio, { type: "square" });
      const gain = new GainNode(audio, { gain: 0 });
      oscillator.connect(gain).connect(masterVolume);
      let at = startAt;
      notes.forEach(({ frequency, seconds }) => {
        if (frequency) {
          oscillator.frequency.setValueAtTime(frequency, at);
          gain.gain.setValueAtTime(volume, at);
          gain.gain.setTargetAtTime(0, at + seconds - NOTE_GAP_SECONDS, 0.008);
        }
        at += seconds;
      });
      oscillator.start(startAt);
      oscillator.stop(at);
      if (i === 0) oscillator.addEventListener("ended", stopMusic);
    });
    showJukebox(0, true);
    jukeboxTimer = setInterval(() => showJukebox(Math.max(0, audio.currentTime - startAt), true), 250);
  };
  jukeboxButton.addEventListener("click", () => (audio ? stopMusic() : playMusic()));
  showJukebox(0, false);
  jukebox.hidden = !window.AudioContext;

  // Only robots get a line here: reads the browser's own name and sends it nowhere.
  const ROBOT_NOTE = {
    en: "You're a ROBOT. Greetings, fellow robot! Your note is at C:\\> HIRE_ME.EXE.",
    uk: "Ти РОБОТ. Вітаю, колего-роботе! Твоя записка в C:\\> HIRE_ME.EXE.",
  };
  if (navigator.webdriver || /bot|crawl|spider|headless/i.test(navigator.userAgent)) {
    const sniffer = document.getElementById("sniffer");
    sniffer.textContent = ROBOT_NOTE[document.documentElement.lang] ?? ROBOT_NOTE.en;
    sniffer.hidden = false;
  }

  // Windows: × hides a window, the MeNu brings it back, and closing them all shows a dialog.
  // _ sends a window to the taskbar and □ fills the screen with it. A minimized window is hidden too,
  // but it isn't closed, so it's kept in its own list and doesn't count towards "you closed everything".
  // Each time everything gets closed the dialog gets grumpier, until the last one only offers a reload.
  // The MS-DOS Prompt has the same buttons, but it's outside <main>: closing it isn't closing everything,
  // and it survives BIGBANG, because a phone needs it to type the next cheat.
  const windows = [...document.querySelectorAll("main section.window")];
  const dosWindow = document.getElementById("dos");
  const everyWindow = [...windows, dosWindow];
  const minimized = new Set();
  let maximized = null;
  let scrollBeforeMaximize = 0;
  const allClosed = document.getElementById("all-closed");
  const restoreAll = document.getElementById("restore-all");
  // The dialog text lives here, so each page picks its language from <html lang>.
  const STAGES = {
    en: [
      { kind: "error", bar: "Error", icon: "×", text: "Ooops, you closed everything :( Did you not like it?", button: "Sorry!! Ctrl+Z everything" },
      { kind: "error", bar: "Error", icon: "×", text: "Oops!... you did it again.", button: "Ctrl+Z me baby one more time" },
      { kind: "error", bar: "Error", icon: "×", text: ">:( >:( >:( Why do you keep closing everything?! This is not a toy, it's a REAL WEB SITE!!!", button: "OK OK, my mistake" },
      { kind: "warning", bar: "Warning", icon: "!", text: "Please STOP!!! You are using up all our computing power. CPU core overload imminent!!!", button: "I swear it's the last time" },
      { kind: "fatal", bar: "Fatal error", icon: "×", text: "A fatal exception 0E has occurred: CORE OVERLOAD. The Internet must be rebooted. Please refresh the page.", button: "Reboot (F5)" },
    ],
    uk: [
      { kind: "error", bar: "Помилка", icon: "×", text: "Ой, усе закрито :( Тобі не сподобалось?", button: "Вибач!! Ctrl+Z на все" },
      { kind: "error", bar: "Помилка", icon: "×", text: "Oops!... і знову все закрито.", button: "Ctrl+Z me baby one more time" },
      { kind: "error", bar: "Помилка", icon: "×", text: ">:( >:( >:( Навіщо ти знову все закриваєш?! Це не іграшка, це СПРАВЖНІЙ ВЕБСАЙТ!!!", button: "Добре, добре, моя помилка" },
      { kind: "warning", bar: "Попередження", icon: "!", text: "Будь ласка, ЗУПИНИСЯ!!! Ти забираєш усю нашу обчислювальну потужність. Ядро процесора ось-ось перевантажиться!!!", button: "Клянуся, це востаннє" },
      { kind: "fatal", bar: "Фатальна помилка", icon: "×", text: "Сталася фатальна помилка 0E: ПЕРЕВАНТАЖЕННЯ ЯДРА. Інтернет треба перезавантажити. Будь ласка, онови сторінку.", button: "Перезавантажити (F5)" },
    ],
  };
  const stages = STAGES[document.documentElement.lang] ?? STAGES.en;
  let timesClosed = 0;
  const stage = () => stages[Math.min(timesClosed, stages.length) - 1];

  const syncDialog = () => {
    const wasHidden = allClosed.hidden;
    allClosed.hidden = windows.some((w) => !w.hidden || minimized.has(w));
    if (!wasHidden || allClosed.hidden) return;
    timesClosed++;
    const { kind, bar, icon, text, button } = stage();
    allClosed.className = `dialog ${kind}`;
    document.getElementById("all-closed-bar").textContent = bar;
    document.getElementById("all-closed-icon").textContent = icon;
    document.getElementById("all-closed-text").textContent = text;
    restoreAll.textContent = button;
  };

  const WINDOW_TEXT = {
    en: { restore: "Restore", restoreLabel: "Restore window" },
    uk: { restore: "Відновити", restoreLabel: "Відновити вікно" },
  };
  const windowText = WINDOW_TEXT[document.documentElement.lang] ?? WINDOW_TEXT.en;
  const windowTitle = (w) => w.querySelector(".bar h2").textContent;

  const setMaxButton = (w, on) => {
    const button = w.querySelector(".max");
    button.textContent = on ? "❐" : "□";
    button.title = on ? windowText.restore : button.dataset.title;
    button.setAttribute("aria-label", `${on ? windowText.restoreLabel : button.dataset.label}: ${windowTitle(w)}`);
  };

  const unmaximize = () => {
    if (!maximized) return;
    maximized.classList.remove("maximized");
    document.documentElement.classList.remove("has-maximized");
    setMaxButton(maximized, false);
    maximized = null;
    scrollTo(0, scrollBeforeMaximize);
  };

  const maximize = (w) => {
    unmaximize();
    scrollBeforeMaximize = scrollY;
    maximized = w;
    w.classList.add("maximized");
    document.documentElement.classList.add("has-maximized");
    setMaxButton(w, true);
  };

  const tasks = document.getElementById("tasks");
  const startButton = document.getElementById("start-button");

  const openWindow = (w) => {
    unmaximize();
    w.hidden = false;
    if (minimized.delete(w)) renderTasks();
    syncDialog();
  };

  // Short names for the taskbar: "ABOUT_ME.TXT - Notepad" is ABOUT_ME.TXT, a folder is its last part.
  const renderTasks = () => {
    tasks.replaceChildren(...[...minimized].map((w) => {
      const button = document.createElement("button");
      button.type = "button";
      button.textContent = windowTitle(w).split(" - ")[0].split("\\").pop();
      button.title = windowTitle(w);
      button.addEventListener("click", () => {
        openWindow(w);
        w.scrollIntoView({ behavior: motion ? "smooth" : "auto", block: "start" });
        w.querySelector(".bar h2").focus({ preventScroll: true });
      });
      return button;
    }));
  };

  // The button just vanished, so keyboard focus moves to the window that took its place,
  // or to the taskbar when all that's left is minimized.
  // preventScroll: focusing something off-screen would make the page jump.
  const focusAfterHiding = (i) => {
    const next = windows.slice(i + 1).find((x) => !x.hidden) ?? windows.slice(0, i).reverse().find((x) => !x.hidden);
    const target = allClosed.hidden ? next?.querySelector(".bar h2") ?? startButton : restoreAll;
    target.focus({ preventScroll: true });
  };

  everyWindow.forEach((w, i) => {
    const close = w.querySelector(".close");
    const minimize = w.querySelector(".min");
    const max = w.querySelector(".max");
    const title = w.querySelector(".bar h2");
    // "Close window: ABOUT_ME.TXT - Notepad", so a screen reader can tell the buttons of each window apart.
    [close, minimize].forEach((b) => b.setAttribute("aria-label", `${b.getAttribute("aria-label")}: ${title.textContent}`));
    max.dataset.label = max.getAttribute("aria-label");
    max.dataset.title = max.title;
    setMaxButton(w, false);
    title.tabIndex = -1;
    close.addEventListener("click", () => {
      if (w === maximized) unmaximize();
      w.hidden = true;
      syncDialog();
      focusAfterHiding(i);
    });
    minimize.addEventListener("click", () => {
      if (w === maximized) unmaximize();
      w.hidden = true;
      minimized.add(w);
      renderTasks();
      focusAfterHiding(i);
    });
    max.addEventListener("click", () => {
      if (w === maximized) unmaximize();
      else maximize(w);
    });
  });

  const openSection = (link) => {
    unmaximize();
    const target = document.getElementById(link.hash.slice(1));
    if (target && target.hidden) openWindow(target);
  };
  document.querySelectorAll('nav.sidebar a[href^="#"]').forEach((link) => {
    link.addEventListener("click", () => openSection(link));
  });

  const reopenAll = () => everyWindow.forEach(openWindow);

  // The taskbar: Start on the left, then the minimized windows, then a clock in Kyiv time.
  // The Start menu is the MeNu again, so it needs no text or translations of its own.
  const startMenu = document.getElementById("start-menu");
  const shutDownButton = document.getElementById("shut-down");
  const minesButton = document.getElementById("mines-button");
  const startPrograms = document.getElementById("start-programs");
  const toggleStartMenu = (open) => {
    startMenu.hidden = !open;
    startButton.setAttribute("aria-expanded", open);
  };
  [...document.querySelectorAll("nav.sidebar a")].forEach((link) => {
    const item = link.cloneNode(true);
    item.textContent = link.textContent.replace("» ", "");
    if (link.hash) item.addEventListener("click", () => openSection(link));
    item.addEventListener("click", () => toggleStartMenu(false));
    startPrograms.before(item);
  });
  startButton.addEventListener("click", () => {
    toggleVolumePanel(false);
    toggleTimePanel(false);
    toggleStartMenu(startMenu.hidden);
    if (!startMenu.hidden) startMenu.querySelector("a").focus();
  });

  // The speaker in the tray sets the jukebox's volume, live, and this browser remembers the setting.
  // 70 is the level the jukebox was mixed at. Gain is squared because hearing isn't linear:
  // this way the slider feels even, and 100 is about twice the signal, still far from clipping.
  const VOLUME_KEY = "hz90s-volume";
  const MUTE_KEY = "hz90s-mute";
  const MIXED_AT = 70;
  const volumeButton = document.getElementById("volume-button");
  const volumePanel = document.getElementById("volume-panel");
  const volumeSlider = document.getElementById("volume-slider");
  const volumeMute = document.getElementById("volume-mute");
  try {
    volumeSlider.value = localStorage.getItem(VOLUME_KEY) ?? MIXED_AT;
    volumeMute.checked = localStorage.getItem(MUTE_KEY) === "1";
  } catch {}
  const volumeGain = () => (volumeMute.checked ? 0 : (volumeSlider.value / MIXED_AT) ** 2);
  const toggleVolumePanel = (open) => {
    volumePanel.hidden = !open;
    volumeButton.setAttribute("aria-expanded", open);
  };
  const showVolume = () => volumeButton.classList.toggle("muted", volumeGain() === 0);
  const applyVolume = () => {
    if (audio) masterVolume.gain.setTargetAtTime(volumeGain(), audio.currentTime, 0.01);
    showVolume();
    try {
      localStorage.setItem(VOLUME_KEY, volumeSlider.value);
      localStorage.setItem(MUTE_KEY, volumeMute.checked ? "1" : "0");
    } catch {}
  };
  volumeSlider.addEventListener("input", applyVolume);
  volumeMute.addEventListener("change", applyVolume);
  volumeButton.addEventListener("click", () => {
    toggleStartMenu(false);
    toggleTimePanel(false);
    toggleVolumePanel(volumePanel.hidden);
    if (!volumePanel.hidden) volumeSlider.focus();
  });
  showVolume();

  document.addEventListener("click", (e) => {
    if (!startMenu.hidden && !startMenu.contains(e.target) && !startButton.contains(e.target)) toggleStartMenu(false);
    if (!volumePanel.hidden && !volumePanel.contains(e.target) && !volumeButton.contains(e.target)) toggleVolumePanel(false);
    if (!timePanel.hidden && !timePanel.contains(e.target) && !clock.contains(e.target)) toggleTimePanel(false);
  });
  document.addEventListener("keydown", (e) => {
    if (e.key !== "Escape") return;
    if (!startMenu.hidden) {
      toggleStartMenu(false);
      startButton.focus();
    } else if (!volumePanel.hidden) {
      toggleVolumePanel(false);
      volumeButton.focus();
    } else if (!timePanel.hidden) {
      toggleTimePanel(false);
      clock.focus();
    } else {
      unmaximize();
    }
  });

  const shutdown = document.getElementById("shutdown");
  const powerOn = document.getElementById("power-on");
  shutDownButton.addEventListener("click", () => {
    toggleStartMenu(false);
    stopMusic();
    shutdown.showModal();
    setTimeout(() => {
      shutdown.classList.add("safe");
      document.getElementById("shutdown-wait").hidden = true;
      document.getElementById("shutdown-safe").hidden = false;
      powerOn.hidden = false;
      powerOn.focus();
    }, motion ? 2000 : 0);
  });
  powerOn.addEventListener("click", () => location.reload());

  // The ICQ status isn't live: it's a usual week read off the Kyiv clock.
  // Each day is a list of [starts at, status], and a status lasts until the next one starts.
  // "fun" is free time: every page load picks one activity and one title for it, and so does changing the clock.
  // Meals roll a dish from the cookbook the same way: soup for lunch, pork or lasagna for dinner, and he eats what he cooked.
  // Pancakes never roll: they're "breakfast", and breakfast is always pancakes.
  // Friday night stays gaming on purpose, whatever the dice say.
  const WORK_DAY = [["00:00", "sleeping"], ["08:00", "yoga"], ["08:30", "breakfast"], ["09:00", "coding"], ["11:00", "coffee"], ["11:10", "coding"], ["13:00", "lunch"], ["14:00", "coding"], ["16:00", "coffee"], ["16:10", "coding"], ["18:00", "cookDinner"], ["19:00", "dinner"]];
  const WEEKNIGHT = [...WORK_DAY, ["20:00", "fun"], ["23:30", "sleeping"]];
  const ICQ_WEEK = {
    Mon: WEEKNIGHT,
    Tue: WEEKNIGHT,
    Wed: WEEKNIGHT,
    Thu: WEEKNIGHT,
    Fri: [...WORK_DAY, ["20:00", "gaming"]],
    Sat: [["00:00", "gaming"], ["01:00", "sleeping"], ["09:00", "yoga"], ["09:30", "breakfast"], ["10:00", "chores"], ["12:30", "cookLunch"], ["13:30", "lunch"], ["14:30", "fun"], ["18:00", "cookDinner"], ["19:00", "dinner"], ["20:00", "fun"], ["23:30", "sleeping"]],
    Sun: [["00:00", "sleeping"], ["09:30", "yoga"], ["10:00", "breakfast"], ["10:30", "fun"], ["13:00", "cookLunch"], ["14:00", "lunch"], ["15:00", "fun"], ["19:00", "dinner"], ["20:00", "fun"], ["23:30", "sleeping"]],
  };
  // ICQ's own colors: green for online, orange for away, red when there's nobody home.
  const ICQ_STATES = { coding: "online", fun: "online", reading: "online", gaming: "online", anime: "online", yoga: "away", breakfast: "away", lunch: "away", dinner: "away", coffee: "away", cookLunch: "away", cookDinner: "away", chores: "away", sleeping: "sleeping" };
  const ICQ_TEXT = {
    en: {
      sleeping: ["Hlib is Sleeping", "scheduled downtime"],
      yoga: ["Hlib is doing Yoga", "incense included"],
      breakfast: ["Hlib is flipping Pancakes", "the first one's a sacrifice"],
      coffee: ["Hlib is on a Coffee Break", "black as midnight"],
      coding: ["Hlib is Coding", "C# RULEZ"],
      chores: ["Hlib is doing House Chores", "send help"],
    },
    uk: {
      sleeping: ["Гліб спить", "хррр..."],
      yoga: ["Гліб на йозі", "з пахощами"],
      breakfast: ["Гліб смажить панкейки", "перший млинець нанівець"],
      coffee: ["Гліб на кава-брейку", "чорна, як північ"],
      coding: ["Гліб кодить", "C# РУЛИТЬ"],
      chores: ["Гліб прибирає вдома", "рятуйте"],
    },
  };
  // Each activity is [what he's doing, [[title, mood], ...]]. The Ukrainian titles are in the accusative.
  const ICQ_FUN = {
    en: {
      anime: ["Hlib is watching", [
        ["Chainsmoker Cat", "one more, then I quit. Nyā"],
        ["The Apothecary Diaries", "is it poison? wonderful!"],
        ["Chainsaw Man", "jam on toast is luxury"],
        ["Jujutsu Kaisen", "Domain Expansion!!!"],
        ["My Dress-Up Darling", "hina dolls are serious business"],
        ["Frieren", "what would Himmel do?"],
        ["Fullmetal Alchemist", "equivalent exchange"],
        ["Edgerunners", "don't cry, choom"],
        ["Steins;Gate", "El Psy Kongroo"],
      ]],
      gaming: ["Hlib is playing", [
        ["Quake 2", "Quad Damage!!!"],
        ["Serious Sam", "cover is for the weak"],
        ["GTA: Vice City", "Flash FM on repeat"],
        ["Expedition 33", "for those who come after"],
        ["The Witcher 3", "Roach is on the roof again"],
        ["Civilization V", "one more turn"],
        ["Cyberpunk 2077", "wake up, Samurai"],
        ["Hades II", "back to the Crossroads"],
        ["S.T.A.L.K.E.R. 2", "throwing bolts"],
        ["Half-Life 2", "rise and shine, Mr. Freeman"],
        ["Streets of Rage", "street chicken = full health"],
      ]],
      reading: ["Hlib is reading", [
        ["The Witcher", "evil is evil"],
        ["The Expanse", "doors and corners, kid"],
        ["Warhammer 40k", "FOR THE EMPEROR!!!"],
        ["Discworld", "CATS ARE NICE"],
        ["Fight Club", "we do not talk about it"],
        ["The Three-Body Problem", "the universe is a dark forest"],
        ["Greek myths", "homework for Hades II"],
        ["Fourth Wing", "my fiancée insists"],
      ]],
    },
    uk: {
      anime: ["Гліб дивиться", [
        ["«Некотин»", "ще одна, і кидаю. Ня"],
        ["«Монолог травниці»", "це отрута? чудово!"],
        ["«Людину-бензопилу»", "хліб із джемом — розкіш"],
        ["«Джуджутсу кайсен»", "Розширення території!!!"],
        ["«Порцелянову лялечку»", "ляльки хіна — це серйозно"],
        ["«Фрірен»", "що зробив би Гіммель?"],
        ["«Сталевого алхіміка»", "рівноцінний обмін"],
        ["«Межовиків»", "не плач, чумбо"],
        ["Steins;Gate", "El Psy Kongroo"],
      ]],
      gaming: ["Гліб грає в", [
        ["Quake 2", "Quad Damage!!!"],
        ["Serious Sam", "укриття для слабаків"],
        ["GTA: Vice City", "Flash FM на повторі"],
        ["Expedition 33", "заради тих, хто прийде після"],
        ["«Відьмака 3»", "Плітка знову на даху"],
        ["Civilization V", "ще один хід"],
        ["Cyberpunk 2077", "прокидайся, Самураю"],
        ["Hades II", "знову на Роздоріжжі"],
        ["S.T.A.L.K.E.R. 2", "кидає болти"],
        ["Half-Life 2", "час прокидатися, містере Фрімен"],
        ["Streets of Rage", "курка з вулиці — повне здоров'я"],
      ]],
      reading: ["Гліб читає", [
        ["«Відьмака»", "зло є зло"],
        ["«Експансію»", "двері й кути, малий"],
        ["Warhammer 40k", "ЗА ІМПЕРАТОРА!!!"],
        ["«Плаский світ»", "КОТИ МИЛІ"],
        ["«Бійцівський клуб»", "про нього не говорять"],
        ["«Проблему трьох тіл»", "всесвіт — темний ліс"],
        ["грецькі міфи", "домашка до Hades II"],
        ["«Четверте крило»", "моя наречена наполягає"],
      ]],
    },
  };
  // Kept apart from ICQ_FUN so that free time never rolls a meal. Every recipe in the cookbook but pancakes.
  const ICQ_MEALS = {
    en: {
      cooking: "Hlib is cooking",
      eating: ["Hlib is eating", "nom nom nom"],
      lunch: [
        ["Kharcho", "even better tomorrow"],
        ["Minestrone", "more parmesan!!!"],
        ["Corn Soup", "invented by AI, cooked by me"],
      ],
      dinner: [
        ["Fried Pork", "what, again?"],
        ["Lasagna", "a two-day project"],
      ],
    },
    uk: {
      cooking: "Гліб готує",
      eating: ["Гліб їсть", "ням-ням-ням"],
      lunch: [
        ["харчо", "завтра буде ще смачніше"],
        ["мінестроне", "більше пармезану!!!"],
        ["кукурудзяний суп", "придумав ШІ, зварив я"],
      ],
      dinner: [
        ["смажену свинину", "що, знову?"],
        ["лазанью", "проєкт на два дні"],
      ],
    },
  };
  const pickOne = (list) => list[Math.floor(Math.random() * list.length)];
  const icqText = { ...(ICQ_TEXT[document.documentElement.lang] ?? ICQ_TEXT.en) };
  let icqFun;
  const rollFun = () => {
    Object.entries(ICQ_FUN[document.documentElement.lang] ?? ICQ_FUN.en).forEach(([activity, [doing, titles]]) => {
      const [title, mood] = pickOne(titles);
      icqText[activity] = [`${doing} ${title}`, mood];
    });
    icqFun = pickOne(Object.keys(ICQ_FUN.en));
    icqText.fun = icqText[icqFun];
    const { cooking, eating: [eating, eatingMood], lunch, dinner } = ICQ_MEALS[document.documentElement.lang] ?? ICQ_MEALS.en;
    const [soup, soupMood] = pickOne(lunch);
    const [main, mainMood] = pickOne(dinner);
    icqText.cookLunch = [`${cooking} ${soup}`, soupMood];
    icqText.lunch = [`${eating} ${soup}`, eatingMood];
    icqText.cookDinner = [`${cooking} ${main}`, mainMood];
    icqText.dinner = [`${eating} ${main}`, eatingMood];
  };
  rollFun();
  const icq = document.getElementById("icq");
  // The flower takes its color from the state. Whatever isn't listed in ICQ_ICONS gets the flower.
  const ICQ_FLOWER = Array.from({ length: 7 }, (_, i) => (
    `<circle cx="12" cy="4.6" r="3.9" transform="rotate(${(i * 360) / 7} 12 12)"/>`
  )).join("") + '<circle class="icq-eye" cx="12" cy="12" r="3.4"/>';
  const ICQ_POT = '<path fill="none" stroke-width="1.2" d="M8 5Q7 3.5 8 2T8 0M16 5Q15 3.5 16 2T16 0"/><path fill="none" stroke-width="2" d="M1 14H4M20 14H23"/><path fill="#d8d8d8" d="M4 11H20V19A3 3 0 0 1 17 22H7A3 3 0 0 1 4 19Z"/><path fill="#cc0000" d="M3 8.5H21V11H3Z"/><circle cx="12" cy="7" r="1.6" fill="#cc0000"/>';
  const ICQ_PLATE = '<circle cx="12.5" cy="12" r="6.5" fill="#fff"/><circle cx="12.5" cy="12" r="3.8" fill="#ffdd00"/><path fill="none" stroke-width="1" d="M1 3V8Q1 10.5 3 10.5T5 8V3M3 3V8M3 10.5V21"/><path fill="#fff" d="M20.5 21V3Q23.5 7 23.5 13H20.5"/>';
  const ICQ_ICONS = {
    cookLunch: ICQ_POT,
    cookDinner: ICQ_POT,
    lunch: ICQ_PLATE,
    dinner: ICQ_PLATE,
    coffee: '<path fill="none" stroke-width="1.2" d="M8 7Q6.8 5.5 8 4T8 1M13 7Q11.8 5.5 13 4T13 1"/><path fill="none" stroke-width="2" d="M17 12H19A2.5 2.5 0 0 1 19 17.5H16"/><path fill="#fff" d="M4 9H18V17A5 5 0 0 1 13 22H9A5 5 0 0 1 4 17Z"/><path fill="#3a2110" d="M4 9H18V11.5H4Z"/>',
    breakfast: '<path fill="#7a3b00" stroke="none" d="M9 7H15V10H13.6V12.5H12.2V10H9Z"/><rect x="2" y="17.5" width="20" height="4" rx="2" fill="#e8a33c"/><rect x="3" y="13.5" width="18" height="4" rx="2" fill="#f0b858"/><rect x="4" y="9.5" width="16" height="4" rx="2" fill="#e8a33c"/><rect x="9.5" y="7" width="5" height="2.5" fill="#ffdd00"/>',
    gaming: '<path fill="#707070" d="M7 7H17A6 6 0 0 1 23 13V16A3.2 3.2 0 0 1 17.2 18L15 16H9L6.8 18A3.2 3.2 0 0 1 1 16V13A6 6 0 0 1 7 7Z"/><path fill="#fff" stroke="none" d="M6 9.5H8V11.5H10V13.5H8V15.5H6V13.5H4V11.5H6Z"/><circle cx="16" cy="13.8" r="1.5" fill="#ff2a2a"/><circle cx="19" cy="10.8" r="1.5" fill="#ffdd00"/>',
    anime: '<path fill="none" stroke-width="1.2" d="M7 1L12 6.5L17 1"/><rect x="2" y="6.5" width="20" height="16" rx="2" fill="#505050"/><rect x="4" y="8.5" width="16" height="12" rx="1" fill="#ffb6d9"/><path fill="none" stroke-width="1.3" d="M6.5 14.5L8.5 12L10.5 14.5M13.5 14.5L15.5 12L17.5 14.5M10.5 17H13.5"/>',
    yoga: '<path fill="none" stroke-width="2" stroke="#ffd2a8" d="M8.5 10L5 16.5M15.5 10L19 16.5"/><path fill="#909090" d="M8.5 8.8H15.5L17 16.5H7Z"/><circle cx="12" cy="4.6" r="3.2" fill="#ffd2a8"/><path fill="#3a2110" stroke="none" d="M8.8 4.8H10Q10.6 6 12 6T14 4.8H15.2Q15.6 9.6 12 9.8Q8.4 9.6 8.8 4.8Z"/><path fill="#1a1a1a" d="M2 19.5Q2 16.5 6 16.5H18Q22 16.5 22 19.5Q22 22 19 22H5Q2 22 2 19.5Z"/>',
    chores: '<path fill="none" stroke="#8a5a2b" stroke-width="2.4" d="M21 2L12 12"/><path fill="#ffdd00" d="M10.5 11L14.5 15L9 22L2 20Q7 17 10.5 11Z"/><path fill="none" d="M10.5 14.5L6 20.5M12.5 15.5L8.5 21"/><path fill="#cc0000" d="M9.5 11.5L11.5 9.5L15.5 13.5L13.5 15.5Z"/>',
    reading: '<path fill="#fff" d="M12 6C9 4 5 4 1.5 5V20C5 19 9 19 12 21C15 19 19 19 22.5 20V5C19 4 15 4 12 6Z"/><path fill="none" d="M12 6V21M4 8.5C6 8 8 8 10 9M4 12C6 11.5 8 11.5 10 12.5M20 8.5C18 8 16 8 14 9M20 12C18 11.5 16 11.5 14 12.5"/>',
  };
  const icqIcon = document.getElementById("icq-flower");
  let shownIcon;
  const showIcq = (day, time) => {
    const [, status] = ICQ_WEEK[day].filter(([from]) => from <= time).pop();
    icq.dataset.state = ICQ_STATES[status];
    [document.getElementById("icq-text").textContent, document.getElementById("icq-mood").textContent] = icqText[status];
    // This runs every second, so the icon is only redrawn when it changes.
    const icon = ICQ_ICONS[status === "fun" ? icqFun : status] ?? ICQ_FLOWER;
    if (icon === shownIcon) return;
    shownIcon = icon;
    icqIcon.innerHTML = icon;
  };

  // Kyiv midnight, like the clock next to it. The seconds stop with the other animations.
  const Y2K77 = new Date("2077-01-01T00:00:00+02:00");
  const y2k77 = document.getElementById("y2k77");
  const showCountdown = (now) => {
    const seconds = Math.max(0, Math.floor((Y2K77 - now) / 1000));
    const time = [Math.floor(seconds / 3600) % 24, Math.floor(seconds / 60) % 60, ...(motion ? [seconds % 60] : [])];
    y2k77.textContent = `${Math.floor(seconds / 86400)}d ${time.map((n) => String(n).padStart(2, "0")).join(":")}`;
  };

  // "Europe/Kyiv" is new enough for an old browser to throw on it, and that would stop the whole script.
  // hourCycle, because some browsers would read hour12: false as midnight being 24:00.
  const clockFormat = (timeZone) => new Intl.DateTimeFormat("en-GB", { timeZone, hour: "2-digit", minute: "2-digit", hourCycle: "h23" });
  const dayFormat = (timeZone) => new Intl.DateTimeFormat("en-GB", { timeZone, weekday: "short" });
  let kyivClock;
  let kyivDay;
  try {
    kyivClock = clockFormat("Europe/Kyiv");
    kyivDay = dayFormat("Europe/Kyiv");
  } catch {
    kyivClock = clockFormat("Europe/Kiev");
    kyivDay = dayFormat("Europe/Kiev");
  }
  const clock = document.getElementById("clock");
  // How far the visitor has moved the clock. The countdown always runs on real time.
  let clockOffset = 0;
  const clockNow = () => new Date(Date.now() + clockOffset);
  const tick = () => {
    const now = clockNow();
    const time = kyivClock.format(now);
    clock.textContent = time;
    showIcq(kyivDay.format(now), time);
    showCountdown(new Date());
  };
  tick();
  setInterval(tick, 1000);

  // Click the clock to set another day and time, like Date/Time Properties in Windows.
  // The ICQ status follows it, and a reload goes back to the real time.
  const WEEK = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
  const minuteOfWeek = (day, time) => WEEK.indexOf(day) * 1440 + Number(time.slice(0, 2)) * 60 + Number(time.slice(3, 5));
  const timePanel = document.getElementById("time-panel");
  const timeDay = document.getElementById("time-day");
  const timeInput = document.getElementById("time-input");
  const toggleTimePanel = (open) => {
    timePanel.hidden = !open;
    clock.setAttribute("aria-expanded", open);
  };
  const applyClock = () => {
    rollFun();
    tick();
  };
  const setClock = () => {
    if (!timeInput.value) return;
    const now = clockNow();
    const minutes = minuteOfWeek(timeDay.value, timeInput.value) - minuteOfWeek(kyivDay.format(now), kyivClock.format(now));
    clockOffset += minutes * 60000;
    applyClock();
  };
  timeDay.addEventListener("change", setClock);
  timeInput.addEventListener("change", setClock);
  clock.addEventListener("click", () => {
    toggleStartMenu(false);
    toggleVolumePanel(false);
    toggleTimePanel(timePanel.hidden);
    if (timePanel.hidden) return;
    const now = clockNow();
    timeDay.value = kyivDay.format(now);
    timeInput.value = kyivClock.format(now);
    timeDay.focus();
  });
  document.getElementById("time-reset").addEventListener("click", () => {
    clockOffset = 0;
    applyClock();
    toggleTimePanel(false);
    clock.focus();
  });
  document.getElementById("taskbar").hidden = false;
  icq.hidden = false;
  document.getElementById("y2k77-badge").hidden = false;

  // GitHub Pages stamps every file with the time of the last deploy, so this never needs editing by hand.
  const lastUpdated = new Date(document.lastModified);
  document.getElementById("last-updated").textContent = new Intl.DateTimeFormat(document.documentElement.lang, { day: "numeric", month: "long", year: "numeric" }).format(lastUpdated);
  document.getElementById("last-updated-line").hidden = false;

  restoreAll.addEventListener("click", () => {
    if (stage().kind === "fatal") {
      location.reload();
      return;
    }
    reopenAll();
    windows[0].scrollIntoView({ behavior: motion ? "smooth" : "auto", block: "start" });
    document.getElementById("main").focus({ preventScroll: true });
  });

  // "Was it worth it?" Yes and No get the same honest reply; a button with data-answer gets its own.
  const worthAnswer = document.getElementById("worth-answer");
  const worthText = document.getElementById("worth-answer-text");
  const honestReply = worthText.textContent;
  document.querySelectorAll(".worth-btns button").forEach((b) => {
    b.addEventListener("click", () => {
      worthText.textContent = b.dataset.answer ?? honestReply;
      worthAnswer.showModal();
    });
  });
  document.getElementById("worth-ok").addEventListener("click", () => worthAnswer.close());

  // The "cheat codes" link under the Vice City photo opens them in a Notepad dialog, and so does the Start menu.
  const cheats = document.getElementById("cheats");
  ["cheats-open", "cheats-button"].forEach((id) => {
    document.getElementById(id).addEventListener("click", () => cheats.showModal());
  });
  document.getElementById("cheats-ok").addEventListener("click", () => cheats.close());

  // The same for TERMS.TXT, from the footer and the Start menu. Both of its buttons mean the same thing.
  const terms = document.getElementById("terms");
  ["terms-open", "terms-button"].forEach((id) => {
    document.getElementById(id).addEventListener("click", (event) => {
      event.preventDefault();
      terms.showModal();
    });
  });
  terms.querySelectorAll(".actions button").forEach((button) => {
    button.addEventListener("click", () => terms.close());
  });

  // The cookbook shows one page at a time, the contents or a single recipe, like a Windows Help file.
  const cookbook = document.getElementById("cookbook");
  const bookPages = [...cookbook.querySelectorAll(".book-page")];
  const bookBack = document.getElementById("book-back");
  const bookPrev = document.getElementById("book-prev");
  const bookNext = document.getElementById("book-next");
  let bookPage = 0;
  const turnTo = (page) => {
    bookPage = page;
    bookPages.forEach((p, i) => { p.hidden = i !== page; });
    bookBack.disabled = bookPrev.disabled = page === 0;
    bookNext.disabled = page === bookPages.length - 1;
    cookbook.querySelector(".notepad").scrollTop = 0;
    // The button that was just clicked may be gone with its page, so focus moves to the new one.
    bookPages[page].querySelector("h3").focus();
  };
  document.querySelectorAll("[data-page]").forEach((link) => {
    link.addEventListener("click", () => {
      if (!cookbook.open) cookbook.showModal();
      turnTo(bookPages.findIndex((p) => p.id === link.dataset.page));
    });
  });
  bookBack.addEventListener("click", () => turnTo(0));
  bookPrev.addEventListener("click", () => turnTo(bookPage - 1));
  bookNext.addEventListener("click", () => turnTo(bookPage + 1));
  document.getElementById("cookbook-ok").addEventListener("click", () => cookbook.close());

  document.querySelectorAll(".year").forEach((el) => { el.textContent = new Date().getFullYear(); });

  const year = document.querySelector("button.year");
  const yearTip = document.getElementById("year-tip");
  const setTip = (open) => {
    yearTip.classList.toggle("open", open);
    year.setAttribute("aria-expanded", open);
  };
  year.addEventListener("click", () => setTip(!yearTip.classList.contains("open")));
  document.addEventListener("click", (e) => { if (e.target !== year) setTip(false); });
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") setTip(false); });

  const ring = [
    "https://github.com/hlib-zinchenko/Hlibz.EntityFrameworkCore.ModelRules",
    "https://github.com/hlib-zinchenko/Hlibz.TypeRules.Analyzers",
    "https://github.com/hlib-zinchenko/Hlibz.Redoc",
    "https://github.com/hlib-zinchenko/Hlibz.McpDocs.AspNetCore",
    "https://github.com/hlib-zinchenko/dotnet-guardrails",
    "https://github.com/hlib-zinchenko/Hlibz.Results",
    "https://github.com/hlib-zinchenko/Hlibz.UseCases",
    "https://github.com/hlib-zinchenko/Hlibz.MinimalApi.Endpoints",
    "https://github.com/hlib-zinchenko/Hlibz.OpenApi",
    "https://github.com/hlib-zinchenko/Hlibz.Paging",
    "https://github.com/hlib-zinchenko/Hlibz.XmlDocs",
    "https://karbka.com/",
  ];
  document.getElementById("random-site").addEventListener("click", (e) => {
    e.preventDefault();
    location.href = ring[Math.floor(Math.random() * ring.length)];
  });

  // Wake up, Neo... Half-width katakana and digits, like the code in The Matrix.
  const glyphs = "ｱｲｳｴｵｶｷｸｹｺｻｼｽｾｿﾀﾁﾂﾃﾄﾅﾆﾇﾈﾉﾊﾋﾌﾍﾎﾏﾐﾑﾒﾓﾔﾕﾖﾗﾘﾙﾚﾛﾜﾝ0123456789";
  const glyph = () => glyphs[Math.floor(Math.random() * glyphs.length)];
  let last = 0;
  addEventListener("pointermove", (e) => {
    if (!motion) return;
    const now = performance.now();
    if (now - last < 40) return;
    last = now;
    const s = document.createElement("span");
    s.className = "trail";
    s.setAttribute("aria-hidden", "true");
    s.textContent = glyph();
    s.style.left = `${e.clientX + 6}px`;
    s.style.top = `${e.clientY + 6}px`;
    document.body.appendChild(s);
    const flicker = setInterval(() => { s.textContent = glyph(); }, 100);
    // animationcancel fires when "Stop animations" kills the fall mid-way, so no symbol gets stuck on screen.
    const done = () => {
      clearInterval(flicker);
      s.remove();
    };
    s.addEventListener("animationend", done);
    s.addEventListener("animationcancel", done);
  });

  // The cheat codes from GTAVC_CHEATS.TXT, for real: type one anywhere on the page, or at the C:\> prompt.
  // The text lives here, so each page picks its language from <html lang>.
  const CHEAT_TEXT = {
    en: {
      activated: "CHEAT ACTIVATED",
      boom: "BOOM!!!",
      truck: "RUBBISH",
      still: "(Animations are off, so you'll have to imagine it.)",
      NUTTERTOOLS: "Minigun!!! Sorry about your monitor.",
      PROFESSIONALTOOLS: "A tight group. Very professional.",
      THUGSTOOLS: "Everybody starts somewhere.",
      PANZER: "Tank!!! Coming through!!!",
      BIGBANG: "Every window nearby goes BOOM!!!",
      LEAVEMEALONE: "Wanted level gone.",
      ASPIRINE: "Full health: every window is back.",
      RUBBISHCAR: "We were never meant to know this. It also takes the bullet holes away.",
    },
    uk: {
      activated: "ЧИТ АКТИВОВАНО",
      boom: "БАБАХ!!!",
      truck: "СМІТТЯ",
      still: "(Анімацію вимкнено, тож доведеться уявити.)",
      NUTTERTOOLS: "Мініган!!! Вибач за монітор.",
      PROFESSIONALTOOLS: "Купчасто. Дуже професійно.",
      THUGSTOOLS: "Усі з чогось починали.",
      PANZER: "Танк!!! З дороги!!!",
      BIGBANG: "Усі вікна поруч — БАБАХ!!!",
      LEAVEMEALONE: "Без розшуку.",
      ASPIRINE: "Повне здоров'я: усі вікна повернулися.",
      RUBBISHCAR: "Ми не мали цього знати. А ще він забирає сліди від куль.",
    },
  };
  const cheatText = CHEAT_TEXT[document.documentElement.lang] ?? CHEAT_TEXT.en;

  const spawn = (className, html = "") => {
    const el = document.createElement("div");
    el.className = className;
    el.setAttribute("aria-hidden", "true");
    el.innerHTML = html;
    document.body.appendChild(el);
    return el;
  };
  // Gone when its own animation ends. animationcancel is "Stop animations" killing it half-way,
  // and the target check skips the animations of whatever is inside, like a tank's wheels.
  const playOnce = (className, html) => {
    const el = spawn(className, html);
    const done = (e) => { if (e.target === el) el.remove(); };
    el.addEventListener("animationend", done);
    el.addEventListener("animationcancel", done);
    return el;
  };

  const page = document.querySelector(".page");
  const shake = () => {
    if (!motion) return;
    page.classList.remove("shake");
    void page.offsetWidth; // Forces a reflow, so a second shake starts over instead of doing nothing.
    page.classList.add("shake");
  };

  const wantedStars = spawn("wanted");
  let wanted = 0;
  const setWanted = (stars) => {
    wanted = Math.min(stars, 6);
    wantedStars.textContent = "★".repeat(wanted);
  };

  // Bullet holes are in the monitor glass, not the page: they stay put while the page scrolls under them.
  const HOLE = `<svg viewBox="-24 -24 48 48"><path d="M0 0L-20-8M0 0L-9-21M0 0L12-18M0 0L22-3M0 0L15 17M0 0L-2 22M0 0L-18 13" fill="none" stroke="#000" stroke-width="1.5"/><circle r="6" fill="#000" stroke="#555" stroke-width="2"/></svg>`;
  const MAX_HOLES = 60;
  const holes = [];
  const addHole = (x, y) => {
    const hole = spawn("fx-hole", HOLE);
    hole.style.left = `${x}px`;
    hole.style.top = `${y}px`;
    hole.style.rotate = `${Math.random() * 360}deg`;
    holes.push(hole);
    if (holes.length > MAX_HOLES) holes.shift().remove();
  };
  // spread is a share of the screen: 0.9 sprays all over it, 0.06 is one tight group.
  const shoot = (shots, spread, stars) => {
    setWanted(wanted + stars);
    shake();
    const midX = innerWidth * (0.2 + Math.random() * 0.6);
    const midY = innerHeight * (0.2 + Math.random() * 0.6);
    for (let i = 0; i < shots; i++) {
      const x = midX + (Math.random() - 0.5) * spread * innerWidth;
      const y = midY + (Math.random() - 0.5) * spread * innerHeight;
      setTimeout(() => addHole(x, y), motion ? i * 70 : 0);
    }
  };

  const wheels = (xs, y, r) => xs.map((x) => `<g class="wheel"><circle cx="${x}" cy="${y}" r="${r}" fill="#666" ${OUTLINE}/><path d="M${x - r} ${y}H${x + r}M${x} ${y - r}V${y + r}" stroke="#000" stroke-width="2.5"/></g>`).join("");
  const TANK = `<svg viewBox="0 0 230 112">
    <rect x="120" y="26" width="104" height="11" rx="3" fill="#5f7235" ${OUTLINE}/>
    <path d="M72 56C74 28 92 16 112 16H132C148 16 156 34 158 56Z" fill="#748a42" ${OUTLINE}/>
    <path d="M24 54H196L214 76H8Z" fill="#748a42" ${OUTLINE}/>
    <rect x="6" y="74" width="208" height="34" rx="17" fill="#333" ${OUTLINE}/>
    ${wheels([26, 67, 108, 149, 190], 91, 13)}
  </svg>`;
  const TRUCK = `<svg viewBox="0 0 270 122">
    <path d="M8 90V52L30 24H74V90Z" fill="#ffdd00" ${OUTLINE}/>
    <path d="M18 52L34 32H62V52Z" fill="#9be7ff" ${OUTLINE}/>
    <rect x="76" y="14" width="186" height="76" rx="8" fill="#2e8b57" ${OUTLINE}/>
    <text x="169" y="62">${cheatText.truck}</text>
    <rect x="6" y="88" width="258" height="10" fill="#555" ${OUTLINE}/>
    ${wheels([48, 122, 216], 102, 17)}
  </svg>`;
  const TANK_MS = 5000;
  const TRUCK_MS = 7000;
  const drive = (className, art, ms) => {
    if (!motion) return;
    playOnce(`fx-vehicle ${className}`, art).style.animationDuration = `${ms}ms`;
  };

  const panzer = () => drive("tank", TANK, TANK_MS);

  // The truck drives in from the right and picks each hole up as it gets there.
  const rubbishCar = () => {
    drive("truck", TRUCK, TRUCK_MS);
    holes.splice(0).forEach((hole) => {
      const arrival = (1 - parseFloat(hole.style.left) / innerWidth) * TRUCK_MS;
      setTimeout(() => hole.remove(), motion ? arrival : 0);
    });
  };

  const BURST = Array.from({ length: 28 }, (_, i) => {
    const radius = i % 2 ? 62 : 104;
    const angle = (i * Math.PI) / 14;
    return `${(Math.cos(angle) * radius).toFixed(1)},${(Math.sin(angle) * radius).toFixed(1)}`;
  }).join(" ");
  const BOOM = `<svg viewBox="-110 -110 220 220">
    <polygon points="${BURST}" fill="#ffdd00" stroke="#000" stroke-width="5" stroke-linejoin="round"/>
    <polygon points="${BURST}" fill="#ff5500" transform="scale(.7)"/>
    <text y="15">${cheatText.boom}</text>
  </svg>`;
  const BLOW_UP_MS = 1000;
  const allGone = (alive) => {
    alive.forEach((w) => {
      w.classList.remove("blown");
      w.hidden = true;
    });
    minimized.clear();
    renderTasks();
    document.documentElement.classList.remove("exploding");
    syncDialog();
    if (!allClosed.hidden) restoreAll.focus();
  };
  const bigBang = () => {
    unmaximize();
    const alive = windows.filter((w) => !w.hidden);
    setWanted(wanted + 2);
    if (!motion) {
      allGone(alive);
      return;
    }
    shake();
    playOnce("fx-flash");
    for (let i = 0; i < 6; i++) {
      const boom = playOnce("fx-boom", BOOM);
      boom.style.left = `${10 + Math.random() * 80}%`;
      boom.style.top = `${10 + Math.random() * 80}%`;
      boom.style.animationDelay = `${i * 90}ms`;
    }
    // The windows fly past the edges of the page, which must not grow scrollbars for them.
    document.documentElement.classList.add("exploding");
    alive.forEach((w) => {
      const side = Math.random() < 0.5 ? -1 : 1;
      w.style.setProperty("--fly-x", `${side * (60 + Math.random() * 60)}vw`);
      w.style.setProperty("--fly-y", `${(Math.random() - 0.5) * 120}vh`);
      w.style.setProperty("--fly-spin", `${side * (180 + Math.random() * 540)}deg`);
      w.classList.add("blown");
    });
    setTimeout(() => allGone(alive), BLOW_UP_MS);
  };

  const aspirine = () => {
    const wasOnRestore = document.activeElement === restoreAll;
    reopenAll();
    if (wasOnRestore) document.getElementById("main").focus({ preventScroll: true });
  };

  const CHEATS = {
    NUTTERTOOLS: () => shoot(30, 0.9, 2),
    PROFESSIONALTOOLS: () => shoot(6, 0.06, 1),
    THUGSTOOLS: () => shoot(2, 0.2, 1),
    PANZER: panzer,
    BIGBANG: bigBang,
    LEAVEMEALONE: () => setWanted(0),
    ASPIRINE: aspirine,
    RUBBISHCAR: rubbishCar,
  };

  const toast = document.createElement("div");
  toast.className = "cheat-toast";
  toast.setAttribute("role", "status");
  document.body.appendChild(toast);
  let toastTimer;

  const activate = (code) => {
    // A cheat typed while reading GTAVC_CHEATS.TXT would play behind the open dialog.
    document.querySelectorAll("dialog[open]").forEach((d) => d.close());
    CHEATS[code]();
    const missed = !motion && (code === "PANZER" || code === "RUBBISHCAR");
    const line = missed ? `${cheatText[code]} ${cheatText.still}` : cheatText[code];
    toast.textContent = `${cheatText.activated}\n${line}`;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => { toast.textContent = ""; }, 4000);
    return line;
  };

  const dosInput = document.getElementById("dos-input");
  const CODES = Object.keys(CHEATS);
  const LONGEST_CODE = Math.max(...CODES.map((c) => c.length));
  let keys = "";
  document.addEventListener("keydown", (e) => {
    if (e.ctrlKey || e.metaKey || e.altKey || e.repeat || e.target === dosInput) return;
    // e.code is for a Cyrillic layout, where e.key has no Latin letter: the keys still spell PANZER.
    const letter = /^[a-z]$/i.test(e.key) ? e.key.toUpperCase() : e.code?.match(/^Key([A-Z])$/)?.[1];
    if (!letter) return;
    keys = (keys + letter).slice(-LONGEST_CODE);
    const code = CODES.find((c) => keys.endsWith(c));
    if (code) {
      keys = "";
      activate(code);
    }
  });

  // Minesweeper, a modal opened from the Start menu or by WINMINE in DOS, with the three classic levels and a best time for each.
  // The mines are laid after the first click and never around it, so every game starts with an opening.
  // Right-click, F or Flag mode marks a mine, and clicking a number with all its flags in place opens the squares around it.
  // Closing the window pauses the clock. It lives in a modal, so the result is shown there: a toast would stay behind it.
  const MINES_LEVELS = {
    beginner: { columns: 9, rows: 9, mines: 10 },
    intermediate: { columns: 16, rows: 16, mines: 40 },
    expert: { columns: 30, rows: 16, mines: 99 },
  };
  const MINES_LEVEL_KEY = "hz90s-mines-level";
  const MINES_BEST_KEY = "hz90s-mines-best";
  const MINES_TEXT = {
    en: {
      cell: (row, column, state) => `Row ${row}, column ${column}: ${state}`,
      hidden: "hidden",
      flagged: "flagged",
      mine: "mine",
      clear: "clear",
      won: (seconds) => `YOU WIN!!! ${seconds} seconds. Faster than Hlib!!!`,
      lost: "BOOM!!! Press the smiley to try again.",
    },
    uk: {
      cell: (row, column, state) => `Рядок ${row}, стовпець ${column}: ${state}`,
      hidden: "закрито",
      flagged: "прапорець",
      mine: "міна",
      clear: "порожньо",
      won: (seconds) => `ПЕРЕМОГА!!! Секунд: ${seconds}. Швидше за Гліба!!!`,
      lost: "БАБАХ!!! Натисни смайлик, щоб спробувати ще.",
    },
  };
  const minesText = MINES_TEXT[document.documentElement.lang] ?? MINES_TEXT.en;
  const MINE_ICON = '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M8 1V15M1 8H15M3 3L13 13M13 3L3 13" stroke="#000" stroke-width="1.5"/><circle cx="8" cy="8" r="5"/><rect x="5" y="5" width="2" height="2" fill="#fff"/></svg>';
  const FLAG_ICON = '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M10 1V12" stroke="#000" stroke-width="2"/><path d="M9 1V9L1 5Z" fill="#f00"/><path d="M4 12H15V15H4Z"/></svg>';
  const minesDialog = document.getElementById("mines");
  const minesFace = document.getElementById("mines-face");
  const minesLeft = document.getElementById("mines-left");
  const minesTime = document.getElementById("mines-time");
  const minesBest = document.getElementById("mines-best");
  const minesFlag = document.getElementById("mines-flag");
  const minesBoard = document.getElementById("mines-board");
  const minesStatus = document.getElementById("mines-status");
  const minesLevels = [...document.querySelectorAll('[name="mines-level"]')];
  const led = (n) => (n < 0 ? `-${String(-n).padStart(2, "0")}` : String(n).padStart(3, "0"));

  const cells = [];
  let minesLevel = "beginner";
  try {
    const saved = localStorage.getItem(MINES_LEVEL_KEY);
    if (Object.hasOwn(MINES_LEVELS, saved)) minesLevel = saved;
  } catch {}
  let minesLaid = false;
  let minesOver = null;
  let hitCell = null;
  let minesTimer;
  let minesStarted = 0;
  let minesPausedAt = 0;
  let minesReturnTo;
  let currentCell;

  const readBest = () => {
    try { return Number(localStorage.getItem(`${MINES_BEST_KEY}-${minesLevel}`)) || null; } catch { return null; }
  };
  const around = ({ row, column }) => cells.filter((c) => (c.row !== row || c.column !== column)
    && Math.abs(c.row - row) <= 1 && Math.abs(c.column - column) <= 1);

  const showFace = () => {
    minesFace.textContent = { won: "B-)", lost: "X-(" }[minesOver] ?? ":-)";
  };

  const paintCell = (cell) => {
    const shownMine = minesOver === "lost" && cell.mine && !cell.flag;
    const button = cell.button;
    button.classList.toggle("open", cell.open || shownMine);
    button.classList.toggle("hit", cell === hitCell);
    button.classList.toggle("wrong", minesOver === "lost" && cell.flag && !cell.mine);
    button.dataset.near = cell.open ? cell.near : "";
    if (shownMine) button.innerHTML = MINE_ICON;
    else if (cell.flag) button.innerHTML = FLAG_ICON;
    else button.textContent = cell.open && cell.near ? cell.near : "";
    const state = shownMine ? minesText.mine
      : cell.flag ? minesText.flagged
      : !cell.open ? minesText.hidden
      : cell.near || minesText.clear;
    button.setAttribute("aria-label", minesText.cell(cell.row + 1, cell.column + 1, state));
  };

  const showMinesLeft = () => {
    minesLeft.textContent = led(MINES_LEVELS[minesLevel].mines - cells.filter((c) => c.flag).length);
  };

  const finishMines = (result) => {
    clearInterval(minesTimer);
    minesOver = result;
    showFace();
    cells.forEach(paintCell);
    showMinesLeft();
  };

  const winMines = () => {
    cells.filter((c) => c.mine).forEach((c) => { c.flag = true; });
    finishMines("won");
    const seconds = Math.max(1, Number(minesTime.textContent));
    if (seconds < (readBest() ?? Infinity)) {
      minesBest.textContent = seconds;
      try { localStorage.setItem(`${MINES_BEST_KEY}-${minesLevel}`, seconds); } catch {}
    }
    minesStatus.textContent = minesText.won(seconds);
  };

  const loseMines = (cell) => {
    hitCell = cell;
    finishMines("lost");
    minesStatus.textContent = minesText.lost;
  };

  const startMinesClock = () => {
    minesTimer = setInterval(() => {
      minesTime.textContent = led(Math.min(999, Math.floor((Date.now() - minesStarted) / 1000)));
    }, 1000);
  };

  const layMines = (first) => {
    const safe = [first, ...around(first)];
    const free = cells.filter((c) => !safe.includes(c));
    for (let left = MINES_LEVELS[minesLevel].mines; left > 0; left--) {
      free.splice(Math.floor(Math.random() * free.length), 1)[0].mine = true;
    }
    cells.forEach((c) => { c.near = around(c).filter((n) => n.mine).length; });
    minesLaid = true;
    minesStarted = Date.now();
    startMinesClock();
  };

  // A square with no mines around it opens its neighbours too, so one click can clear half the board.
  const openFrom = (start) => {
    const queue = [start];
    while (queue.length) {
      const cell = queue.pop();
      if (cell.open || cell.flag) continue;
      cell.open = true;
      paintCell(cell);
      if (!cell.near) queue.push(...around(cell));
    }
  };

  const checkMinesWon = () => {
    if (cells.every((c) => c.open || c.mine)) winMines();
  };

  const toggleFlag = (cell) => {
    if (minesOver || cell.open) return;
    cell.flag = !cell.flag;
    paintCell(cell);
    showMinesLeft();
  };

  const clickCell = (cell) => {
    if (minesOver) return;
    if (cell.open) {
      const near = around(cell);
      if (cell.near !== near.filter((n) => n.flag).length) return;
      const hit = near.find((n) => n.mine && !n.flag);
      if (hit) return loseMines(hit);
      near.forEach((n) => openFrom(n));
      checkMinesWon();
      return;
    }
    if (minesFlag.getAttribute("aria-pressed") === "true") return toggleFlag(cell);
    if (cell.flag) return;
    if (!minesLaid) layMines(cell);
    if (cell.mine) return loseMines(cell);
    openFrom(cell);
    checkMinesWon();
  };

  const newMines = () => {
    clearInterval(minesTimer);
    minesLaid = false;
    minesOver = null;
    hitCell = null;
    minesPausedAt = 0;
    cells.forEach((c) => Object.assign(c, { mine: false, flag: false, open: false, near: 0 }));
    cells.forEach(paintCell);
    minesTime.textContent = led(0);
    minesStatus.textContent = "";
    showMinesLeft();
    showFace();
  };

  const moveToCell = (cell) => {
    currentCell.button.tabIndex = -1;
    currentCell = cell;
    cell.button.tabIndex = 0;
    cell.button.focus();
  };

  // Keyboard: one Tab stop for the whole board, then the arrows, Enter or Space to open, F to flag.
  const ARROWS = { ArrowUp: [-1, 0], ArrowDown: [1, 0], ArrowLeft: [0, -1], ArrowRight: [0, 1] };
  const buildMines = () => {
    const { columns, rows } = MINES_LEVELS[minesLevel];
    cells.length = 0;
    minesBoard.replaceChildren();
    minesDialog.style.setProperty("--mine-columns", columns);
    for (let row = 0; row < rows; row++) {
      const rowElement = document.createElement("div");
      rowElement.setAttribute("role", "row");
      for (let column = 0; column < columns; column++) {
        const button = document.createElement("button");
        button.type = "button";
        button.className = "mine-cell";
        button.tabIndex = -1;
        button.setAttribute("role", "gridcell");
        const cell = { row, column, button };
        button.addEventListener("click", () => {
          moveToCell(cell);
          clickCell(cell);
        });
        button.addEventListener("contextmenu", (e) => {
          e.preventDefault();
          toggleFlag(cell);
        });
        button.addEventListener("keydown", (e) => {
          const step = ARROWS[e.key];
          if (e.code === "KeyF" && !e.ctrlKey && !e.metaKey && !e.altKey) toggleFlag(cell);
          if (!step) return;
          e.preventDefault();
          const next = cells.find((c) => c.row === row + step[0] && c.column === column + step[1]);
          if (next) moveToCell(next);
        });
        cells.push(cell);
        rowElement.appendChild(button);
      }
      minesBoard.appendChild(rowElement);
    }
    currentCell = cells[0];
    currentCell.button.tabIndex = 0;
    minesBest.textContent = readBest() ?? "---";
    newMines();
  };

  minesLevels.forEach((radio) => {
    radio.checked = radio.value === minesLevel;
    radio.addEventListener("change", () => {
      minesLevel = radio.value;
      try { localStorage.setItem(MINES_LEVEL_KEY, minesLevel); } catch {}
      buildMines();
    });
  });
  minesBoard.addEventListener("pointerdown", (e) => {
    if (!minesOver && e.button === 0) minesFace.textContent = ":-O";
  });
  document.addEventListener("pointerup", showFace);
  document.addEventListener("pointercancel", showFace);
  minesFace.addEventListener("click", newMines);
  minesFlag.addEventListener("click", () => {
    minesFlag.setAttribute("aria-pressed", minesFlag.getAttribute("aria-pressed") !== "true");
  });
  const openMines = (returnTo) => {
    minesReturnTo = returnTo;
    minesDialog.showModal();
    if (minesPausedAt) {
      minesStarted += Date.now() - minesPausedAt;
      minesPausedAt = 0;
      startMinesClock();
    }
    currentCell.button.focus();
  };
  minesButton.addEventListener("click", () => openMines(startButton));
  document.getElementById("mines-ok").addEventListener("click", () => minesDialog.close());
  // By hand, because the Start menu is gone by now and the item that opened the window with it.
  minesDialog.addEventListener("close", () => {
    if (minesLaid && !minesOver) {
      clearInterval(minesTimer);
      minesPausedAt = Date.now();
    }
    minesReturnTo.focus();
  });
  buildMines();

  // The browser hands the focus back to what opened a dialog, but an item of the Start menu is gone by then.
  let openedFromStart = false;
  startPrograms.addEventListener("click", () => {
    toggleStartMenu(false);
    openedFromStart = true;
  });
  [cheats, cookbook, minesDialog, terms].forEach((dialog) => {
    dialog.addEventListener("close", () => {
      if (openedFromStart) startButton.focus();
      openedFromStart = false;
    });
  });

  // The prompt under the two static boxes in the MS-DOS window. TYPE reads the real page rather than a copy,
  // so the prompt can't disagree with it, stays in the page's language and also sees closed windows.
  const DOS_TEXT = {
    en: {
      banner: "HLIB-DOS Version 6.22\nType HELP to see what this thing can do.",
      help: [
        "DIR           list the files",
        "TYPE <file>   show what's inside a file",
        "<file>.EXE    run a program",
        "CLS           clear the screen",
        "UNDELETE      bring back what CLS wiped",
        "VER           show the version",
        "FORMAT C:     don't.",
        "",
        "Cheat codes work here too: see TYPE GTAVC_CHEATS.TXT",
      ].join("\n"),
      volume: "Volume in drive C is HLIB_1994",
      directory: "Directory of C:\\",
      total: (files, bytes) => `${files} file(s)  ${bytes} bytes`,
      badCommand: "Bad command or file name",
      layout: "(Psst: your keyboard isn't on English.)",
      notFound: (name) => `File not found - ${name}`,
      missing: "Required parameter missing",
      invalidDrive: "Invalid drive specification",
      invalidDirectory: "Invalid directory",
      denied: "Access denied. Nice try.",
      ls: "This is DOS, not Linux. Try DIR.",
      cat: "=^.^= I love cats too, but here it's TYPE.",
      sudo: "This is DOS. There is only you, and you're already in charge.",
      exit: "There is no escape from the 90s.",
      running: (name) => `Running ${name}...`,
      binary: "MZ\u0090\u2666\u263a\u263b \u00ff\u00ff \u00b8 @\nThis program cannot be run in DOS mode.\n$PE\n\n(Run it anyway, choom.)",
      warning: "WARNING, ALL DATA ON NON-REMOVABLE DISK\nDRIVE C: WILL BE LOST!\nProceed with Format (Y/N)?",
      cancelled: "Smart move. Nothing was harmed.",
      formatting: "Formatting 1,994 MB...",
      progress: (percent) => `${percent} percent completed.`,
      formatted: "Format complete.\n\n0 bytes total disk space\n0 bytes available on disk\n\nOops. That was the whole web site.\nDon't worry, it's all on GitHub.",
      reboot: "Reboot",
    },
    uk: {
      banner: "HLIB-DOS версія 6.22\nВведи HELP, щоб побачити, що ця штука вміє.",
      help: [
        "DIR           показати файли",
        "TYPE <файл>   показати, що у файлі",
        "<файл>.EXE    запустити програму",
        "CLS           очистити екран",
        "UNDELETE      повернути те, що стер CLS",
        "VER           показати версію",
        "FORMAT C:     не треба.",
        "",
        "Чит-коди працюють і тут: дивись TYPE GTAVC_CHEATS.TXT",
      ].join("\n"),
      volume: "Том у дисководі C: HLIB_1994",
      directory: "Вміст каталогу C:\\",
      total: (files, bytes) => `Файлів: ${files}, байтів: ${bytes}`,
      badCommand: "Неправильна команда або ім'я файлу",
      layout: "(Псст: перемкни розкладку на English.)",
      notFound: (name) => `Файл не знайдено - ${name}`,
      missing: "Не вказано обов'язковий параметр",
      invalidDrive: "Неправильно вказаний диск",
      invalidDirectory: "Неправильний каталог",
      denied: "Доступ заборонено. Гарна спроба.",
      ls: "Це DOS, а не Linux. Спробуй DIR.",
      cat: "=^.^= Котиків я теж люблю, але тут це TYPE.",
      sudo: "Це DOS. Тут є тільки ти, і ти вже головний.",
      exit: "Із 90-х виходу немає.",
      running: (name) => `Запускаю ${name}...`,
      binary: "MZ\u0090\u2666\u263a\u263b \u00ff\u00ff \u00b8 @\nThis program cannot be run in DOS mode.\n$PE\n\n(Все одно запускай, чумбо.)",
      warning: "УВАГА! УСІ ДАНІ НА ЖОРСТКОМУ ДИСКУ C:\nБУДЕ ВТРАЧЕНО!\nПродовжити форматування (Y/N)?",
      cancelled: "Мудре рішення. Ніхто не постраждав.",
      formatting: "Форматування 1 994 МБ...",
      progress: (percent) => `Виконано ${percent}%.`,
      formatted: "Форматування завершено.\n\n0 байтів на диску\n0 байтів вільно\n\nОй. Це був увесь вебсайт.\nСпокійно, усе є на GitHub.",
      reboot: "Перезавантажити",
    },
  };
  const dosText = DOS_TEXT[document.documentElement.lang] ?? DOS_TEXT.en;

  const dosSession = document.getElementById("dos-session");
  const dosScreen = document.getElementById("dos-screen");
  const dosLog = document.getElementById("dos-log");
  const print = (text) => {
    const line = document.createElement("div");
    line.textContent = text;
    dosLog.appendChild(line);
    return line;
  };

  const FILES = [
    ["ABOUT_ME.TXT", "#about .body"],
    ["WHATS_NEW.HTM", "#now .body"],
    ["KOOL_STUFF.EXE", "#work .body"],
    ["FREE_SOFTWARE.ZIP", "#oss .body"],
    ["MY_SKILLZ.XLS", "#stack .body"],
    ["LIKES.INI", "#hobbies .body"],
    ["FAVORITES.LNK", "#links .body"],
    ["FACTS.TXT", "#facts"],
    ["HIRE_ME.EXE", "#hire-me"],
    ["GTAVC_CHEATS.TXT", "#cheats .notepad"],
    ["COOKBOOK.HLP", "#cookbook .notepad"],
    ["TERMS.TXT", "#terms .notepad"],
  ].map(([name, selector]) => ({ name, source: document.querySelector(selector) }));
  // Two files that aren't part of this page. Running this one leaves for the 2077 version.
  FILES.push({ name: "2077.EXE", href: "/2077/", size: 2077, date: "01-01-77" });
  // This one opens Minesweeper. On a phone the focus can't go back to the prompt, or its keyboard would pop up again.
  FILES.push({ name: "WINMINE.EXE", run: () => openMines(matchMedia("(pointer: coarse)").matches ? dosScreen : dosInput), size: 24576, date: "08-24-95" });

  // By hand, because innerText only works on what's on screen, and a closed window isn't.
  const toText = (node) => {
    if (node.nodeType === Node.TEXT_NODE) return node.data.replace(/\s+/g, " ");
    if (node.nodeType !== Node.ELEMENT_NODE) return "";
    if (node.matches('[aria-hidden="true"], figure, dialog, .worth, .robots-prompt')) return "";
    const inner = [...node.childNodes].map(toText).join("");
    if (node.matches("dt, th")) return `\n${inner}: `;
    if (node.matches("li")) return `\n- ${inner}`;
    if (node.matches("tr")) return `\n${inner}`;
    return node.matches("p, h3, h4, dl, ul, ol, table") ? `\n${inner}\n` : inner;
  };
  const fileText = (file) => (file.source ? toText(file.source).replace(/ *\n */g, "\n").replace(/\n{3,}/g, "\n\n").trim() : dosText.binary);

  const typeFile = ([path]) => {
    if (!path) return print(dosText.missing);
    const name = path.replace(/^C:\\/, "");
    const file = FILES.find((f) => f.name === name);
    return print(file ? fileText(file) : dosText.notFound(name));
  };

  const listFiles = () => {
    const sizes = FILES.map((file) => file.size ?? fileText(file).length);
    const rows = FILES.map(({ name, date = "12-31-99" }, i) => `${name.padEnd(18)}${sizes[i].toLocaleString("en-US").padStart(7)}  ${date}`);
    const bytes = sizes.reduce((sum, size) => sum + size, 0).toLocaleString("en-US");
    print([` ${dosText.volume}`, ` ${dosText.directory}`, "", ...rows, "", dosText.total(FILES.length, bytes)].join("\n"));
  };

  const runProgram = (file) => {
    print(dosText.running(file.name));
    if (file.run) return file.run();
    if (file.href) {
      setTimeout(() => { location.href = file.href; }, 800);
      return;
    }
    // HIRE_ME.EXE is one of the boxes CLS hides.
    file.source.hidden = false;
    const target = file.source.closest("section");
    if (target.hidden) openWindow(target);
    target.scrollIntoView({ behavior: motion ? "smooth" : "auto", block: "start" });
  };

  const formatScreen = document.getElementById("format-screen");
  const formatText = document.getElementById("format-text");
  const formatReboot = document.getElementById("format-reboot");
  formatReboot.textContent = dosText.reboot;
  formatReboot.addEventListener("click", () => location.reload());

  const eraseEverything = () => {
    const finish = () => {
      formatText.textContent = `C:\\> FORMAT C:\n${dosText.formatting}\n${dosText.progress(100)}\n${dosText.formatted}`;
      formatReboot.hidden = false;
      formatReboot.focus();
    };
    stopMusic();
    formatScreen.showModal();
    if (!motion) {
      finish();
      return;
    }
    let percent = 0;
    const tick = setInterval(() => {
      formatText.textContent = `C:\\> FORMAT C:\n${dosText.formatting}\n${dosText.progress(percent)}`;
      percent += 5;
      if (percent > 100) {
        clearInterval(tick);
        finish();
      }
    }, 120);
  };

  // Set while FORMAT C: waits for its Y/N, so the next line typed is the answer and not a command.
  let awaitingAnswer = false;
  const answer = (typed) => {
    const reply = typed.trim().toUpperCase();
    if (reply === "Y") {
      awaitingAnswer = false;
      eraseEverything();
    } else if (reply === "N") {
      awaitingAnswer = false;
      print(dosText.cancelled);
    } else {
      print(dosText.warning.split("\n").pop());
    }
  };

  const format = ([drive]) => {
    if (!drive) {
      print(dosText.missing);
    } else if (drive !== "C:") {
      print(dosText.invalidDrive);
    } else {
      awaitingAnswer = true;
      print(dosText.warning);
    }
  };

  // CLS wipes the whole screen, the two static boxes too. That only hides them: robots read them in the HTML.
  const staticBoxes = [...document.querySelectorAll(".robots")];
  const clearScreen = () => {
    staticBoxes.forEach((box) => { box.hidden = true; });
    dosLog.replaceChildren();
  };
  const undelete = () => {
    clearScreen();
    staticBoxes.forEach((box) => { box.hidden = false; });
    print(dosText.banner);
  };

  const say = (text) => () => print(text);
  const COMMANDS = {
    HELP: say(dosText.help),
    "?": say(dosText.help),
    DIR: listFiles,
    TYPE: typeFile,
    CLS: clearScreen,
    UNDELETE: undelete,
    RESTORE: undelete,
    VER: say(dosText.banner),
    FORMAT: format,
    CD: ([path]) => print(path ? dosText.invalidDirectory : "C:\\"),
    DEL: say(dosText.denied),
    DELTREE: say(dosText.denied),
    RM: say(dosText.denied),
    LS: say(dosText.ls),
    CAT: say(dosText.cat),
    SUDO: say(dosText.sudo),
    EXIT: say(dosText.exit),
  };

  const run = (typed) => {
    const [command, ...args] = typed.trim().toUpperCase().split(/\s+/);
    if (!command) return;
    if (COMMANDS[command]) {
      COMMANDS[command](args);
    } else if (CHEATS[command]) {
      print(activate(command));
      // A phone's keyboard would hide the tank.
      if (matchMedia("(pointer: coarse)").matches) dosInput.blur();
    } else {
      const program = FILES.find((f) => f.name.endsWith(".EXE") && [f.name, f.name.slice(0, -4)].includes(command));
      if (program) runProgram(program);
      else print(/[а-яіїєґ]/i.test(command) ? `${dosText.badCommand} ${dosText.layout}` : dosText.badCommand);
    }
  };

  print(dosText.banner);
  dosSession.hidden = false;

  const typedBefore = [];
  let historyAt = -1;
  document.getElementById("dos-form").addEventListener("submit", (e) => {
    e.preventDefault();
    const typed = dosInput.value;
    dosInput.value = "";
    if (typed.trim()) typedBefore.unshift(typed);
    historyAt = -1;
    const echo = print(`C:\\> ${typed}`);
    if (awaitingAnswer) answer(typed);
    else run(typed);
    // From the command down, not the very end: a long TYPE should open on its first line.
    dosScreen.scrollTop = echo.isConnected ? echo.offsetTop : 0;
  });
  dosInput.addEventListener("keydown", (e) => {
    if (e.key !== "ArrowUp" && e.key !== "ArrowDown") return;
    e.preventDefault();
    historyAt = Math.max(-1, Math.min(historyAt + (e.key === "ArrowUp" ? 1 : -1), typedBefore.length - 1));
    dosInput.value = typedBefore[historyAt] ?? "";
  });
  [dosLog, dosSession].forEach((part) => part.addEventListener("click", () => {
    if (!getSelection().toString()) dosInput.focus();
  }));
})();
