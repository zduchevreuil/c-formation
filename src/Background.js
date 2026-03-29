/**
 * Background.js — Skyline urbaine nocturne avec Parallax multi-couche
 */
export default class Background {
    constructor(worldWidth, worldHeight) {
        this.worldWidth = worldWidth;
        this.worldHeight = worldHeight;

        // Étoiles fixes
        this.stars = [];
        for (let i = 0; i < 160; i++) {
            this.stars.push({
                x: Math.random() * worldWidth * 2,
                y: Math.random() * worldHeight * 0.6,
                r: Math.random() * 1.5 + 0.3,
                twinkle: Math.random() * Math.PI * 2,
                speed: Math.random() * 0.4 + 0.1
            });
        }

        // Bâtiments du fond pré-générés (skyline lointaine)
        this._buildSkyline();
    }

    _buildSkyline() {
        // Couche 1 : très lointain (parallax 0.15x)
        this.farBuildings = [];
        for (let wx = 0; wx < this.worldWidth * 2 + 400; wx += Math.floor(Math.random() * 100 + 60)) {
            this.farBuildings.push({
                x: wx,
                w: Math.floor(Math.random() * 80 + 40),
                h: Math.floor(Math.random() * 200 + 80),
                color: `hsl(220, 25%, ${6 + Math.random() * 6}%)`
            });
        }

        // Couche 2 : moyen (parallax 0.35x)
        this.midBuildings = [];
        for (let wx = 0; wx < this.worldWidth * 2 + 400; wx += Math.floor(Math.random() * 140 + 80)) {
            this.midBuildings.push({
                x: wx,
                w: Math.floor(Math.random() * 100 + 50),
                h: Math.floor(Math.random() * 250 + 100),
                color: `hsl(220, 35%, ${9 + Math.random() * 6}%)`,
                windows: Math.random() > 0.4
            });
        }
    }

    draw(ctx, camera, timer) {
        const sw = camera.width;
        const sh = camera.height;
        const groundY = this.worldHeight - 40; // Y du sol monde

        // ── SKY GRADIENT ──────────────────────────────────────────────────────
        const sky = ctx.createLinearGradient(0, 0, 0, sh);
        sky.addColorStop(0,   '#020008');
        sky.addColorStop(0.5, '#06020f');
        sky.addColorStop(1,   '#0d0520');
        ctx.fillStyle = sky;
        ctx.fillRect(0, 0, sw, sh);

        // ── ÉTOILES ───────────────────────────────────────────────────────────
        for (const s of this.stars) {
            let sx = ((s.x - camera.x * 0.04) % (this.worldWidth * 2 + sw));
            if (sx < -5) sx += this.worldWidth * 2 + sw;
            const sy = s.y - camera.y * 0.04;
            if (sx < -5 || sx > sw + 5 || sy < -5 || sy > sh * 0.65) continue;
            const alpha = 0.35 + Math.sin(timer * 0.001 * s.speed + s.twinkle) * 0.35;
            ctx.fillStyle = `rgba(255,255,255,${alpha.toFixed(2)})`;
            ctx.beginPath();
            ctx.arc(sx, sy, s.r, 0, Math.PI * 2);
            ctx.fill();
        }

        // ── LUNE ──────────────────────────────────────────────────────────────
        const moonX = sw * 0.82;
        const moonY = sh * 0.12;
        const moonGlow = ctx.createRadialGradient(moonX, moonY, 0, moonX, moonY, 60);
        moonGlow.addColorStop(0, 'rgba(220, 235, 255, 0.12)');
        moonGlow.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = moonGlow;
        ctx.beginPath();
        ctx.arc(moonX, moonY, 60, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = '#d8e8ff';
        ctx.shadowColor = '#bbd4ff';
        ctx.shadowBlur = 18;
        ctx.beginPath();
        ctx.arc(moonX, moonY, 22, 0, Math.PI * 2);
        ctx.fill();
        ctx.shadowBlur = 0;

        // ── SKYLINE LOINTAINE (parallax 0.15x) ────────────────────────────────
        this._drawSkylineLayer(ctx, camera, timer, this.farBuildings, 0.15, sh, groundY, false);

        // ── SKYLINE MOYENNE (parallax 0.35x) ──────────────────────────────────
        this._drawSkylineLayer(ctx, camera, timer, this.midBuildings, 0.35, sh, groundY, true);

        // ── BRUME DE SOL (en bas) ─────────────────────────────────────────────
        const groundScreenY = groundY - camera.y;
        if (groundScreenY < sh + 50) {
            const fog = ctx.createLinearGradient(0, groundScreenY - 60, 0, groundScreenY + 20);
            fog.addColorStop(0, 'rgba(10, 5, 30, 0)');
            fog.addColorStop(1, 'rgba(10, 5, 30, 0.75)');
            ctx.fillStyle = fog;
            ctx.fillRect(0, Math.max(0, groundScreenY - 60), sw, sh - Math.max(0, groundScreenY - 60));
        }

        // ── REFLETS DE LUMIÈRE NÉON SUR L'ASPHALTE ───────────────────────────
        this._drawNeonReflections(ctx, camera, sh, groundY);
    }

    _drawSkylineLayer(ctx, camera, timer, buildings, parallax, sh, groundY, drawWindows) {
        const groundScreenY = groundY - camera.y;

        for (const b of buildings) {
            const sx = b.x - camera.x * parallax;
            if (sx + b.w < -10 || sx > camera.width + 10) continue;

            const topScreenY = groundScreenY - b.h;

            ctx.fillStyle = b.color;
            ctx.fillRect(sx, topScreenY, b.w, b.h);

            // Fenêtres sur la couche milieu
            if (drawWindows && b.windows) {
                const wW = 5, wH = 7, wGapX = 12, wGapY = 12, padX = 6, padY = 10;
                for (let wy = topScreenY + padY; wy + wH < groundScreenY - 5; wy += wGapY) {
                    for (let wx = sx + padX; wx + wW < sx + b.w - padX; wx += wGapX) {
                        const lit = ((wx + wy + b.x) * 7) % 10 < 6;
                        ctx.fillStyle = lit
                            ? `rgba(255, 210, 100, 0.35)`
                            : `rgba(20, 40, 80, 0.3)`;
                        ctx.fillRect(wx, wy, wW, wH);
                    }
                }
            }

            // Lueur sur le toit des bâtiments du fond
            ctx.strokeStyle = `rgba(80, 130, 255, 0.2)`;
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.moveTo(sx, topScreenY);
            ctx.lineTo(sx + b.w, topScreenY);
            ctx.stroke();
        }
    }

    _drawNeonReflections(ctx, camera, sh, groundY) {
        // Quelques flaques de lumière colorées sur le sol humide
        const colors = ['rgba(60,120,255,0.06)', 'rgba(255,60,180,0.05)', 'rgba(60,255,200,0.05)'];
        for (let i = 0; i < 5; i++) {
            const rx = ((i * 700 + 200) - camera.x * 0.8) % camera.width;
            const ry = groundY - camera.y;
            if (ry < 0 || ry > sh) continue;
            const rg = ctx.createRadialGradient(rx, ry, 0, rx, ry, 80);
            rg.addColorStop(0, colors[i % colors.length]);
            rg.addColorStop(1, 'rgba(0,0,0,0)');
            ctx.fillStyle = rg;
            ctx.beginPath();
            ctx.ellipse(rx, ry, 80, 25, 0, 0, Math.PI * 2);
            ctx.fill();
        }
    }
}
