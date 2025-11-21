export class Renderer {
    constructor(canvasId) {
        this.canvas = document.getElementById(canvasId);
        this.ctx = this.canvas.getContext('2d');
        // Set fixed resolution matching CSS
        this.canvas.width = 1200;
        this.canvas.height = 800;
        // No window resize listener needed for fixed game container
    }

    clear() {
        this.ctx.fillStyle = '#050505';
        this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);

        // Draw Grid
        this.ctx.strokeStyle = 'rgba(0, 255, 255, 0.05)';
        this.ctx.lineWidth = 1;
        const gridSize = 40;

        this.ctx.beginPath();
        for (let x = 0; x <= this.canvas.width; x += gridSize) {
            this.ctx.moveTo(x, 0);
            this.ctx.lineTo(x, this.canvas.height);
        }
        for (let y = 0; y <= this.canvas.height; y += gridSize) {
            this.ctx.moveTo(0, y);
            this.ctx.lineTo(this.canvas.width, y);
        }
        this.ctx.stroke();
        this.ctx.closePath();

        // Map borders handled by CSS now
    }

    drawBase(x, y) {
        this.ctx.fillStyle = '#00f';
        this.ctx.shadowBlur = 20;
        this.ctx.shadowColor = '#00f';
        this.ctx.fillRect(x - 20, y - 20, 40, 40);

        // "Castle" details
        this.ctx.fillStyle = '#fff';
        this.ctx.fillRect(x - 10, y - 10, 20, 20);
        this.ctx.shadowBlur = 0;
    }

    draw(gameState) {
        this.clear();

        // Draw Path (Debug)
        // Draw Paths (Debug)
        if (gameState.paths && gameState.paths.length > 0) {
            gameState.paths.forEach(path => {
                this.ctx.beginPath();
                this.ctx.moveTo(path[0].x, path[0].y);
                for (let i = 1; i < path.length; i++) {
                    this.ctx.lineTo(path[i].x, path[i].y);
                }
                this.ctx.strokeStyle = 'rgba(255, 255, 255, 0.1)';
                this.ctx.lineWidth = 40; // Match grid size
                this.ctx.lineCap = 'square';
                this.ctx.stroke();
                this.ctx.closePath();

                // Draw Base at the end
                const end = path[path.length - 1];
                this.drawBase(end.x, end.y);
            });
        }

        // Draw Entities
        gameState.entities.forEach(entity => entity.draw(this.ctx));

        // Draw Towers
        if (gameState.towers) {
            gameState.towers.forEach(tower => tower.draw(this.ctx));
        }

        // Draw Projectiles
        if (gameState.projectiles) {
            gameState.projectiles.forEach(proj => proj.draw(this.ctx));
        }

        // Draw Particles
        if (gameState.particles) {
            gameState.particles.forEach(p => p.draw(this.ctx));
        }
    }
}
