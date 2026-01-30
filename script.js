// Memory Game - Phase 2: Card Flipping and Matching
document.addEventListener('DOMContentLoaded', function() {
    // DOM Elements
    const gameBoard = document.getElementById('gameBoard');
    const movesEl = document.getElementById('moves');
    const timerEl = document.getElementById('timer');
    const matchesEl = document.getElementById('matches');
    const restartBtn = document.getElementById('restartBtn');
    const gameOver = document.getElementById('gameOver');
    const playAgainBtn = document.getElementById('playAgainBtn');
    const finalTime = document.getElementById('finalTime');
    const finalMoves = document.getElementById('finalMoves');
    const finalScore = document.getElementById('finalScore');
    
    // Game state variables
    const gameState = {
        cards: [],
        flippedCards: [],
        matchedPairs: 0,
        moves: 0,
        time: 0,
        timerInterval: null,
        canFlip: true,
        totalPairs: 8,
        gameStarted: false,
        firstCard: null,
        secondCard: null,
        lockBoard: false
    };
    
    // Card symbols (emoji set) - Increased variety
    const cardSymbols = [
        '🐶', '🐱', '🐭', '🐹', '🐰', '🦊', '🐻', '🐼',
        '🐨', '🐯', '🦁', '🐮', '🐷', '🐸', '🐵', '🐔',
        '🐧', '🐦', '🐤', '🦆', '🦅', '🦉', '🦇', '🐺',
        '🐗', '🐴', '🦄', '🐝', '🪱', '🐛', '🦋', '🐌'
    ];
    
    // Audio elements for game sounds
    const audio = {
        flip: new Audio('https://assets.mixkit.co/sfx/preview/mixkit-card-flip-914.mp3'),
        match: new Audio('https://assets.mixkit.co/sfx/preview/mixkit-winning-chimes-2015.mp3'),
        mismatch: new Audio('https://assets.mixkit.co/sfx/preview/mixkit-wrong-answer-fail-notification-946.mp3'),
        win: new Audio('https://assets.mixkit.co/sfx/preview/mixkit-winning-trumpet-2018.mp3')
    };
    
    // Initialize audio volume
    Object.values(audio).forEach(sound => {
        sound.volume = 0.3;
        sound.preload = 'auto';
    });
    
    // Initialize the game
    function init() {
        createCards();
        renderGameBoard();
        setupEventListeners();
        updateGameStatus('Ready to play! Click any card to start.');
    }
    
    // Create cards with random symbols
    function createCards() {
        // Reset game state
        gameState.cards = [];
        gameState.flippedCards = [];
        gameState.matchedPairs = 0;
        gameState.moves = 0;
        gameState.time = 0;
        gameState.canFlip = true;
        gameState.gameStarted = false;
        gameState.firstCard = null;
        gameState.secondCard = null;
        gameState.lockBoard = false;
        
        // Update UI
        movesEl.textContent = '0';
        matchesEl.textContent = '0';
        timerEl.textContent = '00:00';
        timerEl.style.color = '#4361ee';
        
        // Clear any existing timer
        if (gameState.timerInterval) {
            clearInterval(gameState.timerInterval);
            gameState.timerInterval = null;
        }
        
        // Hide game over screen
        gameOver.style.display = 'none';
        
        // Select random symbols for this game
        const selectedSymbols = [];
        while (selectedSymbols.length < gameState.totalPairs) {
            const randomSymbol = cardSymbols[Math.floor(Math.random() * cardSymbols.length)];
            if (!selectedSymbols.includes(randomSymbol)) {
                selectedSymbols.push(randomSymbol);
            }
        }
        
        // Create pairs of cards
        gameState.cards = [];
        selectedSymbols.forEach(symbol => {
            const id = Date.now() + Math.random();
            gameState.cards.push({ symbol, matched: false, id: id });
            gameState.cards.push({ symbol, matched: false, id: id + 1 });
        });
        
        // Shuffle cards using Fisher-Yates algorithm
        shuffleCards(gameState.cards);
    }
    
    // Shuffle array using Fisher-Yates algorithm
    function shuffleCards(array) {
        for (let i = array.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [array[i], array[j]] = [array[j], array[i]];
        }
        return array;
    }
    
    // Render game board with cards
    function renderGameBoard() {
        // Clear game board
        gameBoard.innerHTML = '';
        
        // Create card elements
        gameState.cards.forEach((card, index) => {
            const cardElement = document.createElement('div');
            cardElement.className = 'card';
            cardElement.dataset.index = index;
            cardElement.dataset.symbol = card.symbol;
            cardElement.dataset.id = card.id;
            
            // Set card content based on matched state
            if (card.matched) {
                cardElement.classList.add('flipped', 'matched');
            }
            
            cardElement.innerHTML = `
                <div class="card-face card-front">
                    <div class="card-content">${card.symbol}</div>
                </div>
                <div class="card-face card-back">
                    <i class="fas fa-question"></i>
                </div>
            `;
            
            // Add click event if card is not matched
            if (!card.matched) {
                cardElement.addEventListener('click', () => handleCardClick(index, cardElement));
            }
            
            // Add hover effect
            cardElement.addEventListener('mouseenter', () => {
                if (!card.matched && !gameState.lockBoard && 
                    !gameState.flippedCards.includes(index) && 
                    cardElement !== gameState.firstCard && 
                    cardElement !== gameState.secondCard) {
                    cardElement.style.transform = 'scale(1.05)';
                }
            });
            
            cardElement.addEventListener('mouseleave', () => {
                if (!card.matched && !gameState.lockBoard && 
                    !gameState.flippedCards.includes(index) && 
                    cardElement !== gameState.firstCard && 
                    cardElement !== gameState.secondCard) {
                    cardElement.style.transform = 'scale(1)';
                }
            });
            
            gameBoard.appendChild(cardElement);
        });
    }
    
    // Handle card click
    function handleCardClick(index, cardElement) {
        // Prevent clicking if: board is locked, card is already matched, or card is already flipped
        if (gameState.lockBoard || 
            gameState.cards[index].matched || 
            gameState.flippedCards.includes(index) || 
            cardElement === gameState.firstCard) {
            return;
        }
        
        // Start timer on first card flip if game hasn't started
        if (!gameState.gameStarted) {
            startTimer();
            gameState.gameStarted = true;
            updateGameStatus('Game started! Find matching pairs.');
        }
        
        // Play flip sound
        playSound(audio.flip);
        
        // Flip the card
        flipCard(index, cardElement);
        
        // Add to flipped cards array
        gameState.flippedCards.push(index);
        
        // Store first and second card
        if (!gameState.firstCard) {
            gameState.firstCard = cardElement;
            gameState.firstCard.dataset.index = index;
            return;
        }
        
        gameState.secondCard = cardElement;
        gameState.secondCard.dataset.index = index;
        
        // Lock the board to prevent further clicks
        gameState.lockBoard = true;
        
        // Increment moves
        gameState.moves++;
        movesEl.textContent = gameState.moves;
        
        // Check for match
        checkForMatch();
    }
    
    // Flip a card with animation
    function flipCard(index, cardElement) {
        cardElement.classList.add('flipped');
        
        // Add subtle bounce effect
        cardElement.style.transform = 'rotateY(180deg) scale(1.1)';
        setTimeout(() => {
            cardElement.style.transform = 'rotateY(180deg) scale(1)';
        }, 150);
    }
    
    // Check if two flipped cards match
    function checkForMatch() {
        const isMatch = gameState.firstCard.dataset.symbol === gameState.secondCard.dataset.symbol;
        
        if (isMatch) {
            // Match found
            handleMatch();
        } else {
            // No match
            handleMismatch();
        }
    }
    
    // Handle matching cards
    function handleMatch() {
        // Play match sound
        playSound(audio.match);
        
        // Get card indices
        const firstIndex = parseInt(gameState.firstCard.dataset.index);
        const secondIndex = parseInt(gameState.secondCard.dataset.index);
        
        // Mark cards as matched in game state
        gameState.cards[firstIndex].matched = true;
        gameState.cards[secondIndex].matched = true;
        
        // Update UI for matched cards
        gameState.firstCard.classList.add('matched');
        gameState.secondCard.classList.add('matched');
        
        // Add match celebration animation
        gameState.firstCard.style.animation = 'match 0.5s ease';
        gameState.secondCard.style.animation = 'match 0.5s ease';
        
        // Update match counter
        gameState.matchedPairs++;
        matchesEl.textContent = gameState.matchedPairs;
        
        // Update score color based on performance
        updateScoreColor();
        
        // Check if game is complete
        if (gameState.matchedPairs === gameState.totalPairs) {
            setTimeout(() => endGame(), 800);
        }
        
        // Reset for next turn
        resetTurn();
    }
    
    // Handle mismatched cards
    function handleMismatch() {
        // Play mismatch sound
        playSound(audio.mismatch);
        
        // Add shake animation to mismatched cards
        gameState.firstCard.style.animation = 'shake 0.5s ease';
        gameState.secondCard.style.animation = 'shake 0.5s ease';
        
        // Flip cards back after delay
        setTimeout(() => {
            gameState.firstCard.classList.remove('flipped');
            gameState.secondCard.classList.remove('flipped');
            gameState.firstCard.style.animation = '';
            gameState.secondCard.style.animation = '';
            
            // Add bounce back effect
            gameState.firstCard.style.transform = 'scale(0.95)';
            gameState.secondCard.style.transform = 'scale(0.95)';
            setTimeout(() => {
                gameState.firstCard.style.transform = 'scale(1)';
                gameState.secondCard.style.transform = 'scale(1)';
                resetTurn();
            }, 150);
        }, 1000);
    }
    
    // Reset turn variables
    function resetTurn() {
        // Clear flipped cards array
        gameState.flippedCards = [];
        
        // Reset first and second card references
        gameState.firstCard = null;
        gameState.secondCard = null;
        
        // Unlock the board
        gameState.lockBoard = false;
    }
    
    // Update score color based on moves
    function updateScoreColor() {
        const maxMoves = gameState.totalPairs * 3;
        const movePercentage = (gameState.moves / maxMoves) * 100;
        
        if (movePercentage <= 50) {
            movesEl.style.color = '#4CAF50'; // Green for good performance
        } else if (movePercentage <= 75) {
            movesEl.style.color = '#FF9800'; // Orange for average performance
        } else {
            movesEl.style.color = '#F44336'; // Red for poor performance
        }
    }
    
    // Play sound
    function playSound(sound) {
        // Reset sound to beginning and play
        sound.currentTime = 0;
        sound.play().catch(e => {
            // Silently handle autoplay restrictions
            console.log("Audio play failed:", e);
        });
    }
    
    // Start timer
    function startTimer() {
        gameState.timerInterval = setInterval(() => {
            gameState.time++;
            updateTimerDisplay();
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
        }
    }
    
    // Update game status message
    function updateGameStatus(message) {
        // Optional: Add a status bar if needed
        console.log(`Game Status: ${message}`);
    }
    
    // End the game
    function endGame() {
        // Stop timer
        clearInterval(gameState.timerInterval);
        
        // Play win sound
        playSound(audio.win);
        
        // Update final stats
        finalTime.textContent = timerEl.textContent;
        finalMoves.textContent = gameState.moves;
        
        // Calculate score
        const score = calculateScore();
        finalScore.textContent = score;
        
        // Determine performance message
        const performance = getPerformanceMessage();
        
        // Update game over message
        document.querySelector('.game-over-content p').textContent = performance;
        
        // Show game over screen with animation
        gameOver.style.display = 'flex';
        gameOver.style.animation = 'fadeIn 0.5s ease';
        
        // Add celebration effect to all matched cards
        const matchedCards = document.querySelectorAll('.card.matched');
        matchedCards.forEach((card, index) => {
            setTimeout(() => {
                card.style.animation = 'celebrate 0.5s ease';
                setTimeout(() => {
                    card.style.animation = '';
                }, 500);
            }, index * 100);
        });
    }
    
    // Calculate final score
    function calculateScore() {
        // Base score calculation
        const timeBonus = Math.max(0, 1000 - gameState.time * 5);
        const moveBonus = Math.max(0, 500 - gameState.moves * 10);
        const baseScore = timeBonus + moveBonus;
        
        // Apply difficulty multiplier (based on moves efficiency)
        const efficiency = gameState.moves / (gameState.totalPairs * 2);
        const multiplier = efficiency < 1.5 ? 2 : efficiency < 2 ? 1.5 : 1;
        
        return Math.floor(baseScore * multiplier);
    }
    
    // Get performance message based on score
    function getPerformanceMessage() {
        const score = calculateScore();
        
        if (score > 1500) {
            return "Outstanding! You have a photographic memory! 🏆";
        } else if (score > 1000) {
            return "Excellent! Your memory skills are impressive! 🌟";
        } else if (score > 500) {
            return "Great job! You found all the matches! 👍";
        } else {
            return "Good effort! Keep practicing to improve! 💪";
        }
    }
    
    // Set up event listeners
    function setupEventListeners() {
        // Restart button
        restartBtn.addEventListener('click', () => {
            createCards();
            renderGameBoard();
            updateGameStatus('Game restarted! Click any card to start.');
        });
        
        // Play again button
        playAgainBtn.addEventListener('click', () => {
            createCards();
            renderGameBoard();
            updateGameStatus('New game started! Click any card to begin.');
        });
        
        // Keyboard shortcuts
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape' && gameOver.style.display === 'flex') {
                gameOver.style.display = 'none';
                createCards();
                renderGameBoard();
            }
            if (e.key === 'r' || e.key === 'R') {
                if (e.ctrlKey) {
                    createCards();
                    renderGameBoard();
                    updateGameStatus('Game restarted!');
                }
            }
        });
    }
    
    // Initialize the game
    init();
});