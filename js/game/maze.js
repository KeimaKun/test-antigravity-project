class Maze {
    constructor(width, height) {
        // Ensure dimensions are odd
        this.width = width % 2 === 0 ? width + 1 : width;
        this.height = height % 2 === 0 ? height + 1 : height;
        this.grid = [];
        this.startX = 1;
        this.startY = 1;
        this.exitX = this.width - 2;
        this.exitY = this.height - 2;

        this.generate();
    }

    generate() {
        // Initialize with walls (1)
        for (let y = 0; y < this.height; y++) {
            this.grid[y] = [];
            for (let x = 0; x < this.width; x++) {
                this.grid[y][x] = 1;
            }
        }

        // Recursive backtracking algorithm
        const stack = [];
        const startNode = { x: this.startX, y: this.startY };
        this.grid[startNode.y][startNode.x] = 0; // Mark path
        stack.push(startNode);

        while (stack.length > 0) {
            const current = stack[stack.length - 1]; // peek top
            const neighbors = this.getUnvisitedNeighbors(current.x, current.y);

            if (neighbors.length === 0) {
                stack.pop();
            } else {
                // Pick random neighbor
                const next = neighbors[Math.floor(Math.random() * neighbors.length)];

                // Remove wall between current and next
                this.grid[(current.y + next.y) / 2][(current.x + next.x) / 2] = 0;
                // Mark next as path
                this.grid[next.y][next.x] = 0;

                stack.push(next);
            }
        }

        // Place exit block (2)
        this.grid[this.exitY][this.exitX] = 2;
    }

    getUnvisitedNeighbors(x, y) {
        const neighbors = [];
        // A neighbor is 2 blocks away to leave a wall between paths
        if (y > 2 && this.grid[y - 2][x] === 1) neighbors.push({ x: x, y: y - 2 }); // North
        if (y < this.height - 3 && this.grid[y + 2][x] === 1) neighbors.push({ x: x, y: y + 2 }); // South
        if (x > 2 && this.grid[y][x - 2] === 1) neighbors.push({ x: x - 2, y: y }); // West
        if (x < this.width - 3 && this.grid[y][x + 2] === 1) neighbors.push({ x: x + 2, y: y }); // East
        return neighbors;
    }
}
