import * as THREE from 'three';

/**
 * ============================================================================
 * DEAD CITY 3D - First-Person Zombie Survival + Web-ID Co-op Multiplayer
 * Features high-res procedural PBR textures, neon storefronts, police cruisers,
 * zombie archetypes (Shambler, Runner, Brute), tactical M4A1 + flashlight,
 * map/class/level deployment presets, and PeerJS Web-ID multiplayer.
 * ============================================================================
 */

// --- 1. PROCEDURAL WEB AUDIO SYNTHESIZER ---
class SoundEngine {
    constructor() {
        this.ctx = null;
        this.noiseBuffer = null;
    }

    init() {
        if (!this.ctx) {
            const AudioContext = window.AudioContext || window.webkitAudioContext;
            this.ctx = new AudioContext();
            const bufferSize = this.ctx.sampleRate * 1.5;
            this.noiseBuffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
            const output = this.noiseBuffer.getChannelData(0);
            for (let i = 0; i < bufferSize; i++) {
                output[i] = Math.random() * 2 - 1;
            }
        }
        if (this.ctx.state === 'suspended') {
            this.ctx.resume();
        }
    }

    playGunshot(volumeScale = 1.0) {
        if (!this.ctx) return;
        const now = this.ctx.currentTime;

        const osc = this.ctx.createOscillator();
        const oscGain = this.ctx.createGain();
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(175, now);
        osc.frequency.exponentialRampToValueAtTime(34, now + 0.14);
        oscGain.gain.setValueAtTime(0.45 * volumeScale, now);
        oscGain.gain.exponentialRampToValueAtTime(0.001, now + 0.16);
        osc.connect(oscGain);
        oscGain.connect(this.ctx.destination);
        osc.start(now);
        osc.stop(now + 0.16);

        const noise = this.ctx.createBufferSource();
        noise.buffer = this.noiseBuffer;
        const filter = this.ctx.createBiquadFilter();
        filter.type = 'bandpass';
        filter.frequency.setValueAtTime(1350, now);
        filter.Q.value = 0.85;

        const noiseGain = this.ctx.createGain();
        noiseGain.gain.setValueAtTime(0.62 * volumeScale, now);
        noiseGain.gain.exponentialRampToValueAtTime(0.001, now + 0.21);

        noise.connect(filter);
        filter.connect(noiseGain);
        noiseGain.connect(this.ctx.destination);
        noise.start(now);
        noise.stop(now + 0.21);
    }

    playEmptyClick() {
        if (!this.ctx) return;
        const now = this.ctx.currentTime;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(950, now);
        osc.frequency.exponentialRampToValueAtTime(320, now + 0.04);
        gain.gain.setValueAtTime(0.24, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.045);
        osc.connect(gain);
        gain.connect(this.ctx.destination);
        osc.start(now);
        osc.stop(now + 0.05);
    }

    playFlashlightClick() {
        if (!this.ctx) return;
        const now = this.ctx.currentTime;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(1400, now);
        osc.frequency.exponentialRampToValueAtTime(600, now + 0.03);
        gain.gain.setValueAtTime(0.16, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.035);
        osc.connect(gain);
        gain.connect(this.ctx.destination);
        osc.start(now);
        osc.stop(now + 0.04);
    }

    playReload() {
        if (!this.ctx) return;
        const now = this.ctx.currentTime;
        const click = (time, f1, f2) => {
            const osc = this.ctx.createOscillator();
            const gain = this.ctx.createGain();
            osc.type = 'square';
            osc.frequency.setValueAtTime(f1, time);
            osc.frequency.exponentialRampToValueAtTime(f2, time + 0.07);
            gain.gain.setValueAtTime(0.18, time);
            gain.gain.exponentialRampToValueAtTime(0.001, time + 0.08);
            osc.connect(gain);
            gain.connect(this.ctx.destination);
            osc.start(time);
            osc.stop(time + 0.08);
        };
        click(now, 460, 210);
        click(now + 0.45, 340, 720);
        click(now + 0.88, 780, 1180);
    }

    playHit(isHeadshot = false) {
        if (!this.ctx) return;
        const now = this.ctx.currentTime;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = isHeadshot ? 'sine' : 'triangle';
        osc.frequency.setValueAtTime(isHeadshot ? 1050 : 290, now);
        osc.frequency.exponentialRampToValueAtTime(isHeadshot ? 1520 : 85, now + 0.09);
        gain.gain.setValueAtTime(0.32, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.1);
        osc.connect(gain);
        gain.connect(this.ctx.destination);
        osc.start(now);
        osc.stop(now + 0.1);
    }

    playZombieGroan(pitchScale = 1.0) {
        if (!this.ctx) return;
        const now = this.ctx.currentTime;
        const osc = this.ctx.createOscillator();
        const filter = this.ctx.createBiquadFilter();
        const gain = this.ctx.createGain();

        osc.type = 'sawtooth';
        const baseFreq = (65 + Math.random() * 25) * pitchScale;
        osc.frequency.setValueAtTime(baseFreq, now);
        osc.frequency.linearRampToValueAtTime(baseFreq * 0.72, now + 0.65);

        filter.type = 'lowpass';
        filter.frequency.setValueAtTime(340, now);

        gain.gain.setValueAtTime(0.001, now);
        gain.gain.linearRampToValueAtTime(0.16, now + 0.15);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.7);

        osc.connect(filter);
        filter.connect(gain);
        gain.connect(this.ctx.destination);
        osc.start(now);
        osc.stop(now + 0.72);
    }

    playPlayerHurt() {
        if (!this.ctx) return;
        const now = this.ctx.currentTime;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(135, now);
        osc.frequency.exponentialRampToValueAtTime(42, now + 0.28);
        gain.gain.setValueAtTime(0.45, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.3);
        osc.connect(gain);
        gain.connect(this.ctx.destination);
        osc.start(now);
        osc.stop(now + 0.3);
    }

    playJump() {
        if (!this.ctx) return;
        const now = this.ctx.currentTime;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(140, now);
        osc.frequency.exponentialRampToValueAtTime(260, now + 0.12);
        gain.gain.setValueAtTime(0.15, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.13);
        osc.connect(gain);
        gain.connect(this.ctx.destination);
        osc.start(now);
        osc.stop(now + 0.13);
    }

    playPickup() {
        if (!this.ctx) return;
        const now = this.ctx.currentTime;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(520, now);
        osc.frequency.setValueAtTime(820, now + 0.08);
        gain.gain.setValueAtTime(0.22, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.22);
        osc.connect(gain);
        gain.connect(this.ctx.destination);
        osc.start(now);
        osc.stop(now + 0.22);
    }
}

const sound = new SoundEngine();

// --- 2. HIGH-RESOLUTION PROCEDURAL PBR TEXTURE GENERATOR ---
class TextureFactory {
    static createBuildingMaterial(baseHex, litChance = 0.34) {
        const w = 512;
        const h = 1024;
        const diffuseCanvas = document.createElement('canvas');
        diffuseCanvas.width = w;
        diffuseCanvas.height = h;
        const ctx = diffuseCanvas.getContext('2d');

        const bumpCanvas = document.createElement('canvas');
        bumpCanvas.width = w;
        bumpCanvas.height = h;
        const bCtx = bumpCanvas.getContext('2d');

        ctx.fillStyle = baseHex;
        ctx.fillRect(0, 0, w, h);
        bCtx.fillStyle = '#808080';
        bCtx.fillRect(0, 0, w, h);

        for (let i = 0; i < 4500; i++) {
            const x = Math.random() * w;
            const y = Math.random() * h;
            ctx.fillStyle = Math.random() > 0.5 ? 'rgba(255,255,255,0.03)' : 'rgba(0,0,0,0.06)';
            ctx.fillRect(x, y, 3, 3);
        }

        ctx.fillStyle = 'rgba(0,0,0,0.25)';
        bCtx.fillStyle = '#b5b5b5';
        for (let x = 0; x < w; x += 64) {
            ctx.fillRect(x, 0, 6, h);
            bCtx.fillRect(x, 0, 6, h);
        }

        const cols = 4;
        const rows = 12;
        const padX = 24;
        const padY = 22;
        const winW = (w - padX * (cols + 1)) / cols;
        const winH = (h - padY * (rows + 1)) / rows;

        for (let r = 0; r < rows; r++) {
            const ledgeY = r * (winH + padY) + 4;
            ctx.fillStyle = 'rgba(0,0,0,0.28)';
            ctx.fillRect(0, ledgeY, w, 5);
            bCtx.fillStyle = '#d0d0d0';
            bCtx.fillRect(0, ledgeY, w, 5);

            for (let c = 0; c < cols; c++) {
                const wx = padX + c * (winW + padX);
                const wy = padY + r * (winH + padY);

                ctx.fillStyle = '#070a10';
                ctx.fillRect(wx - 4, wy - 4, winW + 8, winH + 8);
                bCtx.fillStyle = '#202020';
                bCtx.fillRect(wx - 2, wy - 2, winW + 4, winH + 4);

                const roll = Math.random();
                if (roll < litChance) {
                    const grad = ctx.createLinearGradient(wx, wy, wx, wy + winH);
                    if (Math.random() > 0.35) {
                        grad.addColorStop(0, '#fef08a');
                        grad.addColorStop(1, '#d97706');
                    } else {
                        grad.addColorStop(0, '#bae6fd');
                        grad.addColorStop(1, '#0284c7');
                    }
                    ctx.fillStyle = grad;
                    ctx.fillRect(wx, wy, winW, winH);
                } else {
                    ctx.fillStyle = '#111827';
                    ctx.fillRect(wx, wy, winW, winH);
                    ctx.fillStyle = 'rgba(148, 163, 184, 0.08)';
                    ctx.beginPath();
                    ctx.moveTo(wx, wy);
                    ctx.lineTo(wx + winW * 0.6, wy);
                    ctx.lineTo(wx, wy + winH * 0.6);
                    ctx.closePath();
                    ctx.fill();
                }

                ctx.fillStyle = '#0f172a';
                ctx.fillRect(wx + winW / 2 - 1.5, wy, 3, winH);
                ctx.fillRect(wx, wy + winH * 0.45, winW, 3);

                if (r >= rows - 2 && Math.random() < 0.45) {
                    ctx.fillStyle = '#78350f';
                    ctx.fillRect(wx - 2, wy + winH * 0.25, winW + 4, 7);
                    ctx.fillRect(wx - 2, wy + winH * 0.65, winW + 4, 7);
                }
            }
        }

        const map = new THREE.CanvasTexture(diffuseCanvas);
        const bumpMap = new THREE.CanvasTexture(bumpCanvas);
        map.colorSpace = THREE.SRGBColorSpace;
        return new THREE.MeshStandardMaterial({
            map,
            bumpMap,
            bumpScale: 0.08,
            roughness: 0.72,
            metalness: 0.18
        });
    }

    static createAsphaltMaterial() {
        const size = 1024;
        const c = document.createElement('canvas');
        c.width = size;
        c.height = size;
        const ctx = c.getContext('2d');

        const b = document.createElement('canvas');
        b.width = size;
        b.height = size;
        const bCtx = b.getContext('2d');

        ctx.fillStyle = '#191d24';
        ctx.fillRect(0, 0, size, size);
        bCtx.fillStyle = '#808080';
        bCtx.fillRect(0, 0, size, size);

        for (let i = 0; i < 22000; i++) {
            const x = Math.random() * size;
            const y = Math.random() * size;
            const shade = 20 + Math.floor(Math.random() * 24);
            ctx.fillStyle = `rgb(${shade},${shade},${shade + 4})`;
            ctx.fillRect(x, y, 2, 2);

            const bumpVal = 110 + Math.floor(Math.random() * 40);
            bCtx.fillStyle = `rgb(${bumpVal},${bumpVal},${bumpVal})`;
            bCtx.fillRect(x, y, 2, 2);
        }

        ctx.strokeStyle = '#0d0f13';
        bCtx.strokeStyle = '#252525';
        for (let i = 0; i < 18; i++) {
            let cx = Math.random() * size;
            let cy = Math.random() * size;
            ctx.lineWidth = 1.5;
            bCtx.lineWidth = 2;
            ctx.beginPath();
            bCtx.beginPath();
            ctx.moveTo(cx, cy);
            bCtx.moveTo(cx, cy);
            for (let s = 0; s < 6; s++) {
                cx += (Math.random() - 0.5) * 45;
                cy += (Math.random() - 0.5) * 45;
                ctx.lineTo(cx, cy);
                bCtx.lineTo(cx, cy);
            }
            ctx.stroke();
            bCtx.stroke();
        }

        ctx.fillStyle = '#eab308';
        ctx.fillRect(size / 2 - 12, 0, 6, size);
        ctx.fillRect(size / 2 + 6, 0, 6, size);

        ctx.fillStyle = 'rgba(226, 232, 240, 0.55)';
        for (let y = 24; y < size; y += 128) {
            ctx.fillRect(size * 0.25, y, 6, 56);
            ctx.fillRect(size * 0.75, y, 6, 56);
        }

        const map = new THREE.CanvasTexture(c);
        const bumpMap = new THREE.CanvasTexture(b);
        map.colorSpace = THREE.SRGBColorSpace;
        map.wrapS = map.wrapT = THREE.RepeatWrapping;
        bumpMap.wrapS = bumpMap.wrapT = THREE.RepeatWrapping;
        map.repeat.set(10, 10);
        bumpMap.repeat.set(10, 10);

        return new THREE.MeshStandardMaterial({
            map,
            bumpMap,
            bumpScale: 0.05,
            roughness: 0.86,
            metalness: 0.08
        });
    }

    static createNeonSignTexture(text, bgHex, glowHex) {
        const c = document.createElement('canvas');
        c.width = 512;
        c.height = 128;
        const ctx = c.getContext('2d');

        ctx.fillStyle = bgHex;
        ctx.fillRect(0, 0, 512, 128);

        ctx.strokeStyle = glowHex;
        ctx.lineWidth = 8;
        ctx.shadowColor = glowHex;
        ctx.shadowBlur = 18;
        ctx.strokeRect(10, 10, 492, 108);

        ctx.fillStyle = '#ffffff';
        ctx.font = '900 54px Orbitron, sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(text, 256, 66);

        const tex = new THREE.CanvasTexture(c);
        tex.colorSpace = THREE.SRGBColorSpace;
        return tex;
    }

    static createZombieClothTexture(baseHex) {
        const c = document.createElement('canvas');
        c.width = 256;
        c.height = 256;
        const ctx = c.getContext('2d');

        ctx.fillStyle = baseHex;
        ctx.fillRect(0, 0, 256, 256);

        for (let i = 0; i < 600; i++) {
            ctx.fillStyle = Math.random() > 0.5 ? 'rgba(0,0,0,0.18)' : 'rgba(255,255,255,0.05)';
            ctx.fillRect(Math.random() * 256, Math.random() * 256, 6, 2);
        }

        for (let i = 0; i < 14; i++) {
            ctx.fillStyle = 'rgba(127, 29, 29, 0.55)';
            ctx.beginPath();
            ctx.arc(Math.random() * 256, Math.random() * 256, 6 + Math.random() * 16, 0, Math.PI * 2);
            ctx.fill();
        }

        const tex = new THREE.CanvasTexture(c);
        tex.colorSpace = THREE.SRGBColorSpace;
        return tex;
    }

    static createNameplateTexture(name, classColorHex = '#38bdf8') {
        const c = document.createElement('canvas');
        c.width = 256;
        c.height = 64;
        const ctx = c.getContext('2d');

        ctx.fillStyle = 'rgba(2, 6, 23, 0.78)';
        ctx.beginPath();
        ctx.roundRect(12, 12, 232, 40, 12);
        ctx.fill();

        ctx.strokeStyle = classColorHex;
        ctx.lineWidth = 3;
        ctx.stroke();

        ctx.fillStyle = '#f8fafc';
        ctx.font = '700 22px Orbitron, sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(name.toUpperCase(), 128, 33);

        const tex = new THREE.CanvasTexture(c);
        tex.colorSpace = THREE.SRGBColorSpace;
        return tex;
    }
}

// --- 3. GAME CONSTANTS & STATE ---
const CITY_SIZE = 160;
const PLAYER_HEIGHT = 1.75;
const PLAYER_RADIUS = 0.55;
const GRAVITY = 26.0;
const JUMP_VELOCITY = 9.5;
const WALK_SPEED = 10.5;
const SPRINT_SPEED = 16.5;

const MAP_PRESETS = {
    city: {
        chip: 'DEAD CITY',
        title: 'NEON DISTRICT',
        desc: 'Abandoned streets. Unknown threats.',
        bg: 0x070b14,
        fog: 0x070b14,
        fogDensity: 0.0145,
        bodyClass: ''
    },
    industrial: {
        chip: 'IRON YARD',
        title: 'INDUSTRIAL ZONE',
        desc: 'Smog-choked refineries & steel yards.',
        bg: 0x14110e,
        fog: 0x1a1510,
        fogDensity: 0.016,
        bodyClass: 'map-industrial'
    },
    frost: {
        chip: 'FROSTFALL',
        title: 'FROZEN OUTPOST',
        desc: 'Sub-zero blizzards & low visibility.',
        bg: 0x0c1926,
        fog: 0x102336,
        fogDensity: 0.017,
        bodyClass: 'map-frost'
    }
};

const LEVEL_PRESETS = {
    1: { chip: 'LEVEL 01', label: 'STANDARD', desc: 'Balanced enemy strength', color: '#34d399', startWave: 1 },
    2: { chip: 'LEVEL 02', label: 'VETERAN', desc: 'Fast runners & heavier hordes', color: '#fbbf24', startWave: 3 },
    3: { chip: 'LEVEL 03', label: 'NIGHTMARE', desc: 'Armored Brutes & relentless swarms', color: '#f87171', startWave: 5 }
};

let scene, camera, renderer;
let gunGroup, muzzleFlashMesh, muzzleLight, flashlight;
let clock = new THREE.Clock();

let gameState = 'START'; // START, PLAYING, PAUSED, GAMEOVER
const player = {
    name: 'RANGER-' + Math.floor(100 + Math.random() * 899),
    survivorClass: 'ranger',
    position: new THREE.Vector3(0, PLAYER_HEIGHT, 8),
    velocity: new THREE.Vector3(0, 0, 0),
    yaw: 0,
    pitch: 0,
    onGround: true,
    health: 100,
    maxHealth: 100,
    stamina: 100,
    maxStamina: 100,
    ammoMag: 30,
    magSize: 30,
    ammoReserve: 150,
    isReloading: false,
    reloadTimer: 0,
    fireCooldown: 0,
    recoilOffset: 0,
    bobTimer: 0,
    flashlightOn: true
};

const stats = {
    wave: 1,
    kills: 0,
    score: 0,
    zombiesToSpawn: 0,
    spawnTimer: 0
};

const keys = { w: false, a: false, s: false, d: false, space: false, shift: false };
let isMouseDown = false;

// World collections
const colliders = [];
const zombies = [];
const particles = [];
const shellCasings = [];
const tracers = [];
const pickups = [];
const policeLightbars = [];
const burningBarrels = [];
let ambientDustPoints;

// DOM Elements
const canvas = document.getElementById('game-canvas');
const hud = document.getElementById('hud');
const crosshair = document.getElementById('crosshair');
const damageVignette = document.getElementById('damage-vignette');
const sprintVignette = document.getElementById('sprint-vignette');
const startScreen = document.getElementById('start-screen');
const pauseScreen = document.getElementById('pause-screen');
const gameoverScreen = document.getElementById('gameover-screen');
const touchControls = document.getElementById('touch-controls');
const touchJoystick = document.getElementById('touch-joystick');
const touchJoystickKnob = document.getElementById('touch-joystick-knob');
const touchLookArea = document.getElementById('touch-look-area');
const isTouchDevice = window.matchMedia('(pointer: coarse)').matches || navigator.maxTouchPoints > 0;
let movePointerId = null;
let lookPointerId = null;
let lastLookX = 0;
let lastLookY = 0;

// --- 4. WEB-ID MULTIPLAYER ENGINE (PEERJS WEBRTC) ---
class MultiplayerManager {
    constructor() {
        this.peer = null;
        this.myId = null;
        this.isHost = true;
        this.hostConn = null;        // Used when this client joins a host
        this.clientConns = new Map(); // Used when this client is host: peerId -> DataConnection
        this.remotePlayers = new Map(); // peerId -> { group, leftLeg, rightLeg, spotlight, targetPos, targetYaw, walkPhase, name, survivorClass }
        this.syncAccumulator = 0;
        this.zombieSyncAccumulator = 0;
        this.nextZombieId = 1;
    }

    init() {
        if (typeof window.Peer === 'undefined') {
            this.setStatus('OFFLINE (NO PEERJS)', 'text-red-400');
            return;
        }

        // Generate clean, easy-to-type 6-char Web ID e.g. DC-4829
        const shortId = 'DC-' + Math.floor(1000 + Math.random() * 9000);
        this.peer = new window.Peer(shortId, { debug: 0 });

        this.peer.on('open', (id) => {
            this.myId = id;
            const idInput = document.getElementById('my-peer-id');
            const pauseId = document.getElementById('pause-peer-id');
            if (idInput) idInput.value = id;
            if (pauseId) pauseId.textContent = id;
            this.setStatus('ONLINE • READY', 'text-emerald-400');
        });

        this.peer.on('connection', (conn) => {
            // Someone joined our Web ID -> we are Host
            if (!this.isHost) {
                conn.close();
                return;
            }
            this.setupConnection(conn, true);
        });

        this.peer.on('error', (err) => {
            console.warn('Multiplayer notice:', err.type);
            this.setStatus('ID ERROR: ' + err.type.toUpperCase(), 'text-amber-400');
        });
    }

    setStatus(text, colorClass) {
        const badge = document.getElementById('mp-status-badge');
        if (badge) {
            badge.textContent = text;
            badge.className = colorClass;
        }
    }

    joinHost(targetHostId) {
        const cleanId = targetHostId.trim().toUpperCase();
        if (!cleanId || !this.peer || cleanId === this.myId) return;

        this.setStatus('CONNECTING...', 'text-amber-400');
        const conn = this.peer.connect(cleanId, { reliable: true });

        conn.on('open', () => {
            this.isHost = false;
            this.hostConn = conn;
            this.setupConnection(conn, false);
            this.setStatus('LINKED TO ' + cleanId, 'text-emerald-400');
            document.getElementById('mp-mode-text').textContent = 'SQUAD MEMBER (' + cleanId + ')';
            showFloatingFeedback('JOINED SQUAD ' + cleanId, 'text-cyan-400');
        });

        conn.on('error', () => {
            this.setStatus('FAILED TO JOIN', 'text-red-400');
        });
    }

    setupConnection(conn, incomingFromClient) {
        if (incomingFromClient) {
            this.clientConns.set(conn.peer, conn);
            document.getElementById('mp-mode-text').textContent = 'SQUAD HOST';
        }

        conn.on('data', (msg) => this.handleMessage(conn.peer, msg));

        conn.on('close', () => {
            this.clientConns.delete(conn.peer);
            if (this.hostConn === conn) {
                this.hostConn = null;
                this.isHost = true;
                this.setStatus('HOST DISCONNECTED', 'text-red-400');
                document.getElementById('mp-mode-text').textContent = 'SOLO / HOST READY';
            }
            this.removeRemotePlayer(conn.peer);
            this.updateSquadUI();
        });

        // Send hello packet immediately
        this.sendToConn(conn, {
            type: 'hello',
            name: player.name,
            survivorClass: player.survivorClass,
            map: document.getElementById('map-select')?.value || 'city',
            level: document.getElementById('level-select')?.value || '1'
        });

        this.updateSquadUI();
    }

    sendToConn(conn, payload) {
        if (conn && conn.open) {
            conn.send(payload);
        }
    }

    broadcast(payload, excludePeerId = null) {
        if (this.isHost) {
            this.clientConns.forEach((conn, peerId) => {
                if (peerId !== excludePeerId) {
                    this.sendToConn(conn, payload);
                }
            });
        } else if (this.hostConn) {
            this.sendToConn(this.hostConn, payload);
        }
    }

    handleMessage(senderId, msg) {
        if (!msg || !msg.type) return;

        switch (msg.type) {
            case 'hello': {
                this.ensureRemotePlayer(senderId, msg.name || 'ALLY', msg.survivorClass || 'ranger');
                if (!this.isHost && msg.map) {
                    // Sync map & level to Host's selection
                    const mapSel = document.getElementById('map-select');
                    const lvlSel = document.getElementById('level-select');
                    if (mapSel) mapSel.value = msg.map;
                    if (lvlSel) lvlSel.value = msg.level;
                    applyDeploymentPreview();
                } else if (this.isHost) {
                    // Send host's current map/level back to joining client
                    this.sendToConn(this.clientConns.get(senderId), {
                        type: 'hello',
                        name: player.name,
                        survivorClass: player.survivorClass,
                        map: document.getElementById('map-select')?.value || 'city',
                        level: document.getElementById('level-select')?.value || '1'
                    });
                }
                this.updateSquadUI();
                break;
            }

            case 'state': {
                const rp = this.ensureRemotePlayer(senderId, msg.name, msg.survivorClass);
                rp.targetPos.set(msg.x, msg.y, msg.z);
                rp.targetYaw = msg.yaw;
                rp.spotlight.visible = !!msg.flashlightOn;
                rp.isMoving = !!msg.isMoving;

                // If we are host, relay this client's position to all other clients
                if (this.isHost) {
                    this.broadcast({ ...msg, relayFrom: senderId }, senderId);
                }
                break;
            }

            case 'relayed_state': {
                if (msg.relayFrom && msg.relayFrom !== this.myId) {
                    const rp = this.ensureRemotePlayer(msg.relayFrom, msg.name, msg.survivorClass);
                    rp.targetPos.set(msg.x, msg.y, msg.z);
                    rp.targetYaw = msg.yaw;
                    rp.spotlight.visible = !!msg.flashlightOn;
                    rp.isMoving = !!msg.isMoving;
                }
                break;
            }

            case 'shoot': {
                const start = new THREE.Vector3(msg.sx, msg.sy, msg.sz);
                const end = new THREE.Vector3(msg.ex, msg.ey, msg.ez);
                spawnBulletTracer(start, end);
                if (start.distanceTo(player.position) < 42) {
                    sound.playGunshot(0.45);
                }
                if (this.isHost) {
                    this.broadcast(msg, senderId);
                }
                break;
            }

            case 'hit_zombie': {
                // Host processes authoritative damage from clients
                if (this.isHost) {
                    const zObj = zombies.find(z => z.id === msg.zombieId);
                    if (zObj && zObj.hp > 0) {
                        zObj.hp -= msg.damage;
                        zObj.hitFlashTimer = 0.12;
                        if (zObj.hp <= 0) {
                            killZombie(zObj, msg.isHead, false);
                        }
                    }
                }
                break;
            }

            case 'world_sync': {
                // Client receives authoritative zombie & wave state from Host
                if (!this.isHost) {
                    this.applyWorldSync(msg);
                }
                break;
            }
        }
    }

    ensureRemotePlayer(peerId, name = 'ALLY', survivorClass = 'ranger') {
        if (this.remotePlayers.has(peerId)) {
            return this.remotePlayers.get(peerId);
        }

        const group = new THREE.Group();
        const armorHex = survivorClass === 'medic' ? 0x10b981 : survivorClass === 'heavy' ? 0xf59e0b : 0x38bdf8;
        const badgeHex = survivorClass === 'medic' ? '#10b981' : survivorClass === 'heavy' ? '#f59e0b' : '#38bdf8';

        const armorMat = new THREE.MeshStandardMaterial({ color: armorHex, roughness: 0.45, metalness: 0.35 });
        const darkMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.75 });
        const visorMat = new THREE.MeshBasicMaterial({ color: 0x38bdf8 });

        // Legs
        const legGeo = new THREE.BoxGeometry(0.22, 0.82, 0.22);
        const leftLeg = new THREE.Mesh(legGeo, darkMat);
        leftLeg.position.set(-0.16, 0.41, 0);
        group.add(leftLeg);

        const rightLeg = new THREE.Mesh(legGeo, darkMat);
        rightLeg.position.set(0.16, 0.41, 0);
        group.add(rightLeg);

        // Tactical Torso
        const torso = new THREE.Mesh(new THREE.BoxGeometry(0.64, 0.88, 0.34), armorMat);
        torso.position.set(0, 1.26, 0);
        torso.castShadow = true;
        group.add(torso);

        // Helmet & Glowing Visor
        const head = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.42, 0.42), darkMat);
        head.position.set(0, 1.94, 0);
        group.add(head);

        const visor = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.12, 0.06), visorMat);
        visor.position.set(0, 1.95, -0.2);
        group.add(visor);

        // Ally M4A1 Rifle
        const rifle = new THREE.Mesh(
            new THREE.BoxGeometry(0.08, 0.12, 0.72),
            new THREE.MeshStandardMaterial({ color: 0x0f172a, metalness: 0.8, roughness: 0.3 })
        );
        rifle.position.set(0.32, 1.32, -0.35);
        group.add(rifle);

        // Ally Flashlight Beam
        const spotlight = new THREE.SpotLight(0xe0f2fe, 2.5, 32, Math.PI / 6, 0.5, 1.2);
        spotlight.position.set(0.32, 1.35, -0.6);
        spotlight.target.position.set(0.32, 1.1, -12);
        group.add(spotlight);
        group.add(spotlight.target);

        // Floating Callsign Sprite
        const spriteMat = new THREE.SpriteMaterial({
            map: TextureFactory.createNameplateTexture(name, badgeHex),
            transparent: true
        });
        const nameSprite = new THREE.Sprite(spriteMat);
        nameSprite.position.set(0, 2.48, 0);
        nameSprite.scale.set(1.6, 0.4, 1);
        group.add(nameSprite);

        group.position.set(0, 0, 8);
        scene.add(group);

        const rp = {
            peerId,
            name,
            survivorClass,
            group,
            leftLeg,
            rightLeg,
            spotlight,
            targetPos: new THREE.Vector3(0, PLAYER_HEIGHT, 8),
            targetYaw: 0,
            walkPhase: 0,
            isMoving: false
        };
        this.remotePlayers.set(peerId, rp);
        return rp;
    }

    removeRemotePlayer(peerId) {
        const rp = this.remotePlayers.get(peerId);
        if (rp) {
            scene.remove(rp.group);
            this.remotePlayers.delete(peerId);
        }
    }

    updateSquadUI() {
        const count = this.remotePlayers.size;
        const allyEl = document.getElementById('mp-ally-count');
        const hudSquad = document.getElementById('hud-squad-count');
        if (allyEl) allyEl.textContent = count;
        if (hudSquad) hudSquad.textContent = count + 1;
    }

    applyWorldSync(msg) {
        if (msg.wave && msg.wave !== stats.wave) {
            stats.wave = msg.wave;
            const banner = document.getElementById('wave-banner');
            const bannerText = document.getElementById('wave-banner-text');
            bannerText.textContent = `WAVE ${msg.wave} INCOMING`;
            banner.classList.remove('opacity-0');
            setTimeout(() => banner.classList.add('opacity-0'), 3000);
        }

        const incomingIds = new Set();
        for (const zd of msg.zombies) {
            incomingIds.add(zd.id);
            let zObj = zombies.find(z => z.id === zd.id);
            if (!zObj) {
                zObj = createZombie(zd.x, zd.z, stats.wave, zd.archetype, zd.id);
            }
            zObj.netTargetPos = new THREE.Vector3(zd.x, 0, zd.z);
            zObj.netTargetRot = zd.rot;
            zObj.hp = zd.hp;
        }

        // Remove zombies that were killed on host
        for (let i = zombies.length - 1; i >= 0; i--) {
            if (!incomingIds.has(zombies[i].id)) {
                spawnImpactParticles(zombies[i].mesh.position.clone().add(new THREE.Vector3(0, 1.2, 0)), 0x991b1b, 12);
                scene.remove(zombies[i].mesh);
                zombies.splice(i, 1);
            }
        }
        updateHUD();
    }

    update(dt, isMoving) {
        // 1. Interpolate remote player avatars smoothly
        this.remotePlayers.forEach((rp) => {
            rp.group.position.x = THREE.MathUtils.lerp(rp.group.position.x, rp.targetPos.x, dt * 14);
            rp.group.position.y = THREE.MathUtils.lerp(rp.group.position.y, Math.max(0, rp.targetPos.y - PLAYER_HEIGHT), dt * 14);
            rp.group.position.z = THREE.MathUtils.lerp(rp.group.position.z, rp.targetPos.z, dt * 14);
            rp.group.rotation.y = rp.targetYaw;

            if (rp.isMoving) {
                rp.walkPhase += dt * 12;
                rp.leftLeg.rotation.x = Math.sin(rp.walkPhase) * 0.55;
                rp.rightLeg.rotation.x = -Math.sin(rp.walkPhase) * 0.55;
            } else {
                rp.leftLeg.rotation.x = THREE.MathUtils.lerp(rp.leftLeg.rotation.x, 0, dt * 10);
                rp.rightLeg.rotation.x = THREE.MathUtils.lerp(rp.rightLeg.rotation.x, 0, dt * 10);
            }
        });

        if (this.remotePlayers.size === 0) return;

        // 2. Broadcast local player transform at 20Hz
        this.syncAccumulator += dt;
        if (this.syncAccumulator >= 0.05) {
            this.syncAccumulator = 0;
            const packet = {
                type: this.isHost ? 'state' : 'state',
                name: player.name,
                survivorClass: player.survivorClass,
                x: Number(player.position.x.toFixed(2)),
                y: Number(player.position.y.toFixed(2)),
                z: Number(player.position.z.toFixed(2)),
                yaw: Number(player.yaw.toFixed(3)),
                flashlightOn: player.flashlightOn,
                isMoving
            };
            this.broadcast(packet);
        }

        // 3. If Host, broadcast authoritative zombie positions at 12Hz
        if (this.isHost) {
            this.zombieSyncAccumulator += dt;
            if (this.zombieSyncAccumulator >= 0.085) {
                this.zombieSyncAccumulator = 0;
                const zList = zombies.map(z => ({
                    id: z.id,
                    archetype: z.archetype,
                    x: Number(z.mesh.position.x.toFixed(2)),
                    z: Number(z.mesh.position.z.toFixed(2)),
                    rot: Number(z.mesh.rotation.y.toFixed(2)),
                    hp: z.hp
                }));
                this.broadcast({
                    type: 'world_sync',
                    wave: stats.wave,
                    zombies: zList
                });
            }
        }
    }
}

const mp = new MultiplayerManager();

// --- 5. SCENE & HIGH-DETAIL ENVIRONMENT BUILDER ---
function initThree() {
    scene = new THREE.Scene();
    scene.background = new THREE.Color(0x070b14);
    scene.fog = new THREE.FogExp2(0x070b14, 0.0145);

    camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 280);
    camera.rotation.order = 'YXZ';

    renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;

    const hemiLight = new THREE.HemisphereLight(0x6488ea, 0x18181b, 0.65);
    scene.add(hemiLight);

    const moonLight = new THREE.DirectionalLight(0x93c5fd, 0.95);
    moonLight.position.set(50, 95, 40);
    moonLight.castShadow = true;
    moonLight.shadow.mapSize.width = 2048;
    moonLight.shadow.mapSize.height = 2048;
    moonLight.shadow.camera.near = 10;
    moonLight.shadow.camera.far = 240;
    const d = 85;
    moonLight.shadow.camera.left = -d;
    moonLight.shadow.camera.right = d;
    moonLight.shadow.camera.top = d;
    moonLight.shadow.camera.bottom = -d;
    scene.add(moonLight);

    buildNightSkyAndMoon();
    buildCityEnvironment();
    buildAmbientDustParticles();
    buildFirstPersonTacticalRifle();
    scene.add(camera);
}

function buildNightSkyAndMoon() {
    const moonMesh = new THREE.Mesh(
        new THREE.SphereGeometry(7, 24, 24),
        new THREE.MeshBasicMaterial({ color: 0xe0f2fe, fog: false })
    );
    moonMesh.position.set(100, 140, -120);
    scene.add(moonMesh);

    const starGeo = new THREE.BufferGeometry();
    const starCount = 900;
    const starPositions = new Float32Array(starCount * 3);
    for (let i = 0; i < starCount; i++) {
        const theta = Math.random() * Math.PI * 2;
        const phi = Math.random() * Math.PI * 0.46;
        const r = 210;
        starPositions[i * 3] = r * Math.sin(phi) * Math.cos(theta);
        starPositions[i * 3 + 1] = r * Math.cos(phi) + 15;
        starPositions[i * 3 + 2] = r * Math.sin(phi) * Math.sin(theta);
    }
    starGeo.setAttribute('position', new THREE.BufferAttribute(starPositions, 3));
    const starMat = new THREE.PointsMaterial({ color: 0xe2e8f0, size: 0.9, fog: false });
    scene.add(new THREE.Points(starGeo, starMat));
}

function buildAmbientDustParticles() {
    const count = 450;
    const geo = new THREE.BufferGeometry();
    const positions = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
        positions[i * 3] = (Math.random() - 0.5) * 140;
        positions[i * 3 + 1] = Math.random() * 14 + 0.5;
        positions[i * 3 + 2] = (Math.random() - 0.5) * 140;
    }
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    const mat = new THREE.PointsMaterial({
        color: 0x94a3b8,
        size: 0.14,
        transparent: true,
        opacity: 0.45
    });
    ambientDustPoints = new THREE.Points(geo, mat);
    scene.add(ambientDustPoints);
}

function addStaticBoxCollider(x, z, width, depth, height = 20) {
    colliders.push({
        minX: x - width / 2,
        maxX: x + width / 2,
        minZ: z - depth / 2,
        maxZ: z + depth / 2,
        height
    });
}

function buildCityEnvironment() {
    const ground = new THREE.Mesh(
        new THREE.PlaneGeometry(CITY_SIZE * 2, CITY_SIZE * 2),
        TextureFactory.createAsphaltMaterial()
    );
    ground.rotation.x = -Math.PI / 2;
    ground.receiveShadow = true;
    scene.add(ground);

    const wallMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.85, metalness: 0.2 });
    const boundary = CITY_SIZE / 2;
    const wallThick = 4;
    const wallH = 15;

    [
        { x: 0, z: -boundary, w: CITY_SIZE + wallThick, d: wallThick },
        { x: 0, z: boundary, w: CITY_SIZE + wallThick, d: wallThick },
        { x: -boundary, z: 0, w: wallThick, d: CITY_SIZE },
        { x: boundary, z: 0, w: wallThick, d: CITY_SIZE }
    ].forEach(w => {
        const mesh = new THREE.Mesh(new THREE.BoxGeometry(w.w, wallH, w.d), wallMat);
        mesh.position.set(w.x, wallH / 2, w.z);
        mesh.castShadow = true;
        mesh.receiveShadow = true;
        scene.add(mesh);
        addStaticBoxCollider(w.x, w.z, w.w, w.d, wallH);
    });

    const blockCenters = [-60, -30, 0, 30, 60];
    const palette = ['#1e293b', '#27272a', '#1f2430', '#2d2424', '#172033'];
    const buildingMats = palette.map(hex => TextureFactory.createBuildingMaterial(hex, 0.36));
    const sidewalkMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.9 });
    const curbMat = new THREE.MeshStandardMaterial({ color: 0x64748b, roughness: 0.85 });

    const neonSigns = [
        { bx: -30, bz: -30, text: 'DINER 24/7', bg: '#2a0812', glow: '#f43f5e', light: 0xf43f5e },
        { bx: 30, bz: -30, text: 'PHARMACY', bg: '#042f2e', glow: '#10b981', light: 0x10b981 },
        { bx: -30, bz: 30, text: 'METRO HOTEL', bg: '#172554', glow: '#38bdf8', light: 0x38bdf8 },
        { bx: 30, bz: 30, text: 'ARCADE', bg: '#2e1065', glow: '#c084fc', light: 0xc084fc }
    ];

    blockCenters.forEach(bx => {
        blockCenters.forEach(bz => {
            if (bx === 0 && bz === 0) {
                const base = new THREE.Mesh(
                    new THREE.CylinderGeometry(3.4, 3.8, 0.7, 20),
                    new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.7 })
                );
                base.position.set(0, 0.35, 0);
                base.receiveShadow = true;
                base.castShadow = true;
                scene.add(base);

                const obelisk = new THREE.Mesh(
                    new THREE.BoxGeometry(1.2, 4.2, 1.2),
                    new THREE.MeshStandardMaterial({ color: 0x1e293b, metalness: 0.5, roughness: 0.4 })
                );
                obelisk.position.set(0, 2.6, 0);
                obelisk.castShadow = true;
                scene.add(obelisk);

                addStaticBoxCollider(0, 0, 5.6, 5.6, 4.5);
                return;
            }

            const padSize = 20.4;
            const pad = new THREE.Mesh(new THREE.BoxGeometry(padSize, 0.26, padSize), sidewalkMat);
            pad.position.set(bx, 0.13, bz);
            pad.receiveShadow = true;
            scene.add(pad);

            const curb = new THREE.Mesh(new THREE.BoxGeometry(padSize + 0.3, 0.18, padSize + 0.3), curbMat);
            curb.position.set(bx, 0.09, bz);
            scene.add(curb);

            const bWidth = 14.5 + Math.random() * 3.0;
            const bDepth = 14.5 + Math.random() * 3.0;
            const bHeight = 16 + Math.random() * 28;
            const mat = buildingMats[Math.floor(Math.random() * buildingMats.length)];

            const building = new THREE.Mesh(new THREE.BoxGeometry(bWidth, bHeight, bDepth), mat);
            building.position.set(bx, bHeight / 2 + 0.26, bz);
            building.castShadow = true;
            building.receiveShadow = true;
            scene.add(building);

            const roofTrim = new THREE.Mesh(
                new THREE.BoxGeometry(bWidth + 0.5, 0.7, bDepth + 0.5),
                new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.8 })
            );
            roofTrim.position.set(bx, bHeight + 0.6, bz);
            scene.add(roofTrim);

            const hvac = new THREE.Mesh(
                new THREE.BoxGeometry(2.6, 1.4, 2.2),
                new THREE.MeshStandardMaterial({ color: 0x475569, metalness: 0.6, roughness: 0.4 })
            );
            hvac.position.set(bx + 2.5, bHeight + 1.3, bz - 2.0);
            scene.add(hvac);

            const signCfg = neonSigns.find(s => s.bx === bx && s.bz === bz);
            if (signCfg) {
                const signTex = TextureFactory.createNeonSignTexture(signCfg.text, signCfg.bg, signCfg.glow);
                const signMesh = new THREE.Mesh(
                    new THREE.BoxGeometry(6.4, 1.6, 0.35),
                    new THREE.MeshBasicMaterial({ map: signTex })
                );
                const dirZ = bz < 0 ? 1 : -1;
                signMesh.position.set(bx, 4.4, bz + dirZ * (bDepth / 2 + 0.25));
                scene.add(signMesh);

                const neonLight = new THREE.PointLight(signCfg.light, 2.2, 22, 1.5);
                neonLight.position.set(bx, 4.2, bz + dirZ * (bDepth / 2 + 2.2));
                scene.add(neonLight);
            }

            addStaticBoxCollider(bx, bz, bWidth, bDepth, bHeight + 1);
        });
    });

    const streetCoords = [-45, -15, 15, 45];
    streetCoords.forEach((sx, i) => {
        streetCoords.forEach((sz, j) => {
            if ((i + j) % 2 === 0) {
                createStreetLamp(sx + 4.5, sz + 4.5);
            }
        });
    });

    createPoliceCruiser(-15, 10, 0.12);
    createPoliceCruiser(15, -11, -0.25);
    createSedan(10, 15, 1.48, 0x991b1b);
    createSedan(-11, -15, 1.65, 0x1e3a8a);
    createDeliveryVan(30, 15, 0.35);
    createSedan(-30, -15, -0.2, 0xb45309);

    const barrierSpots = [
        { x: -6, z: 15, rot: 0 },
        { x: 6, z: -15, rot: 0 },
        { x: 15, z: 6, rot: Math.PI / 2 },
        { x: -15, z: -6, rot: Math.PI / 2 }
    ];
    barrierSpots.forEach(b => createJerseyBarrier(b.x, b.z, b.rot));

    createDumpster(-20.5, 22, 0);
    createDumpster(20.5, -22, Math.PI);

    createBurningBarrel(-11, 11);
    createBurningBarrel(12, -12);
    createBurningBarrel(-22, -19);
    createBurningBarrel(21, 20);
}

function createStreetLamp(x, z) {
    const group = new THREE.Group();
    group.position.set(x, 0, z);

    const poleMat = new THREE.MeshStandardMaterial({ color: 0x334155, metalness: 0.75, roughness: 0.35 });
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.18, 7.6, 10), poleMat);
    pole.position.y = 3.8;
    pole.castShadow = true;
    group.add(pole);

    const arm = new THREE.Mesh(new THREE.BoxGeometry(1.7, 0.14, 0.14), poleMat);
    arm.position.set(-0.75, 7.5, 0);
    group.add(arm);

    const bulb = new THREE.Mesh(
        new THREE.BoxGeometry(0.5, 0.16, 0.32),
        new THREE.MeshBasicMaterial({ color: 0xfef08a })
    );
    bulb.position.set(-1.35, 7.38, 0);
    group.add(bulb);

    const coneGeo = new THREE.ConeGeometry(3.4, 7.2, 16, 1, true);
    const coneMat = new THREE.MeshBasicMaterial({
        color: 0xfde68a,
        transparent: true,
        opacity: 0.055,
        side: THREE.DoubleSide,
        depthWrite: false
    });
    const cone = new THREE.Mesh(coneGeo, coneMat);
    cone.position.set(-1.35, 3.7, 0);
    group.add(cone);

    const light = new THREE.PointLight(0xffb74d, 1.45, 25, 1.6);
    light.position.set(-1.35, 6.9, 0);
    group.add(light);

    scene.add(group);
    addStaticBoxCollider(x, z, 0.6, 0.6, 7.6);
}

function createSedan(x, z, rotY, colorHex) {
    const car = new THREE.Group();
    car.position.set(x, 0, z);
    car.rotation.y = rotY;

    const bodyMat = new THREE.MeshStandardMaterial({ color: colorHex, roughness: 0.38, metalness: 0.55 });
    const glassMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.15, metalness: 0.85 });
    const wheelMat = new THREE.MeshStandardMaterial({ color: 0x111111, roughness: 0.9 });
    const rimMat = new THREE.MeshStandardMaterial({ color: 0x94a3b8, metalness: 0.8, roughness: 0.25 });

    const chassis = new THREE.Mesh(new THREE.BoxGeometry(2.15, 0.72, 4.4), bodyMat);
    chassis.position.y = 0.64;
    chassis.castShadow = true;
    chassis.receiveShadow = true;
    car.add(chassis);

    const cabin = new THREE.Mesh(new THREE.BoxGeometry(1.78, 0.64, 2.25), glassMat);
    cabin.position.set(0, 1.28, -0.15);
    cabin.castShadow = true;
    car.add(cabin);

    const headMat = new THREE.MeshBasicMaterial({ color: 0xfef9c3 });
    const tailMat = new THREE.MeshBasicMaterial({ color: 0xef4444 });
    [-0.72, 0.72].forEach(lx => {
        const hl = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.18, 0.08), headMat);
        hl.position.set(lx, 0.7, 2.21);
        car.add(hl);

        const tl = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.18, 0.08), tailMat);
        tl.position.set(lx, 0.72, -2.21);
        car.add(tl);
    });

    const tireGeo = new THREE.CylinderGeometry(0.38, 0.38, 0.28, 14);
    tireGeo.rotateZ(Math.PI / 2);
    const rimGeo = new THREE.CylinderGeometry(0.22, 0.22, 0.3, 10);
    rimGeo.rotateZ(Math.PI / 2);

    [[-1.06, 1.35], [1.06, 1.35], [-1.06, -1.35], [1.06, -1.35]].forEach(([wx, wz]) => {
        const tire = new THREE.Mesh(tireGeo, wheelMat);
        tire.position.set(wx, 0.38, wz);
        car.add(tire);

        const rim = new THREE.Mesh(rimGeo, rimMat);
        rim.position.set(wx, 0.38, wz);
        car.add(rim);
    });

    scene.add(car);
    const rot90 = Math.abs(Math.sin(rotY)) > 0.7;
    addStaticBoxCollider(x, z, rot90 ? 4.4 : 2.3, rot90 ? 2.3 : 4.4, 1.6);
}

function createPoliceCruiser(x, z, rotY) {
    const car = new THREE.Group();
    car.position.set(x, 0, z);
    car.rotation.y = rotY;

    const blackMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.35, metalness: 0.6 });
    const whiteMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.4, metalness: 0.4 });
    const glassMat = new THREE.MeshStandardMaterial({ color: 0x090d16, roughness: 0.15, metalness: 0.85 });
    const wheelMat = new THREE.MeshStandardMaterial({ color: 0x111111, roughness: 0.9 });

    const chassis = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.74, 4.5), blackMat);
    chassis.position.y = 0.65;
    chassis.castShadow = true;
    chassis.receiveShadow = true;
    car.add(chassis);

    const doors = new THREE.Mesh(new THREE.BoxGeometry(2.23, 0.66, 2.1), whiteMat);
    doors.position.set(0, 0.66, -0.1);
    car.add(doors);

    const cabin = new THREE.Mesh(new THREE.BoxGeometry(1.8, 0.65, 2.25), glassMat);
    cabin.position.set(0, 1.3, -0.15);
    car.add(cabin);

    const redBeacon = new THREE.Mesh(
        new THREE.BoxGeometry(0.55, 0.16, 0.26),
        new THREE.MeshBasicMaterial({ color: 0xef4444 })
    );
    redBeacon.position.set(-0.34, 1.7, -0.15);
    car.add(redBeacon);

    const blueBeacon = new THREE.Mesh(
        new THREE.BoxGeometry(0.55, 0.16, 0.26),
        new THREE.MeshBasicMaterial({ color: 0x3b82f6 })
    );
    blueBeacon.position.set(0.34, 1.7, -0.15);
    car.add(blueBeacon);

    const sirenLight = new THREE.PointLight(0xef4444, 2.2, 16, 1.5);
    sirenLight.position.set(0, 2.1, -0.15);
    car.add(sirenLight);

    policeLightbars.push({ redBeacon, blueBeacon, sirenLight, phase: Math.random() * 6 });

    const tireGeo = new THREE.CylinderGeometry(0.39, 0.39, 0.28, 14);
    tireGeo.rotateZ(Math.PI / 2);
    [[-1.08, 1.38], [1.08, 1.38], [-1.08, -1.38], [1.08, -1.38]].forEach(([wx, wz]) => {
        const tire = new THREE.Mesh(tireGeo, wheelMat);
        tire.position.set(wx, 0.39, wz);
        car.add(tire);
    });

    scene.add(car);
    const rot90 = Math.abs(Math.sin(rotY)) > 0.7;
    addStaticBoxCollider(x, z, rot90 ? 4.5 : 2.35, rot90 ? 2.35 : 4.5, 1.8);
}

function createDeliveryVan(x, z, rotY) {
    const van = new THREE.Group();
    van.position.set(x, 0, z);
    van.rotation.y = rotY;

    const bodyMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.65, metalness: 0.25 });
    const glassMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.2, metalness: 0.8 });
    const wheelMat = new THREE.MeshStandardMaterial({ color: 0x111111, roughness: 0.9 });

    const cargo = new THREE.Mesh(new THREE.BoxGeometry(2.35, 1.85, 4.9), bodyMat);
    cargo.position.y = 1.32;
    cargo.castShadow = true;
    cargo.receiveShadow = true;
    van.add(cargo);

    const windshield = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.75, 0.1), glassMat);
    windshield.position.set(0, 1.55, 2.46);
    van.add(windshield);

    const tireGeo = new THREE.CylinderGeometry(0.42, 0.42, 0.32, 14);
    tireGeo.rotateZ(Math.PI / 2);
    [[-1.15, 1.55], [1.15, 1.55], [-1.15, -1.55], [1.15, -1.55]].forEach(([wx, wz]) => {
        const tire = new THREE.Mesh(tireGeo, wheelMat);
        tire.position.set(wx, 0.42, wz);
        van.add(tire);
    });

    scene.add(van);
    const rot90 = Math.abs(Math.sin(rotY)) > 0.7;
    addStaticBoxCollider(x, z, rot90 ? 4.9 : 2.5, rot90 ? 2.5 : 4.9, 2.3);
}

function createJerseyBarrier(x, z, rotY) {
    const mat = new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.85 });
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.95, 0.65), mat);
    mesh.position.set(x, 0.475, z);
    mesh.rotation.y = rotY;
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    scene.add(mesh);

    const rot90 = Math.abs(Math.sin(rotY)) > 0.7;
    addStaticBoxCollider(x, z, rot90 ? 0.75 : 3.2, rot90 ? 3.2 : 0.75, 1.0);
}

function createDumpster(x, z, rotY) {
    const mat = new THREE.MeshStandardMaterial({ color: 0x065f46, roughness: 0.65, metalness: 0.35 });
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(2.4, 1.35, 1.45), mat);
    mesh.position.set(x, 0.675, z);
    mesh.rotation.y = rotY;
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    scene.add(mesh);
    addStaticBoxCollider(x, z, 2.4, 1.5, 1.4);
}

function createBurningBarrel(x, z) {
    const barrel = new THREE.Mesh(
        new THREE.CylinderGeometry(0.42, 0.42, 1.05, 14),
        new THREE.MeshStandardMaterial({ color: 0x334155, metalness: 0.65, roughness: 0.5 })
    );
    barrel.position.set(x, 0.525, z);
    barrel.castShadow = true;
    scene.add(barrel);

    const fireCore = new THREE.Mesh(
        new THREE.ConeGeometry(0.32, 0.55, 8),
        new THREE.MeshBasicMaterial({ color: 0xf97316 })
    );
    fireCore.position.set(x, 1.15, z);
    scene.add(fireCore);

    const fireLight = new THREE.PointLight(0xf97316, 2.0, 14, 1.6);
    fireLight.position.set(x, 1.5, z);
    scene.add(fireLight);

    burningBarrels.push({ x, z, fireCore, fireLight, phase: Math.random() * 10 });
    addStaticBoxCollider(x, z, 0.9, 0.9, 1.1);
}

// --- 6. FIRST-PERSON TACTICAL M4A1 & FLASHLIGHT ---
function buildFirstPersonTacticalRifle() {
    gunGroup = new THREE.Group();

    const receiverMat = new THREE.MeshStandardMaterial({ color: 0x181c22, metalness: 0.8, roughness: 0.28 });
    const polymerMat = new THREE.MeshStandardMaterial({ color: 0x2b313a, metalness: 0.2, roughness: 0.72 });
    const railMat = new THREE.MeshStandardMaterial({ color: 0x3f4754, metalness: 0.85, roughness: 0.25 });

    const receiver = new THREE.Mesh(new THREE.BoxGeometry(0.078, 0.11, 0.44), receiverMat);
    gunGroup.add(receiver);

    const topRail = new THREE.Mesh(new THREE.BoxGeometry(0.045, 0.018, 0.56), railMat);
    topRail.position.set(0, 0.062, -0.08);
    gunGroup.add(topRail);

    const handguard = new THREE.Mesh(new THREE.BoxGeometry(0.072, 0.084, 0.26), polymerMat);
    handguard.position.set(0, 0.01, -0.28);
    gunGroup.add(handguard);

    const barrel = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.016, 0.22, 12), railMat);
    barrel.rotation.x = Math.PI / 2;
    barrel.position.set(0, 0.018, -0.45);
    gunGroup.add(barrel);

    const suppressor = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.18, 14), receiverMat);
    suppressor.rotation.x = Math.PI / 2;
    suppressor.position.set(0, 0.018, -0.61);
    gunGroup.add(suppressor);

    const mag = new THREE.Mesh(new THREE.BoxGeometry(0.054, 0.19, 0.088), polymerMat);
    mag.position.set(0, -0.12, -0.06);
    mag.rotation.x = 0.22;
    gunGroup.add(mag);

    const lightPod = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.02, 0.12, 10), railMat);
    lightPod.rotation.x = Math.PI / 2;
    lightPod.position.set(-0.052, 0.01, -0.32);
    gunGroup.add(lightPod);

    const sightHood = new THREE.Mesh(new THREE.BoxGeometry(0.064, 0.052, 0.095), receiverMat);
    sightHood.position.set(0, 0.092, 0.02);
    gunGroup.add(sightHood);

    const reticleDot = new THREE.Mesh(
        new THREE.RingGeometry(0.006, 0.011, 16),
        new THREE.MeshBasicMaterial({ color: 0xef4444, side: THREE.DoubleSide })
    );
    reticleDot.position.set(0, 0.096, 0.02);
    gunGroup.add(reticleDot);

    const flashGeo = new THREE.ConeGeometry(0.085, 0.26, 8);
    flashGeo.rotateX(-Math.PI / 2);
    muzzleFlashMesh = new THREE.Mesh(
        flashGeo,
        new THREE.MeshBasicMaterial({ color: 0xfef08a, transparent: true, opacity: 0.92 })
    );
    muzzleFlashMesh.position.set(0, 0.018, -0.78);
    muzzleFlashMesh.visible = false;
    gunGroup.add(muzzleFlashMesh);

    muzzleLight = new THREE.PointLight(0xfbbf24, 0, 12);
    muzzleLight.position.set(0, 0.05, -0.82);
    gunGroup.add(muzzleLight);

    flashlight = new THREE.SpotLight(0xe0f2fe, 4.2, 46, Math.PI / 5.5, 0.42, 1.1);
    flashlight.position.set(0.18, -0.15, -0.3);
    flashlight.target.position.set(0, -0.15, -15);
    camera.add(flashlight);
    camera.add(flashlight.target);

    gunGroup.position.set(0.28, -0.25, -0.45);
    camera.add(gunGroup);
}

// --- 7. ZOMBIE ARCHETYPES & ARTICULATED MODELS ---
const clothMatCache = [
    new THREE.MeshStandardMaterial({ map: TextureFactory.createZombieClothTexture('#334155'), roughness: 0.9 }),
    new THREE.MeshStandardMaterial({ map: TextureFactory.createZombieClothTexture('#3f2e3e'), roughness: 0.9 }),
    new THREE.MeshStandardMaterial({ map: TextureFactory.createZombieClothTexture('#292524'), roughness: 0.9 })
];

function createZombie(x, z, waveMultiplier = 1, forcedArchetype = null, forcedId = null) {
    const roll = Math.random();
    let archetype = forcedArchetype || 'SHAMBLER';
    if (!forcedArchetype) {
        if (waveMultiplier >= 2 && roll < 0.28) {
            archetype = 'RUNNER';
        } else if (waveMultiplier >= 3 && roll > 0.8) {
            archetype = 'BRUTE';
        }
    }

    const group = new THREE.Group();
    group.position.set(x, 0, z);

    const scale = archetype === 'BRUTE' ? 1.24 : archetype === 'RUNNER' ? 0.94 : 1.0;
    group.scale.set(scale, scale, scale);

    const skinColor = archetype === 'BRUTE' ? 0x475569 : archetype === 'RUNNER' ? 0x7f1d1d : 0x587a52;
    const skinMat = new THREE.MeshStandardMaterial({ color: skinColor, roughness: 0.82 });
    const shirtMat = clothMatCache[Math.floor(Math.random() * clothMatCache.length)];
    const pantsMat = new THREE.MeshStandardMaterial({ color: 0x18181b, roughness: 0.92 });
    const eyeMat = new THREE.MeshBasicMaterial({ color: archetype === 'RUNNER' ? 0xfacc15 : 0xef4444 });

    const legGeo = new THREE.BoxGeometry(0.24, 0.85, 0.24);
    const leftLeg = new THREE.Mesh(legGeo, pantsMat);
    leftLeg.position.set(-0.18, 0.425, 0);
    leftLeg.castShadow = true;
    group.add(leftLeg);

    const rightLeg = new THREE.Mesh(legGeo, pantsMat);
    rightLeg.position.set(0.18, 0.425, 0);
    rightLeg.castShadow = true;
    group.add(rightLeg);

    const torso = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.92, 0.35), shirtMat);
    torso.position.set(0, 1.31, 0);
    torso.castShadow = true;
    group.add(torso);

    if (archetype === 'BRUTE') {
        const armorMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, metalness: 0.75, roughness: 0.35 });
        const vest = new THREE.Mesh(new THREE.BoxGeometry(0.74, 0.75, 0.42), armorMat);
        vest.position.set(0, 1.35, 0);
        group.add(vest);
    }

    const head = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.46, 0.46), skinMat);
    head.position.set(0, 2.03, 0.05);
    head.castShadow = true;
    group.add(head);

    const eyeGeo = new THREE.BoxGeometry(0.085, 0.05, 0.04);
    const leftEye = new THREE.Mesh(eyeGeo, eyeMat);
    leftEye.position.set(-0.11, 2.06, 0.28);
    group.add(leftEye);

    const rightEye = new THREE.Mesh(eyeGeo, eyeMat);
    rightEye.position.set(0.11, 2.06, 0.28);
    group.add(rightEye);

    const armGeo = new THREE.BoxGeometry(0.2, 0.2, 0.8);
    const leftArm = new THREE.Mesh(armGeo, skinMat);
    leftArm.position.set(-0.46, 1.54, 0.34);
    leftArm.rotation.x = 0.14;
    leftArm.castShadow = true;
    group.add(leftArm);

    const rightArm = new THREE.Mesh(armGeo, skinMat);
    rightArm.position.set(0.46, 1.54, 0.34);
    rightArm.rotation.x = -0.1;
    rightArm.castShadow = true;
    group.add(rightArm);

    scene.add(group);

    let maxHp = Math.round(95 + (waveMultiplier - 1) * 20);
    let speed = Math.min(6.2, 3.0 + (waveMultiplier - 1) * 0.3 + Math.random() * 0.5);
    let damage = 15;

    if (archetype === 'RUNNER') {
        maxHp = Math.round(65 + (waveMultiplier - 1) * 12);
        speed = Math.min(8.6, 5.6 + (waveMultiplier - 1) * 0.35);
        damage = 12;
    } else if (archetype === 'BRUTE') {
        maxHp = Math.round(240 + (waveMultiplier - 1) * 45);
        speed = Math.min(4.2, 2.2 + (waveMultiplier - 1) * 0.2);
        damage = 28;
    }

    const zombieObj = {
        id: forcedId || mp.nextZombieId++,
        archetype,
        mesh: group,
        headMesh: head,
        torsoMesh: torso,
        leftLeg,
        rightLeg,
        leftArm,
        rightArm,
        hp: maxHp,
        maxHp,
        speed,
        damage,
        walkPhase: Math.random() * Math.PI * 2,
        attackCooldown: 0,
        hitFlashTimer: 0,
        groanTimer: 2 + Math.random() * 6,
        knockbackVel: new THREE.Vector3(),
        netTargetPos: null,
        netTargetRot: 0
    };

    group.children.forEach(part => {
        part.userData = {
            isZombiePart: true,
            isHead: part === head,
            zombie: zombieObj
        };
    });

    zombies.push(zombieObj);
    return zombieObj;
}

function spawnZombieAtPerimeter() {
    const streetCoords = [-45, -15, 15, 45];
    let bestPos = new THREE.Vector3(45, 0, 45);

    for (let attempt = 0; attempt < 12; attempt++) {
        const useXStreet = Math.random() > 0.5;
        const sx = useXStreet
            ? streetCoords[Math.floor(Math.random() * streetCoords.length)]
            : (Math.random() - 0.5) * 130;
        const sz = !useXStreet
            ? streetCoords[Math.floor(Math.random() * streetCoords.length)]
            : (Math.random() - 0.5) * 130;

        const candidate = new THREE.Vector3(sx, 0, sz);
        if (candidate.distanceTo(player.position) > 24 && !checkCollisionXZ(sx, sz, 0.75)) {
            bestPos = candidate;
            break;
        }
    }

    createZombie(bestPos.x, bestPos.z, stats.wave);
}

// --- 8. PICKUPS, TRACERS, SHELLS & PARTICLES ---
function spawnPickup(x, z, type = 'ammo') {
    const isHealth = type === 'health';
    const mesh = new THREE.Mesh(
        new THREE.BoxGeometry(0.68, 0.46, 0.68),
        new THREE.MeshStandardMaterial({
            color: isHealth ? 0x10b981 : 0xf59e0b,
            emissive: isHealth ? 0x059669 : 0xd97706,
            emissiveIntensity: 0.7,
            roughness: 0.25
        })
    );
    mesh.position.set(x, 0.45, z);
    scene.add(mesh);

    pickups.push({ mesh, type, life: 32 });
}

function spawnShellCasing() {
    const shell = new THREE.Mesh(
        new THREE.CylinderGeometry(0.008, 0.008, 0.036, 6),
        new THREE.MeshStandardMaterial({ color: 0xfbbf24, metalness: 0.85, roughness: 0.2 })
    );
    const ejectPos = new THREE.Vector3(0.05, 0.04, -0.05);
    gunGroup.localToWorld(ejectPos);
    shell.position.copy(ejectPos);

    const rightVec = new THREE.Vector3(1, 0, 0).applyQuaternion(camera.quaternion);
    const upVec = new THREE.Vector3(0, 1, 0).applyQuaternion(camera.quaternion);

    const vel = rightVec.multiplyScalar(2.2 + Math.random() * 1.2).addScaledVector(upVec, 2.0 + Math.random());
    scene.add(shell);
    shellCasings.push({ mesh: shell, vel, life: 1.2 });
}

function spawnBulletTracer(startPos, endPos) {
    const geo = new THREE.BufferGeometry().setFromPoints([startPos, endPos]);
    const mat = new THREE.LineBasicMaterial({ color: 0xfef08a, transparent: true, opacity: 0.9 });
    const line = new THREE.Line(geo, mat);
    scene.add(line);
    tracers.push({ mesh: line, life: 0.075 });
}

function spawnImpactParticles(pos, colorHex, count = 8) {
    const geo = new THREE.BoxGeometry(0.11, 0.11, 0.11);
    const mat = new THREE.MeshBasicMaterial({ color: colorHex });
    for (let i = 0; i < count; i++) {
        const mesh = new THREE.Mesh(geo, mat);
        mesh.position.copy(pos);
        scene.add(mesh);
        particles.push({
            mesh,
            vel: new THREE.Vector3(
                (Math.random() - 0.5) * 7.5,
                Math.random() * 5.2 + 1.5,
                (Math.random() - 0.5) * 7.5
            ),
            life: 0.35 + Math.random() * 0.25
        });
    }
}

function showFloatingFeedback(text, colorClass) {
    const container = document.getElementById('feedback-container');
    const el = document.createElement('div');
    el.className = `hit-marker-text font-hud text-sm sm:text-base font-black tracking-wider ${colorClass}`;
    el.textContent = text;
    container.appendChild(el);
    setTimeout(() => el.remove(), 700);
}

// --- 9. COLLISION, COMBAT & WEAPON LOGIC ---
function checkCollisionXZ(x, z, radius) {
    const limit = CITY_SIZE / 2 - 2.3;
    if (x < -limit || x > limit || z < -limit || z > limit) return true;

    for (let i = 0; i < colliders.length; i++) {
        const b = colliders[i];
        if (
            x + radius > b.minX &&
            x - radius < b.maxX &&
            z + radius > b.minZ &&
            z - radius < b.maxZ
        ) {
            return true;
        }
    }
    return false;
}

function shootWeapon() {
    if (gameState !== 'PLAYING' || player.isReloading || player.fireCooldown > 0) return;

    if (player.ammoMag <= 0) {
        sound.playEmptyClick();
        player.fireCooldown = 0.2;
        document.getElementById('low-ammo-warning').classList.remove('hidden');
        return;
    }

    player.ammoMag--;
    player.fireCooldown = 0.125;
    player.recoilOffset = 0.095;

    muzzleFlashMesh.visible = true;
    muzzleFlashMesh.rotation.z = Math.random() * Math.PI * 2;
    muzzleLight.intensity = 4.5;
    setTimeout(() => {
        if (muzzleFlashMesh) muzzleFlashMesh.visible = false;
        if (muzzleLight) muzzleLight.intensity = 0;
    }, 45);

    spawnShellCasing();
    sound.playGunshot();
    updateHUD();

    const raycaster = new THREE.Raycaster();
    raycaster.setFromCamera(new THREE.Vector2(0, 0), camera);

    const muzzleWorldPos = new THREE.Vector3();
    muzzleFlashMesh.getWorldPosition(muzzleWorldPos);

    const zombieMeshes = [];
    zombies.forEach(z => zombieMeshes.push(...z.mesh.children));

    const zombieHits = raycaster.intersectObjects(zombieMeshes, false);

    let wallDist = 150;
    const envHits = raycaster.intersectObjects(scene.children, false);
    for (const hit of envHits) {
        if (hit.object.geometry && hit.object.geometry.type === 'BoxGeometry' && hit.distance < wallDist) {
            wallDist = hit.distance;
        }
    }

    let finalEndPoint;

    if (zombieHits.length > 0 && zombieHits[0].distance < wallDist) {
        const hit = zombieHits[0];
        finalEndPoint = hit.point;
        const zObj = hit.object.userData.zombie;
        const isHead = hit.object.userData.isHead;

        spawnBulletTracer(muzzleWorldPos, hit.point);
        spawnImpactParticles(hit.point, 0xdc2626, isHead ? 15 : 8);

        crosshair.classList.add('hit');
        setTimeout(() => crosshair.classList.remove('hit'), 110);

        if (zObj && zObj.hp > 0) {
            const dmg = isHead ? 110 : 36;
            zObj.hp -= dmg;
            zObj.hitFlashTimer = 0.12;

            const pushScale = zObj.archetype === 'BRUTE' ? 2.2 : isHead ? 7.8 : 4.5;
            const pushDir = raycaster.ray.direction.clone().setY(0).normalize();
            zObj.knockbackVel.addScaledVector(pushDir, pushScale);

            sound.playHit(isHead);

            if (isHead) {
                showFloatingFeedback('HEADSHOT! -110', 'text-amber-400');
            } else {
                showFloatingFeedback('-36', 'text-slate-200');
            }

            // Notify host if we are a client
            if (!mp.isHost) {
                mp.broadcast({
                    type: 'hit_zombie',
                    zombieId: zObj.id,
                    damage: dmg,
                    isHead
                });
            }

            if (zObj.hp <= 0) {
                killZombie(zObj, isHead, true);
            }
        }
    } else {
        finalEndPoint = raycaster.ray.origin.clone().addScaledVector(raycaster.ray.direction, wallDist);
        spawnBulletTracer(muzzleWorldPos, finalEndPoint);
        if (wallDist < 149) {
            spawnImpactParticles(finalEndPoint, 0x94a3b8, 5);
        }
    }

    // Broadcast bullet tracer to squadmates
    if (mp.remotePlayers.size > 0 && finalEndPoint) {
        mp.broadcast({
            type: 'shoot',
            sx: Number(muzzleWorldPos.x.toFixed(2)),
            sy: Number(muzzleWorldPos.y.toFixed(2)),
            sz: Number(muzzleWorldPos.z.toFixed(2)),
            ex: Number(finalEndPoint.x.toFixed(2)),
            ey: Number(finalEndPoint.y.toFixed(2)),
            ez: Number(finalEndPoint.z.toFixed(2))
        });
    }

    if (player.ammoMag === 0 && player.ammoReserve > 0) {
        startReload();
    }
}

function startReload() {
    if (player.isReloading || player.ammoMag === player.magSize || player.ammoReserve <= 0) return;
    player.isReloading = true;
    player.reloadTimer = 1.25;
    sound.playReload();
    document.getElementById('reload-indicator').classList.remove('hidden');
    document.getElementById('low-ammo-warning').classList.add('hidden');
}

function toggleFlashlight() {
    player.flashlightOn = !player.flashlightOn;
    flashlight.visible = player.flashlightOn;
    sound.playFlashlightClick();
    const el = document.getElementById('hud-flashlight');
    el.textContent = player.flashlightOn ? 'ON' : 'OFF';
    el.className = player.flashlightOn
        ? 'font-hud text-sm font-bold text-cyan-300 mt-1'
        : 'font-hud text-sm font-bold text-slate-500 mt-1';
}

function killZombie(zObj, wasHeadshot, awardKiller = true) {
    const idx = zombies.indexOf(zObj);
    if (idx === -1) return;

    spawnImpactParticles(zObj.mesh.position.clone().add(new THREE.Vector3(0, 1.2, 0)), 0x991b1b, 18);

    const dropRoll = Math.random();
    if (dropRoll < 0.3) {
        spawnPickup(zObj.mesh.position.x, zObj.mesh.position.z, 'ammo');
    } else if (dropRoll < 0.42 && player.health < player.maxHealth) {
        spawnPickup(zObj.mesh.position.x, zObj.mesh.position.z, 'health');
    }

    scene.remove(zObj.mesh);
    zombies.splice(idx, 1);

    if (awardKiller) {
        stats.kills++;
        const basePts = zObj.archetype === 'BRUTE' ? 250 : zObj.archetype === 'RUNNER' ? 150 : 100;
        stats.score += wasHeadshot ? basePts + 50 : basePts;
    }
    updateHUD();
}

function startWave(waveNum) {
    stats.wave = waveNum;
    stats.zombiesToSpawn = mp.isHost ? (5 + waveNum * 3) : 0;
    stats.spawnTimer = 0.5;

    const banner = document.getElementById('wave-banner');
    const bannerText = document.getElementById('wave-banner-text');
    bannerText.textContent = `WAVE ${waveNum} INCOMING`;
    banner.classList.remove('opacity-0');
    setTimeout(() => banner.classList.add('opacity-0'), 3000);

    updateHUD();
}

// --- 10. MAIN FRAME UPDATE LOOP ---
function updateGame(dt) {
    if (gameState !== 'PLAYING') return;

    if (player.fireCooldown > 0) player.fireCooldown -= dt;
    if (isMouseDown) shootWeapon();

    if (player.isReloading) {
        player.reloadTimer -= dt;
        gunGroup.rotation.x = THREE.MathUtils.lerp(gunGroup.rotation.x, -0.68, dt * 10);
        gunGroup.rotation.z = THREE.MathUtils.lerp(gunGroup.rotation.z, 0.32, dt * 10);
        if (player.reloadTimer <= 0) {
            const needed = player.magSize - player.ammoMag;
            const toLoad = Math.min(needed, player.ammoReserve);
            player.ammoMag += toLoad;
            player.ammoReserve -= toLoad;
            player.isReloading = false;
            document.getElementById('reload-indicator').classList.add('hidden');
            updateHUD();
        }
    } else {
        gunGroup.rotation.x = THREE.MathUtils.lerp(gunGroup.rotation.x, 0, dt * 12);
        gunGroup.rotation.z = THREE.MathUtils.lerp(gunGroup.rotation.z, 0, dt * 12);
    }

    player.recoilOffset = THREE.MathUtils.lerp(player.recoilOffset, 0, dt * 16);

    const forward = new THREE.Vector3(-Math.sin(player.yaw), 0, -Math.cos(player.yaw));
    const right = new THREE.Vector3(Math.cos(player.yaw), 0, -Math.sin(player.yaw));

    const moveDir = new THREE.Vector3();
    if (keys.w) moveDir.add(forward);
    if (keys.s) moveDir.sub(forward);
    if (keys.d) moveDir.add(right);
    if (keys.a) moveDir.sub(right);

    const isMoving = moveDir.lengthSq() > 0;
    const isSprinting = isMoving && keys.shift && player.stamina > 5 && !player.isReloading;

    if (isSprinting) {
        player.stamina = Math.max(0, player.stamina - 28 * dt);
        sprintVignette.style.opacity = '1';
        crosshair.classList.add('spread');
    } else {
        player.stamina = Math.min(player.maxStamina, player.stamina + 18 * dt);
        sprintVignette.style.opacity = '0';
        if (!isMoving) crosshair.classList.remove('spread');
    }

    const activeSpeed = isSprinting ? SPRINT_SPEED : WALK_SPEED;

    if (isMoving) {
        moveDir.normalize();
        const stepX = moveDir.x * activeSpeed * dt;
        const stepZ = moveDir.z * activeSpeed * dt;

        if (!checkCollisionXZ(player.position.x + stepX, player.position.z, PLAYER_RADIUS)) {
            player.position.x += stepX;
        }
        if (!checkCollisionXZ(player.position.x, player.position.z + stepZ, PLAYER_RADIUS)) {
            player.position.z += stepZ;
        }
    }

    if (keys.space && player.onGround) {
        player.velocity.y = JUMP_VELOCITY;
        player.onGround = false;
        sound.playJump();
    }

    player.velocity.y -= GRAVITY * dt;
    player.position.y += player.velocity.y * dt;

    if (player.position.y <= PLAYER_HEIGHT) {
        player.position.y = PLAYER_HEIGHT;
        player.velocity.y = 0;
        player.onGround = true;
    }

    camera.position.copy(player.position);
    camera.rotation.y = player.yaw;
    camera.rotation.x = player.pitch;

    if (isMoving && player.onGround) {
        const bobFreq = isSprinting ? 15 : 10.5;
        player.bobTimer += dt * bobFreq;
        camera.position.y += Math.sin(player.bobTimer) * (isSprinting ? 0.085 : 0.055);
        gunGroup.position.x = 0.28 + Math.cos(player.bobTimer * 0.5) * 0.018;
        gunGroup.position.y = -0.25 + Math.abs(Math.sin(player.bobTimer * 0.5)) * 0.018;
    } else {
        gunGroup.position.x = THREE.MathUtils.lerp(gunGroup.position.x, 0.28, dt * 8);
        gunGroup.position.y = THREE.MathUtils.lerp(gunGroup.position.y, -0.25, dt * 8);
    }
    gunGroup.position.z = -0.45 + player.recoilOffset;

    updateStaminaHUD();
    mp.update(dt, isMoving);

    // Host controls wave spawning
    if (mp.isHost) {
        if (stats.zombiesToSpawn > 0) {
            stats.spawnTimer -= dt;
            if (stats.spawnTimer <= 0) {
                spawnZombieAtPerimeter();
                stats.zombiesToSpawn--;
                stats.spawnTimer = Math.max(0.45, 1.45 - stats.wave * 0.1);
                updateHUD();
            }
        } else if (zombies.length === 0) {
            stats.score += stats.wave * 250;
            startWave(stats.wave + 1);
        }
    }

    // Zombie AI & Animations
    for (let i = zombies.length - 1; i >= 0; i--) {
        const z = zombies[i];

        if (z.hitFlashTimer > 0) {
            z.hitFlashTimer -= dt;
            z.torsoMesh.material.emissive.setHex(0x991b1b);
            z.headMesh.material.emissive.setHex(0x991b1b);
        } else {
            z.torsoMesh.material.emissive.setHex(0x000000);
            z.headMesh.material.emissive.setHex(0x000000);
        }

        z.groanTimer -= dt;
        if (z.groanTimer <= 0) {
            if (z.mesh.position.distanceTo(player.position) < 28) {
                const pitch = z.archetype === 'BRUTE' ? 0.72 : z.archetype === 'RUNNER' ? 1.3 : 1.0;
                sound.playZombieGroan(pitch);
            }
            z.groanTimer = 5 + Math.random() * 8;
        }

        let distToLocalPlayer = z.mesh.position.distanceTo(player.position);

        if (!mp.isHost && z.netTargetPos) {
            // Client smoothly interpolates host-synced zombies
            z.mesh.position.lerp(z.netTargetPos, dt * 10);
            z.mesh.rotation.y = z.netTargetRot;
        } else {
            // Host targets nearest living player (local or remote squadmate)
            let targetPos = player.position;
            let bestDistSq =
                (player.position.x - z.mesh.position.x) ** 2 +
                (player.position.z - z.mesh.position.z) ** 2;

            mp.remotePlayers.forEach(rp => {
                const dSq =
                    (rp.group.position.x - z.mesh.position.x) ** 2 +
                    (rp.group.position.z - z.mesh.position.z) ** 2;
                if (dSq < bestDistSq) {
                    bestDistSq = dSq;
                    targetPos = rp.group.position;
                }
            });

            const toTarget = new THREE.Vector3(
                targetPos.x - z.mesh.position.x,
                0,
                targetPos.z - z.mesh.position.z
            );
            const dist = toTarget.length();
            if (dist > 0.01) toTarget.normalize();

            z.mesh.rotation.y = Math.atan2(toTarget.x, toTarget.z);

            const moveVec = toTarget.clone().multiplyScalar(z.speed * dt).addScaledVector(z.knockbackVel, dt);
            z.knockbackVel.multiplyScalar(Math.pow(0.05, dt));

            const zRadius = z.archetype === 'BRUTE' ? 0.65 : 0.5;
            if (!checkCollisionXZ(z.mesh.position.x + moveVec.x, z.mesh.position.z, zRadius)) {
                z.mesh.position.x += moveVec.x;
            } else {
                const side = Math.sign(toTarget.z || 1) * z.speed * 0.75 * dt;
                if (!checkCollisionXZ(z.mesh.position.x, z.mesh.position.z + side, zRadius)) {
                    z.mesh.position.z += side;
                }
            }

            if (!checkCollisionXZ(z.mesh.position.x, z.mesh.position.z + moveVec.z, zRadius)) {
                z.mesh.position.z += moveVec.z;
            } else {
                const side = Math.sign(toTarget.x || 1) * z.speed * 0.75 * dt;
                if (!checkCollisionXZ(z.mesh.position.x + side, z.mesh.position.z, zRadius)) {
                    z.mesh.position.x += side;
                }
            }
        }

        z.walkPhase += dt * z.speed * 2.7;
        z.leftLeg.rotation.x = Math.sin(z.walkPhase) * 0.6;
        z.rightLeg.rotation.x = -Math.sin(z.walkPhase) * 0.6;
        z.leftArm.rotation.x = 0.14 + Math.cos(z.walkPhase) * 0.18;
        z.rightArm.rotation.x = -0.1 - Math.cos(z.walkPhase) * 0.18;
        z.mesh.rotation.z = Math.sin(z.walkPhase * 0.5) * 0.05;

        if (z.attackCooldown > 0) z.attackCooldown -= dt;
        const attackRange = z.archetype === 'BRUTE' ? 1.85 : 1.55;
        if (distToLocalPlayer < attackRange && player.position.y < 2.7 && z.attackCooldown <= 0) {
            z.attackCooldown = 1.05;
            damagePlayer(z.damage);
        }
    }

    // Pickups
    for (let i = pickups.length - 1; i >= 0; i--) {
        const p = pickups[i];
        p.life -= dt;
        p.mesh.rotation.y += dt * 2.4;
        p.mesh.position.y = 0.45 + Math.sin(clock.elapsedTime * 4 + i) * 0.1;

        const dx = player.position.x - p.mesh.position.x;
        const dz = player.position.z - p.mesh.position.z;
        if (dx * dx + dz * dz < 2.5) {
            sound.playPickup();
            if (p.type === 'ammo') {
                player.ammoReserve += 45;
                showFloatingFeedback('+45 AMMO', 'text-amber-400');
            } else {
                player.health = Math.min(player.maxHealth, player.health + 35);
                showFloatingFeedback('+35 HEALTH', 'text-emerald-400');
            }
            updateHUD();
            scene.remove(p.mesh);
            pickups.splice(i, 1);
            continue;
        }

        if (p.life <= 0) {
            scene.remove(p.mesh);
            pickups.splice(i, 1);
        }
    }

    // Tracers, Shell Casings & Particles
    for (let i = tracers.length - 1; i >= 0; i--) {
        tracers[i].life -= dt;
        if (tracers[i].life <= 0) {
            scene.remove(tracers[i].mesh);
            tracers.splice(i, 1);
        }
    }

    for (let i = shellCasings.length - 1; i >= 0; i--) {
        const sc = shellCasings[i];
        sc.life -= dt;
        sc.vel.y -= 14 * dt;
        sc.mesh.position.addScaledVector(sc.vel, dt);
        sc.mesh.rotation.x += 18 * dt;
        sc.mesh.rotation.z += 14 * dt;
        if (sc.life <= 0) {
            scene.remove(sc.mesh);
            shellCasings.splice(i, 1);
        }
    }

    for (let i = particles.length - 1; i >= 0; i--) {
        const pt = particles[i];
        pt.life -= dt;
        pt.vel.y -= 15 * dt;
        pt.mesh.position.addScaledVector(pt.vel, dt);
        if (pt.life <= 0) {
            scene.remove(pt.mesh);
            particles.splice(i, 1);
        }
    }
}

function updateEnvironmentAnimations(elapsed) {
    for (const bar of policeLightbars) {
        const isRedPhase = Math.sin(elapsed * 9 + bar.phase) > 0;
        bar.redBeacon.material.color.setHex(isRedPhase ? 0xff2a2a : 0x450a0a);
        bar.blueBeacon.material.color.setHex(!isRedPhase ? 0x3b82f6 : 0x172554);
        bar.sirenLight.color.setHex(isRedPhase ? 0xef4444 : 0x3b82f6);
    }

    for (const b of burningBarrels) {
        const flicker = 0.85 + Math.sin(elapsed * 18 + b.phase) * 0.25;
        b.fireLight.intensity = 1.9 * flicker;
        b.fireCore.scale.y = flicker;
    }

    if (ambientDustPoints) {
        ambientDustPoints.rotation.y = elapsed * 0.015;
    }
}

function damagePlayer(amount) {
    player.health = Math.max(0, player.health - amount);
    sound.playPlayerHurt();
    updateHUD();

    damageVignette.style.opacity = '1';
    setTimeout(() => { damageVignette.style.opacity = '0'; }, 240);

    if (player.health <= 0) {
        triggerGameOver();
    }
}

function updateStaminaHUD() {
    const pct = Math.round((player.stamina / player.maxStamina) * 100);
    document.getElementById('hud-stamina-text').textContent = `${pct}%`;
    document.getElementById('hud-stamina-bar').style.width = `${pct}%`;
}

function updateHUD() {
    document.getElementById('hud-wave').textContent = stats.wave;
    document.getElementById('hud-zombies').textContent = zombies.length + stats.zombiesToSpawn;
    document.getElementById('hud-kills').textContent = stats.kills;
    document.getElementById('hud-score').textContent = stats.score;

    const hpPct = Math.round((player.health / player.maxHealth) * 100);
    document.getElementById('hud-health-text').textContent = `${hpPct}%`;
    const hpBar = document.getElementById('hud-health-bar');
    hpBar.style.width = `${hpPct}%`;
    if (hpPct <= 30) {
        hpBar.className = 'h-full bg-gradient-to-r from-red-600 to-rose-500 rounded-full transition-all duration-200';
    } else if (hpPct <= 60) {
        hpBar.className = 'h-full bg-gradient-to-r from-amber-500 to-yellow-400 rounded-full transition-all duration-200';
    } else {
        hpBar.className = 'h-full bg-gradient-to-r from-emerald-500 to-green-400 rounded-full transition-all duration-200';
    }

    document.getElementById('hud-ammo-mag').textContent = player.ammoMag;
    document.getElementById('hud-ammo-reserve').textContent = player.ammoReserve;

    const lowAmmo = document.getElementById('low-ammo-warning');
    if (player.ammoMag <= 6 && !player.isReloading && player.ammoReserve > 0) {
        lowAmmo.classList.remove('hidden');
    } else {
        lowAmmo.classList.add('hidden');
    }
}

// --- 11. DEPLOYMENT PRESETS, STATE MANAGEMENT & CONTROLS ---
function applyDeploymentPreview() {
    const mapKey = document.getElementById('map-select')?.value || 'city';
    const lvlKey = document.getElementById('level-select')?.value || '1';
    const mapCfg = MAP_PRESETS[mapKey] || MAP_PRESETS.city;
    const lvlCfg = LEVEL_PRESETS[lvlKey] || LEVEL_PRESETS[1];

    document.getElementById('map-preview-title').textContent = mapCfg.title;
    document.getElementById('map-preview-desc').textContent = mapCfg.desc;
    document.getElementById('hud-map').textContent = mapCfg.chip;

    const threatEl = document.getElementById('threat-label');
    threatEl.textContent = lvlCfg.label;
    threatEl.style.color = lvlCfg.color;
    document.getElementById('threat-desc').textContent = lvlCfg.desc;
    document.getElementById('hud-level').textContent = lvlCfg.chip;

    document.body.className = mapCfg.bodyClass;
    if (scene) {
        scene.background = new THREE.Color(mapCfg.bg);
        scene.fog = new THREE.FogExp2(mapCfg.fog, mapCfg.fogDensity);
    }
}

function resetGame() {
    applyDeploymentPreview();

    const customName = document.getElementById('player-name-input')?.value.trim();
    if (customName) player.name = customName.toUpperCase();

    const selectedClass = document.getElementById('character-select')?.value || 'ranger';
    player.survivorClass = selectedClass;

    // Apply Survivor Class perks
    if (selectedClass === 'medic') {
        player.maxHealth = 140;
        player.magSize = 30;
        player.ammoReserve = 150;
    } else if (selectedClass === 'heavy') {
        player.maxHealth = 110;
        player.magSize = 50;
        player.ammoReserve = 250;
    } else {
        player.maxHealth = 100;
        player.magSize = 30;
        player.ammoReserve = 180;
    }

    zombies.forEach(z => scene.remove(z.mesh));
    zombies.length = 0;
    pickups.forEach(p => scene.remove(p.mesh));
    pickups.length = 0;
    particles.forEach(p => scene.remove(p.mesh));
    particles.length = 0;

    // Offset spawn slightly if squadmates are present so players don't overlap
    const spawnOffset = mp.remotePlayers.size * 1.8;
    player.position.set(spawnOffset, PLAYER_HEIGHT, 8);
    player.velocity.set(0, 0, 0);
    player.yaw = 0;
    player.pitch = 0;
    player.health = player.maxHealth;
    player.stamina = 100;
    player.ammoMag = player.magSize;
    player.isReloading = false;
    player.reloadTimer = 0;
    player.fireCooldown = 0;
    player.recoilOffset = 0;
    player.flashlightOn = true;
    flashlight.visible = true;

    const lvlKey = document.getElementById('level-select')?.value || '1';
    const startWaveNum = (LEVEL_PRESETS[lvlKey] || LEVEL_PRESETS[1]).startWave;
    stats.wave = startWaveNum;
    stats.kills = 0;
    stats.score = 0;
    stats.zombiesToSpawn = 0;
    stats.spawnTimer = 0;

    document.getElementById('reload-indicator').classList.add('hidden');
    document.getElementById('low-ammo-warning').classList.add('hidden');
    startWave(startWaveNum);
    updateHUD();
}

function requestPlay() {
    sound.init();
    if (gameState === 'START' || gameState === 'GAMEOVER') {
        resetGame();
    }
    if (isTouchDevice) {
        showGameplay();
    } else {
        canvas.requestPointerLock();
    }
}

function showGameplay() {
    gameState = 'PLAYING';
    startScreen.classList.add('hidden');
    pauseScreen.classList.add('hidden');
    gameoverScreen.classList.add('hidden');
    hud.classList.remove('hidden');
    crosshair.classList.remove('hidden');
    touchControls.classList.toggle('active', isTouchDevice);
    clock.getDelta();
}

function clearControlInputs() {
    Object.keys(keys).forEach((key) => { keys[key] = false; });
    isMouseDown = false;
    movePointerId = null;
    lookPointerId = null;
    touchJoystickKnob.style.transform = 'translate(0, 0)';
}

function pauseGame() {
    if (gameState !== 'PLAYING') return;
    gameState = 'PAUSED';
    clearControlInputs();
    hud.classList.add('hidden');
    crosshair.classList.add('hidden');
    touchControls.classList.remove('active');
    pauseScreen.classList.remove('hidden');
    if (document.pointerLockElement === canvas) {
        document.exitPointerLock();
    }
}

function returnToMainMenu() {
    gameState = 'START';
    clearControlInputs();
    if (document.pointerLockElement === canvas) {
        document.exitPointerLock();
    }
    hud.classList.add('hidden');
    crosshair.classList.add('hidden');
    touchControls.classList.remove('active');
    pauseScreen.classList.add('hidden');
    gameoverScreen.classList.add('hidden');
    startScreen.classList.remove('hidden');
}

function triggerGameOver() {
    gameState = 'GAMEOVER';
    clearControlInputs();
    if (document.pointerLockElement === canvas) {
        document.exitPointerLock();
    }
    document.getElementById('final-wave').textContent = stats.wave;
    document.getElementById('final-kills').textContent = stats.kills;
    document.getElementById('final-score').textContent = stats.score;

    hud.classList.add('hidden');
    crosshair.classList.add('hidden');
    touchControls.classList.remove('active');
    pauseScreen.classList.add('hidden');
    gameoverScreen.classList.remove('hidden');
}

document.addEventListener('pointerlockchange', () => {
    if (document.pointerLockElement === canvas) {
        showGameplay();
    } else if (gameState === 'PLAYING') {
        pauseGame();
    }
});

document.addEventListener('mousemove', (event) => {
    if (gameState !== 'PLAYING') return;
    const sensitivity = 0.0022;
    player.yaw -= event.movementX * sensitivity;
    player.pitch -= event.movementY * sensitivity;
    const maxPitch = Math.PI / 2 - 0.05;
    player.pitch = Math.max(-maxPitch, Math.min(maxPitch, player.pitch));
});

document.addEventListener('mousedown', (event) => {
    if (gameState === 'PLAYING' && event.button === 0) {
        isMouseDown = true;
        shootWeapon();
    }
});

document.addEventListener('mouseup', (event) => {
    if (event.button === 0) isMouseDown = false;
});

document.addEventListener('keydown', (event) => {
    const code = event.code;
    if (code === 'KeyW' || code === 'ArrowUp') keys.w = true;
    if (code === 'KeyS' || code === 'ArrowDown') keys.s = true;
    if (code === 'KeyA' || code === 'ArrowLeft') keys.a = true;
    if (code === 'KeyD' || code === 'ArrowRight') keys.d = true;
    if (code === 'Space') keys.space = true;
    if (code === 'ShiftLeft' || code === 'ShiftRight') keys.shift = true;
    if (code === 'KeyR' && gameState === 'PLAYING') startReload();
    if (code === 'KeyF' && gameState === 'PLAYING') toggleFlashlight();
});

document.addEventListener('keyup', (event) => {
    const code = event.code;
    if (code === 'KeyW' || code === 'ArrowUp') keys.w = false;
    if (code === 'KeyS' || code === 'ArrowDown') keys.s = false;
    if (code === 'KeyA' || code === 'ArrowLeft') keys.a = false;
    if (code === 'KeyD' || code === 'ArrowRight') keys.d = false;
    if (code === 'Space') keys.space = false;
    if (code === 'ShiftLeft' || code === 'ShiftRight') keys.shift = false;
});

touchJoystick.addEventListener('pointerdown', (event) => {
    if (gameState !== 'PLAYING' || event.pointerType !== 'touch') return;
    event.preventDefault();
    movePointerId = event.pointerId;
    touchJoystick.setPointerCapture(event.pointerId);
    updateTouchJoystick(event);
});

touchJoystick.addEventListener('pointermove', (event) => {
    if (event.pointerId === movePointerId) updateTouchJoystick(event);
});

function updateTouchJoystick(event) {
    const rect = touchJoystick.getBoundingClientRect();
    const maxDistance = 42;
    const dx = event.clientX - (rect.left + rect.width / 2);
    const dy = event.clientY - (rect.top + rect.height / 2);
    const distance = Math.hypot(dx, dy);
    const scale = distance > maxDistance ? maxDistance / distance : 1;
    const x = dx * scale;
    const y = dy * scale;
    touchJoystickKnob.style.transform = `translate(${x}px, ${y}px)`;
    keys.a = x < -12;
    keys.d = x > 12;
    keys.w = y < -12;
    keys.s = y > 12;
}

function releaseTouchJoystick(event) {
    if (event.pointerId !== movePointerId) return;
    movePointerId = null;
    keys.w = false;
    keys.a = false;
    keys.s = false;
    keys.d = false;
    touchJoystickKnob.style.transform = 'translate(0, 0)';
}

touchJoystick.addEventListener('pointerup', releaseTouchJoystick);
touchJoystick.addEventListener('pointercancel', releaseTouchJoystick);

touchLookArea.addEventListener('pointerdown', (event) => {
    if (gameState !== 'PLAYING' || event.pointerType !== 'touch') return;
    event.preventDefault();
    lookPointerId = event.pointerId;
    lastLookX = event.clientX;
    lastLookY = event.clientY;
    touchLookArea.setPointerCapture(event.pointerId);
});

touchLookArea.addEventListener('pointermove', (event) => {
    if (event.pointerId !== lookPointerId) return;
    const sensitivity = 0.006;
    player.yaw -= (event.clientX - lastLookX) * sensitivity;
    player.pitch -= (event.clientY - lastLookY) * sensitivity;
    const maxPitch = Math.PI / 2 - 0.05;
    player.pitch = Math.max(-maxPitch, Math.min(maxPitch, player.pitch));
    lastLookX = event.clientX;
    lastLookY = event.clientY;
});

function releaseTouchLook(event) {
    if (event.pointerId === lookPointerId) lookPointerId = null;
}

touchLookArea.addEventListener('pointerup', releaseTouchLook);
touchLookArea.addEventListener('pointercancel', releaseTouchLook);

document.querySelectorAll('[data-touch-action]').forEach((button) => {
    const action = button.dataset.touchAction;
    button.addEventListener('pointerdown', (event) => {
        if (gameState !== 'PLAYING' || event.pointerType !== 'touch') return;
        event.preventDefault();
        event.stopPropagation();
        button.setPointerCapture(event.pointerId);
        if (action === 'fire') {
            isMouseDown = true;
            shootWeapon();
        } else if (action === 'jump') {
            keys.space = true;
        } else if (action === 'sprint') {
            keys.shift = true;
        } else if (action === 'reload') {
            startReload();
        } else if (action === 'flashlight') {
            toggleFlashlight();
        }
    });

    const releaseAction = (event) => {
        if (action === 'fire') isMouseDown = false;
        if (action === 'jump') keys.space = false;
        if (action === 'sprint') keys.shift = false;
    };
    button.addEventListener('pointerup', releaseAction);
    button.addEventListener('pointercancel', releaseAction);
});

document.getElementById('touch-pause').addEventListener('click', pauseGame);
document.getElementById('btn-start').addEventListener('click', requestPlay);
document.getElementById('btn-resume').addEventListener('click', requestPlay);
document.getElementById('btn-play-again').addEventListener('click', requestPlay);
document.getElementById('btn-restart-pause').addEventListener('click', () => {
    resetGame();
    if (isTouchDevice) showGameplay();
    else canvas.requestPointerLock();
});
document.getElementById('btn-menu-pause').addEventListener('click', returnToMainMenu);
document.getElementById('btn-menu-gameover').addEventListener('click', returnToMainMenu);

document.getElementById('map-select').addEventListener('change', applyDeploymentPreview);
document.getElementById('level-select').addEventListener('change', applyDeploymentPreview);
document.getElementById('btn-join-id').addEventListener('click', () => {
    mp.joinHost(document.getElementById('join-peer-id').value);
});
document.getElementById('btn-copy-id').addEventListener('click', async () => {
    const peerId = document.getElementById('my-peer-id').value;
    if (peerId && peerId !== 'GENERATING...') {
        await navigator.clipboard.writeText(peerId);
    }
});

window.addEventListener('resize', () => {
    if (!camera || !renderer) return;
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
});

function animate() {
    requestAnimationFrame(animate);
    const dt = Math.min(clock.getDelta(), 0.1);
    const elapsed = clock.elapsedTime;
    updateEnvironmentAnimations(elapsed);

    if (gameState === 'START') {
        const t = elapsed * 0.14;
        camera.position.set(Math.sin(t) * 32, 13, Math.cos(t) * 32);
        camera.lookAt(0, 3.5, 0);
    } else {
        updateGame(dt);
    }

    renderer.render(scene, camera);
}

window.addEventListener('load', () => {
    initThree();
    applyDeploymentPreview();
    mp.init();
    animate();
});