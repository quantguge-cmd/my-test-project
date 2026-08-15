class UIManager {
    constructor(canvasWidth, canvasHeight) {
        this.width = canvasWidth;
        this.height = canvasHeight;

        // Background for lobby
        this.lobbyBgPattern = null;
    }

    renderLobby(ctx, frames) {
        // Dark background
        ctx.fillStyle = '#1a1a1a';
        ctx.fillRect(0, 0, this.width, this.height);

        // Checkerboard or some pattern to make it not completely empty
        ctx.fillStyle = '#222';
        for (let i = 0; i < this.width; i += 40) {
            for (let j = 0; j < this.height; j += 40) {
                if ((i / 40 + j / 40) % 2 === 0) {
                    ctx.fillRect(i, j, 40, 40);
                }
            }
        }

        ctx.textAlign = 'center';

        // Title Shadow
        ctx.fillStyle = '#880000';
        ctx.font = '36px "Press Start 2P"';
        ctx.fillText("TIME-LOOP", this.width / 2 + 4, this.height / 3 + 4);
        ctx.fillText("PLATFORMER", this.width / 2 + 4, this.height / 3 + 48 + 4);

        // Title
        ctx.fillStyle = '#ffcc00';
        ctx.fillText("TIME-LOOP", this.width / 2, this.height / 3);
        ctx.fillText("PLATFORMER", this.width / 2, this.height / 3 + 48);

        // Blinking start text
        if (Math.floor(frames / 30) % 2 === 0) {
            ctx.fillStyle = '#ffffff';
            ctx.font = '16px "Press Start 2P"';
            ctx.fillText("PRESS SPACE OR UP TO START", this.width / 2, this.height * 0.7);
        }

        // Instructions
        ctx.fillStyle = '#aaaaaa';
        ctx.font = '12px "Press Start 2P"';
        ctx.fillText("Arrows to Move/Jump", this.width / 2, this.height * 0.85);
        ctx.fillText("Reach the EXIT in 10 seconds", this.width / 2, this.height * 0.9);
    }

    renderHUD(ctx, timeLeftMs, loopCount) {
        let seconds = (timeLeftMs / 1000).toFixed(1);

        // Time text color based on remaining time
        if (timeLeftMs > 3000) {
            ctx.fillStyle = '#ffffff';
        } else {
            // Flash red when time is running out
            ctx.fillStyle = (Math.floor(timeLeftMs / 100) % 2 === 0) ? '#ff0000' : '#ffffff';
        }

        ctx.textAlign = 'center';
        ctx.font = '24px "Press Start 2P"';
        ctx.fillText(seconds, this.width / 2, 40);

        // Loop count
        ctx.textAlign = 'left';
        ctx.fillStyle = '#00ffff';
        ctx.font = '12px "Press Start 2P"';
        ctx.fillText(`LOOP: ${loopCount}`, 20, 30);
    }

    renderWinScreen(ctx) {
        ctx.fillStyle = 'rgba(0, 0, 0, 0.7)';
        ctx.fillRect(0, 0, this.width, this.height);

        ctx.textAlign = 'center';
        ctx.fillStyle = '#00ff00';
        ctx.font = '36px "Press Start 2P"';
        ctx.fillText("LEVEL CLEARED!", this.width / 2, this.height / 2);

        ctx.fillStyle = '#ffffff';
        ctx.font = '16px "Press Start 2P"';
        ctx.fillText("Refresh to play again.", this.width / 2, this.height / 2 + 50);
    }
}
