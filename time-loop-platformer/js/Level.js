class Level {
    constructor() {
        this.reset();
    }

    reset() {
        // Build level geometry
        this.platforms = [
            // Ground
            { x: 0, y: 550, width: 800, height: 50 },

            // Starting platform
            { x: 50, y: 400, width: 150, height: 20 },

            // High unreachable platform
            { x: 300, y: 250, width: 100, height: 20 },

            // Platform leading to goal
            { x: 550, y: 350, width: 250, height: 20 },

            // Wall blocking goal (split to allow door)
            { x: 500, y: 150, width: 20, height: 100 }, // Top wall
            { x: 500, y: 350, width: 20, height: 200 }  // Bottom wall
        ];

        this.buttons = [
            // Button on ground that needs a ghost to hold it to open the door
            { id: 1, x: 350, y: 540, width: 30, height: 10, isPressed: false, targetDoorId: 1 }
        ];

        this.doors = [
            // Door blocking the high path
            { id: 1, x: 500, y: 250, width: 20, height: 100, isOpen: false, startY: 250 }
        ];

        // Win zone
        this.goal = { x: 700, y: 280, width: 50, height: 70 };
    }

    update(player, ghosts) {
        // Reset all buttons
        this.buttons.forEach(btn => btn.isPressed = false);

        // Check if player or ghosts are pressing buttons
        let entities = [player, ...ghosts];

        this.buttons.forEach(btn => {
            entities.forEach(entity => {
                if (this.checkAABB(entity, btn)) {
                    btn.isPressed = true;
                }
            });
        });

        // Update doors based on buttons
        this.doors.forEach(door => {
            let relatedButton = this.buttons.find(b => b.targetDoorId === door.id);
            if (relatedButton) {
                door.isOpen = relatedButton.isPressed;
            }
        });
    }

    checkAABB(rect1, rect2) {
        return rect1.x < rect2.x + rect2.width &&
               rect1.x + rect1.width > rect2.x &&
               rect1.y < rect2.y + rect2.height &&
               rect1.y + rect1.height > rect2.y;
    }

    render(ctx) {
        // Draw Platforms
        ctx.fillStyle = '#4a8505'; // Retro green
        this.platforms.forEach(p => {
            ctx.fillRect(p.x, p.y, p.width, p.height);
            // Brick-like pattern outline
            ctx.strokeStyle = '#2d5203';
            ctx.lineWidth = 2;
            ctx.strokeRect(p.x, p.y, p.width, p.height);
        });

        // Draw Buttons
        this.buttons.forEach(btn => {
            ctx.fillStyle = btn.isPressed ? '#aa0000' : '#ff0000';
            let yOffset = btn.isPressed ? btn.height / 2 : 0;
            ctx.fillRect(btn.x, btn.y + yOffset, btn.width, btn.height - yOffset);
        });

        // Draw Doors
        this.doors.forEach(door => {
            if (!door.isOpen) {
                ctx.fillStyle = '#8b4513'; // Brown door
                ctx.fillRect(door.x, door.y, door.width, door.height);
                ctx.strokeStyle = '#5c2e0b';
                ctx.strokeRect(door.x, door.y, door.width, door.height);
            } else {
                // Draw a faint outline to show where it was
                ctx.strokeStyle = 'rgba(139, 69, 19, 0.3)';
                ctx.strokeRect(door.x, door.y, door.width, door.height);
            }
        });

        // Draw Goal
        ctx.fillStyle = '#ffd700'; // Gold
        ctx.fillRect(this.goal.x, this.goal.y, this.goal.width, this.goal.height);
        ctx.fillStyle = '#000';
        ctx.font = '12px "Press Start 2P"';
        ctx.fillText("EXIT", this.goal.x + 5, this.goal.y + 40);
    }
}
