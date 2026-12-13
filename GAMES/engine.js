(function () {
  "use strict";
  const WIDTH = 1120;
  const HEIGHT = 700;
  const RADIUS = 15;
  const HUES = ["#7af1d3", "#f7ba71", "#b3c1ff"];
  const levels = [
    {
      name: "Nádaslabirintus", brief: "A vihar szétszórta a jelzőfényeket. Gyűjtsd össze mindet, és nyisd meg a vízi kaput.",
      start: [72, 350], gate: [1054, 350], target: 34,
      beacons: [[220, 179], [420, 507], [668, 215], [932, 505]],
      feathers: [[124, 278], [299, 417], [552, 316], [790, 367], [984, 230]],
      islands: [[275, 295, 64], [378, 230, 53], [541, 392, 63], [698, 440, 73], [820, 238, 76], [877, 558, 42], [176, 556, 58]],
      storms: [[515, 205, 115, 1.5, 0], [808, 453, 108, 1.1, 2]],
      currents: [[330, 473, 115, -32, 32], [889, 330, 127, 34, 20]]
    },
    {
      name: "Rézszínű árapály", brief: "Az áramlatok erősebbek. A széllökéssel törj át rajtuk, és érd el a következő kaput.",
      start: [73, 570], gate: [1049, 130], target: 39,
      beacons: [[152, 151], [355, 542], [582, 181], [770, 520], [932, 284]],
      feathers: [[100, 430], [275, 166], [449, 404], [640, 563], [921, 445]],
      islands: [[212, 348, 84], [360, 279, 65], [497, 505, 67], [552, 365, 61], [715, 250, 79], [848, 337, 66], [948, 518, 55]],
      storms: [[248, 218, 112, 1.3, 0], [489, 583, 135, 1.4, 2], [772, 368, 144, 1.25, 4]],
      currents: [[175, 488, 135, 35, -69], [460, 181, 133, 42, 63], [874, 188, 145, -53, 65]]
    },
    {
      name: "A Viharszem", brief: "A világítótorony az utolsó jelre vár. Keresd a nyugodt vizet a viharzónák között.",
      start: [75, 349], gate: [1048, 349], target: 43, surge: true,
      beacons: [[194, 139], [370, 547], [548, 172], [752, 534], [950, 157]],
      feathers: [[111, 240], [290, 457], [510, 598], [677, 150], [944, 546]],
      islands: [[183, 415, 65], [310, 263, 79], [465, 401, 75], [595, 519, 68], [677, 331, 84], [831, 239, 79], [885, 490, 73]],
      storms: [[210, 230, 130, 1.5, 1], [402, 493, 144, 1.4, 3], [573, 259, 133, 1.6, 2], [815, 397, 140, 1.3, 4]],
      currents: [[183, 564, 129, 63, -51], [525, 188, 155, -64, 46], [733, 460, 150, 39, -70], [958, 355, 150, 22, 79]]
    }
  ];

  const bound = (n, low, high) => Math.max(low, Math.min(high, n));

  function create(index) {
    const level = levels[index];
    return {
      index, level, time: 0, health: 3, energy: 100, hits: 0, dashTime: 0, immunity: 0, blocked: 0,
      player: { x: level.start[0], y: level.start[1], vx: 0, vy: 0, dx: 1, dy: 0 },
      lights: new Set(), bonus: new Set(), state: "playing", events: [], unlockedAt: null, surgeHit: -1
    };
  }

  function stormAt(storm, time) {
    const [x, y, travel, speed, phase] = storm;
    return [
      x + Math.cos(time * speed * .74 + phase) * travel * .57,
      y + Math.sin(time * speed * 1.05 + phase) * travel * .49
    ];
  }

  function recover(run) {
    run.health -= 1;
    run.hits += 1;
    run.immunity = 1.4;
    run.events.push("hit");
    if (run.health === 0) run.state = "lost";
  }

  function surgeAt(run) {
    if (!run.level.surge || run.unlockedAt === null) return null;
    const elapsed = run.time - run.unlockedAt;
    const cycle = Math.floor(elapsed / 5.2);
    const phase = elapsed - cycle * 5.2;
    if (phase > 3.2) return null;
    return { cycle, warning: phase < 1.15, radius: 34 + Math.max(0, phase - 1.15) * 145 };
  }

  function step(run, input, dt) {
    run.events.length = 0;
    if (run.state !== "playing") return;
    const { level, player } = run;
    run.time += dt;
    run.immunity = Math.max(0, run.immunity - dt);
    run.blocked = Math.max(0, run.blocked - dt);
    run.dashTime = Math.max(0, run.dashTime - dt);
    const magnitude = Math.hypot(input.x, input.y);
    if (magnitude > .12 && !run.dashTime) {
      player.dx = input.x / magnitude;
      player.dy = input.y / magnitude;
    }
    if (input.dash && run.energy >= 38 && !run.dashTime && !run.blocked) {
      run.energy -= 38;
      run.dashTime = .29;
      run.blocked = .43;
      run.events.push("dash");
    }
    run.energy = Math.min(100, run.energy + (run.dashTime ? 0 : dt * 30));

    const speed = 232 + run.index * 4;
    let targetX = magnitude > .12 ? player.dx * speed * Math.min(magnitude, 1) : 0;
    let targetY = magnitude > .12 ? player.dy * speed * Math.min(magnitude, 1) : 0;
    if (run.dashTime) {
      targetX = player.dx * 610;
      targetY = player.dy * 610;
    } else {
      for (const [x, y, area, windX, windY] of level.currents) {
        const weight = Math.max(0, 1 - Math.hypot(player.x - x, player.y - y) / area);
        targetX += windX * weight;
        targetY += windY * weight;
      }
    }
    const ease = 1 - Math.exp(-dt * (run.dashTime ? 28 : 11));
    player.vx += (targetX - player.vx) * ease;
    player.vy += (targetY - player.vy) * ease;
    player.x += player.vx * dt;
    player.y += player.vy * dt;

    for (const [x, y, radius] of level.islands) {
      const dx = player.x - x;
      const dy = player.y - y;
      const distance = Math.hypot(dx, dy);
      const clearance = radius + RADIUS;
      if (distance < clearance) {
        const nx = distance > .01 ? dx / distance : 1;
        const ny = distance > .01 ? dy / distance : 0;
        player.x = x + nx * clearance;
        player.y = y + ny * clearance;
        const normal = player.vx * nx + player.vy * ny;
        if (normal < 0) {
          player.vx -= normal * nx;
          player.vy -= normal * ny;
        }
      }
    }
    player.x = bound(player.x, 25, WIDTH - 25);
    player.y = bound(player.y, 37, HEIGHT - 25);

    for (const [i, beacon] of level.beacons.entries()) {
      if (!run.lights.has(i) && Math.hypot(player.x - beacon[0], player.y - beacon[1]) < 30) {
        run.lights.add(i);
        if (run.lights.size === level.beacons.length) {
          run.unlockedAt = run.time;
          run.events.push("unlock");
        } else run.events.push("light");
      }
    }
    for (const [i, feather] of level.feathers.entries()) {
      if (!run.bonus.has(i) && Math.hypot(player.x - feather[0], player.y - feather[1]) < 27) {
        run.bonus.add(i);
        run.energy = Math.min(100, run.energy + 24);
        run.events.push("bonus");
      }
    }
    if (!run.immunity && !run.dashTime) {
      for (const storm of level.storms) {
        const [x, y] = stormAt(storm, run.time);
        if (Math.hypot(player.x - x, player.y - y) >= 38) continue;
        recover(run);
        const angle = Math.atan2(player.y - y, player.x - x);
        player.vx = Math.cos(angle) * 280;
        player.vy = Math.sin(angle) * 280;
        break;
      }
    }
    const wave = surgeAt(run);
    if (wave && !wave.warning && !run.immunity && !run.dashTime && wave.cycle !== run.surgeHit) {
      const gap = Math.hypot(player.x - level.gate[0], player.y - level.gate[1]);
      if (Math.abs(gap - wave.radius) < 14) {
        run.surgeHit = wave.cycle;
        recover(run);
      }
    }
    if (run.state === "playing" && run.lights.size === level.beacons.length &&
        Math.hypot(player.x - level.gate[0], player.y - level.gate[1]) < 37) {
      run.state = "won";
      run.events.push("finish");
    }
  }

  function results(run) {
    return {
      time: Math.round(run.time * 10) / 10,
      feathers: run.bonus.size,
      medals: 1 + Number(run.bonus.size >= 4) + Number(run.time <= run.level.target && run.hits === 0)
    };
  }

  globalThis.Vihar = { WIDTH, HEIGHT, HUES, levels, create, step, stormAt, surgeAt, results };
})();
