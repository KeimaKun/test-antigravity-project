// Global imports are provided by script tags in index.html

// Game Loop and Initialization
let lastTime = 0;
let canvas, ctx, renderer;
let gameRunning = false;
let gameWon = false;
let uiLayer;

let player;
let gameMaze;

function init() {
    canvas = document.getElementById('gameCanvas');
    ctx = canvas.getContext('2d', { alpha: false });
    uiLayer = document.getElementById('uiLayer');

    renderer = new Renderer(canvas, ctx);

    // Generate 21x21 maze
    gameMaze = new Maze(21, 21);

    // Place player at maze start (add 0.5 to center in block)
    player = new Player(gameMaze.startX + 0.5, gameMaze.startY + 0.5);

    window.addEventListener('resize', resizeCanvas);
    resizeCanvas(); // Set initial size

    // Pointer lock for mouse look
    document.addEventListener('click', () => {
        if (!gameRunning && !gameWon) {
            canvas.requestPointerLock();
        }
    });

    document.addEventListener('pointerlockchange', () => {
        if (document.pointerLockElement === canvas) {
            gameRunning = true;
            uiLayer.classList.add('hidden');
            lastTime = performance.now();
            requestAnimationFrame(gameLoop);
        } else {
            gameRunning = false;
            uiLayer.classList.remove('hidden');
            if (uiLayer.querySelector('p') && !gameWon) {
                uiLayer.querySelector('p').innerText = "Paused / Click to Resume";
            }
        }
    });
}

function resizeCanvas() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
    if (renderer) {
        renderer.resize(canvas.width, canvas.height);

        // Render one frame behind the pause screen to prevent black screen on load
        if (!gameRunning) {
            render();
        }
    }
}

function gameLoop(currentTime) {
    if (!gameRunning) return;

    const deltaTime = (currentTime - lastTime) / 1000;
    lastTime = currentTime;

    update(deltaTime);
    render();

    if (!gameWon) {
        requestAnimationFrame(gameLoop);
    }
}

function update(deltaTime) {
    const hasWon = player.update(deltaTime, gameMaze.grid);
    if (hasWon && !gameWon) {
        gameWon = true;
        gameRunning = false;
        if (document.exitPointerLock) {
            document.exitPointerLock();
        }

        uiLayer.querySelector('h1').innerText = "You Escaped!";
        uiLayer.querySelector('h1').style.color = "#aaffaa";
        uiLayer.querySelector('p').innerText = "Refresh to play another maze.";
        uiLayer.classList.remove('hidden');
    }
}

function render() {
    if (!player || !gameMaze) return;
    const rays = castRays(player, gameMaze.grid, canvas.width);
    renderer.render(rays);
}

window.addEventListener('load', init);
