import { Enemy } from '../entities/Enemy.js';

export class WaveManager {
    constructor(game) {
        this.game = game;
        this.level = 1;
        this.wave = 1;
        this.enemiesRemaining = 0;
        this.spawnTimer = 0;
        this.spawnInterval = 1.0;
        this.waveInProgress = false;
        this.enemiesToSpawn = [];
    }

    startWave() {
        this.waveInProgress = true;
        const newEnemies = this.generateWave(this.wave, this.level);
        this.enemiesToSpawn = this.enemiesToSpawn.concat(newEnemies);
        this.enemiesRemaining += newEnemies.length;
        console.log(`Level ${this.level} Wave ${this.wave} started. Total enemies queued: ${this.enemiesToSpawn.length}`);
    }

    skipWave() {
        if (this.wave >= 5) return; // Max waves (hardcoded for now, or per level)

        if (!this.waveInProgress) {
            this.startWave();
        } else {
            // Force start next wave immediately
            this.wave++;
            this.game.updateUI(); // Update wave number display
            this.startWave();
        }
    }

    generateWave(waveNum, levelNum) {
        const enemies = [];
        // Difficulty scales with wave AND level
        const difficultyMultiplier = 1 + (levelNum - 1) * 0.5;
        const count = Math.floor((5 + waveNum * 1.5) * difficultyMultiplier);

        for (let i = 0; i < count; i++) {
            let type = 'basic';
            // Introduce tougher enemies earlier in higher levels
            if (waveNum >= 2 && i % 3 === 0) type = 'fast';
            if (waveNum >= 4 && i % 5 === 0) type = 'tank';
            if (waveNum % 5 === 0 && i === count - 1) type = 'boss';

            // Higher levels spawn tanks/bosses more often
            if (levelNum > 1 && i % 10 === 0) type = 'tank';
            if (levelNum > 2 && i % 20 === 0) type = 'boss';

            enemies.push({ type: type });
        }
        return enemies;
    }

    update(dt) {
        if (this.waveInProgress) {
            if (this.enemiesToSpawn.length > 0) {
                this.spawnTimer += dt;
                if (this.spawnTimer >= this.spawnInterval) {
                    this.spawnTimer = 0;
                    const enemyData = this.enemiesToSpawn.shift();

                    // Pick random path
                    const pathIndex = Math.floor(Math.random() * this.game.paths.length);
                    const path = this.game.paths[pathIndex];

                    this.game.entities.push(new Enemy(path, enemyData.type));
                }
            } else if (this.game.entities.length === 0) {
                this.waveComplete();
            }
        } else {
            // Waiting for next wave/level
            this.spawnTimer += dt;
            if (this.spawnTimer >= 0) {
                this.spawnTimer = 0;
                this.startWave();
            }
        }
    }

    waveComplete() {
        this.waveInProgress = false;
        this.wave++;
        this.game.money += 100 + (this.level * 50);
        this.game.updateUI();

        if (this.wave > 5) {
            this.levelComplete();
        }
        else {
            // Start next wave after delay (handled in update)
            this.spawnTimer = -5; // Negative value acts as delay before next wave
        }
    }

    levelComplete() {
        console.log(`Level ${this.level} Complete!`);
        this.level++;
        this.wave = 1; // Reset wave count for new level
        this.game.money += 500; // Level clear bonus

        // Trigger Game to load next level (new path, etc.)
        this.game.loadLevel(this.level);

        // Start next level after delay (handled in update)
        this.spawnTimer = -5; // Negative value acts as delay
    }
}
