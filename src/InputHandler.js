export default class InputHandler {
    constructor() {
        this.keys = [];

        const allowed = [
            'ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown',
            ' ', 'z', 'Z', 'q', 'Q', 's', 'S', 'd', 'D',
            'e', 'E'
        ];

        window.addEventListener('keydown', e => {
            if (allowed.includes(e.key) && !this.keys.includes(e.key)) {
                this.keys.push(e.key);
            }
            // Prevent arrow keys from scrolling the page
            if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', ' '].includes(e.key)) {
                e.preventDefault();
            }
        });

        window.addEventListener('keyup', e => {
            const idx = this.keys.indexOf(e.key);
            if (idx !== -1) this.keys.splice(idx, 1);
        });
    }
}
