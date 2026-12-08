/* نور — prototype logic (no backend yet) */
(() => {
  "use strict";

  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const KEY = "noor.state.v1";

  /* ---------- content pool ---------- */
  const QURAN = [
    {
      text: "وَمَن يَتَّقِ اللَّهَ يَجْعَل لَّهُ مَخْرَجًا",
      ref: "سورة الطلاق",
      note: "لو خايف من حاجة خليك مطمن ربنا بيدبرلك أحسن منها وانت مش حاسس",
    },
    {
      text: "إِنَّ مَعَ الْعُسْرِ يُسْرًا",
      ref: "سورة الشرح",
      note: "الضيق مش نهاية الطريق ربنا بيحط اليُسر جوه نفس الضيق وانت اللي لازم تشوفه",
    },
    {
      text: "أَلَا بِذِكْرِ اللَّهِ تَطْمَئِنُّ الْقُلُوبُ",
      ref: "سورة الرعد",
      note: "جرب تقعد دقيقة واحدة بس تذكر ربنا بقلب حاضر هتحس حاجة غريبة بتحصل جواك",
    },
    {
      text: "وَمَن يَتَوَكَّلْ عَلَى اللَّهِ فَهُوَ حَسْبُهُ",
      ref: "سورة الطلاق",
      note: "اعمل اللي عليك وسيب الباقي عليه سبحانه التوكل مش قعدة هو توكيل بقلبك",
    },
    {
      text: "وَعَسَىٰ أَن تَكْرَهُوا شَيْئًا وَهُوَ خَيْرٌ لَّكُمْ",
      ref: "سورة البقرة",
      note: "كل حاجة رفضتها في حياتك وزعلت عليها ممكن تكون هي الخير اللي ربنا شاله من طريقك",
    },
  ];

  const HADITH = [
    {
      text: "إِنَّمَا الأَعْمَالُ بِالنِّيَّاتِ وَإِنَّمَا لِكُلِّ امْرِئٍ مَا نَوَى",
      ref: "متفق عليه",
      note: "قبل اي حاجة بتعملها اسأل نفسك نيتك ايه النية هي اللي بتغير قيمة العمل كله",
    },
    {
      text: "مَنْ كَانَ يُؤْمِنُ بِاللَّهِ وَالْيَوْمِ الآخِرِ فَلْيَقُلْ خَيْرًا أَوْ لِيَصْمُتْ",
      ref: "متفق عليه",
      note: "قبل ما تتكلم اسأل نفسك الكلمة دي هتفيد حد ولا هتجرح حد السكوت ارحم كتير",
    },
    {
      text: "الطُّهُورُ شَطْرُ الإِيمَانِ",
      ref: "رواه مسلم",
      note: "النضافة مش بس شكل النضافة جزء من دينك حتى في ابسط حاجة بتعملها كل يوم",
    },
    {
      text: "الدِّينُ النَّصِيحَةُ",
      ref: "رواه مسلم",
      note: "النصيحة الحقيقية مش عتاب النصيحة اللي بتخلي حد يتحسن من غير ما يتحسس",
    },
  ];

  const ADVICE = [
    "لو صليت الفجر في جماعة يوم واحد بس وشوف البركة اللي بتدخل يومك هتعرف ليه ربنا وصى بيها",
    "متبصش لناس كتير على السوشيال بتبص لناس بتعرض أحسن نسخة من حياتها وانك مش شايف تعبها",
    "قبل ما تنام سامح حد دايقك النوم من غير زعل حاجة تانية خالص",
    "الرزق مش بس فلوس الرزق راحة في البال وولد صالح وصحة تقدر تعبد ربنا بيها",
    "لو حسيت انك بعدت عن ربنا ابدأ بصلاة واحدة بقلب حاضر مش لازم تصلح كل حاجة مرة واحدة",
    "خليك حنين في كلامك مع اهلك احيانا كلمة طيبة بتمسح تعب يوم كامل",
  ];

  /* ---------- state ---------- */
  const defaults = {
    theme: "dark",
    connected: false,
    accountIndex: 0,
    accounts: [
      { name: "يوسف", handle: "@y0e0f", initial: "ي" },
      { name: "حساب تاني", handle: "@noor_daily", initial: "ن" },
    ],
    running: true,
    confirm: true,
    type: "mix",
    hours: 2,
    lastPost: Date.now() - 36 * 60 * 1000,
    history: [],
  };

  const seedHistory = [
    { type: "quran", text: "الإحسان مش محتاج موقف كبير عشان يبان خليك رحيم في كلامك وشغلك حتى لو محدش شايفك ربنا شايف", at: Date.now() - 5 * 60 * 1000 },
    { type: "advice", text: "ادعي ربنا بكلامك ومن قلبك حتى لو مش عارف ترتب كل اللي جواك خليك واثق إن الدعاء عبادة وإن ربنا سامعك", at: Date.now() - 2 * 60 * 60 * 1000 },
    { type: "hadith", text: "إِنَّمَا الأَعْمَالُ بِالنِّيَّاتِ قبل اي حاجة بتعملها اسأل نفسك نيتك ايه", at: Date.now() - 5 * 60 * 60 * 1000 },
  ];

  let state = load();

  function load() {
    try {
      const raw = JSON.parse(localStorage.getItem(KEY) || "null");
      if (!raw) return { ...defaults, history: seedHistory.slice() };
      return { ...defaults, ...raw, history: Array.isArray(raw.history) ? raw.history : seedHistory.slice() };
    } catch {
      return { ...defaults, history: seedHistory.slice() };
    }
  }
  const save = () => localStorage.setItem(KEY, JSON.stringify(state));

  /* ---------- helpers ---------- */
  const TYPE_LABEL = { quran: "آية", hadith: "حديث", advice: "نصيحة", mix: "خليط" };

  function pick(arr) {
    return arr[Math.floor(Math.random() * arr.length)];
  }

  function randType() {
    if (state.type !== "mix") return state.type;
    const r = Math.random();
    if (r < 0.4) return "quran";
    if (r < 0.7) return "hadith";
    return "advice";
  }

  function buildPost() {
    const type = randType();
    if (type === "quran") {
      const q = pick(QURAN);
      return { type, parts: [{ t: q.text, cls: "verse" }, { t: q.ref, cls: "ref" }, { t: q.note, cls: "meta" }] };
    }
    if (type === "hadith") {
      const h = pick(HADITH);
      return {
        type,
        parts: [
          { t: "قال رسول الله صلى الله عليه وسلم", cls: "meta" },
          { t: h.text, cls: "verse" },
          { t: h.ref, cls: "ref" },
          { t: h.note, cls: "meta" },
        ],
      };
    }
    return { type: "advice", parts: [{ t: pick(ADVICE), cls: "meta" }] };
  }

  function fancyLast(p) {
    return p.parts.map((x) => x.t).join("\n");
  }

  /* ---------- theme ---------- */
  function applyTheme(t) {
    document.documentElement.dataset.theme = t;
    $$(".theme-btn").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.themeSet === t)));
    const map = { dark: "#070908", light: "#f4f7f6", gold: "#0a0908", auto: "#070908" };
    $('meta[name="theme-color"]').setAttribute("content", map[t] || "#070908");
    state.theme = t;
    save();
  }
  $$(".theme-btn").forEach((b) =>
    b.addEventListener("click", () => applyTheme(b.dataset.themeSet))
  );

  /* ---------- toast ---------- */
  let toastTimer;
  function toast(msg) {
    const el = $("#toast");
    el.innerHTML =
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 6 9 17l-5-5"/></svg><span></span>';
    el.querySelector("span").textContent = msg;
    el.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove("show"), 2200);
  }

  /* ---------- screens ---------- */
  function showApp() {
    $("#screen-login").classList.add("hidden");
    $("#screen-app").classList.remove("hidden");
    document.body.classList.add("app-open");
    renderAll();
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  $("#connectBtn").addEventListener("click", () => {
    state.connected = true;
    save();
    showApp();
    toast("تم الربط — بنجرب على حسابك");
  });

  /* ---------- accounts ---------- */
  function renderAccount() {
    const a = state.accounts[state.accountIndex];
    $("#avatarBox").textContent = a.initial;
    $("#accName").textContent = a.name;
    $("#accHandle").textContent = a.handle;
  }

  $("#switchAccount").addEventListener("click", () => {
    state.accountIndex = (state.accountIndex + 1) % state.accounts.length;
    save();
    renderAccount();
    toast("اتبدل الحساب");
  });

  /* ---------- power ---------- */
  function renderPower() {
    $("#powerSwitch").classList.toggle("is-on", state.running);
    $("#powerSwitch").setAttribute("aria-checked", String(state.running));
    const st = $("#stateText");
    st.textContent = state.running ? "شغال" : "متوقف";
    st.classList.toggle("is-off", !state.running);
    $("#stateSub").textContent = state.running ? "" : "النشر واقف لحد ما ترجعه";
  }

  $("#powerSwitch").addEventListener("click", () => {
    state.running = !state.running;
    save();
    renderPower();
    tick();
    toast(state.running ? "رجعنا نشر تاني" : "وقفنا النشر");
  });

  /* ---------- settings ---------- */
  function renderSettings() {
    $$("#typeChips .chip").forEach((c) => {
      const on = c.dataset.type === state.type;
      c.classList.toggle("active", on);
      c.setAttribute("aria-checked", String(on));
    });
    $$("#intervalChips .seg").forEach((s) => {
      const on = Number(s.dataset.hours) === state.hours;
      s.classList.toggle("active", on);
      s.setAttribute("aria-checked", String(on));
    });
    $("#confirmSwitch").classList.toggle("is-on", state.confirm);
    $("#confirmSwitch").setAttribute("aria-checked", String(state.confirm));
    $("#statInterval").textContent = state.hours === 1 ? "ساعة" : state.hours === 2 ? "ساعتين" : state.hours + " ساعات";
  }

  $$("#typeChips .chip").forEach((c) =>
    c.addEventListener("click", () => {
      state.type = c.dataset.type;
      save();
      renderSettings();
      toast("نوع المحتوى: " + TYPE_LABEL[state.type]);
    })
  );

  $$("#intervalChips .seg").forEach((s) =>
    s.addEventListener("click", () => {
      state.hours = Number(s.dataset.hours);
      save();
      renderSettings();
      tick();
      toast("هينشر كل " + $("#statInterval").textContent);
    })
  );

  $("#confirmSwitch").addEventListener("click", () => {
    state.confirm = !state.confirm;
    save();
    renderSettings();
    toast(state.confirm ? "هستناك توافق قبل النشر" : "هينشر على طول");
  });

  /* ---------- preview ---------- */
  let current = null;

  function paintPost(withSwap) {
    current = buildPost();
    const body = $("#postBody");
    if (withSwap) {
      body.classList.remove("is-swapping");
      void body.offsetWidth;
      body.classList.add("is-swapping");
    }
    body.innerHTML = "";
    for (const part of current.parts) {
      const p = document.createElement("p");
      p.className = part.cls === "verse" ? "" : part.cls;
      p.textContent = part.t;
      body.appendChild(p);
    }
    $("#postTime").textContent = "الآن";
  }

  function regenerate(showToast = true) {
    const btn = $("#regenBtn");
    btn.classList.add("spin");
    $("#postPreview").classList.add("is-loading");
    setTimeout(() => {
      paintPost(true);
      btn.classList.remove("spin");
      $("#postPreview").classList.remove("is-loading");
      if (showToast) toast("بوست جديد جاهز");
    }, 650);
  }

  $("#regenBtn").addEventListener("click", () => regenerate());
  $("#newPostBtn").addEventListener("click", () => regenerate());

  /* ---------- history ---------- */
  function timeAgo(ts) {
    const m = Math.floor((Date.now() - ts) / 60000);
    if (m < 1) return "الآن";
    if (m < 60) return "من " + m + " دقيقة";
    const h = Math.floor(m / 60);
    if (h < 24) return "من " + h + " ساعة";
    const d = Math.floor(h / 24);
    return "من " + d + " يوم";
  }

  function renderHistory() {
    const list = $("#historyList");
    list.innerHTML = "";
    state.history.slice(0, 30).forEach((item, i) => {
      const li = document.createElement("li");
      li.className = "hist-item";
      li.style.animationDelay = Math.min(i, 6) * 40 + "ms";

      const badge = document.createElement("span");
      badge.className = "hist-badge";
      badge.textContent = TYPE_LABEL[item.type] || "بوست";

      const box = document.createElement("div");
      box.className = "hist-text";
      const snip = document.createElement("div");
      snip.className = "hist-snippet";
      snip.textContent = item.text;
      const date = document.createElement("div");
      date.className = "hist-date";
      date.textContent = timeAgo(item.at);
      box.append(snip, date);

      const del = document.createElement("button");
      del.className = "hist-del";
      del.setAttribute("aria-label", "حذف البوست");
      del.innerHTML =
        '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M3 6h18"/><path d="M8 6V4h8v2"/><path d="M19 6l-1 14H6L5 6"/><path d="M10 11v5M14 11v5"/></svg>';
      del.addEventListener("click", () => {
        li.classList.add("removing");
        setTimeout(() => {
          state.history = state.history.filter((x) => x !== item);
          save();
          renderHistory();
          toast("اتحذف من السجل");
        }, 300);
      });

      li.append(badge, box, del);
      list.appendChild(li);
    });
    $("#historyCount").textContent = state.history.length;
    $("#historyEmpty").classList.toggle("hidden", state.history.length > 0);
    $("#statPosted").textContent = state.history.length + 12;
    const today = state.history.filter((h) => Date.now() - h.at < 864e5).length;
    $("#statToday").textContent = today;
  }

  /* ---------- publish ---------- */
  $("#publishBtn").addEventListener("click", () => {
    if (!state.running) {
      toast("النشر موقوف — شغّله الأول");
      return;
    }
    const btn = $("#publishBtn");
    const old = btn.innerHTML;
    btn.disabled = true;
    btn.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M12 3a9 9 0 1 0 9 9"/></svg> بينشر';
    btn.querySelector("svg").style.animation = "spin .9s linear infinite";
    setTimeout(() => {
      state.history.unshift({ type: current.type, text: fancyLast(current), at: Date.now() });
      state.lastPost = Date.now();
      save();
      renderHistory();
      tick();
      btn.disabled = false;
      btn.innerHTML = old;
      toast("اتنشر على ثريدز");
    }, 1200);
  });

  /* ---------- countdown ---------- */
  function tick() {
    if (!state.running) return;
    const next = state.lastPost + state.hours * 3600e3;
    const diff = next - Date.now();
    const sub = $("#stateSub");
    if (diff <= 0) {
      sub.textContent = "مستني دوره وينشر";
      return;
    }
    const mins = Math.ceil(diff / 60000);
    const h = Math.floor(mins / 60);
    const m = mins % 60;
    let out = "البوست الجاي ";
    if (h > 0) out += "بعد " + h + (h === 1 ? " ساعة" : h === 2 ? " ساعتين" : " ساعات");
    if (m > 0) out += (h > 0 ? " و " : "بعد ") + m + (m === 1 ? " دقيقة" : " دقيقة");
    sub.textContent = out;
  }

  /* ---------- tabs ---------- */
  $$(".tab").forEach((t) =>
    t.addEventListener("click", () => {
      const target = document.getElementById(t.dataset.goto);
      $$(".tab").forEach((x) => x.classList.toggle("active", x === t));
      if (target) target.scrollIntoView({ behavior: "smooth", block: "start" });
    })
  );

  /* ---------- boot ---------- */
  function renderAll() {
    renderAccount();
    renderPower();
    renderSettings();
    renderHistory();
    paintPost(false);
    tick();
  }

  applyTheme(state.theme);
  if (state.connected) {
    $("#screen-login").classList.add("hidden");
    $("#screen-app").classList.remove("hidden");
    document.body.classList.add("app-open");
    renderAll();
  } else {
    $$(".theme-btn").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.themeSet === state.theme)));
  }

  setInterval(tick, 30000);
  setInterval(() => { if (state.connected) renderHistory(); }, 60000);

  /* keyboard: R for new post (desktop nicety) */
  document.addEventListener("keydown", (e) => {
    if (e.key.toLowerCase() === "r" && !e.metaKey && !e.ctrlKey && state.connected && $("#screen-app").classList.contains("hidden") === false) {
      regenerate();
    }
  });
})();
