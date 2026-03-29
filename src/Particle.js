export default class Particle {
    constructor(x, y, type = 'dust') {
        this.type = type;
        this.life = 1.0;

        if (type === 'dust') {
            this.x = x + (Math.random() * 16 - 8);
            this.y = y;
            this.vx = (Math.random() - 0.5) * 1.8;
            this.vy = -(Math.random() * 2.2 + 0.4);
            this.radius = Math.random() * 5 + 2;
            this.decay = Math.random() * 0.035 + 0.015;
            // Purple-ish dust to match the neon world
            const hue = 260 + Math.random() * 40;
            this.color = `hsla(${hue}, 60%, 70%,`;
        } else if (type === 'sparkle') {
            this.x = x;
            this.y = y;
            this.vx = (Math.random() - 0.5) * 5;
            this.vy = -(Math.random() * 5 + 2);
            this.radius = Math.random() * 4 + 1.5;
            this.decay = Math.random() * 0.03 + 0.02;
            this.color = `hsla(45, 100%, 80%,`; // Gold sparkle for collectibles
        } else if (type === 'impact') {
            this.x = x + (Math.random() * 30 - 15);
            this.y = y;
            this.vx = (Math.random() - 0.5) * 6;
            this.vy = -(Math.random() * 4 + 1);
            this.radius = Math.random() * 7 + 3;
            this.decay = Math.random() * 0.02 + 0.025;
            this.color = `hsla(0, 80%, 65%,`; // Red impact
        }
    }

    update(deltaTime) {
        const dt = deltaTime / 16;
        this.x += this.vx * dt;
        this.y += this.vy * dt;
        this.vy += 0.12 * dt; // gentle gravity on particles
        this.radius *= 0.96;
        this.life -= this.decay * dt;
    }

    draw(ctx) {
        if (this.life <= 0 || this.radius < 0.5) return;
        ctx.save();
        ctx.fillStyle = this.color + this.life.toFixed(2) + ')';
        ctx.shadowColor = this.color + '0.8)';
        ctx.shadowBlur = 6;
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
    }
}
