export default class Camera {
    constructor(width, height, worldWidth, worldHeight) {
        this.x = 0;
        this.y = 0;
        this.width = width;
        this.height = height;
        this.worldWidth = worldWidth;
        this.worldHeight = worldHeight;

        // Screen shake
        this.shakeIntensity = 0;
        this.shakeDuration = 0;
        this.shakeOffsetX = 0;
        this.shakeOffsetY = 0;
    }

    shake(intensity, duration) {
        this.shakeIntensity = intensity;
        this.shakeDuration = duration;
    }

    follow(player, deltaTime) {
        const dt = Math.min(deltaTime / 16, 3);

        // Target center on player (lead slightly in direction of movement)
        const targetX = player.x + player.width / 2 - this.width / 2 + (player.vx * 4);
        const targetY = player.y + player.height / 2 - this.height / 2;

        // Smooth lerp (Easing factor = 0.08)
        this.x += (targetX - this.x) * 0.08 * dt;
        this.y += (targetY - this.y) * 0.08 * dt;

        // Clamp to world boundaries
        this.x = Math.max(0, Math.min(this.x, this.worldWidth - this.width));
        this.y = Math.max(0, Math.min(this.y, this.worldHeight - this.height));

        // Screen shake update
        if (this.shakeDuration > 0) {
            this.shakeDuration -= deltaTime;
            this.shakeOffsetX = (Math.random() - 0.5) * 2 * this.shakeIntensity;
            this.shakeOffsetY = (Math.random() - 0.5) * 2 * this.shakeIntensity;
            this.shakeIntensity *= 0.9;
        } else {
            this.shakeOffsetX = 0;
            this.shakeOffsetY = 0;
        }
    }

    apply(ctx) {
        ctx.save();
        ctx.translate(
            -Math.round(this.x) + this.shakeOffsetX,
            -Math.round(this.y) + this.shakeOffsetY
        );
    }

    restore(ctx) {
        ctx.restore();
    }
}
