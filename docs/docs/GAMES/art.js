(function () {
  "use strict";
  const { WIDTH, HEIGHT, HUES, stormAt, surgeAt } = Vihar;
  const TAU = Math.PI * 2;
  const seas = [["#274841", "#142e30", "#0a1a22"], ["#504841", "#293b37", "#102325"], ["#34485b", "#1a2c3c", "#0c1826"]];

  function randomSource(seed) {
    let value = seed;
    return () => {
      value = (Math.imul(value, 1664525) + 1013904223) >>> 0;
      return value / 4294967296;
    };
  }

  function disk(ctx, x, y, radius, color) {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(x, y, radius, 0, TAU);
    ctx.fill();
  }

  function halo(ctx, x, y, radius, color) {
    const glow = ctx.createRadialGradient(x, y, 0, x, y, radius);
    glow.addColorStop(0, color);
    glow.addColorStop(1, "transparent");
    disk(ctx, x, y, radius, glow);
  }

  function ring(ctx, x, y, radius, stroke, weight = 1) {
    ctx.strokeStyle = stroke;
    ctx.lineWidth = weight;
    ctx.beginPath();
    ctx.arc(x, y, radius, 0, TAU);
    ctx.stroke();
  }

  function coast(ctx, x, y, radius, seed) {
    ctx.beginPath();
    for (let i = 0; i <= 48; i += 1) {
      const angle = (i % 48) / 48 * TAU;
      const edge = radius * (1 + Math.sin(angle * 5 + seed) * .064 + Math.cos(angle * 9 + seed) * .029);
      const px = x + Math.cos(angle) * edge;
      const py = y + Math.sin(angle) * edge;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
  }

  function bake(run) {
    const map = document.createElement("canvas");
    map.width = WIDTH;
    map.height = HEIGHT;
    const ctx = map.getContext("2d");
    const rng = randomSource(42 + run.index * 919);
    const palette = seas[run.index];
    const paint = ctx.createLinearGradient(0, 0, WIDTH * .45, HEIGHT);
    palette.forEach((color, i) => paint.addColorStop(i / 2, color));
    ctx.fillStyle = paint;
    ctx.fillRect(0, 0, WIDTH, HEIGHT);
    halo(ctx, WIDTH * .65, 110, WIDTH * .64, HUES[run.index] + "28");

    for (let i = 0; i < 2350; i += 1) {
      const x = rng() * WIDTH;
      const y = rng() * HEIGHT;
      const size = 1 + rng() * 18;
      ctx.strokeStyle = i % 3 ? "#91b5aa18" : "#01081050";
      ctx.lineWidth = rng() * 1.4 + .25;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.quadraticCurveTo(x + size * .5, y - size * .13, x + size, y - size * .03);
      ctx.stroke();
    }
    for (const [i, [x, y, r]] of run.level.islands.entries()) {
      for (let border = 4; border >= 1; border -= 1) {
        coast(ctx, x, y, r + border * 6, i * 1.4);
        ctx.strokeStyle = border % 2 ? "#96c1ab31" : "#010c1350";
        ctx.lineWidth = 2;
        ctx.stroke();
      }
      coast(ctx, x, y + 9, r * 1.03, i * 1.4);
      ctx.fillStyle = "#030e16a8";
      ctx.fill();
      const ground = ctx.createLinearGradient(x - r, y - r, x + r, y + r);
      ground.addColorStop(0, run.index === 1 ? "#e4d8bc" : "#d8eadb");
      ground.addColorStop(.34, run.index === 2 ? "#839d9d" : "#8eaa8d");
      ground.addColorStop(1, "#354b49");
      coast(ctx, x, y, r, i * 1.4);
      ctx.fillStyle = ground;
      ctx.fill();
      ctx.strokeStyle = "#dff9ee95";
      ctx.lineWidth = 1.4;
      ctx.stroke();
      ctx.save();
      ctx.clip();
      for (let grass = 0; grass < r * 4; grass += 1) {
        const gx = x + (rng() * 2 - 1) * r;
        const gy = y + (rng() * 2 - 1) * r;
        const tall = 2 + rng() * 13;
        ctx.beginPath();
        ctx.moveTo(gx, gy);
        ctx.quadraticCurveTo(gx + tall * .15, gy - tall * .5, gx + tall * .37, gy - tall);
        ctx.strokeStyle = grass % 3 ? "#162a278b" : "#c5b88483";
        ctx.lineWidth = rng() * 1.45 + .6;
        ctx.stroke();
      }
      ctx.restore();
      for (let reed = 0; reed < 38; reed += 1) {
        const angle = Math.sin(i * 42 + reed / 38 * 5) * 2.4 + i;
        const edge = r * (1 + rng() * .11);
        const bx = x + Math.cos(angle) * edge;
        const by = y + Math.sin(angle) * edge;
        const height = 3 + rng() * 15;
        ctx.beginPath();
        ctx.moveTo(bx, by);
        ctx.quadraticCurveTo(bx + height * .32, by - height * .66, bx + height * .41, by - height);
        ctx.strokeStyle = reed % 4 === 0 ? "#d9c897a3" : "#304b3dc1";
        ctx.lineWidth = 1.25;
        ctx.stroke();
      }
    }
    return map;
  }

  function drawGoose(ctx, run) {
    const { player, time, immunity, dashTime } = run;
    ctx.save();
    ctx.translate(player.x, player.y);
    ctx.rotate(Math.atan2(player.dy, player.dx));
    ctx.fillStyle = "#051219a8";
    ctx.beginPath();
    ctx.ellipse(-3, 10, 26, 17, -.08, 0, TAU);
    ctx.fill();
    if (immunity && Math.floor(immunity * 16) % 2) ctx.globalAlpha = .46;
    const wing = (dashTime ? .62 : .9) + Math.sin(time * 17) * .16;
    for (const side of [-1, 1]) {
      ctx.save();
      ctx.scale(1, wing * side);
      const feather = ctx.createLinearGradient(-18, 30, 12, 4);
      feather.addColorStop(0, "#729992");
      feather.addColorStop(.42, "#c0cec1");
      feather.addColorStop(1, "#fff1d8");
      ctx.fillStyle = feather;
      ctx.strokeStyle = "#15363a";
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(11, 5);
      ctx.bezierCurveTo(14, 15, 2, 27, -23, 35);
      ctx.quadraticCurveTo(-31, 35, -25, 28);
      ctx.quadraticCurveTo(-31, 27, -23, 19);
      ctx.quadraticCurveTo(-28, 16, -18, 10);
      ctx.quadraticCurveTo(-18, 7, -13, 2);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.strokeStyle = "#4a646650";
      for (let tip = 0; tip < 4; tip += 1) {
        ctx.beginPath();
        ctx.moveTo(4 - tip * 3, 7);
        ctx.quadraticCurveTo(-7, 18 - tip * 2, -24 + tip, 28 - tip * 4);
        ctx.stroke();
      }
      ctx.restore();
    }
    ctx.fillStyle = "#bd3149";
    ctx.beginPath();
    ctx.moveTo(13, 10);
    ctx.quadraticCurveTo(-4, 17, -25 - (dashTime ? 9 : 0), 11 + Math.sin(time * 13) * 4);
    ctx.quadraticCurveTo(-10, 4, 15, 4);
    ctx.fill();
    const body = ctx.createLinearGradient(-8, -9, -8, 10);
    body.addColorStop(0, "#fff6e3");
    body.addColorStop(1, "#a9c5be");
    ctx.fillStyle = body;
    ctx.beginPath();
    ctx.ellipse(-5, 0, 20, 10, 0, 0, TAU);
    ctx.fill();
    ctx.fillRect(1, -5, 18, 10);
    disk(ctx, 19, 0, 8, "#fff5db");
    ctx.fillStyle = "#c62f4d";
    ctx.beginPath();
    ctx.moveTo(20, -7);
    ctx.quadraticCurveTo(10, -12, 4, -2);
    ctx.quadraticCurveTo(6, 2, 13, 1);
    ctx.lineTo(20, 7);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = "#fff2dd";
    ctx.lineWidth = 3;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(20, -7);
    ctx.lineTo(20, 7);
    ctx.stroke();
    disk(ctx, 4, -2, 2.6, "#fff9e8");
    ctx.fillStyle = "#ffa36a";
    ctx.beginPath();
    ctx.moveTo(23, -5);
    ctx.lineTo(34, 0);
    ctx.lineTo(23, 5);
    ctx.fill();
    disk(ctx, 21, -3.4, 1.3, "#172f33");
    disk(ctx, 21, 3.4, 1.3, "#172f33");
    ctx.restore();
  }

  function renderer(canvas) {
    const ctx = canvas.getContext("2d", { alpha: false });
    const rim = ctx.createRadialGradient(WIDTH * .52, HEIGHT * .48, 260, WIDTH * .52, HEIGHT * .48, 720);
    rim.addColorStop(0, "#03151a00");
    rim.addColorStop(1, "#02090cc8");
    let map;
    let sector;
    let sparks = [];
    let weather = 0;

    function render(run, elapsed, moving, reducedMotion) {
      if (sector !== run) {
        sector = run;
        map = bake(run);
        sparks = [];
        weather = 0;
      }
      const { level, time, player } = run;
      if (moving) weather += elapsed;
      ctx.drawImage(map, 0, 0);

      const hue = HUES[run.index];
      for (const [x, y, radius, wx, wy] of level.currents) {
        halo(ctx, x, y, radius, hue + "15");
        ctx.save();
        ctx.translate(x, y);
        ctx.rotate(Math.atan2(wy, wx));
        ctx.strokeStyle = hue + "43";
        ctx.lineWidth = 1.4;
        for (let i = 0; i < 9; i += 1) {
          const offset = (weather * (reducedMotion ? 0 : 26) + i * 27) % 164 - 82;
          const lane = Math.sin(i * 9) * radius * .59;
          ctx.beginPath();
          ctx.moveTo(offset - 18, lane + 2);
          ctx.quadraticCurveTo(offset - 6, lane - 3, offset + 13, lane);
          ctx.stroke();
        }
        ctx.restore();
      }

      const ready = run.lights.size === level.beacons.length;
      const [gateX, gateY] = level.gate;
      const gateHue = ready ? "#f8dc91" : "#8fa9a9";
      halo(ctx, gateX, gateY, ready ? 135 : 65, gateHue + "42");
      if (ready && level.surge) {
        const wave = surgeAt(run);
        if (wave) {
          ring(ctx, gateX, gateY, wave.radius, wave.warning ? "#fdd687a0" : "#ffbc6eef", wave.warning ? 2 : 3.8);
          if (!wave.warning) ring(ctx, gateX, gateY, wave.radius + 6, "#f7ba715e", 2);
        }
      }
      ring(ctx, gateX, gateY, 29, gateHue, ready ? 2 : 1);
      ring(ctx, gateX, gateY, 42, gateHue + "68");
      disk(ctx, gateX, gateY, 18, ready ? "#f9cf7160" : "#1d384b");
      ctx.fillStyle = ready ? "#ffedb9" : "#7c9a9a";
      ctx.beginPath();
      ctx.moveTo(gateX - 7, gateY + 9);
      ctx.lineTo(gateX - 4, gateY - 5);
      ctx.lineTo(gateX + 4, gateY - 5);
      ctx.lineTo(gateX + 7, gateY + 9);
      ctx.closePath();
      ctx.fill();
      disk(ctx, gateX, gateY - 9, 3.2, ready ? "#fff3c9" : "#7c9a9a");
      ctx.fillStyle = ready ? "#fff2ca" : "#b9d1cf";
      ctx.font = "700 13px system-ui";
      ctx.textAlign = "center";
      ctx.fillText(ready ? "NYITVA" : "KAPU", gateX, gateY + 61);

      for (const [i, [x, y]] of level.beacons.entries()) {
        const lit = run.lights.has(i);
        const lift = reducedMotion ? 0 : Math.sin(weather * 2.8 + i) * 4;
        halo(ctx, x, y, lit ? 37 : 61, lit ? "#89d6a838" : hue + "78");
        ring(ctx, x, y + 7, 18, lit ? "#9ce3b455" : hue + "b3");
        disk(ctx, x, y + 7, 6, "#203936");
        if (lit) continue;
        ctx.save();
        ctx.translate(x, y - lift);
        ctx.rotate(Math.PI / 4);
        ctx.fillStyle = hue;
        ctx.fillRect(-6, -6, 12, 12);
        ctx.strokeStyle = "#fff8d8";
        ctx.strokeRect(-6, -6, 12, 12);
        ctx.restore();
      }
      for (const [i, [x, y]] of level.feathers.entries()) {
        if (run.bonus.has(i)) continue;
        halo(ctx, x, y, 29, "#f5cf7c80");
        ctx.save();
        ctx.translate(x, y);
        ctx.rotate(.55);
        ctx.fillStyle = "#f8cf82";
        ctx.beginPath();
        ctx.ellipse(0, 0, 4, 10, 0, 0, TAU);
        ctx.fill();
        ctx.strokeStyle = "#fff2c5";
        ctx.beginPath();
        ctx.moveTo(0, -6);
        ctx.lineTo(0, 12);
        ctx.stroke();
        ctx.restore();
      }
      for (const [i, storm] of level.storms.entries()) {
        const [x, y] = stormAt(storm, time);
        halo(ctx, x, y, 65, "#b977dc83");
        halo(ctx, x - 5, y + 7, 40, "#1d133cce");
        ring(ctx, x, y, 35, "#e1aee4ab", 1.7);
        for (let ribbon = 0; ribbon < 3; ribbon += 1) {
          const angle = weather * (reducedMotion ? 0 : 3.2) + i * .8 + ribbon * TAU / 3;
          ctx.strokeStyle = ribbon === 0 ? "#fff4d0" : "#d99bf0";
          ctx.lineWidth = ribbon === 0 ? 2 : 1;
          ctx.beginPath();
          ctx.arc(x, y, 16 + ribbon * 5, angle, angle + 1.25);
          ctx.stroke();
        }
      }
      if (moving && !reducedMotion) {
        if (run.dashTime && sparks.length < 85) sparks.push({x: player.x, y: player.y, ttl: .32});
        for (const spark of sparks) spark.ttl -= elapsed;
        sparks = sparks.filter(spark => spark.ttl > 0);
      }
      for (const spark of sparks) {
        ctx.globalAlpha = spark.ttl * .9;
        disk(ctx, spark.x, spark.y, 6 + (1 - spark.ttl) * 11, hue);
      }
      ctx.globalAlpha = 1;
      drawGoose(ctx, run);
      ctx.fillStyle = rim;
      ctx.fillRect(0, 0, WIDTH, HEIGHT);
      if (!reducedMotion) {
        for (let i = 0; i < 92; i += 1) {
          const x = ((i * 181 + weather * (16 + i % 5)) % (WIDTH + 40)) - 20;
          const y = (i * 137 + weather * (18 + i % 11)) % HEIGHT;
          disk(ctx, x, y, .65 + (i % 5) * .19, i % 3 ? "#ebfff357" : "#fffcdf8b");
        }
      }
    }
    return render;
  }

  Vihar.renderer = renderer;
})();
