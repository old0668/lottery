class ScratchGame {
    constructor() {
        this.score = 0;
        this.currentLevel = 1;
        this.isScratching = false;
        this.coinFound = false;
        this.gameActive = false;
        this.coinsInLevel = 3; // 每關需要找到的金幣數量
        this.coinsFoundThisLevel = 0; // 本關已找到的金幣數量
        this.coinPositions = []; // 金幣位置陣列
        this.usedPhotos = []; // 已使用過的照片陣列
        this.availablePhotos = []; // 可用照片陣列
        
        // 遊戲照片陣列 - 優先使用本地照片，備用線上照片
        this.fallbackPhotos = [
            'https://picsum.photos/seed/game1/600/400.jpg',
            'https://picsum.photos/seed/game2/600/400.jpg',
            'https://picsum.photos/seed/game3/600/400.jpg',
            'https://picsum.photos/seed/game4/600/400.jpg',
            'https://picsum.photos/seed/game5/600/400.jpg',
            'https://picsum.photos/seed/game6/600/400.jpg',
            'https://picsum.photos/seed/game7/600/400.jpg',
            'https://picsum.photos/seed/game8/600/400.jpg'
        ];
        this.localPhotos = [];
        this.photos = [];
        
        // 背景音樂檔案列表
        this.musicFiles = [
            'music/music01.mp3',
            'music/music02.mp3',
            'music/music03.mp3',
            'music/music04.mp3',
            'music/music05.mp3',
            'music/music06.mp3',
            'music/music07.mp3',
            'music/music08.mp3',
            'music/music09.mp3',
            'music/music10.mp3',
            'music/music11.mp3'
        ];
        this.lastMusicIndex = -1; // 用於避免重複播放同一首
        
        this.initElements();
        this.bindEvents();
        this.loadLocalPhotos();
    }
    
    async loadLocalPhotos() {
        try {
            console.log('開始載入本地照片...');
            // 清空之前的照片列表
            this.localPhotos = [];
            
            // 直接定義已知的本地照片路徑
            const knownPhotos = [
                'photo/photo1.JPG',
                'photo/photo2.JPG', 
                'photo/photo3.JPG',
                'photo/photo4.JPG'
            ];
            
            console.log('檢查的照片路徑:', knownPhotos);
            
            // 使用 Image 物件檢查照片是否存在
            for (const photoPath of knownPhotos) {
                console.log('正在檢查:', photoPath);
                const exists = await this.checkImageExists(photoPath);
                if (exists) {
                    this.localPhotos.push(photoPath);
                    console.log('✓ 找到本地照片:', photoPath);
                } else {
                    console.log('✗ 照片不存在:', photoPath);
                }
            }
            
            // 設定照片陣列：優先使用本地照片
            this.photos = this.localPhotos.length > 0 ? [...this.localPhotos] : this.fallbackPhotos;
            this.availablePhotos = [...this.photos]; // 初始化可用照片陣列
            this.usedPhotos = []; // 清空已使用照片
            
            console.log('本地照片數量:', this.localPhotos.length);
            console.log('使用照片陣列:', this.photos);
            console.log('可用照片數量:', this.availablePhotos.length);
            console.log('本地照片列表:', this.localPhotos);
            
            // 如果沒有本地照片，顯示警告
            if (this.localPhotos.length === 0) {
                console.warn('⚠️ 沒有找到任何本地照片！');
                console.warn('💡 提示：可能需要透過 HTTP 伺服器運行遊戲');
                console.warn('💡 或者直接使用線上照片');
            }
            
        } catch (error) {
            console.error('❌ 載入本地照片時發生錯誤:', error);
            this.photos = this.fallbackPhotos;
        }
    }
    
    checkImageExists(url) {
        return new Promise((resolve) => {
            const img = new Image();
            img.onload = () => resolve(true);
            img.onerror = () => resolve(false);
            img.src = url;
        });
    }
    
    initElements() {
        this.startScreen = document.getElementById('start-screen');
        this.gameScreen = document.getElementById('game-screen');
        this.startBtn = document.getElementById('start-btn');
        this.nextLevelBtn = document.getElementById('next-level-btn');
        this.nextLevelContainer = document.getElementById('next-level-container');
        this.scoreElement = document.getElementById('score');
        this.coinSlots = [
            document.getElementById('slot-1'),
            document.getElementById('slot-2'),
            document.getElementById('slot-3')
        ];
        this.photo = document.getElementById('photo');
        this.coins = [
            document.getElementById('coin1'),
            document.getElementById('coin2'),
            document.getElementById('coin3')
        ];
        this.canvas = document.getElementById('scratch-canvas');
        this.ctx = this.canvas.getContext('2d');
        this.photoContainer = document.getElementById('photo-container');
        this.bgMusic = document.getElementById('bg-music');
        this.coinSound = document.getElementById('coin-sound');
        this.muteBtn = document.getElementById('mute-btn');
    }
    
    bindEvents() {
        this.startBtn.addEventListener('click', () => this.startGame());
        this.nextLevelBtn.addEventListener('click', () => this.nextLevel());
        this.muteBtn.addEventListener('click', () => this.toggleMute());
        
        // 為每個金幣添加點擊事件
        this.coins.forEach((coin, index) => {
            coin.addEventListener('click', () => this.collectCoin(index));
        });
        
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
    
    async startGame() {
        this.score = 0;
        this.currentLevel = 1;
        this.coinsFoundThisLevel = 0;
        
        // 播放隨機背景音樂
        if (this.bgMusic) {
            this.bgMusic.volume = 0.5; // 設定適中音量
            this.playRandomMusic();
        }
        
        this.updateScore();
        this.updateCoinsDisplay();
        this.showGameScreen();
        await this.loadLevel();
    }
    
    showGameScreen() {
        this.startScreen.classList.add('hidden');
        this.gameScreen.classList.remove('hidden');
    }
    
    async loadLevel() {
        console.log('=== 開始載入關卡 ===');
        this.gameActive = true;
        this.nextLevelContainer.classList.add('hidden');
        this.coinsFoundThisLevel = 0;
        this.coinPositions = []; // 清空金幣位置陣列
        
        // 隱藏所有金幣
        this.coins.forEach(coin => {
            coin.classList.add('hidden');
            coin.style.pointerEvents = 'none';
        });
        
        // 確保照片已載入
        if (this.photos.length === 0) {
            console.log('照片陣列為空，重新載入本地照片...');
            await this.loadLocalPhotos();
        }
        
        console.log('可用照片數量:', this.availablePhotos.length);
        console.log('已使用照片數量:', this.usedPhotos.length);
        
        // 如果可用照片不足，重置已使用照片（每3關重置一次）
        if (this.availablePhotos.length === 0) {
            console.log('可用照片用完，重置照片陣列...');
            this.availablePhotos = [...this.photos];
            this.usedPhotos = [];
        }
        
        // 選擇不重複的照片
        const randomIndex = Math.floor(Math.random() * this.availablePhotos.length);
        const selectedPhoto = this.availablePhotos[randomIndex];
        
        // 從可用照片中移除，加入已使用照片
        this.availablePhotos.splice(randomIndex, 1);
        this.usedPhotos.push(selectedPhoto);
        
        console.log('選擇的照片:', selectedPhoto);
        console.log('剩餘可用照片:', this.availablePhotos.length);
        
        this.photo.src = selectedPhoto;
        console.log('設定照片 src:', this.photo.src);
        
        // 等待照片載入完成
        this.photo.onload = () => {
            console.log('✓ 照片載入成功:', selectedPhoto);
            this.setupCanvas();
            this.placeCoins(); // 放置三個金幣
            this.createScratchLayer();
            this.updateCoinsDisplay(); // 更新金幣顯示
        };
        
        // 處理照片載入錯誤
        this.photo.onerror = (error) => {
            console.error('❌ 照片載入失敗:', selectedPhoto, error);
            console.log('嘗試下一張照片...');
            this.tryNextPhoto();
        };
    }
    
    tryNextPhoto() {
        if (this.availablePhotos.length > 0) {
            // 從可用照片中選擇下一張
            const randomPhoto = this.availablePhotos[Math.floor(Math.random() * this.availablePhotos.length)];
            const photoIndex = this.availablePhotos.indexOf(randomPhoto);
            
            // 從可用照片中移除，加入已使用照片
            this.availablePhotos.splice(photoIndex, 1);
            this.usedPhotos.push(randomPhoto);
            
            this.photo.src = randomPhoto;
            this.photo.onload = () => {
                this.setupCanvas();
                this.placeCoins(); // 確保放置金幣
                this.createScratchLayer();
                this.updateCoinsDisplay(); // 更新金幣顯示
            };
            this.photo.onerror = () => {
                this.tryNextPhoto();
            };
        } else {
            // 如果所有照片都失敗，使用純色背景
            console.log('所有照片都載入失敗，使用純色背景');
            this.photo.style.display = 'none';
            this.photoContainer.style.background = 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)';
            this.setupCanvas();
            this.placeCoins(); // 確保放置金幣
            this.createScratchLayer();
            this.updateCoinsDisplay(); // 更新金幣顯示
        }
    }
    
    setupCanvas() {
        // 設定Canvas為全螢幕尺寸
        this.canvas.width = window.innerWidth;
        this.canvas.height = window.innerHeight;
        
        console.log('Canvas全螢幕尺寸:', this.canvas.width, this.canvas.height);
    }
    
    placeCoins() {
        // 在整個螢幕範圍內放置三個金幣
        const screenWidth = window.innerWidth;
        const screenHeight = window.innerHeight;
        const marginX = 80; // 邊距，避免金幣太靠近邊緣
        const marginY = 80;
        const minDistance = 150; // 金幣之間的最小距離
        
        this.coinPositions = [];
        
        for (let i = 0; i < this.coinsInLevel; i++) {
            let position;
            let attempts = 0;
            const maxAttempts = 100;
            
            // 嘗試找到不與其他金幣重疊的位置
            do {
                position = {
                    x: Math.floor(Math.random() * (screenWidth - marginX * 2)) + marginX,
                    y: Math.floor(Math.random() * (screenHeight - marginY * 2)) + marginY
                };
                attempts++;
            } while (this.isTooCloseToOtherCoins(position, minDistance) && attempts < maxAttempts);
            
            this.coinPositions.push(position);
            
            // 設定金幣位置
            this.coins[i].style.left = position.x + 'px';
            this.coins[i].style.top = position.y + 'px';
            this.coins[i].classList.add('hidden'); // 一開始隱藏金幣
            
            console.log(`金幣 ${i + 1} 螢幕位置:`, position.x, position.y);
        }
        
        console.log('所有金幣位置:', this.coinPositions);
        console.log('螢幕尺寸:', screenWidth, screenHeight);
    }
    
    isTooCloseToOtherCoins(newPosition, minDistance) {
        return this.coinPositions.some(pos => {
            const distance = Math.sqrt(
                Math.pow(newPosition.x - pos.x, 2) + 
                Math.pow(newPosition.y - pos.y, 2)
            );
            return distance < minDistance;
        });
    }
    
    createScratchLayer() {
        // 創建灰色遮罩
        this.ctx.fillStyle = '#888888';
        this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
        
        // 添加文字提示
        this.ctx.fillStyle = '#ffffff';
        this.ctx.font = 'bold 28px Arial';
        this.ctx.textAlign = 'center';
        this.ctx.textBaseline = 'middle';
        this.ctx.fillText('找出三個金幣！', this.canvas.width / 2, this.canvas.height / 2 - 30);
        this.ctx.font = '20px Arial';
        this.ctx.fillText('刮開灰色區域尋找金幣', this.canvas.width / 2, this.canvas.height / 2 + 10);
    }
    
    startScratching(e) {
        // 允許在關卡完成後繼續刮除
        this.isScratching = true;
        this.scratch(e);
    }
    
    scratch(e) {
        // 即使關卡完成也可以繼續刮除
        if (!this.isScratching) return;
        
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
        
        // 只有在遊戲活躍時才檢查金幣
        if (this.gameActive) {
            this.checkIfScratchingCoins(x, y);
        }
    }
    
    stopScratching() {
        this.isScratching = false;
    }
    
    checkIfScratchingCoins(scratchX, scratchY) {
        // 檢查是否刮到任何金幣
        this.coinPositions.forEach((position, index) => {
            // 如果這個金幣已經被找到，跳過
            if (!this.coins[index].classList.contains('hidden')) return;
            
            // 計算距離
            const distance = Math.sqrt(
                Math.pow(scratchX - (position.x + 15), 2) + 
                Math.pow(scratchY - (position.y + 15), 2)
            );
            
            console.log(`刮除位置: ${scratchX}, ${scratchY}`);
            console.log(`金幣 ${index + 1} 中心: ${position.x + 15}, ${position.y + 15}`);
            console.log(`距離: ${distance}`);
            
            // 增大檢測範圍（半徑50像素）
            if (distance <= 50) {
                console.log(`發现金幣 ${index + 1}！`);
                this.revealCoin(index);
            }
        });
    }
    
    revealCoin(coinIndex) {
        this.coins[coinIndex].classList.remove('hidden'); // 顯示金幣
        this.coins[coinIndex].style.pointerEvents = 'auto';
        this.coins[coinIndex].style.zIndex = '15'; // 確保在最上層
        console.log(`金幣 ${coinIndex + 1} 已顯示！位置:`, this.coins[coinIndex].style.left, this.coins[coinIndex].style.top);
    }
    
    collectCoin(coinIndex) {
        // 檢查金幣是否已經被收集
        if (this.coins[coinIndex].classList.contains('hidden') || !this.gameActive) return;
        
        const coin = this.coins[coinIndex];
        const targetSlot = this.coinSlots[this.coinsFoundThisLevel];
        
        // 禁止再次點擊
        coin.style.pointerEvents = 'none';
        
        // 取得目標位置
        const slotRect = targetSlot.getBoundingClientRect();
        
        // 播放金幣收集音效
        if (this.coinSound && (!this.bgMusic || !this.bgMusic.muted)) {
            this.coinSound.currentTime = 0; // 從頭開始播放
            this.coinSound.play().catch(e => console.log('音效播放失敗:', e));
        }

        // 動畫移動到上方
        coin.style.transition = 'all 0.6s cubic-bezier(0.5, 0, 0.5, 1)';
        coin.style.left = slotRect.left + 'px';
        coin.style.top = slotRect.top + 'px';
        coin.style.transform = 'scale(0.8)';
        coin.style.opacity = '0.7';

        setTimeout(() => {
            this.score++;
            this.coinsFoundThisLevel++;
            this.updateScore();
            this.updateCoinsDisplay();
            
            // 隱藏原始金幣
            coin.classList.add('hidden');
            // 重置金幣樣式，供下一關使用
            coin.style.transition = '';
            coin.style.transform = 'scale(1.2)';
            coin.style.opacity = '1';
            
            console.log(`收集了金幣 ${coinIndex + 1}！`);
            console.log(`本關已找到金幣: ${this.coinsFoundThisLevel} / ${this.coinsInLevel}`);
            
            // 檢查是否找到所有金幣
            if (this.coinsFoundThisLevel >= this.coinsInLevel) {
                console.log('🎉 找到所有金幣！關卡完成！');
                this.levelComplete();
            }
        }, 600);
    }
    
    levelComplete() {
        this.gameActive = false;
        
        // 只顯示下一關按鈕，不做任何其他改變
        this.nextLevelContainer.classList.remove('hidden');
        
        console.log('關卡完成，只顯示下一關按鈕，遮罩保持不變');
    }
    
    clearScratchLayer() {
        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
    }
    
    async nextLevel() {
        this.currentLevel++;
        this.coinsFoundThisLevel = 0; // 重置本關金幣計數
        this.updateCoinsDisplay(); // 更新顯示
        
        // 切換背景音樂
        this.playRandomMusic();
        
        // 每3關重置照片陣列，讓照片可以重新使用
        if (this.currentLevel % 3 === 1) {
            console.log('重置照片陣列，照片可以重新使用');
            this.availablePhotos = [...this.photos];
            this.usedPhotos = [];
        }
        
        await this.loadLevel();
    }
    
    updateScore() {
        this.scoreElement.textContent = this.score;
    }
    
    updateCoinsDisplay() {
        this.coinSlots.forEach((slot, index) => {
            if (index < this.coinsFoundThisLevel) {
                slot.classList.add('filled');
            } else {
                slot.classList.remove('filled');
            }
        });
     }

    toggleMute() {
         if (this.bgMusic) {
             this.bgMusic.muted = !this.bgMusic.muted;
             this.muteBtn.textContent = this.bgMusic.muted ? '🔇' : '🔊';
             this.muteBtn.classList.toggle('muted', this.bgMusic.muted);
         }
     }

     playRandomMusic() {
        if (!this.bgMusic) return;
        
        // 隨機選擇一首不同於上一首的音樂
        let randomIndex;
        do {
            randomIndex = Math.floor(Math.random() * this.musicFiles.length);
        } while (randomIndex === this.lastMusicIndex && this.musicFiles.length > 1);
        
        this.lastMusicIndex = randomIndex;
        const musicPath = this.musicFiles[randomIndex];
        
        console.log('切換背景音樂:', musicPath);
        
        // 切換音樂來源並播放
        this.bgMusic.src = musicPath;
        this.bgMusic.load(); // 重新載入
        
        // 確保靜音狀態被保留
        const isMuted = this.bgMusic.muted;
        
        this.bgMusic.play().then(() => {
            console.log('音樂開始播放:', musicPath);
        }).catch(error => {
            console.log('音樂自動播放被阻止，等待點擊後播放:', error);
        });
     }
  }

// 當頁面載入完成時初始化遊戲
document.addEventListener('DOMContentLoaded', () => {
    new ScratchGame();
});
