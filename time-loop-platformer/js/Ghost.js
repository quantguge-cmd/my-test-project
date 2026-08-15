class GhostRecord {
    constructor() {
        this.frames = []; // Array of {x, y, width, height}
    }

    addFrame(state) {
        this.frames.push({
            x: state.x,
            y: state.y,
            width: state.width,
            height: state.height
        });
    }

    getFrame(frameIndex) {
        if (frameIndex < this.frames.length) {
            return this.frames[frameIndex];
        }
        // If out of bounds (should not happen within 10s if logic is tied strictly to time loop), return last frame
        return this.frames.length > 0 ? this.frames[this.frames.length - 1] : null;
    }
}

class Ghost {
    constructor(record) {
        this.record = record;
        this.currentFrame = 0;

        // Initial state
        let firstFrame = this.record.getFrame(0);
        if (firstFrame) {
            this.x = firstFrame.x;
            this.y = firstFrame.y;
            this.width = firstFrame.width;
            this.height = firstFrame.height;
        } else {
            this.x = 0;
            this.y = 0;
            this.width = 32;
            this.height = 32;
        }

        // We track velocity conceptually for collision response if needed,
        // but ghosts are kinematic (driven by record).
        this.vx = 0;
        this.vy = 0;
    }

    update() {
        let frameData = this.record.getFrame(this.currentFrame);
        if (frameData) {
            // Update pos based on record
            this.vx = frameData.x - this.x;
            this.vy = frameData.y - this.y;

            this.x = frameData.x;
            this.y = frameData.y;
        }
        this.currentFrame++;
    }

    render(ctx) {
        ctx.fillStyle = 'rgba(100, 200, 255, 0.5)'; // Semi-transparent blue
        ctx.fillRect(this.x, this.y, this.width, this.height);

        // Outline
        ctx.strokeStyle = 'rgba(100, 200, 255, 0.8)';
        ctx.lineWidth = 2;
        ctx.strokeRect(this.x, this.y, this.width, this.height);
    }
}
