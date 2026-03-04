/* ============================================
   MINI GAMES MODULE
   ============================================ */

const Games = {
    currentGame: null,
    gameData: {},

    // ====== REFLEX TEST ======
    startReflex() {
        this.currentGame = 'reflex';
        this.gameData = { state: 'idle', startTime: 0, timeout: null };
        const content = document.getElementById('game-content');
        content.innerHTML = `
      <h2 style="text-align:center;margin-bottom:16px;">⚡ Reflex Teszt</h2>
      <p style="text-align:center;color:var(--text-secondary);margin-bottom:20px;">Koppints, amikor a doboz ZÖLDRE vált!</p>
      <div class="reflex-area" id="reflex-area">
        <span class="reflex-text" id="reflex-text">Koppints az indításhoz</span>
      </div>
      <div class="reflex-result" id="reflex-result"></div>
    `;

        const area = document.getElementById('reflex-area');
        area.addEventListener('click', () => this.handleReflexTap());
    },

    handleReflexTap() {
        const area = document.getElementById('reflex-area');
        const text = document.getElementById('reflex-text');
        const result = document.getElementById('reflex-result');

        if (this.gameData.state === 'idle') {
            // Start waiting
            this.gameData.state = 'waiting';
            area.className = 'reflex-area waiting';
            text.textContent = 'Várj a zöldre...';
            result.innerHTML = '';

            const delay = 1500 + Math.random() * 3000;
            this.gameData.timeout = setTimeout(() => {
                this.gameData.state = 'go';
                this.gameData.startTime = performance.now();
                area.className = 'reflex-area go';
                text.textContent = 'MOST! KOPPINTS!';
            }, delay);

        } else if (this.gameData.state === 'waiting') {
            // Too early
            clearTimeout(this.gameData.timeout);
            this.gameData.state = 'idle';
            area.className = 'reflex-area';
            text.textContent = 'Túl korán! Koppints újra!';
            result.innerHTML = '<p style="color:var(--danger);font-weight:600;">⚠️ Túl hamar nyomtad meg!</p>';

        } else if (this.gameData.state === 'go') {
            // Measure reaction
            const reactionTime = Math.round(performance.now() - this.gameData.startTime);
            this.gameData.state = 'idle';
            area.className = 'reflex-area';
            text.textContent = 'Koppints a próbálkozáshoz!';

            let rating = '';
            let points = 0;
            if (reactionTime < 200) { rating = '🏆 Szuper gyors!'; points = 30; }
            else if (reactionTime < 300) { rating = '⚡ Nagyon jó!'; points = 20; }
            else if (reactionTime < 400) { rating = '👍 Jó reflex!'; points = 15; }
            else if (reactionTime < 500) { rating = '😊 Átlagos'; points = 10; }
            else { rating = '🐌 Gyakorolj még!'; points = 5; }

            result.innerHTML = `
        <div class="reflex-time">${reactionTime} ms</div>
        <p style="font-size:18px;margin:8px 0;">${rating}</p>
        <p style="color:var(--success);font-weight:600;">+${points} pont!</p>
      `;

            // Save best score
            const best = parseInt(localStorage.getItem('reflex_best') || '9999');
            if (reactionTime < best) {
                localStorage.setItem('reflex_best', reactionTime);
                document.getElementById('reflex-best').textContent = reactionTime + ' ms';
            }

            // Award points
            if (typeof App !== 'undefined') {
                App.addPoints(points);
                App.incrementStat('gamesPlayed');
            }
        }
    },

    // ====== MEMORY GAME ======
    startMemory() {
        this.currentGame = 'memory';
        const emojis = ['🎮', '🎨', '💪', '🧠', '🔥', '⭐', '🎯', '💎'];
        const cards = [...emojis, ...emojis].sort(() => Math.random() - 0.5);

        this.gameData = {
            cards,
            flipped: [],
            matched: [],
            moves: 0,
            pairs: 0,
            locked: false
        };

        const content = document.getElementById('game-content');
        content.innerHTML = `
      <h2 style="text-align:center;margin-bottom:16px;">🧠 Memória Játék</h2>
      <div class="memory-stats">
        <span>Lépések: <strong id="memory-moves">0</strong></span>
        <span>Párok: <strong id="memory-pairs">0</strong>/8</span>
      </div>
      <div class="memory-grid" id="memory-grid">
        ${cards.map((emoji, i) => `
          <div class="memory-card" data-index="${i}" data-emoji="${emoji}">
            <span style="opacity:0;">${emoji}</span>
          </div>
        `).join('')}
      </div>
    `;

        document.querySelectorAll('.memory-card').forEach(card => {
            card.addEventListener('click', () => this.handleMemoryFlip(card));
        });
    },

    handleMemoryFlip(card) {
        if (this.gameData.locked) return;
        const index = parseInt(card.dataset.index);
        if (this.gameData.flipped.includes(index) || this.gameData.matched.includes(index)) return;

        // Flip card
        card.classList.add('flipped');
        card.querySelector('span').style.opacity = '1';
        this.gameData.flipped.push(index);

        if (this.gameData.flipped.length === 2) {
            this.gameData.moves++;
            document.getElementById('memory-moves').textContent = this.gameData.moves;
            this.gameData.locked = true;

            const [i1, i2] = this.gameData.flipped;
            const e1 = this.gameData.cards[i1];
            const e2 = this.gameData.cards[i2];

            if (e1 === e2) {
                // Match!
                this.gameData.matched.push(i1, i2);
                this.gameData.pairs++;
                document.getElementById('memory-pairs').textContent = this.gameData.pairs;

                setTimeout(() => {
                    document.querySelectorAll(`.memory-card[data-index="${i1}"]`)[0].classList.add('matched');
                    document.querySelectorAll(`.memory-card[data-index="${i2}"]`)[0].classList.add('matched');
                }, 300);

                this.gameData.flipped = [];
                this.gameData.locked = false;

                // Check win
                if (this.gameData.pairs === 8) {
                    this.memoryWin();
                }
            } else {
                // No match
                setTimeout(() => {
                    document.querySelectorAll('.memory-card.flipped:not(.matched)').forEach(c => {
                        c.classList.remove('flipped');
                        c.querySelector('span').style.opacity = '0';
                    });
                    this.gameData.flipped = [];
                    this.gameData.locked = false;
                }, 800);
            }
        }
    },

    memoryWin() {
        const moves = this.gameData.moves;
        let points = 0;
        if (moves <= 12) points = 30;
        else if (moves <= 16) points = 25;
        else if (moves <= 20) points = 20;
        else if (moves <= 25) points = 15;
        else points = 10;

        // Save best
        const best = parseInt(localStorage.getItem('memory_best') || '999');
        if (moves < best) {
            localStorage.setItem('memory_best', moves);
            document.getElementById('memory-best').textContent = moves + ' lépés';
        }

        if (typeof App !== 'undefined') {
            App.addPoints(points);
            App.incrementStat('gamesPlayed');
            App.showModal('🏆', 'Gratulálok!', `${moves} lépésből sikerült! +${points} pont!`);
        }
    },

    // ====== MATH CHALLENGE ======
    startMath() {
        this.currentGame = 'math';
        this.gameData = {
            score: 0,
            timeLeft: 30,
            timer: null,
            active: false
        };

        const content = document.getElementById('game-content');
        content.innerHTML = `
      <div class="math-container">
        <h2 style="text-align:center;margin-bottom:8px;">🔢 Matek Kihívás</h2>
        <p style="text-align:center;color:var(--text-secondary);margin-bottom:16px;">30 másodperces fejszámolás!</p>
        <div class="math-timer-bar">
          <div class="math-timer-fill" id="math-timer-fill" style="width:100%"></div>
        </div>
        <div class="math-score-display">Pontod: <span id="math-score">0</span></div>
        <div class="math-problem" id="math-problem">Kész?</div>
        <div class="math-answers" id="math-answers">
          <button class="btn-primary" id="math-start-btn" style="grid-column:span 2;">▶️ Indítás</button>
        </div>
      </div>
    `;

        document.getElementById('math-start-btn').addEventListener('click', () => this.startMathRound());
    },

    startMathRound() {
        this.gameData.active = true;
        this.gameData.score = 0;
        this.gameData.timeLeft = 30;

        document.getElementById('math-score').textContent = '0';
        this.generateMathProblem();

        this.gameData.timer = setInterval(() => {
            this.gameData.timeLeft -= 0.1;
            const pct = (this.gameData.timeLeft / 30) * 100;
            document.getElementById('math-timer-fill').style.width = pct + '%';

            if (this.gameData.timeLeft <= 0) {
                this.endMathGame();
            }
        }, 100);
    },

    generateMathProblem() {
        if (!this.gameData.active) return;

        const ops = ['+', '-', '×'];
        const op = ops[Math.floor(Math.random() * ops.length)];
        let a, b, answer;

        switch (op) {
            case '+':
                a = Math.floor(Math.random() * 50) + 10;
                b = Math.floor(Math.random() * 50) + 10;
                answer = a + b;
                break;
            case '-':
                a = Math.floor(Math.random() * 50) + 30;
                b = Math.floor(Math.random() * 30) + 5;
                answer = a - b;
                break;
            case '×':
                a = Math.floor(Math.random() * 12) + 2;
                b = Math.floor(Math.random() * 12) + 2;
                answer = a * b;
                break;
        }

        // Generate wrong answers
        const wrongAnswers = new Set();
        while (wrongAnswers.size < 3) {
            const offset = Math.floor(Math.random() * 20) - 10;
            const wrong = answer + offset;
            if (wrong !== answer && wrong > 0) wrongAnswers.add(wrong);
        }

        const options = [answer, ...wrongAnswers].sort(() => Math.random() - 0.5);

        document.getElementById('math-problem').textContent = `${a} ${op} ${b} = ?`;
        const answersDiv = document.getElementById('math-answers');
        answersDiv.innerHTML = options.map(opt => `
      <button class="math-answer-btn" data-answer="${opt}" data-correct="${opt === answer}">${opt}</button>
    `).join('');

        answersDiv.querySelectorAll('.math-answer-btn').forEach(btn => {
            btn.addEventListener('click', () => this.handleMathAnswer(btn));
        });
    },

    handleMathAnswer(btn) {
        if (!this.gameData.active) return;
        const correct = btn.dataset.correct === 'true';

        if (correct) {
            btn.classList.add('correct');
            this.gameData.score++;
            document.getElementById('math-score').textContent = this.gameData.score;
            setTimeout(() => this.generateMathProblem(), 300);
        } else {
            btn.classList.add('wrong');
            // Show correct answer
            document.querySelectorAll('.math-answer-btn[data-correct="true"]').forEach(b => b.classList.add('correct'));
            setTimeout(() => this.generateMathProblem(), 600);
        }
    },

    endMathGame() {
        clearInterval(this.gameData.timer);
        this.gameData.active = false;

        const score = this.gameData.score;
        let points = 0;
        if (score >= 15) points = 30;
        else if (score >= 10) points = 25;
        else if (score >= 7) points = 20;
        else if (score >= 4) points = 15;
        else points = 10;

        const best = parseInt(localStorage.getItem('math_best') || '0');
        if (score > best) {
            localStorage.setItem('math_best', score);
            document.getElementById('math-best').textContent = score + ' pont';
        }

        document.getElementById('math-problem').textContent = `Vége! ${score} helyes válasz`;
        document.getElementById('math-answers').innerHTML = `
      <button class="btn-primary" style="grid-column:span 2;" onclick="Games.startMathRound()">🔄 Újra</button>
    `;

        if (typeof App !== 'undefined') {
            App.addPoints(points);
            App.incrementStat('gamesPlayed');
            App.showModal('🔢', 'Szép volt!', `${score} helyes válasz! +${points} pont!`);
        }
    },

    // ====== QUICK DRAW GAME ======
    startDraw() {
        const content = document.getElementById('game-content');
        const prompts = ['Macska 🐱', 'Ház 🏠', 'Fa 🌳', 'Autó 🚗', 'Pizza 🍕', 'Nap ☀️', 'Hordó 🛢️', 'Bögre ☕'];
        const prompt = prompts[Math.floor(Math.random() * prompts.length)];

        content.innerHTML = `
            <div class="draw-game">
                <div class="draw-prompt" id="draw-prompt">Rajzold le: ${prompt}</div>
                <div class="draw-canvas-container">
                    <canvas id="draw-canvas"></canvas>
                </div>
                <div class="draw-controls">
                    <button class="btn-draw-clear" id="draw-clear">Törlés</button>
                    <button class="btn-primary" id="draw-done">Kész!</button>
                </div>
                <div class="game-timer" id="draw-timer">15 mp</div>
            </div>
        `;

        const canvas = document.getElementById('draw-canvas');
        if (!canvas) return;
        const ctx = canvas.getContext('2d');

        const rect = canvas.parentNode.getBoundingClientRect();
        canvas.width = rect.width;
        canvas.height = rect.width; // Square

        ctx.strokeStyle = '#0a0a1a';
        ctx.lineWidth = 4;
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';

        let isDrawing = false;
        let lastX = 0;
        let lastY = 0;

        const getPos = (e) => {
            const r = canvas.getBoundingClientRect();
            const clientX = e.touches ? e.touches[0].clientX : e.clientX;
            const clientY = e.touches ? e.touches[0].clientY : e.clientY;
            return {
                x: clientX - r.left,
                y: clientY - r.top
            };
        };

        const start = (e) => {
            isDrawing = true;
            const pos = getPos(e);
            [lastX, lastY] = [pos.x, pos.y];
        };

        const draw = (e) => {
            if (!isDrawing) return;
            if (e.cancelable) e.preventDefault();
            const pos = getPos(e);
            ctx.beginPath();
            ctx.moveTo(lastX, lastY);
            ctx.lineTo(pos.x, pos.y);
            ctx.stroke();
            [lastX, lastY] = [pos.x, pos.y];
        };

        const stop = () => isDrawing = false;

        canvas.addEventListener('mousedown', start);
        canvas.addEventListener('mousemove', draw);
        window.addEventListener('mouseup', stop);
        canvas.addEventListener('touchstart', start, { passive: false });
        canvas.addEventListener('touchmove', draw, { passive: false });
        canvas.addEventListener('touchend', stop);

        document.getElementById('draw-clear').onclick = () => {
            ctx.clearRect(0, 0, canvas.width, canvas.height);
        };

        let timeLeft = 15;
        const timer = setInterval(() => {
            timeLeft--;
            const timerElem = document.getElementById('draw-timer');
            if (timerElem) timerElem.innerText = `${timeLeft} mp`;
            if (timeLeft <= 0) {
                clearInterval(timer);
                finish();
            }
        }, 1000);

        const finish = () => {
            clearInterval(timer);
            App.playSound('success');
            App.addPoints(25);

            const drawings = parseInt(localStorage.getItem('drawings_count') || 0) + 1;
            localStorage.setItem('drawings_count', drawings);
            const countElem = document.getElementById('draw-count');
            if (countElem) countElem.innerText = `${drawings} db`;

            App.showModal('🎨', 'Szép rajz!', 'Kaptál 25 pontot a művészetedért!');
            App.switchTab('home');
        };

        document.getElementById('draw-done').onclick = finish;

        this.gameData.timer = timer;
    },

    // Clean up on game exit
    cleanup() {
        if (this.gameData.timer) clearInterval(this.gameData.timer);
        if (this.gameData.timeout) clearTimeout(this.gameData.timeout);
        this.currentGame = null;
        this.gameData = {};
    }
};
