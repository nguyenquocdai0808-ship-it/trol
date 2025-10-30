// Lấy các phần tử HTML
const startBtn = document.getElementById('startBtn');
const resetBtn = document.getElementById('resetBtn');
const cups = document.querySelectorAll('.cup');
const balls = document.querySelectorAll('.ball');
const jumpscareOverlay = document.getElementById('jumpscareOverlay');
const screamSound = document.getElementById('screamSound');

// Biến game
let ballPosition = -1; // Vị trí thực tế của bóng
let gameActive = false;
let isShuffling = false;

// Hàm reset game
function resetGame() {
    gameActive = false;
    isShuffling = false;
    ballPosition = -1;
    
    // Reset vị trí và trạng thái các cốc
    cups.forEach((cup, index) => {
        cup.classList.remove('lifted', 'correct', 'wrong', 'disabled', 'shuffling');
        cup.style.transition = '';
        cup.style.transform = 'translateX(0px)';
        cup.dataset.position = index;
        
        // Ẩn tất cả các bóng
        balls[index].classList.remove('visible');
    });
    
    startBtn.disabled = false;
}

// Hàm bắt đầu game
function startGame() {
    if (isShuffling) return;
    
    gameActive = true;
    startBtn.disabled = true;
    
    // Chọn vị trí ngẫu nhiên cho bóng
    ballPosition = Math.floor(Math.random() * 3);
    
    // Hiển thị bóng ở vị trí đã chọn
    balls.forEach(ball => ball.classList.remove('visible'));
    balls[ballPosition].classList.add('visible');
    
    // Nâng cốc lên để hiện bóng
    cups[ballPosition].classList.add('lifted');
    
    // Sau 2 giây, hạ cốc xuống và bắt đầu xáo trộn
    setTimeout(() => {
        cups[ballPosition].classList.remove('lifted');
        balls[ballPosition].classList.remove('visible');
        
        setTimeout(() => {
            shuffleCups();
        }, 500);
    }, 2000);
}

// Hàm xáo trộn cốc (TROLL MODE!)
function shuffleCups() {
    isShuffling = true;
    
    // Vô hiệu hóa click và hover trong khi xáo trộn
    cups.forEach(cup => {
        cup.classList.add('disabled');
        cup.classList.add('shuffling');
    });
    
    // TROLL: Xáo trộn nhiều hơn và lâu hơn!
    const shuffleDelay = 400; // Xáo nhanh để cho chóng mặt
    let shuffleTime = 0;
    const maxShuffleTime = 10000; // 10 giây
    
    // Mảng theo dõi vị trí hiện tại của từng cốc
    let cupPositions = [0, 1, 2];
    
    function performShuffle() {
        shuffleTime += shuffleDelay;
        
        // Sau 10 giây - JUMPSCARE!
        if (shuffleTime >= maxShuffleTime) {
            triggerJumpscare();
            return;
        }
        
        // Tiếp tục xáo trộn
        let index1 = Math.floor(Math.random() * 3);
        let index2 = Math.floor(Math.random() * 3);
        while (index2 === index1) {
            index2 = Math.floor(Math.random() * 3);
        }
        
        // Swap vị trí
        [cupPositions[index1], cupPositions[index2]] = [cupPositions[index2], cupPositions[index1]];
        
        if (index1 === ballPosition) {
            ballPosition = index2;
        } else if (index2 === ballPosition) {
            ballPosition = index1;
        }
        
        swapCupsSmooth(index1, index2, cupPositions);
        
        setTimeout(performShuffle, shuffleDelay);
    }
    
    performShuffle();
}

// Hàm kích hoạt jumpscare
function triggerJumpscare() {
    // Hiện overlay
    jumpscareOverlay.classList.add('active');
    
    // Phát âm thanh hù
    screamSound.volume = 1.0;
    screamSound.play().catch(e => console.log('Audio blocked:', e));
    
    // Sau 1 giây, ẩn jumpscare và reset game
    setTimeout(() => {
        jumpscareOverlay.classList.remove('active');
        screamSound.pause();
        screamSound.currentTime = 0;
        
        // Reset game
        isShuffling = false;
        gameActive = false;
        cups.forEach(cup => {
            cup.classList.remove('disabled', 'shuffling');
            cup.style.transition = 'transform 0.5s ease';
            cup.style.transform = 'translateX(0px)';
        });
        
        startBtn.disabled = false;
    }, 1000);
}

// Hàm đổi chỗ 2 cốc mượt mà (Responsive)
function swapCupsSmooth(index1, index2, positions) {
    const cup1 = cups[index1];
    const cup2 = cups[index2];
    
    // Lấy vị trí đích
    const targetPos1 = positions[index1];
    const targetPos2 = positions[index2];
    
    // Tính khoảng cách dựa trên kích thước thực tế (responsive)
    const cupWidth = cup1.offsetWidth;
    const container = cup1.parentElement;
    const containerWidth = container.offsetWidth;
    const totalGap = containerWidth - (cupWidth * 3);
    const singleGap = totalGap / 2;
    const distance = cupWidth + singleGap;
    
    const offset1 = (targetPos1 - index1) * distance;
    const offset2 = (targetPos2 - index2) * distance;
    
    // Apply transform mượt mà
    cup1.style.transition = 'transform 0.5s cubic-bezier(0.68, -0.55, 0.265, 1.55)';
    cup2.style.transition = 'transform 0.5s cubic-bezier(0.68, -0.55, 0.265, 1.55)';
    
    cup1.style.transform = `translateX(${offset1}px)`;
    cup2.style.transform = `translateX(${offset2}px)`;
    
    // Cập nhật dataset position
    cup1.dataset.position = targetPos1;
    cup2.dataset.position = targetPos2;
}

// Xử lý khi người chơi chọn cốc
function handleCupClick(index) {
    if (!gameActive || isShuffling) return;
    
    gameActive = false;
    
    // Lấy vị trí thực tế của cốc được click
    const clickedPosition = parseInt(cups[index].dataset.position);
    
    // Hiện tất cả các bóng
    balls.forEach((ball, i) => {
        const cupPosition = parseInt(cups[i].dataset.position);
        if (cupPosition === ballPosition) {
            ball.classList.add('visible');
        }
    });
    
    // Nâng tất cả các cốc
    cups.forEach(cup => {
        cup.classList.add('lifted');
        cup.classList.add('disabled');
    });
    
    setTimeout(() => {
        if (clickedPosition === ballPosition) {
            // Đúng!
            cups[index].classList.add('correct');
            
            setTimeout(() => {
                nextRound();
            }, 2000);
        } else {
            // Sai!
            cups[index].classList.add('wrong');
            
            // Đánh dấu cốc đúng
            cups.forEach((cup, i) => {
                const cupPosition = parseInt(cup.dataset.position);
                if (cupPosition === ballPosition) {
                    cup.classList.add('correct');
                }
            });
            
            startBtn.disabled = false;
        }
    }, 1000);
}

// Chuyển sang vòng tiếp theo
function nextRound() {
    // Reset trạng thái
    cups.forEach((cup, index) => {
        cup.classList.remove('lifted', 'correct', 'wrong', 'disabled', 'shuffling');
        cup.style.transition = '';
        cup.style.transform = 'translateX(0px)';
        cup.dataset.position = index;
    });
    
    balls.forEach(ball => ball.classList.remove('visible'));
    
    // Bắt đầu vòng mới
    setTimeout(() => {
        startGame();
    }, 500);
}

// Event listeners
startBtn.addEventListener('click', startGame);
resetBtn.addEventListener('click', resetGame);

cups.forEach((cup, index) => {
    cup.addEventListener('click', () => handleCupClick(index));
});

// Khởi tạo
resetGame();
