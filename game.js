class Snake {
    constructor() {
        this.segments = [{x: 10, y: 10}];
        this.direction = {x: 1, y: 0};
        this.nextDirection = {x: 1, y: 0};
        this.growthLeft = 0;
    }

    update() {
        this.direction = {...this.nextDirection};
        const head = this.segments[0];
        const newHead = {
            x: head.x + this.direction.x,
            y: head.y + this.direction.y
        };
        this.segments.unshift(newHead);
        if (this.growthLeft > 0) {
            this.growthLeft--;
        } else {
            this.segments.pop();
        }
    }

    grow() {
        this.growthLeft += 2;
    }

    setDirection(direction) {
        const oppositeDirection = (
            (direction.x !== 0 && direction.x === -this.direction.x) ||
            (direction.y !== 0 && direction.y === -this.direction.y)
        );
        if (!oppositeDirection) {
            this.nextDirection = direction;
        }
    }

    checkCollision(width, height) {
        const head = this.segments[0];
        if (head.x < 0 || head.x >= width || head.y < 0 || head.y >= height) {
            return true;
        }
        return this.segments.slice(1).some(segment => 
            segment.x === head.x && segment.y === head.y
        );
    }
}

class Game {
    constructor() {
        this.canvas = document.getElementById('game-canvas');
        this.ctx = this.canvas.getContext('2d');
        this.gridSize = 20;
        this.width = this.canvas.width / this.gridSize;
        this.height = this.canvas.height / this.gridSize;
        
        this.snake = new Snake();
        this.food = this.generateFood();
        this.score = 0;
        this.gameOver = false;
        this.speed = 150;
        this.lastUpdate = 0;

        this.bindControls();
        this.gameLoop();
    }

    generateFood() {
        while (true) {
            const food = {
                x: Math.floor(Math.random() * this.width),
                y: Math.floor(Math.random() * this.height)
            };
            if (!this.snake.segments.some(segment => 
                segment.x === food.x && segment.y === food.y
            )) {
                return food;
            }
        }
    }

    bindControls() {
        document.addEventListener('keydown', (e) => {
            const directions = {
                'ArrowUp': {x: 0, y: -1},
                'ArrowDown': {x: 0, y: 1},
                'ArrowLeft': {x: -1, y: 0},
                'ArrowRight': {x: 1, y: 0}
            };
            if (directions[e.key]) {
                e.preventDefault();
                this.snake.setDirection(directions[e.key]);
            }
        });

        document.getElementById('restart-btn').addEventListener('click', () => {
            this.restart();
        });
    }

    update() {
        if (this.gameOver) return;

        this.snake.update();

        if (this.snake.checkCollision(this.width, this.height)) {
            this.handleGameOver();
            return;
        }

        const head = this.snake.segments[0];
        if (head.x === this.food.x && head.y === this.food.y) {
            this.score += 10;
            this.snake.grow();
            this.food = this.generateFood();
            this.updateScore();
            this.increaseSpeed();
        }
    }

    increaseSpeed() {
        this.speed = Math.max(50, 150 - Math.floor(this.score / 50) * 10);
    }

    draw() {
        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);

        // Draw snake
        this.ctx.fillStyle = '#2ecc71';
        this.snake.segments.forEach((segment, index) => {
            this.ctx.fillRect(
                segment.x * this.gridSize,
                segment.y * this.gridSize,
                this.gridSize - 1,
                this.gridSize - 1
            );
            if (index === 0) {
                // Draw eyes
                this.ctx.fillStyle = '#000';
                const eyeSize = 3;
                const eyeOffset = 4;
                const x = segment.x * this.gridSize;
                const y = segment.y * this.gridSize;
                
                if (this.snake.direction.x !== 0) {
                    this.ctx.fillRect(x + (this.snake.direction.x > 0 ? 12 : 2), y + eyeOffset, eyeSize, eyeSize);
                    this.ctx.fillRect(x + (this.snake.direction.x > 0 ? 12 : 2), y + this.gridSize - eyeOffset - eyeSize, eyeSize, eyeSize);
                } else {
                    this.ctx.fillRect(x + eyeOffset, y + (this.snake.direction.y > 0 ? 12 : 2), eyeSize, eyeSize);
                    this.ctx.fillRect(x + this.gridSize - eyeOffset - eyeSize, y + (this.snake.direction.y > 0 ? 12 : 2), eyeSize, eyeSize);
                }
                this.ctx.fillStyle = '#2ecc71';
            }
        });

        // Draw food
        this.ctx.fillStyle = '#e74c3c';
        this.ctx.beginPath();
        this.ctx.arc(
            this.food.x * this.gridSize + this.gridSize/2,
            this.food.y * this.gridSize + this.gridSize/2,
            this.gridSize/2 - 1,
            0,
            Math.PI * 2
        );
        this.ctx.fill();
    }

    updateScore() {
        document.getElementById('score').textContent = `Score: ${this.score}`;
    }

    handleGameOver() {
        this.gameOver = true;
        document.getElementById('game-over').style.display = 'block';
        document.getElementById('final-score').textContent = this.score;
    }

    restart() {
        this.snake = new Snake();
        this.food = this.generateFood();
        this.score = 0;
        this.gameOver = false;
        this.speed = 150;
        this.updateScore();
        document.getElementById('game-over').style.display = 'none';
    }

    gameLoop(timestamp) {
        if (timestamp - this.lastUpdate > this.speed) {
            this.update();
            this.draw();
            this.lastUpdate = timestamp;
        }
        requestAnimationFrame((timestamp) => this.gameLoop(timestamp));
    }
}

// Start the game when the page loads
window.onload = () => {
    new Game();
};