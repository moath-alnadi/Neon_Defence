export class MapGenerator {
    constructor(width, height, gridSize) {
        this.width = width;
        this.height = height;
        this.gridSize = gridSize;
        this.cols = Math.floor(width / gridSize);
        this.rows = Math.floor(height / gridSize);
    }

    generateLevel(level) {
        // Determine number of paths
        let numPaths = 1;
        if (level > 10) numPaths = 2;
        if (level > 20) numPaths = 3;

        const paths = [];
        // Target is always on the right side
        const destCol = this.cols - 2;
        const destRow = Math.floor(this.rows / 2);
        const destX = destCol * this.gridSize + this.gridSize / 2;
        const destY = destRow * this.gridSize + this.gridSize / 2;
        const destination = { x: destX, y: destY };

        for (let i = 0; i < numPaths; i++) {
            paths.push(this.generateWaypointPath(destination));
        }

        return paths;
    }

    generateWaypointPath(destination) {
        const path = [];

        // 1. Start Point (Left Edge)
        const startRow = Math.floor(Math.random() * (this.rows - 4)) + 2;
        const startX = 0;
        const startY = startRow * this.gridSize + this.gridSize / 2;

        path.push({ x: startX, y: startY });

        // 2. Generate Waypoints
        // Divide the space between start and end into N columns
        const numWaypoints = 3 + Math.floor(Math.random() * 3); // 3 to 5 waypoints
        const destCol = Math.floor(destination.x / this.gridSize);
        const colStep = Math.floor(destCol / (numWaypoints + 1));

        let currentX = startX;
        let currentY = startY;
        let currentCol = 0;

        for (let i = 1; i <= numWaypoints; i++) {
            // Target column for this waypoint
            const targetCol = i * colStep + Math.floor(Math.random() * 2); // Add small jitter

            // Target row (random)
            const targetRow = Math.floor(Math.random() * (this.rows - 4)) + 2;

            const nextX = targetCol * this.gridSize + this.gridSize / 2;
            const nextY = targetRow * this.gridSize + this.gridSize / 2;

            // Move Horizontally first, then Vertically (or vice versa)
            // Randomize the "elbow" direction
            if (Math.random() < 0.5) {
                // Horizontal then Vertical
                path.push({ x: nextX, y: currentY }); // Corner
                path.push({ x: nextX, y: nextY });    // Waypoint
            } else {
                // Vertical then Horizontal
                // BUT we can't move vertical first if we are at x=0? 
                // Actually we can, but it looks better to move out first.
                // Let's force Horizontal first if at start
                if (currentX === 0) {
                    path.push({ x: nextX, y: currentY });
                    path.push({ x: nextX, y: nextY });
                } else {
                    path.push({ x: currentX, y: nextY }); // Corner
                    path.push({ x: nextX, y: nextY });    // Waypoint
                }
            }

            currentX = nextX;
            currentY = nextY;
        }

        // 3. Connect to Destination
        // Horizontal then Vertical to ensure we hit the exact point
        path.push({ x: destination.x, y: currentY }); // Align X
        path.push({ x: destination.x, y: destination.y }); // Align Y

        return this.simplifyPath(path);
    }

    simplifyPath(path) {
        if (path.length < 3) return path;

        const simplified = [path[0]];

        for (let i = 1; i < path.length - 1; i++) {
            const prev = simplified[simplified.length - 1];
            const curr = path[i];
            const next = path[i + 1];

            // Filter out duplicate points
            if (curr.x === prev.x && curr.y === prev.y) continue;

            // Check collinearity
            // Vertical
            if (prev.x === curr.x && curr.x === next.x) {
                continue;
            }
            // Horizontal
            if (prev.y === curr.y && curr.y === next.y) {
                continue;
            }

            simplified.push(curr);
        }

        // Add last point if distinct
        const last = path[path.length - 1];
        const prev = simplified[simplified.length - 1];
        if (last.x !== prev.x || last.y !== prev.y) {
            simplified.push(last);
        }

        return simplified;
    }
}
