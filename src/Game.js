import { Renderer } from './Renderer.js';
import { Enemy } from './entities/Enemy.js';
import { Tower } from './entities/Tower.js';
import { WaveManager } from './systems/WaveManager.js';
import { MapGenerator } from './systems/MapGenerator.js';

export class Game {
    constructor() {
        this.renderer = new Renderer('gameCanvas');
        this.waveManager = new WaveManager(this);
        this.mapGenerator = new MapGenerator(1200, 800, 40);

        this.lastTime = 0;
        this.isRunning = false;

        this.entities = [];
        this.towers = [];
        this.projectiles = [];
        this.particles = [];

        this.money = 100;
        this.lives = 20;

        // Define paths (array of arrays)
        this.paths = [[
            { x: 0, y: 100 }, // Start
            { x: 100, y: 100 },
            { x: 100, y: 300 },
            { x: 300, y: 300 },
            { x: 300, y: 140 },
            { x: 500, y: 140 },
            { x: 500, y: 420 },
            { x: 700, y: 420 },
            { x: 700, y: 220 },
            { x: 900, y: 220 } // End (Base)
        ]];

        // Input handling
        this.renderer.canvas.addEventListener('click', (e) => this.handleInput(e));

        this.selectedTowerType = 'blaster';
        this.selectedTowerCost = 50;
        this.setupUIInteractions();

        this.updateUI();

        // Auto-pause on level start
        this.isPaused = true;
        const pauseBtn = document.getElementById('pause-btn');
        if (pauseBtn) pauseBtn.innerText = "PLAY";
    }

    setupUIInteractions() {
        // Tower selection
        const buttons = document.querySelectorAll('.tower-btn');
        buttons.forEach(btn => {
            btn.addEventListener('click', () => {
                buttons.forEach(b => b.classList.remove('active'));
                btn.classList.add('active');
                this.selectedTowerType = btn.dataset.type;
                this.selectedTowerCost = parseInt(btn.dataset.cost);
            });
        });

        // Speed Control
        this.speedMultiplier = 1;
        const speedBtn = document.getElementById('speed-btn');
        if (speedBtn) {
            speedBtn.addEventListener('click', () => {
                if (this.speedMultiplier === 1) this.speedMultiplier = 2;
                else if (this.speedMultiplier === 2) this.speedMultiplier = 4;
                else this.speedMultiplier = 1;
                speedBtn.innerText = `SPEED: ${this.speedMultiplier}x`;
            });
        }

        // Pause Control
        this.isPaused = false;
        const pauseBtn = document.getElementById('pause-btn');
        if (pauseBtn) {
            pauseBtn.addEventListener('click', () => {
                this.isPaused = !this.isPaused;
                pauseBtn.innerText = this.isPaused ? "PLAY" : "PAUSE";
            });
        }

        // Next Wave
        const nextWaveBtn = document.getElementById('next-wave-btn');
        if (nextWaveBtn) {
            nextWaveBtn.addEventListener('click', () => {
                this.waveManager.skipWave();
            });
        }

        // Sell Mode
        this.isSelling = false;
        const sellBtn = document.getElementById('sell-btn');
        if (sellBtn) {
            sellBtn.addEventListener('click', () => {
                this.isSelling = !this.isSelling;
                if (this.isSelling) {
                    sellBtn.classList.add('active');
                    // Deselect towers and disable them
                    buttons.forEach(b => {
                        if (b.id === 'sell-btn') return;
                        b.classList.remove('active');
                        b.disabled = true;
                        b.style.opacity = '0.5';
                        b.style.cursor = 'not-allowed';
                    });
                    this.selectedTowerType = null;
                } else {
                    sellBtn.classList.remove('active');
                    // Re-enable buttons
                    buttons.forEach(b => {
                        if (b.id === 'sell-btn') return;
                        b.disabled = false;
                        b.style.opacity = '1';
                        b.style.cursor = 'pointer';
                    });
                    // Default back to blaster
                    this.selectedTowerType = 'blaster';
                    this.selectedTowerCost = 50;
                    buttons[0].classList.add('active');
                }
            });
        }
    }

    start() {
        this.isRunning = true;
        this.lastTime = performance.now();
        this.waveManager.startWave();
        requestAnimationFrame((time) => this.loop(time));
    }

    loop(currentTime) {
        if (!this.isRunning) return;

        let deltaTime = (currentTime - this.lastTime) / 1000;
        this.lastTime = currentTime;

        if (!this.isPaused) {
            // Clamp deltaTime to prevent huge jumps (e.g., max 0.1s)
            if (deltaTime > 0.1) deltaTime = 0.1;

            deltaTime *= this.speedMultiplier;

            this.update(deltaTime);
        }

        this.renderer.draw(this);

        requestAnimationFrame((time) => this.loop(time));
    }

    update(dt) {
        this.waveManager.update(dt);

        // Update Entities
        this.entities.forEach(entity => entity.update(dt));

        // Check for enemies reaching end
        for (let i = this.entities.length - 1; i >= 0; i--) {
            const entity = this.entities[i];
            if (!entity.active) {
                if (entity.health > 0) {
                    this.lives--;
                    this.updateUI();
                    if (this.lives <= 0) {
                        this.gameOver();
                    }
                } else {
                    this.money += 10; // Kill reward
                    this.updateUI();
                }
                this.entities.splice(i, 1);
            }
        }

        // Update Towers
        this.towers.forEach(tower => tower.update(dt, this.entities, this.projectiles));

        // Update Projectiles
        this.projectiles.forEach(proj => proj.update(dt, this.particles));
        this.projectiles = this.projectiles.filter(proj => proj.active);

        // Update Particles
        this.particles.forEach(p => p.update(dt));
        this.particles = this.particles.filter(p => p.active);
    }

    isPointOnPath(x, y) {
        const pathWidth = 20; // Half width tolerance

        for (const path of this.paths) {
            for (let i = 0; i < path.length - 1; i++) {
                const p1 = path[i];
                const p2 = path[i + 1];

                if (Math.abs(p1.y - p2.y) < 1) {
                    if (Math.abs(y - p1.y) < pathWidth) {
                        const minX = Math.min(p1.x, p2.x);
                        const maxX = Math.max(p1.x, p2.x);
                        if (x >= minX - pathWidth && x <= maxX + pathWidth) return true;
                    }
                }
                else if (Math.abs(p1.x - p2.x) < 1) {
                    if (Math.abs(x - p1.x) < pathWidth) {
                        const minY = Math.min(p1.y, p2.y);
                        const maxY = Math.max(p1.y, p2.y);
                        if (y >= minY - pathWidth && y <= maxY + pathWidth) return true;
                    }
                }
            }
        }
        return false;
    }

    handleInput(e) {
        if (!this.isRunning) return;
        // Allow interaction while paused (for selling/building)

        const rect = this.renderer.canvas.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;

        // Simple grid snapping (40x40)
        const gridSize = 40;
        const gridX = Math.floor(x / gridSize) * gridSize + gridSize / 2;
        const gridY = Math.floor(y / gridSize) * gridSize + gridSize / 2;

        // Handle Selling
        if (this.isSelling) {
            const towerIndex = this.towers.findIndex(t => t.x === gridX && t.y === gridY);
            if (towerIndex !== -1) {
                const tower = this.towers[towerIndex];
                // Refund 50%
                // We need to know original cost. Hack: infer from type or store it.
                // Tower class doesn't store cost. Let's infer.
                let cost = 50;
                if (tower.type === 'sniper') cost = 150;
                if (tower.type === 'slow') cost = 100;

                this.money += Math.floor(cost * 0.5);
                this.towers.splice(towerIndex, 1);
                this.updateUI();

                // Optional: Spawn particle
            }
            return;
        }

        // Check cost
        if (this.money < this.selectedTowerCost) return;
        if (!this.selectedTowerType) return; // No tower selected

        // Check if valid placement
        // 1. Not on existing tower
        const existing = this.towers.find(t => t.x === gridX && t.y === gridY);
        if (existing) return;

        // 2. Not on path
        if (this.isPointOnPath(gridX, gridY)) return;

        this.towers.push(new Tower(gridX, gridY, this.selectedTowerType));
        this.money -= this.selectedTowerCost;
        this.updateUI();
    }

    updateUI() {
        document.getElementById('money-display').innerText = this.money;
        document.getElementById('lives-display').innerText = this.lives;
        document.getElementById('wave-display').innerText = `L${this.waveManager.level} - W${this.waveManager.wave}`;
    }

    gameOver() {
        this.isRunning = false;
        document.getElementById('game-over-screen').style.display = 'flex';
    }

    loadLevel(level) {
        this.entities = [];
        this.projectiles = [];
        this.particles = [];
        this.towers = [];

        if (level === 1) {
            this.paths = [[
                { x: 0, y: 100 },
                { x: 100, y: 100 },
                { x: 100, y: 300 },
                { x: 300, y: 300 },
                { x: 300, y: 140 },
                { x: 500, y: 140 },
                { x: 500, y: 420 },
                { x: 700, y: 420 },
                { x: 700, y: 220 },
                { x: 900, y: 220 }
            ]];
        } else if (level === 2) {
            // Spiral path
            this.paths = [[
                { x: 0, y: 60 },
                { x: 780, y: 60 },
                { x: 780, y: 580 },
                { x: 60, y: 580 },
                { x: 60, y: 140 },
                { x: 700, y: 140 },
                { x: 700, y: 500 },
                { x: 140, y: 500 },
                { x: 140, y: 220 },
                { x: 620, y: 220 }
            ]];
        } else if (level === 3) {
            this.paths = [[
                { x: 0, y: 300 },
                { x: 220, y: 300 },
                { x: 220, y: 100 },
                { x: 420, y: 100 },
                { x: 420, y: 500 },
                { x: 620, y: 500 },
                { x: 620, y: 300 },
                { x: 820, y: 300 }
            ]];
        } else if (level === 4) {
            // Dual Entry - Merging
            this.paths = [
                // Path 1 (Top)
                [
                    { x: 0, y: 100 },
                    { x: 300, y: 100 },
                    { x: 300, y: 300 }, // Merge point
                    { x: 900, y: 300 }
                ],
                // Path 2 (Bottom)
                [
                    { x: 0, y: 500 },
                    { x: 300, y: 500 },
                    { x: 300, y: 300 }, // Merge point
                    { x: 900, y: 300 }
                ]
            ];
        } else if (level === 5) {
            // Level 5 - Converging
            this.paths = [
                // Path 1 (Top-ish)
                [
                    { x: 0, y: 220 },
                    { x: 420, y: 220 },
                    { x: 420, y: 380 }, // Merge point
                    { x: 900, y: 380 }
                ],
                // Path 2 (Bottom-ish)
                [
                    { x: 0, y: 540 },
                    { x: 420, y: 540 },
                    { x: 420, y: 380 }, // Merge point
                    { x: 900, y: 380 }
                ]
            ];
        } else {
            // Procedural Generation for Level 6+
            this.paths = this.mapGenerator.generateLevel(level);
        }

        this.updateUI();
    }
}
