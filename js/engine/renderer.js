class Renderer {
    constructor(canvas, ctx) {
        this.ctx = ctx;
        this.width = canvas.width;
        this.height = canvas.height;
    }

    resize(width, height) {
        this.width = width;
        this.height = height;
    }

    render(rays) {
        // Clear screen with black ceiling and dark grey floor placeholder
        this.ctx.fillStyle = '#111';
        this.ctx.fillRect(0, 0, this.width, this.height / 2); // Ceiling

        this.ctx.fillStyle = '#222';
        this.ctx.fillRect(0, this.height / 2, this.width, this.height / 2); // Floor

        // Maximum render distance for fog/depth shading
        const maxDepth = 15;

        // Render strips based on rays
        for (let x = 0; x < rays.length; x++) {
            const ray = rays[x];

            // Calculate height of line to draw on screen
            const lineHeight = Math.floor(this.height / ray.distance);

            // Calculate start/end drawing coordinates
            let drawStart = -lineHeight / 2 + this.height / 2;
            if (drawStart < 0) drawStart = 0;

            let drawEnd = lineHeight / 2 + this.height / 2;
            if (drawEnd >= this.height) drawEnd = this.height - 1;

            // Fog / Depth Grayscale effect
            // 0 is fully visible (white/grey), 1 is invisible (black)
            let intensity = Math.min((ray.distance * 1.5) / maxDepth, 1.0);
            let fogFactor = 1.0 - intensity;

            // Base wall color, mapped via fogFactor
            let shade = Math.floor(220 * fogFactor); // Max white is 220

            // Give x and y sides different brightness
            if (ray.side === 1) {
                shade = Math.floor(shade * 0.7); // Darker on Y sides
            }

            if (ray.gridValue === 2) {
                // Exit block is tinted pale yellow/gold but still affected by fog
                this.ctx.fillStyle = `rgb(${Math.min(255, shade + 50)}, ${Math.min(255, shade + 50)}, ${shade})`;
            } else {
                this.ctx.fillStyle = `rgb(${shade}, ${shade}, ${shade})`;
            }

            // Draw column - 1px width
            this.ctx.fillRect(x, drawStart, 1, drawEnd - drawStart + 1);
        }
    }
}
