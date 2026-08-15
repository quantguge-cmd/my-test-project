class Player {
    constructor(x, y) {
        this.startX = x;
        this.startY = y;

        this.x = x;
        this.y = y;
        this.width = 32;
        this.height = 32;

        this.vx = 0;
        this.vy = 0;

        // Physics constants (Retro Mario style)
        this.gravity = 0.4;
        this.maxFallSpeed = 12;
        this.maxSpeed = 4;
        this.accel = 0.5;
        this.friction = 0.3; // on ground
        this.airFriction = 0.1; // in air

        this.jumpForce = -9;
        this.jumpHoldForce = -0.3;
        this.jumpHoldFrames = 0;
        this.maxJumpHoldFrames = 15;

        this.isGrounded = false;

        this.color = '#e52521'; // Mario Red
    }

    reset() {
        this.x = this.startX;
        this.y = this.startY;
        this.vx = 0;
        this.vy = 0;
        this.isGrounded = false;
        this.jumpHoldFrames = 0;
    }

    update(inputManager, level, ghosts) {
        // Horizontal Movement
        let frictionToApply = this.isGrounded ? this.friction : this.airFriction;

        if (inputManager.isPressed('left')) {
            this.vx -= this.accel;
        } else if (inputManager.isPressed('right')) {
            this.vx += this.accel;
        } else {
            // Apply friction
            if (this.vx > 0) {
                this.vx -= frictionToApply;
                if (this.vx < 0) this.vx = 0;
            } else if (this.vx < 0) {
                this.vx += frictionToApply;
                if (this.vx > 0) this.vx = 0;
            }
        }

        // Cap horizontal speed
        if (this.vx > this.maxSpeed) this.vx = this.maxSpeed;
        if (this.vx < -this.maxSpeed) this.vx = -this.maxSpeed;

        // Jump logic
        if (inputManager.justPressed('jump') && this.isGrounded) {
            this.vy = this.jumpForce;
            this.isGrounded = false;
            this.jumpHoldFrames = 1;
        } else if (inputManager.isPressed('jump') && this.jumpHoldFrames > 0) {
            // Variable jump height
            this.vy += this.jumpHoldForce;
            this.jumpHoldFrames++;
            if (this.jumpHoldFrames > this.maxJumpHoldFrames) {
                this.jumpHoldFrames = 0;
            }
        } else {
            this.jumpHoldFrames = 0;
        }

        // Apply Gravity
        this.vy += this.gravity;
        if (this.vy > this.maxFallSpeed) this.vy = this.maxFallSpeed;

        // X Collision
        this.x += this.vx;
        this.handleCollisions(level, ghosts, 'x');

        // Y Collision
        this.y += this.vy;
        this.isGrounded = false; // Reset before checking
        this.handleCollisions(level, ghosts, 'y');

        // Prevent falling out of screen bounds horizontally
        if (this.x < 0) {
            this.x = 0;
            this.vx = 0;
        } else if (this.x + this.width > 800) {
            this.x = 800 - this.width;
            this.vx = 0;
        }

        // Pit death handling is normally in Game loop, but we can clamp bottom for safety if needed
        // We'll let Game loop handle pit deaths
    }

    handleCollisions(level, ghosts, axis) {
        let collidables = [...level.platforms];

        // Add active doors to collidables
        level.doors.forEach(door => {
            if (!door.isOpen) {
                collidables.push(door);
            }
        });

        // Add ghosts to collidables
        collidables = collidables.concat(ghosts);

        for (let obj of collidables) {
            if (this.checkAABB(this, obj)) {
                if (axis === 'x') {
                    if (this.vx > 0) {
                        this.x = obj.x - this.width;
                    } else if (this.vx < 0) {
                        this.x = obj.x + obj.width;
                    }
                    this.vx = 0;
                } else if (axis === 'y') {
                    if (this.vy > 0) {
                        this.y = obj.y - this.height;
                        this.isGrounded = true;
                    } else if (this.vy < 0) {
                        this.y = obj.y + obj.height;
                    }
                    this.vy = 0;
                }
            }
        }
    }

    checkAABB(rect1, rect2) {
        return rect1.x < rect2.x + rect2.width &&
               rect1.x + rect1.width > rect2.x &&
               rect1.y < rect2.y + rect2.height &&
               rect1.y + rect1.height > rect2.y;
    }

    render(ctx) {
        ctx.fillStyle = this.color;
        ctx.fillRect(this.x, this.y, this.width, this.height);

        // Add some detail to look like a character (eyes)
        ctx.fillStyle = 'white';
        let facingRight = this.vx >= 0;
        let eyeOffsetX = facingRight ? 20 : 4;
        ctx.fillRect(this.x + eyeOffsetX, this.y + 8, 8, 8);
        ctx.fillStyle = 'black';
        ctx.fillRect(this.x + eyeOffsetX + (facingRight ? 4 : 0), this.y + 8 + 2, 4, 4);
    }
}
