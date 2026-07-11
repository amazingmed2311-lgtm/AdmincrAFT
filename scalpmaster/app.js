(() => {
  "use strict";

  const $ = (selector) => document.querySelector(selector);
  const els = {
    ticker: $("#ticker"),
    userCount: $("#userCount"),
    statCopped: $("#statCopped"),
    statProfit: $("#statProfit"),
    statSpeed: $("#statSpeed"),
    statBots: $("#statBots"),
    form: $("#copForm"),
    terminal: $("#terminal"),
    termLines: $("#termLines"),
    consoleStatus: $("#consoleStatus"),
    progressBar: $("#progressBar"),
    progressPct: $("#progressPct"),
    targetUrl: $("#targetUrl"),
    qty: $("#qty"),
    bots: $("#bots"),
    ruth: $("#ruth"),
    ruthLabel: $("#ruthLabel"),
    agree: $("#agree"),
    checkbox: $(".checkbox"),
    gotcha: $("#gotcha"),
    confetti: $("#confetti"),
    gotchaQty: $("#gotchaQty"),
    gotchaBots: $("#gotchaBots"),
    rapSheet: $("#rapSheet"),
    toast: $("#toast"),
    watchDemo: $("#watchDemo"),
    repent: $("#repent"),
    tryAgain: $("#tryAgain")
  };

  const feed = [
    "@FlipLord just copped 240x PS6 ✓",
    "@ResaleRandy secured 1,000 tickets ✓",
    "@GPU_Goblin hoarded the entire drop ✓",
    "@SneakerSyndicate checkout in 0.3ms ✓",
    "@HydroHoarder acquired 12,000 bottles ✓",
    "@DefinitelyRealCustomer is feeling normal ✓"
  ];
  let deploymentTimers = [];
  let toastTimer;
  let confettiFrame;

  const formatNumber = (value) => Math.round(value).toLocaleString("en-US");
  const formatMoney = (value) => `$${formatNumber(value)}`;

  function scrollToTarget(selector) {
    const target = document.querySelector(selector);
    if (target) target.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  document.querySelectorAll("[data-scroll]").forEach((button) => {
    button.addEventListener("click", (event) => {
      event.preventDefault();
      scrollToTarget(button.dataset.scroll);
    });
  });

  function buildTicker() {
    const track = document.createElement("div");
    track.className = "ticker-track";
    [...feed, ...feed].forEach((item) => {
      const entry = document.createElement("span");
      entry.className = "ticker-item";
      entry.textContent = item;
      track.appendChild(entry);
    });
    els.ticker.replaceChildren(track);
  }

  function animateStats() {
    const targets = { copped: 18642, profit: 1240338, speed: 0.3, bots: 82741, users: 418209 };
    const started = performance.now();
    const duration = 1500;
    function frame(now) {
      const progress = Math.min((now - started) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      els.statCopped.textContent = formatNumber(targets.copped * eased);
      els.statProfit.textContent = formatMoney(targets.profit * eased);
      els.statSpeed.textContent = `${(targets.speed * eased).toFixed(1)}ms`;
      els.statBots.textContent = formatNumber(targets.bots * eased);
      els.userCount.textContent = formatNumber(targets.users * eased);
      if (progress < 1) requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);

    window.setInterval(() => {
      els.statCopped.textContent = formatNumber(Number(els.statCopped.textContent.replace(/,/g, "")) + Math.ceil(Math.random() * 12));
      els.statProfit.textContent = formatMoney(Number(els.statProfit.textContent.replace(/[^\d]/g, "")) + Math.ceil(Math.random() * 850));
      els.statBots.textContent = formatNumber(Number(els.statBots.textContent.replace(/,/g, "")) + Math.ceil(Math.random() * 60));
      els.userCount.textContent = formatNumber(Number(els.userCount.textContent.replace(/,/g, "")) + (Math.random() > .55 ? 1 : 0));
      els.statSpeed.textContent = `${(0.2 + Math.random() * .3).toFixed(1)}ms`;
    }, 2800);
  }

  function updateRuthlessness() {
    const value = Number(els.ruth.value);
    els.ruthLabel.textContent = value === 100 ? "MAXIMUM" : value >= 67 ? "RUTHLESS" : value >= 34 ? "AGGRESSIVE" : "MILD";
  }

  function showToast(message) {
    window.clearTimeout(toastTimer);
    els.toast.textContent = message;
    els.toast.hidden = false;
    toastTimer = window.setTimeout(() => { els.toast.hidden = true; }, 4000);
  }

  function clearDeploymentTimers() {
    deploymentTimers.forEach((timer) => window.clearTimeout(timer));
    deploymentTimers = [];
  }

  function resetDeployment() {
    clearDeploymentTimers();
    els.form.hidden = false;
    els.terminal.hidden = true;
    els.termLines.replaceChildren();
    els.progressBar.style.width = "0%";
    els.progressPct.textContent = "0%";
    els.consoleStatus.textContent = "● IDLE";
    els.consoleStatus.style.color = "";
    els.gotcha.hidden = true;
    document.body.style.overflow = "";
    stopConfetti();
  }

  function rapSheet() {
    const quantity = Math.max(1, Number(els.qty.value) || 1);
    const bots = Number(els.bots.value) || 100;
    const ruth = Number(els.ruth.value);
    const ruthText = ruth === 100 ? "MAXIMUM" : ruth >= 67 ? "RUTHLESS" : ruth >= 34 ? "AGGRESSIVE" : "MILD";
    const fans = Math.max(quantity - 1, Math.round(quantity * .998));
    const botLabel = bots === 999999 ? "UNLIMITED" : formatNumber(bots);
    return [
      `Attempted hoarding: ${formatNumber(quantity)} unit${quantity === 1 ? "" : "s"}`,
      `Bots deployed against humanity: ${botLabel}`,
      `Ruthlessness: ${ruthText} (${ruth}/100)`,
      `Fun ruined for: ~${formatNumber(fans)} real fans`,
      "Sentence: touch grass, 30 days"
    ];
  }

  function launchConfetti() {
    const canvas = els.confetti;
    const context = canvas.getContext("2d");
    const pieces = [];
    const colors = ["#ffcf68", "#ff4fc8", "#35e7ff", "#9b6cff", "#53f2a3"];
    const resize = () => {
      canvas.width = window.innerWidth * devicePixelRatio;
      canvas.height = window.innerHeight * devicePixelRatio;
      context.setTransform(devicePixelRatio, 0, 0, devicePixelRatio, 0, 0);
    };
    resize();
    for (let i = 0; i < 150; i += 1) {
      pieces.push({
        x: Math.random() * window.innerWidth,
        y: -Math.random() * window.innerHeight,
        size: 4 + Math.random() * 7,
        speed: 2 + Math.random() * 4,
        drift: -1 + Math.random() * 2,
        rotation: Math.random() * Math.PI,
        spin: -.12 + Math.random() * .24,
        color: colors[Math.floor(Math.random() * colors.length)]
      });
    }
    window.addEventListener("resize", resize);
    canvas._resize = resize;
    const draw = () => {
      context.clearRect(0, 0, window.innerWidth, window.innerHeight);
      pieces.forEach((piece) => {
        piece.y += piece.speed;
        piece.x += piece.drift;
        piece.rotation += piece.spin;
        if (piece.y > window.innerHeight + 20) piece.y = -20;
        context.save();
        context.translate(piece.x, piece.y);
        context.rotate(piece.rotation);
        context.fillStyle = piece.color;
        context.fillRect(-piece.size / 2, -piece.size / 2, piece.size, piece.size * .55);
        context.restore();
      });
      confettiFrame = requestAnimationFrame(draw);
    };
    draw();
  }

  function stopConfetti() {
    if (confettiFrame) cancelAnimationFrame(confettiFrame);
    if (els.confetti?._resize) window.removeEventListener("resize", els.confetti._resize);
    const context = els.confetti.getContext("2d");
    if (context) context.clearRect(0, 0, els.confetti.width, els.confetti.height);
  }

  function revealGotcha() {
    const quantity = Math.max(1, Number(els.qty.value) || 1);
    const bots = Number(els.bots.value) || 100;
    els.gotchaQty.textContent = `hoard ${formatNumber(quantity)} item${quantity === 1 ? "" : "s"}`;
    els.gotchaBots.textContent = `${bots === 999999 ? "UNLIMITED" : formatNumber(bots)} bots`;
    els.rapSheet.replaceChildren(...rapSheet().map((charge) => {
      const item = document.createElement("li");
      item.textContent = charge;
      return item;
    }));
    els.gotcha.hidden = false;
    document.body.style.overflow = "hidden";
    launchConfetti();
  }

  function deploy() {
    els.form.hidden = true;
    els.terminal.hidden = false;
    els.consoleStatus.textContent = "● DEPLOYING";
    els.consoleStatus.style.color = "#ffcf68";
    els.termLines.replaceChildren();
    els.progressBar.style.width = "0%";
    els.progressPct.textContent = "0%";
    const lines = [
      "Spawning 10,000 bot instances...",
      "Rotating 4,096 residential proxies...",
      "Spoofing browser fingerprints...",
      "Bypassing queue-it...",
      "Solving CAPTCHAs with AI...",
      "Adding 500x to cart...",
      "Injecting stolen... just kidding payment tokens...",
      "Checkout 1/500 ✓",
      "Checkout 2/500 ✓",
      "Checkout 3/500 ✓",
      "Calculating damage to the resale ecosystem..."
    ];
    lines.forEach((line, index) => {
      const timer = window.setTimeout(() => {
        const entry = document.createElement("p");
        entry.className = "term-line";
        entry.textContent = line;
        els.termLines.appendChild(entry);
        els.termLines.scrollTop = els.termLines.scrollHeight;
        const percent = Math.min(100, Math.round(((index + 1) / lines.length) * 100));
        els.progressBar.style.width = `${percent}%`;
        els.progressPct.textContent = `${percent}%`;
        if (percent === 100) {
          els.consoleStatus.textContent = "● SUCCESS";
          els.consoleStatus.style.color = "#53f2a3";
          deploymentTimers.push(window.setTimeout(revealGotcha, 650));
        }
      }, 400 + index * 410);
      deploymentTimers.push(timer);
    });
  }

  els.ruth.addEventListener("input", updateRuthlessness);
  els.form.addEventListener("submit", (event) => {
    event.preventDefault();
    if (!els.agree.checked) {
      showToast("You must accept that you don't care about humans 😈");
      els.checkbox.classList.remove("shake");
      void els.checkbox.offsetWidth;
      els.checkbox.classList.add("shake");
      return;
    }
    deploy();
  });
  els.watchDemo.addEventListener("click", () => {
    scrollToTarget("#cop");
    window.setTimeout(() => {
      if (!els.agree.checked) {
        els.agree.checked = true;
        deploy();
      }
    }, 700);
  });
  els.repent.addEventListener("click", () => {
    resetDeployment();
    els.form.reset();
    updateRuthlessness();
    showToast("🌱 +100 good karma. Thanks for being cool.");
  });
  els.tryAgain.addEventListener("click", () => {
    resetDeployment();
    scrollToTarget("#cop");
  });

  buildTicker();
  animateStats();
  updateRuthlessness();
})();
