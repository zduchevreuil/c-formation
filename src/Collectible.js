export default class Collectible {
    constructor(x, y) {
        this.x = x;
        this.y = y;
        this.width = 20;
        this.height = 20;
        this.baseY = y; // For floating animation
        this.collected = false;
        this.timer = Math.random() * Math.PI * 2; // Offset so they float out of sync
        this.collectAnim = 0; // 0-1 scale burst on pickup
    }

    update(deltaTime) {
        this.timer += deltaTime * 0.003;
        if (this.collected && this.collectAnim < 1) {
            this.collectAnim += deltaTime * 0.006;
        }
    }

    checkCollect(player) {
        if (this.collected) return false;
        const overlap = (
            player.x < this.x + this.width &&
            player.x + player.width > this.x &&
            player.y < this.y + this.height &&
            player.y + player.height > this.y
        );
        if (overlap) {
            this.collected = true;
            return true;
        }
        return false;
    }

    draw(ctx) {
        if (this.collected && this.collectAnim >= 1) return;

        const floatY = this.baseY + Math.sin(this.timer) * 8;
        const cx = this.x + this.width / 2;
        const cy = floatY + this.height / 2;

        ctx.save();
        ctx.translate(cx, cy);

        if (this.collected) {
            // Expand + fade out burst
            const scale = 1 + this.collectAnim * 2;
            const alpha = 1 - this.collectAnim;
            ctx.scale(scale, scale);
            ctx.globalAlpha = alpha;
        }

        // Outer glow
        const outerGlow = ctx.createRadialGradient(0, 0, 0, 0, 0, 20);
        outerGlow.addColorStop(0, 'rgba(255, 220, 50, 0.4)');
        outerGlow.addColorStop(1, 'rgba(255, 180, 0, 0)');
        ctx.fillStyle = outerGlow;
        ctx.beginPath();
        ctx.arc(0, 0, 20, 0, Math.PI * 2);
        ctx.fill();

        // Core orb
        const orbGrad = ctx.createRadialGradient(-3, -3, 1, 0, 0, 10);
        orbGrad.addColorStop(0, '#fff5a0');
        orbGrad.addColorStop(0.5, '#f0c030');
        orbGrad.addColorStop(1, '#e08a00');
        ctx.fillStyle = orbGrad;
        ctx.shadowColor = '#ffd700';
        ctx.shadowBlur = 15;
        ctx.beginPath();
        ctx.arc(0, 0, 10, 0, Math.PI * 2);
        ctx.fill();

        // Shine
        ctx.fillStyle = 'rgba(255, 255, 255, 0.7)';
        ctx.beginPath();
        ctx.arc(-3, -4, 3.5, 0, Math.PI * 2);
        ctx.fill();

        ctx.restore();
    }
}
