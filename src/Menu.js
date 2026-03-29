/**
 * Menu.js — Écran de démarrage cinématique style Cyberpunk
 */
export default class Menu {
    constructor(width, height) {
        this.width = width;
        this.height = height;
        this.timer = 0;

        // Particules décoratives du menu
        this.particles = [];
        for (let i = 0; i < 60; i++) {
            this.particles.push({
                x: Math.random() * width,
                y: Math.random() * height,
                vy: -(Math.random() * 0.4 + 0.1),
                size: Math.random() * 2 + 0.5,
                alpha: Math.random(),
                color: Math.random() > 0.5 ? '#4a9fff' : '#b060ff'
            });
        }

        // Bâtiments décoratifs en silhouette
        this.buildings = [];
        for (let x = 0; x < width + 100; x += Math.floor(Math.random() * 90 + 50)) {
            this.buildings.push({
                x,
                w: Math.floor(Math.random() * 80 + 40),
                h: Math.floor(Math.random() * 200 + 100)
            });
        }

        // Boutons
        this.buttons = [
            { id: 'play',     label: 'JOUER',       y: height * 0.52, hovered: false },
            { id: 'controls', label: 'CONTRÔLES',   y: height * 0.62, hovered: false },
        ];
        this.showControls = false;
        this.playClicked = false;

        // Bind mouse
        this._onMouseMove = this._onMouseMove.bind(this);
        this._onClick     = this._onClick.bind(this);
        this._onKey       = this._onKey.bind(this);
    }

    activate(canvas) {
        this.canvas = canvas;
        canvas.addEventListener('mousemove', this._onMouseMove);
        canvas.addEventListener('click',     this._onClick);
        window.addEventListener('keydown',   this._onKey);
    }

    deactivate() {
        if (!this.canvas) return;
        this.canvas.removeEventListener('mousemove', this._onMouseMove);
        this.canvas.removeEventListener('click',     this._onClick);
        window.removeEventListener('keydown',        this._onKey);
    }

    _getMousePos(e) {
        const rect = this.canvas.getBoundingClientRect();
        const scaleX = this.width  / rect.width;
        const scaleY = this.height / rect.height;
        return {
            x: (e.clientX - rect.left) * scaleX,
            y: (e.clientY - rect.top)  * scaleY
        };
    }

    _onMouseMove(e) {
        const { x, y } = this._getMousePos(e);
        for (const btn of this.buttons) {
            btn.hovered = (
                x > this.width / 2 - 110 &&
                x < this.width / 2 + 110 &&
                y > btn.y - 24 &&
                y < btn.y + 24
            );
        }
        this.canvas.style.cursor = this.buttons.some(b => b.hovered) ? 'pointer' : 'default';
    }

    _onClick(e) {
        const { x, y } = this._getMousePos(e);
        for (const btn of this.buttons) {
            const hit = (
                x > this.width / 2 - 110 &&
                x < this.width / 2 + 110 &&
                y > btn.y - 24 &&
                y < btn.y + 24
            );
            if (hit) {
                if (btn.id === 'play')     this.playClicked = true;
                if (btn.id === 'controls') this.showControls = !this.showControls;
            }
        }
    }

    _onKey(e) {
        if (e.key === 'Enter' || e.key === ' ') this.playClicked = true;
    }

    update(deltaTime) {
        this.timer += deltaTime * 0.001;

        for (const p of this.particles) {
            p.y += p.vy;
            p.alpha += 0.005;
            if (p.y < -5 || p.alpha > 1) {
                p.y = this.height + 5;
                p.x = Math.random() * this.width;
                p.alpha = 0;
            }
        }
    }

    draw(ctx) {
        const W = this.width, H = this.height, t = this.timer;

        // ── SKY ──────────────────────────────────────────────────────────────
        const sky = ctx.createLinearGradient(0, 0, 0, H);
        sky.addColorStop(0,   '#010005');
        sky.addColorStop(0.6, '#06020f');
        sky.addColorStop(1,   '#0f0620');
        ctx.fillStyle = sky;
        ctx.fillRect(0, 0, W, H);

        // ── BÂTIMENTS SILHOUETTE ─────────────────────────────────────────────
        for (const b of this.buildings) {
            const topY = H - b.h - 40;
            ctx.fillStyle = '#080b14';
            ctx.fillRect(b.x, topY, b.w, b.h + 40);
            // Fenêtres
            for (let wy = topY + 12; wy < H - 44; wy += 18) {
                for (let wx = b.x + 8; wx < b.x + b.w - 8; wx += 14) {
                    const lit = ((wx + wy) * 3 + b.x) % 7 < 4;
                    if (lit) {
                        ctx.fillStyle = 'rgba(255, 210, 100, 0.3)';
                        ctx.fillRect(wx, wy, 6, 9);
                    }
                }
            }
            // Ligne de toit néon
            ctx.strokeStyle = 'rgba(80, 130, 255, 0.4)';
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.moveTo(b.x, topY);
            ctx.lineTo(b.x + b.w, topY);
            ctx.stroke();
        }

        // ── PARTICULES FLOTTANTES ────────────────────────────────────────────
        for (const p of this.particles) {
            ctx.fillStyle = p.color;
            ctx.globalAlpha = Math.max(0, Math.min(0.7, p.alpha));
            ctx.beginPath();
            ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
            ctx.fill();
        }
        ctx.globalAlpha = 1;

        // ── BANDE CENTRALE VITRÉE ────────────────────────────────────────────
        const panelY = H * 0.3;
        const panelH = H * 0.55;
        ctx.fillStyle = 'rgba(10, 5, 30, 0.75)';
        ctx.beginPath();
        this._rr(ctx, W / 2 - 240, panelY, 480, panelH, 18);
        ctx.fill();
        ctx.strokeStyle = 'rgba(100, 60, 255, 0.5)';
        ctx.lineWidth = 1.5;
        ctx.stroke();

        // ── TITRE PRINCIPAL ──────────────────────────────────────────────────
        ctx.save();
        const titleY = panelY + 70;
        // Halo derrière le titre
        const halo = ctx.createRadialGradient(W/2, titleY, 0, W/2, titleY, 200);
        halo.addColorStop(0, 'rgba(80, 100, 255, 0.15)');
        halo.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = halo;
        ctx.fillRect(W/2 - 200, titleY - 60, 400, 120);

        // "NEON" (petite accroche)
        ctx.font = `bold 20px 'Segoe UI', sans-serif`;
        ctx.textAlign = 'center';
        ctx.fillStyle = '#8090ff';
        ctx.letterSpacing = '8px';
        ctx.shadowColor = '#6070ff';
        ctx.shadowBlur = 10;
        ctx.fillText('◈ NEON CITY ◈', W / 2, titleY - 26);

        // "DASH" (titre principal avec glow)
        ctx.font = `900 64px 'Segoe UI', sans-serif`;
        ctx.shadowColor = '#5060ff';
        ctx.shadowBlur = 30 + Math.sin(t * 2) * 8;
        ctx.fillStyle = '#ffffff';
        ctx.fillText('DASH', W / 2, titleY + 40);
        // Reflet
        ctx.save();
        ctx.scale(1, -0.3);
        ctx.globalAlpha = 0.15;
        ctx.fillText('DASH', W / 2, -(titleY + 40) - 5);
        ctx.restore();
        ctx.restore();

        // ── SOUS-TITRE ───────────────────────────────────────────────────────
        ctx.save();
        ctx.font = `14px 'Segoe UI', sans-serif`;
        ctx.textAlign = 'center';
        ctx.fillStyle = 'rgba(150, 170, 255, 0.7)';
        ctx.shadowBlur = 0;
        ctx.fillText('Parcours la ville. Dash. Saute. Écrases-les.', W / 2, panelY + 130);
        ctx.restore();

        // ── BOUTONS ──────────────────────────────────────────────────────────
        for (const btn of this.buttons) {
            const bx = W / 2 - 110, bw = 220, bh = 44;
            const by = btn.y - bh / 2;
            const hov = btn.hovered;

            // Fond du bouton
            if (btn.id === 'play') {
                const bg = ctx.createLinearGradient(bx, by, bx + bw, by);
                bg.addColorStop(0, hov ? '#3060ff' : '#1a3acc');
                bg.addColorStop(1, hov ? '#8040ff' : '#5020aa');
                ctx.fillStyle = bg;
                ctx.shadowColor = hov ? '#5080ff' : '#3050cc';
                ctx.shadowBlur = hov ? 20 : 8;
            } else {
                ctx.fillStyle = hov ? 'rgba(80,60,160,0.6)' : 'rgba(40,30,80,0.5)';
                ctx.shadowColor = hov ? '#7060c0' : '#4040a0';
                ctx.shadowBlur = hov ? 12 : 4;
            }

            ctx.beginPath();
            this._rr(ctx, bx, by, bw, bh, 10);
            ctx.fill();

            // Bordure
            ctx.strokeStyle = hov ? 'rgba(150,120,255,0.9)' : 'rgba(80,60,200,0.5)';
            ctx.lineWidth = 1.5;
            ctx.stroke();
            ctx.shadowBlur = 0;

            // Texte bouton
            ctx.font = `bold ${btn.id === 'play' ? 20 : 15}px 'Segoe UI', sans-serif`;
            ctx.textAlign = 'center';
            ctx.fillStyle = hov ? '#ffffff' : '#c0c8ff';
            ctx.shadowColor = '#000';
            ctx.shadowBlur = 4;
            ctx.fillText(btn.label, W / 2, btn.y + 6);
            ctx.shadowBlur = 0;
        }

        // ── PANNEAU CONTRÔLES ────────────────────────────────────────────────
        if (this.showControls) {
            const cx = W / 2, cy = panelY + panelH - 20;
            const controls = [
                ['Q / ←',  'Se déplacer à gauche'],
                ['D / →',  'Se déplacer à droite'],
                ['Z / ↑',  'Sauter / Double saut'],
                ['S (sol)','Glissade rapide'],
                ['S (air)','Plongeon au sol'],
                ['E',      'Dash (direction du regard)'],
            ];
            ctx.save();
            ctx.font = '12px "Segoe UI", sans-serif';
            ctx.textAlign = 'left';
            for (let i = 0; i < controls.length; i++) {
                const rowY = cy - (controls.length - i) * 20;
                // Touche
                ctx.fillStyle = '#8090ff';
                ctx.shadowColor = '#5060cc';
                ctx.shadowBlur = 4;
                ctx.fillText(controls[i][0], cx - 220, rowY);
                // Description
                ctx.fillStyle = 'rgba(200, 210, 255, 0.8)';
                ctx.shadowBlur = 0;
                ctx.fillText(controls[i][1], cx - 90, rowY);
            }
            ctx.restore();
        }

        // ── HINT BAS DE PAGE ─────────────────────────────────────────────────
        const blink = Math.sin(t * 3) > 0;
        if (blink) {
            ctx.save();
            ctx.font = '13px "Segoe UI", sans-serif';
            ctx.textAlign = 'center';
            ctx.fillStyle = 'rgba(120, 140, 255, 0.6)';
            ctx.fillText('Appuie sur ENTRÉE ou clique JOUER pour commencer', W / 2, H - 24);
            ctx.restore();
        }
    }

    /** Helper roundRect manuel (polyfill) */
    _rr(ctx, x, y, w, h, r) {
        r = Math.min(r, w / 2, h / 2);
        ctx.moveTo(x + r, y);
        ctx.lineTo(x + w - r, y);
        ctx.quadraticCurveTo(x + w, y, x + w, y + r);
        ctx.lineTo(x + w, y + h - r);
        ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
        ctx.lineTo(x + r, y + h);
        ctx.quadraticCurveTo(x, y + h, x, y + h - r);
        ctx.lineTo(x, y + r);
        ctx.quadraticCurveTo(x, y, x + r, y);
        ctx.closePath();
    }
}
