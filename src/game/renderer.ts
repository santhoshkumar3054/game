import type {
  KuroganeEngine,
  RuntimeBoss,
  RuntimeEnemy,
} from './engine';

export function renderAmbientTitleScene(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  time: number
) {
  // Deep nocturnal teal-slate sky matching Act 1 Bamboo Graveyard palette
  const skyGrad = ctx.createLinearGradient(0, 0, 0, height);
  skyGrad.addColorStop(0, '#071012');
  skyGrad.addColorStop(0.55, '#142c2d');
  skyGrad.addColorStop(1, '#1e3b3a');
  ctx.fillStyle = skyGrad;
  ctx.fillRect(0, 0, width, height);

  // Full moon & mist halo
  const moonX = width * 0.72;
  const moonY = height * 0.24;
  const halo = ctx.createRadialGradient(
    moonX,
    moonY,
    18,
    moonX,
    moonY,
    height * 0.42
  );
  halo.addColorStop(0, 'rgba(234, 242, 241, 0.32)');
  halo.addColorStop(0.35, 'rgba(130, 185, 180, 0.12)');
  halo.addColorStop(1, 'rgba(14, 30, 32, 0)');
  ctx.fillStyle = halo;
  ctx.fillRect(0, 0, width, height);

  ctx.fillStyle = '#eaf2f1';
  ctx.beginPath();
  ctx.arc(moonX, moonY, Math.min(width, height) * 0.055, 0, Math.PI * 2);
  ctx.fill();

  // Diagonal moonlight beams
  ctx.save();
  ctx.fillStyle = 'rgba(220, 240, 238, 0.035)';
  for (let i = 0; i < 4; i++) {
    const bx = moonX - 180 + i * 110;
    ctx.beginPath();
    ctx.moveTo(bx, 0);
    ctx.lineTo(bx + 70, 0);
    ctx.lineTo(bx - 210, height);
    ctx.lineTo(bx - 290, height);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();

  // Distant mountain silhouette
  ctx.fillStyle = '#0d1d1f';
  ctx.beginPath();
  ctx.moveTo(0, height);
  ctx.lineTo(0, height * 0.72);
  ctx.lineTo(width * 0.18, height * 0.52);
  ctx.lineTo(width * 0.36, height * 0.66);
  ctx.lineTo(width * 0.58, height * 0.48);
  ctx.lineTo(width * 0.78, height * 0.62);
  ctx.lineTo(width, height * 0.54);
  ctx.lineTo(width, height);
  ctx.closePath();
  ctx.fill();

  // Swaying bamboo silhouettes
  for (let layer = 0; layer < 2; layer++) {
    const count = layer === 0 ? 18 : 12;
    ctx.strokeStyle = layer === 0 ? 'rgba(10, 22, 24, 0.72)' : '#070e10';
    for (let i = 0; i < count; i++) {
      const seed = (i * 197 + layer * 89) % 1000;
      const baseX = ((seed / 1000) * width * 1.08) - width * 0.04;
      const sway = Math.sin(time * (0.7 + layer * 0.35) + i) * (8 + layer * 6);
      const thick = layer === 0 ? 5 : 10;
      ctx.lineWidth = thick;
      ctx.beginPath();
      ctx.moveTo(baseX, height);
      ctx.quadraticCurveTo(baseX + sway * 0.4, height * 0.5, baseX + sway, -10);
      ctx.stroke();
    }
  }

  // Crimson Soul Lantern glow on the right foreground hill
  const lx = width * 0.8;
  const ly = height * 0.78;
  const lGlow = ctx.createRadialGradient(lx, ly - 32, 4, lx, ly - 32, 130);
  const pulse = 0.85 + Math.sin(time * 4.2) * 0.15;
  lGlow.addColorStop(0, `rgba(214, 49, 45, ${0.55 * pulse})`);
  lGlow.addColorStop(0.45, `rgba(214, 49, 45, ${0.16 * pulse})`);
  lGlow.addColorStop(1, 'rgba(214, 49, 45, 0)');
  ctx.fillStyle = lGlow;
  ctx.fillRect(lx - 140, ly - 170, 280, 280);

  // Foreground hill silhouette
  ctx.fillStyle = '#060b0c';
  ctx.beginPath();
  ctx.moveTo(0, height);
  ctx.lineTo(0, height * 0.85);
  ctx.quadraticCurveTo(width * 0.35, height * 0.78, width * 0.65, height * 0.84);
  ctx.quadraticCurveTo(width * 0.85, height * 0.75, width, height * 0.8);
  ctx.lineTo(width, height);
  ctx.closePath();
  ctx.fill();

  // Stone Soul Lantern silhouette
  ctx.fillStyle = '#0b1315';
  ctx.fillRect(lx - 10, ly - 24, 20, 28);
  ctx.fillRect(lx - 15, ly - 44, 30, 5);
  ctx.fillRect(lx - 13, ly - 26, 26, 4);
  ctx.fillStyle = '#d6312d';
  ctx.fillRect(lx - 6, ly - 39, 12, 13);

  // Drifting mist & crimson embers
  for (let i = 0; i < 24; i++) {
    const px = ((i * 113 + time * (16 + (i % 4) * 7)) % (width + 80)) - 40;
    const py =
      height -
      ((i * 71 + time * (22 + (i % 3) * 9)) % (height * 0.85));
    const isEmber = i % 3 === 0;
    ctx.fillStyle = isEmber
      ? 'rgba(214, 49, 45, 0.55)'
      : 'rgba(234, 242, 241, 0.2)';
    ctx.beginPath();
    ctx.arc(px, py, isEmber ? 2.1 : 1.5, 0, Math.PI * 2);
    ctx.fill();
  }
}

export function renderGameCanvas(
  ctx: CanvasRenderingContext2D,
  engine: KuroganeEngine,
  width: number,
  height: number
) {
  const tilePx = width / 24;
  const time = engine.worldTime;

  // Compute screen shake offset
  const shakeAmt = engine.shakeTrauma * engine.shakeTrauma * 12;
  const shakeX = shakeAmt > 0 ? (Math.random() * 2 - 1) * shakeAmt : 0;
  const shakeY = shakeAmt > 0 ? (Math.random() * 2 - 1) * shakeAmt : 0;

  const camPxX = engine.cameraX * tilePx - shakeX;
  const camPxY = engine.cameraY * tilePx - shakeY;

  // 1. Sky & Moon Backdrop
  drawBackdrop(ctx, width, height, engine.cameraX, time);

  ctx.save();
  ctx.translate(-camPxX, -camPxY);

  // 2. World Landmarks (behind platforms/characters)
  drawBurningHome(ctx, tilePx, time);
  drawSecretCaveBackdrop(ctx, tilePx);
  drawArcherTree(ctx, tilePx);
  drawBurialMoundsProps(ctx, tilePx);
  drawGraveyardGate(ctx, engine, tilePx, time);

  // 3. Platforms & Terrains
  drawPlatforms(ctx, engine, tilePx, camPxX, width);

  // 4. Collapsing Bridges
  drawBridges(ctx, engine, tilePx, time);

  // 5. Hazards (Spikes & Swinging Maces / Axes)
  drawSpikes(ctx, engine, tilePx);
  drawPendulums(ctx, engine, tilePx);

  // 6. Soul Lanterns
  drawLanterns(ctx, engine, tilePx, time);

  // 7. Pickups (Ember Urns, Obsidian Shard #1, Secret Chest)
  drawPickups(ctx, engine, tilePx, time);

  // 8. Enemies
  for (const e of engine.enemies) {
    if (e.state === 'dead') continue;
    if (
      e.x * tilePx + e.w * tilePx < camPxX - 120 ||
      e.x * tilePx > camPxX + width + 120
    )
      continue;
    drawEnemy(ctx, e, tilePx, time);
  }

  // 9. Mini-Boss Vanguard Lieutenant Taketsu
  if (!engine.boss.defeated) {
    drawBossTaketsu(ctx, engine.boss, tilePx, time);
  }

  // 10. Player Afterimages & Kurogane
  drawPlayerAfterimages(ctx, engine, tilePx);
  drawPlayer(ctx, engine, tilePx, time);

  // 11. Projectiles
  drawProjectiles(ctx, engine, tilePx);

  // 12. Particles & Floating Combat Text
  drawParticles(ctx, engine, tilePx);
  drawFloatingTexts(ctx, engine, tilePx);

  ctx.restore();

  // 13. Subtle Foreground Mist Vignette
  const vig = ctx.createRadialGradient(
    width / 2,
    height / 2,
    height * 0.36,
    width / 2,
    height / 2,
    width * 0.72
  );
  vig.addColorStop(0, 'rgba(0, 0, 0, 0)');
  vig.addColorStop(1, 'rgba(5, 11, 13, 0.52)');
  ctx.fillStyle = vig;
  ctx.fillRect(0, 0, width, height);
}

function drawBackdrop(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  cameraX: number,
  time: number
) {
  const sky = ctx.createLinearGradient(0, 0, 0, height);
  sky.addColorStop(0, '#071012');
  sky.addColorStop(0.55, '#132b2c');
  sky.addColorStop(1, '#1e3b3a');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, width, height);

  // Moon (slow parallax)
  const moonX = width * 0.66 - cameraX * 0.7;
  const moonY = height * 0.2;
  const moonHalo = ctx.createRadialGradient(
    moonX,
    moonY,
    10,
    moonX,
    moonY,
    height * 0.45
  );
  moonHalo.addColorStop(0, 'rgba(234, 242, 241, 0.35)');
  moonHalo.addColorStop(0.35, 'rgba(134, 185, 180, 0.12)');
  moonHalo.addColorStop(1, 'rgba(19, 43, 44, 0)');
  ctx.fillStyle = moonHalo;
  ctx.fillRect(0, 0, width, height);

  ctx.fillStyle = '#eaf2f1';
  ctx.beginPath();
  ctx.arc(moonX, moonY, height * 0.052, 0, Math.PI * 2);
  ctx.fill();

  // Diagonal volumetric moonbeams
  ctx.fillStyle = 'rgba(230, 246, 244, 0.032)';
  for (let i = 0; i < 4; i++) {
    const bx = moonX - 140 + i * 95;
    ctx.beginPath();
    ctx.moveTo(bx, 0);
    ctx.lineTo(bx + 55, 0);
    ctx.lineTo(bx - 180, height);
    ctx.lineTo(bx - 245, height);
    ctx.closePath();
    ctx.fill();
  }

  // Far mountain peaks (0.12x parallax)
  ctx.fillStyle = '#0d1e20';
  ctx.beginPath();
  ctx.moveTo(0, height);
  const mountainSpan = 260;
  const mOffset = -(cameraX * 6.5) % mountainSpan;
  for (let x = mOffset - mountainSpan; x <= width + mountainSpan; x += mountainSpan) {
    ctx.lineTo(x, height * 0.72);
    ctx.lineTo(x + mountainSpan * 0.45, height * 0.46);
    ctx.lineTo(x + mountainSpan * 0.85, height * 0.64);
  }
  ctx.lineTo(width, height);
  ctx.closePath();
  ctx.fill();

  // Parallax Bamboo Groves (2 layers)
  for (let layer = 0; layer < 2; layer++) {
    const parallax = layer === 0 ? 15 : 28;
    const spacing = layer === 0 ? 92 : 148;
    const offset = -(cameraX * parallax) % spacing;
    ctx.strokeStyle = layer === 0 ? 'rgba(12, 28, 30, 0.72)' : 'rgba(8, 19, 20, 0.84)';
    ctx.lineWidth = layer === 0 ? 5 : 9;

    for (let x = offset - spacing; x < width + spacing; x += spacing) {
      const idx = Math.round((x - offset) / spacing);
      const sway = Math.sin(time * (0.7 + layer * 0.3) + idx * 1.4) * (5 + layer * 4);
      ctx.beginPath();
      ctx.moveTo(x, height);
      ctx.quadraticCurveTo(x + sway * 0.45, height * 0.5, x + sway, 0);
      ctx.stroke();

      // Bamboo joint rings
      ctx.strokeStyle =
        layer === 0 ? 'rgba(30, 59, 58, 0.4)' : 'rgba(25, 50, 50, 0.45)';
      ctx.lineWidth = 2;
      for (let y = height * 0.2; y < height * 0.9; y += 64) {
        ctx.beginPath();
        ctx.moveTo(x + sway * (1 - y / height) - 6, y);
        ctx.lineTo(x + sway * (1 - y / height) + 6, y);
        ctx.stroke();
      }
      ctx.strokeStyle =
        layer === 0 ? 'rgba(12, 28, 30, 0.72)' : 'rgba(8, 19, 20, 0.84)';
      ctx.lineWidth = layer === 0 ? 5 : 9;
    }
  }

  // Low drifting mist ribbon
  const mist = ctx.createLinearGradient(0, height * 0.68, 0, height);
  mist.addColorStop(0, 'rgba(30, 59, 58, 0)');
  mist.addColorStop(0.65, 'rgba(42, 82, 80, 0.24)');
  mist.addColorStop(1, 'rgba(10, 20, 22, 0.6)');
  ctx.fillStyle = mist;
  ctx.fillRect(0, height * 0.68, width, height * 0.32);
}

function drawBurningHome(
  ctx: CanvasRenderingContext2D,
  t: number,
  time: number
) {
  // Warm fire glow behind the burned mountain cottage at x: 0..10
  const gx = 4.2 * t;
  const gy = 15.8 * t;
  const glow = ctx.createRadialGradient(gx, gy, t * 0.5, gx, gy, t * 6.2);
  const flicker = 0.86 + Math.sin(time * 9.5) * 0.14;
  glow.addColorStop(0, `rgba(245, 138, 36, ${0.42 * flicker})`);
  glow.addColorStop(0.5, `rgba(214, 49, 45, ${0.18 * flicker})`);
  glow.addColorStop(1, 'rgba(214, 49, 45, 0)');
  ctx.fillStyle = glow;
  ctx.fillRect(-t, 9 * t, 14 * t, 10 * t);

  // Silhouette collapsed roof & beams
  ctx.fillStyle = '#090e10';
  ctx.beginPath();
  ctx.moveTo(0.2 * t, 18 * t);
  ctx.lineTo(0.8 * t, 14.5 * t);
  ctx.lineTo(3.4 * t, 12.7 * t);
  ctx.lineTo(6.8 * t, 14.9 * t);
  ctx.lineTo(6.4 * t, 18 * t);
  ctx.closePath();
  ctx.fill();

  // Glowing broken window embers
  ctx.fillStyle = `rgba(245, 158, 11, ${0.75 * flicker})`;
  ctx.fillRect(2.1 * t, 15.4 * t, 1.1 * t, 1.0 * t);
  ctx.fillStyle = `rgba(214, 49, 45, ${0.85 * flicker})`;
  ctx.beginPath();
  ctx.moveTo(4.2 * t, 18 * t);
  ctx.quadraticCurveTo(4.5 * t, 15.8 * t - Math.sin(time * 12) * 8, 5.1 * t, 18 * t);
  ctx.fill();
}

function drawSecretCaveBackdrop(ctx: CanvasRenderingContext2D, t: number) {
  // Dark shadowed cavern recess behind Obsidian Shard #1
  ctx.fillStyle = 'rgba(5, 10, 12, 0.86)';
  ctx.fillRect(61.5 * t, 6.4 * t, 13.0 * t, 4.4 * t);

  // Hanging vines at cave entrance
  ctx.strokeStyle = '#1b3532';
  ctx.lineWidth = 3;
  for (let i = 0; i < 4; i++) {
    const vx = (71.5 + i * 0.9) * t;
    ctx.beginPath();
    ctx.moveTo(vx, 6.4 * t);
    ctx.lineTo(vx + Math.sin(i * 2) * 5, (7.6 + (i % 2) * 0.7) * t);
    ctx.stroke();
  }
}

function drawArcherTree(ctx: CanvasRenderingContext2D, t: number) {
  // Gnarled pine tree silhouette at Route 3 Archer Ridge
  ctx.fillStyle = '#091113';
  ctx.beginPath();
  ctx.moveTo(146.5 * t, 9.0 * t);
  ctx.quadraticCurveTo(147.2 * t, 5.5 * t, 145.6 * t, 3.2 * t);
  ctx.lineTo(146.6 * t, 3.0 * t);
  ctx.quadraticCurveTo(148.6 * t, 5.5 * t, 148.1 * t, 9.0 * t);
  ctx.closePath();
  ctx.fill();

  // Pine canopy silhouette pads
  ctx.fillStyle = '#0b1819';
  const pads = [
    [144.8, 3.2, 2.3, 0.8],
    [147.4, 2.6, 2.6, 0.9],
    [149.8, 3.7, 2.1, 0.75],
  ];
  for (const [cx, cy, rx, ry] of pads) {
    ctx.beginPath();
    ctx.ellipse(cx * t, cy * t, rx * t, ry * t, 0, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawBurialMoundsProps(ctx: CanvasRenderingContext2D, t: number) {
  // Silhouetted tombstones & hanging iron cages along Route 4
  const stones = [160.2, 165.8, 173.0, 182.5, 191.0, 203.2, 206.4];
  ctx.fillStyle = '#0d1a1c';
  for (const sx of stones) {
    const sy = sx < 170 ? 11.5 : sx < 186 ? 15.0 : 18.0;
    ctx.fillRect((sx - 0.25) * t, (sy - 1.1) * t, 0.5 * t, 1.1 * t);
    ctx.fillRect((sx - 0.42) * t, (sy - 0.85) * t, 0.84 * t, 0.22 * t);
  }

  // Hanging iron cage silhouette
  const cx = 197.0 * t;
  ctx.strokeStyle = '#182a2c';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(cx, 11.0 * t);
  ctx.lineTo(cx, 13.0 * t);
  ctx.stroke();
  ctx.strokeRect(cx - 0.45 * t, 13.0 * t, 0.9 * t, 1.1 * t);
}

function drawGraveyardGate(
  ctx: CanvasRenderingContext2D,
  engine: KuroganeEngine,
  t: number,
  time: number
) {
  const arena = engine.level.bossArena;
  const gateX = arena.rightX * t;
  const floorY = arena.floorY * t;

  // Ornate Japanese Graveyard Gate Torii/Pagoda frame
  ctx.fillStyle = '#091113';
  ctx.fillRect(gateX - 0.4 * t, floorY - 6.8 * t, 0.7 * t, 6.8 * t);
  ctx.fillRect(gateX + 2.6 * t, floorY - 6.8 * t, 0.7 * t, 6.8 * t);

  // Curved eaves roof
  ctx.beginPath();
  ctx.moveTo(gateX - 1.4 * t, floorY - 6.6 * t);
  ctx.quadraticCurveTo(gateX + 1.45 * t, floorY - 8.2 * t, gateX + 4.3 * t, floorY - 6.6 * t);
  ctx.lineTo(gateX + 3.6 * t, floorY - 5.9 * t);
  ctx.lineTo(gateX - 0.7 * t, floorY - 5.9 * t);
  ctx.closePath();
  ctx.fill();

  // Iron bars (raised when Taketsu is defeated!)
  const barDrop = engine.exitGateOpen ? 0.15 : 1.0;
  ctx.strokeStyle = '#334d4f';
  ctx.lineWidth = 3;
  for (let i = 0; i < 5; i++) {
    const bx = gateX + (0.45 + i * 0.5) * t;
    ctx.beginPath();
    ctx.moveTo(bx, floorY - 5.9 * t);
    ctx.lineTo(bx, floorY - 5.9 * t + 5.9 * t * barDrop);
    ctx.stroke();
  }

  // Gate crimson lanterns
  const pulse = 0.8 + Math.sin(time * 5) * 0.2;
  for (const lx of [gateX - 0.05 * t, gateX + 2.95 * t]) {
    const ly = floorY - 3.6 * t;
    const g = ctx.createRadialGradient(lx, ly, 2, lx, ly, t * 1.4);
    g.addColorStop(0, `rgba(214, 49, 45, ${0.65 * pulse})`);
    g.addColorStop(1, 'rgba(214, 49, 45, 0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(lx, ly, t * 1.4, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#d6312d';
    ctx.fillRect(lx - 5, ly - 8, 10, 14);
  }

  // Left arena lock barrier when fighting Taketsu
  if (engine.bossArenaLocked && !engine.exitGateOpen) {
    const lx = arena.leftX * t;
    ctx.fillStyle = 'rgba(214, 49, 45, 0.18)';
    ctx.fillRect(lx - 0.35 * t, arena.topY * t, 0.35 * t, (arena.floorY - arena.topY) * t);
    ctx.strokeStyle = 'rgba(214, 49, 45, 0.75)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(lx, arena.topY * t);
    ctx.lineTo(lx, arena.floorY * t);
    ctx.stroke();
  }

  // Glowing exit beckon arrow after Taketsu is defeated
  if (engine.exitGateOpen) {
    const bounce = Math.sin(time * 5) * 6;
    ctx.fillStyle = '#eaf2f1';
    ctx.font = '600 13px "Plus Jakarta Sans", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('EXIT TO ACT 2 →', gateX + 1.5 * t + bounce, floorY - 2.3 * t);
  }
}

function drawPlatforms(
  ctx: CanvasRenderingContext2D,
  engine: KuroganeEngine,
  t: number,
  camPxX: number,
  viewW: number
) {
  for (const pl of engine.level.platforms) {
    const px = pl.x * t;
    const py = pl.y * t;
    const pw = pl.w * t;
    const ph = pl.h * t;
    if (px + pw < camPxX - 100 || px > camPxX + viewW + 100) continue;

    if (pl.kind === 'bamboo' || pl.kind === 'oneway') {
      // Lashed bamboo scaffold
      ctx.fillStyle = '#1b302d';
      ctx.fillRect(px, py, pw, ph);
      ctx.fillStyle = '#3d635d';
      ctx.fillRect(px, py, pw, Math.max(3, ph * 0.25));
      // Rope ties
      ctx.fillStyle = '#0c1617';
      for (let rx = px + t * 0.4; rx < px + pw - t * 0.3; rx += t * 1.1) {
        ctx.fillRect(rx, py, 4, ph);
      }
    } else {
      // Obsidian earth/stone silhouette
      const grad = ctx.createLinearGradient(px, py, px, py + Math.min(ph, t * 4));
      grad.addColorStop(0, '#0f1c1e');
      grad.addColorStop(0.25, '#091113');
      grad.addColorStop(1, '#060b0c');
      ctx.fillStyle = grad;
      ctx.fillRect(px, py, pw, ph);

      // Moonlit top grass/stone rim
      ctx.fillStyle = '#2d4e4c';
      ctx.fillRect(px, py, pw, 4);
      ctx.fillStyle = 'rgba(234, 242, 241, 0.25)';
      ctx.fillRect(px, py, pw, 1.5);

      // Wall-cling vertical grip grooves so climbable cliffs are immediately readable
      if (pl.kind === 'wallcling') {
        ctx.strokeStyle = 'rgba(147, 171, 169, 0.45)';
        ctx.lineWidth = 2;
        for (let gy = py + 12; gy < py + ph - 12; gy += 22) {
          ctx.beginPath();
          ctx.moveTo(px + 2, gy);
          ctx.lineTo(px + 10, gy + 5);
          ctx.moveTo(px + pw - 2, gy);
          ctx.lineTo(px + pw - 10, gy + 5);
          ctx.stroke();
        }
      }
    }
  }
}

function drawBridges(
  ctx: CanvasRenderingContext2D,
  engine: KuroganeEngine,
  t: number,
  time: number
) {
  for (const br of engine.bridges) {
    if (br.state === 'fallen' && br.fallOffsetY > 9) continue;
    const shakeX =
      br.state === 'shaking' ? Math.sin(time * 55) * 4 : 0;
    const px = br.x * t + shakeX;
    const py = (br.y + br.fallOffsetY) * t;
    const pw = br.w * t;
    const ph = br.h * t;

    ctx.save();
    if (br.state === 'fallen') {
      ctx.globalAlpha = Math.max(0, 1 - br.fallOffsetY / 7);
    }
    ctx.fillStyle = br.state === 'shaking' ? '#5c3c28' : '#3a2b20';
    ctx.fillRect(px, py, pw, ph);
    ctx.fillStyle = '#735743';
    ctx.fillRect(px, py, pw, 4);

    // Individual plank slats
    ctx.fillStyle = '#120d0a';
    const planks = 5;
    for (let i = 1; i < planks; i++) {
      ctx.fillRect(px + (pw / planks) * i, py, 2, ph);
    }
    ctx.restore();
  }
}

function drawSpikes(
  ctx: CanvasRenderingContext2D,
  engine: KuroganeEngine,
  t: number
) {
  for (const sp of engine.level.spikes) {
    const px = sp.x * t;
    const py = sp.y * t;
    const pw = sp.w * t;
    const ph = sp.h * t;
    const count = Math.max(3, Math.round(sp.w * 2.5));
    const toothW = pw / count;

    for (let i = 0; i < count; i++) {
      const tx = px + i * toothW;
      ctx.fillStyle = '#131f21';
      ctx.beginPath();
      ctx.moveTo(tx, py + ph);
      ctx.lineTo(tx + toothW * 0.5, py);
      ctx.lineTo(tx + toothW, py + ph);
      ctx.closePath();
      ctx.fill();

      // Crimson lethal tip per §14.2 ("red = lethal")
      ctx.fillStyle = '#d6312d';
      ctx.beginPath();
      ctx.moveTo(tx + toothW * 0.34, py + ph * 0.32);
      ctx.lineTo(tx + toothW * 0.5, py);
      ctx.lineTo(tx + toothW * 0.66, py + ph * 0.32);
      ctx.closePath();
      ctx.fill();
    }
  }
}

function drawPendulums(
  ctx: CanvasRenderingContext2D,
  engine: KuroganeEngine,
  t: number
) {
  for (const pend of engine.level.pendulums) {
    const bob = engine.getPendulumBobPosition(pend);
    const pivX = pend.pivotX * t;
    const pivY = pend.pivotY * t;
    const bx = bob.x * t;
    const by = bob.y * t;

    // Iron chain
    ctx.strokeStyle = '#3b4e50';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(pivX, pivY);
    ctx.lineTo(bx, by);
    ctx.stroke();

    // Pivot anchor
    ctx.fillStyle = '#152224';
    ctx.beginPath();
    ctx.arc(pivX, pivY, 6, 0, Math.PI * 2);
    ctx.fill();

    ctx.save();
    ctx.translate(bx, by);
    ctx.rotate(-bob.angle);

    if (pend.kind === 'mace') {
      const r = 0.62 * t;
      ctx.fillStyle = '#151c1e';
      ctx.beginPath();
      ctx.arc(0, 0, r, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#607a7c';
      ctx.lineWidth = 2;
      ctx.stroke();

      // Spikes around mace
      for (let i = 0; i < 8; i++) {
        const a = (i * Math.PI) / 4;
        ctx.fillStyle = '#d6312d';
        ctx.beginPath();
        ctx.moveTo(Math.cos(a - 0.18) * r, Math.sin(a - 0.18) * r);
        ctx.lineTo(Math.cos(a) * (r + 10), Math.sin(a) * (r + 10));
        ctx.lineTo(Math.cos(a + 0.18) * r, Math.sin(a + 0.18) * r);
        ctx.closePath();
        ctx.fill();
      }
    } else {
      // Crescent double-bladed swinging axe
      const r = 0.85 * t;
      ctx.fillStyle = '#1a2527';
      ctx.beginPath();
      ctx.arc(0, -r * 0.25, r, 0.25 * Math.PI, 0.75 * Math.PI);
      ctx.quadraticCurveTo(0, r * 0.25, -r * 0.7, r * 0.45);
      ctx.closePath();
      ctx.fill();

      // Gleaming edge
      ctx.strokeStyle = '#d6312d';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(0, -r * 0.25, r, 0.25 * Math.PI, 0.75 * Math.PI);
      ctx.stroke();
    }

    ctx.restore();
  }
}

function drawLanterns(
  ctx: CanvasRenderingContext2D,
  engine: KuroganeEngine,
  t: number,
  time: number
) {
  for (const l of engine.level.lanterns) {
    const isLit = engine.snapshot.litLanternIds.includes(l.id);
    const lx = l.x * t;
    const ly = l.y * t;

    // Crimson radiance when lit
    if (isLit) {
      const pulse = 0.86 + Math.sin(time * 5.2 + l.x) * 0.14;
      const g = ctx.createRadialGradient(
        lx,
        ly - 1.3 * t,
        4,
        lx,
        ly - 1.3 * t,
        2.9 * t
      );
      g.addColorStop(0, `rgba(214, 49, 45, ${0.62 * pulse})`);
      g.addColorStop(0.45, `rgba(214, 49, 45, ${0.18 * pulse})`);
      g.addColorStop(1, 'rgba(214, 49, 45, 0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(lx, ly - 1.3 * t, 2.9 * t, 0, Math.PI * 2);
      ctx.fill();
    }

    // Stone shrine pedestal & roof
    ctx.fillStyle = '#122022';
    ctx.fillRect(lx - 0.34 * t, ly - 0.26 * t, 0.68 * t, 0.26 * t);
    ctx.fillRect(lx - 0.16 * t, ly - 1.05 * t, 0.32 * t, 0.8 * t);
    // Chamber
    ctx.fillStyle = isLit ? '#d6312d' : '#1b2c2e';
    ctx.fillRect(lx - 0.22 * t, ly - 1.52 * t, 0.44 * t, 0.48 * t);
    if (isLit) {
      ctx.fillStyle = '#ff9d8f';
      ctx.fillRect(lx - 0.09 * t, ly - 1.42 * t, 0.18 * t, 0.28 * t);
    }
    // Roof cap
    ctx.fillStyle = '#142426';
    ctx.beginPath();
    ctx.moveTo(lx - 0.52 * t, ly - 1.52 * t);
    ctx.lineTo(lx, ly - 1.98 * t);
    ctx.lineTo(lx + 0.52 * t, ly - 1.52 * t);
    ctx.closePath();
    ctx.fill();
  }
}

function drawPickups(
  ctx: CanvasRenderingContext2D,
  engine: KuroganeEngine,
  t: number,
  time: number
) {
  for (const pk of engine.pickups) {
    if (pk.collected) continue;
    const px = pk.x * t;
    const py = pk.y * t;

    if (pk.kind === 'urn') {
      // Breakable Soul Ember Urn
      ctx.fillStyle = '#2a221d';
      ctx.beginPath();
      ctx.ellipse(px, py - 0.32 * t, 0.26 * t, 0.32 * t, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#f59e0b';
      ctx.fillRect(px - 0.12 * t, py - 0.58 * t, 0.24 * t, 0.08 * t);
    } else if (pk.kind === 'shard') {
      // Floating Obsidian Shard #1
      const bob = Math.sin(time * 3.8) * 6;
      const sy = py - 0.9 * t + bob;
      const glow = ctx.createRadialGradient(px, sy, 4, px, sy, 1.5 * t);
      glow.addColorStop(0, 'rgba(168, 85, 247, 0.65)');
      glow.addColorStop(1, 'rgba(168, 85, 247, 0)');
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(px, sy, 1.5 * t, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#1e1033';
      ctx.strokeStyle = '#c084fc';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(px, sy - 0.45 * t);
      ctx.lineTo(px + 0.25 * t, sy);
      ctx.lineTo(px, sy + 0.45 * t);
      ctx.lineTo(px - 0.25 * t, sy);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    } else if (pk.kind === 'chest') {
      // Secret Charm Chest (Vampire Fang)
      const pulse = 0.75 + Math.sin(time * 4) * 0.25;
      const glow = ctx.createRadialGradient(
        px,
        py - 0.4 * t,
        4,
        px,
        py - 0.4 * t,
        1.4 * t
      );
      glow.addColorStop(0, `rgba(245, 158, 11, ${0.5 * pulse})`);
      glow.addColorStop(1, 'rgba(245, 158, 11, 0)');
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(px, py - 0.4 * t, 1.4 * t, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#3b2416';
      ctx.fillRect(px - 0.42 * t, py - 0.62 * t, 0.84 * t, 0.62 * t);
      ctx.strokeStyle = '#f59e0b';
      ctx.lineWidth = 2.5;
      ctx.strokeRect(px - 0.42 * t, py - 0.62 * t, 0.84 * t, 0.62 * t);
      ctx.fillStyle = '#f59e0b';
      ctx.fillRect(px - 0.08 * t, py - 0.4 * t, 0.16 * t, 0.18 * t);
    }
  }
}

function drawEnemy(
  ctx: CanvasRenderingContext2D,
  e: RuntimeEnemy,
  t: number,
  time: number
) {
  const cx = (e.x + e.w / 2) * t;
  const bottomY = (e.y + e.h) * t;
  const h = e.h * t;
  const w = e.w * t;
  const flash = e.hurtFlash > 0;

  ctx.save();
  ctx.translate(cx, bottomY);

  // Subtle HP bar above damaged enemy
  if (e.hp < e.maxHp) {
    const bw = Math.max(36, w * 1.1);
    ctx.fillStyle = 'rgba(8, 16, 18, 0.85)';
    ctx.fillRect(-bw / 2, -h - 14, bw, 5);
    ctx.fillStyle = '#d6312d';
    ctx.fillRect(-bw / 2, -h - 14, bw * (e.hp / e.maxHp), 5);
  }

  // Telegraph visual warning
  if (e.state === 'telegraph') {
    const pulse = 0.6 + Math.sin(time * 32) * 0.4;
    ctx.strokeStyle = `rgba(245, 158, 11, ${pulse})`;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(e.facing * w * 0.45, -h * 0.62, 12, 0, Math.PI * 2);
    ctx.stroke();

    if (e.type === 'mist_archer') {
      // Faint bow aim glint
      ctx.strokeStyle = 'rgba(245, 158, 11, 0.45)';
      ctx.lineWidth = 1.5;
      ctx.setLineDash([6, 6]);
      ctx.beginPath();
      ctx.moveTo(e.facing * 12, -h * 0.58);
      ctx.lineTo(e.facing * 160, -h * 0.58);
      ctx.stroke();
      ctx.setLineDash([]);
    }
  }

  // Stunned indicator
  if (e.state === 'stunned') {
    ctx.strokeStyle = '#38bdf8';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(0, -h - 6, 14, 4, 0, 0, Math.PI * 2);
    ctx.stroke();
  }

  ctx.scale(e.facing, 1);

  const bodyColor = flash ? '#eaf2f1' : '#0b1214';
  const rimColor =
    e.type === 'shieldbearer'
      ? '#647d80'
      : e.type === 'mist_archer'
        ? '#4ade80'
        : '#d6312d';

  const walkBob =
    Math.abs(e.vx) > 0.3 ? Math.sin(e.animTime * 11) * 3 : 0;

  // Legs
  ctx.strokeStyle = bodyColor;
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(-6, -h * 0.34);
  ctx.lineTo(-9 + walkBob, 0);
  ctx.moveTo(6, -h * 0.34);
  ctx.lineTo(9 - walkBob, 0);
  ctx.stroke();

  // Torso armor silhouette
  ctx.fillStyle = bodyColor;
  ctx.beginPath();
  ctx.roundRect(-w * 0.34, -h * 0.78 + walkBob * 0.3, w * 0.68, h * 0.48, 5);
  ctx.fill();

  // Head & helmet
  ctx.beginPath();
  ctx.arc(0, -h * 0.86 + walkBob * 0.3, w * 0.24, 0, Math.PI * 2);
  ctx.fill();

  // Conical ashigaru/samurai hat brim
  ctx.beginPath();
  ctx.moveTo(-w * 0.42, -h * 0.9 + walkBob * 0.3);
  ctx.lineTo(0, -h * 1.04 + walkBob * 0.3);
  ctx.lineTo(w * 0.42, -h * 0.9 + walkBob * 0.3);
  ctx.closePath();
  ctx.fill();

  // Glowing eye visor
  ctx.fillStyle = rimColor;
  ctx.fillRect(3, -h * 0.88 + walkBob * 0.3, 6, 2.5);

  if (e.type === 'scout') {
    // Katana blade
    ctx.strokeStyle = e.state === 'attack' ? '#f59e0b' : '#b7cac8';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(w * 0.2, -h * 0.56);
    ctx.lineTo(
      e.state === 'attack' ? w * 1.35 : w * 0.85,
      e.state === 'telegraph' ? -h * 0.92 : -h * 0.48
    );
    ctx.stroke();
  } else if (e.type === 'mist_archer') {
    // Longbow silhouette
    ctx.strokeStyle = '#738f8c';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(w * 0.28, -h * 0.58, h * 0.3, -Math.PI * 0.42, Math.PI * 0.42);
    ctx.stroke();
  } else if (e.type === 'shieldbearer') {
    // Heavy iron tower shield on front side
    const shieldOffset = e.state === 'stunned' ? -6 : w * 0.34;
    ctx.fillStyle = flash ? '#eaf2f1' : '#1b2c2e';
    ctx.strokeStyle =
      e.state === 'telegraph'
        ? '#f59e0b'
        : e.state === 'stunned'
          ? '#38bdf8'
          : '#849e9c';
    ctx.lineWidth = 2.5;
    ctx.fillRect(shieldOffset, -h * 0.82, 13, h * 0.72);
    ctx.strokeRect(shieldOffset, -h * 0.82, 13, h * 0.72);
  }

  ctx.restore();
}

function drawBossTaketsu(
  ctx: CanvasRenderingContext2D,
  b: RuntimeBoss,
  t: number,
  time: number
) {
  const cx = (b.x + b.w / 2) * t;
  const bottomY = (b.y + b.h) * t;
  const h = b.h * t;
  const w = b.w * t;

  // Red Unblockable Leaping Slam target danger zone on arena floor!
  if (
    b.currentAttack === 'leaping_slam' &&
    (b.state === 'telegraph' || b.state === 'attack')
  ) {
    const tx = b.slamTargetX * t;
    const ty = 18.0 * t;
    const rad = 2.8 * t;
    const pulse = 0.55 + Math.sin(time * 28) * 0.3;
    ctx.fillStyle = `rgba(214, 49, 45, ${0.22 * pulse})`;
    ctx.beginPath();
    ctx.ellipse(tx, ty, rad, 14, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#d6312d';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.ellipse(tx, ty, rad, 14, 0, 0, Math.PI * 2);
    ctx.stroke();
  }

  ctx.save();
  ctx.translate(cx, bottomY);

  // Phase 2 crimson aura
  if (b.phase === 2 || b.state === 'phase_roar') {
    const aura = ctx.createRadialGradient(0, -h * 0.5, 8, 0, -h * 0.5, h * 0.85);
    aura.addColorStop(0, 'rgba(214, 49, 45, 0.38)');
    aura.addColorStop(1, 'rgba(214, 49, 45, 0)');
    ctx.fillStyle = aura;
    ctx.beginPath();
    ctx.arc(0, -h * 0.5, h * 0.85, 0, Math.PI * 2);
    ctx.fill();
  }

  // Telegraph flash
  if (b.state === 'telegraph') {
    const isRed = b.currentAttack === 'leaping_slam';
    ctx.strokeStyle = isRed ? '#d6312d' : '#f59e0b';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(b.facing * 24, -h * 0.65, 18 + Math.sin(time * 30) * 4, 0, Math.PI * 2);
    ctx.stroke();
  }

  // Kneeling Finisher Indicator
  if (b.state === 'kneeling') {
    const pulse = 0.65 + Math.sin(time * 16) * 0.35;
    ctx.fillStyle = `rgba(214, 49, 45, ${pulse})`;
    ctx.font = '700 13px "JetBrains Mono", monospace';
    ctx.textAlign = 'center';
    ctx.fillText('FINISH [J]', 0, -h - 14);
  }

  ctx.scale(b.facing, 1);

  const flash = b.hurtFlash > 0;
  const kneelDrop = b.state === 'kneeling' ? h * 0.24 : 0;
  ctx.fillStyle = flash ? '#eaf2f1' : '#0a0f12';

  // Armored cape
  ctx.beginPath();
  ctx.moveTo(-w * 0.3, -h * 0.78 + kneelDrop);
  ctx.lineTo(-w * 0.72, -6);
  ctx.lineTo(-w * 0.1, -10);
  ctx.closePath();
  ctx.fill();

  // Heavy torso & shoulder pauldrons
  ctx.beginPath();
  ctx.roundRect(-w * 0.42, -h * 0.82 + kneelDrop, w * 0.84, h * 0.54, 6);
  ctx.fill();
  ctx.strokeStyle = b.phase === 2 ? '#d6312d' : '#4a6668';
  ctx.lineWidth = 2;
  ctx.stroke();

  // Legs
  ctx.strokeStyle = flash ? '#eaf2f1' : '#0a0f12';
  ctx.lineWidth = 10;
  ctx.beginPath();
  ctx.moveTo(-12, -h * 0.3 + kneelDrop);
  ctx.lineTo(-16, 0);
  ctx.moveTo(12, -h * 0.3 + kneelDrop);
  ctx.lineTo(16, 0);
  ctx.stroke();

  // Horned Kabuto Helmet
  ctx.fillStyle = flash ? '#eaf2f1' : '#0b1214';
  ctx.beginPath();
  ctx.arc(0, -h * 0.9 + kneelDrop, 17, 0, Math.PI * 2);
  ctx.fill();
  // Crescent samurai horns
  ctx.strokeStyle = b.phase === 2 ? '#d6312d' : '#f59e0b';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(-4, -h * 0.97 + kneelDrop);
  ctx.lineTo(-16, -h * 1.15 + kneelDrop);
  ctx.moveTo(4, -h * 0.97 + kneelDrop);
  ctx.lineTo(18, -h * 1.15 + kneelDrop);
  ctx.stroke();

  // Visor eyes
  ctx.fillStyle = '#d6312d';
  ctx.fillRect(4, -h * 0.92 + kneelDrop, 9, 3.5);

  // Vanguard Spear
  const thrustExt =
    b.state === 'attack' &&
    (b.currentAttack === 'spear_thrust' || b.currentAttack === 'triple_thrust')
      ? 1.9 * t
      : 0.95 * t;
  ctx.strokeStyle = '#93aba9';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(-22, -h * 0.52 + kneelDrop);
  ctx.lineTo(thrustExt, -h * 0.52 + kneelDrop);
  ctx.stroke();

  // Spearhead
  ctx.fillStyle =
    b.state === 'telegraph'
      ? b.currentAttack === 'leaping_slam'
        ? '#d6312d'
        : '#f59e0b'
      : '#eaf2f1';
  ctx.beginPath();
  ctx.moveTo(thrustExt, -h * 0.52 + kneelDrop - 7);
  ctx.lineTo(thrustExt + 24, -h * 0.52 + kneelDrop);
  ctx.lineTo(thrustExt, -h * 0.52 + kneelDrop + 7);
  ctx.closePath();
  ctx.fill();

  // Vanguard Shield
  ctx.fillStyle = '#18272a';
  ctx.strokeStyle =
    b.state === 'telegraph' && b.currentAttack === 'shield_bash'
      ? '#f59e0b'
      : '#6b878a';
  ctx.lineWidth = 2.5;
  ctx.fillRect(w * 0.24, -h * 0.72 + kneelDrop, 14, h * 0.48);
  ctx.strokeRect(w * 0.24, -h * 0.72 + kneelDrop, 14, h * 0.48);

  ctx.restore();
}

function drawPlayerAfterimages(
  ctx: CanvasRenderingContext2D,
  engine: KuroganeEngine,
  t: number
) {
  for (const img of engine.afterimages) {
    ctx.save();
    ctx.globalAlpha = img.alpha * 0.55;
    ctx.fillStyle = '#38bdf8';
    const px = img.x * t;
    const py = img.y * t;
    const pw = engine.player.w * t;
    const ph = engine.player.h * t;
    ctx.beginPath();
    ctx.roundRect(px + 4, py + 8, pw - 8, ph - 12, 8);
    ctx.fill();
    ctx.restore();
  }
}

function drawPlayer(
  ctx: CanvasRenderingContext2D,
  engine: KuroganeEngine,
  t: number,
  time: number
) {
  const p = engine.player;
  if (p.deathState === 'dissolve') return;

  // Blink during hurt i-frames
  if (p.hurtIframes > 0 && Math.floor(time * 24) % 2 === 0) return;

  const cx = (p.x + p.w / 2) * t;
  const bottomY = (p.y + p.h) * t;
  const h = p.h * t;
  const w = p.w * t;

  // Flowing Crimson-Tipped Ninja Scarf
  ctx.save();
  ctx.strokeStyle = '#d6312d';
  ctx.lineWidth = 5;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.beginPath();
  p.scarfPoints.forEach((pt, idx) => {
    const sx = pt.x * t;
    const sy = pt.y * t;
    if (idx === 0) ctx.moveTo(sx, sy);
    else ctx.lineTo(sx, sy);
  });
  ctx.stroke();
  ctx.restore();

  ctx.save();
  ctx.translate(cx, bottomY);

  if (p.deathState === 'reform') {
    const prog = 1 - p.deathTimer / 0.3;
    ctx.globalAlpha = Math.max(0.2, prog);
    ctx.scale(1, 0.7 + prog * 0.3);
  }

  ctx.scale(p.facing, 1);

  const running = p.grounded && Math.abs(p.vx) > 0.5;
  const stride = running ? Math.sin(p.animTime * 15) * 9 : 0;
  const lean = p.dashTimer > 0 ? 0.32 : running ? 0.14 : 0;
  ctx.rotate(lean);

  // Silhouette body
  const fill = p.dashTimer > 0 ? '#0c2330' : '#070c0e';
  ctx.fillStyle = fill;
  ctx.strokeStyle = p.poisonTimer > 0 ? '#4ade80' : '#2d4b4d';
  ctx.lineWidth = 1.6;

  // Legs
  ctx.lineWidth = 6;
  ctx.strokeStyle = fill;
  ctx.beginPath();
  ctx.moveTo(-4, -h * 0.36);
  ctx.lineTo(-7 + stride, -2);
  ctx.moveTo(4, -h * 0.36);
  ctx.lineTo(7 - stride, -2);
  ctx.stroke();

  // Shinobi cloak & torso
  ctx.fillStyle = fill;
  ctx.beginPath();
  ctx.moveTo(-w * 0.42, -h * 0.32);
  ctx.lineTo(-w * 0.34, -h * 0.76);
  ctx.lineTo(w * 0.34, -h * 0.76);
  ctx.lineTo(w * 0.38, -h * 0.32);
  ctx.closePath();
  ctx.fill();

  // Head & hooded cowl
  ctx.beginPath();
  ctx.arc(0, -h * 0.85, w * 0.31, 0, Math.PI * 2);
  ctx.fill();

  // Moon-white glowing eye slit
  ctx.fillStyle = '#eaf2f1';
  ctx.fillRect(3, -h * 0.88, 7, 2.5);

  // Twin katana blades on back / in hand
  ctx.strokeStyle = '#cfe5e3';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(-8, -h * 0.78);
  ctx.lineTo(-18, -h * 0.98);
  ctx.stroke();

  // Active Twin Blade Slash Arc
  if (p.slashActiveTimer > 0) {
    const isHit3 = p.slashStep === 3;
    const arcR = (isHit3 ? 1.55 : 1.25) * t;
    ctx.strokeStyle = isHit3 ? '#d6312d' : '#eaf2f1';
    ctx.lineWidth = isHit3 ? 7 : 5;
    ctx.beginPath();
    if (p.slashStep === 2) {
      ctx.arc(6, -h * 0.54, arcR, Math.PI * 0.35, -Math.PI * 0.52, true);
    } else {
      ctx.arc(6, -h * 0.54, arcR, -Math.PI * 0.52, Math.PI * 0.38);
    }
    ctx.stroke();

    // Inner spirit cyan gleam
    ctx.strokeStyle = 'rgba(56, 189, 248, 0.75)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(6, -h * 0.54, arcR - 6, -Math.PI * 0.45, Math.PI * 0.32);
    ctx.stroke();
  }

  // Active Steel Deflect Stance Crescent
  if (p.deflectActiveTimer > 0) {
    ctx.strokeStyle = '#38bdf8';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(10, -h * 0.54, h * 0.44, -Math.PI * 0.42, Math.PI * 0.42);
    ctx.stroke();
    ctx.strokeStyle = '#eaf2f1';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(12, -h * 0.54, h * 0.38, -Math.PI * 0.36, Math.PI * 0.36);
    ctx.stroke();
  }

  ctx.restore();
}

function drawProjectiles(
  ctx: CanvasRenderingContext2D,
  engine: KuroganeEngine,
  t: number
) {
  for (const pr of engine.projectiles) {
    const px = pr.x * t;
    const py = pr.y * t;

    ctx.save();
    ctx.translate(px, py);
    ctx.rotate(pr.rotation);

    if (pr.kind === 'shuriken') {
      ctx.fillStyle = '#eaf2f1';
      ctx.strokeStyle = '#38bdf8';
      ctx.lineWidth = 1.5;
      for (let i = 0; i < 4; i++) {
        ctx.rotate(Math.PI / 2);
        ctx.beginPath();
        ctx.moveTo(0, -2);
        ctx.lineTo(10, 0);
        ctx.lineTo(0, 2);
        ctx.closePath();
        ctx.fill();
      }
      ctx.beginPath();
      ctx.arc(0, 0, 2.5, 0, Math.PI * 2);
      ctx.stroke();
    } else {
      // Mist Archer Poison Arrow (glows cyan when reflected!)
      ctx.strokeStyle = pr.reflected ? '#38bdf8' : '#4ade80';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(-14, 0);
      ctx.lineTo(12, 0);
      ctx.stroke();

      ctx.fillStyle = pr.reflected ? '#eaf2f1' : '#86efac';
      ctx.beginPath();
      ctx.moveTo(12, -4);
      ctx.lineTo(20, 0);
      ctx.lineTo(12, 4);
      ctx.closePath();
      ctx.fill();
    }

    ctx.restore();
  }
}

function drawParticles(
  ctx: CanvasRenderingContext2D,
  engine: KuroganeEngine,
  t: number
) {
  for (const pt of engine.particles) {
    const alpha = Math.max(0, pt.life / pt.maxLife);
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.fillStyle = pt.color;
    ctx.beginPath();
    ctx.arc(pt.x * t, pt.y * t, pt.size, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
}

function drawFloatingTexts(
  ctx: CanvasRenderingContext2D,
  engine: KuroganeEngine,
  t: number
) {
  for (const ft of engine.floatingTexts) {
    const alpha = Math.max(0, Math.min(1, ft.life / (ft.maxLife * 0.6)));
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.font = `700 ${Math.round(13 * ft.scale)}px "JetBrains Mono", monospace`;
    ctx.textAlign = 'center';
    ctx.fillStyle = '#070c0e';
    ctx.fillText(ft.text, ft.x * t + 1, ft.y * t + 1);
    ctx.fillStyle = ft.color;
    ctx.fillText(ft.text, ft.x * t, ft.y * t);
    ctx.restore();
  }
}
