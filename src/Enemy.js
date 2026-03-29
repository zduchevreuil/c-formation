export default class Enemy {
    constructor(x, y, platformX, platformWidth) {
        this.x = x;
        this.y = y;
        this.width = 36;
        this.height = 52;

        // Patrol boundaries on its platform
        this.leftBound = platformX + 10;
        this.rightBound = platformX + platformWidth - 10 - this.width;

        this.vx = 1.5;
        this.vy = 0;
        this.gravity = 0.6;
        this.onGround = false;

        this.hp = 1;
        this.alive = true;
        this.dead = false;

        // Die animation
        this.deathTimer = 0;
        this.deathVY = -8;

        // Visual
        this.eyeTimer = 0;
        this.color = '#e74c3c';
    }

    update(deltaTime, platforms) {
        if (!this.alive) {
            this.deathTimer += deltaTime;
            this.deathVY += 0.5;
            this.y += this.deathVY * (deltaTime / 16);
            return;
        }

        this.eyeTimer += deltaTime * 0.003;

        // Patrol AI: bounce off patrol boundaries
        if (this.x <= this.leftBound) {
            this.x = this.leftBound;
            this.vx = Math.abs(this.vx);
        }
        if (this.x + this.width >= this.rightBound) {
            this.x = this.rightBound - this.width;
            this.vx = -Math.abs(this.vx);
        }

        this.vy += this.gravity;

        // Move horizontally
        this.x += this.vx * (deltaTime / 16);
        this.onGround = false;

        // Vertical collision
        this.y += this.vy * (deltaTime / 16);
        for (const plat of platforms) {
            if (this._checkAABB(plat)) {
                if (this.vy > 0) {
                    this.vy = 0;
                    this.y = plat.y - this.height;
                    this.onGround = true;
                } else if (this.vy < 0) {
                    this.vy = 0;
                    this.y = plat.y + plat.height;
                }
            }
        }
    }

    kill() {
        this.alive = false;
        this.dead = false; // Will be truly dead after death animation
    }

    _checkAABB(rect) {
        return (
            this.x < rect.x + rect.width &&
            this.x + this.width > rect.x &&
            this.y < rect.y + rect.height &&
            this.y + this.height > rect.y
        );
    }

    draw(ctx) {
        if (this.deathTimer > 600) return;

        ctx.save();

        if (!this.alive) {
            ctx.globalAlpha = Math.max(0, 1 - this.deathTimer / 600);
        }

        const cx = this.x + this.width / 2;
        const top = this.y;

        // Body
        const bodyGrad = ctx.createRadialGradient(cx, top + this.height * 0.5, 2, cx, top + this.height * 0.5, this.width * 0.6);
        bodyGrad.addColorStop(0, '#ff6b6b');
        bodyGrad.addColorStop(1, '#c0392b');
        ctx.fillStyle = bodyGrad;
        ctx.strokeStyle = '#922b21';
        ctx.lineWidth = 2;

        // Body shape (slightly rounded rectangle)
        ctx.beginPath();
        ctx.roundRect(this.x + 4, this.y + 14, this.width - 8, this.height - 14, 6);
        ctx.fill();
        ctx.stroke();

        // Head
        ctx.fillStyle = '#ff6b6b';
        ctx.beginPath();
        ctx.arc(cx, this.y + 10, 12, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        // Eyes (glow effect)
        const eyeGlow = ctx.createRadialGradient(cx - 4, this.y + 8, 0, cx - 4, this.y + 8, 5);
        eyeGlow.addColorStop(0, '#ffffff');
        eyeGlow.addColorStop(1, '#f39c12');
        ctx.fillStyle = eyeGlow;
        ctx.beginPath();
        ctx.arc(cx - 4, this.y + 8, 4, 0, Math.PI * 2);
        ctx.arc(cx + 4, this.y + 8, 4, 0, Math.PI * 2);
        ctx.fill();

        // Pupils (track horizontal movement)
        ctx.fillStyle = '#2c3e50';
        const pupilDir = this.vx > 0 ? 1 : -1;
        ctx.beginPath();
        ctx.arc(cx - 4 + pupilDir * 1.5, this.y + 9, 2, 0, Math.PI * 2);
        ctx.arc(cx + 4 + pupilDir * 1.5, this.y + 9, 2, 0, Math.PI * 2);
        ctx.fill();

        // Legs (animated)
        ctx.strokeStyle = '#c0392b';
        ctx.lineWidth = 4;
        ctx.lineCap = 'round';
        const legSwing = Math.sin(this.eyeTimer) * 0.4;
        // Left leg
        ctx.beginPath();
        ctx.moveTo(cx - 6, this.y + this.height - 10);
        ctx.lineTo(cx - 6 + legSwing * 8, this.y + this.height + 2);
        ctx.stroke();
        // Right leg
        ctx.beginPath();
        ctx.moveTo(cx + 6, this.y + this.height - 10);
        ctx.lineTo(cx + 6 - legSwing * 8, this.y + this.height + 2);
        ctx.stroke();

        ctx.restore();
    }
}
