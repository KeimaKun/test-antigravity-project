import { Maze } from '../js/game/maze.js';
import { Player } from '../js/game/player.js';
import { castRays } from '../js/engine/raycaster.js';

let failedTests = 0;

// Simple mock for browser document to avoid crashing player.js
global.document = {
    addEventListener: () => { }
};

function assert(condition, message) {
    if (!condition) {
        console.error(`❌ TEST FAILED: ${message}`);
        failedTests++;
    } else {
        console.log(`✅ ${message}`);
    }
}

console.log("Starting 3D Maze Logic Tests...\n");

try {
    // 1. Maze Generation Tests
    console.log("--- Maze Generation Tests ---");
    const maze = new Maze(21, 21);
    assert(maze.grid.length === 21, "Maze height should be 21");
    assert(maze.grid[0].length === 21, "Maze width should be 21");
    assert(maze.grid[maze.startY][maze.startX] === 0, "Start position should be open path (0)");
    assert(maze.grid[maze.exitY][maze.exitX] === 2, "Exit position should be exit block (2)");

    let zeroCount = 0;
    for (let y = 0; y < maze.height; y++) {
        for (let x = 0; x < maze.width; x++) {
            if (maze.grid[y][x] === 0) zeroCount++;
        }
    }
    assert(zeroCount > 20, "Maze should have at least 20 open path squares");

    // 2. Player Mechanics & Collision Tests
    console.log("\n--- Player Mechanics & Collision Tests ---");
    const player = new Player(1.5, 1.5);
    assert(player.x === 1.5 && player.y === 1.5, "Player coordinates initialized correctly");

    const testGrid = [
        [1, 1, 1, 1, 1],
        [1, 0, 0, 2, 1],
        [1, 1, 1, 1, 1]
    ];

    player.x = 1.5;
    player.y = 1.5;
    player.dirX = 1; // looking east
    player.dirY = 0;
    player.planeX = 0;
    player.planeY = 0.66;

    // Simulate pressing forward with delta time
    player.keys.forward = true;
    player.update(0.1, testGrid); // moveSpeed is 3, moves 0.3

    assert(player.x > 1.5, "Player moved East successfully into open space");
    assert(Math.abs(player.y - 1.5) < 0.01, "Player Y unchanged");

    // Test collision into wall
    player.x = 1.5;
    player.keys.forward = false;
    player.keys.left = true;

    player.dirX = -1; // Walk west into wall
    player.dirY = 0;
    player.keys.forward = true;
    player.keys.left = false;
    player.update(2.0, testGrid); // 2 seconds * 3 speed = 6 units! Should hit wall and correct to ~1.2

    assert(player.x > 1.0 && player.x < 1.5, `Player blocked by wall (x=${player.x.toFixed(2)})`);

    // Test win state
    player.keys.forward = false;
    player.x = 2.5;
    player.y = 1.5;
    player.dirX = 1;
    player.keys.forward = true;
    const hasWon = player.update(2.0, testGrid); // Walk into exit block at (3, 1)

    assert(hasWon === true, "Player correctly triggered win state by walking into exit");

    // 3. Raycaster Tests
    console.log("\n--- Raycaster Math Tests ---");
    player.x = 1.5;
    player.y = 1.5;
    player.dirX = 1; // looking east towards exit block (2) at x=3
    player.planeX = 0;
    player.planeY = 0.66;
    const rays = castRays(player, testGrid, 10);
    assert(rays.length === 10, "Raycaster generated correct number of rays");

    // The middle ray should hit the exit block
    const midRay = rays[5];
    assert(midRay.gridValue === 2, "Raycaster correctly identified the exit block value in distance");

} catch (e) {
    console.error("Test execution failed with exception:");
    console.error(e);
    failedTests++;
}

console.log("\n-----------------------------");
if (failedTests === 0) {
    console.log("🎉 ALL TESTS PASSED");
    process.exit(0);
} else {
    console.log(`❌ ${failedTests} TESTS FAILED`);
    process.exit(1);
}
