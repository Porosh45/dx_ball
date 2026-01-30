const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

/* ===== Game State ===== */
let score = 0;
let level = 1;
let lives = 3;
let gameStarted = false;

/* ===== Paddle ===== */
const paddle = {
  width: 120,
  height: 15,
  x: canvas.width / 2 - 60,
  y: canvas.height - 30,
  speed: 8,
  dx: 0
};

/* ===== Ball ===== */
const ball = {
  x: 0,
  y: 0,
  radius: 8,
  dx: 0,
  dy: 0,
  speed: 4
};

// Initialize ball position on paddle
ball.x = paddle.x + paddle.width / 2;
ball.y = paddle.y - ball.radius;

/* ===== Bricks ===== */
const brickInfo = {
  rowCount: 5,
  columnCount: 9,
  width: 75,
  height: 20,
  padding: 10,
  offsetTop: 50,
  offsetLeft: 35,
  colors: ['#ff6b6b', '#feca57', '#48dbfb', '#1dd1a1', '#ee5a6f']
};

let bricks = [];

function createBricks() {
  bricks = [];
  for (let c = 0; c < brickInfo.columnCount; c++) {
    bricks[c] = [];
    for (let r = 0; r < brickInfo.rowCount; r++) {
      bricks[c][r] = {
        x: c * (brickInfo.width + brickInfo.padding) + brickInfo.offsetLeft,
        y: r * (brickInfo.height + brickInfo.padding) + brickInfo.offsetTop,
        status: 1,
        color: brickInfo.colors[r % brickInfo.colors.length]
      };
    }
  }
}

/* ===== Draw Bricks ===== */
function drawBricks() {
  for (let c = 0; c < brickInfo.columnCount; c++) {
    for (let r = 0; r < brickInfo.rowCount; r++) {
      const brick = bricks[c][r];
      if (brick.status === 1) {
        ctx.beginPath();
        ctx.rect(brick.x, brick.y, brickInfo.width, brickInfo.height);
        ctx.fillStyle = brick.color;
        ctx.fill();
        ctx.strokeStyle = '#000';
        ctx.lineWidth = 2;
        ctx.stroke();
        ctx.closePath();
      }
    }
  }
}

/* ===== Draw Paddle ===== */
function drawPaddle() {
  ctx.beginPath();
  ctx.rect(paddle.x, paddle.y, paddle.width, paddle.height);
  ctx.fillStyle = "#00ffcc";
  ctx.fill();
  ctx.closePath();
}

/* ===== Draw Ball ===== */
function drawBall() {
  ctx.beginPath();
  ctx.arc(ball.x, ball.y, ball.radius, 0, Math.PI * 2);
  ctx.fillStyle = "#ff4757";
  ctx.fill();
  ctx.closePath();
}

/* ===== Draw Score & Info ===== */
function drawInfo() {
  ctx.font = "18px Arial";
  ctx.fillStyle = "#fff";
  ctx.fillText(`Score: ${score}`, 10, 25);
  ctx.fillText(`Level: ${level}`, canvas.width / 2 - 30, 25);
  ctx.fillText(`Lives: ${lives}`, canvas.width - 80, 25);
  
  // Show start message
  if (!gameStarted) {
    ctx.font = "24px Arial";
    ctx.fillStyle = "#00ffcc";
    ctx.textAlign = "center";
    ctx.fillText("Press SPACE to Start", canvas.width / 2, canvas.height / 2 + 50);
    ctx.textAlign = "left";
  }
}

/* ===== Move Paddle ===== */
function movePaddle() {
  paddle.x += paddle.dx;

  if (paddle.x < 0) paddle.x = 0;
  if (paddle.x + paddle.width > canvas.width)
    paddle.x = canvas.width - paddle.width;
}

/* ===== Brick Collision Detection ===== */
function brickCollision() {
  for (let c = 0; c < brickInfo.columnCount; c++) {
    for (let r = 0; r < brickInfo.rowCount; r++) {
      const brick = bricks[c][r];
      if (brick.status === 1) {
        if (
          ball.x + ball.radius > brick.x &&
          ball.x - ball.radius < brick.x + brickInfo.width &&
          ball.y + ball.radius > brick.y &&
          ball.y - ball.radius < brick.y + brickInfo.height
        ) {
          ball.dy *= -1;
          brick.status = 0;
          score += 10;
          
          // Check if all bricks are destroyed
          checkLevelComplete();
          return; // Exit after collision to prevent multiple hits in one frame
        }
      }
    }
  }
}

/* ===== Check Level Complete ===== */
function checkLevelComplete() {
  let allBricksDestroyed = true;
  for (let col = 0; col < brickInfo.columnCount; col++) {
    for (let row = 0; row < brickInfo.rowCount; row++) {
      if (bricks[col][row].status === 1) {
        allBricksDestroyed = false;
        break;
      }
    }
    if (!allBricksDestroyed) break;
  }
  
  if (allBricksDestroyed) {
    level++;
    ball.speed += 0.5;
    resetLevel();
  }
}

/* ===== Reset Level ===== */
function resetLevel() {
  gameStarted = false;
  ball.dx = 0;
  ball.dy = 0;
  paddle.x = canvas.width / 2 - 60;
  createBricks();
}

/* ===== Move Ball ===== */
function moveBall() {
  // Keep ball on paddle if game hasn't started
  if (!gameStarted) {
    ball.x = paddle.x + paddle.width / 2;
    ball.y = paddle.y - ball.radius;
    return;
  }

  ball.x += ball.dx;
  ball.y += ball.dy;

  // Wall collision (left and right)
  if (ball.x + ball.radius > canvas.width || ball.x - ball.radius < 0) {
    ball.dx *= -1;
  }

  // Ceiling collision
  if (ball.y - ball.radius < 0) {
    ball.dy *= -1;
  }

  // Paddle collision
  if (
    ball.y + ball.radius > paddle.y &&
    ball.y - ball.radius < paddle.y + paddle.height &&
    ball.x > paddle.x &&
    ball.x < paddle.x + paddle.width
  ) {
    // Add angle variation based on where ball hits paddle
    const hitPos = (ball.x - paddle.x) / paddle.width;
    ball.dx = (hitPos - 0.5) * 10;
    ball.dy = -Math.abs(ball.dy); // Always bounce up
  }

  // Ball falls
  if (ball.y + ball.radius > canvas.height) {
    lives--;
    if (lives === 0) {
      alert(`Game Over! Final Score: ${score}`);
      document.location.reload();
    } else {
      gameStarted = false;
      ball.dx = 0;
      ball.dy = 0;
      paddle.x = canvas.width / 2 - 60;
    }
  }
}

/* ===== Keyboard Controls ===== */
document.addEventListener("keydown", (e) => {
  if (e.key === "ArrowRight" || e.key === "d" || e.key === "D") {
    paddle.dx = paddle.speed;
  }
  if (e.key === "ArrowLeft" || e.key === "a" || e.key === "A") {
    paddle.dx = -paddle.speed;
  }
  
  // Start game on SPACE press
  if (e.key === " " && !gameStarted) {
    gameStarted = true;
    ball.dx = ball.speed;
    ball.dy = -ball.speed;
  }
});

document.addEventListener("keyup", (e) => {
  if (e.key === "ArrowRight" || e.key === "ArrowLeft" || 
      e.key === "d" || e.key === "D" || e.key === "a" || e.key === "A") {
    paddle.dx = 0;
  }
});

/* ===== Game Loop ===== */
function update() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  drawBricks();
  drawPaddle();
  drawBall();
  drawInfo();

  movePaddle();
  moveBall();
  
  if (gameStarted) {
    brickCollision();
  }

  requestAnimationFrame(update);
}

// Initialize game
createBricks();
update();