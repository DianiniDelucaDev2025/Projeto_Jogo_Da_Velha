const cells = document.querySelectorAll('.cell');
const statusText = document.getElementById('status-cda');
const scoreXElement = document.getElementById('score-x');
const scoreOElement = document.getElementById('score-o');
const inputX = document.getElementById('name-x');
const inputO = document.getElementById('name-o');
const displayX = document.getElementById('display-name-x');
const displayO = document.getElementById('display-name-o');

let scoreX = 0, scoreO = 0;
let currentPlayer = 'X';
let gameActive = true;
let isPvP = false;
let userSymbol = 'X';
let movesX = [], movesO = [];

const winConditions = [
    [0,1,2],[3,4,5],[6,7,8], // H
    [0,3,6],[1,4,7],[2,5,8], // V
    [0,4,8],[2,4,6]          // D
];

// Gerenciamento de Modo e Nomes
document.getElementById('pve-btn').onclick = () => {
    isPvP = false;
    toggleActiveBtn('pve-btn', 'pvp-btn');
    document.getElementById('group-o').classList.add('hidden');
    updateNames();
    restartGame();
};

document.getElementById('pvp-btn').onclick = () => {
    isPvP = true;
    toggleActiveBtn('pvp-btn', 'pve-btn');
    document.getElementById('group-o').classList.remove('hidden');
    updateNames();
    restartGame();
};

function toggleActiveBtn(activeId, inactiveId) {
    document.getElementById(activeId).classList.add('active');
    document.getElementById(inactiveId).classList.remove('active');
}

function updateNames() {
    displayX.innerText = inputX.value || "Jogador X";
    displayO.innerText = isPvP ? (inputO.value || "Jogador O") : "Computador";
}

inputX.oninput = updateNames;
inputO.oninput = updateNames;

document.getElementById('select-x').onclick = () => {
    userSymbol = 'X';
    toggleActiveBtn('select-x', 'select-o');
    restartGame();
};

document.getElementById('select-o').onclick = () => {
    userSymbol = 'O';
    toggleActiveBtn('select-o', 'select-x');
    restartGame();
};

document.getElementById('reset-btn').onclick = () => {
    scoreX = 0; scoreO = 0;
    scoreXElement.innerText = "0";
    scoreOElement.innerText = "0";
    restartGame();
};

// Lógica do Jogo
cells.forEach(cell => {
    cell.addEventListener('click', () => {
        const i = cell.getAttribute('data-index');
        if (cell.innerText !== '' || !gameActive) return;
        
        // Se for modo CPU, impede o humano de clicar na vez da CPU
        if (!isPvP && currentPlayer !== userSymbol) return;

        executeMove(i);
    });
});

function executeMove(i) {
    let currentQueue = (currentPlayer === 'X') ? movesX : movesO;

    // Lógica Infinita: Remover a 1ª peça ao colocar a 4ª
    if (currentQueue.length === 3) {
        let oldestIndex = currentQueue.shift();
        cells[oldestIndex].innerText = '';
        cells[oldestIndex].classList.remove('x', 'o', 'fading');
    }

    // Registrar nova peça
    currentQueue.push(parseInt(i));
    cells[i].innerText = currentPlayer;
    cells[i].classList.add(currentPlayer.toLowerCase());

    updateFadingState();

    if (checkWin()) {
        processWin();
    } else {
        currentPlayer = (currentPlayer === 'X') ? 'O' : 'X';
        statusText.innerText = `Vez de: ${getName(currentPlayer)}`;
        
        if (!isPvP && currentPlayer !== userSymbol) {
            setTimeout(cpuIntelligence, 600);
        }
    }
}

function updateFadingState() {
    cells.forEach(c => c.classList.remove('fading'));
    if (movesX.length === 3) cells[movesX[0]].classList.add('fading');
    if (movesO.length === 3) cells[movesO[0]].classList.add('fading');
}

function getName(symbol) {
    if (symbol === 'X') return inputX.value || "Jogador X";
    return isPvP ? (inputO.value || "Jogador O") : "Computador";
}

function checkWin() {
    return winConditions.some(combination => {
        return combination.every(index => cells[index].innerText === currentPlayer);
    });
}

function processWin() {
    gameActive = false;
    statusText.innerText = `${getName(currentPlayer)} GANHOU!`;
    if (currentPlayer === 'X') scoreX++; else scoreO++;
    scoreXElement.innerText = scoreX;
    scoreOElement.innerText = scoreO;
    
    // Auto-restart após vitória
    setTimeout(restartGame, 2000);
}

function cpuIntelligence() {
    if (!gameActive) return;
    
    let available = [];
    cells.forEach((c, i) => { if (c.innerText === '') available.push(i); });
    
    if (available.length > 0) {
        // IA básica: tenta ganhar ou bloquear (aleatório por enquanto)
        const move = available[Math.floor(Math.random() * available.length)];
        executeMove(move);
    }
}

function restartGame() {
    movesX = [];
    movesO = [];
    currentPlayer = 'X';
    gameActive = true;
    updateNames();
    statusText.innerText = `Vez de: ${getName('X')}`;
    cells.forEach(c => {
        c.innerText = '';
        c.classList.remove('x', 'o', 'fading');
    });

    // Se o humano escolheu O, a CPU começa como X
    if (!isPvP && userSymbol === 'O') {
        setTimeout(cpuIntelligence, 600);
    }
}