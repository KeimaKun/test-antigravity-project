class Player {
    constructor(x, y) {
        this.x = x;
        this.y = y;
        this.dirX = -1;
        this.dirY = 0;
        this.planeX = 0;
        this.planeY = 0.66;

        this.moveSpeed = 3.0; // squares per second
        this.rotSpeed = 2.0; // radians per second (for keyboard fallback)
        this.mouseSensitivity = 0.002;

        this.keys = {
            forward: false,
            backward: false,
            left: false,
            right: false
        };

        this.setupInputs();
    }

    setupInputs() {
        document.addEventListener('keydown', (e) => {
            if (e.code === 'KeyW' || e.code === 'ArrowUp') this.keys.forward = true;
            if (e.code === 'KeyS' || e.code === 'ArrowDown') this.keys.backward = true;
            if (e.code === 'KeyA' || e.code === 'ArrowLeft') this.keys.left = true;
            if (e.code === 'KeyD' || e.code === 'ArrowRight') this.keys.right = true;
        });

        document.addEventListener('keyup', (e) => {
            if (e.code === 'KeyW' || e.code === 'ArrowUp') this.keys.forward = false;
            if (e.code === 'KeyS' || e.code === 'ArrowDown') this.keys.backward = false;
            if (e.code === 'KeyA' || e.code === 'ArrowLeft') this.keys.left = false;
            if (e.code === 'KeyD' || e.code === 'ArrowRight') this.keys.right = false;
        });

        document.addEventListener('mousemove', (e) => {
            if (document.pointerLockElement) {
                this.rotate(-e.movementX * this.mouseSensitivity);
            }
        });
    }

    rotate(angle) {
        // Both camera direction and camera plane must be rotated
        const oldDirX = this.dirX;
        this.dirX = this.dirX * Math.cos(angle) - this.dirY * Math.sin(angle);
        this.dirY = oldDirX * Math.sin(angle) + this.dirY * Math.cos(angle);

        const oldPlaneX = this.planeX;
        this.planeX = this.planeX * Math.cos(angle) - this.planeY * Math.sin(angle);
        this.planeY = oldPlaneX * Math.sin(angle) + this.planeY * Math.cos(angle);
    }

    update(deltaTime, mapGrid) {
        const moveStep = this.moveSpeed * deltaTime;

        let moveX = 0;
        let moveY = 0;

        // Move forward, backward, strafe left and right
        if (this.keys.forward) {
            moveX += this.dirX * moveStep;
            moveY += this.dirY * moveStep;
        }
        if (this.keys.backward) {
            moveX -= this.dirX * moveStep;
            moveY -= this.dirY * moveStep;
        }
        if (this.keys.right) {
            moveX += this.planeX * moveStep;
            moveY += this.planeY * moveStep;
        }
        if (this.keys.left) {
            moveX -= this.planeX * moveStep;
            moveY -= this.planeY * moveStep;
        }

        // Collision detection buffer
        const buffer = 0.2;

        // Solid wall is 1. Air is 0. Exit is 2.
        const isSolid = (x, y) => {
            const gridVal = mapGrid[Math.floor(y)][Math.floor(x)];
            return gridVal === 1; // we only block on normal walls
        };

        // Check X axis collision
        if (!isSolid(this.x + moveX + (moveX > 0 ? buffer : -buffer), this.y)) {
            this.x += moveX;
        }
        // Check Y axis collision
        if (!isSolid(this.x, this.y + moveY + (moveY > 0 ? buffer : -buffer))) {
            this.y += moveY;
        }

        // Check if we stepped onto the exit square
        const currentSquare = mapGrid[Math.floor(this.y)][Math.floor(this.x)];
        if (currentSquare === 2) {
            return true; // Return true for 'won'
        }
        return false;
    }
}
