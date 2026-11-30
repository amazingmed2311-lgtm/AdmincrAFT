(() => {
  "use strict";

  const $ = (selector) => document.querySelector(selector);
  const $$ = (selector) => [...document.querySelectorAll(selector)];
  const canvas = $("#worldCanvas");
  const context = canvas.getContext("2d");

  const panels = {
    multiplayer: $("#multiplayerPanel"),
    admin: $("#adminPanel"),
    arena: $("#arenaPanel"),
    settings: $("#settingsPanel"),
    credits: $("#creditsPanel")
  };

  const blockTypes = ["grass", "dirt", "stone", "wood", "glass", "obsidian"];
  const palette = {
    grass: { top: "#75b94e", side: "#517f39", dark: "#3b622d" },
    dirt: { top: "#8f6542", side: "#70492f", dark: "#553724" },
    stone: { top: "#858d88", side: "#646c68", dark: "#4a504d" },
    sand: { top: "#d4c47b", side: "#a99a5d", dark: "#897c4c" },
    water: { top: "rgba(68, 143, 164, .74)", side: "rgba(39, 96, 121, .8)", dark: "#2a687d" },
    wood: { top: "#a47a48", side: "#745033", dark: "#543823" },
    leaves: { top: "#4c9141", side: "#347033", dark: "#28552a" },
    glass: { top: "rgba(181, 231, 235, .58)", side: "rgba(120, 194, 204, .38)", dark: "rgba(79, 145, 158, .5)" },
    obsidian: { top: "#3e3654", side: "#29243d", dark: "#1c192a" }
  };

  const settings = {
    renderDistance: 12,
    fov: 78,
    sensitivity: 55,
    clouds: true
  };

  const state = {
    mode: "menu",
    selectedSlot: 0,
    selectedServer: "Sovereign SMP",
    weather: "clear",
    time: 68,
    fly: false,
    god: false,
    paused: false,
    keys: new Set(),
    player: {
      x: 14.5,
      y: 5,
      z: 14.5,
      yaw: .5,
      pitch: .12,
      jump: 0,
      velocityY: 0
    },
    arena: {
      progress: 0,
      step: 0,
      timer: 30,
      interval: null
    }
  };

  const worldSize = 32;
  const waterLevel = 2;
  const heights = Array.from({ length: worldSize }, () => Array(worldSize).fill(0));
  const surfaces = Array.from({ length: worldSize }, () => Array(worldSize).fill("grass"));
  const clouds = Array.from({ length: 11 }, (_, index) => ({
    x: (index * 173) % 900,
    y: 55 + (index * 47) % 210,
    width: 80 + (index * 19) % 90,
    speed: 4 + (index % 4)
  }));
  const rain = Array.from({ length: 130 }, (_, index) => ({
    x: (index * 97) % 1000,
    y: (index * 53) % 800,
    speed: 520 + (index % 7) * 45
  }));

  let lastFrame = performance.now();
  let toastTimer;
  let audioContext;
  let touchLook;

  function hash(x, z) {
    const value = Math.sin(x * 127.1 + z * 311.7) * 43758.5453;
    return value - Math.floor(value);
  }

  function clamp(value, min, max) {
    return Math.max(min, Math.min(max, value));
  }

  function inBounds(x, z) {
    return x >= 0 && z >= 0 && x < worldSize && z < worldSize;
  }

  function heightAt(x, z) {
    const gridX = Math.floor(x);
    const gridZ = Math.floor(z);
    return inBounds(gridX, gridZ) ? heights[gridX][gridZ] : 9;
  }

  function generateWorld() {
    for (let x = 0; x < worldSize; x += 1) {
      for (let z = 0; z < worldSize; z += 1) {
        const waves = Math.sin(x * .32) * .9 + Math.cos(z * .27) * .8;
        const ridge = Math.sin((x + z) * .18) * .55;
        const noise = (hash(x, z) - .5) * 1.8;
        const rawHeight = clamp(Math.round(3.4 + waves + ridge + noise), 1, 6);
        heights[x][z] = Math.max(rawHeight, waterLevel);
        surfaces[x][z] = rawHeight < waterLevel ? "water" : rawHeight === waterLevel ? "sand" : "grass";
      }
    }

    for (let x = 12; x <= 18; x += 1) {
      for (let z = 12; z <= 18; z += 1) {
        heights[x][z] = 4;
        surfaces[x][z] = "grass";
      }
    }

    for (let x = 20; x <= 23; x += 1) {
      for (let z = 20; z <= 23; z += 1) {
        const edge = x === 20 || x === 23 || z === 20 || z === 23;
        heights[x][z] = edge ? 9 : 5;
        surfaces[x][z] = edge ? "obsidian" : "stone";
      }
    }

    [
      [7, 9],
      [9, 23],
      [24, 8],
      [26, 25],
      [5, 18]
    ].forEach(([x, z]) => {
      const base = heights[x][z];
      heights[x][z] = base + 3;
      surfaces[x][z] = "wood";
      [
        [1, 0],
        [-1, 0],
        [0, 1],
        [0, -1],
        [1, 1],
        [-1, -1]
      ].forEach(([dx, dz], index) => {
        if (!inBounds(x + dx, z + dz)) return;
        heights[x + dx][z + dz] = base + (index < 4 ? 4 : 3);
        surfaces[x + dx][z + dz] = "leaves";
      });
    });
  }

  function saveWorld() {
    try {
      localStorage.setItem("admincraft-save-v1", JSON.stringify({
        heights,
        surfaces,
        settings,
        time: state.time,
        weather: state.weather,
        fly: state.fly,
        god: state.god,
        player: {
          x: state.player.x,
          z: state.player.z,
          yaw: state.player.yaw,
          pitch: state.player.pitch
        }
      }));
      return true;
    } catch {
      return false;
    }
  }

  function loadWorld() {
    try {
      const saved = JSON.parse(localStorage.getItem("admincraft-save-v1"));
      const validGrid = (grid) => Array.isArray(grid)
        && grid.length === worldSize
        && grid.every((row) => Array.isArray(row) && row.length === worldSize);
      if (!saved || !validGrid(saved.heights) || !validGrid(saved.surfaces)) return;
      for (let x = 0; x < worldSize; x += 1) {
        for (let z = 0; z < worldSize; z += 1) {
          heights[x][z] = clamp(Number(saved.heights[x][z]) || 1, 1, 11);
          surfaces[x][z] = palette[saved.surfaces[x][z]] ? saved.surfaces[x][z] : "grass";
        }
      }
      settings.renderDistance = clamp(Number(saved.settings?.renderDistance) || settings.renderDistance, 7, 18);
      settings.fov = clamp(Number(saved.settings?.fov) || settings.fov, 60, 100);
      settings.sensitivity = clamp(Number(saved.settings?.sensitivity) || settings.sensitivity, 10, 100);
      settings.clouds = saved.settings?.clouds !== false;
      const savedTime = Number(saved.time);
      if (Number.isFinite(savedTime)) state.time = clamp(savedTime, 0, 100);
      state.weather = saved.weather === "rain" ? "rain" : "clear";
      state.fly = saved.fly === true;
      state.god = saved.god === true;
      state.player.x = clamp(Number(saved.player?.x) || state.player.x, 1.1, worldSize - 1.1);
      state.player.z = clamp(Number(saved.player?.z) || state.player.z, 1.1, worldSize - 1.1);
      const savedYaw = Number(saved.player?.yaw);
      const savedPitch = Number(saved.player?.pitch);
      if (Number.isFinite(savedYaw)) state.player.yaw = savedYaw;
      if (Number.isFinite(savedPitch)) state.player.pitch = clamp(savedPitch, -.48, .62);
    } catch {
      return;
    }
  }

  function syncSettingsUi() {
    $("#renderDistance").value = settings.renderDistance;
    $("#renderValue").textContent = `${settings.renderDistance} chunks`;
    $("#fovSlider").value = settings.fov;
    $("#fovValue").textContent = `${settings.fov}°`;
    $("#sensitivitySlider").value = settings.sensitivity;
    $("#sensitivityValue").textContent = `${settings.sensitivity}%`;
    $("#cloudToggle").checked = settings.clouds;
    $("#timeSlider").value = state.time;
    $("#weatherLabel").textContent = state.weather.toUpperCase();
    $('[data-command="fly"]').classList.toggle("active", state.fly);
    $('[data-command="god"]').classList.toggle("active", state.god);
  }

  function resizeCanvas() {
    const ratio = Math.min(window.devicePixelRatio || 1, 1.6);
    canvas.width = Math.floor(window.innerWidth * ratio);
    canvas.height = Math.floor(window.innerHeight * ratio);
    context.setTransform(ratio, 0, 0, ratio, 0, 0);
    context.imageSmoothingEnabled = false;
  }

  function skyColors() {
    const t = state.time / 100;
    if (state.weather === "rain") return ["#4b5c5f", "#6a7370", "#50605d"];
    if (t < .2 || t > .88) return ["#071221", "#18344d", "#2f4960"];
    if (t > .62) return ["#425c71", "#e5905a", "#f0c374"];
    return ["#5599c1", "#88c4d6", "#b6d7c9"];
  }

  function drawSky(time) {
    const width = window.innerWidth;
    const height = window.innerHeight;
    const colors = skyColors();
    const gradient = context.createLinearGradient(0, 0, 0, height);
    gradient.addColorStop(0, colors[0]);
    gradient.addColorStop(.56, colors[1]);
    gradient.addColorStop(1, colors[2]);
    context.fillStyle = gradient;
    context.fillRect(0, 0, width, height);

    const sunX = width * (.16 + state.time / 145);
    const sunY = height * (.74 - Math.sin((state.time / 100) * Math.PI) * .62);
    context.fillStyle = state.time > 84 || state.time < 18 ? "#d9e5df" : "#ffe59b";
    context.shadowColor = context.fillStyle;
    context.shadowBlur = 34;
    context.fillRect(Math.round(sunX / 8) * 8, Math.round(sunY / 8) * 8, 42, 42);
    context.shadowBlur = 0;

    if (settings.clouds) {
      context.globalAlpha = state.weather === "rain" ? .34 : .68;
      context.fillStyle = "#eef3e7";
      clouds.forEach((cloud, index) => {
        const x = (cloud.x + time * cloud.speed + index * 90) % (width + 260) - 130;
        const y = cloud.y * (height / 800);
        const unit = Math.max(5, Math.round(width / 190));
        context.fillRect(x, y, cloud.width, unit * 3);
        context.fillRect(x + unit * 3, y - unit * 2, cloud.width * .58, unit * 3);
        context.fillRect(x + unit * 8, y + unit * 2, cloud.width * .7, unit * 2);
      });
      context.globalAlpha = 1;
    }
  }

  function project(vertex, camera) {
    const dx = vertex.x - camera.x;
    const dy = vertex.y - camera.y;
    const dz = vertex.z - camera.z;
    const sinYaw = Math.sin(camera.yaw);
    const cosYaw = Math.cos(camera.yaw);
    const horizontal = dx * cosYaw - dz * sinYaw;
    const forward = dx * sinYaw + dz * cosYaw;
    const sinPitch = Math.sin(camera.pitch);
    const cosPitch = Math.cos(camera.pitch);
    const vertical = dy * cosPitch - forward * sinPitch;
    const depth = dy * sinPitch + forward * cosPitch;
    if (depth < .18) return null;
    const focal = (window.innerWidth * .64) / Math.tan((settings.fov * Math.PI / 180) / 2);
    return {
      x: window.innerWidth / 2 + horizontal * focal / depth,
      y: window.innerHeight / 2 - vertical * focal / depth,
      depth
    };
  }

  function faceType(cellType, level, columnHeight) {
    if (cellType === "wood" || cellType === "leaves" || cellType === "glass" || cellType === "obsidian") return cellType;
    if (level === columnHeight - 1) return cellType;
    return level < columnHeight - 3 ? "stone" : "dirt";
  }

  function addFace(faces, vertices, type, shade, camera, seed) {
    const points = vertices.map((vertex) => project(vertex, camera));
    if (points.some((point) => !point)) return;
    const offscreen = points.every((point) => point.x < -80 || point.x > window.innerWidth + 80 || point.y < -80 || point.y > window.innerHeight + 80);
    if (offscreen) return;
    faces.push({
      points,
      depth: points.reduce((sum, point) => sum + point.depth, 0) / points.length,
      type,
      shade,
      seed
    });
  }

  function buildFaces(camera) {
    const faces = [];
    const radius = settings.renderDistance;
    const minX = clamp(Math.floor(camera.x - radius), 0, worldSize - 1);
    const maxX = clamp(Math.ceil(camera.x + radius), 0, worldSize - 1);
    const minZ = clamp(Math.floor(camera.z - radius), 0, worldSize - 1);
    const maxZ = clamp(Math.ceil(camera.z + radius), 0, worldSize - 1);
    const directions = [
      { dx: -1, dz: 0, shade: "dark", vertices: (x, z, y) => [{ x, y, z }, { x, y, z: z + 1 }, { x, y: y + 1, z: z + 1 }, { x, y: y + 1, z }] },
      { dx: 1, dz: 0, shade: "side", vertices: (x, z, y) => [{ x: x + 1, y, z: z + 1 }, { x: x + 1, y, z }, { x: x + 1, y: y + 1, z }, { x: x + 1, y: y + 1, z: z + 1 }] },
      { dx: 0, dz: -1, shade: "side", vertices: (x, z, y) => [{ x: x + 1, y, z }, { x, y, z }, { x, y: y + 1, z }, { x: x + 1, y: y + 1, z }] },
      { dx: 0, dz: 1, shade: "dark", vertices: (x, z, y) => [{ x, y, z: z + 1 }, { x: x + 1, y, z: z + 1 }, { x: x + 1, y: y + 1, z: z + 1 }, { x, y: y + 1, z: z + 1 }] }
    ];

    for (let x = minX; x <= maxX; x += 1) {
      for (let z = minZ; z <= maxZ; z += 1) {
        const distance = Math.hypot(x + .5 - camera.x, z + .5 - camera.z);
        if (distance > radius + 1) continue;
        const columnHeight = heights[x][z];
        const cellType = surfaces[x][z];
        addFace(faces, [
          { x, y: columnHeight, z },
          { x: x + 1, y: columnHeight, z },
          { x: x + 1, y: columnHeight, z: z + 1 },
          { x, y: columnHeight, z: z + 1 }
        ], cellType, "top", camera, x * 37 + z * 61);

        directions.forEach((direction, directionIndex) => {
          const neighborX = x + direction.dx;
          const neighborZ = z + direction.dz;
          const neighborHeight = inBounds(neighborX, neighborZ) ? heights[neighborX][neighborZ] : 0;
          for (let level = neighborHeight; level < columnHeight; level += 1) {
            addFace(
              faces,
              direction.vertices(x, z, level),
              faceType(cellType, level, columnHeight),
              direction.shade,
              camera,
              x * 53 + z * 29 + level * 11 + directionIndex
            );
          }
        });
      }
    }
    return faces.sort((a, b) => b.depth - a.depth);
  }

  function drawFace(face) {
    const colors = palette[face.type] || palette.stone;
    context.beginPath();
    face.points.forEach((point, index) => {
      if (index === 0) context.moveTo(point.x, point.y);
      else context.lineTo(point.x, point.y);
    });
    context.closePath();
    context.fillStyle = colors[face.shade];
    context.fill();
    context.strokeStyle = "rgba(14, 20, 16, .33)";
    context.lineWidth = clamp(1.6 - face.depth * .035, .45, 1.2);
    context.stroke();

    if (face.depth < 12 && face.type !== "water" && face.type !== "glass") {
      const centerX = face.points.reduce((sum, point) => sum + point.x, 0) / 4;
      const centerY = face.points.reduce((sum, point) => sum + point.y, 0) / 4;
      const size = clamp(9 / face.depth, .8, 3);
      const offsetX = ((face.seed % 7) - 3) * size * .7;
      const offsetY = (((face.seed * 3) % 5) - 2) * size * .55;
      context.globalAlpha = .14;
      context.fillStyle = face.shade === "top" ? "#fff" : "#07100a";
      context.fillRect(centerX + offsetX, centerY + offsetY, size * 1.8, size);
      context.globalAlpha = 1;
    }
  }

  function cameraForFrame(time) {
    if (state.mode === "game") {
      const player = state.player;
      return {
        x: player.x,
        y: heightAt(player.x, player.z) + 1.7 + player.jump,
        z: player.z,
        yaw: player.yaw,
        pitch: player.pitch
      };
    }
    const targetX = 18;
    const targetZ = 18;
    const radius = 13.5;
    const angle = time * .000018;
    const x = targetX + Math.sin(angle) * radius;
    const z = targetZ + Math.cos(angle) * radius;
    return {
      x,
      y: 10.5,
      z,
      yaw: Math.atan2(targetX - x, targetZ - z),
      pitch: .31
    };
  }

  function drawRain(delta) {
    if (state.weather !== "rain") return;
    context.strokeStyle = "rgba(193, 220, 221, .48)";
    context.lineWidth = 1;
    rain.forEach((drop) => {
      drop.y += drop.speed * delta;
      drop.x -= drop.speed * delta * .12;
      if (drop.y > window.innerHeight + 30) {
        drop.y = -30;
        drop.x = Math.random() * window.innerWidth;
      }
      if (drop.x < -20) drop.x = window.innerWidth + 20;
      context.beginPath();
      context.moveTo(drop.x, drop.y);
      context.lineTo(drop.x - 6, drop.y + 22);
      context.stroke();
    });
  }

  function updatePlayer(delta) {
    if (state.mode !== "game" || state.paused) return;
    const player = state.player;
    const speed = (state.fly ? 7.2 : 4.35) * delta;
    let forward = 0;
    let strafe = 0;
    if (state.keys.has("KeyW")) forward += 1;
    if (state.keys.has("KeyS")) forward -= 1;
    if (state.keys.has("KeyD")) strafe += 1;
    if (state.keys.has("KeyA")) strafe -= 1;

    if (forward || strafe) {
      const length = Math.hypot(forward, strafe);
      forward /= length;
      strafe /= length;
      const dx = (Math.sin(player.yaw) * forward + Math.cos(player.yaw) * strafe) * speed;
      const dz = (Math.cos(player.yaw) * forward - Math.sin(player.yaw) * strafe) * speed;
      const nextX = clamp(player.x + dx, 1.1, worldSize - 1.1);
      const nextZ = clamp(player.z + dz, 1.1, worldSize - 1.1);
      const currentHeight = heightAt(player.x, player.z);
      if (state.fly || heightAt(nextX, player.z) <= currentHeight + 1) player.x = nextX;
      if (state.fly || heightAt(player.x, nextZ) <= currentHeight + 1) player.z = nextZ;
    }

    if (state.fly) {
      if (state.keys.has("Space")) player.jump = clamp(player.jump + delta * 4, 0, 7);
      if (state.keys.has("ShiftLeft") || state.keys.has("ShiftRight")) player.jump = clamp(player.jump - delta * 4, 0, 7);
      player.velocityY = 0;
    } else {
      player.velocityY -= 15 * delta;
      player.jump += player.velocityY * delta;
      if (player.jump <= 0) {
        player.jump = 0;
        player.velocityY = 0;
      }
    }

    player.y = heightAt(player.x, player.z) + 1.7 + player.jump;
    $("#coordinates").textContent = `XYZ ${player.x.toFixed(1)} / ${player.y.toFixed(1)} / ${player.z.toFixed(1)}`;
  }

  function render(time) {
    const delta = Math.min((time - lastFrame) / 1000, .05);
    lastFrame = time;
    updatePlayer(delta);
    drawSky(time / 1000);
    const camera = cameraForFrame(time);
    buildFaces(camera).forEach(drawFace);
    drawRain(delta);
    requestAnimationFrame(render);
  }

  function closePanels(returnToPause = true) {
    Object.values(panels).forEach((panel) => {
      panel.hidden = true;
    });
    document.body.classList.remove("panel-open");
    if (returnToPause && state.mode === "game" && state.paused) {
      $("#pausePanel").hidden = false;
      document.body.classList.add("paused");
    }
  }

  function openPanel(name) {
    closePanels(false);
    const panel = panels[name];
    if (!panel) return;
    panel.hidden = false;
    document.body.classList.add("panel-open");
    if (name === "arena") resetArena();
    playClick(320);
  }

  function playClick(frequency = 240) {
    try {
      audioContext ||= new AudioContext();
      const oscillator = audioContext.createOscillator();
      const gain = audioContext.createGain();
      oscillator.type = "square";
      oscillator.frequency.value = frequency;
      gain.gain.setValueAtTime(.025, audioContext.currentTime);
      gain.gain.exponentialRampToValueAtTime(.001, audioContext.currentTime + .055);
      oscillator.connect(gain).connect(audioContext.destination);
      oscillator.start();
      oscillator.stop(audioContext.currentTime + .06);
    } catch {
      return;
    }
  }

  function showToast(message) {
    window.clearTimeout(toastTimer);
    const toast = $("#toast");
    toast.textContent = message;
    toast.hidden = false;
    toastTimer = window.setTimeout(() => {
      toast.hidden = true;
    }, 3200);
  }

  function addFeed(message) {
    const feed = $("#eventFeed");
    const entry = document.createElement("div");
    entry.className = "feed-item";
    entry.textContent = message;
    feed.prepend(entry);
    while (feed.children.length > 4) feed.lastElementChild.remove();
    window.setTimeout(() => entry.remove(), 5000);
  }

  function startGame(server = "Sovereign Valley") {
    closePanels(false);
    state.mode = "game";
    state.paused = false;
    $("#menuScreen").hidden = true;
    $(".topbar").hidden = true;
    $("#gameHud").hidden = false;
    $("#pausePanel").hidden = true;
    document.body.classList.add("in-game");
    document.body.classList.remove("paused");
    addFeed(`Joined ${server} as OWNER`);
    addFeed("Tip: click the world to capture your mouse");
    canvas.requestPointerLock?.();
    playClick(160);
  }

  function returnToTitle() {
    const saved = saveWorld();
    document.exitPointerLock?.();
    state.mode = "menu";
    state.paused = false;
    $("#menuScreen").hidden = false;
    $(".topbar").hidden = false;
    $("#gameHud").hidden = true;
    $("#pausePanel").hidden = true;
    document.body.classList.remove("in-game", "paused");
    closePanels(false);
    showToast(saved ? "World saved locally" : "Returned to title without saving");
  }

  function pauseGame() {
    if (state.mode !== "game") return;
    state.paused = true;
    $("#pausePanel").hidden = false;
    document.body.classList.add("paused");
  }

  function resumeGame() {
    state.paused = false;
    $("#pausePanel").hidden = true;
    document.body.classList.remove("paused");
    canvas.requestPointerLock?.();
  }

  function raycastTarget(maxDistance = 6) {
    const player = state.player;
    const horizontal = Math.cos(player.pitch);
    const direction = {
      x: Math.sin(player.yaw) * horizontal,
      y: -Math.sin(player.pitch),
      z: Math.cos(player.yaw) * horizontal
    };
    const origin = {
      x: player.x,
      y: heightAt(player.x, player.z) + 1.7 + player.jump,
      z: player.z
    };
    let previous;
    for (let distance = .2; distance <= maxDistance; distance += .075) {
      const sample = {
        x: origin.x + direction.x * distance,
        y: origin.y + direction.y * distance,
        z: origin.z + direction.z * distance
      };
      const cell = {
        x: Math.floor(sample.x),
        y: Math.floor(sample.y),
        z: Math.floor(sample.z)
      };
      if (!inBounds(cell.x, cell.z)) break;
      if (cell.y >= 0 && cell.y < heights[cell.x][cell.z]) {
        return {
          hit: { x: cell.x, z: cell.z },
          place: previous ? { x: previous.x, z: previous.z } : null
        };
      }
      previous = cell;
    }
    return null;
  }

  function editBlock(action) {
    if (state.mode !== "game" || state.paused) return;
    const ray = raycastTarget();
    if (!ray) {
      addFeed("No block in reach");
      return;
    }
    if (action === "break") {
      const target = ray.hit;
      if (heights[target.x][target.z] <= 1) {
        addFeed("Bedrock cannot be broken");
        return;
      }
      heights[target.x][target.z] -= 1;
      if (surfaces[target.x][target.z] !== "wood" && surfaces[target.x][target.z] !== "leaves") {
        surfaces[target.x][target.z] = heights[target.x][target.z] <= waterLevel ? "sand" : "dirt";
      }
      addFeed(`Broke block at ${target.x}, ${target.z}`);
      playClick(110);
    } else {
      const target = ray.place;
      if (!target || !inBounds(target.x, target.z)) return;
      const playerCellX = Math.floor(state.player.x);
      const playerCellZ = Math.floor(state.player.z);
      if (target.x === playerCellX && target.z === playerCellZ) {
        addFeed("Cannot place a block inside the player");
        return;
      }
      if (heights[target.x][target.z] >= 11) {
        addFeed("Build limit reached");
        return;
      }
      heights[target.x][target.z] += 1;
      surfaces[target.x][target.z] = blockTypes[state.selectedSlot];
      addFeed(`Placed ${blockTypes[state.selectedSlot]} block`);
      playClick(180);
    }
  }

  function selectSlot(index) {
    state.selectedSlot = index;
    $$(".slot").forEach((slot, slotIndex) => slot.classList.toggle("active", slotIndex === index));
    showToast(`${blockTypes[index].toUpperCase()} selected`);
    playClick(260 + index * 22);
  }

  function runAdminCommand(command, button) {
    if (command === "god") {
      state.god = !state.god;
      button.classList.toggle("active", state.god);
      showToast(state.god ? "Sovereign armor equipped" : "Sovereign armor removed");
    }
    if (command === "fly") {
      state.fly = !state.fly;
      button.classList.toggle("active", state.fly);
      showToast(state.fly ? "Flight enabled — SPACE up, SHIFT down" : "Flight disabled");
    }
    if (command === "weather") {
      state.weather = state.weather === "clear" ? "rain" : "clear";
      $("#weatherLabel").textContent = state.weather.toUpperCase();
      showToast(`Weather set to ${state.weather}`);
    }
    if (command === "time") {
      state.time = 68;
      $("#timeSlider").value = state.time;
      updateClock();
      showToast("Time set to golden hour");
    }
    if ($("#commandFeedback").checked && state.mode === "game") addFeed(`Admin command: ${command}`);
    playClick(420);
  }

  function updateClock() {
    const totalMinutes = Math.round((state.time / 100) * 1440);
    const hours = Math.floor(totalMinutes / 60) % 24;
    const minutes = totalMinutes % 60;
    $("#gameClock").textContent = `${String(hours).padStart(2, "0")}:${String(minutes).padStart(2, "0")}`;
  }

  function resetArena() {
    window.clearInterval(state.arena.interval);
    state.arena.progress = 0;
    state.arena.step = 0;
    state.arena.timer = 30;
    $("#securityBar").style.width = "0%";
    $("#securityValue").textContent = "0%";
    $("#arenaTimer").textContent = "00:30";
    $("#arenaLog").innerHTML = "<p><i>›</i> Simulation ready. Select your first action.</p>";
    $$("[data-arena]").forEach((button) => {
      button.disabled = false;
    });
  }

  function arenaLog(message) {
    const entry = document.createElement("p");
    entry.innerHTML = `<i>›</i> ${message}`;
    $("#arenaLog").appendChild(entry);
    $("#arenaLog").scrollTop = $("#arenaLog").scrollHeight;
  }

  function arenaAction(action) {
    const correctOrder = ["scan", "patch", "shield"];
    if (action !== correctOrder[state.arena.step]) {
      state.arena.progress = clamp(state.arena.progress - 8, 0, 100);
      arenaLog("Counter-trace detected. Sequence rejected.");
      showToast("Wrong sequence — inspect before acting");
      playClick(90);
      return;
    }

    if (state.arena.step === 0) {
      state.arena.interval = window.setInterval(() => {
        state.arena.timer -= 1;
        $("#arenaTimer").textContent = `00:${String(state.arena.timer).padStart(2, "0")}`;
        if (state.arena.timer <= 0) {
          window.clearInterval(state.arena.interval);
          arenaLog("Simulation expired. Resetting node.");
          window.setTimeout(resetArena, 1200);
        }
      }, 1000);
    }

    const gains = [28, 34, 38];
    const messages = [
      "Node mapped. One exposed fictional service found.",
      "Service patched. CipherFox route interrupted.",
      "Shield online. Simulation secured — owner rank awarded."
    ];
    state.arena.progress += gains[state.arena.step];
    state.arena.step += 1;
    $("#securityBar").style.width = `${state.arena.progress}%`;
    $("#securityValue").textContent = `${state.arena.progress}%`;
    arenaLog(messages[state.arena.step - 1]);
    $(`[data-arena="${action}"]`).disabled = true;
    playClick(460 + state.arena.step * 60);
    if (state.arena.progress >= 100) {
      window.clearInterval(state.arena.interval);
      showToast("Arena won: +250 CryptoCoin");
    }
  }

  $$("[data-action]").forEach((button) => {
    button.addEventListener("click", () => {
      const action = button.dataset.action;
      if (action === "singleplayer") startGame();
      else if (action === "quit") showToast("Nice try — browser clients do not rage quit");
      else openPanel(action);
    });
  });

  $$("[data-close]").forEach((button) => {
    button.addEventListener("click", () => closePanels());
  });

  $$(".server").forEach((server) => {
    server.addEventListener("click", () => {
      $$(".server").forEach((item) => item.classList.remove("active"));
      server.classList.add("active");
      state.selectedServer = server.dataset.server;
      $("#selectedServer").textContent = `${state.selectedServer} selected`;
      playClick(280);
    });
  });

  $("#joinSelected").addEventListener("click", () => startGame(state.selectedServer));
  $("#directConnect").addEventListener("click", () => {
    const address = $("#serverAddress").value.trim();
    if (!address) {
      showToast("Enter a server address");
      return;
    }
    startGame(address);
  });

  $$(".admin-command").forEach((button) => {
    button.addEventListener("click", () => runAdminCommand(button.dataset.command, button));
  });

  $("#timeSlider").addEventListener("input", (event) => {
    state.time = Number(event.target.value);
    updateClock();
  });

  $("#renderDistance").addEventListener("input", (event) => {
    settings.renderDistance = Number(event.target.value);
    $("#renderValue").textContent = `${settings.renderDistance} chunks`;
  });

  $("#fovSlider").addEventListener("input", (event) => {
    settings.fov = Number(event.target.value);
    $("#fovValue").textContent = `${settings.fov}°`;
  });

  $("#sensitivitySlider").addEventListener("input", (event) => {
    settings.sensitivity = Number(event.target.value);
    $("#sensitivityValue").textContent = `${settings.sensitivity}%`;
  });

  $("#cloudToggle").addEventListener("change", (event) => {
    settings.clouds = event.target.checked;
  });

  $("#fullscreenButton").addEventListener("click", () => {
    if (document.fullscreenElement) document.exitFullscreen();
    else document.documentElement.requestFullscreen?.();
  });

  $$("[data-arena]").forEach((button) => {
    button.addEventListener("click", () => arenaAction(button.dataset.arena));
  });

  $$(".slot").forEach((slot, index) => {
    slot.addEventListener("click", () => selectSlot(index));
  });

  $("#resumeGame").addEventListener("click", resumeGame);
  $$("[data-pause-action]").forEach((button) => {
    button.addEventListener("click", () => {
      const action = button.dataset.pauseAction;
      if (action === "title") {
        returnToTitle();
        return;
      }
      $("#pausePanel").hidden = true;
      document.body.classList.remove("paused");
      openPanel(action);
    });
  });

  window.addEventListener("keydown", (event) => {
    if (event.code === "Escape") {
      event.preventDefault();
      if (document.body.classList.contains("panel-open")) {
        closePanels();
      } else if (state.mode === "game" && state.paused) {
        resumeGame();
      } else if (state.mode === "game") {
        document.exitPointerLock?.();
        pauseGame();
      }
      return;
    }
    if (event.code.startsWith("Digit")) {
      const index = Number(event.code.slice(5)) - 1;
      if (index >= 0 && index < blockTypes.length) selectSlot(index);
    }
    if (event.code === "Space" && state.mode === "game" && !state.paused && !state.fly && state.player.jump === 0) {
      state.player.velocityY = 6.1;
    }
    state.keys.add(event.code);
  });

  window.addEventListener("keyup", (event) => {
    state.keys.delete(event.code);
  });

  window.addEventListener("mousemove", (event) => {
    if (state.mode !== "game" || state.paused || document.pointerLockElement !== canvas) return;
    const factor = settings.sensitivity / 14000;
    state.player.yaw += event.movementX * factor;
    state.player.pitch = clamp(state.player.pitch + event.movementY * factor, -.48, .62);
  });

  canvas.addEventListener("mousedown", (event) => {
    if (state.mode !== "game") return;
    if (event.sourceCapabilities?.firesTouchEvents) return;
    if (document.pointerLockElement !== canvas) {
      canvas.requestPointerLock?.();
      return;
    }
    editBlock(event.button === 2 ? "place" : "break");
  });

  canvas.addEventListener("contextmenu", (event) => event.preventDefault());

  canvas.addEventListener("pointerdown", (event) => {
    if (event.pointerType === "mouse" || state.mode !== "game" || state.paused) return;
    touchLook = { id: event.pointerId, x: event.clientX, y: event.clientY };
    canvas.setPointerCapture?.(event.pointerId);
  });

  canvas.addEventListener("pointermove", (event) => {
    if (!touchLook || event.pointerId !== touchLook.id) return;
    const factor = settings.sensitivity / 7000;
    state.player.yaw += (event.clientX - touchLook.x) * factor;
    state.player.pitch = clamp(state.player.pitch + (event.clientY - touchLook.y) * factor, -.48, .62);
    touchLook.x = event.clientX;
    touchLook.y = event.clientY;
  });

  function endTouchLook(event) {
    if (touchLook?.id === event.pointerId) touchLook = null;
  }

  canvas.addEventListener("pointerup", endTouchLook);
  canvas.addEventListener("pointercancel", endTouchLook);

  document.addEventListener("pointerlockchange", () => {
    if (state.mode !== "game") return;
    if (document.pointerLockElement === canvas) {
      state.paused = false;
      $("#pausePanel").hidden = true;
      document.body.classList.remove("paused");
    } else if (!document.body.classList.contains("panel-open")) {
      pauseGame();
    }
  });

  $$(".mobile-move button").forEach((button) => {
    const code = button.dataset.key;
    ["pointerdown", "touchstart"].forEach((eventName) => {
      button.addEventListener(eventName, (event) => {
        event.preventDefault();
        state.keys.add(code);
      });
    });
    ["pointerup", "pointercancel", "touchend"].forEach((eventName) => {
      button.addEventListener(eventName, () => state.keys.delete(code));
    });
  });

  $$("[data-mobile-action]").forEach((button) => {
    button.addEventListener("click", () => editBlock(button.dataset.mobileAction));
  });

  window.addEventListener("resize", resizeCanvas);
  window.addEventListener("beforeunload", saveWorld);

  generateWorld();
  loadWorld();
  syncSettingsUi();
  resizeCanvas();
  updateClock();
  requestAnimationFrame(render);
})();
