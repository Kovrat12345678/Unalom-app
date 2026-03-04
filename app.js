/* ============================================
   UNALOM APP - Main Application Logic
   ============================================ */

const App = {
    // State
    userData: null,
    currentChallenges: [],
    completedToday: [],
    currentMood: 'neutral',
    lastSpinDate: null,

    // ====== INITIALIZATION ======
    init() {
        this.loadUserData();
        this.setupSplash();
        this.setupAudio();
    },

    setupAudio() {
        this.sounds = {
            click: new Audio('https://assets.mixkit.co/active_storage/sfx/2568/2568-preview.mp3'),
            success: new Audio('https://assets.mixkit.co/active_storage/sfx/1435/1435-preview.mp3'),
            levelup: new Audio('https://assets.mixkit.co/active_storage/sfx/2019/2019-preview.mp3'),
            spin: new Audio('https://assets.mixkit.co/active_storage/sfx/2013/2013-preview.mp3')
        };
    },

    playSound(name) {
        if (this.sounds && this.sounds[name]) {
            this.sounds[name].currentTime = 0;
            this.sounds[name].play().catch(() => { });
        }
    },

    haptic(type = 'light') {
        if (window.navigator && window.navigator.vibrate) {
            if (type === 'light') window.navigator.vibrate(10);
            else if (type === 'medium') window.navigator.vibrate(50);
            else if (type === 'heavy') window.navigator.vibrate([50, 30, 50]);
        }
    },

    setupSplash() {
        setTimeout(() => {
            const screen = document.getElementById('splash-screen');
            if (screen) screen.classList.remove('active');

            if (this.userData) {
                this.showApp();
            } else {
                const onboard = document.getElementById('onboarding-screen');
                if (onboard) onboard.classList.add('active');
                this.setupOnboarding();
            }
        }, 2200);
    },

    // ====== DATA MANAGEMENT ======
    loadUserData() {
        const saved = localStorage.getItem('unalom_user');
        if (saved) {
            this.userData = JSON.parse(saved);
            // Check daily reset
            const today = new Date().toDateString();
            if (this.userData.lastActiveDate !== today) {
                // New day
                if (this.userData.lastActiveDate) {
                    const lastDate = new Date(this.userData.lastActiveDate);
                    const diff = Math.floor((new Date() - lastDate) / (1000 * 60 * 60 * 24));
                    if (diff === 1) {
                        this.userData.streak = (this.userData.streak || 0) + 1;
                        if (this.userData.streak > (this.userData.maxStreak || 0)) {
                            this.userData.maxStreak = this.userData.streak;
                        }
                    } else if (diff > 1) {
                        this.userData.streak = 1;
                    }
                } else {
                    this.userData.streak = 1;
                }
                this.userData.lastActiveDate = today;
                this.userData.completedToday = 0;
                this.userData.pointsToday = 0;
                this.userData.todayChallengeIds = [];
                this.saveUserData();
            }
        }
    },

    saveUserData() {
        localStorage.setItem('unalom_user', JSON.stringify(this.userData));
    },

    // ====== ONBOARDING ======
    setupOnboarding() {
        const selectedInterests = new Set();

        // Step 1: Name & Age
        document.getElementById('onboard-next-1').addEventListener('click', () => {
            const name = document.getElementById('user-name').value.trim();
            const age = parseInt(document.getElementById('user-age').value);
            if (!name) { this.showToast('❌', 'Kérlek add meg a neved!'); return; }
            if (!age || age < 6 || age > 99) { this.showToast('❌', 'Adj meg egy valós kort!'); return; }

            this.userData = {
                name,
                age,
                interests: [],
                points: 0,
                level: 1,
                streak: 1,
                maxStreak: 1,
                completedChallenges: 0,
                gamesPlayed: 0,
                completedToday: 0,
                pointsToday: 0,
                lastActiveDate: new Date().toDateString(),
                todayChallengeIds: [],
                completedAllTimeIds: [],
                notifMorning: true,
                notifEvening: true,
                badges: [],
                unlockedThemes: ['default'],
                activeTheme: 'default',
                unlockedCards: [],
                lastCardUnlock: 0
            };

            this.goToOnboardStep(2);
        });

        // Step 2: Interests
        document.querySelectorAll('.interest-chip').forEach(chip => {
            chip.addEventListener('click', () => {
                const interest = chip.dataset.interest;
                if (selectedInterests.has(interest)) {
                    selectedInterests.delete(interest);
                    chip.classList.remove('selected');
                } else {
                    selectedInterests.add(interest);
                    chip.classList.add('selected');
                }
                document.getElementById('onboard-next-2').disabled = selectedInterests.size < 2;
            });
        });

        document.getElementById('onboard-next-2').addEventListener('click', () => {
            this.userData.interests = [...selectedInterests];
            this.goToOnboardStep(3);
        });

        // Step 3: Finish
        document.getElementById('onboard-finish').addEventListener('click', () => {
            this.userData.notifMorning = document.getElementById('notif-morning').checked;
            this.userData.notifEvening = document.getElementById('notif-evening').checked;
            this.saveUserData();

            document.getElementById('onboarding-screen').classList.remove('active');
            this.showApp();
        });
    },

    goToOnboardStep(step) {
        document.querySelectorAll('.onboarding-step').forEach(s => s.classList.remove('active'));
        document.getElementById(`onboard-step-${step}`).classList.add('active');

        document.querySelectorAll('.progress-dot').forEach(dot => {
            const dotStep = parseInt(dot.dataset.step);
            dot.classList.remove('active', 'done');
            if (dotStep === step) dot.classList.add('active');
            else if (dotStep < step) dot.classList.add('done');
        });
    },

    // ====== MAIN APP ======
    showApp() {
        const container = document.getElementById('app-container');
        if (container) container.classList.add('active');

        this.updateUI();
        this.setupNavigation();
        this.setupBoredButton();
        this.userData.pet = this.userData.pet || { stage: 0, xp: 0, lastCheck: Date.now() };
        this.userData.boostUntil = this.userData.boostUntil || 0;
        this.userData.collectionCycles = this.userData.collectionCycles || 0;

        this.setupEnergySelector();
        this.setupMoodTracker();
        this.setupSpinWheel();
        this.setupShop();
        this.setupGames();
        this.setupLeaderboard();
        this.setupProfile();
        this.setupShop();
        this.applyTheme(this.userData.activeTheme || 'default');
        this.applyFrame(this.userData.activeFrame || '');
        this.updatePetUI();
        this.updateBoostIndicator();
        this.renderShop();
        this.updateUI();
        this.setupNotifications();
        this.registerSW();
    },

    setupMoodTracker() {
        const moodBtns = document.querySelectorAll('.mood-btn');
        moodBtns.forEach(btn => {
            btn.addEventListener('click', () => {
                this.playSound('click');
                this.haptic('light');
                moodBtns.forEach(b => b.classList.remove('active'));
                btn.classList.add('active');
                this.currentMood = btn.dataset.mood;
                this.showToast('✨', `Hangulat beállítva: ${btn.title}`);
            });
        });
    },

    setupSpinWheel() {
        this.renderSpinStatus();

        const spinBtn = document.getElementById('spin-btn');
        const buyBtn = document.getElementById('buy-spin-btn');
        const spinModal = document.getElementById('spin-modal');
        const canvas = document.getElementById('spin-canvas');
        if (!canvas) return;

        const resultDiv = document.getElementById('spin-result');

        const rewards = [
            { label: '50 XP', color: '#7c3aed', value: 50, type: 'xp', emoji: '⭐' },
            { label: '100 XP', color: '#3b82f6', value: 100, type: 'xp', emoji: '🌟' },
            { label: 'Ritka Kártyát!', color: '#10b981', value: 'rare_card', type: 'card', emoji: '🃏' },
            { label: '2x XP (30p)', color: '#ef4444', value: 1800000, type: 'boost', emoji: '⚡' },
            { label: '250 XP Jackpot', color: '#f59e0b', value: 250, type: 'xp', emoji: '💰' },
            { label: 'Hűség Jelvény', color: '#8b5cf6', value: 'loyal_user', type: 'badge', emoji: '🏅' }
        ];

        const drawWheel = () => {
            const ctx = canvas.getContext('2d');
            const centerX = canvas.width / 2;
            const centerY = canvas.height / 2;
            const radius = canvas.width / 2 - 10;
            const sliceAngle = (Math.PI * 2) / rewards.length;

            ctx.clearRect(0, 0, canvas.width, canvas.height);

            rewards.forEach((r, i) => {
                const startAngle = i * sliceAngle;
                const endAngle = startAngle + sliceAngle;

                ctx.beginPath();
                ctx.fillStyle = r.color;
                ctx.moveTo(centerX, centerY);
                ctx.arc(centerX, centerY, radius, startAngle, endAngle);
                ctx.fill();
                ctx.strokeStyle = 'rgba(255,255,255,0.2)';
                ctx.lineWidth = 2;
                ctx.stroke();

                ctx.save();
                ctx.translate(centerX, centerY);
                ctx.rotate(startAngle + sliceAngle / 2);
                ctx.textAlign = 'right';
                ctx.fillStyle = 'white';
                ctx.font = 'bold 12px Inter';
                ctx.fillText(r.label, radius - 15, 5);
                ctx.restore();
            });
        };

        drawWheel();

        let isSpinning = false;

        const performSpin = (isExtra = false) => {
            if (isSpinning) return;
            isSpinning = true;

            this.playSound('click');
            spinModal.style.display = 'flex';

            setTimeout(() => {
                this.playSound('spin');
                const spins = 5 + Math.random() * 5;
                const degrees = spins * 360;
                canvas.style.transform = `rotate(${degrees}deg)`;

                setTimeout(() => {
                    isSpinning = false;
                    const winningDegree = degrees % 360;
                    const sliceSize = 360 / rewards.length;
                    const winningIndex = Math.floor((360 - winningDegree) / sliceSize) % rewards.length;
                    const win = rewards[winningIndex];

                    this.playSound('success');
                    this.haptic('heavy');

                    document.getElementById('spin-result-emoji').innerText = win.emoji;
                    document.getElementById('spin-result-title').innerText = 'Gratulálok!';
                    document.getElementById('spin-result-text').innerText = `Nyereményed: ${win.label}`;
                    resultDiv.style.display = 'flex';

                    if (win.type === 'xp') this.addPoints(win.value);
                    else if (win.type === 'badge') {
                        if (!this.userData.badges) this.userData.badges = [];
                        if (!this.userData.badges.includes(win.value)) {
                            this.userData.badges.push(win.value);
                        }
                    } else if (win.type === 'boost') {
                        this.applyBoost(win.value);
                    } else if (win.type === 'card') {
                        this.unlockRandomCard();
                    }

                    if (!isExtra) {
                        this.userData.lastSpinDate = new Date().toDateString();
                    }
                    this.saveUserData();
                    this.renderSpinStatus();
                }, 3000);
            }, 300);
        };

        spinBtn.addEventListener('click', () => {
            const today = new Date().toDateString();
            if (this.userData.lastSpinDate === today) {
                this.showToast('🚫', 'Ma már pörgettél! Vegyél extrát XP-ért.');
                return;
            }
            performSpin(false);
        });

        if (buyBtn) {
            buyBtn.addEventListener('click', () => {
                const cost = 200;
                if (this.userData.points >= cost) {
                    if (confirm(`Biztosan veszel egy extra pörgetést ${cost} XP-ért?`)) {
                        this.userData.points -= cost;
                        this.saveUserData();
                        this.updateUI();
                        performSpin(true);
                    }
                } else {
                    this.showToast('🚫', 'Nincs elég XP-d extre pörgetéshez!');
                }
            });
        }

        document.getElementById('spin-result-close').addEventListener('click', () => {
            spinModal.style.display = 'none';
            resultDiv.style.display = 'none';
            canvas.style.transform = 'rotate(0deg)';
        });
    },

    renderSpinStatus() {
        const today = new Date().toDateString();
        const hasSpun = this.userData.lastSpinDate === today;
        const spinBtn = document.getElementById('spin-btn');
        const buyBtn = document.getElementById('buy-spin-btn');
        const badge = document.getElementById('spin-badge');

        if (hasSpun) {
            if (spinBtn) spinBtn.style.display = 'none';
            if (buyBtn) buyBtn.style.display = 'block';
            if (badge) {
                badge.innerText = 'Extra pörgetés';
                badge.style.background = 'var(--accent)';
            }
        } else {
            if (spinBtn) spinBtn.style.display = 'block';
            if (buyBtn) buyBtn.style.display = 'none';
            if (badge) {
                badge.innerText = '1 pörgetés';
                badge.style.background = 'var(--success)';
            }
        }
    },

    handleLevelUp(newLevel) {
        this.playSound('levelup');
        this.haptic('heavy');
        this.fireConfetti();

        const overlay = document.getElementById('levelup-overlay');
        const levelText = document.getElementById('levelup-level');

        const names = ["Unaloműző Kezdő", "Aktív Felfedező", "Kihívás Mester", "Profi Kreatív"];
        const levelName = names[Math.min(newLevel - 1, names.length - 1)];

        if (levelText) levelText.innerText = `⭐ ${levelName}`;
        if (overlay) overlay.style.display = 'flex';

        const closeBtn = document.getElementById('levelup-close');
        if (closeBtn) {
            closeBtn.onclick = () => {
                overlay.style.display = 'none';
            };
        }
    },

    updateXPBadge() {
        const display = document.getElementById('points-display');
        if (display) {
            display.innerText = this.userData.points;
            display.parentElement.classList.add('pulse');
            setTimeout(() => display.parentElement.classList.remove('pulse'), 500);
        }
    },

    registerSW() {
        if ('serviceWorker' in navigator) {
            navigator.serviceWorker.register('sw.js').catch(() => { });
        }
    },

    // ====== NAVIGATION ======
    setupNavigation() {
        document.querySelectorAll('.nav-item').forEach(item => {
            item.addEventListener('click', () => {
                const tab = item.dataset.tab;
                this.switchTab(tab);
            });
        });
    },

    switchTab(tab) {
        // Hide game area when switching
        if (Games.currentGame) {
            Games.cleanup();
            document.getElementById('game-play-area').style.display = 'none';
            document.querySelector('.games-grid').style.display = 'flex';
        }

        document.querySelectorAll('.nav-item').forEach(n => n.classList.remove('active'));
        document.querySelectorAll('.tab-page').forEach(p => p.classList.remove('active'));

        document.querySelector(`.nav-item[data-tab="${tab}"]`).classList.add('active');
        document.getElementById(`tab-${tab}`).classList.add('active');

        // Update specific tabs on switch
        if (tab === 'profile') this.updateProfile();
        if (tab === 'leaderboard') this.updateLeaderboard();
        if (tab === 'shop') this.renderShop();
    },

    // ====== UI UPDATES ======
    updateUI() {
        if (!this.userData) return;

        // Greeting
        const hour = new Date().getHours();
        let greetTime = 'Szia';
        if (hour < 12) greetTime = 'Jó reggelt';
        else if (hour < 18) greetTime = 'Szép napot';
        else greetTime = 'Jó estét';
        const greeting = document.getElementById('greeting-text');
        if (greeting) greeting.textContent = `${greetTime}, ${this.userData.name}! 👋`;

        // Points
        const pts = this.userData.points || 0;
        ['points-display', 'nav-xp', 'shop-balance-val', 'total-points'].forEach(id => {
            const el = document.getElementById(id);
            if (el) el.textContent = pts;
        });

        // Level
        this.updateLevel();
        this.renderSpinStatus();

        // Daily stats
        const statComp = document.getElementById('stat-completed');
        if (statComp) statComp.textContent = this.userData.completedToday || 0;

        const statPts = document.getElementById('stat-points-today');
        if (statPts) statPts.textContent = this.userData.pointsToday || 0;

        const statStreak = document.getElementById('stat-streak');
        if (statStreak) statStreak.textContent = this.userData.streak || 0;

        // Game best scores
        const reflexBest = localStorage.getItem('reflex_best');
        if (reflexBest && document.getElementById('reflex-best')) document.getElementById('reflex-best').textContent = reflexBest + ' ms';
        const memoryBest = localStorage.getItem('memory_best');
        if (memoryBest && document.getElementById('memory-best')) document.getElementById('memory-best').textContent = memoryBest + ' lépés';
        const mathBest = localStorage.getItem('math_best');
        if (mathBest && document.getElementById('math-best')) document.getElementById('math-best').textContent = mathBest + ' pont';
    },

    updateLevel() {
        const pts = this.userData.points;
        let level, label, nextThreshold, prevThreshold;

        if (pts < 100) {
            level = 1; label = '🌱 Unaloműző Kezdő'; prevThreshold = 0; nextThreshold = 100;
        } else if (pts < 500) {
            level = 2; label = '⭐ Aktív Felfedező'; prevThreshold = 100; nextThreshold = 500;
        } else if (pts < 1500) {
            level = 3; label = '🔥 Kihívás Mester'; prevThreshold = 500; nextThreshold = 1500;
        } else {
            level = 4; label = '👑 Profi Kreatív'; prevThreshold = 1500; nextThreshold = 5000;
        }

        this.userData.level = level;
        const progress = ((pts - prevThreshold) / (nextThreshold - prevThreshold)) * 100;

        document.getElementById('level-label').textContent = label;
        document.getElementById('level-xp').textContent = `${pts} / ${nextThreshold} XP`;
        document.getElementById('level-progress-bar').style.width = Math.min(100, progress) + '%';
    },

    // ====== BORED BUTTON ======
    setupBoredButton() {
        const btn = document.getElementById('bored-button');
        if (btn) {
            btn.addEventListener('click', () => {
                this.playSound('click');
                this.haptic('medium');
                this.generateChallenges();
            });
        }
    },

    generateChallenges() {
        const energyBtn = document.querySelector('.energy-btn.active');
        const energy = energyBtn ? energyBtn.dataset.energy : 'medium';

        const challenges = ChallengeDB.generate(4, {
            interests: this.userData.interests,
            energy,
            mood: this.currentMood,
            completedIds: this.userData.todayChallengeIds || [],
            age: this.userData.age
        });

        this.currentChallenges = challenges;

        const container = document.getElementById('challenges-container');
        const list = document.getElementById('challenges-list');
        if (!container || !list) return;

        container.style.display = 'block';
        list.innerHTML = '';

        challenges.forEach((ch, index) => {
            const card = document.createElement('div');
            card.className = `challenge-card cat-${ch.category}`;
            card.style.animationDelay = `${index * 0.1}s`;
            card.innerHTML = `
                <span class="challenge-icon">${ch.icon}</span>
                <div class="challenge-info">
                    <h4>${ch.title}</h4>
                    <p>${ch.desc}</p>
                    <div class="challenge-meta">
                        <span class="challenge-tag">${ChallengeDB.getCategoryName(ch.category)}</span>
                        <span class="challenge-points">+${ch.points} pont</span>
                    </div>
                </div>
                <div class="challenge-actions" style="display:flex; flex-direction:column; gap:8px;">
                    <button class="challenge-complete-btn">Kész!</button>
                    <button class="challenge-share-btn" title="Megosztás">📤</button>
                </div>
            `;

            card.querySelector('.challenge-complete-btn').addEventListener('click', (e) => {
                e.stopPropagation();
                if (card.classList.contains('completed')) return;

                if (ch.action && ch.action.startsWith('game:')) {
                    const gameType = ch.action.split(':')[1];
                    this.switchTab('games');
                    setTimeout(() => this.launchGame(gameType), 300);
                }
                this.completeChallenge(card, ch);
            });

            card.querySelector('.challenge-share-btn').addEventListener('click', (e) => {
                e.stopPropagation();
                this.shareChallenge(ch);
            });

            list.appendChild(card);
        });

        container.scrollIntoView({ behavior: 'smooth', block: 'start' });

        const btn = document.getElementById('bored-button');
        if (btn) {
            btn.querySelector('.bored-emoji').textContent = '🎲';
            btn.querySelector('.bored-text').textContent = 'Új kihívásokat kérek!';
            btn.classList.remove('pulse-idle');
        }
    },

    async shareChallenge(c) {
        this.playSound('click');
        const shareData = {
            title: 'Unalom App Kihívás',
            text: `Nézd, ezt a kihívást csinálom épp: ${c.title} - ${c.desc}! Próbáld ki te is!`,
            url: window.location.href
        };

        if (navigator.share) {
            try {
                await navigator.share(shareData);
            } catch (err) {
                console.log('Share error:', err);
            }
        } else {
            navigator.clipboard.writeText(`${shareData.text} ${shareData.url}`);
            this.showToast('📋', 'Másolva a vágólapra!');
        }
    },

    completeChallenge(card, challenge) {
        if (card.classList.contains('completed')) return;

        // Anti-Cheat: check if evidence or quiz is required
        if (challenge.evidenceType && !challenge.isEvidenceVerified) {
            this.showEvidenceModal(card, challenge);
            return;
        }

        if (challenge.type === 'quiz' && !challenge.isQuizVerified) {
            this.showQuizModal(card, challenge);
            return;
        }

        this.playSound('success');
        this.haptic('medium');
        card.classList.add('completed');

        const completeBtn = card.querySelector('.challenge-complete-btn');
        if (completeBtn) completeBtn.innerText = '✅ Kész';

        this.addPoints(challenge.points);
        this.addPetXP(5); // Every challenge gives 5 Pet XP

        this.userData.completedToday = (this.userData.completedToday || 0) + 1;
        this.userData.completedChallenges = (this.userData.completedChallenges || 0) + 1;

        // Card unlock logic: every 3 challenges
        if (this.userData.completedChallenges % 3 === 0) {
            setTimeout(() => this.unlockRandomCard(), 1000);
        }

        this.userData.todayChallengeIds = this.userData.todayChallengeIds || [];
        this.userData.todayChallengeIds.push(challenge.id);
        this.userData.completedAllTimeIds = this.userData.completedAllTimeIds || [];
        if (!this.userData.completedAllTimeIds.includes(challenge.id)) {
            this.userData.completedAllTimeIds.push(challenge.id);
        }
        this.saveUserData();

        const statElem = document.getElementById('stat-completed');
        if (statElem) statElem.textContent = this.userData.completedToday;

        this.checkBadges();
        this.showModal('🎉', 'Szép munka!', `+${challenge.points} pont! Csak így tovább!`);
        this.fireConfetti();
    },

    showQuizModal(card, challenge) {
        const modal = document.getElementById('evidence-modal');
        const icon = document.getElementById('evidence-icon');
        const title = document.getElementById('evidence-title');
        const prompt = document.getElementById('evidence-prompt');
        const textContainer = document.getElementById('evidence-input-container');
        const photoContainer = document.getElementById('evidence-photo-container');
        const submitBtn = document.getElementById('evidence-submit');
        const cancelBtn = document.getElementById('evidence-cancel');
        const textArea = document.getElementById('evidence-text');

        modal.style.display = 'flex';
        textArea.value = '';
        textArea.placeholder = 'Írd ide a választ...';

        icon.innerText = '❓';
        title.innerText = challenge.title || 'Kvíz';
        prompt.innerText = challenge.desc || 'Mi a válasz?'; // Show the question
        textContainer.style.display = 'block';
        photoContainer.style.display = 'none';

        submitBtn.onclick = () => {
            const userAns = textArea.value.trim().toLowerCase();
            const correctAns = challenge.answer.toLowerCase();

            if (userAns === correctAns) {
                modal.style.display = 'none';
                challenge.isQuizVerified = true;
                this.completeChallenge(card, challenge);
            } else {
                this.showToast('❌', 'Helytelen válasz! Próbáld újra.');
                textArea.style.borderColor = '#ef4444';
                setTimeout(() => textArea.style.borderColor = '', 1000);
            }
        };

        cancelBtn.onclick = () => {
            modal.style.display = 'none';
        };
    },
    showEvidenceModal(card, challenge) {
        const modal = document.getElementById('evidence-modal');
        const icon = document.getElementById('evidence-icon');
        const title = document.getElementById('evidence-title');
        const prompt = document.getElementById('evidence-prompt');
        const textContainer = document.getElementById('evidence-input-container');
        const photoContainer = document.getElementById('evidence-photo-container');
        const submitBtn = document.getElementById('evidence-submit');
        const cancelBtn = document.getElementById('evidence-cancel');
        const textArea = document.getElementById('evidence-text');

        modal.style.display = 'flex';
        textArea.value = '';

        if (challenge.evidenceType === 'photo') {
            icon.innerText = '📸';
            title.innerText = 'Képfeltöltés';
            prompt.innerText = challenge.verificationPrompt || 'Készíts egy fotót a feladatról!';
            textContainer.style.display = 'none';
            photoContainer.style.display = 'block';
        } else {
            icon.innerText = '📝';
            title.innerText = 'Bizonyíték';
            prompt.innerText = challenge.verificationPrompt || 'Írd le röviden a teljesítést!';
            textContainer.style.display = 'block';
            photoContainer.style.display = 'none';
        }

        submitBtn.onclick = () => {
            if (challenge.evidenceType === 'text') {
                if (textArea.value.trim().length < 5) {
                    this.showToast('⚠️', 'Kérlek írj egy kicsit többet!');
                    return;
                }
            }
            // For photo, we simulate success for now
            modal.style.display = 'none';
            challenge.isEvidenceVerified = true;
            this.completeChallenge(card, challenge);
        };

        cancelBtn.onclick = () => {
            modal.style.display = 'none';
        };
    },

    // ====== ENERGY SELECTOR ======
    setupEnergySelector() {
        document.querySelectorAll('.energy-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                this.playSound('click');
                this.haptic('light');
                document.querySelectorAll('.energy-btn').forEach(b => b.classList.remove('active'));
                btn.classList.add('active');
            });
        });
    },

    // ====== GAMES ======
    setupGames() {
        document.querySelectorAll('.game-card .btn-game').forEach(btn => {
            btn.addEventListener('click', (e) => {
                e.stopPropagation();
                this.playSound('click');
                const gameType = btn.closest('.game-card').dataset.game;
                this.launchGame(gameType);
            });
        });

        document.getElementById('game-back-btn').addEventListener('click', () => {
            this.playSound('click');
            Games.cleanup();
            document.getElementById('game-play-area').style.display = 'none';
            document.querySelector('.games-grid').style.display = 'flex';
        });
    },

    launchGame(type) {
        document.querySelector('.games-grid').style.display = 'none';
        document.getElementById('game-play-area').style.display = 'block';

        switch (type) {
            case 'reflex': Games.startReflex(); break;
            case 'memory': Games.startMemory(); break;
            case 'math': Games.startMath(); break;
            case 'draw': Games.startDraw(); break;
        }
    },

    // ====== LEADERBOARD ======
    setupLeaderboard() {
        const mockPlayers = [
            { name: 'Emma', score: 2450, avatar: '👩' },
            { name: 'Máté', score: 1890, avatar: '👨' },
            { name: 'Lili', score: 1650, avatar: '👧' },
            { name: 'Dani', score: 1400, avatar: '🧑' },
            { name: 'Nóri', score: 1120, avatar: '👩‍🦰' },
            { name: 'Bence', score: 980, avatar: '👦' },
            { name: 'Kata', score: 750, avatar: '👱‍♀️' },
        ];

        this.leaderboardData = mockPlayers;
        this.updateLeaderboard();

        document.querySelectorAll('.lb-tab').forEach(tab => {
            tab.addEventListener('click', () => {
                document.querySelectorAll('.lb-tab').forEach(t => t.classList.remove('active'));
                tab.classList.add('active');
                this.updateLeaderboard();
            });
        });
    },

    updateLeaderboard() {
        const players = [...this.leaderboardData];
        const userScore = this.userData ? this.userData.points : 0;
        players.push({ name: this.userData ? this.userData.name : 'Te', score: userScore, avatar: '😎', isUser: true });
        players.sort((a, b) => b.score - a.score);

        // Update podium
        if (players[0]) {
            document.getElementById('lb-1st-name').textContent = players[0].name;
            document.getElementById('lb-1st-score').textContent = players[0].score.toLocaleString();
        }
        if (players[1]) {
            document.getElementById('lb-2nd-name').textContent = players[1].name;
            document.getElementById('lb-2nd-score').textContent = players[1].score.toLocaleString();
        }
        if (players[2]) {
            document.getElementById('lb-3rd-name').textContent = players[2].name;
            document.getElementById('lb-3rd-score').textContent = players[2].score.toLocaleString();
        }

        // Remaining list
        const list = document.getElementById('leaderboard-list');
        list.innerHTML = players.slice(3).map((p, i) => `
      <div class="lb-item">
        <span class="lb-rank">${i + 4}</span>
        <span class="lb-avatar">${p.avatar}</span>
        <span class="lb-name ${p.isUser ? 'you' : ''}">${p.name}${p.isUser ? ' (Te)' : ''}</span>
        <span class="lb-points">${p.score.toLocaleString()} pt</span>
      </div>
    `).join('');
    },

    // ====== PROFILE ======
    setupProfile() {
        this.updateProfile();

        // Collection
        const cycleElem = document.getElementById('profile-cycles');
        if (cycleElem) cycleElem.textContent = this.userData.collectionCycles || 0;

        this.renderCollection();

        // Reset button
        document.getElementById('reset-btn').addEventListener('click', () => {
            if (confirm('Biztosan törlöd az összes adatot? Ez nem visszavonható!')) {
                localStorage.clear();
                location.reload();
            }
        });

        // Settings toggles
        document.getElementById('setting-morning').addEventListener('change', (e) => {
            this.userData.notifMorning = e.target.checked;
            this.saveUserData();
        });

        document.getElementById('setting-evening').addEventListener('change', (e) => {
            this.userData.notifEvening = e.target.checked;
            this.saveUserData();
        });
    },

    updateProfile() {
        if (!this.userData) return;

        const pName = document.getElementById('profile-name');
        if (pName) pName.textContent = this.userData.name;

        const pts = this.userData.points || 0;
        let levelLabel;
        if (pts < 100) levelLabel = '🌱 Unaloműző Kezdő';
        else if (pts < 500) levelLabel = '⭐ Aktív Felfedező';
        else if (pts < 1500) levelLabel = '🔥 Kihívás Mester';
        else levelLabel = '👑 Profi Kreatív';

        const pLevel = document.getElementById('profile-level');
        if (pLevel) pLevel.textContent = levelLabel;

        const totChall = document.getElementById('total-challenges');
        if (totChall) totChall.textContent = this.userData.completedChallenges || 0;

        const totPts = document.getElementById('total-points');
        if (totPts) totPts.textContent = pts;

        const totGames = document.getElementById('total-games');
        if (totGames) totGames.textContent = this.userData.gamesPlayed || 0;

        const mStreak = document.getElementById('max-streak');
        if (mStreak) mStreak.textContent = this.userData.maxStreak || 0;

        // Settings
        const sm = document.getElementById('setting-morning');
        if (sm) sm.checked = this.userData.notifMorning;
        const se = document.getElementById('setting-evening');
        if (se) se.checked = this.userData.notifEvening;

        // Badges
        this.renderBadges();
    },

    // ====== BADGES / ACHIEVEMENTS ======
    allBadges: [
        { id: 'first_challenge', icon: '🎯', name: 'Első kihívás', condition: (u) => u.completedChallenges >= 1 },
        { id: 'five_challenges', icon: '🔥', name: '5 kihívás', condition: (u) => u.completedChallenges >= 5 },
        { id: 'ten_challenges', icon: '💪', name: '10 kihívás', condition: (u) => u.completedChallenges >= 10 },
        { id: 'fifty_challenges', icon: '🏆', name: '50 kihívás', condition: (u) => u.completedChallenges >= 50 },
        { id: 'first_game', icon: '🎮', name: 'Első játék', condition: (u) => u.gamesPlayed >= 1 },
        { id: 'ten_games', icon: '🕹️', name: '10 játék', condition: (u) => u.gamesPlayed >= 10 },
        { id: 'streak_3', icon: '📅', name: '3 napos sorozat', condition: (u) => u.maxStreak >= 3 },
        { id: 'streak_7', icon: '🗓️', name: '7 napos sorozat', condition: (u) => u.maxStreak >= 7 },
        { id: 'points_100', icon: '⭐', name: '100 pont', condition: (u) => u.points >= 100 },
        { id: 'points_500', icon: '💎', name: '500 pont', condition: (u) => u.points >= 500 },
        { id: 'points_1500', icon: '👑', name: '1500 pont', condition: (u) => u.points >= 1500 },
        { id: 'explorer', icon: '🌍', name: 'Felfedező', condition: (u) => (u.completedAllTimeIds || []).length >= 20 },
    ],

    checkBadges() {
        if (!this.userData.badges) this.userData.badges = [];
        let newBadge = false;

        this.allBadges.forEach(badge => {
            if (!this.userData.badges.includes(badge.id) && badge.condition(this.userData)) {
                this.userData.badges.push(badge.id);
                newBadge = true;
                this.showToast('🏅', `Új kitüntetés: ${badge.name}!`);
            }
        });

        if (newBadge) {
            this.saveUserData();
        }
    },

    renderBadges() {
        const grid = document.getElementById('badge-grid');
        grid.innerHTML = this.allBadges.map(badge => {
            const unlocked = (this.userData.badges || []).includes(badge.id);
            return `
        <div class="badge-item ${unlocked ? 'unlocked' : 'locked'}">
          <span class="badge-icon">${badge.icon}</span>
          <span class="badge-name">${badge.name}</span>
        </div>
      `;
        }).join('');
    },

    // ====== POINTS SYSTEM ======
    addPoints(pts, ignoreBoost = false) {
        let finalPts = pts;
        const isBoosted = this.userData.boostUntil && Date.now() < this.userData.boostUntil;

        if (isBoosted && !ignoreBoost) {
            finalPts = pts * 2;
            this.showToast('⚡', `2x XP aktív! (+${finalPts} pont)`);
        }

        this.userData.points += finalPts;
        this.userData.pointsToday = (this.userData.pointsToday || 0) + finalPts;
        this.saveUserData();
        this.updateUI();

        // Animate points badge
        const badges = ['points-badge', 'nav-xp', 'shop-balance-val', 'total-points'];
        badges.forEach(id => {
            const el = document.getElementById(id);
            if (el && el.parentElement) {
                el.parentElement.classList.add('pulse');
                setTimeout(() => el.parentElement.classList.remove('pulse'), 500);
            }
        });
    },

    incrementStat(stat) {
        this.userData[stat] = (this.userData[stat] || 0) + 1;
        this.saveUserData();
    },

    // ====== NOTIFICATIONS ======
    setupNotifications() {
        document.getElementById('notif-bell').addEventListener('click', () => {
            const panel = document.getElementById('notification-panel');
            panel.style.display = panel.style.display === 'none' ? 'block' : 'none';
            document.getElementById('notif-dot').style.display = 'none';
        });

        document.getElementById('notif-close').addEventListener('click', () => {
            document.getElementById('notification-panel').style.display = 'none';
        });

        // Show notification dot
        setTimeout(() => {
            document.getElementById('notif-dot').style.display = 'block';
        }, 5000);
    },

    // ====== MODAL ======
    showModal(emoji, title, text) {
        document.getElementById('modal-emoji').textContent = emoji;
        document.getElementById('modal-title').textContent = title;
        document.getElementById('modal-text').textContent = text;
        document.getElementById('modal-overlay').style.display = 'flex';

        document.getElementById('modal-close').onclick = () => {
            document.getElementById('modal-overlay').style.display = 'none';
        };
    },

    // ====== TOAST ======
    showToast(icon, text) {
        const toast = document.getElementById('toast');
        document.getElementById('toast-icon').textContent = icon;
        document.getElementById('toast-text').textContent = text;
        toast.style.display = 'flex';
        toast.style.animation = 'toast-in 0.3s ease, toast-out 0.3s ease 2.5s forwards';

        setTimeout(() => {
            toast.style.display = 'none';
        }, 3000);
    },

    // ====== CONFETTI ======
    fireConfetti() {
        const canvas = document.getElementById('confetti-canvas');
        const ctx = canvas.getContext('2d');
        canvas.width = window.innerWidth;
        canvas.height = window.innerHeight;

        const particles = [];
        const colors = ['#7c3aed', '#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#ec4899'];

        for (let i = 0; i < 60; i++) {
            particles.push({
                x: canvas.width / 2 + (Math.random() - 0.5) * 200,
                y: canvas.height / 2,
                vx: (Math.random() - 0.5) * 12,
                vy: -(Math.random() * 12 + 4),
                size: Math.random() * 8 + 3,
                color: colors[Math.floor(Math.random() * colors.length)],
                rotation: Math.random() * 360,
                rotSpeed: (Math.random() - 0.5) * 10,
                life: 1
            });
        }

        function animate() {
            ctx.clearRect(0, 0, canvas.width, canvas.height);
            let alive = false;

            particles.forEach(p => {
                if (p.life <= 0) return;
                alive = true;

                p.x += p.vx;
                p.vy += 0.3;
                p.y += p.vy;
                p.rotation += p.rotSpeed;
                p.life -= 0.015;

                ctx.save();
                ctx.translate(p.x, p.y);
                ctx.rotate((p.rotation * Math.PI) / 180);
                ctx.globalAlpha = p.life;
                ctx.fillStyle = p.color;
                ctx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size * 0.6);
                ctx.restore();
            });

            if (alive) requestAnimationFrame(animate);
            else ctx.clearRect(0, 0, canvas.width, canvas.height);
        }

        animate();
    },

    // ====== SHOP ======
    setupShop() {
        this.shopData = {
            themes: [
                { id: 'default', name: 'Alapértelmezett', price: 0, class: 'theme-preview-default' },
                { id: 'neon', name: 'Neon Night', price: 500, class: 'theme-preview-neon' },
                { id: 'forest', name: 'Forest Glow', price: 750, class: 'theme-preview-forest' },
                { id: 'cyberpunk', name: 'Cyber Cat', price: 1000, class: 'theme-preview-cyberpunk' }
            ],
            frames: [
                { id: 'frame-neon', name: 'Neon Keret', price: 300, class: 'frame-neon' },
                { id: 'frame-gold', name: 'Arany Keret', price: 600, class: 'frame-gold' },
                { id: 'frame-sparkle', name: 'Szikrázó Keret', price: 450, class: 'frame-sparkle' }
            ],
            boosts: [
                { id: 'boost-2x-1h', name: '2x XP (1 óra)', price: 400, class: 'boost-2x', duration: 3600000 }
            ]
        };

        this.currentShopCat = 'themes';

        document.querySelectorAll('.shop-tab-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                document.querySelectorAll('.shop-tab-btn').forEach(b => b.classList.remove('active'));
                btn.classList.add('active');
                this.currentShopCat = btn.dataset.shopCat;
                this.renderShop();
            });
        });
    },

    renderShop() {
        const grid = document.getElementById('shop-grid');
        const balance = document.getElementById('shop-balance-val');
        if (!grid || !balance) return;

        balance.innerText = this.userData.points || 0;
        grid.innerHTML = '';

        const items = this.shopData[this.currentShopCat] || [];
        const isThemes = this.currentShopCat === 'themes';
        const unlockedList = isThemes ? (this.userData.unlockedThemes || ['default']) : (this.userData.unlockedFrames || []);
        const activeItem = isThemes ? this.userData.activeTheme : this.userData.activeFrame;

        items.forEach(item => {
            const unlocked = unlockedList.includes(item.id);
            const active = activeItem === item.id;

            const card = document.createElement('div');
            card.className = `shop-item ${unlocked ? 'owned' : ''} ${active ? 'active' : ''}`;

            let preview = '';
            if (isThemes) {
                preview = `<div class="item-preview ${item.class}"></div>`;
            } else if (this.currentShopCat === 'frames') {
                preview = `
                    <div class="item-preview" style="background: rgba(255,255,255,0.05); position: relative; overflow: visible;">
                        <span style="font-size: 30px; position: absolute; top: 50%; left: 50%; transform: translate(-50%, -50%);">👤</span>
                        <div class="avatar-frame ${item.class}"></div>
                    </div>
                `;
            } else if (this.currentShopCat === 'boosts') {
                preview = `<div class="boost-preview">${item.icon}</div>`;
            }

            card.innerHTML = `
                ${preview}
                <div class="item-name">${item.name}</div>
                <div class="item-price">${unlocked ? (active ? 'Aktív' : 'Megvéve') : item.price + ' XP'}</div>
            `;

            card.onclick = () => {
                if (active) return;
                if (unlocked) {
                    if (isThemes) this.applyTheme(item.id);
                    else if (this.currentShopCat === 'frames') this.applyFrame(item.id);
                    this.renderShop();
                } else if (this.userData.points >= item.price) {
                    if (confirm(`Megveszed a ${item.name} tárgyat ${item.price} XP - ért ? `)) {
                        this.userData.points -= item.price;
                        if (isThemes) {
                            if (!this.userData.unlockedThemes) this.userData.unlockedThemes = ['default'];
                            this.userData.unlockedThemes.push(item.id);
                            this.applyTheme(item.id);
                        } else if (this.currentShopCat === 'frames') {
                            if (!this.userData.unlockedFrames) this.userData.unlockedFrames = [];
                            this.userData.unlockedFrames.push(item.id);
                            this.applyFrame(item.id);
                        } else if (this.currentShopCat === 'boosts') {
                            this.applyBoost(item.duration);
                        }
                        this.saveUserData();
                        this.renderShop();
                        this.updateUI();
                    }
                } else {
                    this.showToast('🚫', 'Nincs elég XP-d!');
                }
            };
            grid.appendChild(card);
        });
    },

    applyFrame(frameId) {
        const frame = document.getElementById('active-frame');
        if (frame) {
            frame.className = 'avatar-frame ' + (frameId || '');
        }
        this.userData.activeFrame = frameId;
        this.saveUserData();
    },

    applyBoost(duration) {
        this.userData.boostUntil = Date.now() + duration;
        this.saveUserData();
        this.showToast('⚡', '2x XP Booster aktiválva!');
        this.updateBoostIndicator();
    },

    updateBoostIndicator() {
        const indicator = document.getElementById('boost-indicator');
        if (!indicator) return;

        if (this.userData.boostUntil && Date.now() < this.userData.boostUntil) {
            indicator.style.display = 'inline-block';

            // Auto-hide when boost expires
            const timeLeft = this.userData.boostUntil - Date.now();
            setTimeout(() => this.updateBoostIndicator(), timeLeft + 100);
        } else {
            indicator.style.display = 'none';
        }
    },

    applyTheme(themeId) {
        document.body.className = themeId === 'default' ? '' : `theme-${themeId}`;
        this.userData.activeTheme = themeId;
        this.saveUserData();
    },

    // ====== COLLECTION ======
    unlockRandomCard() {
        if (!this.userData.unlockedCards) this.userData.unlockedCards = [];
        const available = CardDB.cards.filter(c => !this.userData.unlockedCards.includes(c.id));

        if (available.length === 0) {
            this.prestigeCollection();
            return;
        }

        const card = available[Math.floor(Math.random() * available.length)];
        if (!this.userData.unlockedCards) this.userData.unlockedCards = [];
        this.userData.unlockedCards.push(card.id);
        this.saveUserData();

        const overlay = document.getElementById('card-modal-overlay');
        const cardElem = document.getElementById('unlocked-card');
        const rarity = document.getElementById('unlock-rarity');
        const emoji = document.getElementById('unlock-emoji');
        const name = document.getElementById('unlock-name');

        if (overlay && cardElem) {
            rarity.innerText = card.rarity.toUpperCase();
            rarity.className = `card-rarity rarity-${card.rarity}`;
            emoji.innerText = card.emoji;
            name.innerText = card.name;
            overlay.style.display = 'flex';
            cardElem.classList.remove('flipped');
            setTimeout(() => cardElem.classList.add('flipped'), 500);

            document.getElementById('card-modal-close').onclick = () => {
                overlay.style.display = 'none';
                // Check if collection is now complete after this unlock
                if (this.userData.unlockedCards.length === CardDB.cards.length) {
                    setTimeout(() => this.prestigeCollection(), 1000);
                }
            };
        }
    },

    prestigeCollection() {
        this.userData.collectionCycles = (this.userData.collectionCycles || 0) + 1;
        this.userData.unlockedCards = [];
        this.addPoints(2000, true);
        this.saveUserData();

        this.showModal('👑', 'Gyűjtő Mester!', `Gratulálok! Összegyűjtötted az összes kártyát!\n\nJutalmad: +2000 XP és a kollekciód újraindul a következő szintre! (Körök: ${this.userData.collectionCycles})`);
        this.fireConfetti();
        this.setupProfile(); // Refresh profile UI
    },

    renderCollection() {
        const grid = document.getElementById('card-grid');
        if (!grid) return;

        const count = document.getElementById('card-count');
        const total = document.getElementById('total-cards');
        if (count) count.innerText = (this.userData.unlockedCards || []).length;
        if (total) total.innerText = CardDB.cards.length;

        grid.innerHTML = CardDB.cards.map(c => {
            const unlocked = (this.userData.unlockedCards || []).includes(c.id);
            return `
        <div class="collectible-card ${unlocked ? 'flipped' : 'locked'}">
            <div class="card-inner">
                <div class="card-front">?</div>
                <div class="card-back">
                    <div class="card-rarity rarity-${c.rarity}">${c.rarity.toUpperCase()}</div>
                    <div class="card-emoji">${c.emoji}</div>
                    <div class="card-name">${c.name}</div>
                </div>
            </div>
        </div>
            `;
        }).join('');
    }
};

// Start app
document.addEventListener('DOMContentLoaded', () => App.init());
