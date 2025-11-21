export class Enemy {
    constructor(path, type = 'basic') {
        this.path = path;
        this.type = type;
        this.pathIndex = 0;
        this.x = path[0].x;
        this.y = path[0].y;
        this.active = true;

        // Stats based on type
        if (type === 'basic') {
            this.speed = 100;
            this.maxHealth = 100;
            this.radius = 10;
            this.color = '#f00';
        } else if (type === 'fast') {
            this.speed = 180;
            this.maxHealth = 50;
            this.radius = 8;
            this.color = '#ff0';
        } else if (type === 'tank') {
            this.speed = 60;
            this.maxHealth = 400;
            this.radius = 15;
            this.color = '#f0f';
        } else if (type === 'boss') {
            this.speed = 40;
            this.maxHealth = 2000;
            this.radius = 25;
            this.color = '#fff';
        }

        this.health = this.maxHealth;
    }

    update(dt) {
        if (!this.active) return;

        let distanceToMove = this.speed * dt;

        while (distanceToMove > 0) {
            const target = this.path[this.pathIndex + 1];
            if (!target) {
                this.active = false; // Reached end
                return;
            }

            const dx = target.x - this.x;
            const dy = target.y - this.y;
            const dist = Math.hypot(dx, dy);

            if (dist <= distanceToMove) {
                // Reached target, snap to it and continue
                this.x = target.x;
                this.y = target.y;
                distanceToMove -= dist;
                this.pathIndex++;
            } else {
                // Move towards target
                const moveX = (dx / dist) * distanceToMove;
                const moveY = (dy / dist) * distanceToMove;
                this.x += moveX;
                this.y += moveY;
                distanceToMove = 0;
            }
        }
    }

    draw(ctx) {
        if (!this.active) return;

        ctx.save();
        ctx.translate(this.x, this.y);

        // Rotate towards next point (optional, but looks nice)
        // For now just shapes

        ctx.fillStyle = this.color;
        ctx.shadowBlur = 10;
        ctx.shadowColor = this.color;

        if (this.type === 'basic') {
            // Circle
            ctx.beginPath();
            ctx.arc(0, 0, this.radius, 0, Math.PI * 2);
            ctx.fill();
        } else if (this.type === 'fast') {
            // Triangle pointing forward
            ctx.beginPath();
            ctx.moveTo(this.radius, 0);
            ctx.lineTo(-this.radius, this.radius);
            ctx.lineTo(-this.radius, -this.radius);
            ctx.fill();
        } else if (this.type === 'tank') {
            // Square
            ctx.fillRect(-this.radius, -this.radius, this.radius * 2, this.radius * 2);
        } else if (this.type === 'boss') {
            // Star or Spiky
            ctx.beginPath();
            for (let i = 0; i < 8; i++) {
                const angle = (i * Math.PI) / 4;
                const r = i % 2 === 0 ? this.radius : this.radius / 2;
                ctx.lineTo(r * Math.cos(angle), r * Math.sin(angle));
            }
            ctx.fill();
        }

        ctx.shadowBlur = 0;
        ctx.restore();

        // Health bar
        const hpPercent = this.health / this.maxHealth;
        ctx.fillStyle = '#333';
        ctx.fillRect(this.x - 10, this.y - 20, 20, 4);
        ctx.fillStyle = '#0f0';
        ctx.fillRect(this.x - 10, this.y - 20, 20 * hpPercent, 4);
    }
}
