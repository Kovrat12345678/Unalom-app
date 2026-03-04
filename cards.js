/* ============================================
   COLLECTIBLE CARDS DATABASE
   ============================================ */

const CardDB = {
    cards: [
        { id: 'c1', name: 'Alvó Cica', emoji: '🐱', rarity: 'common', desc: 'Szeret semmittevősen pihenni.' },
        { id: 'c2', name: 'Repülő Malac', emoji: '🐷', rarity: 'rare', desc: 'Bármi lehetséges, ha eléggé akarod!' },
        { id: 'c3', name: 'Neon Unikornis', emoji: '🦄', rarity: 'epic', desc: 'A partyk lelke és a fények ura.' },
        { id: 'c4', name: 'Arany Robot', emoji: '🤖', rarity: 'legendary', desc: 'Minden unalom-mentesítő technológia csúcsa.' },
        { id: 'c5', name: 'Kék Bálna', emoji: '🐋', rarity: 'rare', desc: 'Nyugalmat sugároz a zajos világban.' },
        { id: 'c6', name: 'Tüzes Sárkány', emoji: '🐲', rarity: 'epic', desc: 'Sosem hagyja kihunyni a kreativitás lángját.' },
        { id: 'c7', name: 'Űrhajós Majom', emoji: '🐵', rarity: 'rare', desc: 'A csillagok közé vágyik.' },
        { id: 'c8', name: 'Kristály Teknős', emoji: '🐢', rarity: 'legendary', desc: 'Lassú, de minden lépése értékes.' },
        { id: 'c9', name: 'PizzaSzelet', emoji: '🍕', rarity: 'common', desc: 'Mindenkinek szüksége van egy kis szünetre.' },
        { id: 'c10', name: 'Varázs Kalap', emoji: '🎩', rarity: 'common', desc: 'Mindig van benne valami meglepetés.' },
        { id: 'c11', name: 'Villám Felhő', emoji: '⚡', rarity: 'rare', desc: 'Gyors ötletek és váratlan fordulatok.' },
        { id: 'c12', name: 'Gyémánt Szív', emoji: '💎', rarity: 'legendary', desc: 'A gyűjtemény legszebb darabja.' }
    ],

    getRarityColor(rarity) {
        const colors = {
            common: '#94a3b8',
            rare: '#3b82f6',
            epic: '#a855f7',
            legendary: '#f59e0b'
        };
        return colors[rarity] || '#fff';
    }
};
