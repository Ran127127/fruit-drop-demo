(() => {
  "use strict";

  const WIDTH = 432;
  const HEIGHT = 620;
  const SCALE = 2;

  // 漏斗几何：上部散落区 → 锥形收口 → 只容一个水果通过的竖槽
  const SLOT_X = 216;
  const SLOT_HALF = 29;
  const CONE_TOP = 296;
  const CONE_HALF = 152;
  const CHUTE_TOP = 344;
  const CHUTE_FLOOR = 558;
  const MAX_COLUMN = 5;
  const POP_FRAMES = 12;

  const FRUITS = {
    watermelon: { color: "#4e9b45", name: "西瓜" },
    peach: { color: "#f39a8d", name: "桃子" },
    banana: { color: "#f2cf4a", name: "香蕉" },
    grapes: { color: "#8d70bc", name: "葡萄" },
    jujube: { color: "#b8452e", name: "红枣" },
    dragon: { color: "#e0448c", name: "火龙果" },
    kiwi: { color: "#9ec44a", name: "猕猴桃" },
    lemon: { color: "#f3cf3f", name: "柠檬" },
    lime: { color: "#5aa845", name: "青柠" },
    redgrape: { color: "#a63a56", name: "红提" },
    melon: { color: "#d9a45f", name: "哈密瓜" },
    persimmon: { color: "#e0622f", name: "柿子" },
    blueberry: { color: "#3a6fbe", name: "蓝莓" },
    orange: { color: "#ee8f28", name: "橙子" },
    apple: { color: "#d13743", name: "苹果" },
    cherry: { color: "#c4203a", name: "樱桃" }
  };
  const FRUIT_TYPES = Object.keys(FRUITS);
  const FRUIT_SHAPES = {
    lime: "lemon",
    redgrape: "grapes",
    melon: "watermelon",
    persimmon: "peach",
    blueberry: "grapes",
    orange: "lemon",
    apple: "peach",
    cherry: "jujube"
  };
  const STUMP_LAYOUTS = [
    [],
    [{ x: 216, y: 190, radius: 22 }],
    [{ x: 130, y: 184, radius: 21 }, { x: 302, y: 184, radius: 21 }],
    [{ x: 216, y: 190, radius: 22 }, { x: 110, y: 156, radius: 18 }, { x: 322, y: 156, radius: 18 }],
    [{ x: 130, y: 158, radius: 19 }, { x: 302, y: 158, radius: 19 }, { x: 132, y: 238, radius: 18 }, { x: 300, y: 238, radius: 18 }],
    [{ x: 216, y: 186, radius: 22 }, { x: 104, y: 148, radius: 18 }, { x: 328, y: 148, radius: 18 }, { x: 132, y: 242, radius: 18 }, { x: 300, y: 242, radius: 18 }]
  ];
  const LEVELS = [
    { name: "果园初体验", count: 32, types: FRUIT_TYPES.slice(0, 8), radius: 19, ropes: 0, stumps: 0 },
    { name: "丰收大挑战", count: 48, types: FRUIT_TYPES.slice(0, 8), radius: 17, ropes: 0, stumps: 0 },
    { name: "绳索协作", count: 48, types: FRUIT_TYPES.slice(0, 8), radius: 17, ropes: 2, stumps: 0 },
    { name: "树桩与青柠", count: 54, types: FRUIT_TYPES.slice(0, 9), radius: 16, ropes: 2, stumps: 1 },
    { name: "密集果园", count: 72, types: FRUIT_TYPES.slice(0, 9), radius: 15, ropes: 3, stumps: 2 },
    { name: "红提登场", count: 80, types: FRUIT_TYPES.slice(0, 10), radius: 14, ropes: 3, stumps: 2 },
    { name: "重重阻碍", count: 80, types: FRUIT_TYPES.slice(0, 10), radius: 13, ropes: 4, stumps: 3 },
    { name: "哈密瓜阵", count: 88, types: FRUIT_TYPES.slice(0, 11), radius: 13, ropes: 4, stumps: 3 },
    { name: "绳索交织", count: 88, types: FRUIT_TYPES.slice(0, 11), radius: 12, ropes: 5, stumps: 4 },
    { name: "柿子满枝", count: 96, types: FRUIT_TYPES.slice(0, 12), radius: 12, ropes: 5, stumps: 4 },
    { name: "终极果园", count: 120, types: FRUIT_TYPES.slice(0, 12), radius: 11, ropes: 6, stumps: 5 },
    { name: "蓝莓初现", count: 130, types: FRUIT_TYPES.slice(0, 13), radius: 10, ropes: 6, stumps: 5 },
    { name: "橙意满园", count: 140, types: FRUIT_TYPES.slice(0, 14), radius: 9, ropes: 6, stumps: 5 },
    { name: "苹果满枝", count: 150, types: FRUIT_TYPES.slice(0, 15), radius: 9, ropes: 7, stumps: 5 },
    { name: "樱桃终章", count: 160, types: FRUIT_TYPES.slice(0, 16), radius: 8, ropes: 8, stumps: 5 }
  ];

  const canvas = document.getElementById("gameCanvas");
  const ctx = canvas.getContext("2d");
  const stage = document.getElementById("stage");
  const modal = document.getElementById("gameModal");
  const modalCard = modal.querySelector(".result-modal");
  const toastElement = document.getElementById("toast");
  const dropHint = document.getElementById("dropHint");
  const removePairButton = document.getElementById("removePairButton");
  const shuffleButton = document.getElementById("shuffleButton");
  const soundButton = document.getElementById("soundButton");
  const capacityPips = [...document.querySelectorAll("#capacityPips i")];
  const levelDots = [...document.querySelectorAll(".level-dots i")];
  const sprites = {};
  let backgroundImage = null;

  let fruits = [];
  let column = [];
  let particles = [];
  let floatTexts = [];
  let ripples = [];
  let currentLevel = 0;
  let levelRadius = 20;
  let gameState = "playing";
  let removePairUses = 2;
  let shuffleUses = 2;
  let matchedPairs = 0;
  let droppedFruits = 0;
  let nextFruitId = 1;
  let hoveredFruit = null;
  let fallingFruits = [];
  let obstacles = [];
  let ropeLinks = [];
  let lastStuckToast = -Infinity;
  let popping = null;
  let settleTimer = 0;
  let isShuffling = false;
  let toastTimer = null;
  let modalPrimaryAction = null;
  let modalSecondaryAction = null;
  let soundEnabled = true;
  let audioContext = null;
  let lastTime = performance.now();

  function shuffled(items) {
    const result = [...items];
    for (let i = result.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [result[i], result[j]] = [result[j], result[i]];
    }
    return result;
  }

  function clamp(value, min, max) {
    return Math.max(min, Math.min(max, value));
  }

  // 漏斗与竖槽的碰撞边界，和绘制轮廓保持一致，水果沿斜面真实滑落
  const WALLS = (() => {
    const leftTop = SLOT_X - CONE_HALF;
    const rightTop = SLOT_X + CONE_HALF;
    const leftNeck = SLOT_X - SLOT_HALF;
    const rightNeck = SLOT_X + SLOT_HALF;
    const lipY = CONE_TOP - 14;
    return [
      { ax: 0, ay: 0, bx: 0, by: HEIGHT },
      { ax: WIDTH, ay: 0, bx: WIDTH, by: HEIGHT },
      { ax: 0, ay: HEIGHT, bx: WIDTH, by: HEIGHT },
      { ax: 0, ay: lipY, bx: leftTop, by: CONE_TOP },
      { ax: leftTop, ay: CONE_TOP, bx: leftNeck, by: CHUTE_TOP },
      { ax: leftNeck, ay: CHUTE_TOP, bx: leftNeck, by: CHUTE_FLOOR },
      { ax: WIDTH, ay: lipY, bx: rightTop, by: CONE_TOP },
      { ax: rightTop, ay: CONE_TOP, bx: rightNeck, by: CHUTE_TOP },
      { ax: rightNeck, ay: CHUTE_TOP, bx: rightNeck, by: CHUTE_FLOOR },
      { ax: leftNeck, ay: CHUTE_FLOOR, bx: rightNeck, by: CHUTE_FLOOR }
    ];
  })();

  function collideWall(fruit, wall) {
    const abx = wall.bx - wall.ax;
    const aby = wall.by - wall.ay;
    const lengthSq = abx * abx + aby * aby;
    const t = lengthSq > 0
      ? clamp(((fruit.x - wall.ax) * abx + (fruit.y - wall.ay) * aby) / lengthSq, 0, 1)
      : 0;
    const px = wall.ax + abx * t;
    const py = wall.ay + aby * t;
    const dx = fruit.x - px;
    const dy = fruit.y - py;
    const distance = Math.hypot(dx, dy);
    if (distance >= fruit.radius) return;
    const nx = distance > 0.001 ? dx / distance : 0;
    const ny = distance > 0.001 ? dy / distance : -1;
    fruit.x += nx * (fruit.radius - distance);
    fruit.y += ny * (fruit.radius - distance);
    const normalSpeed = fruit.vx * nx + fruit.vy * ny;
    if (normalSpeed >= 0) return;
    fruit.vx -= 1.16 * normalSpeed * nx;
    fruit.vy -= 1.16 * normalSpeed * ny;
    const tangentSpeed = fruit.vx * -ny + fruit.vy * nx;
    fruit.vx -= tangentSpeed * 0.02 * -ny;
    fruit.vy -= tangentSpeed * 0.02 * nx;
  }

  function collideCircle(fruit, other, otherMoving) {
    const dx = fruit.x - other.x;
    const dy = fruit.y - other.y;
    const minDistance = fruit.radius + other.radius;
    const distance = Math.hypot(dx, dy);
    if (distance >= minDistance) return;
    const nx = distance > 0.001 ? dx / distance : 0;
    const ny = distance > 0.001 ? dy / distance : -1;
    const overlap = minDistance - distance;
    const share = otherMoving ? 0.5 : 1;

    fruit.x += nx * overlap * share;
    fruit.y += ny * overlap * share;
    if (otherMoving) {
      other.x -= nx * overlap * 0.5;
      other.y -= ny * overlap * 0.5;
    }

    const relativeVx = fruit.vx - (otherMoving ? other.vx : 0);
    const relativeVy = fruit.vy - (otherMoving ? other.vy : 0);
    const normalSpeed = relativeVx * nx + relativeVy * ny;
    if (normalSpeed >= 0) return;

    const impulse = -1.24 * normalSpeed * (otherMoving ? 0.5 : 1);
    fruit.vx += impulse * nx;
    fruit.vy += impulse * ny;
    if (otherMoving) {
      other.vx -= impulse * nx;
      other.vy -= impulse * ny;
    }

    const tangentSpeed = fruit.vx * -ny + fruit.vy * nx;
    fruit.vx -= tangentSpeed * 0.03 * -ny;
    fruit.vy -= tangentSpeed * 0.03 * nx;
  }

  function columnY(index) {
    return CHUTE_FLOOR - levelRadius - index * (levelRadius * 2 + 2);
  }

  // 密集交错排布：紧凑六边形网格，树桩周围的安全区域不会生成水果
  function densePositions(count, radius) {
    const stepX = radius * 2 + 3;
    const halfStep = stepX * 0.5;
    const stepY = Math.sqrt(Math.max(1, (radius * 2 + 1) ** 2 - halfStep ** 2)) + 2;
    const minX = radius + 8;
    const maxX = WIDTH - radius - 8;
    const top = 48 + radius;
    const bottom = CONE_TOP - radius - 16;
    const slots = [];
    let row = 0;
    for (let y = top; y <= bottom; y += stepY, row++) {
      const offset = row % 2 ? halfStep : 0;
      for (let x = minX + offset; x <= maxX; x += stepX) {
        const clearOfStumps = obstacles.every(obstacle =>
          Math.hypot(x - obstacle.x, y - obstacle.y) >= radius + obstacle.radius + 4);
        if (clearOfStumps) slots.push({ x, y });
      }
    }
    return shuffled(slots).slice(0, count);
  }

  function createFruit(type, x, y, radius) {
    return {
      id: nextFruitId++,
      type,
      radius,
      x,
      y,
      angle: (Math.random() - 0.5) * 0.35,
      vx: 0,
      vy: 0,
      rest: 0,
      stuck: false,
      state: "waiting",
      slot: -1,
      seed: Math.random() * Math.PI * 2,
      bornAt: performance.now(),
      squash: 0,
      popping: false,
      move: null
    };
  }

  function connectedRopeFruits(fruit) {
    const group = [fruit];
    for (let index = 0; index < group.length; index++) {
      for (const link of ropeLinks) {
        if (link.a === group[index] && !group.includes(link.b)) group.push(link.b);
        if (link.b === group[index] && !group.includes(link.a)) group.push(link.a);
      }
    }
    return group;
  }

  // 从相邻水果中随机抽取 2～3 个组成绳索组，每组用链条连接
  function createRopeGroups(groupCount) {
    const linked = new Set();
    let created = 0;
    for (const first of shuffled(fruits)) {
      if (created >= groupCount) break;
      if (linked.has(first)) continue;
      const targetSize = created % 3 === 2 ? 3 : 2;
      const group = [first];
      while (group.length < targetSize) {
        const anchor = group[group.length - 1];
        let nearest = null;
        let nearestDistance = Infinity;
        for (const candidate of fruits) {
          if (linked.has(candidate) || group.includes(candidate)) continue;
          const distance = Math.hypot(candidate.x - anchor.x, candidate.y - anchor.y);
          if (distance < nearestDistance) {
            nearest = candidate;
            nearestDistance = distance;
          }
        }
        if (!nearest || nearestDistance > levelRadius * 3.2) break;
        group.push(nearest);
      }
      if (group.length < 2) continue;
      group.forEach(fruit => linked.add(fruit));
      for (let index = 1; index < group.length; index++) {
        const a = group[index - 1];
        const b = group[index];
        ropeLinks.push({ a, b, length: Math.hypot(a.x - b.x, a.y - b.y) });
      }
      created++;
    }
  }

  function detachRopes(fruit) {
    ropeLinks = ropeLinks.filter(link => link.a !== fruit && link.b !== fruit);
  }

  function initLevel(levelIndex) {
    currentLevel = levelIndex;
    const level = LEVELS[currentLevel];
    levelRadius = level.radius;
    gameState = "playing";
    removePairUses = 2;
    shuffleUses = 2;
    matchedPairs = 0;
    droppedFruits = 0;
    nextFruitId = 1;
    fruits = [];
    column = [];
    particles = [];
    floatTexts = [];
    ripples = [];
    fallingFruits = [];
    obstacles = STUMP_LAYOUTS[level.stumps].map(obstacle => ({ ...obstacle }));
    ropeLinks = [];
    popping = null;
    settleTimer = 0;
    hoveredFruit = null;
    lastStuckToast = -Infinity;
    isShuffling = false;
    modal.hidden = true;
    dropHint.classList.remove("used");

    const types = shuffled(level.types.flatMap(type => Array(level.count / level.types.length).fill(type)));
    const positions = densePositions(level.count, level.radius);
    types.forEach((type, index) => {
      const fruit = createFruit(type, positions[index].x, positions[index].y, level.radius);
      fruits.push(fruit);
    });
    createRopeGroups(level.ropes);

    updateInterface();
    const hint = currentLevel === 0
      ? "让相邻的两个同类水果碰在一起"
      : level.stumps
        ? "树桩会阻挡下落，绳索水果会同落"
        : level.ropes
          ? "点击任一水果，同组绳索水果会一起下落"
          : "水果更多了，注意漏斗容量";
    showToast(hint);
  }

  function getWaitingFruits() {
    return fruits.filter(fruit => fruit.state === "waiting");
  }

  function dropFruit(fruit) {
    if (gameState !== "playing" || isShuffling) return;
    if (fruit.state !== "waiting") return;
    const group = connectedRopeFruits(fruit).filter(item => item.state === "waiting");
    const groupVx = (Math.random() - 0.5) * 0.9;
    for (const item of group) {
      item.state = "falling";
      item.stuck = false;
      item.rest = 0;
      item.vx = groupVx;
      item.vy = 0.4;
      fallingFruits.push(item);
      ripples.push({ x: item.x, y: item.y, life: 1 });
    }
    droppedFruits += group.length;
    hoveredFruit = null;
    dropHint.classList.add("used");
    playTone(260, 0.055, "sine", 0.025);
  }

  function landFruit(fruit) {
    fallingFruits = fallingFruits.filter(item => item !== fruit);
    detachRopes(fruit);
    fruit.state = "column";
    fruit.vx = 0;
    fruit.vy = 0;
    fruit.stuck = false;
    fruit.rest = 0;
    fruit.y = columnY(column.length);
    fruit.angle *= 0.25;
    fruit.squash = 1;
    fruit.slot = column.length;
    column.push(fruit);
    settleTimer = 0.12;
    spawnParticles(fruit.x, fruit.y + fruit.radius * 0.6, "rgba(255,255,255,.9)", 5);
    playTone(180, 0.07, "sine", 0.02);
    updateInterface();
  }

  // 水果被上方或侧面的水果顶住停在半空：保留在物理世界里，下方水果被点走后会自然继续下落
  function noteStuckFruit(fruit) {
    if (fruit.stuck) return;
    fruit.stuck = true;
    spawnParticles(fruit.x, fruit.y + fruit.radius * 0.5, "rgba(255,255,255,.85)", 4);
    playTone(150, 0.06, "triangle", 0.012);
    const now = performance.now();
    if (now - lastStuckToast > 3000) {
      lastStuckToast = now;
      showToast("有水果被卡住了，点它下方的水果帮它松脱");
    }
  }

  function findAdjacentPair() {
    for (let i = 0; i < column.length - 1; i++) {
      if (column[i].type === column[i + 1].type) return i;
    }
    return -1;
  }

  function resolveMatches() {
    if (gameState !== "playing" || popping) return;
    const index = findAdjacentPair();
    if (index >= 0) {
      popping = { a: column[index], b: column[index + 1], t: 0 };
      popping.a.popping = true;
      popping.b.popping = true;
      floatTexts.push({ x: SLOT_X, y: (popingSafeY()) - 10, text: "+2", life: 1 });
      playMatchSound();
      return;
    }
    if (column.length > MAX_COLUMN) {
      loseLevel();
      return;
    }
    checkLevelComplete();
  }

  function popingSafeY() {
    if (!popping) return columnY(column.length - 1);
    return (popping.a.y + popping.b.y) / 2;
  }

  function finalizePop() {
    if (!popping) return;
    const { a, b } = popping;
    spawnParticles(a.x, a.y, FRUITS[a.type].color, 11);
    spawnParticles(b.x, b.y, FRUITS[b.type].color, 11);
    a.popping = false;
    b.popping = false;
    fruits = fruits.filter(fruit => fruit !== a && fruit !== b);
    column = column.filter(fruit => fruit !== a && fruit !== b);
    matchedPairs++;
    popping = null;
    reindexColumn();
    settleTimer = 0.12;
    playTone(880, 0.1, "sine", 0.02, 0.05);
    updateInterface();
  }

  function reindexColumn() {
    column.forEach((fruit, index) => { fruit.slot = index; });
  }

  function removeColumnFruit(fruit) {
    column = column.filter(item => item !== fruit);
    fruits = fruits.filter(item => item !== fruit);
    reindexColumn();
  }

  function useRemovePairTool() {
    ensureAudio();
    if (gameState !== "playing" || isShuffling || fallingFruits.length || popping || removePairUses <= 0) return;
    const topFruit = column[column.length - 1];
    if (!topFruit) {
      showToast("漏斗里还没有水果，先投入一个");
      return;
    }
    // 优先消除上方未掉落的同类；上方没有同类时，退化为消除漏斗内的同类
    const candidates = getWaitingFruits().filter(fruit => fruit.type === topFruit.type);
    const columnSame = column.filter(fruit => fruit !== topFruit && fruit.type === topFruit.type);
    const upperFruit = candidates.length
      ? candidates.reduce((closest, fruit) =>
        Math.abs(fruit.x - topFruit.x) < Math.abs(closest.x - topFruit.x) ? fruit : closest)
      : columnSame[columnSame.length - 1];
    if (!upperFruit) {
      showToast(`场上没有第二个${FRUITS[topFruit.type].name}，暂时无法配对`);
      return;
    }
    removePairUses--;
    spawnParticles(topFruit.x, topFruit.y, FRUITS[topFruit.type].color, 12);
    spawnParticles(upperFruit.x, upperFruit.y, FRUITS[upperFruit.type].color, 12);
    floatTexts.push({ x: SLOT_X, y: topFruit.y - 18, text: "道具消除", life: 1 });
    removeColumnFruit(topFruit);
    if (upperFruit.state === "column") {
      removeColumnFruit(upperFruit);
    } else {
      detachRopes(upperFruit);
      fruits = fruits.filter(fruit => fruit !== upperFruit);
    }
    matchedPairs++;
    settleTimer = 0.16;
    playMatchSound();
    showToast(upperFruit.state === "column"
      ? "已移除漏斗顶部水果与漏斗内同类"
      : "已移除漏斗顶部水果和上方同类");
    updateInterface();
    checkLevelComplete();
  }

  function shuffleWaitingFruits() {
    ensureAudio();
    if (gameState !== "playing" || isShuffling || shuffleUses <= 0) return;
    const direct = fruits.filter(fruit => fruit.state === "waiting" || fruit.stuck);
    const toShuffle = new Set(direct);
    for (const fruit of direct) {
      for (const linked of connectedRopeFruits(fruit)) {
        if (linked.state !== "column") toShuffle.add(linked);
      }
    }
    const waiting = shuffled([...toShuffle]);
    if (waiting.length < 2) {
      showToast("上方水果不足，无需打乱");
      return;
    }
    shuffleUses--;
    isShuffling = true;
    hoveredFruit = null;
    fallingFruits = fallingFruits.filter(fruit => !toShuffle.has(fruit));

    // 绳索组在打乱后仍占据相邻槽位，不会被拆散
    const remainingSlots = densePositions(waiting.length, levelRadius);
    const positions = new Map();
    const unplaced = new Set(waiting);
    while (unplaced.size) {
      const first = unplaced.values().next().value;
      const group = connectedRopeFruits(first).filter(fruit => unplaced.has(fruit));
      const placedSlots = [];
      for (const fruit of group) {
        let slotIndex = 0;
        if (placedSlots.length) {
          let nearestDistance = Infinity;
          for (let index = 0; index < remainingSlots.length; index++) {
            const slot = remainingSlots[index];
            const distance = Math.min(...placedSlots.map(placed =>
              Math.hypot(slot.x - placed.x, slot.y - placed.y)));
            if (distance < nearestDistance) {
              nearestDistance = distance;
              slotIndex = index;
            }
          }
        }
        const [slot] = remainingSlots.splice(slotIndex, 1);
        positions.set(fruit, slot);
        placedSlots.push(slot);
        unplaced.delete(fruit);
      }
    }

    const now = performance.now();
    waiting.forEach(fruit => {
      const position = positions.get(fruit);
      fruit.state = "waiting";
      fruit.stuck = false;
      fruit.rest = 0;
      fruit.vx = 0;
      fruit.vy = 0;
      fruit.move = {
        fromX: fruit.x,
        fromY: fruit.y,
        toX: position.x,
        toY: position.y,
        start: now,
        duration: 380
      };
      spawnParticles(position.x, position.y, "#ffffff", 3);
    });
    playTone(390, 0.12, "sine", 0.025);
    updateInterface();
    setTimeout(() => {
      for (const link of ropeLinks) {
        if (positions.has(link.a) && positions.has(link.b)) {
          link.length = Math.hypot(link.a.x - link.b.x, link.a.y - link.b.y);
        }
      }
      isShuffling = false;
      updateInterface();
    }, 400);
  }

  function updateInterface() {
    const level = LEVELS[currentLevel];
    const remaining = fruits.length;
    const columnCount = column.length;
    document.getElementById("levelTitle").textContent = `第 ${currentLevel + 1} 关`;
    document.getElementById("levelName").textContent = level.name;
    document.getElementById("remainingText").textContent = `还剩 ${remaining} 个`;
    document.getElementById("progressFill").style.width = `${(level.count - remaining) / level.count * 100}%`;
    document.getElementById("basketCount").textContent = columnCount;
    document.getElementById("removePairCount").textContent = removePairUses;
    document.getElementById("shuffleCount").textContent = shuffleUses;
    removePairButton.disabled = gameState !== "playing" || removePairUses <= 0 || isShuffling || Boolean(popping);
    shuffleButton.disabled = gameState !== "playing" || shuffleUses <= 0 || isShuffling || getWaitingFruits().length < 2;
    capacityPips.forEach((pip, index) => pip.classList.toggle("filled", index < Math.min(columnCount, 5)));
    document.getElementById("capacityPips").classList.toggle("danger", columnCount >= 4);
    levelDots.forEach((dot, index) => dot.classList.toggle("active", index === currentLevel));
  }

  function checkLevelComplete() {
    if (gameState !== "playing") return;
    if (fruits.length > 0 || fallingFruits.length) return;
    gameState = "won";
    updateInterface();
    playWinSound();
    setTimeout(() => showResultModal(true), 500);
  }

  function loseLevel() {
    if (gameState !== "playing") return;
    gameState = "lost";
    updateInterface();
    stage.classList.remove("shake");
    void stage.offsetWidth;
    stage.classList.add("shake");
    playTone(145, 0.35, "sawtooth", 0.035);
    setTimeout(() => showResultModal(false), 420);
  }

  function showResultModal(won) {
    document.getElementById("resultPairs").textContent = matchedPairs;
    document.getElementById("resultDrops").textContent = droppedFruits;
    modalCard.classList.toggle("lost", !won);
    const secondaryButton = document.getElementById("modalSecondaryButton");
    secondaryButton.hidden = false;
    const hasNextLevel = currentLevel < LEVELS.length - 1;

    if (won) {
      document.getElementById("modalKicker").textContent = hasNextLevel ? "关卡完成" : "全部通关";
      document.getElementById("modalTitle").textContent = hasNextLevel ? "果园清空啦！" : "丰收小能手！";
      document.getElementById("modalDescription").textContent = hasNextLevel
        ? `下一关「${LEVELS[currentLevel + 1].name}」将带来更多挑战。`
        : `${LEVELS.length} 关水果全部清空，你已经掌握漏斗配对的节奏。`;
      document.getElementById("modalPrimaryButton").textContent = hasNextLevel
        ? `前往第 ${currentLevel + 2} 关`
        : "从第 1 关再玩";
      secondaryButton.textContent = "重玩本关";
      modalPrimaryAction = () => initLevel(hasNextLevel ? currentLevel + 1 : 0);
      modalSecondaryAction = () => initLevel(currentLevel);
    } else {
      document.getElementById("modalKicker").textContent = "漏斗已满";
      document.getElementById("modalTitle").textContent = "水果堆满漏斗啦";
      document.getElementById("modalDescription").textContent = "漏斗里已经挤了 6 个水果。试着让同类水果落在相邻位置。";
      document.getElementById("modalPrimaryButton").textContent = "重新挑战";
      modalPrimaryAction = () => initLevel(currentLevel);
      if (currentLevel > 0) {
        secondaryButton.textContent = "返回上一关";
        modalSecondaryAction = () => initLevel(currentLevel - 1);
      } else {
        secondaryButton.hidden = true;
        modalSecondaryAction = null;
      }
    }
    modal.hidden = false;
  }

  function showToast(message) {
    clearTimeout(toastTimer);
    toastElement.textContent = message;
    toastElement.classList.add("show");
    toastTimer = setTimeout(() => toastElement.classList.remove("show"), 1900);
  }

  function spawnParticles(x, y, color, count = 12) {
    for (let i = 0; i < count; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = 1.4 + Math.random() * 3;
      particles.push({
        x, y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 1.4,
        size: 2 + Math.random() * 3.5,
        color,
        life: 1
      });
    }
  }

  function updateEffects(delta) {
    for (const particle of particles) {
      particle.x += particle.vx * delta;
      particle.y += particle.vy * delta;
      particle.vy += 0.12 * delta;
      particle.life -= 0.025 * delta;
    }
    particles = particles.filter(particle => particle.life > 0);
    for (const text of floatTexts) {
      text.y -= 0.7 * delta;
      text.life -= 0.018 * delta;
    }
    floatTexts = floatTexts.filter(text => text.life > 0);
    for (const ripple of ripples) ripple.life -= 0.045 * delta;
    ripples = ripples.filter(ripple => ripple.life > 0);
  }

  function constrainRopeLink(link) {
    const { a, b } = link;
    if (a.state !== "falling" || b.state !== "falling") return;
    const dx = b.x - a.x;
    const dy = b.y - a.y;
    const distance = Math.hypot(dx, dy);
    if (distance < 0.001) return;
    const correction = (distance - link.length) / distance * 0.5;
    a.x += dx * correction;
    a.y += dy * correction;
    b.x -= dx * correction;
    b.y -= dy * correction;

    // 绳索两端同步大部分速度，一端受阻时另一端也会等待
    const blend = 0.35;
    const averageVx = (a.vx + b.vx) * 0.5;
    const averageVy = (a.vy + b.vy) * 0.5;
    a.vx += (averageVx - a.vx) * blend;
    a.vy += (averageVy - a.vy) * blend;
    b.vx += (averageVx - b.vx) * blend;
    b.vy += (averageVy - b.vy) * blend;
  }

  // 下落水果：真实重力与碰撞，树桩提供静态阻挡，绳索约束同组水果共同运动
  function updateFallingFruits(delta) {
    if (!fallingFruits.length) return;
    const steps = 3;
    const step = delta / steps;

    for (let i = 0; i < steps; i++) {
      for (const fruit of fallingFruits) {
        fruit.vy = Math.min(22, fruit.vy + 1.2 * step);
        fruit.x += fruit.vx * step;
        fruit.y += fruit.vy * step;
        for (let pass = 0; pass < 2; pass++) {
          for (const wall of WALLS) collideWall(fruit, wall);
          for (const obstacle of obstacles) collideCircle(fruit, obstacle, false);
          for (const other of fruits) {
            if (other === fruit || other.state === "removed") continue;
            collideCircle(fruit, other, other.state === "falling");
          }
        }
        fruit.vx *= 0.997;
      }
      for (let pass = 0; pass < 3; pass++) {
        for (const link of ropeLinks) constrainRopeLink(link);
        for (const fruit of fallingFruits) {
          for (const wall of WALLS) collideWall(fruit, wall);
          for (const obstacle of obstacles) collideCircle(fruit, obstacle, false);
        }
      }
    }

    for (const fruit of [...fallingFruits]) {
      const inChute = Math.abs(fruit.x - SLOT_X) <= SLOT_HALF && fruit.y > CHUTE_TOP;
      const speed = Math.hypot(fruit.vx, fruit.vy);
      if (inChute) {
        const targetY = columnY(column.length);
        if (fruit.y >= targetY || (speed < 1.7 && targetY - fruit.y <= fruit.radius)) landFruit(fruit);
        continue;
      }
      if (speed < 1.05) fruit.rest += delta; else {
        fruit.rest = 0;
        fruit.stuck = false;
      }
      if (fruit.rest >= 26) noteStuckFruit(fruit);
    }
  }

  function update(delta, now) {
    for (const fruit of fruits) {
      if (fruit.move) {
        const progress = Math.min(1, (now - fruit.move.start) / fruit.move.duration);
        const eased = 1 - Math.pow(1 - progress, 3);
        fruit.x = fruit.move.fromX + (fruit.move.toX - fruit.move.fromX) * eased;
        fruit.y = fruit.move.fromY + (fruit.move.toY - fruit.move.fromY) * eased + Math.sin(progress * Math.PI) * -12;
        if (progress >= 1) fruit.move = null;
      }
      if (fruit.squash > 0) fruit.squash = Math.max(0, fruit.squash - 0.09 * delta);
    }

    updateFallingFruits(delta);

    for (const fruit of column) {
      if (fruit.popping) continue;
      const target = columnY(fruit.slot);
      const diff = target - fruit.y;
      fruit.y = Math.abs(diff) < 0.25 ? target : fruit.y + diff * Math.min(1, 0.28 * delta);
      // 落入竖槽后自动对齐中线，保证严格的单列排列
      const offX = SLOT_X - fruit.x;
      fruit.x = Math.abs(offX) < 0.2 ? SLOT_X : fruit.x + offX * Math.min(1, 0.3 * delta);
    }

    if (gameState !== "playing") return;

    if (popping) {
      popping.t += delta;
      if (popping.t >= POP_FRAMES) finalizePop();
      return;
    }

    if (settleTimer > 0) {
      settleTimer -= delta;
      if (settleTimer <= 0) {
        settleTimer = 0;
        resolveMatches();
      }
    }
  }

  function render(now) {
    ctx.setTransform(SCALE, 0, 0, SCALE, 0, 0);
    ctx.clearRect(0, 0, WIDTH, HEIGHT);
    drawBackground();
    drawFunnelBack();
    drawObstacles();

    const waiting = fruits.filter(fruit => fruit.state === "waiting");
    for (const fruit of waiting) drawFruit(fruit, now);
    for (const fruit of column) drawFruit(fruit, now);
    for (const fruit of fallingFruits) drawFruit(fruit, now);
    drawRopes();

    drawFunnelFront();

    for (const ripple of ripples) {
      ctx.save();
      ctx.globalAlpha = ripple.life * 0.7;
      ctx.strokeStyle = "#ffffff";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(ripple.x, ripple.y, 27 + (1 - ripple.life) * 24, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }
    for (const particle of particles) {
      ctx.save();
      ctx.globalAlpha = Math.max(0, particle.life);
      ctx.fillStyle = particle.color;
      ctx.beginPath();
      ctx.arc(particle.x, particle.y, particle.size * particle.life, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
    for (const text of floatTexts) {
      ctx.save();
      ctx.globalAlpha = Math.min(1, text.life * 2);
      ctx.fillStyle = "#ffffff";
      ctx.strokeStyle = "rgba(54,105,72,.35)";
      ctx.lineWidth = 3;
      ctx.font = "800 20px 'Microsoft YaHei', sans-serif";
      ctx.textAlign = "center";
      ctx.strokeText(text.text, text.x, text.y);
      ctx.fillText(text.text, text.x, text.y);
      ctx.restore();
    }
  }

  function drawBackground() {
    // 优先使用美术背景图，铺满画布（cover 裁切）
    if (backgroundImage) {
      const scale = Math.max(WIDTH / backgroundImage.width, HEIGHT / backgroundImage.height);
      const drawWidth = backgroundImage.width * scale;
      const drawHeight = backgroundImage.height * scale;
      ctx.drawImage(backgroundImage, (WIDTH - drawWidth) / 2, (HEIGHT - drawHeight) / 2, drawWidth, drawHeight);
      return;
    }

    const sky = ctx.createLinearGradient(0, 0, 0, HEIGHT);
    sky.addColorStop(0, "#96d9ee");
    sky.addColorStop(0.66, "#d5f0ed");
    sky.addColorStop(1, "#eff2d8");
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, WIDTH, HEIGHT);

    const glow = ctx.createRadialGradient(356, 82, 4, 356, 82, 82);
    glow.addColorStop(0, "rgba(255,248,195,.82)");
    glow.addColorStop(0.35, "rgba(255,248,195,.28)");
    glow.addColorStop(1, "rgba(255,248,195,0)");
    ctx.fillStyle = glow;
    ctx.fillRect(270, 0, 162, 170);
    ctx.fillStyle = "rgba(255,249,207,.75)";
    ctx.beginPath();
    ctx.arc(356, 82, 26, 0, Math.PI * 2);
    ctx.fill();

    drawCloud(48, 65, 0.9, 0.52);
    drawCloud(330, 210, 1.2, 0.4);
    drawCloud(82, 236, 1.05, 0.3);
    drawCloud(382, 150, 0.8, 0.25);

    ctx.fillStyle = "rgba(72,141,128,.1)";
    ctx.beginPath();
    ctx.moveTo(0, 300);
    ctx.quadraticCurveTo(70, 268, 150, 302);
    ctx.quadraticCurveTo(225, 270, 300, 304);
    ctx.quadraticCurveTo(378, 274, 432, 298);
    ctx.lineTo(432, HEIGHT);
    ctx.lineTo(0, HEIGHT);
    ctx.closePath();
    ctx.fill();
  }

  function drawCloud(x, y, scale, alpha) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(scale, scale);
    ctx.fillStyle = `rgba(255,255,255,${alpha})`;
    ctx.beginPath();
    ctx.arc(-26, 7, 19, 0, Math.PI * 2);
    ctx.arc(-5, -3, 28, 0, Math.PI * 2);
    ctx.arc(23, 7, 20, 0, Math.PI * 2);
    ctx.rect(-27, 5, 52, 22);
    ctx.fill();
    ctx.restore();
  }

  function roundedRect(x, y, width, height, radius) {
    ctx.beginPath();
    ctx.roundRect(x, y, width, height, radius);
  }

  function drawFunnelBack() {
    // 竖槽内壁的暗部，制造纵深
    const shaft = ctx.createLinearGradient(0, CONE_TOP, 0, CHUTE_FLOOR);
    shaft.addColorStop(0, "rgba(92,68,42,.16)");
    shaft.addColorStop(0.5, "rgba(84,60,36,.34)");
    shaft.addColorStop(1, "rgba(64,45,27,.5)");
    ctx.beginPath();
    ctx.moveTo(SLOT_X - CONE_HALF, CONE_TOP);
    ctx.lineTo(SLOT_X + CONE_HALF, CONE_TOP);
    ctx.lineTo(SLOT_X + SLOT_HALF, CHUTE_TOP);
    ctx.lineTo(SLOT_X + SLOT_HALF, CHUTE_FLOOR + 8);
    ctx.lineTo(SLOT_X - SLOT_HALF, CHUTE_FLOOR + 8);
    ctx.lineTo(SLOT_X - SLOT_HALF, CHUTE_TOP);
    ctx.closePath();
    ctx.fillStyle = shaft;
    ctx.fill();

    drawGranaryWall(-1);
    drawGranaryWall(1);
    drawBasketBase();
  }

  function drawGranaryWall(side) {
    const innerTop = SLOT_X + side * CONE_HALF;
    const innerNeck = SLOT_X + side * SLOT_HALF;
    const outer = side < 0 ? 0 : WIDTH;

    ctx.beginPath();
    ctx.moveTo(outer, CONE_TOP - 14);
    ctx.lineTo(innerTop, CONE_TOP);
    ctx.lineTo(innerNeck, CHUTE_TOP + 2);
    ctx.lineTo(innerNeck, HEIGHT + 4);
    ctx.lineTo(outer, HEIGHT + 4);
    ctx.closePath();

    const wallGradient = ctx.createLinearGradient(0, CONE_TOP, 0, HEIGHT);
    wallGradient.addColorStop(0, "#f6e9cb");
    wallGradient.addColorStop(0.45, "#ead8ad");
    wallGradient.addColorStop(1, "#d2bc8b");
    ctx.fillStyle = wallGradient;
    ctx.fill();

    ctx.save();
    ctx.clip();
    ctx.strokeStyle = "rgba(150,120,74,.16)";
    ctx.lineWidth = 2;
    for (let y = CONE_TOP + 22; y < HEIGHT; y += 26) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(WIDTH, y);
      ctx.stroke();
    }
    ctx.strokeStyle = "rgba(255,255,255,.24)";
    ctx.lineWidth = 1;
    for (let x = 24; x < WIDTH; x += 46) {
      ctx.beginPath();
      ctx.moveTo(x + (side < 0 ? 0 : 0), CONE_TOP);
      ctx.lineTo(x + 10, HEIGHT);
      ctx.stroke();
    }
    ctx.restore();

    // 金色木沿，构成漏斗的斜面导槽
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(innerTop, CONE_TOP - 2);
    ctx.lineTo(innerNeck, CHUTE_TOP + 2);
    ctx.lineTo(innerNeck, HEIGHT - 16);
    ctx.strokeStyle = "rgba(122,88,44,.5)";
    ctx.lineWidth = 16;
    ctx.stroke();
    ctx.strokeStyle = "#e9bf71";
    ctx.lineWidth = 12;
    ctx.stroke();
    ctx.strokeStyle = "rgba(255,243,205,.8)";
    ctx.lineWidth = 3;
    ctx.stroke();
  }

  function drawBasketBase() {
    const left = SLOT_X - 54;
    const width = 108;
    const top = 520;

    ctx.save();
    ctx.shadowColor = "rgba(60,40,20,.28)";
    ctx.shadowBlur = 14;
    ctx.shadowOffsetY = 5;
    roundedRect(left, top, width, HEIGHT - top + 10, 12);
    ctx.fillStyle = "#a97844";
    ctx.fill();
    ctx.shadowColor = "transparent";

    const body = ctx.createLinearGradient(0, top, 0, HEIGHT);
    body.addColorStop(0, "#c69257");
    body.addColorStop(1, "#8f6236");
    roundedRect(left, top, width, HEIGHT - top + 10, 12);
    ctx.fillStyle = body;
    ctx.fill();

    ctx.save();
    roundedRect(left, top, width, HEIGHT - top + 10, 12);
    ctx.clip();
    ctx.strokeStyle = "rgba(96,62,28,.25)";
    ctx.lineWidth = 2;
    for (let y = top + 9; y < HEIGHT + 10; y += 11) {
      ctx.beginPath();
      ctx.moveTo(left, y);
      ctx.quadraticCurveTo(SLOT_X, y + 5, left + width, y);
      ctx.stroke();
    }
    for (let x = left + 9; x < left + width; x += 13) {
      ctx.beginPath();
      ctx.moveTo(x, top);
      ctx.lineTo(x + 3, HEIGHT + 10);
      ctx.stroke();
    }
    ctx.restore();
    ctx.restore();
  }

  function drawFunnelFront() {
    // 篮口前沿，压住最底部水果的下缘
    ctx.save();
    const left = SLOT_X - 58;
    const right = SLOT_X + 58;
    const rim = ctx.createLinearGradient(0, 578, 0, 606);
    rim.addColorStop(0, "#f2d7a4");
    rim.addColorStop(0.35, "#d9ab68");
    rim.addColorStop(1, "#a97844");
    roundedRect(left, 578, right - left, 28, 10);
    ctx.fillStyle = rim;
    ctx.fill();
    ctx.fillStyle = "rgba(255,246,214,.7)";
    roundedRect(left + 6, 580, right - left - 12, 4, 2);
    ctx.fill();

    ctx.strokeStyle = "rgba(120,84,44,.35)";
    ctx.lineWidth = 2;
    for (let x = left + 10; x < right - 6; x += 12) {
      ctx.beginPath();
      ctx.moveTo(x, 584);
      ctx.lineTo(x + 5, 602);
      ctx.stroke();
    }
    ctx.restore();
  }

  function drawObstacles() {
    for (const obstacle of obstacles) {
      const { x, y, radius } = obstacle;
      ctx.save();
      ctx.translate(x, y);
      ctx.fillStyle = "rgba(66,48,30,.2)";
      ctx.beginPath();
      ctx.ellipse(3, radius * 0.42, radius + 5, radius * 0.62, 0, 0, Math.PI * 2);
      ctx.fill();

      const wood = ctx.createRadialGradient(-radius * 0.3, -radius * 0.35, 2, 0, 0, radius);
      wood.addColorStop(0, "#e5bd7e");
      wood.addColorStop(0.72, "#bd8550");
      wood.addColorStop(1, "#765033");
      ctx.fillStyle = wood;
      ctx.beginPath();
      ctx.arc(0, 0, radius, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = "#67452e";
      ctx.lineWidth = 3;
      ctx.stroke();

      for (const scale of [0.72, 0.44, 0.17]) {
        ctx.beginPath();
        ctx.arc(0, 0, radius * scale, 0, Math.PI * 2);
        ctx.strokeStyle = "rgba(112,70,39,.48)";
        ctx.lineWidth = 1.4;
        ctx.stroke();
      }
      ctx.strokeStyle = "rgba(255,226,168,.45)";
      ctx.lineWidth = 1.2;
      for (let index = 0; index < 12; index++) {
        const angle = index * Math.PI / 6;
        ctx.beginPath();
        ctx.moveTo(Math.cos(angle) * radius * 0.82, Math.sin(angle) * radius * 0.82);
        ctx.lineTo(Math.cos(angle) * radius * 0.96, Math.sin(angle) * radius * 0.96);
        ctx.stroke();
      }
      ctx.restore();
    }
  }

  function drawRopes() {
    ctx.save();
    ctx.lineCap = "round";
    for (const link of ropeLinks) {
      const middleX = (link.a.x + link.b.x) * 0.5;
      const middleY = (link.a.y + link.b.y) * 0.5 + 4;
      ctx.beginPath();
      ctx.moveTo(link.a.x, link.a.y);
      ctx.quadraticCurveTo(middleX, middleY, link.b.x, link.b.y);
      ctx.strokeStyle = "rgba(83,55,31,.72)";
      ctx.lineWidth = 4;
      ctx.stroke();
      ctx.strokeStyle = "#d5ad6c";
      ctx.lineWidth = 2;
      ctx.stroke();
      for (const fruit of [link.a, link.b]) {
        ctx.beginPath();
        ctx.arc(fruit.x, fruit.y, 2.8, 0, Math.PI * 2);
        ctx.fillStyle = "#69462c";
        ctx.fill();
        ctx.beginPath();
        ctx.arc(fruit.x, fruit.y, 1.2, 0, Math.PI * 2);
        ctx.fillStyle = "#f0cf8b";
        ctx.fill();
      }
    }
    ctx.restore();
  }

  function makeSprites() {
    for (const type of Object.keys(FRUITS)) {
      const sprite = document.createElement("canvas");
      sprite.width = 128;
      sprite.height = 128;
      const spriteContext = sprite.getContext("2d");
      spriteContext.translate(64, 64);
      drawFruitShape(spriteContext, FRUIT_SHAPES[type] || type, 45);
      sprites[type] = sprite;
    }
  }

  // 加载用户提供的水果美工图，加载完成后覆盖到精灵缓存上
  function loadFruitImages() {
    for (const type of Object.keys(FRUITS)) {
      const image = new Image();
      image.onload = () => {
        const sprite = sprites[type];
        if (!sprite) return;
        const c = sprite.getContext("2d");
        c.setTransform(1, 0, 0, 1, 0, 0);
        c.clearRect(0, 0, sprite.width, sprite.height);
        const pad = 10;
        const avail = sprite.width - pad * 2;
        const scale = Math.min(avail / image.width, avail / image.height);
        const w = image.width * scale;
        const h = image.height * scale;
        c.drawImage(image, (sprite.width - w) / 2, (sprite.height - h) / 2, w, h);
      };
      image.src = `assets/${type}.png?v=20261216b`;
    }
  }

  // 加载美术背景图，加载失败时回退到内置渐变天空
  function loadBackgroundImage() {
    const image = new Image();
    image.onload = () => {
      backgroundImage = image;
    };
    image.src = "assets/background.jpg?v=20261216b";
  }

  function fruitGradient(context, radius, inner, outer) {
    const gradient = context.createRadialGradient(-radius * 0.35, -radius * 0.42, radius * 0.05, 0, 0, radius * 1.15);
    gradient.addColorStop(0, inner);
    gradient.addColorStop(1, outer);
    return gradient;
  }

  function drawLeaf(context, x, y, radius, rotation = -0.45) {
    context.save();
    context.translate(x, y);
    context.rotate(rotation);
    context.beginPath();
    context.ellipse(0, 0, radius * 0.48, radius * 0.22, 0, 0, Math.PI * 2);
    context.fillStyle = fruitGradient(context, radius, "#9fcb57", "#438b4c");
    context.fill();
    context.strokeStyle = "rgba(48,111,55,.45)";
    context.lineWidth = 1.5;
    context.beginPath();
    context.moveTo(-radius * 0.32, 0);
    context.lineTo(radius * 0.32, 0);
    context.stroke();
    context.restore();
  }

  function drawFruitShape(context, type, r) {
    context.save();
    context.lineJoin = "round";
    context.lineCap = "round";

    if (type === "watermelon") {
      context.beginPath();
      context.arc(0, r * 0.04, r * 0.84, 0, Math.PI * 2);
      context.fillStyle = fruitGradient(context, r, "#8ede6a", "#2f7d3f");
      context.fill();
      context.save();
      context.beginPath();
      context.arc(0, r * 0.04, r * 0.84, 0, Math.PI * 2);
      context.clip();
      context.strokeStyle = "rgba(22,84,42,.55)";
      context.lineWidth = r * 0.12;
      context.lineCap = "round";
      for (let i = -3; i <= 3; i++) {
        context.beginPath();
        context.moveTo(i * r * 0.24, -r * 0.94);
        context.quadraticCurveTo(i * r * 0.46, 0, i * r * 0.24, r * 1.04);
        context.stroke();
      }
      context.restore();
      context.strokeStyle = "rgba(28,96,50,.35)";
      context.lineWidth = 1.6;
      context.beginPath();
      context.arc(0, r * 0.04, r * 0.84, 0, Math.PI * 2);
      context.stroke();
      context.strokeStyle = "#5f7d38";
      context.lineWidth = r * 0.08;
      context.beginPath();
      context.moveTo(r * 0.04, -r * 0.78);
      context.quadraticCurveTo(r * 0.2, -r * 0.98, r * 0.34, -r * 0.92);
      context.stroke();
    } else if (type === "banana") {
      context.save();
      context.rotate(-0.12);
      context.beginPath();
      context.moveTo(-r * 0.8, -r * 0.44);
      context.bezierCurveTo(-r * 0.58, r * 0.8, r * 0.58, r * 0.8, r * 0.8, -r * 0.44);
      context.bezierCurveTo(r * 0.44, r * 0.2, -r * 0.44, r * 0.2, -r * 0.8, -r * 0.44);
      context.closePath();
      context.fillStyle = fruitGradient(context, r, "#fff39a", "#dfa827");
      context.fill();
      context.strokeStyle = "rgba(158,110,20,.32)";
      context.lineWidth = 1.5;
      context.stroke();
      context.strokeStyle = "rgba(190,140,30,.4)";
      context.lineWidth = 1.4;
      context.beginPath();
      context.moveTo(-r * 0.58, -r * 0.16);
      context.quadraticCurveTo(0, r * 0.62, r * 0.58, -r * 0.16);
      context.stroke();
      context.fillStyle = "#6d4a24";
      context.beginPath();
      context.ellipse(-r * 0.78, -r * 0.42, r * 0.1, r * 0.09, -0.3, 0, Math.PI * 2);
      context.fill();
      context.beginPath();
      context.ellipse(r * 0.78, -r * 0.42, r * 0.09, r * 0.08, 0.3, 0, Math.PI * 2);
      context.fill();
      context.restore();
    } else if (type === "lemon") {
      context.rotate(-0.28);
      context.beginPath();
      context.moveTo(-r * 0.94, 0);
      context.quadraticCurveTo(-r * 0.7, -r * 0.14, -r * 0.62, -r * 0.48);
      context.bezierCurveTo(-r * 0.25, -r * 0.9, r * 0.45, -r * 0.8, r * 0.67, -r * 0.38);
      context.quadraticCurveTo(r * 0.75, -r * 0.12, r * 0.96, 0);
      context.quadraticCurveTo(r * 0.72, r * 0.14, r * 0.62, r * 0.48);
      context.bezierCurveTo(r * 0.25, r * 0.9, -r * 0.45, r * 0.8, -r * 0.67, r * 0.38);
      context.quadraticCurveTo(-r * 0.75, r * 0.12, -r * 0.94, 0);
      context.fillStyle = fruitGradient(context, r, "#fff59a", "#e7b928");
      context.fill();
      context.strokeStyle = "rgba(197,155,30,.22)";
      context.lineWidth = 1.5;
      context.stroke();
      context.fillStyle = "rgba(255,255,220,.5)";
      context.beginPath();
      context.ellipse(-r * 0.23, -r * 0.33, r * 0.25, r * 0.1, -0.3, 0, Math.PI * 2);
      context.fill();
    } else if (type === "grapes") {
      const grapes = [[0,-.47],[-.34,-.27],[.34,-.27],[-.48,.08],[0,.02],[.48,.08],[-.27,.39],[.27,.39],[0,.68]];
      for (const [x, y] of grapes) {
        context.beginPath();
        context.arc(x * r, y * r, r * 0.29, 0, Math.PI * 2);
        context.fillStyle = fruitGradient(context, r, "#c3a5e2", "#73519f");
        context.fill();
        context.strokeStyle = "rgba(86,54,129,.24)";
        context.lineWidth = 1;
        context.stroke();
      }
      context.strokeStyle = "#64834b";
      context.lineWidth = r * 0.07;
      context.beginPath();
      context.moveTo(0, -r * 0.52);
      context.quadraticCurveTo(r * 0.06, -r * 0.82, r * 0.22, -r * 0.9);
      context.stroke();
      drawLeaf(context, -r * 0.22, -r * 0.7, r, 0.4);
    } else if (type === "dragon") {
      context.fillStyle = "#63a94c";
      for (let i = 0; i < 7; i++) {
        const angle = -Math.PI / 2 + (i - 3) * 0.44;
        context.save();
        context.translate(Math.cos(angle) * r * 0.6, Math.sin(angle) * r * 0.64 + r * 0.04);
        context.rotate(angle + Math.PI / 2);
        context.beginPath();
        context.ellipse(0, r * 0.12, r * 0.13, r * 0.34, 0, 0, Math.PI * 2);
        context.fill();
        context.restore();
      }
      context.beginPath();
      context.ellipse(0, r * 0.04, r * 0.68, r * 0.8, 0, 0, Math.PI * 2);
      context.fillStyle = fruitGradient(context, r, "#ff7ab5", "#c81d63");
      context.fill();
      context.strokeStyle = "rgba(150,20,70,.28)";
      context.lineWidth = 1.5;
      context.stroke();
      context.fillStyle = "rgba(255,255,255,.2)";
      for (let i = 0; i < 6; i++) {
        const angle = i * 1.05 - 0.4;
        context.beginPath();
        context.ellipse(Math.cos(angle) * r * 0.32, r * 0.04 + Math.sin(angle) * r * 0.4, r * 0.07, r * 0.12, angle, 0, Math.PI * 2);
        context.fill();
      }
    } else if (type === "peach") {
      context.beginPath();
      context.moveTo(0, -r * 0.63);
      context.bezierCurveTo(-r * 0.25, -r * 0.9, -r * 0.88, -r * 0.62, -r * 0.86, -r * 0.03);
      context.bezierCurveTo(-r * 0.85, r * 0.52, -r * 0.35, r * 0.87, 0, r * 0.8);
      context.bezierCurveTo(r * 0.35, r * 0.87, r * 0.85, r * 0.52, r * 0.86, -r * 0.03);
      context.bezierCurveTo(r * 0.88, -r * 0.62, r * 0.25, -r * 0.9, 0, -r * 0.63);
      context.fillStyle = fruitGradient(context, r, "#ffd0a9", "#e98285");
      context.fill();
      context.strokeStyle = "rgba(190,93,93,.25)";
      context.lineWidth = 1.4;
      context.beginPath();
      context.moveTo(0, -r * 0.58);
      context.bezierCurveTo(r * 0.2, -r * 0.1, r * 0.12, r * 0.42, 0, r * 0.74);
      context.stroke();
      context.strokeStyle = "#75523c";
      context.lineWidth = r * 0.07;
      context.beginPath();
      context.moveTo(0, -r * 0.59);
      context.lineTo(r * 0.08, -r * 0.86);
      context.stroke();
      drawLeaf(context, r * 0.32, -r * 0.72, r, -0.35);
    } else if (type === "jujube") {
      context.beginPath();
      context.ellipse(0, r * 0.04, r * 0.6, r * 0.76, -0.12, 0, Math.PI * 2);
      context.fillStyle = fruitGradient(context, r, "#e6f0a6", "#8aa63c");
      context.fill();
      context.save();
      context.beginPath();
      context.ellipse(0, r * 0.04, r * 0.6, r * 0.76, -0.12, 0, Math.PI * 2);
      context.clip();
      const blush = context.createRadialGradient(r * 0.28, r * 0.36, r * 0.04, r * 0.28, r * 0.36, r * 0.82);
      blush.addColorStop(0, "rgba(160,64,42,.65)");
      blush.addColorStop(1, "rgba(160,64,42,0)");
      context.fillStyle = blush;
      context.fillRect(-r, -r, r * 2, r * 2);
      context.restore();
      context.strokeStyle = "rgba(96,118,40,.35)";
      context.lineWidth = 1.4;
      context.beginPath();
      context.ellipse(0, r * 0.04, r * 0.6, r * 0.76, -0.12, 0, Math.PI * 2);
      context.stroke();
      context.fillStyle = "#6f5a2f";
      context.beginPath();
      context.arc(-r * 0.02, -r * 0.7, r * 0.08, 0, Math.PI * 2);
      context.fill();
    } else if (type === "kiwi") {
      context.beginPath();
      context.arc(0, r * 0.04, r * 0.85, 0, Math.PI * 2);
      context.fillStyle = fruitGradient(context, r, "#a9855a", "#6f5334");
      context.fill();
      context.strokeStyle = "rgba(90,66,40,.35)";
      context.lineWidth = 1;
      for (let i = 0; i < 24; i++) {
        const angle = i * 1.7;
        context.beginPath();
        context.moveTo(Math.cos(angle) * r * 0.7, r * 0.04 + Math.sin(angle) * r * 0.7);
        context.lineTo(Math.cos(angle) * r * 0.85, r * 0.04 + Math.sin(angle) * r * 0.85);
        context.stroke();
      }
      context.beginPath();
      context.arc(0, r * 0.04, r * 0.7, 0, Math.PI * 2);
      context.fillStyle = fruitGradient(context, r, "#cde96e", "#78a92c");
      context.fill();
      context.strokeStyle = "rgba(255,255,255,.38)";
      context.lineWidth = 1;
      for (let i = 0; i < 18; i++) {
        const angle = i * (Math.PI * 2 / 18);
        context.beginPath();
        context.moveTo(Math.cos(angle) * r * 0.2, r * 0.04 + Math.sin(angle) * r * 0.2);
        context.lineTo(Math.cos(angle) * r * 0.66, r * 0.04 + Math.sin(angle) * r * 0.66);
        context.stroke();
      }
      context.fillStyle = "#f4f8d8";
      context.beginPath();
      context.ellipse(0, r * 0.04, r * 0.18, r * 0.2, 0, 0, Math.PI * 2);
      context.fill();
      context.fillStyle = "#2f3a1e";
      for (let i = 0; i < 14; i++) {
        const angle = i * (Math.PI * 2 / 14);
        context.beginPath();
        context.ellipse(Math.cos(angle) * r * 0.42, r * 0.04 + Math.sin(angle) * r * 0.42, r * 0.035, r * 0.06, angle, 0, Math.PI * 2);
        context.fill();
      }
    }

    context.globalAlpha = 0.34;
    context.fillStyle = "#ffffff";
    context.beginPath();
    context.ellipse(-r * 0.33, -r * 0.35, r * 0.14, r * 0.25, -0.55, 0, Math.PI * 2);
    context.fill();
    context.restore();
  }

  function drawFruit(fruit, now) {
    if (fruit.state === "removed") return;
    let x = fruit.x;
    let y = fruit.y;
    let angle = fruit.angle;
    let scale = 1;
    let alpha = 1;

    if (fruit.state === "waiting") {
      const entrance = Math.min(1, (now - fruit.bornAt) / 420);
      scale *= 0.7 + 0.3 * (1 - Math.pow(1 - entrance, 3));
    }

    if (fruit.stuck) {
      const pulse = 0.5 + 0.5 * Math.sin(now * 0.005 + fruit.seed);
      ctx.save();
      ctx.globalAlpha = 0.25 + 0.35 * pulse;
      ctx.strokeStyle = "#ffffff";
      ctx.lineWidth = 2;
      ctx.setLineDash([4, 4]);
      ctx.beginPath();
      ctx.arc(x, y, fruit.radius + 3, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    if (fruit.squash > 0) scale *= 1 + 0.04 * fruit.squash;

    if (fruit.popping && popping) {
      const progress = Math.min(1, popping.t / POP_FRAMES);
      scale *= 1 + 0.22 * Math.sin(progress * Math.PI);
      alpha = 1 - progress * 0.9;
    }

    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.translate(x, y);
    ctx.rotate(angle);
    ctx.scale(scale * (1 + 0.1 * fruit.squash), scale * (1 - 0.1 * fruit.squash));
    if (fruit === hoveredFruit && fruit.state === "waiting" && gameState === "playing") {
      ctx.shadowColor = "rgba(255,255,255,.95)";
      ctx.shadowBlur = 18;
      ctx.fillStyle = "rgba(255,255,255,.5)";
      ctx.beginPath();
      ctx.arc(0, 0, fruit.radius + 4, 0, Math.PI * 2);
      ctx.fill();
    }
    const spriteSize = fruit.radius * 2.85;
    ctx.drawImage(sprites[fruit.type], -spriteSize / 2, -spriteSize / 2, spriteSize, spriteSize);
    ctx.restore();
  }

  function pointerPosition(event) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: (event.clientX - rect.left) * WIDTH / rect.width,
      y: (event.clientY - rect.top) * HEIGHT / rect.height
    };
  }

  function fruitAtPoint(point) {
    let closest = null;
    let closestDistance = Infinity;
    for (const fruit of fruits) {
      if (fruit.state !== "waiting") continue;
      const distance = Math.hypot(fruit.x - point.x, fruit.y - point.y);
      if (distance < fruit.radius + 8 && distance < closestDistance) {
        closest = fruit;
        closestDistance = distance;
      }
    }
    return closest;
  }

  function ensureAudio() {
    if (!soundEnabled) return null;
    if (!audioContext) {
      const AudioContext = window.AudioContext || window.webkitAudioContext;
      if (AudioContext) audioContext = new AudioContext();
    }
    if (audioContext?.state === "suspended") audioContext.resume();
    return audioContext;
  }

  function playTone(frequency, duration, wave = "sine", volume = 0.03, delay = 0) {
    const audio = ensureAudio();
    if (!audio || !soundEnabled) return;
    const start = audio.currentTime + delay;
    const oscillator = audio.createOscillator();
    const gain = audio.createGain();
    oscillator.type = wave;
    oscillator.frequency.setValueAtTime(frequency, start);
    oscillator.frequency.exponentialRampToValueAtTime(Math.max(80, frequency * 0.8), start + duration);
    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.exponentialRampToValueAtTime(volume, start + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);
    oscillator.connect(gain);
    gain.connect(audio.destination);
    oscillator.start(start);
    oscillator.stop(start + duration + 0.02);
  }

  function playMatchSound() {
    playTone(520, 0.12, "sine", 0.035);
    playTone(720, 0.16, "sine", 0.03, 0.07);
  }

  function playWinSound() {
    [440, 554, 659, 880].forEach((frequency, index) => playTone(frequency, 0.22, "sine", 0.035, index * 0.1));
  }

  canvas.addEventListener("pointerdown", event => {
    event.preventDefault();
    ensureAudio();
    if (gameState !== "playing" || isShuffling) return;
    const fruit = fruitAtPoint(pointerPosition(event));
    if (!fruit) return;
    dropFruit(fruit);
  });
  canvas.addEventListener("pointermove", event => {
    if (event.pointerType !== "mouse" || gameState !== "playing" || isShuffling) return;
    hoveredFruit = fruitAtPoint(pointerPosition(event));
    canvas.style.cursor = hoveredFruit ? "pointer" : "default";
  });
  canvas.addEventListener("pointerleave", () => {
    hoveredFruit = null;
    canvas.style.cursor = "default";
  });

  removePairButton.addEventListener("click", useRemovePairTool);
  shuffleButton.addEventListener("click", shuffleWaitingFruits);
  document.getElementById("restartButton").addEventListener("click", () => {
    ensureAudio();
    initLevel(currentLevel);
  });
  document.getElementById("modalPrimaryButton").addEventListener("click", () => modalPrimaryAction?.());
  document.getElementById("modalSecondaryButton").addEventListener("click", () => modalSecondaryAction?.());
  soundButton.addEventListener("click", () => {
    soundEnabled = !soundEnabled;
    soundButton.classList.toggle("muted", !soundEnabled);
    soundButton.setAttribute("aria-label", soundEnabled ? "关闭音效" : "打开音效");
    if (soundEnabled) playTone(440, 0.08, "sine", 0.025);
  });

  function frame(now) {
    const elapsed = Math.min(50, now - lastTime);
    lastTime = now;
    const delta = elapsed / (1000 / 60);
    update(delta, now);
    updateEffects(delta);
    render(now);
    requestAnimationFrame(frame);
  }

  makeSprites();
  loadFruitImages();
  loadBackgroundImage();
  initLevel(0);
  requestAnimationFrame(frame);
})();
