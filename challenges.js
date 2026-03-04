/* ============================================
   CHALLENGES DATABASE & GENERATOR
   ============================================ */

const ChallengeDB = {
    // All challenges organized by category
    challenges: {
        games: [
            { id: 'g1', title: 'Reflex Teszt', desc: 'Játssz egy gyors reflex tesztet! Koppints, amikor a képernyő zöldre vált.', points: 15, icon: '⚡', action: 'game:reflex' },
            { id: 'g2', title: 'Memória Játék', desc: 'Találd meg az összes emoji párt a lehető legkevesebb lépésből!', points: 20, icon: '🧠', action: 'game:memory' },
            { id: 'g3', title: 'Matek Kihívás', desc: 'Oldd meg a lehető legtöbb számolási feladatot 30 másodperc alatt!', points: 20, icon: '🔢', action: 'game:math' },
            { id: 'g4', title: 'Betűlánc', desc: 'Írj fel 10 szót úgy, hogy mindegyik az előző utolsó betűjével kezdődjön!', points: 15, icon: '🔤', evidenceType: 'text', verificationPrompt: 'Írd le a 10 szóból álló láncot!' },
            { id: 'g5', title: 'Emoji Történet', desc: 'Mesélj el egy történetet csak 10 emoji használatával!', points: 10, icon: '📖', evidenceType: 'text', verificationPrompt: 'Másold be az emoji történeted!' },
            { id: 'g6', title: 'Szókereső', desc: 'Írj össze 15 szót, amiben van "a" betű – 2 perc!', points: 15, icon: '🔍', evidenceType: 'text', verificationPrompt: 'Sorolj fel legalább 5 szót a listádról!' },
            { id: 'q1', title: 'Főváros Kvíz', desc: 'Mi Franciaország fővárosa?', points: 10, icon: '❓', type: 'quiz', answer: 'Párizs' },
            { id: 'q2', title: 'Matek Kvíz', desc: 'Mennyi 12 x 12?', points: 10, icon: '❓', type: 'quiz', answer: '144' },
            { id: 'g7', title: 'Visszafelé Szó', desc: 'Írj ki 5 szót visszafelé a fejedből – ne írd le előre!', points: 10, icon: '🔙' },
            { id: 'g8', title: 'Szín Kihívás', desc: 'Nézz körül és találj 5 különböző piros tárgyat!', points: 10, icon: '🔴' },
            { id: 'g9', title: 'Számolj 100-ig', desc: 'Számolj visszafelé 100-tól 3-asával! Mennyi idő alatt sikerül?', points: 15, icon: '💯' },
            { id: 'g10', title: 'Tipp Játék', desc: 'Becsüld meg hány ugrás kell a szobád egyik végétől a másikig, aztán próbáld ki!', points: 10, icon: '🎯' },
        ],

        creative: [
            { id: 'c1', title: '1 Perces Rajz', desc: 'Rajzolj le egy napfelkeltét pontosan 60 másodperc alatt!', points: 15, icon: '🎨' },
            { id: 'c2', title: 'Haiku Írás', desc: 'Írj egy haikut (5-7-5 szótag) az aktuális hangulatodról!', points: 20, icon: '✍️', evidenceType: 'text', verificationPrompt: 'Írd le a haikudat!' },
            { id: 'c3', title: 'Fotó Kihívás', desc: 'Készíts egy kreatív fotót egy hétköznapi tárgyról szokatlan szögből!', points: 15, icon: '📷', evidenceType: 'photo', verificationPrompt: 'Készíts/Tölts fel egy fotót az alkotásodról!' },
            { id: 'c4', title: 'Zenei Remix', desc: 'Dúdolj el egy ismert dallamot teljesen más stílusban!', points: 10, icon: '🎵', evidenceType: 'text', verificationPrompt: 'Melyik dalt választottad és milyen stílusban?' },
            { id: 'c5', title: 'Mini Origami', desc: 'Hajtogass egy papírrepülőt és mérd meg melyik repül a legtovább!', points: 15, icon: '✈️' },
            { id: 'c6', title: 'Sztorimesélés', desc: 'Találj ki egy 3 mondatos horror történetet!', points: 10, icon: '👻' },
            { id: 'c7', title: 'Logó Tervezés', desc: 'Tervezz egy logót egy kitalált cégnek 2 perc alatt!', points: 20, icon: '🎭' },
            { id: 'c8', title: 'Vers Írás', desc: 'Írj egy 4 soros rímelő verset az unalomról!', points: 15, icon: '📝' },
            { id: 'c9', title: 'Kabalafigura', desc: 'Rajzolj egy új szuperhős karaktert 2 perc alatt!', points: 20, icon: '🦸' },
            { id: 'c10', title: 'Zene Készítés', desc: 'Készíts egy ritmust az asztalon kopogva, vedd fel és hallgasd vissza!', points: 15, icon: '🥁' },
            { id: 'c11', title: 'Kollázs', desc: 'Készíts egy mini kollázst régi újságokból vagy nyomtatott papírokból!', points: 20, icon: '🖼️' },
            { id: 'c12', title: 'Mém Készítés', desc: 'Készíts egy vicces mémet egy barátodnak!', points: 10, icon: '😂' },
        ],

        fitness: [
            { id: 'f1', title: '20 Guggolás', desc: 'Csinálj 20 guggolást helyes formában! Menj le legalább 90 fokig.', points: 20, icon: '🏋️' },
            { id: 'f2', title: 'Plank Kihívás', desc: 'Tarts ki plank pozícióban 30 másodpercig! Ha bírod, 60 mp!', points: 25, icon: '💪' },
            { id: 'f3', title: 'Tánc Party', desc: 'Tegyél fel egy kedvenc számod és táncolj végig rajta!', points: 15, icon: '💃' },
            { id: 'f4', title: 'Séta Kihívás', desc: 'Menj ki sétálni 10 percre és fotózz le valami szépet!', points: 20, icon: '🚶', evidenceType: 'photo', verificationPrompt: 'Mutass egy képet a sétádról!' },
            { id: 'q3', title: 'Testépítés Kvíz', desc: 'Melyik a legnagyobb izom az emberi testben?', points: 15, icon: '❓', type: 'quiz', answer: 'Nagy farizom' },
            { id: 'f5', title: 'Nyújtás Rutin', desc: 'Végezz 5 perc nyújtást – koncentrálj a hátra és a lábakra!', points: 15, icon: '🧘' },
            { id: 'f6', title: 'Futás Sprintek', desc: 'Fuss helyben 30 másodpercig olyan gyorsan, amennyire tudsz!', points: 15, icon: '🏃' },
            { id: 'f7', title: 'Egyensúly Teszt', desc: 'Állj egy lábon 30 másodpercig csukott szemmel!', points: 20, icon: '🦩' },
            { id: 'f8', title: 'Fekvőtámasz', desc: 'Csinálj annyi fekvőtámaszt, amennyit bírsz! Írd fel a számot!', points: 25, icon: '🫸' },
            { id: 'f9', title: 'Ugróiskola', desc: 'Csinálj 50 jumping jack-et! Időzítsd magad!', points: 20, icon: '⭐' },
            { id: 'f10', title: 'Jóga Póz', desc: 'Próbálj ki 3 jóga pózt és tartsd ki mindegyiket 20 mp-ig!', points: 15, icon: '🧘‍♀️' },
        ],

        money: [
            { id: 'm1', title: 'Felméréskitöltés', desc: 'Tölts ki egy online felmérést (pl. Toluna, Swagbucks) és keress pár forintot!', points: 10, icon: '📋' },
            { id: 'm2', title: 'Régi Cuccok', desc: 'Nézz körül otthon – találj 3 dolgot amit el tudnál adni online!', points: 15, icon: '🏷️' },
            { id: 'm3', title: 'Freelance Ötlet', desc: 'Gondolkodj el, milyen szolgáltatást tudnál nyújtani online! Írj egy listát!', points: 15, icon: '💻' },
            { id: 'm4', title: 'Kupon Vadász', desc: 'Keress 3 aktuális kupont vagy kedvezményt az interneten a kedvenc boltjaidhoz!', points: 10, icon: '🎟️' },
            { id: 'm5', title: 'Pénzügyi Check', desc: 'Nézd át a havi kiadásaidat és keresd, hol tudsz spórolni!', points: 20, icon: '📊' },
            { id: 'm6', title: 'DIY Projekt', desc: 'Készíts valamit sajátkezűleg amit el tudnál adni (pl. karkötő, rajz)!', points: 25, icon: '🎨' },
            { id: 'm7', title: 'Tanulj Újat', desc: 'Nézz egy 10 perces YouTube tutorialt egy új készségről!', points: 15, icon: '📚' },
            { id: 'm8', title: 'Fotó Eladás', desc: 'Készíts 5 esztétikus fotót, amiket feltölthetsz stock fotó oldalakra!', points: 20, icon: '📸' },
        ],

        brain: [
            { id: 'b1', title: 'Sudoku', desc: 'Oldj meg egy könnyű sudoku feladványt 5 perc alatt!', points: 20, icon: '🧩' },
            { id: 'b2', title: 'Megfigyelés', desc: 'Nézz ki az ablakon 1 percig, aztán írj le mindent amit láttál!', points: 10, icon: '👁️' },
            { id: 'b3', title: 'Memória Lista', desc: 'Tanulj meg 10 random szót 1 perc alatt, aztán írd le fejből!', points: 20, icon: '📝' },
            { id: 'b4', title: 'Logikai Fejtörő', desc: 'Ha egy tyúk másfél nap alatt másfél tojást tojik, hány tojást tojik 9 tyúk 9 nap alatt?', points: 25, icon: '🤔' },
            { id: 'b5', title: 'Új Nyelv', desc: 'Tanulj meg 5 új szót egy idegen nyelven (pl. japán, koreai)!', points: 15, icon: '🌍' },
            { id: 'b6', title: 'Történelmi Tény', desc: 'Keress egy érdekes történelmi tényt és meséld el valakinek!', points: 10, icon: '🏛️' },
            { id: 'b7', title: 'Kitalálós', desc: 'Találj ki 3 rejtvényt és tedd próbára a családod/barátaid!', points: 15, icon: '❓' },
            { id: 'b8', title: 'Mind Map', desc: 'Készíts egy mind map-et egy általad választott témáról!', points: 20, icon: '🗺️' },
            { id: 'b9', title: 'Sakk Feladvány', desc: 'Oldj meg egy sakk feladványt online (chess.com/puzzles)!', points: 20, icon: '♟️' },
            { id: 'b10', title: 'Szóasszociáció', desc: 'Mondj 20 szót úgy, hogy mindegyik az előzőhöz kapcsolódik valahogy!', points: 10, icon: '🔗' },
        ]
    },

    // Get all challenges as flat array
    getAll() {
        let all = [];
        for (const cat of Object.keys(this.challenges)) {
            all = all.concat(this.challenges[cat].map(c => ({ ...c, category: cat })));
        }
        return all;
    },

    // Generate personalized challenges
    generate(count = 4, preferences = {}) {
        const { interests = [], energy = 'medium', mood = 'neutral', completedIds = [], age = 20 } = preferences;

        // Weight categories based on interests, energy and mood
        const categoryWeights = {
            games: 1,
            creative: 1,
            fitness: 1,
            money: 1,
            brain: 1
        };

        // Boost interest categories
        if (interests.length > 0) {
            const interestMap = {
                games: 'games',
                creative: 'creative',
                fitness: 'fitness',
                money: 'money',
                brain: 'brain',
                social: 'games',
                music: 'creative',
                cooking: 'creative'
            };
            interests.forEach(i => {
                const cat = interestMap[i];
                if (cat) categoryWeights[cat] += 2;
            });
        }

        // Adjust by energy level
        if (energy === 'low') {
            categoryWeights.fitness *= 0.3;
            categoryWeights.brain *= 1.5;
            categoryWeights.creative *= 1.5;
        } else if (energy === 'high') {
            categoryWeights.fitness *= 2;
            categoryWeights.games *= 1.5;
        }

        // Adjust by mood
        if (mood === 'sad') {
            categoryWeights.creative *= 2; // Art therapy
            categoryWeights.games *= 1.5; // Distraction
        } else if (mood === 'happy' || mood === 'energetic') {
            categoryWeights.fitness *= 1.5;
            categoryWeights.money *= 1.5;
        } else if (mood === 'bored') {
            categoryWeights.games *= 2;
            categoryWeights.fitness *= 1.5;
        }

        // Adjust by time of day
        const hour = new Date().getHours();
        if (hour < 10) {
            // Morning: boost active
            categoryWeights.fitness *= 1.5;
        } else if (hour > 20) {
            // Evening: boost calm
            categoryWeights.creative *= 1.5;
            categoryWeights.brain *= 1.3;
            categoryWeights.fitness *= 0.5;
        }

        // Age adjustments
        if (age < 16) {
            categoryWeights.money *= 0.3;
        }

        // Build weighted pool, excluding completed
        let pool = [];
        for (const [cat, challenges] of Object.entries(this.challenges)) {
            const weight = categoryWeights[cat] || 1;
            const available = challenges.filter(c => !completedIds.includes(c.id));
            available.forEach(c => {
                const copies = Math.max(1, Math.round(weight));
                for (let i = 0; i < copies; i++) {
                    pool.push({ ...c, category: cat });
                }
            });
        }

        // If pool is too small, include completed too
        if (pool.length < count) {
            pool = this.getAll();
        }

        // Shuffle and pick
        const shuffled = pool.sort(() => Math.random() - 0.5);

        // Ensure variety: try to pick from different categories
        const selected = [];
        const usedCategories = new Set();

        for (const item of shuffled) {
            if (selected.length >= count) break;
            if (!usedCategories.has(item.category) || selected.length >= Object.keys(this.challenges).length) {
                // Check for duplicates
                if (!selected.find(s => s.id === item.id)) {
                    selected.push(item);
                    usedCategories.add(item.category);
                }
            }
        }

        // Fill remaining if any
        if (selected.length < count) {
            for (const item of shuffled) {
                if (selected.length >= count) break;
                if (!selected.find(s => s.id === item.id)) {
                    selected.push(item);
                }
            }
        }

        return selected.slice(0, count);
    },

    // Get category display name
    getCategoryName(cat) {
        const names = {
            games: '🎮 Játék',
            creative: '🎨 Kreatív',
            fitness: '💪 Fitnesz',
            money: '💰 Pénz',
            brain: '🧠 Agytorna'
        };
        return names[cat] || cat;
    }
};
