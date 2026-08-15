class Game {
    constructor(canvasId) {
        this.canvas = document.getElementById(canvasId);
        this.ctx = this.canvas.getContext('2d');

        this.inputManager = new InputManager();
        this.uiManager = new UIManager(this.canvas.width, this.canvas.height);

        this.level = new Level();

        // Spawn coordinates
        this.spawnX = 50;
        this.spawnY = 350;

        this.player = new Player(this.spawnX, this.spawnY);

        this.ghosts = [];
        this.currentGhostRecord = null;

        this.state = 'Lobby'; // Lobby, Playing, Win
        this.loopDurationMs = 10000; // 10 seconds
        this.timeLeftMs = this.loopDurationMs;
        this.lastTime = 0;

        this.loopCount = 1;
        this.frames = 0;

        this.gameLoop = this.gameLoop.bind(this);
    }

    init() {
        requestAnimationFrame(this.gameLoop);
    }

    startPlaying() {
        this.state = 'Playing';
        this.resetTimeLoop(true); // Full reset
    }

    resetTimeLoop(fullReset = false) {
        this.timeLeftMs = this.loopDurationMs;
        this.player.reset();
        this.level.reset();

        if (fullReset) {
            this.ghosts = [];
            this.loopCount = 1;
        } else {
            // Add previous record as a new ghost
            if (this.currentGhostRecord) {
                this.ghosts.push(new Ghost(this.currentGhostRecord));
            }
            this.loopCount++;
        }

        // Prepare new record for current loop
        this.currentGhostRecord = new GhostRecord();

        // Reset all existing ghosts for playback
        this.ghosts.forEach(ghost => {
            ghost.currentFrame = 0;
            // update once to set initial pos
            ghost.update();
        });
    }

    gameLoop(timestamp) {
        let deltaTime = timestamp - this.lastTime;
        this.lastTime = timestamp;

        // Cap deltaTime to prevent huge jumps if tab is inactive
        if (deltaTime > 50) deltaTime = 16.6;

        this.update(deltaTime);
        this.render();

        requestAnimationFrame(this.gameLoop);
    }

    update(deltaTime) {
        this.frames++;

        if (this.state === 'Lobby') {
            if (this.inputManager.justPressed('start')) {
                this.startPlaying();
            }
        } else if (this.state === 'Playing') {
            this.timeLeftMs -= deltaTime;

            if (this.timeLeftMs <= 0) {
                // Time's up, loop!
                this.resetTimeLoop();
            } else {
                // Record current state BEFORE physics (so frame matches exactly)
                this.currentGhostRecord.addFrame({
                    x: this.player.x,
                    y: this.player.y,
                    width: this.player.width,
                    height: this.player.height
                });

                // Update ghosts (playback)
                this.ghosts.forEach(ghost => ghost.update());

                // Update level (buttons, doors)
                this.level.update(this.player, this.ghosts);

                // Update player (physics, collision)
                this.player.update(this.inputManager, this.level, this.ghosts);

                // Pit death check
                if (this.player.y > this.canvas.height) {
                    this.resetTimeLoop(); // Instant loop reset on fall
                }

                // Win check
                if (this.level.checkAABB(this.player, this.level.goal)) {
                    this.state = 'Win';
                }
            }
        }

        // Post-update tasks
        this.inputManager.update();
    }

    render() {
        // Clear screen
        this.ctx.fillStyle = '#87CEEB'; // Sky blue background
        this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);

        if (this.state === 'Lobby') {
            this.uiManager.renderLobby(this.ctx, this.frames);
        } else if (this.state === 'Playing') {
            this.level.render(this.ctx);

            // Render older ghosts first, so newer ones draw on top
            this.ghosts.forEach(ghost => ghost.render(this.ctx));

            this.player.render(this.ctx);

            this.uiManager.renderHUD(this.ctx, this.timeLeftMs, this.loopCount);
        } else if (this.state === 'Win') {
            this.level.render(this.ctx);
            this.player.render(this.ctx);
            this.uiManager.renderWinScreen(this.ctx);
        }
    }
}
