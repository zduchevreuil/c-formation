/**
 * Platform.js — Avec mode "Building" pour dessiner des toits + façades de bâtiments
 */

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

export default class Platform {
    constructor(x, y, width, height, isGround = false, isBuilding = false) {
        this.x = x;
        this.y = y;
        this.width = width;
        this.height = height;
        this.isGround = isGround;
        this.isBuilding = isBuilding;

        // Seed pour fenêtres déterministes (pas aléatoires à chaque frame)
        this.seed = (x * 31 + y * 17) % 1000;
    }

    draw(ctx) {
        if (this.isBuilding) {
            this._drawBuilding(ctx);
        } else {
            this._drawGround(ctx);
        }
    }

    _drawBuilding(ctx) {
        ctx.save();

        const worldBottom = this.y + this.height; // pied du bâtiment

        // --- Façade principale ---
        const facadeGrad = ctx.createLinearGradient(this.x, this.y, this.x + this.width, this.y);
        facadeGrad.addColorStop(0, '#0e1a2e');
        facadeGrad.addColorStop(0.5, '#16253d');
        facadeGrad.addColorStop(1, '#0a1220');
        ctx.fillStyle = facadeGrad;
        ctx.fillRect(this.x, this.y, this.width, this.height);

        // --- Bordure latérale gauche (reflet) ---
        ctx.fillStyle = 'rgba(100, 150, 255, 0.08)';
        ctx.fillRect(this.x, this.y, 3, this.height);

        // --- Toit (surface sur laquelle on marche) ---
        ctx.fillStyle = '#1e2d4a';
        ctx.fillRect(this.x, this.y, this.width, 10);

        // Bande lumineuse néon sur le toit
        const roofGlow = ctx.createLinearGradient(this.x, this.y, this.x + this.width, this.y);
        roofGlow.addColorStop(0, 'rgba(80, 150, 255, 0)');
        roofGlow.addColorStop(0.2, 'rgba(100, 180, 255, 0.9)');
        roofGlow.addColorStop(0.5, 'rgba(140, 210, 255, 1)');
        roofGlow.addColorStop(0.8, 'rgba(100, 180, 255, 0.9)');
        roofGlow.addColorStop(1, 'rgba(80, 150, 255, 0)');
        ctx.strokeStyle = roofGlow;
        ctx.lineWidth = 2.5;
        ctx.shadowColor = '#4a9fff';
        ctx.shadowBlur = 12;
        ctx.beginPath();
        ctx.moveTo(this.x + 4, this.y + 1);
        ctx.lineTo(this.x + this.width - 4, this.y + 1);
        ctx.stroke();
        ctx.shadowBlur = 0;

        // --- Fenêtres (grille déterministe basée sur seed) ---
        this._drawWindows(ctx);

        // --- Antenne sur les grands bâtiments ---
        if (this.width > 160) {
            const antennaX = this.x + this.width / 2;
            ctx.strokeStyle = '#2a3a5a';
            ctx.lineWidth = 3;
            ctx.beginPath();
            ctx.moveTo(antennaX, this.y);
            ctx.lineTo(antennaX, this.y - 30);
            ctx.stroke();
            // Lumière rouge clignotante (basée sur le temps global)
            ctx.fillStyle = 'rgba(255, 60, 60, 0.9)';
            ctx.shadowColor = '#ff4040';
            ctx.shadowBlur = 8;
            ctx.beginPath();
            ctx.arc(antennaX, this.y - 30, 3, 0, Math.PI * 2);
            ctx.fill();
            ctx.shadowBlur = 0;
        }

        // --- Bordure bâtiment ---
        ctx.strokeStyle = 'rgba(60, 100, 180, 0.4)';
        ctx.lineWidth = 1;
        ctx.strokeRect(this.x, this.y, this.width, this.height);

        ctx.restore();
    }

    _drawWindows(ctx) {
        const winW = 10;
        const winH = 14;
        const colGap = 22;
        const rowGap = 22;
        const padX = 12;
        const padY = 18;

        let row = 0;
        for (let wy = this.y + padY; wy + winH < this.y + this.height - 10; wy += rowGap) {
            let col = 0;
            for (let wx = this.x + padX; wx + winW < this.x + this.width - padX; wx += colGap) {
                // Fenêtre allumée ou éteinte (basé sur seed)
                const hash = (this.seed + row * 13 + col * 7) % 100;
                if (hash < 65) {
                    // Fenêtre allumée : jaune/orange chaud
                    const intensity = 0.5 + (hash % 30) / 60;
                    ctx.fillStyle = `rgba(255, ${200 + (hash % 55)}, ${80 + (hash % 80)}, ${intensity})`;
                    ctx.shadowColor = `rgba(255, 220, 100, 0.4)`;
                    ctx.shadowBlur = 4;
                } else {
                    // Fenêtre éteinte
                    ctx.fillStyle = 'rgba(20, 40, 80, 0.8)';
                    ctx.shadowBlur = 0;
                }
                ctx.fillRect(wx, wy, winW, winH);
                col++;
            }
            row++;
        }
        ctx.shadowBlur = 0;
    }

    _drawGround(ctx) {
        // Sol de rue (asphalte)
        ctx.fillStyle = '#080c14';
        ctx.fillRect(this.x, this.y, this.width, this.height);

        // Ligne centrale de rue (marquage au sol)
        ctx.strokeStyle = 'rgba(255, 220, 0, 0.25)';
        ctx.lineWidth = 3;
        ctx.setLineDash([40, 30]);
        ctx.beginPath();
        ctx.moveTo(this.x, this.y + this.height / 2);
        ctx.lineTo(this.x + this.width, this.y + this.height / 2);
        ctx.stroke();
        ctx.setLineDash([]);

        // Ligne de trottoir
        ctx.fillStyle = 'rgba(50, 70, 120, 0.5)';
        ctx.fillRect(this.x, this.y, this.width, 4);
    }
}
