/**
 * StickmanAnimator — Moteur de rendu procédural cinématique avancé
 * Utilise la Cinématique Directe (FK) pour animer chaque segment du corps.
 * Toutes les transitions entre états sont interpolées (lerp) pour éliminer
 * les "sauts" visuels entre animations.
 */
export default class StickmanAnimator {
    constructor() {
        this.runTimer = 0;      // Cycle d'animation de course (0 → 2π)
        this.idleTimer = 0;     // Cycle de respiration idle

        // État courant des angles (pour interpolation lerp)
        this.current = {
            torsoLean: 0,
            legL_t: 0, legL_c: 0,
            legR_t: 0, legR_c: 0,
            armL_a: 0, armL_f: 0,
            armR_a: 0, armR_f: 0,
        };
    }

    update(player, deltaTime) {
        const dt = Math.min(deltaTime / 16, 3);
        const speedRatio = Math.min(Math.abs(player.vx) / (player.speed || 5.5), 1);

        if (player.onGround && Math.abs(player.vx) > 0.5) {
            // Vitesse du cycle proportionnelle à la vitesse de déplacement
            this.runTimer += dt * 0.11 * speedRatio;
        }
        // Idle timer avance toujours (pour la respiration)
        this.idleTimer += dt * 0.018;
    }

    /**
     * Interpolation linéaire pour transition fluide entre poses
     */
    _lerp(a, b, t) {
        return a + (b - a) * t;
    }

    /**
     * Interpole tous les angles de la pose cible vers la pose actuelle
     * lerpSpeed : 0 = instantané, 1 = très lent
     */
    _applyPose(target, speed) {
        const s = Math.min(speed, 1);
        const c = this.current;
        c.torsoLean = this._lerp(c.torsoLean, target.torsoLean, s);
        c.legL_t    = this._lerp(c.legL_t, target.legL_t, s);
        c.legL_c    = this._lerp(c.legL_c, target.legL_c, s);
        c.legR_t    = this._lerp(c.legR_t, target.legR_t, s);
        c.legR_c    = this._lerp(c.legR_c, target.legR_c, s);
        c.armL_a    = this._lerp(c.armL_a, target.armL_a, s);
        c.armL_f    = this._lerp(c.armL_f, target.armL_f, s);
        c.armR_a    = this._lerp(c.armR_a, target.armR_a, s);
        c.armR_f    = this._lerp(c.armR_f, target.armR_f, s);
    }

    draw(ctx, player, colorOverride = null, alphaOverride = 1.0) {
        const isRunning = Math.abs(player.vx) > 0.5 && player.onGround;
        const isDashing = !!player.isDashing;

        // ── CALCUL DE LA POSE CIBLE ──────────────────────────────────────────
        let target = {};

        if (player.isGroundSlamming) {
            // ▶ GROUND SLAM — Corps pointé vers le bas comme une flèche humaine !
            // Tête en bas, bras en croix, jambes repliées derrière
            target = {
                torsoLean: -0.05,          // Corps vertical
                legL_t: -0.8, legL_c: 1.4, // Jambes repliées vers le haut/arrière
                legR_t: -0.9, legR_c: 1.3,
                armL_a: -2.8, armL_f: 0.3, // Bras grand ouverts en croix
                armR_a:  2.8, armR_f: 0.3,
            };
            this._applyPose(target, 0.45);
        } else if (player.isRolling) {
            // ▶ ROULADE — boule compacte qui roule sur le sol
            target = {
                torsoLean: 1.4,
                legL_t: 2.0, legL_c: -2.4,
                legR_t: 2.1, legR_c: -2.4,
                armL_a: 0.7, armL_f:  1.6,
                armR_a: 0.8, armR_f:  1.6,
            };
            this._applyPose(target, 0.5);
        } else if (isDashing) {
            // ▶ DASH "NARUTO RUN" — Corps horizontal, bras tendus derrière
            // Le torse penche à 1.1 rad (presque horizontal vers le sol)
            // La jambe avant est proche de la verticale, l'arrière traîne
            // Les bras sont plaqués le long du corps, tendus vers l'arrière
            target = {
                torsoLean: 1.05,
                legL_t: 0.85,  legL_c: -0.12,   // Jambe avant : genou légèrement sous poitrine
                legR_t: -1.05, legR_c:  0.08,   // Jambe arrière : tendue & alignée
                armL_a: -1.35, armL_f:  0.05,   // Bras plaqués derrière
                armR_a: -1.50, armR_f:  0.05,
            };
            this._applyPose(target, 0.35); // Transition rapide vers le dash

        } else if (!player.onGround) {
            const vyNorm = Math.max(-1, Math.min(1, (player.vy || 0) / 14));

            if ((player.vy || 0) < -2) {
                // ▶ MONTÉE — Genou avant relevé haut, bras gauche levé vers le ciel
                // Le personnage fait une belle pose de Super Mario à l'apogée
                target = {
                    torsoLean: 0.12,
                    legL_t: -0.2,  legL_c: -0.25, // Jambe arrière légèrement tendue
                    legR_t:  1.2,  legR_c: -1.65, // Genou avant très haut !
                    armL_a:  2.2,  armL_f:  0.6,  // Bras gauche projeté en l'air
                    armR_a: -1.7,  armR_f:  0.35, // Bras droit en contrepoids
                };
                this._applyPose(target, 0.28);

            } else if ((player.vy || 0) > 2) {
                // ▶ CHUTE — Corps en légère inclinaison arrière, bras grandes ouverts
                // Comme si le personnage essayait de planer / ralentir sa chute
                const fallAmp = Math.min(Math.abs(player.vy || 0) / 18, 1);
                target = {
                    torsoLean: -0.06,
                    legL_t: -0.3 - fallAmp * 0.1, legL_c: -0.18,
                    legR_t:  0.3 + fallAmp * 0.1, legR_c: -0.18,
                    armL_a: -2.5 - fallAmp * 0.3, armL_f:  0.6 + fallAmp * 0.2, // Bras larges
                    armR_a:  2.5 + fallAmp * 0.3, armR_f:  0.6 + fallAmp * 0.2,
                };
                this._applyPose(target, 0.22);

            } else {
                // ▶ APOGÉE — Pause momentanée au sommet du saut, corps droit
                target = {
                    torsoLean:  0.04,
                    legL_t:  0.0,  legL_c: -0.35,
                    legR_t:  0.35, legR_c: -0.55,
                    armL_a:  1.5,  armL_f:  0.9,
                    armR_a: -1.0,  armR_f:  0.5,
                };
                this._applyPose(target, 0.2);
            }

        } else if (isRunning) {
            // ▶ SPRINT ATHLÉTIQUE — Cycle sinusoïdal multi-articulé réaliste
            // Les jambes et les bras oscillent parfaitement en opposition de phase
            const c = this.runTimer;

            // Thigh (cuisse) : oscille autour d'une position légèrement vers l'avant
            const thighAmp = 0.88;
            const lt = Math.sin(c) * thighAmp + 0.07;
            const rt = Math.sin(c + Math.PI) * thighAmp + 0.07;

            // Calf (mollet) : se plie fortement en phase de retour (talon aux fesses !)
            //   Quand le thigh est en avant (sin > 0), le calf est relativement droit.
            //   Quand il est en arrière (sin < 0), le mollet se replie brutalement.
            const calfFold = 1.45; // Amplitude du repli du mollet
            const lc = -(Math.max(0, -Math.sin(c)) * calfFold) - 0.25;
            const rc = -(Math.max(0, -Math.sin(c + Math.PI)) * calfFold) - 0.25;

            // Bras : toujours à l'inverse des jambes (loi biomécanique)
            const armAmp = 0.75;
            const la = Math.sin(c + Math.PI) * armAmp;
            const ra = Math.sin(c) * armAmp;

            target = {
                torsoLean: 0.06 + Math.sin(c * 2) * 0.008, // Très léger tangage du buste
                legL_t: lt, legL_c: lc,
                legR_t: rt, legR_c: rc,
                armL_a: la, armL_f: la + 1.55, // Coude toujours plié, pompe avant/arrière
                armR_a: ra, armR_f: ra + 1.55,
            };
            // Transition très réactive pour les jambes pendant la course
            this._applyPose(target, 0.55);

        } else {
            // ▶ IDLE — Respiration + micro-oscillation naturelle
            // Le poids du corps semble légèrement porté sur la jambe gauche
            const b = this.idleTimer;
            const breathY = Math.sin(b * 0.8) * 0.012; // Inspiration / expiration
            target = {
                torsoLean: breathY + 0.03,
                legL_t:  0.07,  legL_c: -0.06,  // Jambe d'appui quasi droite
                legR_t: -0.10,  legR_c:  0.10,  // Jambe de repos légèrement pliée
                armL_a:  0.07 + Math.sin(b) * 0.035,  armL_f: 0.15 + Math.sin(b * 0.6) * 0.04,
                armR_a: -0.07 + Math.cos(b) * 0.035,  armR_f: 0.15 + Math.cos(b * 0.6) * 0.04,
            };
            this._applyPose(target, 0.08); // Transition très douce (like fluid)
        }

        // ── RENDU ────────────────────────────────────────────────────────────
        const c = this.current;
        const cx = player.x + player.width / 2;

        ctx.save();
        ctx.globalAlpha = alphaOverride;

        if (player.isRolling && player.rollAngle !== undefined) {
            // Rotation centrée sur le milieu de la hitbox réduite
            const rolCy = player.y + player.height / 2;
            ctx.translate(cx, rolCy);
            ctx.rotate(player.rollAngle * (player.lastDirection || 1));
            ctx.translate(0, -player.height / 2); // Recentre le dessin
        } else {
            ctx.translate(cx, player.y);
        }

        if ((player.lastDirection || 1) < 0) ctx.scale(-1, 1);

        // Couleurs
        const mainCol   = colorOverride || (isDashing ? '#5dbbf0' : '#2980b9');
        const backCol   = colorOverride || (isDashing ? '#3585b5' : '#1c5f8a');
        const glowCol   = isDashing ? '#88d8ff' : '#3498db';

        ctx.lineWidth = 7;
        ctx.lineCap   = 'round';
        ctx.lineJoin  = 'round';

        // Helper FK : dessine un segment et retourne l'extrémité
        const seg = (sx, sy, angle, len, draw = true) => {
            const ex = sx + Math.sin(angle) * len;
            const ey = sy + Math.cos(angle) * len;
            if (draw) {
                ctx.beginPath();
                ctx.moveTo(sx, sy);
                ctx.lineTo(ex, ey);
                ctx.stroke();
            }
            return { x: ex, y: ey };
        };

        // Points anatomiques clés
        const headBob = isRunning ? Math.sin(this.runTimer * 2) * 1.8 : 0;
        const headY   = 14 + headBob;
        const R       = 13; // Rayon de la tête
        const neckY   = headY + R;
        const pelvisY = neckY + 29; // Longueur du torse

        // ── MEMBRES ARRIÈRE (jambe D + bras D) — couleur foncée ───────────
        ctx.strokeStyle = backCol;
        if (!colorOverride) { ctx.shadowColor = glowCol; ctx.shadowBlur = 3; }

        const pelvis = seg(0, neckY, c.torsoLean, pelvisY - neckY, false); // Repère pelvis

        const kneeR = seg(pelvis.x, pelvis.y, c.legR_t, 20);
        seg(kneeR.x, kneeR.y, c.legR_t + c.legR_c, 20);

        const elbowR = seg(0, neckY + 6, c.armR_a, 17);
        seg(elbowR.x, elbowR.y, c.armR_a + c.armR_f, 17);

        // ── TORSE ─────────────────────────────────────────────────────────
        ctx.strokeStyle = mainCol;
        if (!colorOverride) { ctx.shadowBlur = isDashing ? 18 : 8; }
        ctx.beginPath();
        ctx.moveTo(0, neckY);
        ctx.lineTo(pelvis.x, pelvis.y);
        ctx.stroke();

        // ── TÊTE ──────────────────────────────────────────────────────────
        ctx.fillStyle = mainCol;
        ctx.beginPath();
        ctx.arc(0, headY, R, 0, Math.PI * 2);
        ctx.fill();

        // Reflet de lumière sur la tête (toujours en haut à gauche)
        if (!colorOverride) {
            ctx.shadowBlur = 0;
            ctx.fillStyle = 'rgba(255,255,255,0.28)';
            ctx.beginPath();
            ctx.arc(-3.5, headY - 3.5, 4.5, 0, Math.PI * 2);
            ctx.fill();
        }

        // Yeux (deux petits points blancs expressifs)
        if (!colorOverride) {
            ctx.fillStyle = 'rgba(255,255,255,0.85)';
            // L'oeil est légèrement orienté dans la direction du regard
            const eyeX = 4;
            ctx.beginPath();
            ctx.arc(eyeX, headY + 2, 2.8, 0, Math.PI * 2);
            ctx.fill();
            // Pupille
            ctx.fillStyle = 'rgba(0,30,60,0.9)';
            ctx.beginPath();
            ctx.arc(eyeX + 0.8, headY + 2.5, 1.5, 0, Math.PI * 2);
            ctx.fill();
        }

        // ── MEMBRES AVANT (jambe G + bras G) — couleur vive ──────────────
        ctx.strokeStyle = mainCol;
        if (!colorOverride) { ctx.shadowBlur = isDashing ? 14 : 6; }

        const kneeL = seg(pelvis.x, pelvis.y, c.legL_t, 20);
        seg(kneeL.x, kneeL.y, c.legL_t + c.legL_c, 20);

        const elbowL = seg(0, neckY + 6, c.armL_a, 17);
        seg(elbowL.x, elbowL.y, c.armL_a + c.armL_f, 17);

        ctx.restore();
    }
}
