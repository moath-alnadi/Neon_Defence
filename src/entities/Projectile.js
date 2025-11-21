import { Particle } from './Particle.js';

export class Projectile {
    constructor(x, y, target, type = 'blaster', damage = 20) {
        this.x = x;
        this.y = y;
        this.target = target;
        this.type = type;
        this.damage = damage;
        this.speed = 400;
        this.active = true;
        this.radius = 3;
        this.color = '#ff0';

        if (type === 'sniper') {
            this.speed = 800;
            this.color = '#f0f';
        } else if (type === 'slow') {
            this.speed = 300;
            this.color = '#0f0';
        }
    }

    update(dt, particles) {
        if (!this.active) return;

        if (!this.target.active) {
            this.active = false;
            return;
        }

        const dx = this.target.x - this.x;
        const dy = this.target.y - this.y;
        const dist = Math.hypot(dx, dy);

        if (dist < 5) {
            this.hit(particles);
        } else {
            const moveX = (dx / dist) * this.speed * dt;
            const moveY = (dy / dist) * this.speed * dt;
            this.x += moveX;
            this.y += moveY;
        }
    }

    hit(particles) {
        this.active = false;
        this.target.health -= this.damage;

        // Hit effect
        for (let i = 0; i < 5; i++) {
            particles.push(new Particle(this.x, this.y, this.color, 100, 0.5));
        }

        if (this.target.health <= 0) {
            this.target.active = false;
            // Explosion effect
            for (let i = 0; i < 20; i++) {
                particles.push(new Particle(this.target.x, this.target.y, this.target.color, 200, 1.0));
            }
        }
    }

    draw(ctx) {
        if (!this.active) return;

        ctx.beginPath();
        ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
        ctx.fillStyle = this.color;
        ctx.shadowBlur = 5;
        ctx.shadowColor = this.color;
        ctx.fill();
        ctx.shadowBlur = 0;
        ctx.closePath();
    }
}
