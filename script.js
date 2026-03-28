class ScratchGame {
    constructor() {
        this.score = 0;
        this.currentLevel = 1;
        this.isScratching = false;
        this.coinFound = false;
        this.gameActive = false;
        
        // 遊戲照片陣列
        this.photos = [
            'https://picsum.photos/seed/game1/600/400.jpg',
            'https://picsum.photos/seed/game2/600/400.jpg',
            'https://picsum.photos/seed/game3/600/400.jpg',
            'https://picsum.photos/seed/game4/600/400.jpg',
            'https://picsum.photos/seed/game5/600/400.jpg',
            'https://picsum.photos/seed/game6/600/400.jpg',
            'https://picsum.photos/seed/game7/600/400.jpg',
            'https://picsum.photos/seed/game8/600/400.jpg'
        ];
        
        this.initElements();
        this.bindEvents();
    }
    
    initElements() {
        this.startScreen = document.getElementById('start-screen');
        this.gameScreen = document.getElementById('game-screen');
        this.startBtn = document.getElementById('start-btn');
        this.nextLevelBtn = document.getElementById('next-level-btn');
        this.nextLevelContainer = document.getElementById('next-level-container');
        this.scoreElement = document.getElementById('score');
        this.photo = document.getElementById('photo');
        this.coin = document.getElementById('coin');
        this.canvas = document.getElementById('scratch-canvas');
        this.ctx = this.canvas.getContext('2d');
        this.photoContainer = document.getElementById('photo-container');
    }
    
    bindEvents() {
        this.startBtn.addEventListener('click', () => this.startGame());
        this.nextLevelBtn.addEventListener('click', () => this.nextLevel());
        this.coin.addEventListener('click', () => this.collectCoin());
        
        // 刮刮樂事件
        this.canvas.addEventListener('mousedown', (e) => this.startScratching(e));
        this.canvas.addEventListener('mousemove', (e) => this.scratch(e));
        this.canvas.addEventListener('mouseup', () => this.stopScratching());
        this.canvas.addEventListener('mouseleave', () => this.stopScratching());
        
        // 觸控事件支援
        this.canvas.addEventListener('touchstart', (e) => this.startScratching(e.touches[0]));
        this.canvas.addEventListener('touchmove', (e) => {
            e.preventDefault();
            this.scratch(e.touches[0]);
        });
        this.canvas.addEventListener('touchend', () => this.stopScratching());
    }
    
    startGame() {
        this.score = 0;
        this.currentLevel = 1;
        this.updateScore();
        this.showGameScreen();
        this.loadLevel();
    }
    
    showGameScreen() {
        this.startScreen.classList.add('hidden');
        this.gameScreen.classList.remove('hidden');
    }
    
    loadLevel() {
        this.coinFound = false;
        this.gameActive = true;
        this.nextLevelContainer.classList.add('hidden');
        
        // 載入隨機照片
        const randomPhoto = this.photos[Math.floor(Math.random() * this.photos.length)];
        this.photo.src = randomPhoto;
        
        // 等待照片載入完成
        this.photo.onload = () => {
            this.setupCanvas();
            this.placeCoin();
            this.createScratchLayer();
        };
    }
    
    setupCanvas() {
        // 設定Canvas為全螢幕尺寸
        this.canvas.width = window.innerWidth;
        this.canvas.height = window.innerHeight;
        
        console.log('Canvas全螢幕尺寸:', this.canvas.width, this.canvas.height);
    }
    
    placeCoin() {
        // 金幣在整個螢幕範圍內隨機放置
        const screenWidth = window.innerWidth;
        const screenHeight = window.innerHeight;
        
        // 隨機位置，確保金幣不會太靠近邊緣
        const marginX = 50; // 邊距
        const marginY = 50;
        
        const randomX = Math.floor(Math.random() * (screenWidth - marginX * 2)) + marginX;
        const randomY = Math.floor(Math.random() * (screenHeight - marginY * 2)) + marginY;
        
        this.coin.style.left = randomX + 'px';
        this.coin.style.top = randomY + 'px';
        this.coin.classList.add('hidden'); // 一開始隱藏金幣
        
        // 調試信息
        console.log('金幣螢幕位置:', randomX, randomY);
        console.log('螢幕尺寸:', screenWidth, screenHeight);
    }
    
    createScratchLayer() {
        // 創建灰色遮罩
        this.ctx.fillStyle = '#888888';
        this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
        
        // 添加文字提示
        this.ctx.fillStyle = '#ffffff';
        this.ctx.font = 'bold 24px Arial';
        this.ctx.textAlign = 'center';
        this.ctx.textBaseline = 'middle';
        this.ctx.fillText('刮開找到金幣！', this.canvas.width / 2, this.canvas.height / 2);
    }
    
    startScratching(e) {
        if (!this.gameActive) return;
        this.isScratching = true;
        this.scratch(e);
    }
    
    scratch(e) {
        if (!this.isScratching || !this.gameActive) return;
        
        const rect = this.canvas.getBoundingClientRect();
        const scaleX = this.canvas.width / rect.width;
        const scaleY = this.canvas.height / rect.height;
        
        const x = (e.clientX - rect.left) * scaleX;
        const y = (e.clientY - rect.top) * scaleY;
        
        // 設定刮除效果
        this.ctx.globalCompositeOperation = 'destination-out';
        this.ctx.beginPath();
        this.ctx.arc(x, y, 30, 0, Math.PI * 2);
        this.ctx.fill();
        
        // 檢查是否刮到金幣位置
        this.checkIfScratchingCoin(x, y);
    }
    
    stopScratching() {
        this.isScratching = false;
    }
    
    checkIfScratchingCoin(scratchX, scratchY) {
        if (this.coinFound) return;
        
        // 獲取金幣的螢幕位置
        const coinLeft = parseInt(this.coin.style.left);
        const coinTop = parseInt(this.coin.style.top);
        
        // 金幣中心位置
        const coinCenterX = coinLeft + 15; // 金幣寬度30px的一半
        const coinCenterY = coinTop + 15; // 金幣高度30px的一半
        
        // 計算距離
        const distance = Math.sqrt(Math.pow(scratchX - coinCenterX, 2) + Math.pow(scratchY - coinCenterY, 2));
        
        // 調試信息
        console.log('刮除位置:', scratchX, scratchY);
        console.log('金幣中心:', coinCenterX, coinCenterY);
        console.log('距離:', distance);
        
        // 增大檢測範圍（半徑50像素）
        if (distance <= 50) {
            console.log('發現金幣！');
            this.revealCoin();
        }
    }
    
    revealCoin() {
        this.coinFound = true;
        this.coin.classList.remove('hidden'); // 顯示金幣
        this.coin.style.pointerEvents = 'auto';
        this.coin.style.zIndex = '15'; // 確保在最上層
        console.log('金幣已顯示！位置:', this.coin.style.left, this.coin.style.top);
    }
    
    collectCoin() {
        if (!this.coinFound || !this.gameActive) return;
        
        this.score++;
        this.updateScore();
        this.gameActive = false;
        
        // 隱藏金幣
        this.coin.classList.add('hidden');
        
        // 顯示下一關按鈕
        this.nextLevelContainer.classList.remove('hidden');
        
        // 完全清除遮罩
        this.clearScratchLayer();
    }
    
    clearScratchLayer() {
        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
    }
    
    nextLevel() {
        this.currentLevel++;
        this.loadLevel();
    }
    
    updateScore() {
        this.scoreElement.textContent = this.score;
    }
}

// 當頁面載入完成時初始化遊戲
document.addEventListener('DOMContentLoaded', () => {
    new ScratchGame();
});
