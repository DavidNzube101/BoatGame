// Game variables
const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');
const scoreElement = document.getElementById('scoreValue');
const finalScoreElement = document.getElementById('finalScore');
const gameOverScreen = document.getElementById('gameOver');
const restartButton = document.getElementById('restartButton');

// Game state
let gameRunning = true;
let score = 0;
let animationId;

// Boat properties
const boat = {
    x: canvas.width / 2 - 25,
    y: canvas.height - 60,
    width: 50,
    height: 40,
    speed: 5,
    color: '#3498db'
};

// Obstacles array
let obstacles = [];

// Control keys
const keys = {
    ArrowLeft: false,
    ArrowRight: false,
    ArrowUp: false,
    ArrowDown: false
};

// Event listeners for keyboard controls
window.addEventListener('keydown', (e) => {
    if (e.key in keys) {
        keys[e.key] = true;
    }
});

window.addEventListener('keyup', (e) => {
    if (e.key in keys) {
        keys[e.key] = false;
    }
});

// Restart button event listener
restartButton.addEventListener('click', resetGame);

// Create a new obstacle
function createObstacle() {
    const width = Math.random() * 40 + 20; // Random width between 20-60
    const obstacle = {
        x: Math.random() * (canvas.width - width),
        y: -40,
        width: width,
        height: 30,
        speed: Math.random() * 3 + 2, // Random speed between 2-5
        color: '#e74c3c'
    };
    obstacles.push(obstacle);
}

// Reset game state
function resetGame() {
    gameRunning = true;
    score = 0;
    boat.x = canvas.width / 2 - 25;
    boat.y = canvas.height - 60;
    obstacles = [];
    scoreElement.textContent = '0';
    gameOverScreen.classList.add('hidden');
    gameLoop();
}

// Check collision between two objects
function checkCollision(obj1, obj2) {
    return obj1.x < obj2.x + obj2.width &&
           obj1.x + obj1.width > obj2.x &&
           obj1.y < obj2.y + obj2.height &&
           obj1.y + obj1.height > obj2.y;
}

// Draw the boat
function drawBoat() {
    ctx.fillStyle = boat.color;
    // Draw boat body
    ctx.beginPath();
    ctx.moveTo(boat.x, boat.y + boat.height);
    ctx.lineTo(boat.x + boat.width, boat.y + boat.height);
    ctx.lineTo(boat.x + boat.width * 0.8, boat.y);
    ctx.lineTo(boat.x + boat.width * 0.2, boat.y);
    ctx.closePath();
    ctx.fill();
    
    // Draw mast
    ctx.fillStyle = '#f1c40f';
    ctx.fillRect(boat.x + boat.width/2 - 2, boat.y - 15, 4, 15);
    
    // Draw sail
    ctx.fillStyle = '#ecf0f1';
    ctx.beginPath();
    ctx.moveTo(boat.x + boat.width/2, boat.y - 15);
    ctx.lineTo(boat.x + boat.width * 0.7, boat.y - 5);
    ctx.lineTo(boat.x + boat.width * 0.7, boat.y + 10);
    ctx.closePath();
    ctx.fill();
}

// Draw obstacles
function drawObstacles() {
    for (let obstacle of obstacles) {
        ctx.fillStyle = obstacle.color;
        ctx.fillRect(obstacle.x, obstacle.y, obstacle.width, obstacle.height);
        
        // Draw rock details
        ctx.fillStyle = '#c0392b';
        ctx.beginPath();
        ctx.arc(
            obstacle.x + obstacle.width/2, 
            obstacle.y + obstacle.height/2, 
            obstacle.width/4, 
            0, 
            Math.PI * 2
        );
        ctx.fill();
    }
}

// Draw ocean background
function drawOcean() {
    // Draw water
    ctx.fillStyle = '#1e88e5';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    
    // Draw water waves
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.3)';
    ctx.lineWidth = 1;
    for (let i = 0; i < canvas.height; i += 20) {
        for (let j = 0; j < canvas.width; j += 20) {
            ctx.beginPath();
            ctx.moveTo(j, i + 10);
            ctx.bezierCurveTo(j + 5, i, j + 15, i, j + 20, i + 10);
            ctx.stroke();
        }
    }
}

// Update game state
function update() {
    if (!gameRunning) return;
    
    // Move boat based on keys pressed
    if (keys.ArrowLeft && boat.x > 0) {
        boat.x -= boat.speed;
    }
    if (keys.ArrowRight && boat.x < canvas.width - boat.width) {
        boat.x += boat.speed;
    }
    if (keys.ArrowUp && boat.y > canvas.height / 2) {
        boat.y -= boat.speed;
    }
    if (keys.ArrowDown && boat.y < canvas.height - boat.height) {
        boat.y += boat.speed;
    }
    
    // Update obstacles
    for (let i = obstacles.length - 1; i >= 0; i--) {
        obstacles[i].y += obstacles[i].speed;
        
        // Remove obstacles that are off screen
        if (obstacles[i].y > canvas.height) {
            obstacles.splice(i, 1);
            score += 10; // Increase score when obstacle passes
            scoreElement.textContent = score;
        }
        
        // Check for collisions
        if (checkCollision(boat, obstacles[i])) {
            gameOver();
        }
    }
    
    // Randomly create new obstacles
    if (Math.random() < 0.03) {
        createObstacle();
    }
}

// Draw everything
function draw() {
    // Clear canvas
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    
    // Draw background
    drawOcean();
    
    // Draw game objects
    drawObstacles();
    drawBoat();
}

// Game over function
function gameOver() {
    gameRunning = false;
    finalScoreElement.textContent = score;
    gameOverScreen.classList.remove('hidden');
    cancelAnimationFrame(animationId);
}

// Main game loop
function gameLoop() {
    if (!gameRunning) return;
    
    update();
    draw();
    
    animationId = requestAnimationFrame(gameLoop);
}

// Start the game
resetGame();