function castRays(player, mapGrid, screenWidth) {
    const rays = [];

    for (let x = 0; x < screenWidth; x++) {
        // Calculate ray position and direction for each column of the screen
        const cameraX = 2 * x / screenWidth - 1; // x-coordinate in camera space (-1 to 1)
        const rayDirX = player.dirX + player.planeX * cameraX;
        const rayDirY = player.dirY + player.planeY * cameraX;

        // Which box of the map we're in
        let mapX = Math.floor(player.x);
        let mapY = Math.floor(player.y);

        // Length of ray from current position to next x or y-side
        let sideDistX;
        let sideDistY;

        // Length of ray from one x or y-side to next x or y-side
        const deltaDistX = (rayDirX === 0) ? 1e30 : Math.abs(1 / rayDirX);
        const deltaDistY = (rayDirY === 0) ? 1e30 : Math.abs(1 / rayDirY);
        let perpWallDist;

        // Step direction (+1 or -1)
        let stepX;
        let stepY;

        let hit = 0; // Was there a wall hit?
        let side; // NS or EW wall hit? (0 or 1)

        // Calculate step and initial sideDist
        if (rayDirX < 0) {
            stepX = -1;
            sideDistX = (player.x - mapX) * deltaDistX;
        } else {
            stepX = 1;
            sideDistX = (mapX + 1.0 - player.x) * deltaDistX;
        }
        if (rayDirY < 0) {
            stepY = -1;
            sideDistY = (player.y - mapY) * deltaDistY;
        } else {
            stepY = 1;
            sideDistY = (mapY + 1.0 - player.y) * deltaDistY;
        }

        // Perform DDA (Digital Differential Analyzer)
        while (hit === 0) {
            // Jump to next map square (either x-direction or y-direction)
            if (sideDistX < sideDistY) {
                sideDistX += deltaDistX;
                mapX += stepX;
                side = 0;
            } else {
                sideDistY += deltaDistY;
                mapY += stepY;
                side = 1;
            }

            let gridVal = 0;
            // Check if ray went out of bounds (prevent infinite loops)
            if (mapY < 0 || mapY >= mapGrid.length || mapX < 0 || mapX >= mapGrid[0].length) {
                hit = 1;
                perpWallDist = 100; // Fake far distance
                gridVal = 1;
            }
            // Check if ray hit a wall block
            else if (mapGrid[mapY][mapX] > 0) {
                hit = 1;
                gridVal = mapGrid[mapY][mapX];
            }
        }

        // Calculate actual distance projected on camera direction (prevent fisheye)
        if (side === 0) {
            perpWallDist = (sideDistX - deltaDistX);
        } else {
            perpWallDist = (sideDistY - deltaDistY);
        }

        rays.push({
            distance: perpWallDist,
            side: side,
            mapX: mapX,
            mapY: mapY,
            gridValue: (mapY < 0 || mapY >= mapGrid.length || mapX < 0 || mapX >= mapGrid[0].length) ? 1 : mapGrid[mapY][mapX]
        });
    }

    return rays;
}
