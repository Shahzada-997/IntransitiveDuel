(() => {
    "use strict";

    const CLASSIC_MOVES = ["Rock", "Paper", "Scissors"];
    const NICE_NAME_POOL = [
        "Osiris", "Fire", "Borg", "Valkyrie", "Zephyr", "Kraken", "Phoenix", "Nebula",
        "Atlas", "Aegis", "Hyperion", "Obsidian", "Nova", "Orion", "Solstice", "Mirage",
        "Cipher", "Titan", "Vortex", "Draco", "Kronos", "Aether", "Specter", "Tempest",
        "Eclipse", "Basilisk", "Chimera", "Seraph", "Leviathan", "Helios"
    ];

    const FALLBACK_PALETTES = [
        { bgA: "#1e4d6b", bgB: "#0f2338", border: "#38bdf8", bevel: "#075985", glow: "rgba(56,189,248,0.34)", accent: "#7dd3fc" },
        { bgA: "#5c1f4a", bgB: "#290d24", border: "#f472b6", bevel: "#9d174d", glow: "rgba(244,114,182,0.34)", accent: "#fbcfe8" },
        { bgA: "#184e43", bgB: "#0c2622", border: "#34d399", bevel: "#065f46", glow: "rgba(52,211,153,0.34)", accent: "#a7f3d0" },
        { bgA: "#5b2d18", bgB: "#2c1308", border: "#fb923c", bevel: "#9a3412", glow: "rgba(251,146,60,0.34)", accent: "#fed7aa" },
        { bgA: "#3c2670", bgB: "#1a0f36", border: "#a78bfa", bevel: "#5b21b6", glow: "rgba(167,139,250,0.36)", accent: "#ddd6fe" },
        { bgA: "#5a4212", bgB: "#2b1d06", border: "#fbbf24", bevel: "#b45309", glow: "rgba(251,191,36,0.35)", accent: "#fef08a" },
        { bgA: "#611b2f", bgB: "#2d0b17", border: "#fb7185", bevel: "#9f1239", glow: "rgba(251,113,133,0.34)", accent: "#fecdd3" },
        { bgA: "#124c54", bgB: "#082429", border: "#2dd4bf", bevel: "#0f766e", glow: "rgba(45,212,191,0.34)", accent: "#99f6e4" }
    ];

    const MOVE_ART = {
        rock: {
            palette: { bgA: "#475569", bgB: "#1e293b", border: "#cbd5e1", bevel: "#0f172a", glow: "rgba(148,163,184,0.38)", accent: "#e2e8f0" },
            inner: `<polygon points="24,5 39,14 42,31 30,42 13,40 6,26 11,12" fill="#94a3b8" stroke="#e2e8f0" stroke-width="2" stroke-linejoin="round"/><polygon points="24,5 39,14 27,22 11,12" fill="#cbd5e1"/><polygon points="27,22 42,31 30,42 22,31" fill="#64748b"/><polygon points="11,12 27,22 22,31 6,26" fill="#475569"/><path d="M22 31l-9 9M27 22l-3-17" stroke="#f8fafc" stroke-width="1.4" stroke-opacity="0.65"/>`
        },
        paper: {
            palette: { bgA: "#1e4d6b", bgB: "#0e2940", border: "#fde68a", bevel: "#0c4a6e", glow: "rgba(253,230,138,0.35)", accent: "#fef3c7" },
            inner: `<rect x="11" y="7" width="26" height="34" rx="4" fill="#fef3c7" stroke="#f59e0b" stroke-width="2"/><path d="M8 10a4 4 0 0 1 4-4h20a4 4 0 0 1 4 4v2H8v-2z" fill="#fde68a" stroke="#d97706" stroke-width="1.6"/><path d="M12 37h24a4 4 0 0 1-4 4H12a4 4 0 0 1 0-4z" fill="#fbbf24" stroke="#b45309" stroke-width="1.6"/><path d="M17 18h14M17 23h14M17 28h9" stroke="#92400e" stroke-width="2.2" stroke-linecap="round"/><circle cx="31" cy="30" r="5" fill="#0ea5e9" stroke="#e0f2fe" stroke-width="1.6"/><path d="M29.5 30l1.2 1.2 2.3-2.5" stroke="#fff" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>`
        },
        scissors: {
            palette: { bgA: "#581c57", bgB: "#260b29", border: "#f472b6", bevel: "#831843", glow: "rgba(244,114,182,0.38)", accent: "#fbcfe8" },
            inner: `<path d="M15 33L35 9" stroke="#e2e8f0" stroke-width="4.5" stroke-linecap="round"/><path d="M33 33L13 9" stroke="#7dd3fc" stroke-width="4.5" stroke-linecap="round"/><path d="M15 33L35 9" stroke="#fff" stroke-width="1.6" stroke-linecap="round"/><circle cx="13" cy="35" r="5.5" fill="none" stroke="#f472b6" stroke-width="3.2"/><circle cx="35" cy="35" r="5.5" fill="none" stroke="#f472b6" stroke-width="3.2"/><circle cx="24" cy="22" r="3.4" fill="#fbbf24" stroke="#fef9c3" stroke-width="1.4"/>`
        },
        fire: {
            palette: { bgA: "#7c2d12", bgB: "#360f06", border: "#fb923c", bevel: "#9a3412", glow: "rgba(251,146,60,0.46)", accent: "#fed7aa" },
            inner: `<path d="M25 5c2 8 12 11 12 22a13 13 0 0 1-26 0c0-6 4-11 7-13 0 4 2 5 3 5-1-6 1-11 4-14z" fill="#f97316" stroke="#fde047" stroke-width="1.8" stroke-linejoin="round"/><path d="M24 19c1 5 7 6 7 12a7 7 0 0 1-14 0c0-4 3-7 5-8 0 2 1 3 2 3-1-2-1-5 0-7z" fill="#fde047"/>`
        },
        osiris: {
            palette: { bgA: "#5f3f0c", bgB: "#291804", border: "#fbbf24", bevel: "#92400e", glow: "rgba(251,191,36,0.46)", accent: "#fef08a" },
            inner: `<circle cx="24" cy="24" r="17" fill="none" stroke="#fbbf24" stroke-width="2" stroke-dasharray="4 3"/><path d="M6 24c5-8 12-11 18-11s13 3 18 11c-5 8-12 11-18 11S11 32 6 24z" fill="#fef08a" stroke="#f59e0b" stroke-width="2.2"/><circle cx="24" cy="24" r="6" fill="#0ea5e9" stroke="#1e1b4b" stroke-width="2"/><circle cx="24" cy="24" r="2.5" fill="#1e1b4b"/><path d="M24 35v7M17 36l-3 5M31 36l3 5" stroke="#fde047" stroke-width="2.2" stroke-linecap="round"/>`
        },
        borg: {
            palette: { bgA: "#0f4c45", bgB: "#062120", border: "#34d399", bevel: "#065f46", glow: "rgba(52,211,153,0.42)", accent: "#6ee7b7" },
            inner: `<polygon points="24,5 40,14 40,34 24,43 8,34 8,14" fill="#111827" stroke="#34d399" stroke-width="2.4"/><polygon points="24,11 34,17 34,31 24,37 14,31 14,17" fill="#065f46" stroke="#6ee7b7" stroke-width="1.4"/><circle cx="24" cy="24" r="5.5" fill="#34d399" stroke="#d1fae5" stroke-width="1.6"/><path d="M24 5v6M24 37v6M8 14l6 3M34 31l6 3M40 14l-6 3M14 31l-6 3" stroke="#6ee7b7" stroke-width="1.8"/>`
        },
        valkyrie: {
            palette: { bgA: "#312e81", bgB: "#17143b", border: "#e0e7ff", bevel: "#4338ca", glow: "rgba(199,210,254,0.42)", accent: "#fde047" },
            inner: `<path d="M12 20L3 13l3 10-3 3 10-1" fill="#e0f2fe" stroke="#38bdf8" stroke-width="1.6" stroke-linejoin="round"/><path d="M36 20l9-7-3 10 3 3-10-1" fill="#e0f2fe" stroke="#38bdf8" stroke-width="1.6" stroke-linejoin="round"/><path d="M14 23a10 10 0 0 1 20 0v12l-10 6-10-6V23z" fill="#fbbf24" stroke="#fef9c3" stroke-width="2"/><path d="M24 10v19M17 26h14" stroke="#1e1b4b" stroke-width="3" stroke-linecap="round"/><polygon points="24,6 27,13 21,13" fill="#38bdf8"/>`
        },
        kraken: {
            palette: { bgA: "#0f4761", bgB: "#061e2e", border: "#22d3ee", bevel: "#0e7490", glow: "rgba(34,211,238,0.4)", accent: "#a5f3fc" },
            inner: `<path d="M24 35V10M14 14v7a10 10 0 0 0 20 0v-7" stroke="#67e8f9" stroke-width="3.2" stroke-linecap="round" fill="none"/><polygon points="24,5 28,13 20,13" fill="#fde047"/><polygon points="14,8 17,15 11,15" fill="#fde047"/><polygon points="34,8 37,15 31,15" fill="#fde047"/><path d="M6 34c4-4 8-4 12 0s8 4 12 0 8-4 12 0v6H6v-6z" fill="#0ea5e9" stroke="#bae6fd" stroke-width="1.4"/>`
        },
        phoenix: {
            palette: { bgA: "#6e1c24", bgB: "#30090d", border: "#fb7185", bevel: "#9f1239", glow: "rgba(251,113,133,0.45)", accent: "#fde047" },
            inner: `<path d="M24 27C18 18 11 11 4 10c2 8 6 14 13 18l7-1z" fill="#f97316" stroke="#fde047" stroke-width="1.6" stroke-linejoin="round"/><path d="M24 27c6-9 13-16 20-17-2 8-6 14-13 18l-7-1z" fill="#f97316" stroke="#fde047" stroke-width="1.6" stroke-linejoin="round"/><path d="M24 10l4 14-4 18-4-18 4-14z" fill="#fde047" stroke="#fb7185" stroke-width="1.4"/><circle cx="24" cy="19" r="3.2" fill="#fff"/>`
        },
        aegis: {
            palette: { bgA: "#1e3a8a", bgB: "#0f1b42", border: "#60a5fa", bevel: "#1d4ed8", glow: "rgba(96,165,250,0.42)", accent: "#fde047" },
            inner: `<path d="M24 5l15 5v12c0 10-7 17-15 21-8-4-15-11-15-21V10l15-5z" fill="#2563eb" stroke="#fde047" stroke-width="2.6" stroke-linejoin="round"/><path d="M24 11l9 3v8c0 6.5-4 11.5-9 14.5-5-3-9-8-9-14.5v-8l9-3z" fill="#1e3a8a"/><polygon points="24,15 26.8,21 33,21.5 28.2,25.5 29.8,31.5 24,28.2 18.2,31.5 19.8,25.5 15,21.5 21.2,21" fill="#fde047"/>`
        },
        draco: {
            palette: { bgA: "#65192a", bgB: "#290810", border: "#fb7185", bevel: "#9f1239", glow: "rgba(244,63,94,0.42)", accent: "#fde047" },
            inner: `<path d="M12 12l4 10L9 19l5 9-3 6 13 8 13-8-3-6 5-9-7 3 4-10-12 6-12-6z" fill="#e11d48" stroke="#fde047" stroke-width="2" stroke-linejoin="round"/><polygon points="18,24 22,22 20,27" fill="#fde047"/><polygon points="30,24 26,22 28,27" fill="#fde047"/><path d="M20 33l4 3 4-3" stroke="#fef08a" stroke-width="2" stroke-linecap="round"/>`
        },
        tempest: {
            palette: { bgA: "#164e63", bgB: "#082032", border: "#38bdf8", bevel: "#0369a1", glow: "rgba(56,189,248,0.45)", accent: "#fef08a" },
            inner: `<circle cx="24" cy="24" r="17" fill="none" stroke="#38bdf8" stroke-width="2" stroke-dasharray="9 4"/><polygon points="27,5 12,26 23,26 20,43 36,21 25,21" fill="#fde047" stroke="#f59e0b" stroke-width="1.6" stroke-linejoin="round"/>`
        },
        nova: {
            palette: { bgA: "#4a1d6b", bgB: "#1e0a33", border: "#facc15", bevel: "#6b21a8", glow: "rgba(250,204,21,0.44)", accent: "#fef08a" },
            inner: `<path d="M24 3l4.5 14.5L43 22l-14.5 4.5L24 41l-4.5-14.5L5 22l14.5-4.5L24 3z" fill="#fde047" stroke="#fb923c" stroke-width="1.8" stroke-linejoin="round"/><path d="M24 11l3 8 8 3-8 3-3 8-3-8-8-3 8-3 3-8z" fill="#fff"/>`
        },
        eclipse: {
            palette: { bgA: "#271754", bgB: "#0d0824", border: "#fbbf24", bevel: "#4c1d95", glow: "rgba(251,191,36,0.42)", accent: "#fde047" },
            inner: `<circle cx="24" cy="24" r="15" fill="#fbbf24"/><circle cx="29" cy="21" r="12.5" fill="#1b1240"/><circle cx="24" cy="24" r="17" fill="none" stroke="#fde047" stroke-width="1.6" stroke-dasharray="4 4"/><circle cx="34" cy="14" r="2.2" fill="#fef08a"/>`
        },
        cipher: {
            palette: { bgA: "#3b1b6d", bgB: "#160930", border: "#c084fc", bevel: "#6d28d9", glow: "rgba(192,132,252,0.44)", accent: "#67e8f9" },
            inner: `<polygon points="24,4 40,18 24,44 8,18" fill="#8b5cf6" stroke="#e9d5ff" stroke-width="2" stroke-linejoin="round"/><polygon points="24,4 40,18 24,23" fill="#c084fc"/><polygon points="24,4 8,18 24,23" fill="#67e8f9"/><polygon points="24,23 40,18 24,44" fill="#6d28d9"/><path d="M24 23v21M8 18h32" stroke="#f5f3ff" stroke-width="1.4" stroke-opacity="0.7"/>`
        },
        zephyr: {
            palette: { bgA: "#114d54", bgB: "#072126", border: "#5eead4", bevel: "#0f766e", glow: "rgba(94,234,212,0.38)", accent: "#ccfbf1" },
            inner: `<path d="M6 17h23a5 5 0 1 0-4.5-7" fill="none" stroke="#99f6e4" stroke-width="3.6" stroke-linecap="round"/><path d="M4 25h33a5 5 0 1 1-4.5 7" fill="none" stroke="#38bdf8" stroke-width="3.6" stroke-linecap="round"/><path d="M9 33h14a4 4 0 1 1-3.5 6" fill="none" stroke="#e0f2fe" stroke-width="3" stroke-linecap="round"/>`
        },
        nebula: {
            palette: { bgA: "#3b1764", bgB: "#15072b", border: "#f0abfc", bevel: "#701a75", glow: "rgba(240,171,252,0.42)", accent: "#67e8f9" },
            inner: `<ellipse cx="24" cy="24" rx="19" ry="7" transform="rotate(-24 24 24)" fill="none" stroke="#67e8f9" stroke-width="2.6"/><circle cx="24" cy="24" r="10.5" fill="#e879f9" stroke="#fae8ff" stroke-width="2"/><circle cx="11" cy="11" r="2.2" fill="#fde047"/><circle cx="38" cy="36" r="2" fill="#7dd3fc"/>`
        },
        atlas: {
            palette: { bgA: "#4c361c", bgB: "#1e140a", border: "#fcd34d", bevel: "#92400e", glow: "rgba(252,211,77,0.38)", accent: "#fde68a" },
            inner: `<circle cx="24" cy="19" r="12" fill="none" stroke="#60a5fa" stroke-width="2.6"/><ellipse cx="24" cy="19" rx="6" ry="12" fill="none" stroke="#93c5fd" stroke-width="1.8"/><path d="M12 19h24M14 35l10-6 10 6-4 7H18l-4-7z" fill="#fbbf24" stroke="#fef08a" stroke-width="1.6" stroke-linejoin="round"/>`
        },
        kronos: {
            palette: { bgA: "#4b2c1a", bgB: "#1f1108", border: "#fbbf24", bevel: "#78350f", glow: "rgba(251,191,36,0.4)", accent: "#fef08a" },
            inner: `<path d="M12 7h24M12 41h24" stroke="#fbbf24" stroke-width="4" stroke-linecap="round"/><path d="M15 8c0 10 9 13 9 16s-9 6-9 16h18c0-10-9-13-9-16s9-6 9-16H15z" fill="#38bdf8" fill-opacity="0.35" stroke="#fef08a" stroke-width="2"/><path d="M19 37h10l-5-7-5 7zM20 13h8l-4 6-4-6z" fill="#fde047"/>`
        },
        specter: {
            palette: { bgA: "#2a1f5c", bgB: "#110c2b", border: "#a5b4fc", bevel: "#3730a3", glow: "rgba(165,180,252,0.4)", accent: "#e0e7ff" },
            inner: `<path d="M12 39V22a12 12 0 1 1 24 0v17l-4.8-4-4.8 4-4.8-4-4.8 4-4.8-4z" fill="#c7d2fe" stroke="#6366f1" stroke-width="2" stroke-linejoin="round"/><ellipse cx="19.5" cy="21" rx="2.6" ry="3.8" fill="#1e1b4b"/><ellipse cx="28.5" cy="21" rx="2.6" ry="3.8" fill="#1e1b4b"/><circle cx="24" cy="28" r="2" fill="#312e81"/>`
        },
        seraph: {
            palette: { bgA: "#544112", bgB: "#241b07", border: "#fef08a", bevel: "#a16207", glow: "rgba(254,240,138,0.42)", accent: "#fff" },
            inner: `<ellipse cx="24" cy="10" rx="9" ry="3.2" fill="none" stroke="#fde047" stroke-width="2.6"/><path d="M24 19c-7-4-14-3-19 2 4 5 10 9 19 8" fill="#f8fafc" stroke="#fbbf24" stroke-width="1.6" stroke-linejoin="round"/><path d="M24 19c7-4 14-3 19 2-4 5-10 9-19 8" fill="#f8fafc" stroke="#fbbf24" stroke-width="1.6" stroke-linejoin="round"/><path d="M24 16l4 10-4 15-4-15 4-10z" fill="#fde047"/>`
        }
    };

    const MOVE_ALIASES = {
        vortex: "tempest",
        storm: "tempest",
        lightning: "tempest",
        helios: "nova",
        solstice: "nova",
        solar: "nova",
        sun: "nova",
        obsidian: "cipher",
        crystal: "cipher",
        gem: "cipher",
        aether: "nebula",
        orion: "nebula",
        astral: "nebula",
        titan: "atlas",
        hyperion: "osiris",
        mirage: "specter",
        ghost: "specter",
        basilisk: "draco",
        chimera: "draco",
        leviathan: "kraken",
        wave: "kraken",
        flame: "fire",
        blade: "scissors",
        shield: "aegis",
        stone: "rock",
        scroll: "paper",
        wind: "zephyr"
    };

    const FLAVOR_VERBS = {
        "paper>rock": "wraps",
        "scissors>paper": "slice",
        "rock>scissors": "crushes",
        "fire>paper": "scorches",
        "fire>scissors": "melts",
        "rock>fire": "smothers"
    };

    const state = {
        moves: [...CLASSIC_MOVES],
        draftMoves: [...CLASSIC_MOVES],
        focusedIndex: 0,
        busy: false,
        roundConsumed: false,
        commitment: null,
        lastReveal: null,
        sortableInstance: null,
        clashTimerId: null
    };

    const elements = {
        modeBadge: document.getElementById("modeBadge"),
        commitStatusBadge: document.getElementById("commitStatusBadge"),
        commitStatusLabel: document.getElementById("commitStatusLabel"),
        roundIdentifierText: document.getElementById("roundIdentifierText"),
        hmacDisplay: document.getElementById("hmacDisplay"),
        copyHmacButton: document.getElementById("copyHmacButton"),
        newRoundButton: document.getElementById("newRoundButton"),
        globalAlert: document.getElementById("globalAlert"),
        battleStage: document.querySelector(".battle-stage"),
        playerCard: document.getElementById("playerCard"),
        playerCardArt: document.getElementById("playerCardArt"),
        playerStageValue: document.getElementById("playerStageValue"),
        computerCard: document.getElementById("computerCard"),
        computerCardFlipper: document.getElementById("computerCardFlipper"),
        computerCardFront: document.getElementById("computerCardFront"),
        computerCardArt: document.getElementById("computerCardArt"),
        computerStageValue: document.getElementById("computerStageValue"),
        computerLockedLabel: document.getElementById("computerLockedLabel"),
        outcomeBanner: document.getElementById("outcomeBanner"),
        outcomeTitle: document.getElementById("outcomeTitle"),
        outcomeDetail: document.getElementById("outcomeDetail"),
        moveDeck: document.getElementById("moveDeck"),
        deckHintText: document.getElementById("deckHintText"),
        proofPanel: document.getElementById("proofPanel"),
        verifyBadge: document.getElementById("verifyBadge"),
        verifyKeyInput: document.getElementById("verifyKeyInput"),
        verifyMessageInput: document.getElementById("verifyMessageInput"),
        copyKeyButton: document.getElementById("copyKeyButton"),
        copyMessageButton: document.getElementById("copyMessageButton"),
        verifyProofButton: document.getElementById("verifyProofButton"),
        tamperProofButton: document.getElementById("tamperProofButton"),
        resetProofButton: document.getElementById("resetProofButton"),
        recomputedDigestLine: document.getElementById("recomputedDigestLine"),
        cyclicRingSvg: document.getElementById("cyclicRingSvg"),
        ringBreakdown: document.getElementById("ringBreakdown"),
        openSettingsButton: document.getElementById("openSettingsButton"),
        settingsOverlay: document.getElementById("settingsOverlay"),
        closeSettingsButton: document.getElementById("closeSettingsButton"),
        cancelSettingsButton: document.getElementById("cancelSettingsButton"),
        addOneMoveButton: document.getElementById("addOneMoveButton"),
        addTwoMovesButton: document.getElementById("addTwoMovesButton"),
        resetClassicButton: document.getElementById("resetClassicButton"),
        settingsValidationMessage: document.getElementById("settingsValidationMessage"),
        settingsMoveList: document.getElementById("settingsMoveList"),
        applySettingsButton: document.getElementById("applySettingsButton"),
        openAssistantButton: document.getElementById("openAssistantButton"),
        assistantOverlay: document.getElementById("assistantOverlay"),
        closeAssistantButton: document.getElementById("closeAssistantButton"),
        assistantQuickChips: document.getElementById("assistantQuickChips"),
        assistantMessages: document.getElementById("assistantMessages"),
        assistantForm: document.getElementById("assistantForm"),
        assistantInput: document.getElementById("assistantInput"),
        assistantSendButton: document.getElementById("assistantSendButton")
    };

    function hashString(text) {
        let hash = 2166136261;
        for (let index = 0; index < text.length; index++) {
            hash ^= text.charCodeAt(index);
            hash = Math.imul(hash, 16777619);
        }
        return hash >>> 0;
    }

    function getMoveVisual(moveName) {
        const cleaned = (moveName || "").trim();
        const key = cleaned.toLowerCase();
        if (MOVE_ART[key]) {
            return {
                palette: MOVE_ART[key].palette,
                svg: `<svg viewBox="0 0 48 48" fill="none" aria-hidden="true">${MOVE_ART[key].inner}</svg>`,
                inner: MOVE_ART[key].inner
            };
        }
        const aliasTarget = MOVE_ALIASES[key];
        if (aliasTarget && MOVE_ART[aliasTarget]) {
            return {
                palette: MOVE_ART[aliasTarget].palette,
                svg: `<svg viewBox="0 0 48 48" fill="none" aria-hidden="true">${MOVE_ART[aliasTarget].inner}</svg>`,
                inner: MOVE_ART[aliasTarget].inner
            };
        }
        const seed = hashString(key || "move");
        const palette = FALLBACK_PALETTES[seed % FALLBACK_PALETTES.length];
        const shapeIndex = (seed >>> 4) % 5;
        const monogram = escapeHtml((cleaned.slice(0, 2) || "?").toUpperCase());
        let silhouette = "";
        if (shapeIndex === 0) {
            silhouette = `<polygon points="24,4 42,14 42,34 24,44 6,34 6,14" fill="${palette.bgA}" stroke="${palette.border}" stroke-width="2.6"/>`;
        } else if (shapeIndex === 1) {
            silhouette = `<path d="M24 4l16 6v13c0 10-7 17-16 21C15 40 8 33 8 23V10l16-6z" fill="${palette.bgA}" stroke="${palette.border}" stroke-width="2.6"/>`;
        } else if (shapeIndex === 2) {
            silhouette = `<polygon points="24,3 44,24 24,45 4,24" fill="${palette.bgA}" stroke="${palette.border}" stroke-width="2.6"/>`;
        } else if (shapeIndex === 3) {
            silhouette = `<polygon points="24,3 30,15 44,17 34,27 36,41 24,34 12,41 14,27 4,17 18,15" fill="${palette.bgA}" stroke="${palette.border}" stroke-width="2.2" stroke-linejoin="round"/>`;
        } else {
            silhouette = `<circle cx="24" cy="24" r="18" fill="${palette.bgA}" stroke="${palette.border}" stroke-width="2.6"/><circle cx="24" cy="24" r="12" fill="none" stroke="${palette.accent}" stroke-width="1.4" stroke-dasharray="4 3"/>`;
        }
        const inner = `${silhouette}<text x="24" y="29" text-anchor="middle" fill="#ffffff" font-family="Fredoka,sans-serif" font-size="14" font-weight="700">${monogram}</text>`;
        return {
            palette,
            svg: `<svg viewBox="0 0 48 48" fill="none" aria-hidden="true">${inner}</svg>`,
            inner
        };
    }

    function applyCardPalette(cardElement, palette) {
        cardElement.style.setProperty("--card-bg-a", palette.bgA);
        cardElement.style.setProperty("--card-bg-b", palette.bgB);
        cardElement.style.setProperty("--card-border", palette.border);
        cardElement.style.setProperty("--card-bevel", palette.bevel);
        cardElement.style.setProperty("--card-glow", palette.glow);
    }

    function buildIdlePlayerArt() {
        return `<svg viewBox="0 0 48 48" fill="none" aria-hidden="true"><circle cx="24" cy="24" r="18" fill="rgba(56,189,248,0.16)" stroke="#7dd3fc" stroke-width="2.2" stroke-dasharray="5 4"/><path d="M19 19a5 5 0 1 1 8.5 3.6c-1.5 1.4-3.5 2-3.5 4.4" stroke="#e0f2fe" stroke-width="3.2" stroke-linecap="round"/><circle cx="24" cy="33" r="2.2" fill="#fde047"/></svg>`;
    }

    function showAlert(message) {
        if (!message) {
            elements.globalAlert.classList.add("d-none");
            elements.globalAlert.textContent = "";
            return;
        }
        elements.globalAlert.textContent = message;
        elements.globalAlert.classList.remove("d-none");
    }

    function pickRandomNiceName(existingMoves) {
        const used = new Set(existingMoves.map((move) => move.trim().toLowerCase()));
        const available = NICE_NAME_POOL.filter((name) => !used.has(name.toLowerCase()));
        if (available.length > 0) {
            return available[getSecureRandomIndex(available.length)];
        }
        const prefixes = ["Solar", "Lunar", "Astral", "Iron", "Storm", "Shadow"];
        const roots = ["Valkyrie", "Falcon", "Viper", "Oracle", "Sentinel", "Comet"];
        for (let attempt = 0; attempt < 100; attempt++) {
            const candidate = `${prefixes[getSecureRandomIndex(prefixes.length)]} ${roots[getSecureRandomIndex(roots.length)]}`;
            if (!used.has(candidate.toLowerCase())) {
                return candidate;
            }
        }
        return "Apex Nova";
    }

    function getSecureRandomIndex(limit) {
        if (window.crypto && window.crypto.getRandomValues) {
            const array = new Uint32Array(1);
            window.crypto.getRandomValues(array);
            return array[0] % limit;
        }
        return Math.floor(Math.random() * limit);
    }

    function evaluateCyclic(firstIndex, secondIndex, moveCount) {
        if (firstIndex === secondIndex) {
            return "Draw";
        }
        const halfRange = (moveCount - 1) / 2;
        const distance = (firstIndex - secondIndex + moveCount) % moveCount;
        return distance <= halfRange ? "PlayerVictory" : "ComputerVictory";
    }

    function formatFlavorOutcome(winnerMove, loserMove, fallbackExplanation) {
        const key = `${winnerMove.toLowerCase()}>${loserMove.toLowerCase()}`;
        const verb = FLAVOR_VERBS[key];
        if (verb) {
            return `${winnerMove} ${verb} ${loserMove}! ${fallbackExplanation}`;
        }
        return fallbackExplanation;
    }

    function updateHeaderBadge() {
        const count = state.moves.length;
        const halfRange = (count - 1) / 2;
        elements.modeBadge.textContent = `${count} Moves \u2022 Each defeats ${halfRange}, loses to ${halfRange}`;
        elements.deckHintText.textContent = count > 9
            ? `${count} moves active \u2022 Hover or click any card to preview`
            : "Hover to preview matchups on the Battle Wheel";
    }

    function renderMoveDeck() {
        const count = state.moves.length;
        const halfRange = (count - 1) / 2;
        elements.moveDeck.classList.toggle("is-dense", count > 7);
        elements.moveDeck.innerHTML = "";
        state.moves.forEach((moveName, index) => {
            const visual = getMoveVisual(moveName);
            const button = document.createElement("button");
            button.type = "button";
            button.className = "move-card" + (index === state.focusedIndex ? " is-focused" : "");
            button.disabled = state.busy;
            button.style.setProperty("--move-bg-a", visual.palette.bgA);
            button.style.setProperty("--move-bg-b", visual.palette.bgB);
            button.style.setProperty("--move-border", visual.palette.border);
            button.style.setProperty("--move-bevel", visual.palette.bevel);
            button.style.setProperty("--move-glow", visual.palette.glow);
            const indexTag = document.createElement("span");
            indexTag.className = "move-index-tag";
            indexTag.textContent = `#${index + 1}`;
            const beatsBadge = document.createElement("span");
            beatsBadge.className = "move-beats-badge";
            beatsBadge.textContent = `Beats ${halfRange}`;
            const iconWrap = document.createElement("span");
            iconWrap.className = "move-card-icon";
            iconWrap.innerHTML = visual.svg;
            const label = document.createElement("span");
            label.className = "move-card-name";
            label.textContent = moveName;
            button.appendChild(indexTag);
            button.appendChild(beatsBadge);
            button.appendChild(iconWrap);
            button.appendChild(label);
            button.addEventListener("mouseenter", () => setFocusedMove(index));
            button.addEventListener("focus", () => setFocusedMove(index));
            button.addEventListener("click", () => playMove(index));
            elements.moveDeck.appendChild(button);
        });
    }

    function setFocusedMove(index) {
        state.focusedIndex = Math.max(0, Math.min(index, state.moves.length - 1));
        const cards = elements.moveDeck.querySelectorAll(".move-card");
        cards.forEach((card, cardIndex) => {
            card.classList.toggle("is-focused", cardIndex === state.focusedIndex);
        });
        renderCyclicRing();
    }

    function renderCyclicRing() {
        const moves = state.moves;
        const count = moves.length;
        const focus = Math.min(state.focusedIndex, count - 1);
        const centerX = 210;
        const centerY = 210;
        const isCrowded = count > 13;
        const radius = count > 15 ? 166 : count > 9 ? 156 : 142;
        const nodeRadius = count > 17 ? 17 : count > 11 ? 21 : count > 7 ? 26 : 33;
        const iconSize = nodeRadius * 1.15;
        const coordinates = moves.map((_, index) => {
            const angle = (-Math.PI / 2) + (2 * Math.PI * index) / count;
            return {
                angle,
                x: centerX + radius * Math.cos(angle),
                y: centerY + radius * Math.sin(angle)
            };
        });
        const svgParts = [
            `<defs>`,
            `<filter id="glowWin" x="-40%" y="-40%" width="180%" height="180%"><feGaussianBlur stdDeviation="2.4" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>`,
            `<filter id="glowLose" x="-40%" y="-40%" width="180%" height="180%"><feGaussianBlur stdDeviation="2.2" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>`,
            `<filter id="glowGold" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="4.5" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>`,
            `<marker id="arrowWin" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6.5" markerHeight="6.5" orient="auto"><path d="M 0 1 L 10 5 L 0 9 z" fill="#34d399"/></marker>`,
            `<marker id="arrowLose" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6.5" markerHeight="6.5" orient="auto"><path d="M 0 1 L 10 5 L 0 9 z" fill="#fb7185"/></marker>`,
            `</defs>`,
            `<circle cx="${centerX}" cy="${centerY}" r="${radius + nodeRadius + 10}" fill="rgba(19,14,48,0.45)" stroke="rgba(167,139,250,0.2)" stroke-width="1.5"/>`,
            `<circle cx="${centerX}" cy="${centerY}" r="${radius}" fill="none" stroke="rgba(196,181,253,0.28)" stroke-width="2" stroke-dasharray="5 6"/>`,
            `<circle cx="${centerX}" cy="${centerY}" r="${Math.max(30, radius * 0.34)}" fill="rgba(124,58,237,0.14)" stroke="rgba(251,191,36,0.25)" stroke-width="1.5"/>`
        ];
        const beatsList = [];
        const losesList = [];
        const arrowWidth = count > 15 ? 1.8 : count > 9 ? 2.4 : 3;
        for (let otherIndex = 0; otherIndex < count; otherIndex++) {
            if (otherIndex === focus) {
                continue;
            }
            const verdict = evaluateCyclic(focus, otherIndex, count);
            const isWin = verdict === "PlayerVictory";
            if (isWin) {
                beatsList.push(moves[otherIndex]);
            } else {
                losesList.push(moves[otherIndex]);
            }
            const source = isWin ? coordinates[focus] : coordinates[otherIndex];
            const target = isWin ? coordinates[otherIndex] : coordinates[focus];
            const deltaX = target.x - source.x;
            const deltaY = target.y - source.y;
            const length = Math.hypot(deltaX, deltaY) || 1;
            const startX = source.x + (deltaX / length) * (nodeRadius + 4);
            const startY = source.y + (deltaY / length) * (nodeRadius + 4);
            const endX = target.x - (deltaX / length) * (nodeRadius + 9);
            const endY = target.y - (deltaY / length) * (nodeRadius + 9);
            const midX = (startX + endX) / 2;
            const midY = (startY + endY) / 2;
            const perpX = -(deltaY / length) * (isWin ? 14 : -14);
            const perpY = (deltaX / length) * (isWin ? 14 : -14);
            const controlX = midX + (centerX - midX) * 0.24 + (count <= 7 ? perpX : 0);
            const controlY = midY + (centerY - midY) * 0.24 + (count <= 7 ? perpY : 0);
            const strokeColor = isWin ? "#34d399" : "#fb7185";
            const markerId = isWin ? "arrowWin" : "arrowLose";
            const filterAttr = count <= 15 ? ` filter="url(#${isWin ? "glowWin" : "glowLose"})"` : "";
            svgParts.push(`<path d="M ${startX.toFixed(1)} ${startY.toFixed(1)} Q ${controlX.toFixed(1)} ${controlY.toFixed(1)} ${endX.toFixed(1)} ${endY.toFixed(1)}" fill="none" stroke="${strokeColor}" stroke-width="${arrowWidth}" stroke-opacity="0.88" stroke-linecap="round" marker-end="url(#${markerId})"${filterAttr}/>`);
        }
        coordinates.forEach((point, index) => {
            const isFocused = index === focus;
            const verdict = evaluateCyclic(focus, index, count);
            const visual = getMoveVisual(moves[index]);
            let stroke = "#a78bfa";
            let glowAttr = "";
            if (isFocused) {
                stroke = "#fde047";
                glowAttr = ` filter="url(#glowGold)"`;
            } else if (verdict === "PlayerVictory") {
                stroke = "#34d399";
            } else {
                stroke = "#fb7185";
            }
            const iconOffset = -iconSize / 2;
            const shortLabel = moves[index].length > 10 ? moves[index].slice(0, 9) + "." : moves[index];
            svgParts.push(`<g class="ring-node" data-node-index="${index}">`);
            if (isFocused) {
                svgParts.push(`<circle cx="${point.x.toFixed(1)}" cy="${point.y.toFixed(1)}" r="${nodeRadius + 5}" fill="none" stroke="#fbbf24" stroke-width="2.5" stroke-opacity="0.65"${glowAttr}/>`);
            }
            svgParts.push(`<circle class="medallion-bg" cx="${point.x.toFixed(1)}" cy="${point.y.toFixed(1)}" r="${nodeRadius}" fill="${visual.palette.bgB}" stroke="${stroke}" stroke-width="${isFocused ? 3.5 : 2.4}"/>`);
            svgParts.push(`<g transform="translate(${(point.x + iconOffset).toFixed(1)}, ${(point.y + iconOffset).toFixed(1)}) scale(${(iconSize / 48).toFixed(3)})">${visual.inner}</g>`);
            if (!isCrowded) {
                const labelY = point.y + nodeRadius - 1;
                const pillWidth = Math.max(46, shortLabel.length * 6.5 + 14);
                svgParts.push(`<rect x="${(point.x - pillWidth / 2).toFixed(1)}" y="${(labelY - 8.5).toFixed(1)}" width="${pillWidth.toFixed(1)}" height="16" rx="8" fill="${isFocused ? "#78350f" : "rgba(15,11,38,0.95)"}" stroke="${isFocused ? "#fde047" : stroke}" stroke-width="1.2"/>`);
                svgParts.push(`<text x="${point.x.toFixed(1)}" y="${(labelY + 3).toFixed(1)}" text-anchor="middle" fill="${isFocused ? "#fef08a" : "#f8fafc"}" font-family="Fredoka,sans-serif" font-size="10" font-weight="600">${escapeHtml(shortLabel)}</text>`);
            } else {
                svgParts.push(`<title>${escapeHtml(moves[index])}</title>`);
            }
            svgParts.push(`</g>`);
        });
        elements.cyclicRingSvg.innerHTML = svgParts.join("");
        elements.cyclicRingSvg.querySelectorAll(".ring-node").forEach((group) => {
            const nodeIndex = Number(group.getAttribute("data-node-index"));
            group.addEventListener("mouseenter", () => setFocusedMove(nodeIndex));
            group.addEventListener("click", () => setFocusedMove(nodeIndex));
        });
        const focusedVisual = getMoveVisual(moves[focus]);
        const winChips = beatsList.map((name) => `<span class="match-chip match-chip-win">${escapeHtml(name)}</span>`).join("");
        const loseChips = losesList.map((name) => `<span class="match-chip match-chip-lose">${escapeHtml(name)}</span>`).join("");
        elements.ringBreakdown.innerHTML =
            `<div class="breakdown-header"><span class="breakdown-icon">${focusedVisual.svg}</span><span class="breakdown-title">${escapeHtml(moves[focus])}</span></div>` +
            `<div class="breakdown-row"><span class="breakdown-label breakdown-label-win">Defeats</span><div class="chip-group">${winChips}</div></div>` +
            `<div class="breakdown-row"><span class="breakdown-label breakdown-label-lose">Loses to</span><div class="chip-group">${loseChips}</div></div>`;
    }

    function escapeHtml(text) {
        return String(text)
            .replaceAll("&", "&amp;")
            .replaceAll("<", "&lt;")
            .replaceAll(">", "&gt;")
            .replaceAll("\"", "&quot;");
    }

    function resetStageToLocked() {
        clearTimeout(state.clashTimerId);
        elements.battleStage.classList.remove("is-clashing", "is-charging");
        applyCardPalette(elements.playerCard, {
            bgA: "#1e3a5f",
            bgB: "#0f172a",
            border: "#38bdf8",
            bevel: "#075985",
            glow: "rgba(56,189,248,0.3)"
        });
        elements.playerCardArt.innerHTML = buildIdlePlayerArt();
        elements.playerStageValue.textContent = "Choose Move";
        elements.computerCardFlipper.classList.remove("is-revealed");
        elements.computerLockedLabel.textContent = "LOCKED";
        elements.outcomeBanner.className = "outcome-banner outcome-idle";
        elements.outcomeTitle.textContent = "Pick a card below to clash!";
        elements.outcomeDetail.textContent = "The CPU move is cryptographically sealed until you choose.";
    }

    function setSealStatus(cssClass, label) {
        elements.commitStatusBadge.className = `status-pill ${cssClass}`;
        elements.commitStatusLabel.textContent = label;
    }

    async function startNewRound() {
        state.busy = true;
        state.roundConsumed = false;
        showAlert("");
        renderMoveDeck();
        resetStageToLocked();
        setSealStatus("status-locked", "SEALING...");
        elements.proofPanel.classList.add("d-none");
        try {
            const response = await fetch("/api/rounds/start", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ moves: state.moves })
            });
            const data = await response.json();
            if (!response.ok) {
                throw new Error(data.error || "Unable to create round commitment.");
            }
            state.commitment = data;
            setSealStatus("status-locked", "FAIR PLAY LOCKED");
            elements.roundIdentifierText.textContent = `Round ${data.roundIdentifier.slice(0, 8)}`;
            elements.roundIdentifierText.title = `Full Round ID: ${data.roundIdentifier}`;
            elements.hmacDisplay.textContent = data.commitmentHmac;
        } catch (error) {
            showAlert(error.message);
            setSealStatus("status-mismatch", "COMMIT ERROR");
        } finally {
            state.busy = false;
            renderMoveDeck();
        }
    }

    function triggerClashAnimation() {
        clearTimeout(state.clashTimerId);
        elements.battleStage.classList.remove("is-clashing", "is-charging");
        void elements.battleStage.offsetWidth;
        elements.battleStage.classList.add("is-clashing");
        state.clashTimerId = setTimeout(() => {
            elements.battleStage.classList.remove("is-clashing");
        }, 360);
    }

    async function playMove(playerMoveIndex) {
        if (state.busy) {
            return;
        }
        if (!state.commitment || state.roundConsumed) {
            await startNewRound();
            if (!state.commitment) {
                return;
            }
        }
        const playerMoveName = state.moves[playerMoveIndex];
        const playerVisual = getMoveVisual(playerMoveName);
        applyCardPalette(elements.playerCard, playerVisual.palette);
        elements.playerCardArt.innerHTML = playerVisual.svg;
        elements.playerStageValue.textContent = playerMoveName;
        elements.battleStage.classList.add("is-charging");
        state.busy = true;
        showAlert("");
        renderMoveDeck();
        try {
            const response = await fetch("/api/rounds/play", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    moves: state.moves,
                    playerMoveIndex,
                    roundToken: state.commitment.roundToken,
                    commitmentHmac: state.commitment.commitmentHmac
                })
            });
            const data = await response.json();
            if (!response.ok) {
                throw new Error(data.error || "Round evaluation failed.");
            }
            state.roundConsumed = true;
            state.lastReveal = data;
            const cpuVisual = getMoveVisual(data.computerMove);
            applyCardPalette(elements.computerCardFront, cpuVisual.palette);
            elements.computerCardArt.innerHTML = cpuVisual.svg;
            elements.computerStageValue.textContent = data.computerMove;
            triggerClashAnimation();
            elements.computerCardFlipper.classList.add("is-revealed");
            setSealStatus("status-verified", "SEAL OPENED");
            if (data.outcome === "PlayerVictory") {
                elements.outcomeBanner.className = "outcome-banner outcome-win";
                elements.outcomeTitle.textContent = "YOU WIN!";
                elements.outcomeDetail.textContent = formatFlavorOutcome(data.playerMove, data.computerMove, data.explanation);
            } else if (data.outcome === "ComputerVictory") {
                elements.outcomeBanner.className = "outcome-banner outcome-lose";
                elements.outcomeTitle.textContent = "CPU WINS!";
                elements.outcomeDetail.textContent = formatFlavorOutcome(data.computerMove, data.playerMove, data.explanation);
            } else {
                elements.outcomeBanner.className = "outcome-banner outcome-draw";
                elements.outcomeTitle.textContent = "DRAW!";
                elements.outcomeDetail.textContent = data.explanation;
            }
            elements.verifyKeyInput.value = data.secretKey;
            elements.verifyMessageInput.value = data.canonicalMessage;
            elements.proofPanel.classList.remove("d-none");
            await runProofVerification();
        } catch (error) {
            elements.battleStage.classList.remove("is-charging");
            showAlert(error.message);
        } finally {
            state.busy = false;
            renderMoveDeck();
        }
    }

    async function runProofVerification() {
        if (!state.lastReveal) {
            return;
        }
        const keyText = elements.verifyKeyInput.value;
        const messageText = elements.verifyMessageInput.value;
        const result = await computeClientHmacSha256(keyText, messageText);
        const matches = result.hex === state.lastReveal.commitmentHmac.toLowerCase();
        elements.recomputedDigestLine.textContent = `Recomputed (${result.engine}): ${result.hex}`;
        if (matches) {
            elements.verifyBadge.className = "status-pill status-verified";
            elements.verifyBadge.textContent = `VERIFIED MATCH (${result.engine})`;
            elements.recomputedDigestLine.className = "recomputed-readout font-mono is-match";
        } else {
            elements.verifyBadge.className = "status-pill status-mismatch";
            elements.verifyBadge.textContent = "MISMATCH DETECTED";
            elements.recomputedDigestLine.className = "recomputed-readout font-mono is-mismatch";
        }
    }

    async function computeClientHmacSha256(keyText, messageText) {
        const encoder = new TextEncoder();
        const keyBytes = encoder.encode(keyText);
        const messageBytes = encoder.encode(messageText);
        if (window.crypto && window.crypto.subtle) {
            const importedKey = await window.crypto.subtle.importKey(
                "raw",
                keyBytes,
                { name: "HMAC", hash: "SHA-256" },
                false,
                ["sign"]
            );
            const signature = await window.crypto.subtle.sign("HMAC", importedKey, messageBytes);
            return { hex: bytesToHex(new Uint8Array(signature)), engine: "Web Crypto API" };
        }
        return { hex: pureJsHmacSha256(keyBytes, messageBytes), engine: "Pure JS SHA-256" };
    }

    function bytesToHex(bytes) {
        return Array.from(bytes, (value) => value.toString(16).padStart(2, "0")).join("");
    }

    function pureJsSha256(messageBytes) {
        const constants = [
            0x428a2f98, 0x71374491, 0xb5c0fbcf, 0xe9b5dba5, 0x3956c25b, 0x59f111f1, 0x923f82a4, 0xab1c5ed5,
            0xd807aa98, 0x12835b01, 0x243185be, 0x550c7dc3, 0x72be5d74, 0x80deb1fe, 0x9bdc06a7, 0xc19bf174,
            0xe49b69c1, 0xefbe4786, 0x0fc19dc6, 0x240ca1cc, 0x2de92c6f, 0x4a7484aa, 0x5cb0a9dc, 0x76f988da,
            0x983e5152, 0xa831c66d, 0xb00327c8, 0xbf597fc7, 0xc6e00bf3, 0xd5a79147, 0x06ca6351, 0x14292967,
            0x27b70a85, 0x2e1b2138, 0x4d2c6dfc, 0x53380d13, 0x650a7354, 0x766a0abb, 0x81c2c92e, 0x92722c85,
            0xa2bfe8a1, 0xa81a664b, 0xc24b8b70, 0xc76c51a3, 0xd192e819, 0xd6990624, 0xf40e3585, 0x106aa070,
            0x19a4c116, 0x1e376c08, 0x2748774c, 0x34b0bcb5, 0x391c0cb3, 0x4ed8aa4a, 0x5b9cca4f, 0x682e6ff3,
            0x748f82ee, 0x78a5636f, 0x84c87814, 0x8cc70208, 0x90befffa, 0xa4506ceb, 0xbef9a3f7, 0xc67178f2
        ];
        let hash = [0x6a09e667, 0xbb67ae85, 0x3c6ef372, 0xa54ff53a, 0x510e527f, 0x9b05688c, 0x1f83d9ab, 0x5be0cd19];
        const bitLength = messageBytes.length * 8;
        const paddedLength = Math.ceil((messageBytes.length + 9) / 64) * 64;
        const padded = new Uint8Array(paddedLength);
        padded.set(messageBytes);
        padded[messageBytes.length] = 0x80;
        const view = new DataView(padded.buffer);
        view.setUint32(paddedLength - 8, Math.floor(bitLength / 0x100000000), false);
        view.setUint32(paddedLength - 4, bitLength >>> 0, false);
        const words = new Uint32Array(64);
        for (let offset = 0; offset < paddedLength; offset += 64) {
            for (let index = 0; index < 16; index++) {
                words[index] = view.getUint32(offset + index * 4, false);
            }
            for (let index = 16; index < 64; index++) {
                const first = words[index - 15];
                const second = words[index - 2];
                const sigmaZero = ((first >>> 7) | (first << 25)) ^ ((first >>> 18) | (first << 14)) ^ (first >>> 3);
                const sigmaOne = ((second >>> 17) | (second << 15)) ^ ((second >>> 19) | (second << 13)) ^ (second >>> 10);
                words[index] = (words[index - 16] + sigmaZero + words[index - 7] + sigmaOne) >>> 0;
            }
            let [a, b, c, d, e, f, g, h] = hash;
            for (let index = 0; index < 64; index++) {
                const sumOne = ((e >>> 6) | (e << 26)) ^ ((e >>> 11) | (e << 21)) ^ ((e >>> 25) | (e << 7));
                const choice = (e & f) ^ (~e & g);
                const tempOne = (h + sumOne + choice + constants[index] + words[index]) >>> 0;
                const sumZero = ((a >>> 2) | (a << 30)) ^ ((a >>> 13) | (a << 19)) ^ ((a >>> 22) | (a << 10));
                const majority = (a & b) ^ (a & c) ^ (b & c);
                const tempTwo = (sumZero + majority) >>> 0;
                h = g; g = f; f = e; e = (d + tempOne) >>> 0;
                d = c; c = b; b = a; a = (tempOne + tempTwo) >>> 0;
            }
            hash = [
                (hash[0] + a) >>> 0, (hash[1] + b) >>> 0, (hash[2] + c) >>> 0, (hash[3] + d) >>> 0,
                (hash[4] + e) >>> 0, (hash[5] + f) >>> 0, (hash[6] + g) >>> 0, (hash[7] + h) >>> 0
            ];
        }
        const output = new Uint8Array(32);
        const outputView = new DataView(output.buffer);
        hash.forEach((word, index) => outputView.setUint32(index * 4, word, false));
        return output;
    }

    function pureJsHmacSha256(keyBytes, messageBytes) {
        const blockSize = 64;
        const normalizedKey = keyBytes.length > blockSize ? pureJsSha256(keyBytes) : keyBytes;
        const innerPad = new Uint8Array(blockSize + messageBytes.length);
        const outerPad = new Uint8Array(blockSize + 32);
        for (let index = 0; index < blockSize; index++) {
            const keyByte = index < normalizedKey.length ? normalizedKey[index] : 0;
            innerPad[index] = keyByte ^ 0x36;
            outerPad[index] = keyByte ^ 0x5c;
        }
        innerPad.set(messageBytes, blockSize);
        outerPad.set(pureJsSha256(innerPad), blockSize);
        return bytesToHex(pureJsSha256(outerPad));
    }

    function openSettings() {
        state.draftMoves = [...state.moves];
        renderSettingsList();
        elements.settingsOverlay.classList.remove("d-none");
    }

    function closeSettings() {
        elements.settingsOverlay.classList.add("d-none");
    }

    function validateDraftMoves(draftMoves) {
        if (draftMoves.length < 3) {
            return "Add at least 3 moves.";
        }
        if (draftMoves.length > 25) {
            return "Maximum 25 moves allowed.";
        }
        if (draftMoves.length % 2 === 0) {
            return `Currently ${draftMoves.length} moves (even). Add or remove 1 move to make an odd number.`;
        }
        const seen = new Set();
        for (const rawName of draftMoves) {
            const trimmed = rawName.trim();
            if (!trimmed) {
                return "Move names cannot be empty.";
            }
            if (trimmed.length > 32) {
                return "Each move name must be at most 32 characters.";
            }
            if (trimmed.includes("|")) {
                return "Pipe character (|) is not allowed in move names.";
            }
            const key = trimmed.toLowerCase();
            if (seen.has(key)) {
                return `Duplicate move name: "${trimmed}".`;
            }
            seen.add(key);
        }
        return "";
    }

    function updateSettingsValidation() {
        const error = validateDraftMoves(state.draftMoves);
        if (error) {
            elements.settingsValidationMessage.className = "settings-status settings-status-warn mb-2";
            elements.settingsValidationMessage.textContent = error;
            elements.applySettingsButton.disabled = true;
        } else {
            const halfRange = (state.draftMoves.length - 1) / 2;
            elements.settingsValidationMessage.className = "settings-status settings-status-ok mb-2";
            elements.settingsValidationMessage.textContent = `Valid odd lineup: ${state.draftMoves.length} moves (each beats ${halfRange}, loses to ${halfRange}).`;
            elements.applySettingsButton.disabled = false;
        }
    }

    function renderSettingsList() {
        elements.settingsMoveList.innerHTML = "";
        state.draftMoves.forEach((moveName, index) => {
            const visual = getMoveVisual(moveName);
            const item = document.createElement("li");
            item.className = "settings-move-row";
            item.dataset.index = String(index);
            const handle = document.createElement("span");
            handle.className = "drag-handle";
            handle.title = "Drag to reorder";
            handle.textContent = "\u22EE\u22EE";
            const badge = document.createElement("span");
            badge.className = "small text-light font-mono fw-bold";
            badge.style.minWidth = "22px";
            badge.textContent = `${index + 1}.`;
            const iconBox = document.createElement("span");
            iconBox.className = "settings-move-icon";
            iconBox.style.background = `linear-gradient(145deg, ${visual.palette.bgA}, ${visual.palette.bgB})`;
            iconBox.style.borderColor = visual.palette.border;
            iconBox.innerHTML = visual.svg;
            const input = document.createElement("input");
            input.type = "text";
            input.maxLength = 32;
            input.className = "form-control form-control-sm settings-input";
            input.value = moveName;
            input.addEventListener("input", () => {
                const currentPosition = Array.from(elements.settingsMoveList.children).indexOf(item);
                if (currentPosition >= 0) {
                    state.draftMoves[currentPosition] = input.value;
                    const updatedVisual = getMoveVisual(input.value);
                    iconBox.style.background = `linear-gradient(145deg, ${updatedVisual.palette.bgA}, ${updatedVisual.palette.bgB})`;
                    iconBox.style.borderColor = updatedVisual.palette.border;
                    iconBox.innerHTML = updatedVisual.svg;
                    updateSettingsValidation();
                }
            });
            const removeButton = document.createElement("button");
            removeButton.type = "button";
            removeButton.className = "settings-remove-btn";
            removeButton.title = "Remove move";
            removeButton.textContent = "\u00D7";
            removeButton.addEventListener("click", () => {
                const currentPosition = Array.from(elements.settingsMoveList.children).indexOf(item);
                if (currentPosition >= 0) {
                    state.draftMoves.splice(currentPosition, 1);
                    renderSettingsList();
                }
            });
            item.appendChild(handle);
            item.appendChild(badge);
            item.appendChild(iconBox);
            item.appendChild(input);
            item.appendChild(removeButton);
            elements.settingsMoveList.appendChild(item);
        });
        if (state.sortableInstance) {
            state.sortableInstance.destroy();
        }
        if (window.Sortable) {
            state.sortableInstance = window.Sortable.create(elements.settingsMoveList, {
                handle: ".drag-handle",
                animation: 160,
                onEnd: () => {
                    const updated = Array.from(elements.settingsMoveList.querySelectorAll("input")).map((input) => input.value);
                    state.draftMoves = updated;
                    renderSettingsList();
                }
            });
        }
        updateSettingsValidation();
    }

    function openAssistant() {
        renderAssistantChips();
        if (elements.assistantMessages.children.length === 0) {
            appendChatMessage("bot", "Hey challenger! Ask me which moves counter any pick, how cyclic rules work, what optimal Nash strategy is, or how the HMAC proof keeps the CPU honest.", "Arena Coach");
        }
        elements.assistantOverlay.classList.remove("d-none");
    }

    function closeAssistant() {
        elements.assistantOverlay.classList.add("d-none");
    }

    function renderAssistantChips() {
        const lastMove = state.moves[state.moves.length - 1];
        const prompts = [
            `What move wins against ${lastMove}?`,
            `Does ${state.moves[1]} beat ${state.moves[0]}?`,
            "What is the best possible strategy?",
            "How does HMAC prove the computer didn't cheat?"
        ];
        elements.assistantQuickChips.innerHTML = "";
        prompts.forEach((promptText) => {
            const chip = document.createElement("button");
            chip.type = "button";
            chip.className = "assistant-chip";
            chip.textContent = promptText;
            chip.addEventListener("click", () => submitAssistantQuestion(promptText));
            elements.assistantQuickChips.appendChild(chip);
        });
    }

    function appendChatMessage(role, text, badgeText) {
        const bubble = document.createElement("div");
        bubble.className = "chat-bubble " + (role === "user" ? "chat-user" : "chat-bot");
        const content = document.createElement("div");
        content.textContent = text;
        bubble.appendChild(content);
        if (badgeText) {
            const tag = document.createElement("span");
            tag.className = "source-tag";
            tag.textContent = badgeText;
            bubble.appendChild(tag);
        }
        elements.assistantMessages.appendChild(bubble);
        elements.assistantMessages.scrollTop = elements.assistantMessages.scrollHeight;
    }

    async function submitAssistantQuestion(questionText) {
        const trimmed = questionText.trim();
        if (!trimmed) {
            return;
        }
        appendChatMessage("user", trimmed, "");
        elements.assistantInput.value = "";
        elements.assistantSendButton.disabled = true;
        try {
            const response = await fetch("/api/assistant/ask", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ moves: state.moves, question: trimmed })
            });
            const data = await response.json();
            if (!response.ok) {
                throw new Error(data.error || "Assistant request failed.");
            }
            appendChatMessage("bot", data.answer, `${data.sourceBadge} (${data.modelIdentifier})`);
        } catch (error) {
            appendChatMessage("bot", error.message, "Error");
        } finally {
            elements.assistantSendButton.disabled = false;
        }
    }

    async function copyToClipboard(text, button) {
        if (!text) {
            return;
        }
        const originalText = button.textContent;
        try {
            await navigator.clipboard.writeText(text);
            button.textContent = "Copied!";
            setTimeout(() => {
                button.textContent = originalText;
            }, 1200);
        } catch {
            button.textContent = "Select & Copy";
        }
    }

    function bindEvents() {
        elements.copyHmacButton.addEventListener("click", () => copyToClipboard(elements.hmacDisplay.textContent, elements.copyHmacButton));
        elements.copyKeyButton.addEventListener("click", () => copyToClipboard(elements.verifyKeyInput.value, elements.copyKeyButton));
        elements.copyMessageButton.addEventListener("click", () => copyToClipboard(elements.verifyMessageInput.value, elements.copyMessageButton));
        elements.newRoundButton.addEventListener("click", startNewRound);
        elements.verifyProofButton.addEventListener("click", runProofVerification);
        elements.tamperProofButton.addEventListener("click", () => {
            elements.verifyMessageInput.value = elements.verifyMessageInput.value + "!";
            runProofVerification();
        });
        elements.resetProofButton.addEventListener("click", () => {
            if (!state.lastReveal) {
                return;
            }
            elements.verifyKeyInput.value = state.lastReveal.secretKey;
            elements.verifyMessageInput.value = state.lastReveal.canonicalMessage;
            runProofVerification();
        });
        elements.openSettingsButton.addEventListener("click", openSettings);
        elements.closeSettingsButton.addEventListener("click", closeSettings);
        elements.cancelSettingsButton.addEventListener("click", closeSettings);
        elements.settingsOverlay.addEventListener("click", (event) => {
            if (event.target === elements.settingsOverlay) {
                closeSettings();
            }
        });
        elements.addOneMoveButton.addEventListener("click", () => {
            if (state.draftMoves.length < 25) {
                state.draftMoves.push(pickRandomNiceName(state.draftMoves));
                renderSettingsList();
            }
        });
        elements.addTwoMovesButton.addEventListener("click", () => {
            for (let step = 0; step < 2 && state.draftMoves.length < 25; step++) {
                state.draftMoves.push(pickRandomNiceName(state.draftMoves));
            }
            renderSettingsList();
        });
        elements.resetClassicButton.addEventListener("click", () => {
            state.draftMoves = [...CLASSIC_MOVES];
            renderSettingsList();
        });
        elements.applySettingsButton.addEventListener("click", async () => {
            if (validateDraftMoves(state.draftMoves)) {
                return;
            }
            state.moves = state.draftMoves.map((move) => move.trim());
            state.focusedIndex = 0;
            closeSettings();
            updateHeaderBadge();
            renderMoveDeck();
            renderCyclicRing();
            await startNewRound();
        });
        elements.openAssistantButton.addEventListener("click", openAssistant);
        elements.closeAssistantButton.addEventListener("click", closeAssistant);
        elements.assistantOverlay.addEventListener("click", (event) => {
            if (event.target === elements.assistantOverlay) {
                closeAssistant();
            }
        });
        elements.assistantForm.addEventListener("submit", (event) => {
            event.preventDefault();
            submitAssistantQuestion(elements.assistantInput.value);
        });
        document.addEventListener("keydown", (event) => {
            if (event.key === "Escape") {
                closeSettings();
                closeAssistant();
            }
        });
    }

    bindEvents();
    updateHeaderBadge();
    renderMoveDeck();
    renderCyclicRing();
    resetStageToLocked();
    startNewRound();
})();
