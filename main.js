import Game from './src/Game.js';
import Menu from './src/Menu.js';

window.addEventListener('load', () => {
    const canvas = document.getElementById('gameCanvas');
    const ctx = canvas.getContext('2d');

    canvas.width  = 1280;
    canvas.height = 720;

    // ── États de l'application ────────────────────────────────────────────
    let state = 'menu'; // 'menu' | 'game'
    let menu  = new Menu(canvas.width, canvas.height);
    let game  = null;
    let lastTime = performance.now();

    menu.activate(canvas);

    // ── Transition Menu → Jeu ─────────────────────────────────────────────
    let fadeAlpha   = 0;    // 0=transparent, 1=plein noir
    let fadingOut   = false; // Menu → Noir
    let fadingIn    = false; // Noir → Jeu

    function startGame() {
        fadingOut = true;
    }

    // ── Boucle principale ─────────────────────────────────────────────────
    function animate(timestamp) {
        const rawDelta = timestamp - lastTime;
        const deltaTime = Math.min(rawDelta, 50);
        lastTime = timestamp;

        ctx.clearRect(0, 0, canvas.width, canvas.height);

        if (state === 'menu') {
            menu.update(deltaTime);
            menu.draw(ctx);

            if (menu.playClicked && !fadingOut) startGame();
        }

        if (state === 'game') {
            game.update(deltaTime);
            game.draw(ctx);
        }

        // ── Transition Fade ────────────────────────────────────────────────
        if (fadingOut) {
            fadeAlpha = Math.min(1, fadeAlpha + deltaTime * 0.003);
            ctx.fillStyle = `rgba(0,0,0,${fadeAlpha})`;
            ctx.fillRect(0, 0, canvas.width, canvas.height);

            if (fadeAlpha >= 1) {
                // Initialise le jeu et passe à l'état jeu
                fadingOut = false;
                fadingIn  = true;
                state     = 'game';
                menu.deactivate();
                game = new Game(canvas.width, canvas.height);
                canvas.style.cursor = 'default';
            }
        }

        if (fadingIn) {
            fadeAlpha = Math.max(0, fadeAlpha - deltaTime * 0.004);
            ctx.fillStyle = `rgba(0,0,0,${fadeAlpha})`;
            ctx.fillRect(0, 0, canvas.width, canvas.height);

            if (fadeAlpha <= 0) fadingIn = false;
        }

        requestAnimationFrame(animate);
    }

    requestAnimationFrame(animate);
});
