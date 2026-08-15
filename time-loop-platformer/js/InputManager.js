class InputManager {
    constructor() {
        this.keys = {
            left: false,
            right: false,
            jump: false,
            start: false
        };

        // Track previous state for "just pressed" logic if needed
        this.prevKeys = { ...this.keys };

        this.handleKeyDown = this.handleKeyDown.bind(this);
        this.handleKeyUp = this.handleKeyUp.bind(this);

        window.addEventListener('keydown', this.handleKeyDown);
        window.addEventListener('keyup', this.handleKeyUp);
    }

    update() {
        // Copy current state to prev state at the end of the frame
        this.prevKeys = { ...this.keys };
    }

    handleKeyDown(event) {
        switch(event.code) {
            case 'ArrowLeft':
            case 'KeyA':
                this.keys.left = true;
                event.preventDefault();
                break;
            case 'ArrowRight':
            case 'KeyD':
                this.keys.right = true;
                event.preventDefault();
                break;
            case 'ArrowUp':
            case 'KeyW':
            case 'Space':
                this.keys.jump = true;
                this.keys.start = true; // Also use Space/Up for starting the game
                event.preventDefault();
                break;
        }
    }

    handleKeyUp(event) {
        switch(event.code) {
            case 'ArrowLeft':
            case 'KeyA':
                this.keys.left = false;
                event.preventDefault();
                break;
            case 'ArrowRight':
            case 'KeyD':
                this.keys.right = false;
                event.preventDefault();
                break;
            case 'ArrowUp':
            case 'KeyW':
            case 'Space':
                this.keys.jump = false;
                this.keys.start = false;
                event.preventDefault();
                break;
        }
    }

    isPressed(action) {
        return this.keys[action];
    }

    justPressed(action) {
        return this.keys[action] && !this.prevKeys[action];
    }

    reset() {
        this.keys = { left: false, right: false, jump: false, start: false };
        this.prevKeys = { left: false, right: false, jump: false, start: false };
    }
}
