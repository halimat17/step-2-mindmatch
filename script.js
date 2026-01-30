// Memory Game: MindMatch
document.addEventListener('DOMContentLoaded', function() {
    // DOM Elements
    const startScreen = document.getElementById('startScreen');
    const gameScreen = document.getElementById('gameScreen');
    const winScreen = document.getElementById('winScreen');
    const startGameBtn = document.getElementById('startGameBtn');
    const backBtn = document.getElementById('backBtn');
    const gameBoard = document.getElementById('gameBoard');
    const timerEl = document.getElementById('timer');
    const movesEl = document.getElementById('moves');
    const scoreEl = document.getElementById('score');
    const starsEl = document.getElementById('stars');
    const progressText = document.getElementById('progressText');
    const progressFill = document.getElementById('progressFill');
    const gameMessage = document.getElementById('gameMessage');
    const messageTitle = document.getElementById('messageTitle');
    const messageText = document.getElementById('messageText');
    const resumeBtn = document.getElementById('resumeBtn');
    const pauseBtn = document.getElementById('pauseBtn');
    const restartBtn = document.getElementById('restartBtn');
    const playAgainBtn = document.getElementById('playAgainBtn');
    const newGameBtn = document.getElementById('newGameBtn');
    const shareBtn = document.getElementById('shareBtn');
    const currentTheme = document.getElementById('currentTheme');
    const winTime = document.getElementById('winTime');
    const winMoves = document.getElementById('winMoves');
    const winStars = document.getElementById('winStars');
    const winScore = document.getElementById('winScore');
    const winMessage = document.getElementById('winMessage');
    const bestScoreNotification = document.getElementById('bestScoreNotification');
    
    // Audio elements
    const flipSound = document.getElementById('flipSound');
    const matchSound = document.getElementById('matchSound');
    const mismatchSound = document.getElementById('mismatchSound');
    const winSound = document.getElementById('winSound');
    
    // Game state variables
    let gameState = {
        difficulty: 'easy',
        theme: 'animals',
        cards: [],
        flippedCards: [],
        matchedPairs: 0,
        moves: 0,
        time: 0,
        timerInterval: null,
        isPaused: false,
        canFlip: true,
        totalPairs: 8
    };
    
    // Difficulty settings
    const difficultySettings = {
        easy: { rows: 4, cols: 4, pairs: 8, timeBonus: 1000, moveBonus: 50, multiplier: 1 },
        medium: { rows: 4, cols: 5, pairs: 10, timeBonus: 1500, moveBonus: 60, multiplier: 1.5 },
        hard: { rows: 5, cols: 6, pairs: 15, timeBonus: 2000, moveBonus: 70, multiplier: 2 }
    };
    
    // Theme icons
    const themeIcons = {
        animals: ['🐶', '🐱', '🐭', '🐹', '🐰', '🦊', '🐻', '🐼', '🐨', '🐯', '🦁', '🐮', '🐷', '🐸', '🐵'],
        space: ['🚀', '🛸', '🌎', '🌕', '⭐', '🌌', '☄️', '🪐', '👽', '🛰️', '🌠', '🔭', '🪐', '🌙', '🌟'],
        fruits: ['🍎', '🍌', '🍇', '🍓', '🍉', '🍊', '🍑', '🍍', '🥭', '🍒', '🍈', '🍋', '🥝', '🍅', '🫐'],
        emoji: ['😀', '😂', '🥰', '😎', '🤩', '😜', '🤪', '😇', '🥳', '😋', '🤓', '😴', '🤗', '🤔', '🙄']
    };
    
    // Theme names for display
    const themeNames = {
        animals: 'Animals',
        space: 'Space',
        fruits: 'Fruits',
        emoji: 'Emoji'
    };
    
    // Theme icons for display
    const themeDisplayIcons = {
        animals: 'fas fa-paw',
        space: 'fas fa-rocket',
        fruits: 'fas fa-apple-alt',
        emoji: 'fas fa-smile'
    };
    
    // Initialize the game
    function init() {
        // Load best scores
        loadBestScores();
        
        // Set up event listeners
        setupEventListeners();
        
        // Set active difficulty and theme buttons
        setActiveButtons();
    }
    
    // Set up event listeners
    function setupEventListeners() {
        // Start game button
        startGameBtn.addEventListener('click', startGame);
        
        // Difficulty buttons
        document.querySelectorAll('.difficulty-btn').forEach(btn => {
            btn.addEventListener('click', function() {
                document.querySelectorAll('.difficulty-btn').forEach(b => b.classList.remove('active'));
                this.classList.add('active');
                gameState.difficulty = this.dataset.difficulty;
            });
        });
        
        // Theme buttons
        document.querySelectorAll('.theme-btn').forEach(btn => {
            btn.addEventListener('click', function() {
                document.querySelectorAll('.theme-btn').forEach(b => b.classList.remove('active'));
                this.classList.add('active');
                gameState.theme = this.dataset.theme;
            });
        });
        
        // Back button
        backBtn.addEventListener('click', goToStartScreen);
        
        // Game control buttons
        pauseBtn.addEventListener('click', togglePause);
        restartBtn.addEventListener('click', restartGame);
        resumeBtn.addEventListener('click', resumeGame);
        
        // Win screen buttons
        playAgainBtn.addEventListener('click', playAgain);
        newGameBtn.addEventListener('click', goToStartScreen);
        shareBtn.addEventListener('click', shareScore);
        
        // Keyboard shortcuts
        document.addEventListener('keydown', handleKeyboardShortcuts);
    }
    
    // Set active buttons based on current game state
    function setActiveButtons() {
        // Set active difficulty button
        document.querySelectorAll('.difficulty-btn').forEach(btn => {
            if (btn.dataset.difficulty === gameState.difficulty) {
                btn.classList.add('active');
            } else {
                btn.classList.remove('active');
            }
        });
        
        // Set active theme button
        document.querySelectorAll('.theme-btn').forEach(btn => {
            if (btn.dataset.theme === gameState.theme) {
                btn.classList.add('active');
            } else {
                btn.classList.remove('active');
            }
        });
    }
    
    // Start a new game
    function startGame() {
        // Reset game state
        resetGameState();
        
        // Update current theme display
        updateThemeDisplay();
        
        // Hide start screen, show game screen
        startScreen.style.display = 'none';
        winScreen.style.display = 'none';
        gameScreen.style.display = 'block';
        
        // Create and shuffle cards
        createCards();
        
        // Render game board
        renderGameBoard();
        
        // Start timer
        startTimer();
        
        // Update progress
        updateProgress();
        
        // Focus on game board for keyboard navigation
        gameBoard.focus();
    }
    
    // Reset game state
    function resetGameState() {
        const settings = difficultySettings[gameState.difficulty];
        
        gameState.cards = [];
        gameState.flippedCards = [];
        gameState.matchedPairs = 0;
        gameState.moves = 0;
        gameState.time = 0;
        gameState.isPaused = false;
        gameState.canFlip = true;
        gameState.totalPairs = settings.pairs;
        
        // Reset UI
        movesEl.textContent = '0';
        scoreEl.textContent = '0';
        timerEl.textContent = '00:00';
        updateStars();
        
        // Clear any existing timer
        if (gameState.timerInterval) {
            clearInterval(gameState.timerInterval);
            gameState.timerInterval = null;
        }
    }
    
    // Update theme display
    function updateThemeDisplay() {
        currentTheme.innerHTML = `
            <i class="${themeDisplayIcons[gameState.theme]}"></i>
            ${themeNames[gameState.theme]}
        `;
    }
    
    // Create cards for the current game
    function createCards() {
        const settings = difficultySettings[gameState.difficulty];
        const icons = themeIcons[gameState.theme];
        
        // Get random icons for this game
        const selectedIcons = [];
        while (selectedIcons.length < settings.pairs) {
            const randomIcon = icons[Math.floor(Math.random() * icons.length)];
            if (!selectedIcons.includes(randomIcon)) {
                selectedIcons.push(randomIcon);
            }
        }
        
        // Create pairs of cards
        gameState.cards = [];
        selectedIcons.forEach(icon => {
            gameState.cards.push({ icon, matched: false, id: Math.random() });
            gameState.cards.push({ icon, matched: false, id: Math.random() });
        });
        
        // Shuffle cards
        shuffleArray(gameState.cards);
    }
    
    // Shuffle array using Fisher-Yates algorithm
    function shuffleArray(array) {
        for (let i = array.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [array[i], array[j]] = [array[j], array[i]];
        }
        return array;
    }
    
    // Render game board
    function renderGameBoard() {
        const settings = difficultySettings[gameState.difficulty];
        
        // Clear game board
        gameBoard.innerHTML = '';
        
        // Set grid layout
        gameBoard.style.gridTemplateColumns = `repeat(${settings.cols}, 1fr)`;
        gameBoard.style.gridTemplateRows = `repeat(${settings.rows}, 1fr)`;
        
        // Create card elements
        gameState.cards.forEach((card, index) => {
            const cardElement = document.createElement('div');
            cardElement.className = 'card';
            cardElement.dataset.index = index;
            cardElement.tabIndex = 0;
            cardElement.setAttribute('aria-label', `Card ${index + 1}, click to flip`);
            
            cardElement.innerHTML = `
                <div class="card-face card-front theme-${gameState.theme}">
                    <div class="card-content">${card.icon}</div>
                </div>
                <div class="card-face card-back">
                    <i class="fas fa-brain"></i>
                </div>
            `;
            
            // Add click event
            cardElement.addEventListener('click', () => flipCard(index));
            
            // Add keyboard event
            cardElement.addEventListener('keydown', (e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    flipCard(index);
                }
            });
            
            gameBoard.appendChild(cardElement);
        });
    }
    
    // Flip a card
    function flipCard(index) {
        // Don't flip if game is paused, card is already flipped/matched, or can't flip
        if (gameState.isPaused || 
            gameState.cards[index].matched || 
            gameState.flippedCards.includes(index) || 
            !gameState.canFlip) {
            return;
        }
        
        // Don't flip more than 2 cards
        if (gameState.flippedCards.length >= 2) {
            return;
        }
        
        // Don't flip the same card twice
        if (gameState.flippedCards.includes(index)) {
            return;
        }
        
        // Add to flipped cards
        gameState.flippedCards.push(index);
        
        // Flip the card
        const cardElement = document.querySelector(`.card[data-index="${index}"]`);
        cardElement.classList.add('flipped');
        
        // Play flip sound
        playSound(flipSound);
        
        // Check for match if two cards are flipped
        if (gameState.flippedCards.length === 2) {
            gameState.canFlip = false;
            gameState.moves++;
            movesEl.textContent = gameState.moves;
            
            // Update stars based on moves
            updateStars();
            
            // Check for match after a short delay
            setTimeout(checkMatch, 800);
        }
    }
    
    // Check if flipped cards match
    function checkMatch() {
        const [index1, index2] = gameState.flippedCards;
        const card1 = gameState.cards[index1];
        const card2 = gameState.cards[index2];
        
        if (card1.icon === card2.icon) {
            // Match found
            card1.matched = true;
            card2.matched = true;
            gameState.matchedPairs++;
            
            // Mark cards as matched
            document.querySelector(`.card[data-index="${index1}"]`).classList.add('matched');
            document.querySelector(`.card[data-index="${index2}"]`).classList.add('matched');
            
            // Play match sound
            playSound(matchSound);
            
            // Update progress
            updateProgress();
            
            // Update score
            updateScore();
            
            // Check if game is complete
            if (gameState.matchedPairs === gameState.totalPairs) {
                endGame();
            }
        } else {
            // No match - flip cards back
            const cardElement1 = document.querySelector(`.card[data-index="${index1}"]`);
            const cardElement2 = document.querySelector(`.card[data-index="${index2}"]`);
            
            // Play mismatch sound
            playSound(mismatchSound);
            
            // Add shake animation
            cardElement1.classList.add('shake');
            cardElement2.classList.add('shake');
            
            // Flip cards back after delay
            setTimeout(() => {
                cardElement1.classList.remove('flipped', 'shake');
                cardElement2.classList.remove('flipped', 'shake');
            }, 800);
        }
        
        // Clear flipped cards and allow flipping again
        gameState.flippedCards = [];
        gameState.canFlip = true;
    }
    
    // Update progress display
    function updateProgress() {
        progressText.textContent = `${gameState.matchedPairs}/${gameState.totalPairs} pairs`;
        const progressPercent = (gameState.matchedPairs / gameState.totalPairs) * 100;
        progressFill.style.width = `${progressPercent}%`;
    }
    
    // Update stars based on moves
    function updateStars() {
        const settings = difficultySettings[gameState.difficulty];
        let starCount = 3;
        
        // Determine star count based on moves
        if (gameState.moves > settings.pairs * 2.5) {
            starCount = 1;
        } else if (gameState.moves > settings.pairs * 1.5) {
            starCount = 2;
        }
        
        // Update stars display
        const stars = starsEl.querySelectorAll('.fa-star');
        stars.forEach((star, index) => {
            if (index < starCount) {
                star.style.color = '#FFD700';
                star.style.textShadow = '0 0 10px rgba(255, 215, 0, 0.7)';
            } else {
                star.style.color = '#ccc';
                star.style.textShadow = 'none';
            }
        });
        
        return starCount;
    }
    
    // Update score
    function updateScore() {
        const settings = difficultySettings[gameState.difficulty];
        
        // Calculate score
        const timeBonus = Math.max(0, settings.timeBonus - gameState.time * 10);
        const moveBonus = Math.max(0, settings.moveBonus - gameState.moves);
        const baseScore = timeBonus + moveBonus;
        const finalScore = Math.floor(baseScore * settings.multiplier);
        
        // Update score display
        scoreEl.textContent = finalScore;
        
        return finalScore;
    }
    
    // Start timer
    function startTimer() {
        gameState.timerInterval = setInterval(() => {
            if (!gameState.isPaused) {
                gameState.time++;
                updateTimerDisplay();
            }
        }, 1000);
    }
    
    // Update timer display
    function updateTimerDisplay() {
        const minutes = Math.floor(gameState.time / 60);
        const seconds = gameState.time % 60;
        timerEl.textContent = `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
        
        // Change color based on time
        if (gameState.time > 120) {
            timerEl.style.color = '#F44336'; // Red for long time
        } else if (gameState.time > 60) {
            timerEl.style.color = '#FF9800'; // Orange for medium time
        } else {
            timerEl.style.color = '#4cc9f0'; // Blue for short time
        }
    }
    
    // Toggle pause state
    function togglePause() {
        if (gameState.isPaused) {
            resumeGame();
        } else {
            pauseGame();
        }
    }
    
    // Pause the game
    function pauseGame() {
        gameState.isPaused = true;
        pauseBtn.innerHTML = '<i class="fas fa-play"></i>';
        pauseBtn.setAttribute('aria-label', 'Resume game');
        
        // Show pause message
        messageTitle.textContent = 'Game Paused';
        messageText.textContent = 'Take a break! Click resume to continue.';
        gameMessage.style.display = 'flex';
    }
    
    // Resume the game
    function resumeGame() {
        gameState.isPaused = false;
        pauseBtn.innerHTML = '<i class="fas fa-pause"></i>';
        pauseBtn.setAttribute('aria-label', 'Pause game');
        
        // Hide pause message
        gameMessage.style.display = 'none';
    }
    
    // Restart the game
    function restartGame() {
        // Confirm restart
        if (confirm('Are you sure you want to restart? Your current progress will be lost.')) {
            resetGameState();
            createCards();
            renderGameBoard();
            startTimer();
            updateProgress();
        }
    }
    
    // End the game
    function endGame() {
        // Stop timer
        clearInterval(gameState.timerInterval);
        
        // Calculate final score
        const finalScore = updateScore();
        const starCount = updateStars();
        
        // Update win screen with stats
        winTime.textContent = timerEl.textContent;
        winMoves.textContent = gameState.moves;
        winScore.textContent = finalScore;
        
        // Update stars on win screen
        const winStarsElements = winStars.querySelectorAll('.fa-star');
        winStarsElements.forEach((star, index) => {
            if (index < starCount) {
                star.style.color = '#FFD700';
            } else {
                star.style.color = '#ccc';
            }
        });
        
        // Set win message based on performance
        let message = '';
        if (starCount === 3) {
            message = 'Outstanding! You have a photographic memory! 🏆';
        } else if (starCount === 2) {
            message = 'Great job! Your memory skills are impressive! 👍';
        } else {
            message = 'Good effort! Keep practicing to improve your memory! 💪';
        }
        winMessage.textContent = message;
        
        // Check for best score
        const isBestScore = checkAndSaveBestScore(finalScore, starCount);
        
        // Show best score notification if applicable
        bestScoreNotification.style.display = isBestScore ? 'flex' : 'none';
        
        // Play win sound
        playSound(winSound);
        
        // Show win screen after delay
        setTimeout(() => {
            gameScreen.style.display = 'none';
            winScreen.style.display = 'block';
        }, 1000);
    }
    
    // Play again (same settings)
    function playAgain() {
        winScreen.style.display = 'none';
        startGame();
    }
    
    // Go back to start screen
    function goToStartScreen() {
        // Clear timer
        if (gameState.timerInterval) {
            clearInterval(gameState.timerInterval);
            gameState.timerInterval = null;
        }
        
        // Update best scores display
        loadBestScores();
        
        // Show start screen
        gameScreen.style.display = 'none';
        winScreen.style.display = 'none';
        startScreen.style.display = 'block';
    }
    
    // Share score
    function shareScore() {
        const shareText = `I scored ${winScore.textContent} points in MindMatch Memory Game! 🧠\nTime: ${winTime.textContent} | Moves: ${winMoves.textContent}\nTry to beat my score!`;
        
        // Check if Web Share API is available
        if (navigator.share) {
            navigator.share({
                title: 'My MindMatch Score',
                text: shareText,
                url: window.location.href
            });
        } else {
            // Fallback: copy to clipboard
            navigator.clipboard.writeText(shareText).then(() => {
                alert('Score copied to clipboard! Share it with your friends.');
            });
        }
    }
    
    // Handle keyboard shortcuts
    function handleKeyboardShortcuts(e) {
        // Don't trigger shortcuts when user is typing
        if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') {
            return;
        }
        
        switch(e.key) {
            case 'Escape':
                if (gameScreen.style.display === 'block') {
                    togglePause();
                }
                break;
            case 'r':
            case 'R':
                if (gameScreen.style.display === 'block' && e.ctrlKey) {
                    restartGame();
                }
                break;
        }
    }
    
    // Play sound
    function playSound(audioElement) {
        // Clone the audio element to allow overlapping sounds
        const sound = audioElement.cloneNode();
        sound.volume = 0.5;
        sound.play().catch(e => console.log("Audio play failed:", e));
    }
    
    // Check and save best score
    function checkAndSaveBestScore(score, stars) {
        const key = `bestScore_${gameState.difficulty}`;
        const currentBest = localStorage.getItem(key);
        
        if (!currentBest) {
            // No best score yet, save current
            const bestScoreData = {
                score: score,
                time: gameState.time,
                moves: gameState.moves,
                stars: stars,
                date: new Date().toISOString()
            };
            localStorage.setItem(key, JSON.stringify(bestScoreData));
            return true;
        }
        
        const bestScore = JSON.parse(currentBest);
        
        // Compare scores (higher is better)
        if (score > bestScore.score || (score === bestScore.score && gameState.time < bestScore.time)) {
            // New best score
            const bestScoreData = {
                score: score,
                time: gameState.time,
                moves: gameState.moves,
                stars: stars,
                date: new Date().toISOString()
            };
            localStorage.setItem(key, JSON.stringify(bestScoreData));
            return true;
        }
        
        return false;
    }
    
    // Load and display best scores
    function loadBestScores() {
        ['easy', 'medium', 'hard'].forEach(difficulty => {
            const key = `bestScore_${difficulty}`;
            const bestScore = localStorage.getItem(key);
            const elementId = `${difficulty}BestScore`;
            const element = document.getElementById(elementId);
            
            if (bestScore) {
                const data = JSON.parse(bestScore);
                const minutes = Math.floor(data.time / 60);
                const seconds = data.time % 60;
                element.textContent = `${data.moves} moves in ${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
            } else {
                element.textContent = '-- moves in --:--';
            }
        });
    }
    
    // Initialize the game
    init();
});