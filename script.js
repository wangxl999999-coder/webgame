class Game2048 {
    constructor() {
        this.board = [];
        this.score = 0;
        this.bestScore = this.getBestScore();
        this.gameOver = false;
        this.gameWon = false;
        this.gridSize = 4;
        
        this.init();
        this.bindEvents();
    }
    
    init() {
        this.board = Array(this.gridSize).fill().map(() => Array(this.gridSize).fill(0));
        this.score = 0;
        this.gameOver = false;
        this.gameWon = false;
        
        this.createBoard();
        this.addRandomTile();
        this.addRandomTile();
        this.updateDisplay();
        this.hideGameMessage();
    }
    
    createBoard() {
        const gameBoard = document.getElementById('gameBoard');
        gameBoard.innerHTML = '';
        
        for (let row = 0; row < this.gridSize; row++) {
            for (let col = 0; col < this.gridSize; col++) {
                const cell = document.createElement('div');
                cell.className = 'cell';
                cell.dataset.row = row;
                cell.dataset.col = col;
                gameBoard.appendChild(cell);
            }
        }
    }
    
    addRandomTile() {
        const emptyCells = [];
        for (let row = 0; row < this.gridSize; row++) {
            for (let col = 0; col < this.gridSize; col++) {
                if (this.board[row][col] === 0) {
                    emptyCells.push({ row, col });
                }
            }
        }
        
        if (emptyCells.length === 0) return false;
        
        const randomCell = emptyCells[Math.floor(Math.random() * emptyCells.length)];
        const value = Math.random() < 0.9 ? 2 : 4;
        
        this.board[randomCell.row][randomCell.col] = value;
        this.animateNewTile(randomCell.row, randomCell.col, value);
        
        return true;
    }
    
    animateNewTile(row, col, value) {
        const cells = document.querySelectorAll('.cell');
        const index = row * this.gridSize + col;
        const cell = cells[index];
        
        const existingTile = cell.querySelector('.tile');
        if (existingTile) {
            existingTile.remove();
        }
        
        const tile = document.createElement('div');
        tile.className = `tile tile-${value} tile-new`;
        tile.textContent = value;
        cell.appendChild(tile);
    }
    
    animateMergedTile(row, col, value) {
        const cells = document.querySelectorAll('.cell');
        const index = row * this.gridSize + col;
        const cell = cells[index];
        
        const existingTile = cell.querySelector('.tile');
        if (existingTile) {
            existingTile.remove();
        }
        
        const tile = document.createElement('div');
        tile.className = `tile tile-${value > 2048 ? 'super' : value} tile-merged`;
        tile.textContent = value;
        cell.appendChild(tile);
    }
    
    updateDisplay() {
        document.getElementById('score').textContent = this.score;
        document.getElementById('bestScore').textContent = this.bestScore;
        
        const cells = document.querySelectorAll('.cell');
        
        for (let row = 0; row < this.gridSize; row++) {
            for (let col = 0; col < this.gridSize; col++) {
                const index = row * this.gridSize + col;
                const cell = cells[index];
                const value = this.board[row][col];
                
                const existingTile = cell.querySelector('.tile');
                if (existingTile) {
                    existingTile.remove();
                }
                
                if (value !== 0) {
                    const tile = document.createElement('div');
                    tile.className = `tile tile-${value > 2048 ? 'super' : value}`;
                    tile.textContent = value;
                    cell.appendChild(tile);
                }
            }
        }
    }
    
    move(direction) {
        if (this.gameOver) return;
        
        let moved = false;
        const previousBoard = JSON.stringify(this.board);
        
        switch (direction) {
            case 'up':
                moved = this.moveUp();
                break;
            case 'down':
                moved = this.moveDown();
                break;
            case 'left':
                moved = this.moveLeft();
                break;
            case 'right':
                moved = this.moveRight();
                break;
        }
        
        if (moved) {
            this.addRandomTile();
            this.updateDisplay();
            
            if (this.checkWin()) {
                this.showWinMessage();
                this.gameWon = true;
            } else if (!this.canMove()) {
                this.showGameOverMessage();
                this.gameOver = true;
            }
        }
    }
    
    moveLeft() {
        let moved = false;
        
        for (let row = 0; row < this.gridSize; row++) {
            const newRow = this.processLine(this.board[row].slice());
            if (JSON.stringify(this.board[row]) !== JSON.stringify(newRow)) {
                this.board[row] = newRow;
                moved = true;
            }
        }
        
        return moved;
    }
    
    moveRight() {
        let moved = false;
        
        for (let row = 0; row < this.gridSize; row++) {
            const reversed = this.board[row].slice().reverse();
            const newRow = this.processLine(reversed).reverse();
            if (JSON.stringify(this.board[row]) !== JSON.stringify(newRow)) {
                this.board[row] = newRow;
                moved = true;
            }
        }
        
        return moved;
    }
    
    moveUp() {
        let moved = false;
        
        for (let col = 0; col < this.gridSize; col++) {
            const column = [];
            for (let row = 0; row < this.gridSize; row++) {
                column.push(this.board[row][col]);
            }
            
            const newColumn = this.processLine(column);
            
            for (let row = 0; row < this.gridSize; row++) {
                if (this.board[row][col] !== newColumn[row]) {
                    this.board[row][col] = newColumn[row];
                    moved = true;
                }
            }
        }
        
        return moved;
    }
    
    moveDown() {
        let moved = false;
        
        for (let col = 0; col < this.gridSize; col++) {
            const column = [];
            for (let row = this.gridSize - 1; row >= 0; row--) {
                column.push(this.board[row][col]);
            }
            
            const newColumn = this.processLine(column);
            
            for (let row = this.gridSize - 1; row >= 0; row--) {
                const index = this.gridSize - 1 - row;
                if (this.board[row][col] !== newColumn[index]) {
                    this.board[row][col] = newColumn[index];
                    moved = true;
                }
            }
        }
        
        return moved;
    }
    
    processLine(line) {
        const filtered = line.filter(num => num !== 0);
        const result = [];
        let i = 0;
        
        while (i < filtered.length) {
            if (i + 1 < filtered.length && filtered[i] === filtered[i + 1]) {
                const mergedValue = filtered[i] * 2;
                result.push(mergedValue);
                this.score += mergedValue;
                
                if (this.score > this.bestScore) {
                    this.bestScore = this.score;
                    this.setBestScore(this.bestScore);
                }
                
                i += 2;
            } else {
                result.push(filtered[i]);
                i++;
            }
        }
        
        while (result.length < this.gridSize) {
            result.push(0);
        }
        
        return result;
    }
    
    canMove() {
        for (let row = 0; row < this.gridSize; row++) {
            for (let col = 0; col < this.gridSize; col++) {
                if (this.board[row][col] === 0) return true;
                
                if (col + 1 < this.gridSize && this.board[row][col] === this.board[row][col + 1]) {
                    return true;
                }
                
                if (row + 1 < this.gridSize && this.board[row][col] === this.board[row + 1][col]) {
                    return true;
                }
            }
        }
        
        return false;
    }
    
    checkWin() {
        for (let row = 0; row < this.gridSize; row++) {
            for (let col = 0; col < this.gridSize; col++) {
                if (this.board[row][col] === 2048) {
                    return true;
                }
            }
        }
        return false;
    }
    
    showGameOverMessage() {
        const message = document.getElementById('gameMessage');
        const title = document.getElementById('messageTitle');
        const text = document.getElementById('messageText');
        
        title.textContent = '游戏结束';
        text.textContent = `最终得分: ${this.score}`;
        message.classList.add('show');
    }
    
    showWinMessage() {
        const message = document.getElementById('gameMessage');
        const title = document.getElementById('messageTitle');
        const text = document.getElementById('messageText');
        
        title.textContent = '恭喜你！';
        text.textContent = `你成功合成了 2048！得分: ${this.score}`;
        message.classList.add('show');
    }
    
    hideGameMessage() {
        const message = document.getElementById('gameMessage');
        message.classList.remove('show');
    }
    
    getBestScore() {
        const saved = localStorage.getItem('bestScore');
        return saved ? parseInt(saved, 10) : 0;
    }
    
    setBestScore(score) {
        localStorage.setItem('bestScore', score.toString());
    }
    
    bindEvents() {
        document.getElementById('newGameBtn').addEventListener('click', () => {
            this.init();
        });
        
        document.getElementById('retryBtn').addEventListener('click', () => {
            this.init();
        });
        
        document.addEventListener('keydown', (e) => {
            switch (e.key) {
                case 'ArrowUp':
                    e.preventDefault();
                    this.move('up');
                    break;
                case 'ArrowDown':
                    e.preventDefault();
                    this.move('down');
                    break;
                case 'ArrowLeft':
                    e.preventDefault();
                    this.move('left');
                    break;
                case 'ArrowRight':
                    e.preventDefault();
                    this.move('right');
                    break;
            }
        });
        
        let touchStartX = 0;
        let touchStartY = 0;
        
        const gameBoard = document.getElementById('gameBoard');
        
        gameBoard.addEventListener('touchstart', (e) => {
            touchStartX = e.touches[0].clientX;
            touchStartY = e.touches[0].clientY;
        }, { passive: true });
        
        gameBoard.addEventListener('touchend', (e) => {
            if (!touchStartX || !touchStartY) return;
            
            const touchEndX = e.changedTouches[0].clientX;
            const touchEndY = e.changedTouches[0].clientY;
            
            const diffX = touchEndX - touchStartX;
            const diffY = touchEndY - touchStartY;
            
            const minSwipeDistance = 50;
            
            if (Math.abs(diffX) > Math.abs(diffY)) {
                if (Math.abs(diffX) > minSwipeDistance) {
                    if (diffX > 0) {
                        this.move('right');
                    } else {
                        this.move('left');
                    }
                }
            } else {
                if (Math.abs(diffY) > minSwipeDistance) {
                    if (diffY > 0) {
                        this.move('down');
                    } else {
                        this.move('up');
                    }
                }
            }
            
            touchStartX = 0;
            touchStartY = 0;
        }, { passive: true });
    }
}

document.addEventListener('DOMContentLoaded', () => {
    new Game2048();
});
