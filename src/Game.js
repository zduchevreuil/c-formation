import Player from './Player.js';
import InputHandler from './InputHandler.js';
import Platform from './Platform.js';
import Particle from './Particle.js';
import Camera from './Camera.js';
import Background from './Background.js';
import Enemy from './Enemy.js';
import Collectible from './Collectible.js';

function roundRect(ctx, x, y, w, h, r) {
    r = Math.min(r, w / 2, h / 2);
    ctx.beginPath();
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

export default class Game {
    constructor(width, height) {
        this.width = width;
        this.height = height;
        this.worldWidth = 4800;
        this.worldHeight = 720;
        this.timer = 0;

        this.input = new InputHandler();
        this.camera = new Camera(width, height, this.worldWidth, this.worldHeight);
        this.background = new Background(this.worldWidth, this.worldHeight);
        this.player = new Player(this);

        const H = this.worldHeight;
        const G = H - 40; // hauteur du sol (Y du toit = G - hauteur bâtiment)

        // ── BÂTIMENTS : (x, toitY, largeur, hauteur_jusqu'au_sol, isGround=false, isBuilding=true) ──
        // Le toitY = G - buildingH → la hitbox va de toitY jusqu'à G
        // On joue sur les toits ! Les bâtiments remplissent de leur toit jusqu'au sol.

        this.platforms = [
            // Sol de rue sous tout le monde
            new Platform(0, G, this.worldWidth, 40, true, false),

            // ── Zone 1 — Début de la ville ──
            new Platform(60,  G-260, 180, 260, false, true),   // Immeuble 1
            new Platform(300, G-180, 140, 180, false, true),   // Immeuble 2
            new Platform(510, G-320, 200, 320, false, true),   // Immeuble 3 (grand)
            new Platform(780, G-200, 160, 200, false, true),   // Immeuble 4

            // ── Zone 2 — Quartier densifié ──
            new Platform(1010, G-380, 180, 380, false, true),  // Grand tour
            new Platform(1260, G-240, 200, 240, false, true),  // Immeuble large
            new Platform(1530, G-160, 140, 160, false, true),  // Petit immeuble
            new Platform(1740, G-420, 220, 420, false, true),  // Gratte-ciel !
            new Platform(2030, G-200, 160, 200, false, true),

            // ── Zone 3 — Saut au-dessus de grand vide ──
            new Platform(2270, G-280, 160, 280, false, true),
            new Platform(2500, G-350, 180, 350, false, true),  // Avant grand vide
            // (vide de 250px ici — force à dasher ou double sauter)
            new Platform(2850, G-200, 140, 200, false, true),

            // ── Zone 4 — Quartier résidentiel pentu ──
            new Platform(3060, G-140, 160, 140, false, true),
            new Platform(3290, G-300, 200, 300, false, true),
            new Platform(3560, G-180, 150, 180, false, true),
            new Platform(3780, G-460, 200, 460, false, true),  // Plus grand gratte-ciel !

            // ── Zone 5 — Fin du niveau ──
            new Platform(4060, G-220, 170, 220, false, true),
            new Platform(4300, G-160, 180, 160, false, true),
            new Platform(4540, G-320, 220, 320, false, true),  // Dernier immeuble
        ];

        // ── ENNEMIS (en haut des bâtiments) ──
        this.enemies = [
            new Enemy(100,  G-260, 60,   180),
            new Enemy(1080, G-380, 1010, 180),
            new Enemy(1320, G-240, 1260, 200),
            new Enemy(1800, G-420, 1740, 220),
            new Enemy(2560, G-350, 2500, 180),
            new Enemy(2920, G-200, 2850, 140),
            new Enemy(3360, G-300, 3290, 200),
            new Enemy(3840, G-460, 3780, 200),
            new Enemy(4120, G-220, 4060, 170),
        ];

        // ── ORBES D'ÉNERGIE (au-dessus des toits) ──
        this.collectibles = [
            new Collectible(200,  G-300),
            new Collectible(610,  G-380),
            new Collectible(1100, G-440),
            new Collectible(1815, G-480),
            new Collectible(2290, G-340),
            new Collectible(2520, G-410),
            new Collectible(2900, G-260),
            new Collectible(3310, G-360),
            new Collectible(3820, G-520),
            new Collectible(4090, G-280),
            new Collectible(4580, G-380),
        ];

        this.particles = [];
    }

    update(deltaTime) {
        this.timer += deltaTime;
        this.player.update(this.input.keys, deltaTime, this.platforms);
        this.camera.follow(this.player, deltaTime);

        // Poussière de course
        if (this.player.onGround && Math.abs(this.player.vx) > 0.5) {
            if (Math.random() > 0.55) {
                const fx = this.player.x + this.player.width / 2 - this.player.lastDirection * 14;
                const fy = this.player.y + this.player.height;
                this.particles.push(new Particle(fx, fy, 'dust'));
            }
        }

        // Particules de glissade
        if (this.player.isRolling && this.player.wantsRollParticle) {
            const rx = this.player.x + this.player.width / 2;
            const ry = this.player.y + this.player.height;
            this.particles.push(new Particle(rx, ry, 'dust'));
            if (Math.random() > 0.6) this.particles.push(new Particle(rx, ry - 10, 'sparkle'));
        }

        // ── ÉCLATS DU GROUND SLAM ──────────────────────────────────────────
        if (this.player.slamJustLanded) {
            this.player.slamJustLanded = false;
            const ix = this.player.slamImpactX;
            const iy = this.player.slamImpactY;

            // Anneau d'éclats radial dans toutes les directions
            for (let i = 0; i < 28; i++) {
                this.particles.push(new Particle(ix, iy, 'impact'));
            }
            // Étincelles dorées supplémentaires
            for (let i = 0; i < 16; i++) {
                this.particles.push(new Particle(ix + (Math.random() - 0.5) * 40, iy, 'sparkle'));
            }
            // Nuage de poussière large autour de l'impact
            for (let i = 0; i < 18; i++) {
                this.particles.push(new Particle(
                    ix + (Math.random() - 0.5) * 80,
                    iy,
                    'dust'
                ));
            }
        }

        // Ennemis
        for (const enemy of this.enemies) {
            enemy.update(deltaTime, this.platforms);
            if (!enemy.alive) continue;
            const p = this.player;

            const stomped = p.vy > 0 &&
                p.x + p.width > enemy.x + 6 && p.x < enemy.x + enemy.width - 6 &&
                p.y + p.height > enemy.y && p.y + p.height < enemy.y + enemy.height * 0.5;

            if (stomped) {
                enemy.kill();
                this.player.vy = this.player.jumpForce * 0.6;
                this.player.score += 100;
                for (let i = 0; i < 10; i++) {
                    this.particles.push(new Particle(enemy.x + enemy.width / 2, enemy.y, 'impact'));
                }
                this.camera.shake(5, 200);
            } else {
                const hit = p.x < enemy.x + enemy.width && p.x + p.width > enemy.x &&
                    p.y < enemy.y + enemy.height && p.y + p.height > enemy.y;
                if (hit) this.player.takeDamage(20);
            }
        }
        this.enemies = this.enemies.filter(e => e.deathTimer < 700);

        // Collectibles
        for (const c of this.collectibles) {
            c.update(deltaTime);
            if (c.checkCollect(this.player)) {
                this.player.energy = Math.min(this.player.maxEnergy, this.player.energy + 40);
                this.player.score += 50;
                for (let i = 0; i < 8; i++) {
                    this.particles.push(new Particle(c.x + c.width / 2, c.y + c.height / 2, 'sparkle'));
                }
            }
        }
        this.collectibles = this.collectibles.filter(c => !c.collected || c.collectAnim < 1);

        this.particles.forEach(p => p.update(deltaTime));
        this.particles = this.particles.filter(p => p.life > 0);
    }

    draw(ctx) {
        this.background.draw(ctx, this.camera, this.timer);

        this.camera.apply(ctx);
        this.platforms.forEach(p => p.draw(ctx));
        this.particles.forEach(p => p.draw(ctx));
        this.collectibles.forEach(c => c.draw(ctx));
        this.enemies.forEach(e => e.draw(ctx));
        this.player.draw(ctx);
        this.camera.restore(ctx);

        this._drawHUD(ctx);
    }

    _drawHUD(ctx) {
        ctx.save();
        ctx.shadowBlur = 0;
        const p = this.player;
        this._drawBar(ctx, 36, 28, 220, 20, p.hp / p.maxHp, '#2ecc71', '#1a4a30', 'HP');
        this._drawBar(ctx, 36, 60, 220, 14, p.energy / p.maxEnergy, '#3ab4f2', '#0a2a40', 'EN');

        // Score
        ctx.fillStyle = 'rgba(0,0,0,0.5)';
        roundRect(ctx, this.width - 180, 18, 152, 34, 8);
        ctx.fill();
        ctx.fillStyle = '#f1c40f';
        ctx.font = 'bold 17px sans-serif';
        ctx.textAlign = 'right';
        ctx.shadowColor = '#000';
        ctx.shadowBlur = 5;
        ctx.fillText('* ' + p.score, this.width - 22, 41);
        ctx.textAlign = 'left';
        ctx.shadowBlur = 0;

        // Indicateur Dash dispo
        if (p.energy >= 30) {
            ctx.fillStyle = 'rgba(58,180,242,0.2)';
            roundRect(ctx, 36, 82, 90, 16, 5);
            ctx.fill();
            ctx.fillStyle = '#7ec8e3';
            ctx.font = 'bold 10px sans-serif';
            ctx.fillText('DASH READY', 40, 93);
        }
        ctx.restore();
    }

    _drawBar(ctx, x, y, w, h, ratio, fillColor, darkColor, label) {
        ratio = Math.max(0, Math.min(1, ratio));
        ctx.fillStyle = 'rgba(0,0,0,0.6)';
        roundRect(ctx, x - 3, y - 3, w + 6, h + 6, 8);
        ctx.fill();
        ctx.fillStyle = darkColor;
        roundRect(ctx, x, y, w, h, 5);
        ctx.fill();
        if (ratio > 0) {
            const grad = ctx.createLinearGradient(x, y, x + w, y);
            grad.addColorStop(0, fillColor);
            grad.addColorStop(1, '#ffffff');
            ctx.fillStyle = grad;
            ctx.shadowColor = fillColor;
            ctx.shadowBlur = 8;
            roundRect(ctx, x, y, w * ratio, h, 5);
            ctx.fill();
            ctx.shadowBlur = 0;
        }
        ctx.strokeStyle = 'rgba(255,255,255,0.2)';
        ctx.lineWidth = 1;
        roundRect(ctx, x, y, w, h, 5);
        ctx.stroke();
        ctx.fillStyle = 'rgba(255,255,255,0.8)';
        ctx.font = 'bold 11px sans-serif';
        ctx.shadowColor = '#000';
        ctx.shadowBlur = 3;
        ctx.fillText(label, x, y - 6);
        ctx.shadowBlur = 0;
    }
}
