import StickmanAnimator from './StickmanAnimator.js';

export default class Player {
    constructor(game) {
        this.game = game;
        this.width = 45;
        this.height = 90;

        this.x = 130;
        this.y = 280; // Au-dessus du premier toit (G-260 = 420), tombe dessus par gravité

        // Physics
        this.vx = 0;
        this.vy = 0;
        this.speed = 5.5;
        this.gravity = 0.55;
        this.jumpForce = -14;

        // RPG Stats
        this.maxHp = 100;
        this.hp = 100;
        this.maxEnergy = 100;
        this.energy = 100;

        // Score
        this.score = 0;

        // Invincibility frames (i-frames) after taking damage
        this.invincible = false;
        this.invincibleTimer = 0;
        this.invincibleDuration = 1500; // ms

        // Jump state
        this.onGround = false;
        this.jumpsLeft = 2;
        this.jumpPressed = false;
        this.lastDirection = 1;

        // Dash system
        this.isDashing = false;
        this.dashTimer = 0;
        this.dashMaxTime = 14;
        this.dashCooldown = 0;
        this.dashMaxCooldown = 45;
        this.dashSpeed = 20;
        this.dashPressed = false;
        this.dashLines = [];

        // Ground stomp / landing impact
        this.landingImpact = 0;

        // --- Roll system ---
        this.isRolling = false;
        this.rollTimer = 0;
        this.rollMaxTime = 380;
        this.rollCooldown = 0;
        this.rollMaxCooldown = 700;
        this.rollPressed = false;
        this.rollAngle = 0;
        this.normalHeight = 90;
        this.rollHeight = 50;

        // --- Ground Slam (S en l'air) ---
        this.isGroundSlamming = false;
        this.slamPressed = false;

        // --- Weapon / Attack system (Katana) ---
        this.isAttacking = false;
        this.attackTimer = 0;
        this.attackMaxTime = 260;  // ms — durée de la swing
        this.attackCooldown = 0;
        this.attackMaxCooldown = 420; // ms — recharge
        this.attackPressed = false;
        this.attackAngle = 0;    // 0→1 arc de l'animation
        this.swordHitTriggered = false; // Pour ne déclencher le hit qu'une fois par attaque

        this.animator = new StickmanAnimator();
    }

    /**
     * Call this to deal damage (respects i-frames)
     */
    takeDamage(amount) {
        if (this.invincible) return;
        this.hp = Math.max(0, this.hp - amount);
        this.invincible = true;
        this.invincibleTimer = this.invincibleDuration;
        this.game.camera.shake(10, 350);

        if (this.hp <= 0) {
            // Respawn
            this.hp = this.maxHp;
            this.energy = this.maxEnergy;
            this.score = Math.max(0, this.score - 20);
            this.x = 100;
            this.y = 400;
            this.vx = 0;
            this.vy = 0;
        }
    }

    update(keys, deltaTime, platforms) {
        const dt = Math.min(deltaTime / 16, 3);

        // --- I-frames countdown ---
        if (this.invincible) {
            this.invincibleTimer -= deltaTime;
            if (this.invincibleTimer <= 0) this.invincible = false;
        }

        // --- Landing impact decay ---
        if (this.landingImpact > 0) this.landingImpact -= deltaTime * 0.004;

        // --- Dash line decay ---
        this.dashLines.forEach(l => l.life -= deltaTime * 0.06);
        this.dashLines = this.dashLines.filter(l => l.life > 0);

        // --- Cooldowns ---
        if (this.dashCooldown > 0) this.dashCooldown -= deltaTime;
        if (this.rollCooldown > 0) this.rollCooldown -= deltaTime;

        // --- Energy regen ---
        if (!this.isDashing && !this.isRolling) {
            const regenRate = this.onGround ? 18 : 5;
            this.energy = Math.min(this.maxEnergy, this.energy + (regenRate * deltaTime / 1000));
        }

        // --- ROLL INPUT (S key, ground only) ---
        // --- GROUND SLAM INPUT (S en l'air) ---
        const rollInput = keys.includes('s') || keys.includes('S');

        if (rollInput && !this.slamPressed && !this.onGround && !this.isGroundSlamming && !this.isDashing) {
            // SLAM : Le joueur plonge vers le bas à vitesse max
            this.isGroundSlamming = true;
            this.vy = 28; // Vitesse de plongeon extrême
            this.vx *= 0.2; // On coupe l'horizontal pour que le plongeon soit droit
            this.slamPressed = true;
        } else if (!rollInput) {
            this.slamPressed = false;
        }

        if (rollInput && !this.rollPressed && !this.isRolling && !this.isDashing && this.onGround && this.rollCooldown <= 0) {
            this.isRolling = true;
            this.rollTimer = 0;
            this.rollAngle = 0;
            this.rollCooldown = this.rollMaxCooldown;
            // Hitbox réduite : on décale y en bas pour garder les pieds au sol
            this.y += this.normalHeight - this.rollHeight;
            this.height = this.rollHeight;
            // La glissade propulse dans la direction du regard avec une vitesse élevée
            this.vx = this.lastDirection * 16;
            this.rollPressed = true;
        }
        if (!rollInput) this.rollPressed = false;

        // --- ROLL UPDATE ---
        if (this.isRolling) {
            this.rollTimer += deltaTime;
            // Rotation visuelle rapide (fait un tour complet en rollMaxTime ms)
            this.rollAngle = (this.rollTimer / this.rollMaxTime) * Math.PI * 2;

            // Particules de poussière durant la roulade (gérées par Game.js)
            this.wantsRollParticle = Math.random() > 0.45;

            if (this.rollTimer >= this.rollMaxTime) {
                // Fin de roulade : restaure la hitbox normale
                this.isRolling = false;
                this.rollAngle = 0;
                this.y -= this.normalHeight - this.rollHeight;
                this.height = this.normalHeight;
                this.vx = 0;
            }
        }

        // --- Dash input detection (blocked during roll) ---
        // Touche E = dash dans la direction où on regarde
        const dashInput = keys.includes('e') || keys.includes('E');
        const dashCost = 30;

        if (!this.isRolling && dashInput && !this.isDashing && this.dashCooldown <= 0 && !this.dashPressed && this.energy >= dashCost) {
            this.isDashing = true;
            this.energy -= dashCost;
            this.dashTimer = this.dashMaxTime;
            this.dashCooldown = this.dashMaxCooldown;
            this.vy = 0;
            // Direction automatique selon le sens de regard du joueur
            this.vx = this.lastDirection * this.dashSpeed;
            this.dashPressed = true;
        } else if (!dashInput) {
            this.dashPressed = false;
        }

        // --- Main physics branch ---
        if (this.isDashing) {
            this.vy = 0;

            // Spawn speed lines
            for (let i = 0; i < 3; i++) {
                this.dashLines.push({
                    x: this.lastDirection === 1 ? this.x : this.x + this.width,
                    y: this.y + Math.random() * this.height,
                    length: Math.random() * 55 + 25,
                    life: 1.0,
                    dir: this.lastDirection
                });
            }

            this.dashTimer--;
            if (this.dashTimer <= 0) {
                this.isDashing = false;
                this.vx = 0;
            }
        } else if (this.isRolling) {
            // Pendant la glissade : gravité normale mais aucun input joueur
            this.vy += this.gravity * dt;
            // Décélération lente : la glissade reste rapide longtemps
            this.vx *= 0.97;
        } else {
            // Normal gravity + movement
            this.vy += this.gravity * dt;

            const moveRight = keys.includes('ArrowRight') || keys.includes('d') || keys.includes('D');
            const moveLeft = keys.includes('ArrowLeft') || keys.includes('q') || keys.includes('Q');

            if (moveRight) { this.vx = this.speed; this.lastDirection = 1; }
            else if (moveLeft) { this.vx = -this.speed; this.lastDirection = -1; }
            else { this.vx = 0; }

            // Jump (blocked during roll)
            const jumpInput = keys.includes('ArrowUp') || keys.includes('z') || keys.includes('Z') || keys.includes(' ');
            if (jumpInput) {
                if (!this.jumpPressed && this.jumpsLeft > 0) {
                    this.vy = this.jumpsLeft === 2 ? this.jumpForce : this.jumpForce * 0.78;
                    this.jumpsLeft--;
                    this.jumpPressed = true;
                    this.onGround = false;
                }
            } else {
                this.jumpPressed = false;
            }
        }

        // --- Horizontal movement + X collisions ---
        this.x += this.vx * dt;

        // World boundary
        if (this.x < 0) this.x = 0;
        if (this.x + this.width > this.game.worldWidth) this.x = this.game.worldWidth - this.width;

        // X platform collision
        for (const p of platforms) {
            if (this._aabb(p)) {
                if (this.vx > 0) { this.x = p.x - this.width; this.vx = 0; }
                else if (this.vx < 0) { this.x = p.x + p.width; this.vx = 0; }
            }
        }

        // --- Vertical movement + Y collisions ---
        const prevOnGround = this.onGround;
        this.y += this.vy * dt;
        this.onGround = false;

        for (const p of platforms) {
            if (this._aabb(p)) {
                if (this.vy > 0) {
                    const fallSpeed = this.vy;
                    const wasSlamming = this.isGroundSlamming;
                    this.vy = 0;
                    this.y = p.y - this.height;
                    this.onGround = true;
                    this.jumpsLeft = 2;
                    this.isDashing = false;
                    this.isGroundSlamming = false;

                    if (!prevOnGround && fallSpeed > 5) {
                        this.landingImpact = Math.min(fallSpeed / 20, 1);

                        if (wasSlamming) {
                            // SLAM IMPACT : secousse massive + signal d'éclats
                            this.game.camera.shake(20, 500);
                            this.landingImpact = 1.0;
                            this.slamImpactX = this.x + this.width / 2;
                            this.slamImpactY = this.y + this.height;
                            this.slamJustLanded = true;
                        } else if (fallSpeed > 10) {
                            this.game.camera.shake(fallSpeed * 0.8, 200);
                        }
                    }
                } else if (this.vy < 0) {
                    this.vy = 0;
                    this.y = p.y + p.height;
                }
            }
        }

        // --- Death pit ---
        if (this.y > this.game.worldHeight + 150) {
            this.takeDamage(25);
            this.x = 100;
            this.y = 400;
            this.vy = 0;
        }

        // Animator update
        this.animator.update(this, deltaTime);
    }

    _aabb(r) {
        return (
            this.x < r.x + r.width &&
            this.x + this.width > r.x &&
            this.y < r.y + r.height &&
            this.y + this.height > r.y
        );
    }

    draw(ctx) {
        // --- Draw speed-lines first ---
        ctx.save();
        ctx.lineCap = 'round';
        for (const line of this.dashLines) {
            const alpha = line.life * 0.85;
            ctx.globalAlpha = alpha;
            ctx.lineWidth = Math.random() * 2.5 + 0.5;
            ctx.strokeStyle = `rgba(255, 255, 255, ${alpha})`;
            ctx.shadowColor = 'rgba(160, 120, 255, 0.8)';
            ctx.shadowBlur = 6;
            ctx.beginPath();
            ctx.moveTo(line.x, line.y);
            ctx.lineTo(line.x - line.dir * line.length, line.y);
            ctx.stroke();
        }
        ctx.restore();

        // --- I-frame flicker ---
        if (this.invincible && Math.floor(this.invincibleTimer / 80) % 2 === 0) {
            return; // Blink skip frame
        }

        // --- Landing squash ---
        if (this.landingImpact > 0) {
            const squeeze = Math.max(0, this.landingImpact);
            ctx.save();
            const cx = this.x + this.width / 2;
            const by = this.y + this.height;
            ctx.translate(cx, by);
            ctx.scale(1 + squeeze * 0.3, 1 - squeeze * 0.25);
            ctx.translate(-cx, -by);
            this.animator.draw(ctx, this);
            ctx.restore();
        } else {
            this.animator.draw(ctx, this);
        }
    }
}
