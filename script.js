// 游戏变量
let canvas, ctx;
let snake = [];
let food = {};
let direction = 'right';
let newDirection = 'right';
let gameSpeed = 100; // 毫秒
let gridSize = 20;
let gameInterval;
let score = 0;
let highScore = localStorage.getItem('snakeHighScore') || 0;
let isPaused = false;
let gameOver = true;

// DOM 元素
const scoreElement = document.getElementById('score');
const highScoreElement = document.getElementById('highScore');
const startBtn = document.getElementById('startBtn');
const pauseBtn = document.getElementById('pauseBtn');
const restartBtn = document.getElementById('restartBtn');
const upBtn = document.getElementById('upBtn');
const downBtn = document.getElementById('downBtn');
const leftBtn = document.getElementById('leftBtn');
const rightBtn = document.getElementById('rightBtn');

// 初始化游戏
function init() {
    canvas = document.getElementById('gameCanvas');
    ctx = canvas.getContext('2d');
    
    // 设置高分
    highScoreElement.textContent = highScore;
    
    // 添加事件监听器
    document.addEventListener('keydown', handleKeyPress);
    startBtn.addEventListener('click', startGame);
    pauseBtn.addEventListener('click', togglePause);
    restartBtn.addEventListener('click', restartGame);
    
    // 移动设备控制
    upBtn.addEventListener('click', () => setDirection('up'));
    downBtn.addEventListener('click', () => setDirection('down'));
    leftBtn.addEventListener('click', () => setDirection('left'));
    rightBtn.addEventListener('click', () => setDirection('right'));
    
    // 绘制初始画面
    drawEmptyBoard();
}

// 开始游戏
function startGame() {
    if (gameOver) {
        resetGame();
        gameOver = false;
        gameInterval = setInterval(gameLoop, gameSpeed);
        startBtn.textContent = '游戏中';
        startBtn.disabled = true;
    }
}

// 重置游戏状态
function resetGame() {
    clearInterval(gameInterval);
    snake = [
        {x: 5 * gridSize, y: 5 * gridSize},
        {x: 4 * gridSize, y: 5 * gridSize},
        {x: 3 * gridSize, y: 5 * gridSize}
    ];
    direction = 'right';
    newDirection = 'right';
    score = 0;
    scoreElement.textContent = score;
    generateFood();
    isPaused = false;
    pauseBtn.textContent = '暂停';
}

// 暂停/继续游戏
function togglePause() {
    if (gameOver) return;
    
    isPaused = !isPaused;
    if (isPaused) {
        clearInterval(gameInterval);
        pauseBtn.textContent = '继续';
    } else {
        gameInterval = setInterval(gameLoop, gameSpeed);
        pauseBtn.textContent = '暂停';
    }
}

// 重新开始游戏
function restartGame() {
    gameOver = true;
    startBtn.disabled = false;
    startBtn.textContent = '开始游戏';
    resetGame();
    drawEmptyBoard();
}

// 游戏主循环
function gameLoop() {
    moveSnake();
    if (checkCollision()) {
        endGame();
        return;
    }
    checkFood();
    draw();
}

// 移动蛇
function moveSnake() {
    direction = newDirection;
    
    // 根据方向计算新的头部位置
    const head = {x: snake[0].x, y: snake[0].y};
    
    switch(direction) {
        case 'up':
            head.y -= gridSize;
            break;
        case 'down':
            head.y += gridSize;
            break;
        case 'left':
            head.x -= gridSize;
            break;
        case 'right':
            head.x += gridSize;
            break;
    }
    
    // 添加新头部
    snake.unshift(head);
    
    // 如果没有吃到食物，移除尾部
    if (head.x !== food.x || head.y !== food.y) {
        snake.pop();
    } else {
        // 吃到食物，生成新食物并增加分数
        generateFood();
        updateScore();
    }
}

// 检查碰撞
function checkCollision() {
    const head = snake[0];
    
    // 检查墙壁碰撞
    if (head.x < 0 || head.x >= canvas.width || head.y < 0 || head.y >= canvas.height) {
        return true;
    }
    
    // 检查自身碰撞（从第二个身体部分开始检查）
    for (let i = 1; i < snake.length; i++) {
        if (head.x === snake[i].x && head.y === snake[i].y) {
            return true;
        }
    }
    
    return false;
}

// 检查是否吃到食物
function checkFood() {
    const head = snake[0];
    if (head.x === food.x && head.y === food.y) {
        generateFood();
        updateScore();
    }
}

// 生成食物
function generateFood() {
    // 计算可能的食物位置（网格坐标）
    const maxX = canvas.width / gridSize;
    const maxY = canvas.height / gridSize;
    
    let foodX, foodY;
    let foodOnSnake;
    
    // 确保食物不会生成在蛇身上
    do {
        foodOnSnake = false;
        foodX = Math.floor(Math.random() * maxX) * gridSize;
        foodY = Math.floor(Math.random() * maxY) * gridSize;
        
        // 检查是否与蛇身重叠
        for (let segment of snake) {
            if (segment.x === foodX && segment.y === foodY) {
                foodOnSnake = true;
                break;
            }
        }
    } while (foodOnSnake);
    
    food = {x: foodX, y: foodY};
}

// 更新分数
function updateScore() {
    score++;
    scoreElement.textContent = score;
    
    // 更新最高分
    if (score > highScore) {
        highScore = score;
        highScoreElement.textContent = highScore;
        localStorage.setItem('snakeHighScore', highScore);
    }
}

// 游戏结束
function endGame() {
    clearInterval(gameInterval);
    gameOver = true;
    startBtn.disabled = false;
    startBtn.textContent = '开始游戏';
    
    // 绘制游戏结束信息
    ctx.fillStyle = 'rgba(0, 0, 0, 0.7)';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    
    ctx.fillStyle = 'white';
    ctx.font = '30px Arial';
    ctx.textAlign = 'center';
    ctx.fillText('游戏结束!', canvas.width / 2, canvas.height / 2 - 30);
    
    ctx.font = '20px Arial';
    ctx.fillText(`得分: ${score}`, canvas.width / 2, canvas.height / 2 + 10);
    ctx.fillText('按"重新开始"按钮再玩一次', canvas.width / 2, canvas.height / 2 + 40);
}

// 绘制游戏
function draw() {
    // 清除画布
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    
    // 绘制蛇
    ctx.fillStyle = '#4CAF50';
    for (let i = 0; i < snake.length; i++) {
        // 蛇头用不同颜色
        if (i === 0) {
            ctx.fillStyle = '#2E7D32';
        } else {
            ctx.fillStyle = '#4CAF50';
        }
        
        ctx.fillRect(snake[i].x, snake[i].y, gridSize, gridSize);
        
        // 添加边框使蛇身体部分更清晰
        ctx.strokeStyle = '#388E3C';
        ctx.strokeRect(snake[i].x, snake[i].y, gridSize, gridSize);
    }
    
    // 绘制食物
    ctx.fillStyle = '#e74c3c';
    ctx.beginPath();
    const radius = gridSize / 2;
    ctx.arc(food.x + radius, food.y + radius, radius, 0, Math.PI * 2);
    ctx.fill();
}

// 绘制空白游戏板
function drawEmptyBoard() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = 'rgba(0, 0, 0, 0.1)';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    
    ctx.fillStyle = '#333';
    ctx.font = '20px Arial';
    ctx.textAlign = 'center';
    ctx.fillText('按"开始游戏"按钮开始', canvas.width / 2, canvas.height / 2);
}

// 处理键盘按键
function handleKeyPress(e) {
    // 防止方向键滚动页面
    if([37, 38, 39, 40].indexOf(e.keyCode) > -1) {
        e.preventDefault();
    }
    
    // 设置方向
    switch(e.keyCode) {
        case 38: // 上箭头
            setDirection('up');
            break;
        case 40: // 下箭头
            setDirection('down');
            break;
        case 37: // 左箭头
            setDirection('left');
            break;
        case 39: // 右箭头
            setDirection('right');
            break;
        case 32: // 空格键
            if (gameOver) {
                startGame();
            } else {
                togglePause();
            }
            break;
    }
}

// 设置方向（防止180度转向）
function setDirection(newDir) {
    // 防止蛇直接掉头（180度转向）
    if (
        (direction === 'up' && newDir === 'down') ||
        (direction === 'down' && newDir === 'up') ||
        (direction === 'left' && newDir === 'right') ||
        (direction === 'right' && newDir === 'left')
    ) {
        return;
    }
    
    newDirection = newDir;
}

// 当页面加载完成时初始化游戏
window.onload = init;