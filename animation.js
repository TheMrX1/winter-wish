"use strict";

const canvas = document.querySelector("#scene");
const context = canvas.getContext("2d");
const snowCanvas = document.querySelector("#snow");
const snowContext = snowCanvas.getContext("2d");
const message = document.querySelector("#message");
const progress = document.querySelector("#progress");
const codeLines = [...document.querySelectorAll(".code li")];
const replay = document.querySelector("#replay");
const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");

const width = 440;
const height = 465;
const center = width / 2;
const treeTop = 82;
const treeBase = 399;
const heartCenter = 214;
const topperY = 63;
const telegramParams = new URLSearchParams(location.hash.slice(1));
const pageParams = new URLSearchParams(location.search);
const forFriends = (telegramParams.get("tgWebAppStartParam") ??
  pageParams.get("tgWebAppStartParam") ?? pageParams.get("variant")) === "friends";
const heading = message.parentElement;
const caption = forFriends ? "Поздравляю с Новым 2027 Годом!" : heading.getAttribute("aria-label");
heading.setAttribute("aria-label", caption);
document.querySelector("#wish").textContent = `'${caption}'`;
if (forFriends) {
  canvas.setAttribute("aria-label", "Золотая звезда мигает на ёлке. Со снегом подлетают цифры, и игрушечный молоток превращает 20 72 в 20 27");
  document.querySelectorAll("[data-star-name]").forEach(element => {
    element.textContent = "star";
  });
}
const garlandStart = 4.9;
const garlandDuration = 5.8;
const duration = garlandStart + garlandDuration;
const rotationPeriod = 19;
const tilt = .105;
const glyphs = "01{}<>/+=:;*#[]letconstawait";
const branchGlyphs = forFriends
  ? "happy new year cheers friends с новым годом bonne année "
  : "love you тебя люблю je t’aime ich liebe dich te amo kocham Cię ";
const garland = "const light = tree.glow(); await light.spiralTo(tree.top); ";
const pink = ["#80102e", "#c91c3b", "#fa334d", "#ff788e", "#ffd7e1"];
const green = ["#021a17","#05342c","#0c594a","#14816b","#2bb497","#71e3c6","#c1ffed","#f3fffc"];
const gold = ["#8b662c", "#b78e42", "#e6b764", "#ffda88", "#fff3ce"];

const clamp = (n, min = 0, max = 1) => Math.min(max, Math.max(min, n));
const mix = (start, end, amount) => start + (end - start) * amount;
function ease(t) {
  t = clamp(t);
  return t * t * (3 - 2 * t);
}

let seed = 9413;
function random() {
  seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
  return seed / 4294967296;
}

function insideHeart(x, y) {
  return (x * x + y * y - 1) ** 3 < x * x * y ** 3;
}

const heartArt = document.createElement("canvas");
heartArt.width = 440;
heartArt.height = 440;
const heartInk = heartArt.getContext("2d");
heartInk.scale(2, 2);
heartInk.translate(110, 110);
const heartOutline = new Path2D();
heartOutline.moveTo(0, -52);
heartOutline.bezierCurveTo(-39, -103, -100, -77, -95, -25);
heartOutline.bezierCurveTo(-92, 20, -44, 51, 0, 83);
heartOutline.bezierCurveTo(44, 51, 92, 20, 95, -25);
heartOutline.bezierCurveTo(100, -77, 39, -103, 0, -52);
heartInk.save();
heartInk.clip(heartOutline);
const heartFill = heartInk.createLinearGradient(-58, -75, 55, 82);
heartFill.addColorStop(0, "#a01837");
heartFill.addColorStop(.38, "#641324");
heartFill.addColorStop(1, "#360512");
heartInk.fillStyle = heartFill;
heartInk.fill(heartOutline);
heartInk.font = "bold 6px monospace";
heartInk.textAlign = "center";
heartInk.textBaseline = "middle";
for (let y = -84; y <= 85; y += 4.1) {
  for (let x = -95; x <= 95; x += 4.2) {
    if (!insideHeart(x / 91, -y / 83)) continue;
    const left = Math.exp(-((x + 51) ** 2 + (y + 55) ** 2 * 1.25) / 1450);
    const right = Math.exp(-((x - 43) ** 2 + (y + 66) ** 2) / 900);
    const sheenY = (Math.abs(x + 5) - 2) * .66 - 16;
    const centerLight = Math.exp(-((y + sheenY) ** 2 / 130 + (x + 5) ** 2 / 1900));
    heartInk.fillStyle = pink[Math.floor(clamp(1 + left * 2.9 + right * 1.8 + centerLight * 2.3 + random() * 1.2, 0, 4))];
    heartInk.globalAlpha = .63 + random() * .37;
    heartInk.fillText(glyphs[Math.floor(random() * glyphs.length)], x + random() - .5, y + random() - .5);
  }
}
heartInk.restore();

// Each bough carries smaller drooping sprays. Their highlights rotate with the tree.
const tiers = [
  { start: 0, end: 83, width: 43, count: 8 },
  { start: 50, end: 132, width: 62, count: 10 },
  { start: 97, end: 181, width: 81, count: 12 },
  { start: 144, end: 230, width: 102, count: 14 },
  { start: 192, end: 277, width: 121, count: 16 },
  { start: 238, end: 326, width: 146, count: 18 }
];
const foliage = [];
const tau = Math.PI * 2;
for (const [tierIndex, tier] of tiers.entries()) {
  const offset = random() * tau;
  for (let branch = 0; branch < tier.count; branch++) {
    const axis = offset + tau * branch / tier.count;
    const reach = tier.width * (.91 + .12 * random());
    const sag = random() * 10 - 5;
    const shade = random() * .65;
    for (let i = 0; i < 320; i++) {
      const u = random() ** .66;
      const side = random() * 2 - 1;
      const lobe = Math.cos(side * 10 + u * 1.8);
      const spread = 1 - side * side;
      const angle = axis + (side * 3.55 + .23 * Math.sin(u * 6)) / tier.count;
      const thickness = random();
      const radius = reach * u ** 1.13 * (.72 + .17 * spread + .045 * lobe + thickness * .1);
      const drop = u ** 3 * (sag + 14 * spread + 5 * lobe - 10);
      const y = mix(tier.start, tier.end, u) + drop + (random() - .5) * 7;
      const frost = Math.exp(-((u - .846 - .037 * lobe) ** 2) / .012);
      const light = .32 + shade + spread * .67 + lobe * .24 + frost * (3.37 + spread * 2.26) + random() * 1.65;
      foliage.push({
        x: Math.cos(angle) * radius, y, z: Math.sin(angle) * radius,
        light, tierIndex, phase: random() * tau, angle,
        crownRadius: 83 + random() * 38,
        delay: random() * .16 + (tiers.length - 1 - tierIndex) * .083,
        opacity: .82 + random() * .18
      });
    }
  }
}
const cellWidth = 3;
const cellHeight = 3.55;
const columns = Math.ceil(width / cellWidth);
const rows = Math.ceil(height / cellHeight);
const foliageCells = new Array(columns * rows);
const occupiedCells = [];

// Bake the soft light around each letter once, including on high-DPI screens.
const alphabet = [...new Set(branchGlyphs)];
const tile = 32;
const atlas = document.createElement("canvas");
atlas.width = tile * alphabet.length;
atlas.height = tile * green.length;
const ink = atlas.getContext("2d");
ink.textAlign = "center";
ink.textBaseline = "middle";
ink.font = "bold 20px monospace";
for (const [index, color] of green.entries()) {
  ink.fillStyle = color;
  ink.shadowColor = index > 4 ? "#65ffce" : color;
  ink.shadowBlur = 6;
  for (const [key, letter] of alphabet.entries()) {
    const x = (key + .5) * tile;
    const y = (index + .5) * tile;
    ink.fillText(letter, x, y);
    ink.fillText(letter, x, y);
  }
}
const letters = Uint8Array.from(branchGlyphs, symbol => alphabet.indexOf(symbol));
const sparks = Array.from({ length: 69 }, () => ({
  x: random() * width, y: 30 + random() * 400, phase: random() * 6.28, size: .25 + random() * 1
}));

const snowGlyphs = "*+.:{}01#";
const snowFlakes = Array.from({ length: 320 }, () => {
  const plane = random();
  return {
    x: random(),
    y: random(),
    speed: mix(23, 69, plane),
    size: mix(7, 15, plane),
    opacity: mix(.23, .86, plane),
    sway: mix(10, 39, plane),
    phase: random() * Math.PI * 2,
    glyph: Math.floor(random() * snowGlyphs.length)
  };
});
const snowTile = 32;
const snowAtlas = document.createElement("canvas");
snowAtlas.width = snowTile * snowGlyphs.length;
snowAtlas.height = snowTile;
const snowInk = snowAtlas.getContext("2d");
snowInk.font = "bold 21px monospace";
snowInk.textAlign = "center";
snowInk.textBaseline = "middle";
snowInk.fillStyle = "#e4fff8";
snowInk.shadowColor = "#9ff8e8";
snowInk.shadowBlur = 6;
for (let index = 0; index < snowGlyphs.length; index++) {
  snowInk.fillText(snowGlyphs[index], (index + .5) * snowTile, snowTile / 2);
}

let snowWidth = 0;
let snowHeight = 0;
let snowVisible = false;

function resizeSnow() {
  const bounds = snowCanvas.getBoundingClientRect();
  const scale = Math.min(devicePixelRatio || 1, 1.5);
  snowWidth = bounds.width;
  snowHeight = bounds.height;
  snowCanvas.width = Math.round(snowWidth * scale);
  snowCanvas.height = Math.round(snowHeight * scale);
  snowContext.setTransform(scale, 0, 0, scale, 0, 0);
  drawSnow(lastTime - duration);
}

function drawSnow(spinTime) {
  if (spinTime <= 0 || reducedMotion.matches) {
    if (snowVisible) snowContext.clearRect(0, 0, snowWidth, snowHeight);
    snowVisible = false;
    return;
  }
  snowVisible = true;
  snowContext.clearRect(0, 0, snowWidth, snowHeight);

  const density = Math.round(clamp(snowWidth * snowHeight / 2750, 136, snowFlakes.length));
  const fadeIn = ease(spinTime / 1.35);
  const travel = snowHeight + 108;
  for (let index = 0; index < density; index++) {
    const flake = snowFlakes[index];
    for (let tail = 5; tail >= 0; tail--) {
      const sample = spinTime - tail * .078;
      if (sample < 0) continue;
      const y = (flake.y * travel + sample * flake.speed) % travel - 54;
      if (y < -flake.size || y > snowHeight + flake.size) continue;
      const wind = Math.sin(sample * .87 + flake.phase) * flake.sway +
        Math.sin(sample * .27 + flake.phase * .7) * flake.sway * .55;
      const x = flake.x * snowWidth + wind;
      const size = flake.size * (1 - tail * .082);
      const glyph = tail === 0 ? flake.glyph : (flake.glyph + tail) % snowGlyphs.length;
      snowContext.globalAlpha = fadeIn * flake.opacity * (1 - tail / 6) ** 2;
      snowContext.drawImage(snowAtlas, glyph * snowTile, 0, snowTile, snowTile,
        x - size / 2, y - size / 2, size, size);
    }
  }
}

function glow(x, y, radius, color, opacity = 1) {
  const gradient = context.createRadialGradient(x, y, 0, x, y, radius);
  gradient.addColorStop(0, color);
  gradient.addColorStop(1, "transparent");
  context.globalAlpha = opacity;
  context.fillStyle = gradient;
  context.fillRect(x - radius, y - radius, radius * 2, radius * 2);
}

function drawSparks(time, morph) {
  context.fillStyle = "#7cc7aa";
  for (const spark of sparks) {
    context.globalAlpha = .08 + .22 * (.5 + .5 * Math.sin(time * 1.55 + spark.phase));
    const x = spark.x + Math.sin(time * .55 + spark.phase) * (4 + morph * 6);
    context.fillRect(x, spark.y, spark.size, spark.size);
  }
}

function helix(rise) {
  const angle = Math.PI - rise * Math.PI * 2 * 3.55 - .32;
  const radius = mix(140, 8, rise ** .88) * (1 - ease((rise - .94) / .06));
  return {
    x: Math.cos(angle) * radius,
    y: mix(treeBase - 15, topperY + 41, rise) - 25 * ease((rise - .94) / .06),
    z: Math.sin(angle) * radius
  };
}

const spiral = [];
let spiralLength = 0;
for (let step = 0; step <= 1000; step++) {
  const point = helix(step / 1000);
  const last = spiral.at(-1);
  if (last) spiralLength += Math.hypot(point.x - last.x, point.y - last.y, point.z - last.z);
  spiral.push({ ...point, distance: spiralLength });
}
const bulbs = [];
for (const point of spiral) {
  if (!bulbs.length || point.distance - bulbs.at(-1).distance >= 2.55) bulbs.push(point);
}

function positionGarland(cosine, sine) {
  for (const point of spiral) {
    point.depth = point.x * sine + point.z * cosine;
    point.screenX = center + point.x * cosine - point.z * sine;
    point.screenY = point.y + point.depth * .083;
  }
}

function drawGarland(time, head, front) {
  const step = Math.floor((time - garlandStart) * 4);
  if (front) {
    context.beginPath();
    let visible = false;
    for (const point of spiral) {
      if (point.distance > head) break;
      if (point.depth < 0) {
        visible = false;
        continue;
      }
      if (visible) context.lineTo(point.screenX, point.screenY);
      else context.moveTo(point.screenX, point.screenY);
      visible = true;
    }
    context.lineWidth = 1.05;
    context.strokeStyle = "#ffe3a5";
    context.globalAlpha = 1;
    context.shadowColor = "#ffc24c";
    context.shadowBlur = 7;
    context.stroke();
    context.shadowBlur = 0;
  }
  context.font = "bold 5.6px monospace";
  for (let i = 0; i < bulbs.length; i++) {
    const point = bulbs[i];
    if ((point.depth >= 0) !== front || point.distance > head) continue;
    const flare = Math.exp(-(head - point.distance) / 62);
    const pulse = .5 + .5 * Math.sin(time * 2 - i * .18);
    if (front && i % 2 === 0) {
      glow(point.screenX, point.screenY, 7 + flare * 6, "#ffc34ddb", .24 + pulse * .13 + flare * .46);
    }
    context.globalAlpha = (front ? .99 : .19) + flare * (front ? .01 : .13);
    context.fillStyle = gold[Math.floor(clamp((front ? 3.5 : 1.9) + pulse + flare * 2, 0, 4))];
    const symbol = garland[(i - step % garland.length + garland.length) % garland.length];
    context.fillText(symbol, point.screenX, point.screenY + Math.sin(i * 37) * .84);
    if (front && i % 4 === 0) {
      const r = .65 + pulse * .68 + flare;
      context.fillStyle = "#fffde0";
      context.beginPath();
      context.arc(point.screenX, point.screenY, r, 0, tau);
      context.fill();
    }
  }
  if (head === spiralLength) return;
  const tip = spiral.find(point => point.distance >= head);
  const tipFront = head > spiralLength * .96 || tip.depth >= 0;
  if (tipFront === front) {
    glow(tip.screenX, tip.screenY, front ? 17 : 11, "#ffce65", front ? .94 : .49);
    context.globalAlpha = .95;
    context.fillStyle = "#fffbe4";
    context.beginPath();
    context.arc(tip.screenX, tip.screenY, front ? 2.45 : 1.4, 0, tau);
    context.fill();
  }
}

function projectFoliage(time, appearance, cosine, sine) {
  for (const index of occupiedCells) foliageCells[index] = undefined;
  occupiedCells.length = 0;
  const grown = time >= garlandStart;
  for (const point of foliage) {
    const depth = point.x * sine + point.z * cosine;
    let x = point.x * cosine - point.z * sine;
    let y = treeTop + point.y + depth * tilt;
    let unfold = 1;
    if (!grown) {
      unfold = ease((time - 1.75 - point.delay) / 2.55);
      const opening = Math.sin(unfold * Math.PI);
      const angle = point.angle + .52 * unfold + .024 * Math.sin(time * 2 + point.phase);
      const petal = Math.cos(angle * 5 - .35);
      const leaf = point.crownRadius * (1 + petal * (.07 + opening * .53));
      const crownY = heartCenter + Math.sin(angle) * leaf * .88 + opening * 24;
      x = mix(Math.cos(angle) * leaf * (1 + opening * .18), x, unfold);
      y = mix(crownY, y, unfold) + opening * (point.tierIndex - 2) * 6;
    }
    const column = Math.round((center + x) / cellWidth);
    const row = Math.round(y / cellHeight);
    if (column < 0 || column >= columns || row < 0 || row >= rows) continue;
    const cell = row * columns + column;
    const previous = foliageCells[cell];
    const visibility = depth + point.light * 1.2;
    if (previous && previous.visibility > visibility) continue;
    if (!previous) occupiedCells.push(cell);
    point.visibility = visibility;
    point.lighting = point.light + clamp(depth / 65, -1.2, .45) - (1 - unfold) * 1.05;
    point.brightness = appearance * point.opacity * mix(.62, 1, unfold);
    foliageCells[cell] = point;
  }
}

// While the garland climbs, the tree only twinkles. Reuse its projected cells.
let projectionReady = false;
function drawParticles(time, appearance, cosine, sine) {
  const stationary = time >= garlandStart && time <= duration;
  if (!stationary || !projectionReady) projectFoliage(time, appearance, cosine, sine);
  projectionReady = stationary;
  for (const cell of occupiedCells) {
    const point = foliageCells[cell];
    const column = cell % columns;
    const row = Math.floor(cell / columns);
    const flicker = Math.sin(time * 2.8 + point.phase);
    context.globalAlpha = point.brightness * (.93 + .07 * flicker);
    const shade = Math.floor(clamp(point.lighting + .21 * flicker, 0, green.length - 1));
    const key = letters[(column + row * 13) % letters.length];
    context.drawImage(atlas, key * tile, shade * tile, tile, tile,
      column * cellWidth - 4, row * cellHeight - 4, 8, 8);
  }
}

function drawHeart(time, appearance) {
  const lift = ease((time - 2.12) / 2.57);
  const anticipation = ease((time - duration + .085) / .085);
  const pulse = 1 + .024 * Math.sin(time * 4.6) - anticipation * .03;
  const size = 220 * mix(.78, .19, lift) * pulse;
  const y = mix(heartCenter, topperY, lift);
  glow(center, y - size * .06, size * .84, "#f92e5f9d", appearance * .59);
  context.save();
  context.translate(center, y);
  context.scale(size / 220, size / 220);
  context.globalAlpha = appearance * lift * .93;
  context.fillStyle = "#ff1838";
  context.shadowColor = "#ff153b";
  context.shadowBlur = 8;
  context.fill(heartOutline);
  context.restore();
  context.globalAlpha = appearance * (1 - .65 * lift);
  context.drawImage(heartArt, center - size / 2, y - size / 2, size, size);
}

function drawStar(age) {
  if (age < 0) return;
  const pulse = reducedMotion.matches ? .72 : .5 + .5 * Math.sin(age * 4.3);
  const flash = reducedMotion.matches ? 0 : Math.exp(-age * 7);
  const y = topperY;
  const radius = (8.2 + pulse * 3.5 + flash * 4) * (.72 + .28 * ease(age / .17));
  glow(center, y, 25 + pulse * 13 + flash * 22, "#ffc947", .38 + pulse * .2 + flash * .36);
  if (flash > .01) {
    glow(center, spiral.at(-1).screenY, 20 + age * 48, "#ffe9af", flash * .98);
  }
  const facets = context.createLinearGradient(center - radius, y - radius, center + radius, y + radius);
  facets.addColorStop(0, "#fffceb");
  facets.addColorStop(.45, "#ffe694");
  facets.addColorStop(1, "#ec951c");
  context.globalAlpha = 1;
  context.fillStyle = facets;
  context.beginPath();
  context.moveTo(center, y - radius);
  context.lineTo(center + radius * .72, y);
  context.lineTo(center, y + radius);
  context.lineTo(center - radius * .72, y);
  context.closePath();
  context.fill();
}

const friendsStarOutline = new Path2D();
for (let point = 0; point < 10; point++) {
  const angle = -Math.PI / 2 + point * Math.PI / 5;
  const radius = point % 2 === 0 ? 1 : .48;
  const x = Math.cos(angle) * radius;
  const y = Math.sin(angle) * radius;
  if (point === 0) friendsStarOutline.moveTo(x, y);
  else friendsStarOutline.lineTo(x, y);
}
friendsStarOutline.closePath();

function drawFriendsStar(time, appearance) {
  const lift = ease((time - 2.12) / 2.57);
  const age = time - duration;
  const steady = reducedMotion.matches;
  const flash = age >= 0 && !steady ? Math.exp(-age * 6) : 0;
  const blink = age >= 0 && !steady ? (.5 + .5 * Math.cos(age * 5)) ** 2 : .76;
  const radius = mix(65, 20, lift);
  const y = mix(heartCenter, topperY, lift);
  const light = age < 0 ? .72 : .28 + blink * .72;
  glow(center, y, radius * (1.65 + blink * .25 + flash),
    "#ffc952", appearance * clamp(light * .44 + flash * .66));

  context.save();
  context.translate(center, y);
  context.scale(radius, radius);
  const facets = context.createLinearGradient(-.65, -1, .65, .8);
  facets.addColorStop(0, flash > .35 ? "#ffffff" : "#fff9cc");
  facets.addColorStop(.5, flash > .35 ? "#fff5ac" : "#ffd461");
  facets.addColorStop(1, "#f19a23");
  context.globalAlpha = appearance * clamp(.2 + light * .8 + flash);
  context.fillStyle = facets;
  context.fill(friendsStarOutline);
  context.restore();
}

const yearDigits = [
  { label: "2", side: -1, start: 0, travel: 1.34, offset: 116, arc: 27 },
  { label: "0", side: -1, start: .26, travel: 1.44, offset: 86, arc: 49 },
  { label: "7", side: 1, start: .12, travel: 1.39, offset: 85, arc: 42, swap: 1 },
  { label: "2", side: 1, start: .44, travel: 1.43, offset: 115, arc: 23, swap: -1 }
];
const yearY = 225;
const hammerImpact = 3.02;
const digitGap = 30;

function yearPosition(digit, progress, swap = 0) {
  const arrival = 1 - (1 - progress) ** 3;
  const sweep = Math.sin(progress * Math.PI);
  const overshoot = sweep ** 2 * progress * 9;
  const lane = digit.swap ?? 0;
  return {
    x: center + digit.side * (mix(center + 34, digit.offset, arrival) - overshoot + lane * digitGap * swap),
    y: yearY + 72 * (1 - arrival) - sweep * digit.arc + lane * Math.sin(swap * Math.PI) * 28
  };
}

function drawHammer(spinTime) {
  const age = spinTime - hammerImpact;
  if (age <= -.66 || age >= .82) return;
  const pop = ease((age + .66) / .24);
  const swing = ease((age + .23) / .23);
  const rebound = ease(age / .34);
  const leave = ease((age - .45) / .37);
  const x = mix(392, 320, pop) + swing * 13 + rebound * 24 + leave * 37;
  const y = mix(149, 140, pop) + swing * 44 - rebound * 35 - leave * 14;
  const angle = mix(.62, -.92, swing) + rebound * .83;
  const scale = mix(.34, 1, pop) * (1 - leave * .4);

  glow(x, y, 49, "#fd8a2d", pop * (1 - leave) * .35);
  context.save();
  context.translate(x, y);
  context.rotate(angle);
  context.scale(scale, scale);
  context.globalAlpha = pop * (1 - leave);
  context.lineWidth = 2;
  context.strokeStyle = "#063a2d";
  context.fillStyle = "#10995b";
  context.beginPath();
  context.roundRect(-6, 3, 12, 45, 5);
  context.fill();
  context.stroke();
  context.fillStyle = "#75e692";
  context.fillRect(-2, 14, 3, 24);
  context.fillStyle = "#ff8a29";
  context.strokeStyle = "#8d310d";
  context.beginPath();
  context.roundRect(-23, -11, 46, 22, 7);
  context.fill();
  context.stroke();
  context.fillStyle = "#ffd758";
  for (const end of [-25, 18]) {
    context.beginPath();
    context.roundRect(end, -13, 7, 26, 2.5);
    context.fill();
  }
  context.fillStyle = "#ffc177";
  context.fillRect(-13, -7, 22, 3);
  context.restore();
}

function drawYearImpact(age) {
  if (age < 0 || age >= .55) return;
  const spread = ease(age / .55);
  context.save();
  glow(center + 100, yearY - 14, 23 + spread * 22, "#fff1aa", (1 - spread) * .94);
  for (let index = 0; index < 13; index++) {
    const angle = index * tau / 13;
    const radius = mix(7, 42 + (index % 3) * 9, spread);
    const size = mix(4, 1, spread);
    context.globalAlpha = (1 - spread) * .94;
    context.fillStyle = ["#ffd86c", "#ff882c", "#63ee9d"][index % 3];
    context.fillRect(center + 100 + radius * Math.cos(angle),
      yearY - 14 + radius * Math.sin(angle), size, size);
  }
  context.restore();
}

function drawYear(spinTime) {
  const animate = !reducedMotion.matches;
  if (animate && spinTime <= 0) return;
  const afterHit = spinTime - hammerImpact;
  const swap = animate ? ease(afterHit / .63) : 1;

  context.save();
  context.font = "800 48px ui-monospace, monospace";
  context.textBaseline = "middle";
  context.textAlign = "center";
  for (const digit of yearDigits) {
    const flightTime = spinTime - digit.start;
    if (animate && flightTime <= 0) continue;
    const progress = animate ? clamp(flightTime / digit.travel) : 1;
    const { x, y } = yearPosition(digit, progress, swap);
    const reveal = ease(progress / .32);
    const sparksFade = 1 - ease((progress - .72) / .28);
    const trail = animate ? Math.min(1, flightTime / .22) * sparksFade : 0;

    if (trail > 0) {
      context.fillStyle = "#ffe093";
      for (let index = 1; index <= 18; index++) {
        const age = index / 18;
        const previous = yearPosition(digit, Math.max(0, progress - age * .22));
        const drift = Math.sin(index * 12.9898) * (3 + age * 12);
        context.globalAlpha = trail * (1 - age) * .72;
        context.beginPath();
        context.arc(previous.x + digit.side * (16 + age * 13), previous.y + drift,
          mix(2.3, .55, age), 0, tau);
        context.fill();
      }
    }

    const turning = (digit.swap ?? 0) * Math.sin(swap * Math.PI);
    glow(x, y, 37, "#ffbd4b", reveal * .22);
    context.save();
    context.translate(x, y);
    context.rotate(digit.side * (1 - progress) ** 2 * .28 + turning * .27);
    const scale = mix(.76, 1, progress) + Math.abs(turning) * .1;
    context.scale(scale, scale);
    const goldInk = context.createLinearGradient(0, -27, 0, 24);
    goldInk.addColorStop(0, "#fff5cf");
    goldInk.addColorStop(.48, "#ffdf87");
    goldInk.addColorStop(1, "#eaa33e");
    context.globalAlpha = reveal;
    context.strokeStyle = "#784522";
    context.lineWidth = 2;
    context.strokeText(digit.label, 0, 0);
    context.fillStyle = goldInk;
    context.fillText(digit.label, 0, 0);
    context.restore();
  }
  if (animate) {
    drawYearImpact(afterHit);
    drawHammer(spinTime);
  }
  context.restore();
}

function render(time) {
  const morph = ease((time - 2.02) / 2.7);
  const appearance = ease(time / .82);
  const spinTime = Math.max(0, time - duration);
  drawSnow(spinTime);
  const ramp = Math.min(spinTime, 1);
  const angle = ((spinTime - ramp + ramp * ramp / 2) % rotationPeriod) * 2 * Math.PI / rotationPeriod;
  const cosine = Math.cos(angle);
  const sine = Math.sin(angle);
  const head = spiralLength * ease((time - garlandStart) / garlandDuration);
  context.clearRect(0, 0, width, height);
  context.textAlign = "center";
  context.textBaseline = "middle";
  if (!forFriends) glow(center, heartCenter, 145, "#a814454c", (1 - morph) * appearance);
  glow(center, 305, 175, "#276c6338", morph * .73);
  drawSparks(time, morph);
  if (head > 0) {
    positionGarland(cosine, sine);
    drawGarland(time, head, false);
  }
  drawParticles(time, appearance, cosine, sine);
  if (head > 0) drawGarland(time, head, true);
  if (forFriends) drawFriendsStar(time, appearance);
  else if (time < duration) drawHeart(time, appearance);
  else drawStar(time - duration);
  if (forFriends && time >= duration) drawYear(spinTime);
  context.globalAlpha = 1;

  const typed = caption.slice(0, Math.floor(time * 16) + 1);
  if (message.textContent !== typed) message.textContent = typed;
  const line = time < .76 ? 0 : time < 2.02 ? 1 : time < 3.15 ? 2 : time < garlandStart ? 3 : 4;
  codeLines.forEach((element, index) => element.classList.toggle("active", index === line));
  progress.style.transform = `scaleX(${clamp(time / duration)})`;
}

function resizeCanvas() {
  const scale = Math.min(Math.max(2, devicePixelRatio || 1), 3);
  const bounds = canvas.getBoundingClientRect();
  const pixelsWide = Math.round(bounds.width * scale);
  const pixelsHigh = Math.round(bounds.height * scale);
  if (!pixelsWide || !pixelsHigh) return;
  if (canvas.width === pixelsWide && canvas.height === pixelsHigh && context.getTransform().a === pixelsWide / width) return;
  canvas.width = pixelsWide;
  canvas.height = pixelsHigh;
  context.setTransform(canvas.width / width, 0, 0, canvas.height / height, 0, 0);
  render(lastTime);
}

let animationFrame;
let lastTime = 0;
function play(forceMotion = false) {
  cancelAnimationFrame(animationFrame);
  if (reducedMotion.matches && !forceMotion) {
    render(lastTime = duration);
    return;
  }
  let start;
  function frame(timestamp) {
    start ??= timestamp;
    lastTime = (timestamp - start) / 1000;
    if (reducedMotion.matches) lastTime = Math.min(lastTime, duration);
    render(lastTime);
    if (!reducedMotion.matches || lastTime < duration) animationFrame = requestAnimationFrame(frame);
  }
  render(lastTime = 0);
  animationFrame = requestAnimationFrame(frame);
}

replay.addEventListener("click", () => play(true));
reducedMotion.addEventListener("change", () => play());
window.addEventListener("resize", resizeCanvas);
window.addEventListener("resize", resizeSnow);
if ("ResizeObserver" in window) new ResizeObserver(resizeCanvas).observe(canvas);
resizeSnow();
resizeCanvas();
play();

function connectTelegram() {
  if (!telegramParams.has("tgWebAppPlatform") && !telegramParams.has("tgWebAppData")) return;
  const sdk = document.createElement("script");
  sdk.src = "https://telegram.org/js/telegram-web-app.js";
  sdk.async = true;
  sdk.onload = () => {
    const app = window.Telegram?.WebApp;
    if (!app) return;
    app.ready();
    app.expand();
    if (app.isVersionAtLeast("8.0") && !app.isFullscreen) {
      requestAnimationFrame(() => requestAnimationFrame(() => app.requestFullscreen()));
    }
  };
  document.head.append(sdk);
}

connectTelegram();
