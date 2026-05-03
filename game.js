class SnackDashGame {
    constructor() {
        this.canvas = document.getElementById('game-canvas');
        this.ctx = this.canvas.getContext('2d');
        
        // 游戏状态
        this.gameState = 'start'; // start, playing, gameover
        this.score = 0;
        this.gameTime = 0;
        this.level = 1;
        
        // 统计数据
        this.completedOrders = 0;
        this.wrongItems = 0;
        this.timeoutOrders = 0;
        
        // 玩家
        this.player = {
            x: 0,
            y: 0,
            width: 60,
            height: 80,
            speed: 8,
            color: '#ff6b6b'
        };
        
        // 初始化画布
        this.setupCanvas();
        
        // 输入状态
        this.keys = {
            left: false,
            right: false
        };
        
        // 食物类型
        this.foodTypes = [
            { name: '汉堡', icon: '🍔', color: '#f39c12' },
            { name: '可乐', icon: '🥤', color: '#e74c3c' },
            { name: '薯条', icon: '🍟', color: '#f1c40f' },
            { name: '披萨', icon: '🍕', color: '#e67e22' },
            { name: '热狗', icon: '🌭', color: '#d35400' },
            { name: '冰淇淋', icon: '🍦', color: '#9b59b6' },
            { name: '甜甜圈', icon: '🍩', color: '#e84393' },
            { name: '爆米花', icon: '🍿', color: '#f39c12' },
            { name: '炸鸡', icon: '🍗', color: '#e67e22' },
            { name: '蛋糕', icon: '🍰', color: '#fd79a8' }
        ];
        
        // 游戏对象
        this.foods = [];
        this.currentOrder = null;
        this.orderTimeLeft = 0;
        this.orderTimeTotal = 0;
        
        // 游戏参数
        this.foodSpawnInterval = 1000;
        this.foodSpeed = 2;
        this.orderTimeLimit = 15000; // 15秒
        
        // 时间跟踪
        this.lastFoodSpawnTime = 0;
        this.lastTime = 0;
        this.gameStartTime = 0;
        
        // 难度递增参数
        this.difficultyIncreaseInterval = 30000; // 每30秒增加难度
        this.lastDifficultyIncreaseTime = 0;
        
        // 绑定事件
        this.bindEvents();
        
        // 开始渲染循环
        this.animate();
    }
    
    setupCanvas() {
        this.canvas.width = 800;
        this.canvas.height = 500;
        this.player.x = this.canvas.width / 2 - this.player.width / 2;
        this.player.y = this.canvas.height - this.player.height - 20;
    }
    
    bindEvents() {
        // 键盘事件
        document.addEventListener('keydown', (e) => {
            if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') {
                this.keys.left = true;
            }
            if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') {
                this.keys.right = true;
            }
            if (e.key === ' ' && this.gameState !== 'playing') {
                this.startGame();
            }
        });
        
        document.addEventListener('keyup', (e) => {
            if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') {
                this.keys.left = false;
            }
            if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') {
                this.keys.right = false;
            }
        });
        
        // 按钮事件
        document.getElementById('start-button').addEventListener('click', () => {
            this.startGame();
        });
        
        document.getElementById('restart-button').addEventListener('click', () => {
            this.startGame();
        });
    }
    
    startGame() {
        this.gameState = 'playing';
        this.score = 0;
        this.gameTime = 0;
        this.level = 1;
        this.completedOrders = 0;
        this.wrongItems = 0;
        this.timeoutOrders = 0;
        
        this.foods = [];
        this.player.x = this.canvas.width / 2 - this.player.width / 2;
        
        // 重置游戏参数
        this.foodSpawnInterval = 1000;
        this.foodSpeed = 2;
        this.orderTimeLimit = 15000;
        
        // 生成第一个订单
        this.generateOrder();
        
        // 记录开始时间
        this.gameStartTime = Date.now();
        this.lastTime = this.gameStartTime;
        this.lastFoodSpawnTime = this.gameStartTime;
        this.lastDifficultyIncreaseTime = this.gameStartTime;
        
        // 隐藏开始/结束界面
        document.getElementById('start-screen').style.display = 'none';
        document.getElementById('game-over-screen').style.display = 'none';
        
        // 更新UI
        this.updateUI();
    }
    
    generateOrder() {
        // 随机生成1-3种食物的订单
        const orderItemCount = Math.floor(Math.random() * 3) + 1;
        const orderItems = {};
        
        for (let i = 0; i < orderItemCount; i++) {
            const foodType = this.foodTypes[Math.floor(Math.random() * this.foodTypes.length)];
            const quantity = Math.floor(Math.random() * 2) + 1; // 1-2个
            
            if (orderItems[foodType.name]) {
                orderItems[foodType.name].quantity += quantity;
            } else {
                orderItems[foodType.name] = {
                    food: foodType,
                    quantity: quantity,
                    collected: 0
                };
            }
        }
        
        this.currentOrder = Object.values(orderItems);
        this.orderTimeTotal = this.orderTimeLimit;
        this.orderTimeLeft = this.orderTimeLimit;
        
        // 更新订单显示
        this.updateOrderDisplay();
    }
    
    updateOrderDisplay() {
        const orderItemsContainer = document.getElementById('order-items');
        orderItemsContainer.innerHTML = '';
        
        if (!this.currentOrder || this.currentOrder.length === 0) {
            return;
        }
        
        this.currentOrder.forEach(item => {
            const orderItemElement = document.createElement('div');
            orderItemElement.className = 'order-item' + (item.collected >= item.quantity ? ' completed' : '');
            orderItemElement.innerHTML = `
                <span class="order-item-icon">${item.food.icon}</span>
                <span class="order-item-count">${item.collected}/${item.quantity}</span>
            `;
            orderItemsContainer.appendChild(orderItemElement);
        });
    }
    
    updateOrderTimerDisplay() {
        if (this.orderTimeTotal <= 0) return;
        
        const percentage = (this.orderTimeLeft / this.orderTimeTotal) * 100;
        const timerBar = document.getElementById('order-timer-bar');
        timerBar.style.width = `${percentage}%`;
        
        // 根据剩余时间改变颜色
        if (percentage > 60) {
            timerBar.style.background = '#51cf66';
        } else if (percentage > 30) {
            timerBar.style.background = '#ffd43b';
        } else {
            timerBar.style.background = '#ff6b6b';
        }
    }
    
    spawnFood() {
        // 决定生成正确食物还是干扰食物
        // 随着难度增加，干扰食物比例增加
        const correctFoodChance = Math.max(0.3, 0.6 - (this.level - 1) * 0.05);
        const isCorrectFood = Math.random() < correctFoodChance && this.currentOrder && this.currentOrder.length > 0;
        
        let foodType;
        
        if (isCorrectFood) {
            // 从订单中选择一个还未完成的食物
            const incompleteItems = this.currentOrder.filter(item => item.collected < item.quantity);
            if (incompleteItems.length > 0) {
                const randomItem = incompleteItems[Math.floor(Math.random() * incompleteItems.length)];
                foodType = randomItem.food;
            } else {
                // 如果订单已完成，生成随机食物
                foodType = this.foodTypes[Math.floor(Math.random() * this.foodTypes.length)];
            }
        } else {
            // 生成干扰食物（不在当前订单中的）
            if (this.currentOrder && this.currentOrder.length > 0) {
                const orderFoodNames = this.currentOrder.map(item => item.food.name);
                const distractorFoods = this.foodTypes.filter(food => !orderFoodNames.includes(food.name));
                
                if (distractorFoods.length > 0) {
                    foodType = distractorFoods[Math.floor(Math.random() * distractorFoods.length)];
                } else {
                    foodType = this.foodTypes[Math.floor(Math.random() * this.foodTypes.length)];
                }
            } else {
                foodType = this.foodTypes[Math.floor(Math.random() * this.foodTypes.length)];
            }
        }
        
        const food = {
            x: Math.random() * (this.canvas.width - 40) + 20,
            y: -40,
            width: 40,
            height: 40,
            speed: this.foodSpeed + Math.random() * 0.5,
            type: foodType,
            isCorrect: isCorrectFood
        };
        
        this.foods.push(food);
    }
    
    updatePlayer() {
        if (this.keys.left) {
            this.player.x -= this.player.speed;
        }
        if (this.keys.right) {
            this.player.x += this.player.speed;
        }
        
        // 边界检测
        if (this.player.x < 0) {
            this.player.x = 0;
        }
        if (this.player.x > this.canvas.width - this.player.width) {
            this.player.x = this.canvas.width - this.player.width;
        }
    }
    
    updateFoods(deltaTime) {
        for (let i = this.foods.length - 1; i >= 0; i--) {
            const food = this.foods[i];
            food.y += food.speed;
            
            // 碰撞检测
            if (this.checkCollision(this.player, food)) {
                this.collectFood(food);
                this.foods.splice(i, 1);
                continue;
            }
            
            // 超出屏幕
            if (food.y > this.canvas.height) {
                this.foods.splice(i, 1);
            }
        }
    }
    
    checkCollision(a, b) {
        return a.x < b.x + b.width &&
               a.x + a.width > b.x &&
               a.y < b.y + b.height &&
               a.y + a.height > b.y;
    }
    
    collectFood(food) {
        if (!this.currentOrder) {
            return;
        }
        
        // 检查食物是否在订单中
        const orderItem = this.currentOrder.find(item => 
            item.food.name === food.type.name && item.collected < item.quantity
        );
        
        if (orderItem) {
            // 收集正确的食物
            orderItem.collected++;
            this.score += 10;
            
            // 检查订单是否完成
            const orderComplete = this.currentOrder.every(item => item.collected >= item.quantity);
            if (orderComplete) {
                this.completeOrder();
            }
            
            this.updateOrderDisplay();
        } else {
            // 接错食物
            this.wrongItems++;
            this.score = Math.max(0, this.score - 5);
        }
        
        this.updateUI();
    }
    
    completeOrder() {
        this.completedOrders++;
        this.score += 50; // 完成订单额外奖励
        
        // 生成新订单
        this.generateOrder();
    }
    
    updateDifficulty(currentTime) {
        if (currentTime - this.lastDifficultyIncreaseTime >= this.difficultyIncreaseInterval) {
            this.level++;
            this.foodSpeed += 0.3;
            this.foodSpawnInterval = Math.max(400, this.foodSpawnInterval - 100);
            this.orderTimeLimit = Math.max(10000, this.orderTimeLimit - 1000);
            
            this.lastDifficultyIncreaseTime = currentTime;
            this.updateUI();
        }
    }
    
    updateUI() {
        document.getElementById('score-value').textContent = this.score;
        document.getElementById('level-value').textContent = this.level;
        
        // 更新游戏时间
        const minutes = Math.floor(this.gameTime / 60000);
        const seconds = Math.floor((this.gameTime % 60000) / 1000);
        document.getElementById('timer-value').textContent = 
            `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
    }
    
    gameOver() {
        this.gameState = 'gameover';
        
        // 更新游戏结束界面
        document.getElementById('final-score-value').textContent = this.score;
        document.getElementById('completed-orders').textContent = this.completedOrders;
        document.getElementById('wrong-items').textContent = this.wrongItems;
        document.getElementById('timeout-orders').textContent = this.timeoutOrders;
        
        // 显示游戏结束界面
        document.getElementById('game-over-screen').style.display = 'flex';
    }
    
    drawBackground() {
        // 渐变背景已经在CSS中设置
    }
    
    drawPlayer() {
        // 绘制玩家角色（一个简单的卡通人物）
        const ctx = this.ctx;
        const x = this.player.x;
        const y = this.player.y;
        const width = this.player.width;
        const height = this.player.height;
        
        // 身体
        ctx.fillStyle = '#3498db';
        ctx.fillRect(x + 10, y + 20, width - 20, height - 30);
        
        // 头部
        ctx.fillStyle = '#fdbcb4';
        ctx.beginPath();
        ctx.arc(x + width/2, y + 15, 15, 0, Math.PI * 2);
        ctx.fill();
        
        // 眼睛
        ctx.fillStyle = '#2c3e50';
        ctx.beginPath();
        ctx.arc(x + width/2 - 5, y + 12, 3, 0, Math.PI * 2);
        ctx.arc(x + width/2 + 5, y + 12, 3, 0, Math.PI * 2);
        ctx.fill();
        
        // 嘴巴
        ctx.strokeStyle = '#e74c3c';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(x + width/2, y + 15, 6, 0.1 * Math.PI, 0.9 * Math.PI);
        ctx.stroke();
        
        // 手（用来接食物的篮子）
        ctx.fillStyle = '#f39c12';
        ctx.beginPath();
        ctx.moveTo(x + 5, y + 40);
        ctx.lineTo(x + width - 5, y + 40);
        ctx.lineTo(x + width - 10, y + 60);
        ctx.lineTo(x + 10, y + 60);
        ctx.closePath();
        ctx.fill();
        
        // 篮子边框
        ctx.strokeStyle = '#e67e22';
        ctx.lineWidth = 2;
        ctx.stroke();
    }
    
    drawFoods() {
        this.foods.forEach(food => {
            const ctx = this.ctx;
            
            // 绘制食物背景
            ctx.fillStyle = 'rgba(255, 255, 255, 0.9)';
            ctx.beginPath();
            ctx.arc(food.x + food.width/2, food.y + food.height/2, food.width/2, 0, Math.PI * 2);
            ctx.fill();
            
            // 绘制食物图标
            ctx.font = '30px Arial';
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.fillText(food.type.icon, food.x + food.width/2, food.y + food.height/2);
        });
    }
    
    draw() {
        // 清空画布
        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
        
        if (this.gameState === 'playing') {
            // 绘制游戏元素
            this.drawPlayer();
            this.drawFoods();
        }
    }
    
    update(deltaTime, currentTime) {
        if (this.gameState !== 'playing') {
            return;
        }
        
        // 更新游戏时间
        this.gameTime += deltaTime;
        
        // 更新玩家
        this.updatePlayer();
        
        // 生成食物
        if (currentTime - this.lastFoodSpawnTime >= this.foodSpawnInterval) {
            this.spawnFood();
            this.lastFoodSpawnTime = currentTime;
        }
        
        // 更新食物
        this.updateFoods(deltaTime);
        
        // 更新订单倒计时
        if (this.currentOrder) {
            this.orderTimeLeft -= deltaTime;
            this.updateOrderTimerDisplay();
            
            // 检查订单是否超时
            if (this.orderTimeLeft <= 0) {
                // 立即将时间重置为合法正值，防止后续操作中时间仍为负值
                this.orderTimeLeft = this.orderTimeLimit;
                this.timeoutOrders++;
                this.score = Math.max(0, this.score - 20);
                this.generateOrder();
                this.updateUI();
            }
        }
        
        // 增加难度
        this.updateDifficulty(currentTime);
        
        // 检查游戏结束条件（可选：比如分数为负时结束）
        // 这里我们让游戏一直进行，直到玩家主动结束
    }
    
    animate() {
        const currentTime = Date.now();
        const deltaTime = this.lastTime ? currentTime - this.lastTime : 16;
        
        this.update(deltaTime, currentTime);
        this.draw();
        
        this.lastTime = currentTime;
        requestAnimationFrame(() => this.animate());
    }
}

// 游戏初始化
window.addEventListener('load', () => {
    new SnackDashGame();
});
