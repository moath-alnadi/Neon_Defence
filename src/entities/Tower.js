import { Projectile } from './Projectile.js';

export class Tower {
    constructor(x, y, type = 'blaster') {
        this.x = x;
        this.y = y;
        this.type = type;
        this.cooldown = 0;
        this.target = null;

        // Stats based on type
        if (type === 'blaster') {
            this.range = 150;
            this.damage = 20;
            this.fireRate = 0.5;
            this.color = '#0ff';
        } else if (type === 'sniper') {
            this.range = 300;
            this.damage = 100;
            this.fireRate = 2.0;
            this.color = '#f0f';
        } else if (type === 'slow') {
            this.range = 100;
            this.damage = 5;
            this.fireRate = 0.2;
            this.color = '#0f0';
        }
    }

    update(dt, enemies, projectiles) {
        this.cooldown -= dt;

        // Find target
        this.target = this.findTarget(enemies);

        if (this.target) {
            // Calculate rotation angle
            const dx = this.target.x - this.x;
            const dy = this.target.y - this.y;
            this.rotation = Math.atan2(dy, dx);

            if (this.cooldown <= 0) {
                this.shoot(projectiles);
                this.cooldown = this.fireRate;
            }
        }
    }

    findTarget(enemies) {
        let nearest = null;
        let minDist = Infinity;

        for (const enemy of enemies) {
            const dx = enemy.x - this.x;
            const dy = enemy.y - this.y;
            const dist = Math.hypot(dx, dy);

            if (dist <= this.range && dist < minDist) {
                minDist = dist;
                nearest = enemy;
            }
        }
        return nearest;
    }

    shoot(projectiles) {
        projectiles.push(new Projectile(this.x, this.y, this.target, this.type, this.damage));
    }

    draw(ctx) {
        ctx.save();
        ctx.translate(this.x, this.y);

        // Draw Base
        ctx.fillStyle = '#222';
        ctx.fillRect(-15, -15, 30, 30);
        ctx.strokeStyle = this.color;
        ctx.lineWidth = 2;
        ctx.strokeRect(-15, -15, 30, 30);

        // Rotate Turret
        if (this.rotation) {
            ctx.rotate(this.rotation);
        }

        // Draw Turret based on type
        ctx.fillStyle = this.color;
        ctx.shadowBlur = 15;
        ctx.shadowColor = this.color;

        if (this.type === 'blaster') {
            // Circle with barrel
            ctx.beginPath();
            ctx.arc(0, 0, 10, 0, Math.PI * 2);
            ctx.fill();
            ctx.fillRect(0, -4, 20, 8); // Barrel
        } else if (this.type === 'sniper') {
            // Triangle/Long barrel
            ctx.fillRect(0, -3, 30, 6); // Long barrel
            ctx.beginPath();
            ctx.moveTo(-10, -10);
            ctx.lineTo(10, 0);
            ctx.lineTo(-10, 10);
            ctx.fill();
        } else if (this.type === 'slow') {
            // Hexagon/Dish
            ctx.beginPath();
            for (let i = 0; i < 6; i++) {
                const angle = (i * Math.PI) / 3;
                ctx.lineTo(12 * Math.cos(angle), 12 * Math.sin(angle));
            }
            ctx.fill();
            // Pulse effect
            ctx.beginPath();
            ctx.arc(0, 0, 15, 0, Math.PI * 2);
            ctx.strokeStyle = this.color;
            ctx.lineWidth = 1;
            ctx.stroke();
        }

        ctx.shadowBlur = 0;
        ctx.restore();
    }
}
