import * as THREE from 'three';

/**
 * ============================================================================
 * DEAD CITY 3D - Complete Tactical Zombie Survival & PvP FPS
 * Maps: Neon District, Darkwood Forest, Hollow Cemetery, Abandoned Mall
 * Modes: Zombie Survival (Solo/Co-Op), PvP Team Deathmatch (Red vs Blue), PvP FFA
 * Zombies: Shambler, Jogger (2x Speed), Gunner (2x HP), Aggression (Explosive DoT + Blur)
 * ============================================================================
 */

// --- 1. PROCEDURAL WEB AUDIO SYNTHESIZER + THRILLING MAP BGM ENGINE ---
class SoundEngine {
    constructor() {
        this.ctx = null;
        this.noiseBuffer = null;
        this.bgmVolume = 0.6;
        this.bgmInterval = null;
        this.bgmStep = 0;
        this.currentMap = 'city';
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

    setBGMVolume(vol) {
        this.bgmVolume = vol;
    }

    startMapBGM(mapKey = 'city') {
        this.currentMap = mapKey;
        this.stopMapBGM();
        if (!this.ctx || this.bgmVolume <= 0) return;

        this.bgmStep = 0;
        const tempoMap = {
            city: 300,
            forest: 420,
            cemetery: 500,
            mall: 360
        };
        const tempoMs = tempoMap[mapKey] || 300;

        this.bgmInterval = setInterval(() => {
            if (!this.ctx || this.bgmVolume <= 0 || gameState !== 'PLAYING') return;
            this.playBGMStep(this.bgmStep++, this.currentMap);
        }, tempoMs);
    }

    stopMapBGM() {
        if (this.bgmInterval) {
            clearInterval(this.bgmInterval);
            this.bgmInterval = null;
        }
    }

    playBGMStep(step, mapKey) {
        const now = this.ctx.currentTime;
        const vol = this.bgmVolume * 0.22;

        if (mapKey === 'city') {
            const bassNotes = [55, 55, 65.41, 55, 49, 49, 58.27, 51.91];
            const freq = bassNotes[step % bassNotes.length];
            const osc = this.ctx.createOscillator();
            const filter = this.ctx.createBiquadFilter();
            const gain = this.ctx.createGain();

            osc.type = 'sawtooth';
            osc.frequency.setValueAtTime(freq, now);
            filter.type = 'lowpass';
            filter.frequency.setValueAtTime(240 + (step % 4) * 60, now);

            gain.gain.setValueAtTime(0.001, now);
            gain.gain.linearRampToValueAtTime(vol, now + 0.03);
            gain.gain.exponentialRampToValueAtTime(0.001, now + 0.27);

            osc.connect(filter);
            filter.connect(gain);
            gain.connect(this.ctx.destination);
            osc.start(now);
            osc.stop(now + 0.28);

            if (step % 4 === 0) {
                const kick = this.ctx.createOscillator();
                const kGain = this.ctx.createGain();
                kick.type = 'sine';
                kick.frequency.setValueAtTime(110, now);
                kick.frequency.exponentialRampToValueAtTime(36, now + 0.14);
                kGain.gain.setValueAtTime(vol * 1.4, now);
                kGain.gain.exponentialRampToValueAtTime(0.001, now + 0.16);
                kick.connect(kGain);
                kGain.connect(this.ctx.destination);
                kick.start(now);
                kick.stop(now + 0.17);
            }
        } else if (mapKey === 'forest') {
            const notes = [82.41, 98.0, 73.42, 82.41, 65.41, 73.42];
            const osc = this.ctx.createOscillator();
            const gain = this.ctx.createGain();
            osc.type = 'sine';
            osc.frequency.setValueAtTime(notes[step % notes.length], now);
            gain.gain.setValueAtTime(0.001, now);
            gain.gain.linearRampToValueAtTime(vol * 1.1, now + 0.08);
            gain.gain.exponentialRampToValueAtTime(0.001, now + 0.39);
            osc.connect(gain);
            gain.connect(this.ctx.destination);
            osc.start(now);
            osc.stop(now + 0.4);

            if (step % 3 === 1) {
                const chirp = this.ctx.createOscillator();
                const cGain = this.ctx.createGain();
                chirp.type = 'triangle';
                chirp.frequency.setValueAtTime(1450, now);
                chirp.frequency.exponentialRampToValueAtTime(980, now + 0.09);
                cGain.gain.setValueAtTime(vol * 0.35, now);
                cGain.gain.exponentialRampToValueAtTime(0.001, now + 0.1);
                chirp.connect(cGain);
                cGain.connect(this.ctx.destination);
                chirp.start(now);
                chirp.stop(now + 0.11);
            }
        } else if (mapKey === 'cemetery') {
            const organNotes = [55.0, 65.41, 82.41, 61.74, 55.0, 49.0];
            const osc = this.ctx.createOscillator();
            const filter = this.ctx.createBiquadFilter();
            const gain = this.ctx.createGain();
            osc.type = 'sawtooth';
            osc.frequency.setValueAtTime(organNotes[step % organNotes.length], now);
            filter.type = 'lowpass';
            filter.frequency.setValueAtTime(190, now);
            gain.gain.setValueAtTime(0.001, now);
            gain.gain.linearRampToValueAtTime(vol * 1.15, now + 0.1);
            gain.gain.exponentialRampToValueAtTime(0.001, now + 0.46);
            osc.connect(filter);
            filter.connect(gain);
            gain.connect(this.ctx.destination);
            osc.start(now);
            osc.stop(now + 0.48);

            if (step % 8 === 0) {
                const bell = this.ctx.createOscillator();
                const bGain = this.ctx.createGain();
                bell.type = 'sine';
                bell.frequency.setValueAtTime(329.63, now);
                bGain.gain.setValueAtTime(vol * 0.7, now);
                bGain.gain.exponentialRampToValueAtTime(0.001, now + 0.9);
                bell.connect(bGain);
                bGain.connect(this.ctx.destination);
                bell.start(now);
                bell.stop(now + 0.92);
            }
        } else if (mapKey === 'mall') {
            const mallNotes = [261.63, 329.63, 392.0, 349.23, 293.66, 246.94];
            const osc = this.ctx.createOscillator();
            const filter = this.ctx.createBiquadFilter();
            const gain = this.ctx.createGain();
            osc.type = 'triangle';
            osc.frequency.setValueAtTime(mallNotes[step % mallNotes.length], now);
            filter.type = 'bandpass';
            filter.frequency.setValueAtTime(750, now);
            filter.Q.value = 3.0;
            gain.gain.setValueAtTime(vol * 0.65, now);
            gain.gain.exponentialRampToValueAtTime(0.001, now + 0.33);
            osc.connect(filter);
            filter.connect(gain);
            gain.connect(this.ctx.destination);
            osc.start(now);
            osc.stop(now + 0.35);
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
        oscGain.gain.setValueAtTime(0.42 * volumeScale, now);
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
        noiseGain.gain.setValueAtTime(0.55 * volumeScale, now);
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
        gain.gain.linearRampToValueAtTime(0.15, now + 0.15);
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

    playExplosion() {
        if (!this.ctx) return;
        const now = this.ctx.currentTime;

        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(95, now);
        osc.frequency.exponentialRampToValueAtTime(22, now + 0.55);
        gain.gain.setValueAtTime(0.65, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.6);
        osc.connect(gain);
        gain.connect(this.ctx.destination);
        osc.start(now);
        osc.stop(now + 0.62);

        if (this.noiseBuffer) {
            const noise = this.ctx.createBufferSource();
            noise.buffer = this.noiseBuffer;
            const filter = this.ctx.createBiquadFilter();
            filter.type = 'lowpass';
            filter.frequency.setValueAtTime(620, now);
            filter.frequency.exponentialRampToValueAtTime(110, now + 0.5);

            const nGain = this.ctx.createGain();
            nGain.gain.setValueAtTime(0.7, now);
            nGain.gain.exponentialRampToValueAtTime(0.001, now + 0.55);

            noise.connect(filter);
            filter.connect(nGain);
            nGain.connect(this.ctx.destination);
            noise.start(now);
            noise.stop(now + 0.56);
        }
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

// --- 2. ENHANCED PROCEDURAL TEXTURE GENERATOR ---
class TextureFactory {
    static createBuildingMaterial(baseHex, litChance = 0.34) {
        const w = 256;
        const h = 512;
        const diffuseCanvas = document.createElement('canvas');
        diffuseCanvas.width = w;
        diffuseCanvas.height = h;
        const ctx = diffuseCanvas.getContext('2d');

        ctx.fillStyle = baseHex;
        ctx.fillRect(0, 0, w, h);

        ctx.fillStyle = 'rgba(0,0,0,0.22)';
        for (let x = 0; x < w; x += 32) {
            ctx.fillRect(x, 0, 3, h);
        }

        const cols = 4;
        const rows = 10;
        const padX = 12;
        const padY = 12;
        const winW = (w - padX * (cols + 1)) / cols;
        const winH = (h - padY * (rows + 1)) / rows;

        for (let r = 0; r < rows; r++) {
            for (let c = 0; c < cols; c++) {
                const wx = padX + c * (winW + padX);
                const wy = padY + r * (winH + padY);

                ctx.fillStyle = '#070a10';
                ctx.fillRect(wx - 2, wy - 2, winW + 4, winH + 4);

                if (Math.random() < litChance) {
                    ctx.fillStyle = Math.random() > 0.35 ? '#f59e0b' : '#38bdf8';
                } else {
                    ctx.fillStyle = '#111827';
                }
                ctx.fillRect(wx, wy, winW, winH);
            }
        }

        const map = new THREE.CanvasTexture(diffuseCanvas);
        map.colorSpace = THREE.SRGBColorSpace;
        return new THREE.MeshLambertMaterial({ map });
    }

    static createAsphaltMaterial() {
        const size = 512;
        const c = document.createElement('canvas');
        c.width = size;
        c.height = size;
        const ctx = c.getContext('2d');

        ctx.fillStyle = '#191d24';
        ctx.fillRect(0, 0, size, size);

        for (let i = 0; i < 4000; i++) {
            const x = Math.random() * size;
            const y = Math.random() * size;
            const shade = 22 + Math.floor(Math.random() * 18);
            ctx.fillStyle = `rgb(${shade},${shade},${shade + 4})`;
            ctx.fillRect(x, y, 2, 2);
        }

        ctx.fillStyle = '#eab308';
        ctx.fillRect(size / 2 - 6, 0, 3, size);
        ctx.fillRect(size / 2 + 3, 0, 3, size);

        ctx.fillStyle = 'rgba(226, 232, 240, 0.55)';
        for (let y = 12; y < size; y += 64) {
            ctx.fillRect(size * 0.25, y, 3, 28);
            ctx.fillRect(size * 0.75, y, 3, 28);
        }

        const map = new THREE.CanvasTexture(c);
        map.colorSpace = THREE.SRGBColorSpace;
        map.wrapS = map.wrapT = THREE.RepeatWrapping;
        map.repeat.set(10, 10);

        return new THREE.MeshLambertMaterial({ map });
    }

    static createNeonSignTexture(text, bgHex, glowHex) {
        const c = document.createElement('canvas');
        c.width = 256;
        c.height = 64;
        const ctx = c.getContext('2d');

        ctx.fillStyle = bgHex;
        ctx.fillRect(0, 0, 256, 64);

        ctx.strokeStyle = glowHex;
        ctx.lineWidth = 4;
        ctx.strokeRect(5, 5, 246, 54);

        ctx.fillStyle = '#ffffff';
        ctx.font = '900 26px Orbitron, sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(text, 128, 33);

        const tex = new THREE.CanvasTexture(c);
        tex.colorSpace = THREE.SRGBColorSpace;
        return tex;
    }

    // High-Detail Necrotic Skin & Wound Texture with Bump Map
    static createZombieSkinMaterial(baseHex, veinHex = '#2e1065', woundHex = '#7f1d1d', roughness = 0.78) {
        const size = 256;
        const c = document.createElement('canvas');
        c.width = size;
        c.height = size;
        const ctx = c.getContext('2d');

        const bumpCanvas = document.createElement('canvas');
        bumpCanvas.width = size;
        bumpCanvas.height = size;
        const bCtx = bumpCanvas.getContext('2d');
        bCtx.fillStyle = '#808080';
        bCtx.fillRect(0, 0, size, size);

        // Base skin tone
        ctx.fillStyle = baseHex;
        ctx.fillRect(0, 0, size, size);

        // Mottled necrotic skin patches & pores
        for (let i = 0; i < 420; i++) {
            const x = Math.random() * size;
            const y = Math.random() * size;
            const r = 1.5 + Math.random() * 6;
            ctx.fillStyle = i % 3 === 0 ? 'rgba(15, 23, 42, 0.14)' : 'rgba(255, 255, 255, 0.06)';
            ctx.beginPath();
            ctx.arc(x, y, r, 0, Math.PI * 2);
            ctx.fill();

            bCtx.fillStyle = i % 2 === 0 ? '#686868' : '#969696';
            bCtx.fillRect(x, y, 2, 2);
        }

        // Branching infected veins
        ctx.strokeStyle = veinHex;
        ctx.globalAlpha = 0.42;
        for (let v = 0; v < 14; v++) {
            let vx = Math.random() * size;
            let vy = Math.random() * size;
            ctx.lineWidth = 1.4;
            ctx.beginPath();
            ctx.moveTo(vx, vy);
            for (let seg = 0; seg < 6; seg++) {
                vx += (Math.random() - 0.5) * 32;
                vy += (Math.random() - 0.5) * 32;
                ctx.lineTo(vx, vy);
            }
            ctx.stroke();
        }
        ctx.globalAlpha = 1.0;

        // Deep lacerations, bruises & dried blood
        for (let w = 0; w < 6; w++) {
            const wx = 20 + Math.random() * (size - 40);
            const wy = 20 + Math.random() * (size - 40);
            const len = 14 + Math.random() * 26;
            const angle = Math.random() * Math.PI;

            ctx.save();
            ctx.translate(wx, wy);
            ctx.rotate(angle);

            // Bruised halo
            ctx.fillStyle = 'rgba(30, 27, 75, 0.35)';
            ctx.beginPath();
            ctx.ellipse(0, 0, len * 0.7, 7, 0, 0, Math.PI * 2);
            ctx.fill();

            // Open wound gash
            ctx.strokeStyle = woundHex;
            ctx.lineWidth = 3.2;
            ctx.beginPath();
            ctx.moveTo(-len / 2, 0);
            ctx.lineTo(len / 2, 0);
            ctx.stroke();

            // Dark clotted center + bump groove
            ctx.strokeStyle = '#3b0712';
            ctx.lineWidth = 1.4;
            ctx.beginPath();
            ctx.moveTo(-len / 2 + 2, 0);
            ctx.lineTo(len / 2 - 2, 0);
            ctx.stroke();

            bCtx.save();
            bCtx.translate(wx, wy);
            bCtx.rotate(angle);
            bCtx.strokeStyle = '#1f1f1f';
            bCtx.lineWidth = 3.5;
            bCtx.beginPath();
            bCtx.moveTo(-len / 2, 0);
            bCtx.lineTo(len / 2, 0);
            bCtx.stroke();
            bCtx.restore();

            ctx.restore();
        }

        const map = new THREE.CanvasTexture(c);
        map.colorSpace = THREE.SRGBColorSpace;
        const bumpMap = new THREE.CanvasTexture(bumpCanvas);

        return new THREE.MeshStandardMaterial({
            map,
            bumpMap,
            bumpScale: 0.035,
            roughness,
            metalness: 0.05
        });
    }

    // High-Detail Tattered Clothing, Armor Straps & Grime Texture
    static createZombieOutfitMaterial(baseHex, style = 'civilian') {
        const size = 256;
        const c = document.createElement('canvas');
        c.width = size;
        c.height = size;
        const ctx = c.getContext('2d');

        const bumpCanvas = document.createElement('canvas');
        bumpCanvas.width = size;
        bumpCanvas.height = size;
        const bCtx = bumpCanvas.getContext('2d');
        bCtx.fillStyle = '#808080';
        bCtx.fillRect(0, 0, size, size);

        ctx.fillStyle = baseHex;
        ctx.fillRect(0, 0, size, size);

        // Woven fabric cross-hatch grain
        ctx.fillStyle = 'rgba(0, 0, 0, 0.14)';
        for (let y = 0; y < size; y += 4) {
            ctx.fillRect(0, y, size, 1);
            bCtx.fillStyle = '#707070';
            bCtx.fillRect(0, y, size, 1);
        }
        for (let x = 0; x < size; x += 4) {
            ctx.fillRect(x, 0, 1, size);
        }

        // Dirt & grime smudges
        for (let i = 0; i < 45; i++) {
            ctx.fillStyle = 'rgba(12, 10, 9, 0.22)';
            ctx.beginPath();
            ctx.arc(Math.random() * size, Math.random() * size, 6 + Math.random() * 18, 0, Math.PI * 2);
            ctx.fill();
        }

        // Archetype-specific tactical details
        if (style === 'gunner') {
            // Kevlar armor plates, webbing straps & metallic buckles
            ctx.fillStyle = 'rgba(15, 23, 42, 0.65)';
            ctx.fillRect(18, 22, size - 36, size - 44);
            ctx.strokeStyle = '#64748b';
            ctx.lineWidth = 3;
            ctx.strokeRect(18, 22, size - 36, size - 44);

            // MOLLE webbing straps
            ctx.fillStyle = '#090d16';
            for (let row = 46; row < size - 45; row += 28) {
                ctx.fillRect(24, row, size - 48, 8);
                bCtx.fillStyle = '#c8c8c8';
                bCtx.fillRect(24, row, size - 48, 8);
            }
        } else if (style === 'aggression') {
            // Biohazard containment stripes & scorched cracks
            ctx.fillStyle = '#f97316';
            for (let s = -size; s < size * 2; s += 32) {
                ctx.beginPath();
                ctx.moveTo(s, size - 44);
                ctx.lineTo(s + 14, size - 44);
                ctx.lineTo(s + 30, size - 16);
                ctx.lineTo(s + 16, size - 16);
                ctx.closePath();
                ctx.fill();
            }
        } else if (style === 'jogger') {
            // Athletic racing stripes
            ctx.fillStyle = 'rgba(251, 191, 36, 0.72)';
            ctx.fillRect(26, 0, 8, size);
            ctx.fillRect(size - 34, 0, 8, size);
        }

        // Ripped cloth tears & dried blood splatters
        for (let i = 0; i < 12; i++) {
            const bx = Math.random() * size;
            const by = Math.random() * size;
            ctx.fillStyle = 'rgba(127, 29, 29, 0.62)';
            ctx.beginPath();
            ctx.arc(bx, by, 4 + Math.random() * 11, 0, Math.PI * 2);
            ctx.fill();

            // Fabric tear slit
            if (i % 2 === 0) {
                ctx.fillStyle = '#09090b';
                ctx.fillRect(bx - 8, by, 16, 3);
                bCtx.fillStyle = '#262626';
                bCtx.fillRect(bx - 8, by, 16, 3);
            }
        }

        const map = new THREE.CanvasTexture(c);
        map.colorSpace = THREE.SRGBColorSpace;
        const bumpMap = new THREE.CanvasTexture(bumpCanvas);

        return new THREE.MeshStandardMaterial({
            map,
            bumpMap,
            bumpScale: 0.04,
            roughness: style === 'gunner' ? 0.55 : 0.85,
            metalness: style === 'gunner' ? 0.25 : 0.05
        });
    }

    static createNameplateTexture(name, badgeColorHex = '#38bdf8') {
        const c = document.createElement('canvas');
        c.width = 256;
        c.height = 64;
        const ctx = c.getContext('2d');

        ctx.fillStyle = 'rgba(2, 6, 23, 0.84)';
        ctx.beginPath();
        ctx.roundRect(12, 12, 232, 40, 12);
        ctx.fill();

        ctx.strokeStyle = badgeColorHex;
        ctx.lineWidth = 3.5;
        ctx.stroke();

        ctx.fillStyle = '#f8fafc';
        ctx.font = '800 21px Orbitron, sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(name.toUpperCase(), 128, 33);

        const tex = new THREE.CanvasTexture(c);
        tex.colorSpace = THREE.SRGBColorSpace;
        return tex;
    }
}

// --- 3. GAME CONSTANTS, CHARACTER CLASSES, ZOMBIE INTEL & MAPS ---
const CITY_SIZE = 160;
const PLAYER_HEIGHT = 1.75;
const PLAYER_RADIUS = 0.55;
const GRAVITY = 26.0;
const JUMP_VELOCITY = 9.5;
const PVP_SCORE_LIMIT = 15;

function smoothAlpha(rate, dt) {
    return 1 - Math.exp(-rate * dt);
}

function smoothAngle(current, target, rate, dt) {
    const difference = Math.atan2(Math.sin(target - current), Math.cos(target - current));
    return current + difference * smoothAlpha(rate, dt);
}

const CHARACTER_CLASSES = {
    ranger: {
        label: 'RANGER',
        roleTag: 'ALL-ROUNDER',
        perkTitle: 'RANGER LOADOUT',
        perkDesc: 'Versatile frontline operative equipped with standard M4A1 tactical issue. Reliable mobility, steady fire rate, and balanced armor for sustained perimeter defense.',
        badges: ['100 HP', '30 MAG / 180 RES', 'BALANCED SPEED'],
        maxHealth: 100,
        magSize: 30,
        reserve: 180,
        walkSpeed: 10.8,
        sprintSpeed: 16.8,
        fireCooldown: 0.125,
        regenPerSec: 0,
        gunAccent: 0x38bdf8
    },
    medic: {
        label: 'MEDIC',
        roleTag: 'FIELD SUPPORT',
        perkTitle: 'COMBAT MEDIC LOADOUT',
        perkDesc: 'Armored trauma specialist built for endurance. Automatically regenerates 2.5 HP/sec in combat and extracts +50% extra healing from dropped medkits.',
        badges: ['150 HP', '+2.5 HP/s REGEN', '+50% MEDKIT HEAL'],
        maxHealth: 150,
        magSize: 30,
        reserve: 150,
        walkSpeed: 10.6,
        sprintSpeed: 16.5,
        fireCooldown: 0.13,
        regenPerSec: 2.5,
        gunAccent: 0x10b981
    },
    heavy: {
        label: 'HEAVY',
        roleTag: 'SUPPRESSION TANK',
        perkTitle: 'HEAVY GUNNER LOADOUT',
        perkDesc: 'Reinforced juggernaut carrying a 60-round high-capacity drum magazine and 300 reserve rounds to shred thick hordes without frequent reloads.',
        badges: ['130 HP', '60-RND DRUM', '300 RESERVE AMMO'],
        maxHealth: 130,
        magSize: 60,
        reserve: 300,
        walkSpeed: 9.6,
        sprintSpeed: 14.8,
        fireCooldown: 0.115,
        regenPerSec: 0,
        gunAccent: 0xf59e0b
    },
    recon: {
        label: 'RECON',
        roleTag: 'FLANKER / KITER',
        perkTitle: 'RECON SCOUT LOADOUT',
        perkDesc: 'Lightweight pathfinder engineered for hit-and-run kiting. Moves +22% faster and recovers stamina rapidly to outrun Jogger swarms.',
        badges: ['95 HP', '+22% MOVE SPEED', 'FAST STAMINA'],
        maxHealth: 95,
        magSize: 28,
        reserve: 168,
        walkSpeed: 13.0,
        sprintSpeed: 19.6,
        fireCooldown: 0.11,
        regenPerSec: 0,
        gunAccent: 0xa855f7
    },
    engineer: {
        label: 'ENGINEER',
        roleTag: 'RAPID ASSAULT',
        perkTitle: 'TACTICAL ENGINEER LOADOUT',
        perkDesc: 'Weapons technician with a tuned high-RPM bolt carrier, ultra-fast 0.85s reloads, and +60 bonus ammo scavenged per supply crate.',
        badges: ['110 HP', 'RAPID FIRE + 0.85s RELOAD', '+60 AMMO PICKUPS'],
        maxHealth: 110,
        magSize: 36,
        reserve: 216,
        walkSpeed: 10.8,
        sprintSpeed: 16.6,
        fireCooldown: 0.095,
        regenPerSec: 0,
        gunAccent: 0xf43f5e
    }
};

const ZOMBIE_INTEL = [
    {
        id: 'SHAMBLER',
        name: 'SHAMBLER',
        tag: 'INFECTED',
        tagClass: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/40',
        borderClass: 'border-slate-700/90',
        desc: 'Standard infected civilian. Deals 10 melee damage; aim for the head for 110 instant lethal damage.',
        stats: '1x HP • 10 DMG • ALL MAPS',
        maps: ['city', 'mall', 'forest', 'cemetery']
    },
    {
        id: 'JOGGER',
        name: 'JOGGER',
        tag: '2X SPEED',
        tagClass: 'bg-amber-500/15 text-amber-300 border-amber-500/40',
        borderClass: 'border-amber-700/60',
        desc: 'Lean sprinter that charges at 2x speed with light 8-damage claw strikes.',
        stats: '0.75x HP • 2x SPD • 8 DMG',
        maps: ['forest', 'cemetery']
    },
    {
        id: 'GUNNER',
        name: 'GUNNER',
        tag: '2X HEALTH',
        tagClass: 'bg-sky-500/15 text-sky-300 border-sky-500/40',
        borderClass: 'border-sky-700/60',
        desc: 'Armored tactical brute with 2x health, 18-damage heavy strikes, and strong knockback resistance.',
        stats: '2x HP • HEAVY ARMOR • 18 DMG',
        maps: ['city', 'mall', 'cemetery']
    },
    {
        id: 'AGGRESSION',
        name: 'AGGRESSION',
        tag: 'VOLATILE',
        tagClass: 'bg-orange-500/15 text-orange-300 border-orange-500/40',
        borderClass: 'border-orange-700/60',
        desc: 'Unstable host with glowing chest core. Detonates for 12 blast damage + 2.5s mild burn & blur.',
        stats: 'EXPLODES • 12 BLAST + 4/s DOT',
        maps: ['forest', 'cemetery']
    }
];

function renderZombieIntel(activeMapKey) {
    const grid = document.getElementById('zombie-intel-grid');
    if (!grid) return;

    grid.innerHTML = ZOMBIE_INTEL.map(z => {
        const isActiveInMap = z.maps.includes(activeMapKey);
        const statusBadge = isActiveInMap
            ? `<span class="px-1.5 py-0.5 rounded bg-red-500/20 border border-red-500/50 text-red-300 font-hud text-[8px] font-bold">ACTIVE IN SECTOR</span>`
            : `<span class="px-1.5 py-0.5 rounded bg-slate-800 border border-slate-700 text-slate-500 font-hud text-[8px] font-bold">NOT IN SECTOR</span>`;

        return `
            <div class="p-2.5 rounded-xl bg-slate-950/90 border ${isActiveInMap ? z.borderClass : 'border-slate-800/70 opacity-50'} transition">
                <div class="flex items-center justify-between gap-1 mb-1">
                    <div class="flex items-center gap-1.5">
                        <span class="font-hud text-[11px] font-bold text-white">${z.name}</span>
                        <span class="px-1.5 py-0.5 rounded border font-hud text-[8px] font-bold ${z.tagClass}">${z.tag}</span>
                    </div>
                    ${statusBadge}
                </div>
                <p class="text-[10px] text-slate-400 leading-snug mb-1.5">${z.desc}</p>
                <div class="font-hud text-[8px] tracking-wider text-slate-300">${z.stats}</div>
            </div>
        `;
    }).join('');
}

const MAP_PRESETS = {
    city: {
        chip: 'DEAD CITY',
        title: 'NEON DISTRICT',
        desc: 'Synth-pulse night streets & neon storefronts.',
        bg: 0x070b14,
        fog: 0x070b14,
        fogDensity: 0.0145,
        bodyClass: '',
        previewClass: ''
    },
    forest: {
        chip: 'DARKWOOD',
        title: 'DARKWOOD FOREST',
        desc: 'Dense pine timberland, fallen logs & campfires.',
        bg: 0x05110a,
        fog: 0x081c11,
        fogDensity: 0.0185,
        bodyClass: '',
        previewClass: 'preview-forest'
    },
    cemetery: {
        chip: 'HOLLOW GROUNDS',
        title: 'HOLLOW CEMETERY',
        desc: 'Moonlit gravestones, stone crypts & iron gates.',
        bg: 0x0b0814,
        fog: 0x130d24,
        fogDensity: 0.019,
        bodyClass: '',
        previewClass: 'preview-cemetery'
    },
    mall: {
        chip: 'STARLIGHT MALL',
        title: 'ABANDONED MALL',
        desc: 'Shattered concourse, storefronts & central fountain.',
        bg: 0x120b10,
        fog: 0x1a1017,
        fogDensity: 0.014,
        bodyClass: '',
        previewClass: 'preview-mall'
    }
};

const LEVEL_PRESETS = {
    1: { chip: 'LEVEL 01', label: 'STANDARD', desc: 'Balanced enemy strength', color: '#34d399', startWave: 1 },
    2: { chip: 'LEVEL 02', label: 'VETERAN', desc: 'Fast runners & heavier hordes', color: '#fbbf24', startWave: 3 },
    3: { chip: 'LEVEL 03', label: 'NIGHTMARE', desc: 'Armored Brutes & relentless swarms', color: '#f87171', startWave: 5 }
};

const GRAPHICS_PRESETS = {
    low: {
        pixelRatio: 1.0,
        shadows: false,
        farPlane: 165,
        dustCount: 120,
        extraLights: false,
        desc: 'Maximum FPS for mobile phones: disables shadows & reduces pixel load.'
    },
    medium: {
        pixelRatio: 1.35,
        shadows: false,
        farPlane: 220,
        dustCount: 260,
        extraLights: true,
        desc: 'Balanced resolution, dynamic flashlight, and smooth particle effects.'
    },
    high: {
        pixelRatio: 2.0,
        shadows: true,
        farPlane: 280,
        dustCount: 450,
        extraLights: true,
        desc: 'Full Retina clarity, real-time directional shadows, and dense atmosphere.'
    }
};

let scene, camera, renderer, moonLight, hemiLight;
let worldGroup = null;
let currentBuiltMap = null;
let gunGroup, muzzleFlashMesh, muzzleLight, flashlight, gunAccentMesh;
let clock = new THREE.Clock();

const isTouchDevice = window.matchMedia('(pointer: coarse)').matches || navigator.maxTouchPoints > 0;
let currentGfxQuality = isTouchDevice ? 'low' : 'medium';
let lookSensitivityScale = 1.0;
let brightnessScale = 1.0;

function applyBrightness(scale = 1.0) {
    brightnessScale = scale;
    if (renderer) {
        renderer.toneMappingExposure = 1.15 * brightnessScale;
    }
    if (hemiLight) {
        hemiLight.intensity = 0.78 * brightnessScale;
    }
    if (moonLight) {
        moonLight.intensity = 0.95 * brightnessScale;
    }
}

let gameState = 'START';
let selectedGameMode = 'coop';

const player = {
    name: 'RANGER-' + Math.floor(100 + Math.random() * 899),
    survivorClass: 'ranger',
    team: 'red', // 'red' or 'blue'
    isReady: false,
    isDead: false,
    respawnTimer: 0,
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
    flashlightOn: true,
    dotTimer: 0,
    dotDamagePerSec: 0,
    dotTickAccum: 0,
    blurTimer: 0
};

const stats = {
    wave: 1,
    kills: 0,
    score: 0,
    zombiesToSpawn: 0,
    spawnTimer: 0
};

const pvpStats = {
    myKills: 0,
    myDeaths: 0,
    redScore: 0,
    blueScore: 0
};

const keys = { w: false, a: false, s: false, d: false, space: false, shift: false };
let isMouseDown = false;
let isEditingHudLayout = false;

// World collections
const colliders = [];
const zombies = [];
const particles = [];
const shellCasings = [];
const tracers = [];
const pickups = [];
const policeLightbars = [];
const burningBarrels = [];
const extraPointLights = [];
let ambientDustPoints;

// Shared Low-Lag Geometries
const SHARED_GEO = {
    zombieLeg: new THREE.CapsuleGeometry(0.11, 0.56, 4, 8),
    zombieTorso: new THREE.CylinderGeometry(0.32, 0.27, 0.88, 10),
    zombieHead: new THREE.SphereGeometry(0.24, 10, 10),
    zombieArm: new THREE.CapsuleGeometry(0.085, 0.58, 4, 8),
    zombieEye: new THREE.SphereGeometry(0.038, 6, 6),
    bruteVest: new THREE.CylinderGeometry(0.37, 0.34, 0.72, 10),
    particleBox: new THREE.BoxGeometry(0.11, 0.11, 0.11),
    shellCyl: new THREE.CylinderGeometry(0.008, 0.008, 0.036, 6),
    pickupBox: new THREE.BoxGeometry(0.66, 0.44, 0.66)
};

// DOM Elements
const canvas = document.getElementById('game-canvas');
const hud = document.getElementById('hud');
const crosshair = document.getElementById('crosshair');
const damageVignette = document.getElementById('damage-vignette');
const sprintVignette = document.getElementById('sprint-vignette');
const blurOverlay = document.getElementById('blur-overlay');
const startScreen = document.getElementById('start-screen');
const pauseScreen = document.getElementById('pause-screen');
const gameoverScreen = document.getElementById('gameover-screen');
const settingsModal = document.getElementById('settings-modal');
const touchControls = document.getElementById('touch-controls');
const touchJoystick = document.getElementById('touch-joystick');
const touchJoystickKnob = document.getElementById('touch-joystick-knob');
const touchLookArea = document.getElementById('touch-look-area');

let moveTouchId = null;
let lookTouchId = null;
let lastLookX = 0;
let lastLookY = 0;

function addKillfeedMessage(text, colorClass = 'text-slate-200') {
    const container = document.getElementById('killfeed-container');
    if (!container) return;
    const item = document.createElement('div');
    item.className = `killfeed-item ${colorClass}`;
    item.textContent = text;
    container.appendChild(item);
    while (container.children.length > 5) {
        container.removeChild(container.firstChild);
    }
    setTimeout(() => {
        if (item.parentNode) item.remove();
    }, 4500);
}

// --- 4. WEB-ID MULTIPLAYER ENGINE (CO-OP + PVP TEAM DEATHMATCH + FFA) ---
class MultiplayerManager {
    constructor() {
        this.peer = null;
        this.myId = null;
        this.isHost = true;
        this.hostConn = null;
        this.clientConns = new Map();
        this.remotePlayers = new Map();
        this.syncAccumulator = 0;
        this.zombieSyncAccumulator = 0;
        this.nextZombieId = 1;
    }

    init() {
        if (typeof window.Peer === 'undefined') {
            this.setStatus('OFFLINE (NO PEERJS)', 'text-red-400');
            this.renderLobbyRoster();
            return;
        }
        const shortId = 'DC-' + Math.floor(1000 + Math.random() * 9000);
        this.peer = new window.Peer(shortId, { debug: 0 });

        this.peer.on('open', (id) => {
            this.myId = id;
            const idInput = document.getElementById('my-peer-id');
            const pauseId = document.getElementById('pause-peer-id');
            if (idInput) idInput.value = id;
            if (pauseId) pauseId.textContent = id;
            this.setStatus('ONLINE • READY', 'text-emerald-400');
            this.renderLobbyRoster();
        });

        this.peer.on('connection', (conn) => {
            if (!this.isHost) {
                conn.close();
                return;
            }
            this.setupConnection(conn, true);
        });

        this.peer.on('error', (err) => {
            this.setStatus('ID ERROR: ' + err.type.toUpperCase(), 'text-amber-400');
        });

        this.renderLobbyRoster();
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
            document.getElementById('mp-mode-text').textContent = 'CONNECTED TO HOST (' + cleanId + ')';
            showFloatingFeedback('JOINED LOBBY ' + cleanId, 'text-cyan-400');
        });

        conn.on('error', () => {
            this.setStatus('FAILED TO JOIN', 'text-red-400');
        });
    }

    getHelloPayload() {
        return {
            type: 'hello',
            peerId: this.myId,
            name: player.name,
            survivorClass: player.survivorClass,
            team: player.team,
            isReady: player.isReady,
            gameMode: selectedGameMode,
            map: document.getElementById('map-select')?.value || 'city',
            level: document.getElementById('level-select')?.value || '1',
            inMatch: gameState === 'PLAYING'
        };
    }

    setupConnection(conn, incomingFromClient) {
        if (incomingFromClient) {
            this.clientConns.set(conn.peer, conn);
            document.getElementById('mp-mode-text').textContent = 'HOSTING LOBBY • ' + (this.clientConns.size + 1) + ' PLAYERS';
        }

        conn.on('data', (msg) => this.handleMessage(conn.peer, msg));

        conn.on('close', () => {
            this.clientConns.delete(conn.peer);
            if (this.hostConn === conn) {
                this.hostConn = null;
                this.isHost = true;
                this.setStatus('HOST DISCONNECTED', 'text-red-400');
                document.getElementById('mp-mode-text').textContent = 'HOSTING LOBBY • WAITING FOR PLAYERS';
            }
            this.removeRemotePlayer(conn.peer);
            this.updateSquadUI();
            this.renderLobbyRoster();
        });

        this.sendToConn(conn, this.getHelloPayload());
        this.updateSquadUI();
        this.renderLobbyRoster();
    }

    sendToConn(conn, payload) {
        if (conn && conn.open) conn.send(payload);
    }

    broadcast(payload, excludePeerId = null) {
        if (this.isHost) {
            this.clientConns.forEach((conn, peerId) => {
                if (peerId !== excludePeerId) this.sendToConn(conn, payload);
            });
        } else if (this.hostConn) {
            this.sendToConn(this.hostConn, payload);
        }
    }

    broadcastLobbyUpdate() {
        this.renderLobbyRoster();
        if (this.remotePlayers.size > 0 || !this.isHost) {
            this.broadcast(this.getHelloPayload());
        }
    }

    handleMessage(senderId, msg) {
        if (!msg || !msg.type) return;

        switch (msg.type) {
            case 'hello': {
                const pid = msg.peerId || senderId;
                if (pid === this.myId) return;

                const rp = this.ensureRemotePlayer(
                    pid,
                    msg.name || 'OPERATIVE',
                    msg.survivorClass || 'ranger',
                    msg.team || 'blue',
                    !!msg.isReady
                );
                this.updateRemotePlayerAppearance(rp, msg.name, msg.survivorClass, msg.team, !!msg.isReady);

                if (!this.isHost) {
                    if (msg.gameMode && msg.gameMode !== selectedGameMode) {
                        selectGameMode(msg.gameMode, true);
                    }
                    if (msg.map) {
                        const mapSel = document.getElementById('map-select');
                        const lvlSel = document.getElementById('level-select');
                        if (mapSel) mapSel.value = msg.map;
                        if (lvlSel && msg.level) lvlSel.value = msg.level;
                        applyDeploymentPreview();
                    }
                    if (msg.inMatch && gameState === 'START') {
                        requestPlay(true);
                    }
                } else {
                    // Host relays updated player info to all other connected clients
                    this.broadcast({ ...msg, peerId: pid }, senderId);
                }

                this.updateSquadUI();
                this.renderLobbyRoster();
                break;
            }
            case 'start_match': {
                if (!this.isHost) {
                    if (msg.gameMode) selectGameMode(msg.gameMode, true);
                    if (msg.map) {
                        const mapSel = document.getElementById('map-select');
                        const lvlSel = document.getElementById('level-select');
                        if (mapSel) mapSel.value = msg.map;
                        if (lvlSel && msg.level) lvlSel.value = msg.level;
                    }
                    requestPlay(true);
                }
                break;
            }
            case 'state': {
                const rp = this.ensureRemotePlayer(senderId, msg.name, msg.survivorClass, msg.team || 'blue');
                if (rp.team !== msg.team || rp.name !== msg.name) {
                    this.updateRemotePlayerAppearance(rp, msg.name, msg.survivorClass, msg.team, rp.isReady);
                }
                rp.targetPos.set(msg.x, msg.y, msg.z);
                rp.targetYaw = msg.yaw;
                rp.spotlight.visible = !!msg.flashlightOn;
                rp.isMoving = !!msg.isMoving;
                rp.group.visible = !msg.isDead;
                if (this.isHost) {
                    this.broadcast({ ...msg, type: 'relayed_state', relayFrom: senderId }, senderId);
                }
                break;
            }
            case 'relayed_state': {
                if (msg.relayFrom && msg.relayFrom !== this.myId) {
                    const rp = this.ensureRemotePlayer(msg.relayFrom, msg.name, msg.survivorClass, msg.team || 'blue');
                    if (rp.team !== msg.team || rp.name !== msg.name) {
                        this.updateRemotePlayerAppearance(rp, msg.name, msg.survivorClass, msg.team, rp.isReady);
                    }
                    rp.targetPos.set(msg.x, msg.y, msg.z);
                    rp.targetYaw = msg.yaw;
                    rp.spotlight.visible = !!msg.flashlightOn;
                    rp.isMoving = !!msg.isMoving;
                    rp.group.visible = !msg.isDead;
                }
                break;
            }
            case 'shoot': {
                const start = new THREE.Vector3(msg.sx, msg.sy, msg.sz);
                const end = new THREE.Vector3(msg.ex, msg.ey, msg.ez);
                spawnBulletTracer(start, end, msg.team === 'red' ? 0xf43f5e : msg.team === 'blue' ? 0x38bdf8 : 0xfef08a);
                if (start.distanceTo(player.position) < 42) sound.playGunshot(0.45);
                if (this.isHost) this.broadcast(msg, senderId);
                break;
            }
            case 'pvp_hit': {
                if (msg.targetPeerId === this.myId) {
                    if (selectedGameMode === 'tdm' && msg.attackerTeam === player.team) return;
                    applyPvPDamageToLocalPlayer(msg.damage, msg.attackerName, msg.attackerId, msg.attackerTeam, msg.isHead);
                } else if (this.isHost) {
                    this.broadcast(msg, senderId);
                }
                break;
            }
            case 'pvp_kill': {
                handlePvPKillEvent(msg);
                if (this.isHost) this.broadcast(msg, senderId);
                break;
            }
            case 'hit_zombie': {
                if (this.isHost) {
                    const zObj = zombies.find(z => z.id === msg.zombieId);
                    if (zObj && zObj.hp > 0) {
                        zObj.hp -= msg.damage;
                        zObj.hitFlashTimer = 0.12;
                        if (zObj.hp <= 0) killZombie(zObj, msg.isHead, false);
                    }
                }
                break;
            }
            case 'world_sync': {
                if (!this.isHost) this.applyWorldSync(msg);
                break;
            }
        }
    }

    getPlayerBadgeHex(team) {
        if (selectedGameMode === 'tdm') {
            return team === 'red' ? '#f43f5e' : '#38bdf8';
        }
        if (selectedGameMode === 'ffa') {
            return '#fb7185';
        }
        return '#34d399';
    }

    getPlayerArmorHex(team, survivorClass) {
        if (selectedGameMode === 'tdm') {
            return team === 'red' ? 0xe11d48 : 0x0284c7;
        }
        if (selectedGameMode === 'ffa') {
            return 0xd97706;
        }
        const cls = CHARACTER_CLASSES[survivorClass] || CHARACTER_CLASSES.ranger;
        return cls.gunAccent;
    }

    ensureRemotePlayer(peerId, name = 'OPERATIVE', survivorClass = 'ranger', team = 'blue', isReady = false) {
        if (this.remotePlayers.has(peerId)) return this.remotePlayers.get(peerId);

        const group = new THREE.Group();
        const armorMat = new THREE.MeshLambertMaterial({ color: this.getPlayerArmorHex(team, survivorClass) });
        const darkMat = new THREE.MeshLambertMaterial({ color: 0x1e293b });
        const visorMat = new THREE.MeshBasicMaterial({ color: team === 'red' ? 0xfda4af : 0x7dd3fc });

        const leftLeg = new THREE.Mesh(SHARED_GEO.zombieLeg, darkMat);
        leftLeg.position.set(-0.16, 0.41, 0);
        group.add(leftLeg);

        const rightLeg = new THREE.Mesh(SHARED_GEO.zombieLeg, darkMat);
        rightLeg.position.set(0.16, 0.41, 0);
        group.add(rightLeg);

        const torso = new THREE.Mesh(SHARED_GEO.zombieTorso, armorMat);
        torso.position.set(0, 1.26, 0);
        group.add(torso);

        const head = new THREE.Mesh(SHARED_GEO.zombieHead, darkMat);
        head.position.set(0, 1.94, 0);
        group.add(head);

        const visor = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.1, 0.06), visorMat);
        visor.position.set(0, 1.95, -0.22);
        group.add(visor);

        const rifle = new THREE.Mesh(
            new THREE.BoxGeometry(0.08, 0.12, 0.7),
            new THREE.MeshLambertMaterial({ color: 0x0f172a })
        );
        rifle.position.set(0.32, 1.32, -0.35);
        group.add(rifle);

        const spotlight = new THREE.SpotLight(0xe0f2fe, 2.2, 28, Math.PI / 6, 0.5, 1.2);
        spotlight.position.set(0.32, 1.35, -0.6);
        spotlight.target.position.set(0.32, 1.1, -12);
        group.add(spotlight);
        group.add(spotlight.target);

        const labelText = selectedGameMode === 'tdm' ? `[${team.toUpperCase()}] ${name}` : name;
        const spriteMat = new THREE.SpriteMaterial({
            map: TextureFactory.createNameplateTexture(labelText, this.getPlayerBadgeHex(team)),
            transparent: true
        });
        const nameSprite = new THREE.Sprite(spriteMat);
        nameSprite.position.set(0, 2.48, 0);
        nameSprite.scale.set(1.85, 0.45, 1);
        group.add(nameSprite);

        group.position.set(0, 0, 8);
        scene.add(group);

        const rp = {
            peerId,
            name,
            survivorClass,
            team,
            isReady,
            group,
            torso,
            head,
            visor,
            nameSprite,
            leftLeg,
            rightLeg,
            spotlight,
            targetPos: new THREE.Vector3(0, PLAYER_HEIGHT, 8),
            targetYaw: 0,
            walkPhase: 0,
            isMoving: false
        };

        // Tag meshes for PvP bullet raycasting
        [torso, head, leftLeg, rightLeg].forEach(mesh => {
            mesh.userData = {
                isRemotePlayer: true,
                isHead: mesh === head,
                remotePlayer: rp
            };
        });

        this.remotePlayers.set(peerId, rp);
        return rp;
    }

    updateRemotePlayerAppearance(rp, name, survivorClass, team, isReady) {
        if (!rp) return;
        rp.name = name || rp.name;
        rp.survivorClass = survivorClass || rp.survivorClass;
        rp.team = team || rp.team;
        rp.isReady = isReady;

        rp.torso.material.color.setHex(this.getPlayerArmorHex(rp.team, rp.survivorClass));
        rp.visor.material.color.setHex(rp.team === 'red' ? 0xfda4af : 0x7dd3fc);

        const labelText = selectedGameMode === 'tdm' ? `[${rp.team.toUpperCase()}] ${rp.name}` : rp.name;
        if (rp.nameSprite.material.map) rp.nameSprite.material.map.dispose();
        rp.nameSprite.material.map = TextureFactory.createNameplateTexture(labelText, this.getPlayerBadgeHex(rp.team));
        rp.nameSprite.material.needsUpdate = true;
    }

    refreshAllRemoteAppearances() {
        this.remotePlayers.forEach(rp => {
            this.updateRemotePlayerAppearance(rp, rp.name, rp.survivorClass, rp.team, rp.isReady);
        });
    }

    removeRemotePlayer(peerId) {
        const rp = this.remotePlayers.get(peerId);
        if (rp) {
            scene.remove(rp.group);
            this.remotePlayers.delete(peerId);
        }
    }

    renderLobbyRoster() {
        const list = document.getElementById('lobby-roster-list');
        if (!list) return;

        const entries = [
            {
                id: this.myId || 'YOU',
                name: (document.getElementById('player-name-input')?.value.trim() || player.name).toUpperCase(),
                team: player.team,
                cls: (document.getElementById('character-select')?.value || player.survivorClass).toUpperCase(),
                isReady: player.isReady,
                isSelf: true
            }
        ];

        this.remotePlayers.forEach(rp => {
            entries.push({
                id: rp.peerId,
                name: rp.name,
                team: rp.team,
                cls: rp.survivorClass.toUpperCase(),
                isReady: rp.isReady,
                isSelf: false
            });
        });

        list.innerHTML = entries.map(p => {
            const teamTag = selectedGameMode === 'tdm'
                ? (p.team === 'red'
                    ? `<span class="px-1.5 py-0.5 rounded bg-rose-500/20 border border-rose-500/60 text-rose-300 font-hud text-[8px] font-black">RED TEAM</span>`
                    : `<span class="px-1.5 py-0.5 rounded bg-sky-500/20 border border-sky-500/60 text-sky-300 font-hud text-[8px] font-black">BLUE TEAM</span>`)
                : `<span class="px-1.5 py-0.5 rounded bg-slate-800 border border-slate-700 text-slate-300 font-hud text-[8px]">${p.cls}</span>`;

            const readyHtml = p.isReady
                ? `<span class="text-emerald-400 font-hud text-[8px] font-black">READY</span>`
                : `<span class="ready-state">STANDBY</span>`;

            return `
                <div class="lobby-roster-item">
                    <div class="flex items-center gap-2 min-w-0">
                        ${teamTag}
                        <span class="truncate font-bold text-slate-100">${p.name} ${p.isSelf ? '(YOU)' : ''}</span>
                    </div>
                    <div class="flex items-center gap-2 shrink-0">
                        <span class="text-[9px] text-slate-500 font-hud">${p.cls}</span>
                        ${readyHtml}
                    </div>
                </div>
            `;
        }).join('');
    }

    updateSquadUI() {
        const count = this.remotePlayers.size;
        const hudSquad = document.getElementById('hud-squad-count');
        const hudSquadLabel = document.getElementById('hud-squad-label');
        if (selectedGameMode === 'tdm') {
            if (hudSquadLabel) hudSquadLabel.textContent = 'Team';
            if (hudSquad) {
                hudSquad.textContent = player.team.toUpperCase();
                hudSquad.className = player.team === 'red'
                    ? 'font-hud text-xs sm:text-sm font-bold text-rose-400 mt-1'
                    : 'font-hud text-xs sm:text-sm font-bold text-sky-400 mt-1';
            }
        } else {
            if (hudSquadLabel) hudSquadLabel.textContent = selectedGameMode === 'ffa' ? 'Players' : 'Squad';
            if (hudSquad) {
                hudSquad.textContent = count + 1;
                hudSquad.className = 'font-hud text-xs sm:text-sm font-bold text-emerald-300 mt-1';
            }
        }
    }

    applyWorldSync(msg) {
        if (selectedGameMode !== 'coop') return;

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
            if (!zObj) zObj = createZombie(zd.x, zd.z, stats.wave, zd.archetype, zd.id);
            zObj.netTargetPos = new THREE.Vector3(zd.x, 0, zd.z);
            zObj.netTargetRot = zd.rot;
            zObj.hp = zd.hp;
        }

        for (let i = zombies.length - 1; i >= 0; i--) {
            if (!incomingIds.has(zombies[i].id)) {
                spawnImpactParticles(zombies[i].mesh.position.clone().add(new THREE.Vector3(0, 1.2, 0)), 0x991b1b, 10);
                scene.remove(zombies[i].mesh);
                zombies.splice(i, 1);
            }
        }
        updateHUD();
    }

    update(dt, isMoving) {
        this.remotePlayers.forEach((rp) => {
            const positionAlpha = smoothAlpha(14, dt);
            rp.group.position.x = THREE.MathUtils.lerp(rp.group.position.x, rp.targetPos.x, positionAlpha);
            rp.group.position.y = THREE.MathUtils.lerp(rp.group.position.y, Math.max(0, rp.targetPos.y - PLAYER_HEIGHT), positionAlpha);
            rp.group.position.z = THREE.MathUtils.lerp(rp.group.position.z, rp.targetPos.z, positionAlpha);
            rp.group.rotation.y = smoothAngle(rp.group.rotation.y, rp.targetYaw, 14, dt);

            if (rp.isMoving) {
                rp.walkPhase += dt * 12;
                rp.leftLeg.rotation.x = Math.sin(rp.walkPhase) * 0.55;
                rp.rightLeg.rotation.x = -Math.sin(rp.walkPhase) * 0.55;
            } else {
                const legAlpha = smoothAlpha(10, dt);
                rp.leftLeg.rotation.x = THREE.MathUtils.lerp(rp.leftLeg.rotation.x, 0, legAlpha);
                rp.rightLeg.rotation.x = THREE.MathUtils.lerp(rp.rightLeg.rotation.x, 0, legAlpha);
            }
        });

        if (this.remotePlayers.size === 0) return;

        this.syncAccumulator += dt;
        if (this.syncAccumulator >= 0.05) {
            this.syncAccumulator = 0;
            this.broadcast({
                type: 'state',
                name: player.name,
                survivorClass: player.survivorClass,
                team: player.team,
                isDead: player.isDead,
                x: Number(player.position.x.toFixed(2)),
                y: Number(player.position.y.toFixed(2)),
                z: Number(player.position.z.toFixed(2)),
                yaw: Number(player.yaw.toFixed(3)),
                flashlightOn: player.flashlightOn,
                isMoving
            });
        }

        if (this.isHost && selectedGameMode === 'coop') {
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
                this.broadcast({ type: 'world_sync', wave: stats.wave, zombies: zList });
            }
        }
    }
}

const mp = new MultiplayerManager();

// --- 5. SCENE, GRAPHICS QUALITY & MULTI-MAP 3D WORLD BUILDERS ---
function applyGraphicsQuality(qualityKey) {
    currentGfxQuality = qualityKey;
    const cfg = GRAPHICS_PRESETS[qualityKey] || GRAPHICS_PRESETS.medium;

    if (renderer) {
        renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, cfg.pixelRatio));
        renderer.shadowMap.enabled = cfg.shadows;
        renderer.shadowMap.needsUpdate = true;
    }
    if (moonLight) {
        moonLight.castShadow = cfg.shadows;
    }
    if (camera) {
        camera.far = cfg.farPlane;
        camera.updateProjectionMatrix();
    }
    extraPointLights.forEach(l => { l.visible = cfg.extraLights; });
    if (ambientDustPoints) {
        ambientDustPoints.geometry.setDrawRange(0, cfg.dustCount);
    }

    document.querySelectorAll('.gfx-btn').forEach(btn => {
        const active = btn.dataset.gfx === qualityKey;
        btn.className = active
            ? 'gfx-btn py-2.5 px-2 rounded-xl border border-amber-500 bg-amber-500/15 text-amber-300 font-hud text-xs font-bold cursor-pointer transition'
            : 'gfx-btn py-2.5 px-2 rounded-xl border border-slate-700 bg-slate-950 text-slate-300 font-hud text-xs font-bold cursor-pointer transition';
    });
    const descEl = document.getElementById('gfx-desc');
    if (descEl) descEl.textContent = cfg.desc;
}

function initThree() {
    scene = new THREE.Scene();
    scene.background = new THREE.Color(0x070b14);
    scene.fog = new THREE.FogExp2(0x070b14, 0.0145);

    camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 220);
    camera.rotation.order = 'YXZ';

    renderer = new THREE.WebGLRenderer({
        canvas,
        antialias: !isTouchDevice,
        powerPreference: 'high-performance'
    });
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.shadowMap.type = THREE.BasicShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15 * brightnessScale;

    hemiLight = new THREE.HemisphereLight(0x6488ea, 0x18181b, 0.78 * brightnessScale);
    scene.add(hemiLight);

    moonLight = new THREE.DirectionalLight(0x93c5fd, 0.95 * brightnessScale);
    moonLight.position.set(50, 95, 40);
    moonLight.shadow.mapSize.width = 1024;
    moonLight.shadow.mapSize.height = 1024;
    moonLight.shadow.camera.near = 10;
    moonLight.shadow.camera.far = 220;
    const d = 80;
    moonLight.shadow.camera.left = -d;
    moonLight.shadow.camera.right = d;
    moonLight.shadow.camera.top = d;
    moonLight.shadow.camera.bottom = -d;
    scene.add(moonLight);

    worldGroup = new THREE.Group();
    scene.add(worldGroup);

    buildNightSkyAndMoon();
    buildMapEnvironment('city');
    buildAmbientDustParticles();
    buildFirstPersonTacticalRifle();
    scene.add(camera);

    applyGraphicsQuality(currentGfxQuality);
}

function buildNightSkyAndMoon() {
    const moonMesh = new THREE.Mesh(
        new THREE.SphereGeometry(7, 16, 16),
        new THREE.MeshBasicMaterial({ color: 0xe0f2fe, fog: false })
    );
    moonMesh.position.set(100, 140, -120);
    scene.add(moonMesh);

    const starGeo = new THREE.BufferGeometry();
    const starCount = 450;
    const starPositions = new Float32Array(starCount * 3);
    for (let i = 0; i < starCount; i++) {
        const theta = Math.random() * Math.PI * 2;
        const phi = Math.random() * Math.PI * 0.46;
        const r = 195;
        starPositions[i * 3] = r * Math.sin(phi) * Math.cos(theta);
        starPositions[i * 3 + 1] = r * Math.cos(phi) + 15;
        starPositions[i * 3 + 2] = r * Math.sin(phi) * Math.sin(theta);
    }
    starGeo.setAttribute('position', new THREE.BufferAttribute(starPositions, 3));
    scene.add(new THREE.Points(starGeo, new THREE.PointsMaterial({ color: 0xe2e8f0, size: 0.95, fog: false })));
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
        size: 0.16,
        transparent: true,
        opacity: 0.5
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

function clearMapEnvironment() {
    if (!worldGroup) return;
    while (worldGroup.children.length > 0) {
        worldGroup.remove(worldGroup.children[0]);
    }
    colliders.length = 0;
    policeLightbars.length = 0;
    burningBarrels.length = 0;
    extraPointLights.length = 0;
}

function buildPerimeterWalls(wallColor = 0x1e293b, wallH = 15) {
    const wallMat = new THREE.MeshLambertMaterial({ color: wallColor });
    const boundary = CITY_SIZE / 2;
    const wallThick = 4;

    [
        { x: 0, z: -boundary, w: CITY_SIZE + wallThick, d: wallThick },
        { x: 0, z: boundary, w: CITY_SIZE + wallThick, d: wallThick },
        { x: -boundary, z: 0, w: wallThick, d: CITY_SIZE },
        { x: boundary, z: 0, w: wallThick, d: CITY_SIZE }
    ].forEach(w => {
        const mesh = new THREE.Mesh(new THREE.BoxGeometry(w.w, wallH, w.d), wallMat);
        mesh.position.set(w.x, wallH / 2, w.z);
        worldGroup.add(mesh);
        addStaticBoxCollider(w.x, w.z, w.w, w.d, wallH);
    });
}

function buildMapEnvironment(mapKey = 'city') {
    currentBuiltMap = mapKey;
    clearMapEnvironment();

    if (mapKey === 'forest') {
        buildForestEnvironment();
    } else if (mapKey === 'cemetery') {
        buildCemeteryEnvironment();
    } else if (mapKey === 'mall') {
        buildMallEnvironment();
    } else {
        buildCityEnvironment();
    }

    const cfg = GRAPHICS_PRESETS[currentGfxQuality] || GRAPHICS_PRESETS.medium;
    extraPointLights.forEach(l => { l.visible = cfg.extraLights; });
}

// --- MAP 1: NEON DISTRICT ---
function buildCityEnvironment() {
    const ground = new THREE.Mesh(
        new THREE.PlaneGeometry(CITY_SIZE * 2, CITY_SIZE * 2),
        TextureFactory.createAsphaltMaterial()
    );
    ground.rotation.x = -Math.PI / 2;
    ground.receiveShadow = true;
    worldGroup.add(ground);

    buildPerimeterWalls(0x1e293b, 15);

    const blockCenters = [-60, -30, 0, 30, 60];
    const palette = ['#1e293b', '#27272a', '#1f2430', '#2d2424', '#172033'];

    const buildingMats = palette.map(hex => TextureFactory.createBuildingMaterial(hex, 0.36));
    const sidewalkMat = new THREE.MeshLambertMaterial({ color: 0x334155 });
    const trimMat = new THREE.MeshLambertMaterial({ color: 0x0f172a });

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
                    new THREE.CylinderGeometry(3.4, 3.8, 0.7, 16),
                    new THREE.MeshLambertMaterial({ color: 0x475569 })
                );
                base.position.set(0, 0.35, 0);
                worldGroup.add(base);

                const obelisk = new THREE.Mesh(new THREE.BoxGeometry(1.2, 4.2, 1.2), trimMat);
                obelisk.position.set(0, 2.6, 0);
                worldGroup.add(obelisk);

                addStaticBoxCollider(0, 0, 5.6, 5.6, 4.5);
                return;
            }

            const pad = new THREE.Mesh(new THREE.BoxGeometry(20.4, 0.26, 20.4), sidewalkMat);
            pad.position.set(bx, 0.13, bz);
            worldGroup.add(pad);

            const bWidth = 14.5 + Math.random() * 3.0;
            const bDepth = 14.5 + Math.random() * 3.0;
            const bHeight = 16 + Math.random() * 28;
            const mat = buildingMats[Math.floor(Math.random() * buildingMats.length)];

            const building = new THREE.Mesh(new THREE.BoxGeometry(bWidth, bHeight, bDepth), mat);
            building.position.set(bx, bHeight / 2 + 0.26, bz);
            building.castShadow = true;
            building.receiveShadow = true;
            worldGroup.add(building);

            const roofTrim = new THREE.Mesh(new THREE.BoxGeometry(bWidth + 0.5, 0.7, bDepth + 0.5), trimMat);
            roofTrim.position.set(bx, bHeight + 0.6, bz);
            worldGroup.add(roofTrim);

            const signCfg = neonSigns.find(s => s.bx === bx && s.bz === bz);
            if (signCfg) {
                const signTex = TextureFactory.createNeonSignTexture(signCfg.text, signCfg.bg, signCfg.glow);
                const signMesh = new THREE.Mesh(
                    new THREE.BoxGeometry(6.4, 1.6, 0.35),
                    new THREE.MeshBasicMaterial({ map: signTex })
                );
                const dirZ = bz < 0 ? 1 : -1;
                signMesh.position.set(bx, 4.4, bz + dirZ * (bDepth / 2 + 0.25));
                worldGroup.add(signMesh);

                const neonLight = new THREE.PointLight(signCfg.light, 2.0, 20, 1.5);
                neonLight.position.set(bx, 4.2, bz + dirZ * (bDepth / 2 + 2.2));
                worldGroup.add(neonLight);
                extraPointLights.push(neonLight);
            }

            addStaticBoxCollider(bx, bz, bWidth, bDepth, bHeight + 1);
        });
    });

    const streetCoords = [-45, -15, 15, 45];
    streetCoords.forEach((sx, i) => {
        streetCoords.forEach((sz, j) => {
            if ((i + j) % 2 === 0) createStreetLamp(sx + 4.5, sz + 4.5);
        });
    });

    createPoliceCruiser(-15, 10, 0.12);
    createPoliceCruiser(15, -11, -0.25);
    createSedan(10, 15, 1.48, 0x991b1b);
    createSedan(-11, -15, 1.65, 0x1e3a8a);
    createDeliveryVan(30, 15, 0.35);
    createSedan(-30, -15, -0.2, 0xb45309);

    [
        { x: -6, z: 15, rot: 0 },
        { x: 6, z: -15, rot: 0 },
        { x: 15, z: 6, rot: Math.PI / 2 },
        { x: -15, z: -6, rot: Math.PI / 2 }
    ].forEach(b => createJerseyBarrier(b.x, b.z, b.rot));

    createDumpster(-20.5, 22, 0);
    createDumpster(20.5, -22, Math.PI);

    createBurningBarrel(-11, 11);
    createBurningBarrel(12, -12);
    createBurningBarrel(-22, -19);
    createBurningBarrel(21, 20);
}

// --- MAP 2: DARKWOOD FOREST ---
function buildForestEnvironment() {
    const ground = new THREE.Mesh(
        new THREE.PlaneGeometry(CITY_SIZE * 2, CITY_SIZE * 2),
        new THREE.MeshLambertMaterial({ color: 0x142618 })
    );
    ground.rotation.x = -Math.PI / 2;
    ground.receiveShadow = true;
    worldGroup.add(ground);

    const pathMat = new THREE.MeshLambertMaterial({ color: 0x2b2118 });
    const pathNS = new THREE.Mesh(new THREE.PlaneGeometry(10, CITY_SIZE), pathMat);
    pathNS.rotation.x = -Math.PI / 2;
    pathNS.position.y = 0.02;
    worldGroup.add(pathNS);

    const pathEW = new THREE.Mesh(new THREE.PlaneGeometry(CITY_SIZE, 10), pathMat);
    pathEW.rotation.x = -Math.PI / 2;
    pathEW.position.y = 0.02;
    worldGroup.add(pathEW);

    buildPerimeterWalls(0x0f1f14, 14);

    const cabinMat = new THREE.MeshLambertMaterial({ color: 0x452b18 });
    const roofMat = new THREE.MeshLambertMaterial({ color: 0x1e293b });
    const cabin = new THREE.Mesh(new THREE.BoxGeometry(9, 4.4, 7), cabinMat);
    cabin.position.set(-18, 2.2, -18);
    worldGroup.add(cabin);
    const cabinRoof = new THREE.Mesh(new THREE.ConeGeometry(6.8, 2.6, 4), roofMat);
    cabinRoof.position.set(-18, 5.7, -18);
    cabinRoof.rotation.y = Math.PI / 4;
    worldGroup.add(cabinRoof);
    addStaticBoxCollider(-18, -18, 9, 7, 5);

    createBurningBarrel(-7, 7);
    createBurningBarrel(9, -8);
    createBurningBarrel(-24, 16);
    createBurningBarrel(24, -22);

    const trunkMat = new THREE.MeshLambertMaterial({ color: 0x3b2314 });
    const foliageMat1 = new THREE.MeshLambertMaterial({ color: 0x13381e });
    const foliageMat2 = new THREE.MeshLambertMaterial({ color: 0x1a4726 });
    const rockMat = new THREE.MeshLambertMaterial({ color: 0x334155 });

    const trunkGeo = new THREE.CylinderGeometry(0.32, 0.48, 4.2, 7);
    const cone1Geo = new THREE.ConeGeometry(2.3, 4.5, 7);
    const cone2Geo = new THREE.ConeGeometry(1.75, 3.8, 7);

    for (let i = 0; i < 115; i++) {
        const tx = (Math.random() - 0.5) * 142;
        const tz = (Math.random() - 0.5) * 142;

        if (Math.hypot(tx, tz - 8) < 11) continue;
        if (Math.abs(tx) < 5.5 || Math.abs(tz) < 5.5) continue;
        if (Math.hypot(tx + 18, tz + 18) < 8) continue;

        const tree = new THREE.Group();
        const scale = 0.85 + Math.random() * 0.55;
        tree.position.set(tx, 0, tz);
        tree.scale.set(scale, scale, scale);

        const trunk = new THREE.Mesh(trunkGeo, trunkMat);
        trunk.position.y = 2.1;
        tree.add(trunk);

        const c1 = new THREE.Mesh(cone1Geo, i % 2 === 0 ? foliageMat1 : foliageMat2);
        c1.position.y = 5.0;
        tree.add(c1);

        const c2 = new THREE.Mesh(cone2Geo, foliageMat2);
        c2.position.y = 7.2;
        tree.add(c2);

        worldGroup.add(tree);
        addStaticBoxCollider(tx, tz, 1.1 * scale, 1.1 * scale, 8 * scale);
    }

    for (let i = 0; i < 24; i++) {
        const rx = (Math.random() - 0.5) * 130;
        const rz = (Math.random() - 0.5) * 130;
        if (Math.hypot(rx, rz - 8) < 10) continue;

        const rock = new THREE.Mesh(new THREE.DodecahedronGeometry(1.35, 0), rockMat);
        rock.position.set(rx, 0.8, rz);
        rock.rotation.set(Math.random(), Math.random(), 0);
        worldGroup.add(rock);
        addStaticBoxCollider(rx, rz, 2.2, 2.2, 1.8);
    }
}

// --- MAP 3: HOLLOW CEMETERY ---
function buildCemeteryEnvironment() {
    const ground = new THREE.Mesh(
        new THREE.PlaneGeometry(CITY_SIZE * 2, CITY_SIZE * 2),
        new THREE.MeshLambertMaterial({ color: 0x161a1d })
    );
    ground.rotation.x = -Math.PI / 2;
    ground.receiveShadow = true;
    worldGroup.add(ground);

    const aisleMat = new THREE.MeshLambertMaterial({ color: 0x2d3238 });
    const aisle = new THREE.Mesh(new THREE.PlaneGeometry(8, CITY_SIZE), aisleMat);
    aisle.rotation.x = -Math.PI / 2;
    aisle.position.y = 0.02;
    worldGroup.add(aisle);

    buildPerimeterWalls(0x1e1b2e, 12);

    const stoneMat = new THREE.MeshLambertMaterial({ color: 0x3f3f46 });
    const darkRoofMat = new THREE.MeshLambertMaterial({ color: 0x18181b });

    const chapel = new THREE.Mesh(new THREE.BoxGeometry(11, 7.5, 14), stoneMat);
    chapel.position.set(0, 3.75, -24);
    worldGroup.add(chapel);

    const spire = new THREE.Mesh(new THREE.ConeGeometry(3.2, 7.5, 4), darkRoofMat);
    spire.position.set(0, 11.2, -24);
    spire.rotation.y = Math.PI / 4;
    worldGroup.add(spire);
    addStaticBoxCollider(0, -24, 11, 14, 12);

    [-35, -15, 5, 25, 45].forEach(lz => {
        [-5.2, 5.2].forEach(lx => {
            const pillar = new THREE.Mesh(new THREE.BoxGeometry(0.65, 2.6, 0.65), stoneMat);
            pillar.position.set(lx, 1.3, lz);
            worldGroup.add(pillar);

            const orb = new THREE.Mesh(
                new THREE.SphereGeometry(0.24, 8, 8),
                new THREE.MeshBasicMaterial({ color: 0xc084fc })
            );
            orb.position.set(lx, 2.85, lz);
            worldGroup.add(orb);

            const light = new THREE.PointLight(0xa855f7, 1.5, 16, 1.6);
            light.position.set(lx, 3.1, lz);
            worldGroup.add(light);
            extraPointLights.push(light);

            addStaticBoxCollider(lx, lz, 0.8, 0.8, 3);
        });
    });

    [[-34, -20], [34, -20], [-34, 22], [34, 22]].forEach(([cx, cz]) => {
        const crypt = new THREE.Mesh(new THREE.BoxGeometry(7.5, 4.5, 8.5), stoneMat);
        crypt.position.set(cx, 2.25, cz);
        worldGroup.add(crypt);
        const roof = new THREE.Mesh(new THREE.ConeGeometry(5.8, 2.2, 4), darkRoofMat);
        roof.position.set(cx, 5.6, cz);
        roof.rotation.y = Math.PI / 4;
        worldGroup.add(roof);
        addStaticBoxCollider(cx, cz, 7.5, 8.5, 6);
    });

    const graveGeo = new THREE.BoxGeometry(1.1, 1.55, 0.35);
    for (let gx = -56; gx <= 56; gx += 7.5) {
        for (let gz = -56; gz <= 56; gz += 8) {
            if (Math.abs(gx) < 8) continue;
            if (Math.hypot(gx, gz + 24) < 12) continue;
            if (Math.abs(Math.abs(gx) - 34) < 7 && Math.abs(Math.abs(gz) - 21) < 7) continue;

            const stone = new THREE.Mesh(graveGeo, stoneMat);
            stone.position.set(gx + (Math.random() - 0.5) * 1.2, 0.77, gz + (Math.random() - 0.5) * 1.2);
            stone.rotation.z = (Math.random() - 0.5) * 0.18;
            worldGroup.add(stone);
            addStaticBoxCollider(stone.position.x, stone.position.z, 1.2, 0.6, 1.6);
        }
    }
}

// --- MAP 4: ABANDONED MALL ---
function buildMallEnvironment() {
    const floor = new THREE.Mesh(
        new THREE.PlaneGeometry(CITY_SIZE * 2, CITY_SIZE * 2),
        new THREE.MeshLambertMaterial({ color: 0x292524 })
    );
    floor.rotation.x = -Math.PI / 2;
    floor.receiveShadow = true;
    worldGroup.add(floor);

    const tileStrip = new THREE.Mesh(
        new THREE.PlaneGeometry(24, CITY_SIZE),
        new THREE.MeshLambertMaterial({ color: 0x44403c })
    );
    tileStrip.rotation.x = -Math.PI / 2;
    tileStrip.position.y = 0.02;
    worldGroup.add(tileStrip);

    buildPerimeterWalls(0x1f1924, 16);

    const fountainMat = new THREE.MeshLambertMaterial({ color: 0x78716c });
    const basin = new THREE.Mesh(new THREE.CylinderGeometry(4.6, 5.0, 1.1, 16), fountainMat);
    basin.position.set(0, 0.55, -2);
    worldGroup.add(basin);

    const tier = new THREE.Mesh(new THREE.CylinderGeometry(1.6, 2.0, 2.4, 12), fountainMat);
    tier.position.set(0, 1.7, -2);
    worldGroup.add(tier);
    addStaticBoxCollider(0, -2, 8.2, 8.2, 3.0);

    const storeMat = new THREE.MeshLambertMaterial({ color: 0x1e293b });
    const stores = [
        { x: -34, z: -38, text: 'TECH ZONE', bg: '#0f172a', glow: '#38bdf8', light: 0x38bdf8 },
        { x: -34, z: 0, text: 'FOOD COURT', bg: '#3f1018', glow: '#fb7185', light: 0xfb7185 },
        { x: -34, z: 38, text: 'SPORT GEAR', bg: '#062c22', glow: '#34d399', light: 0x34d399 },
        { x: 34, z: -38, text: 'CINEMA 8', bg: '#2e1065', glow: '#c084fc', light: 0xc084fc },
        { x: 34, z: 0, text: 'FASHION', bg: '#3b0764', glow: '#f472b6', light: 0xf472b6 },
        { x: 34, z: 38, text: 'ARCADE MAX', bg: '#422006', glow: '#fbbf24', light: 0xfbbf24 }
    ];

    stores.forEach(st => {
        const shop = new THREE.Mesh(new THREE.BoxGeometry(18, 11, 24), storeMat);
        shop.position.set(st.x, 5.5, st.z);
        worldGroup.add(shop);
        addStaticBoxCollider(st.x, st.z, 18, 24, 11);

        const signTex = TextureFactory.createNeonSignTexture(st.text, st.bg, st.glow);
        const sign = new THREE.Mesh(
            new THREE.BoxGeometry(0.4, 2.0, 9.0),
            new THREE.MeshBasicMaterial({ map: signTex })
        );
        const faceDir = st.x < 0 ? 1 : -1;
        sign.position.set(st.x + faceDir * 9.25, 6.2, st.z);
        worldGroup.add(sign);

        const light = new THREE.PointLight(st.light, 2.1, 24, 1.5);
        light.position.set(st.x + faceDir * 11.5, 5.8, st.z);
        worldGroup.add(light);
        extraPointLights.push(light);
    });

    const colMat = new THREE.MeshLambertMaterial({ color: 0x57534e });
    [-42, -18, 18, 42].forEach(cz => {
        [-14, 14].forEach(cx => {
            const col = new THREE.Mesh(new THREE.CylinderGeometry(0.85, 0.95, 14, 10), colMat);
            col.position.set(cx, 7, cz);
            worldGroup.add(col);
            addStaticBoxCollider(cx, cz, 1.9, 1.9, 14);
        });
    });

    createJerseyBarrier(0, 18, 0);
    createJerseyBarrier(0, -22, 0);
    createBurningBarrel(-11, 12);
    createBurningBarrel(11, -14);
}

const SHARED_POLE_MAT = new THREE.MeshLambertMaterial({ color: 0x334155 });
const SHARED_WHEEL_MAT = new THREE.MeshLambertMaterial({ color: 0x111111 });
const SHARED_GLASS_MAT = new THREE.MeshLambertMaterial({ color: 0x0f172a });

function createStreetLamp(x, z) {
    const group = new THREE.Group();
    group.position.set(x, 0, z);

    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.18, 7.6, 8), SHARED_POLE_MAT);
    pole.position.y = 3.8;
    group.add(pole);

    const arm = new THREE.Mesh(new THREE.BoxGeometry(1.7, 0.14, 0.14), SHARED_POLE_MAT);
    arm.position.set(-0.75, 7.5, 0);
    group.add(arm);

    const bulb = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.16, 0.32), new THREE.MeshBasicMaterial({ color: 0xfef08a }));
    bulb.position.set(-1.35, 7.38, 0);
    group.add(bulb);

    const light = new THREE.PointLight(0xffb74d, 1.35, 22, 1.6);
    light.position.set(-1.35, 6.9, 0);
    group.add(light);
    extraPointLights.push(light);

    worldGroup.add(group);
    addStaticBoxCollider(x, z, 0.6, 0.6, 7.6);
}

function createSedan(x, z, rotY, colorHex) {
    const car = new THREE.Group();
    car.position.set(x, 0, z);
    car.rotation.y = rotY;

    const bodyMat = new THREE.MeshLambertMaterial({ color: colorHex });
    const chassis = new THREE.Mesh(new THREE.BoxGeometry(2.15, 0.72, 4.4), bodyMat);
    chassis.position.y = 0.64;
    car.add(chassis);

    const cabin = new THREE.Mesh(new THREE.BoxGeometry(1.78, 0.64, 2.25), SHARED_GLASS_MAT);
    cabin.position.set(0, 1.28, -0.15);
    car.add(cabin);

    const tireGeo = new THREE.CylinderGeometry(0.38, 0.38, 0.28, 10);
    tireGeo.rotateZ(Math.PI / 2);
    [[-1.06, 1.35], [1.06, 1.35], [-1.06, -1.35], [1.06, -1.35]].forEach(([wx, wz]) => {
        const tire = new THREE.Mesh(tireGeo, SHARED_WHEEL_MAT);
        tire.position.set(wx, 0.38, wz);
        car.add(tire);
    });

    worldGroup.add(car);
    const rot90 = Math.abs(Math.sin(rotY)) > 0.7;
    addStaticBoxCollider(x, z, rot90 ? 4.4 : 2.3, rot90 ? 2.3 : 4.4, 1.6);
}

function createPoliceCruiser(x, z, rotY) {
    const car = new THREE.Group();
    car.position.set(x, 0, z);
    car.rotation.y = rotY;

    const blackMat = new THREE.MeshLambertMaterial({ color: 0x0f172a });
    const whiteMat = new THREE.MeshLambertMaterial({ color: 0xf8fafc });

    const chassis = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.74, 4.5), blackMat);
    chassis.position.y = 0.65;
    car.add(chassis);

    const doors = new THREE.Mesh(new THREE.BoxGeometry(2.23, 0.66, 2.1), whiteMat);
    doors.position.set(0, 0.66, -0.1);
    car.add(doors);

    const cabin = new THREE.Mesh(new THREE.BoxGeometry(1.8, 0.65, 2.25), SHARED_GLASS_MAT);
    cabin.position.set(0, 1.3, -0.15);
    car.add(cabin);

    const redBeacon = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.16, 0.26), new THREE.MeshBasicMaterial({ color: 0xef4444 }));
    redBeacon.position.set(-0.34, 1.7, -0.15);
    car.add(redBeacon);

    const blueBeacon = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.16, 0.26), new THREE.MeshBasicMaterial({ color: 0x3b82f6 }));
    blueBeacon.position.set(0.34, 1.7, -0.15);
    car.add(blueBeacon);

    const sirenLight = new THREE.PointLight(0xef4444, 2.0, 15, 1.5);
    sirenLight.position.set(0, 2.1, -0.15);
    car.add(sirenLight);
    extraPointLights.push(sirenLight);

    policeLightbars.push({ redBeacon, blueBeacon, sirenLight, phase: Math.random() * 6 });

    const tireGeo = new THREE.CylinderGeometry(0.39, 0.39, 0.28, 10);
    tireGeo.rotateZ(Math.PI / 2);
    [[-1.08, 1.38], [1.08, 1.38], [-1.08, -1.38], [1.08, -1.38]].forEach(([wx, wz]) => {
        const tire = new THREE.Mesh(tireGeo, SHARED_WHEEL_MAT);
        tire.position.set(wx, 0.39, wz);
        car.add(tire);
    });

    worldGroup.add(car);
    const rot90 = Math.abs(Math.sin(rotY)) > 0.7;
    addStaticBoxCollider(x, z, rot90 ? 4.5 : 2.35, rot90 ? 2.35 : 4.5, 1.8);
}

function createDeliveryVan(x, z, rotY) {
    const van = new THREE.Group();
    van.position.set(x, 0, z);
    van.rotation.y = rotY;

    const cargo = new THREE.Mesh(
        new THREE.BoxGeometry(2.35, 1.85, 4.9),
        new THREE.MeshLambertMaterial({ color: 0xe2e8f0 })
    );
    cargo.position.y = 1.32;
    van.add(cargo);

    const tireGeo = new THREE.CylinderGeometry(0.42, 0.42, 0.32, 10);
    tireGeo.rotateZ(Math.PI / 2);
    [[-1.15, 1.55], [1.15, 1.55], [-1.15, -1.55], [1.15, -1.55]].forEach(([wx, wz]) => {
        const tire = new THREE.Mesh(tireGeo, SHARED_WHEEL_MAT);
        tire.position.set(wx, 0.42, wz);
        van.add(tire);
    });

    worldGroup.add(van);
    const rot90 = Math.abs(Math.sin(rotY)) > 0.7;
    addStaticBoxCollider(x, z, rot90 ? 4.9 : 2.5, rot90 ? 2.5 : 4.9, 2.3);
}

function createJerseyBarrier(x, z, rotY) {
    const mesh = new THREE.Mesh(
        new THREE.BoxGeometry(3.2, 0.95, 0.65),
        new THREE.MeshLambertMaterial({ color: 0x94a3b8 })
    );
    mesh.position.set(x, 0.475, z);
    mesh.rotation.y = rotY;
    worldGroup.add(mesh);

    const rot90 = Math.abs(Math.sin(rotY)) > 0.7;
    addStaticBoxCollider(x, z, rot90 ? 0.75 : 3.2, rot90 ? 3.2 : 0.75, 1.0);
}

function createDumpster(x, z, rotY) {
    const mesh = new THREE.Mesh(
        new THREE.BoxGeometry(2.4, 1.35, 1.45),
        new THREE.MeshLambertMaterial({ color: 0x065f46 })
    );
    mesh.position.set(x, 0.675, z);
    mesh.rotation.y = rotY;
    worldGroup.add(mesh);
    addStaticBoxCollider(x, z, 2.4, 1.5, 1.4);
}

function createBurningBarrel(x, z) {
    const barrel = new THREE.Mesh(
        new THREE.CylinderGeometry(0.42, 0.42, 1.05, 10),
        SHARED_POLE_MAT
    );
    barrel.position.set(x, 0.525, z);
    worldGroup.add(barrel);

    const fireCore = new THREE.Mesh(
        new THREE.ConeGeometry(0.32, 0.55, 7),
        new THREE.MeshBasicMaterial({ color: 0xf97316 })
    );
    fireCore.position.set(x, 1.15, z);
    worldGroup.add(fireCore);

    const fireLight = new THREE.PointLight(0xf97316, 1.8, 13, 1.6);
    fireLight.position.set(x, 1.5, z);
    worldGroup.add(fireLight);
    extraPointLights.push(fireLight);

    burningBarrels.push({ x, z, fireCore, fireLight, phase: Math.random() * 10 });
    addStaticBoxCollider(x, z, 0.9, 0.9, 1.1);
}

// --- 6. FIRST-PERSON TACTICAL RIFLE ---
function buildFirstPersonTacticalRifle() {
    gunGroup = new THREE.Group();

    const receiverMat = new THREE.MeshStandardMaterial({ color: 0x181c22, metalness: 0.75, roughness: 0.3 });
    const polymerMat = new THREE.MeshStandardMaterial({ color: 0x2b313a, metalness: 0.2, roughness: 0.7 });
    const accentMat = new THREE.MeshBasicMaterial({ color: 0x38bdf8 });

    const receiver = new THREE.Mesh(new THREE.BoxGeometry(0.078, 0.11, 0.44), receiverMat);
    gunGroup.add(receiver);

    gunAccentMesh = new THREE.Mesh(new THREE.BoxGeometry(0.082, 0.014, 0.32), accentMat);
    gunAccentMesh.position.set(0, 0.056, -0.05);
    gunGroup.add(gunAccentMesh);

    const handguard = new THREE.Mesh(new THREE.BoxGeometry(0.072, 0.084, 0.26), polymerMat);
    handguard.position.set(0, 0.01, -0.28);
    gunGroup.add(handguard);

    const barrel = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.016, 0.22, 10), receiverMat);
    barrel.rotation.x = Math.PI / 2;
    barrel.position.set(0, 0.018, -0.45);
    gunGroup.add(barrel);

    const suppressor = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.18, 12), receiverMat);
    suppressor.rotation.x = Math.PI / 2;
    suppressor.position.set(0, 0.018, -0.61);
    gunGroup.add(suppressor);

    const mag = new THREE.Mesh(new THREE.BoxGeometry(0.054, 0.19, 0.088), polymerMat);
    mag.position.set(0, -0.12, -0.06);
    mag.rotation.x = 0.22;
    gunGroup.add(mag);

    const sightHood = new THREE.Mesh(new THREE.BoxGeometry(0.064, 0.052, 0.095), receiverMat);
    sightHood.position.set(0, 0.092, 0.02);
    gunGroup.add(sightHood);

    const flashGeo = new THREE.ConeGeometry(0.085, 0.26, 7);
    flashGeo.rotateX(-Math.PI / 2);
    muzzleFlashMesh = new THREE.Mesh(
        flashGeo,
        new THREE.MeshBasicMaterial({ color: 0xfef08a, transparent: true, opacity: 0.92 })
    );
    muzzleFlashMesh.position.set(0, 0.018, -0.78);
    muzzleFlashMesh.visible = false;
    gunGroup.add(muzzleFlashMesh);

    muzzleLight = new THREE.PointLight(0xfbbf24, 0, 10);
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

// --- 7. ZOMBIE ARCHETYPES WITH DETAILED TEXTURES & BALANCED DAMAGE ---
const clothMatCache = [
    TextureFactory.createZombieOutfitMaterial('#334155', 'civilian'),
    TextureFactory.createZombieOutfitMaterial('#3f2e3e', 'civilian'),
    TextureFactory.createZombieOutfitMaterial('#292524', 'civilian')
];
const joggerOutfitMat = TextureFactory.createZombieOutfitMaterial('#5c3a21', 'jogger');
const gunnerArmorMat = TextureFactory.createZombieOutfitMaterial('#1e293b', 'gunner');
const aggressionSuitMat = TextureFactory.createZombieOutfitMaterial('#7c2d12', 'aggression');

const zombiePantsMat = TextureFactory.createZombieOutfitMaterial('#18181b', 'civilian');
const zombieSkinMats = {
    SHAMBLER: TextureFactory.createZombieSkinMaterial('#587a52', '#1e3a2f', '#7f1d1d', 0.8),
    JOGGER: TextureFactory.createZombieSkinMaterial('#8c532c', '#451a03', '#991b1b', 0.72),
    GUNNER: TextureFactory.createZombieSkinMaterial('#52525b', '#1e1b4b', '#7f1d1d', 0.75),
    AGGRESSION: TextureFactory.createZombieSkinMaterial('#b91c1c', '#fef08a', '#450a0a', 0.65)
};
const bruteVestMat = TextureFactory.createZombieOutfitMaterial('#0f172a', 'gunner');
const explosiveCoreMat = new THREE.MeshBasicMaterial({ color: 0xf97316 });
const eyeRedMat = new THREE.MeshBasicMaterial({ color: 0xef4444 });
const eyeYellowMat = new THREE.MeshBasicMaterial({ color: 0xfacc15 });
const eyeOrangeMat = new THREE.MeshBasicMaterial({ color: 0xfb923c });

function createZombie(x, z, waveMultiplier = 1, forcedArchetype = null, forcedId = null) {
    const roll = Math.random();
    const activeMap = currentBuiltMap || document.getElementById('map-select')?.value || 'city';
    let archetype = forcedArchetype || 'SHAMBLER';

    if (!forcedArchetype) {
        if (activeMap === 'city' || activeMap === 'mall') {
            archetype = roll < 0.30 ? 'GUNNER' : 'SHAMBLER';
        } else if (activeMap === 'forest') {
            if (roll < 0.42) archetype = 'JOGGER';
            else if (roll < 0.78) archetype = 'AGGRESSION';
            else archetype = 'SHAMBLER';
        } else if (activeMap === 'cemetery') {
            if (roll < 0.25) archetype = 'JOGGER';
            else if (roll < 0.48) archetype = 'AGGRESSION';
            else if (roll < 0.72) archetype = 'GUNNER';
            else archetype = 'SHAMBLER';
        }
    }

    const group = new THREE.Group();
    group.position.set(x, 0, z);

    if (archetype === 'JOGGER') {
        group.scale.set(0.74, 1.04, 0.74);
    } else if (archetype === 'GUNNER') {
        group.scale.set(1.48, 1.32, 1.48);
    } else if (archetype === 'AGGRESSION') {
        group.scale.set(1.12, 1.02, 1.12);
    } else {
        group.scale.set(1.0, 1.0, 1.0);
    }

    const skinMat = zombieSkinMats[archetype] || zombieSkinMats.SHAMBLER;
    const shirtMat = (
        archetype === 'JOGGER' ? joggerOutfitMat :
        archetype === 'GUNNER' ? gunnerArmorMat :
        archetype === 'AGGRESSION' ? aggressionSuitMat :
        clothMatCache[Math.floor(Math.random() * clothMatCache.length)]
    ).clone();

    const eyeMat =
        archetype === 'JOGGER' ? eyeYellowMat :
        archetype === 'AGGRESSION' ? eyeOrangeMat :
        eyeRedMat;

    const leftLeg = new THREE.Mesh(SHARED_GEO.zombieLeg, zombiePantsMat);
    leftLeg.position.set(-0.18, 0.425, 0);
    group.add(leftLeg);

    const rightLeg = new THREE.Mesh(SHARED_GEO.zombieLeg, zombiePantsMat);
    rightLeg.position.set(0.18, 0.425, 0);
    group.add(rightLeg);

    const torso = new THREE.Mesh(SHARED_GEO.zombieTorso, shirtMat);
    torso.position.set(0, 1.31, 0);
    group.add(torso);

    if (archetype === 'GUNNER') {
        const vest = new THREE.Mesh(SHARED_GEO.bruteVest, bruteVestMat);
        vest.position.set(0, 1.35, 0);
        group.add(vest);

        const gunBarrel = new THREE.Mesh(
            new THREE.CylinderGeometry(0.06, 0.06, 0.65, 8),
            bruteVestMat
        );
        gunBarrel.rotation.x = Math.PI / 2;
        gunBarrel.position.set(0.45, 1.38, 0.45);
        group.add(gunBarrel);
    }

    let volatileCore = null;
    if (archetype === 'AGGRESSION') {
        volatileCore = new THREE.Mesh(
            new THREE.SphereGeometry(0.24, 10, 10),
            explosiveCoreMat.clone()
        );
        volatileCore.position.set(0, 1.34, 0.24);
        group.add(volatileCore);
    }

    const head = new THREE.Mesh(SHARED_GEO.zombieHead, skinMat.clone());
    head.position.set(0, 2.02, 0.05);
    group.add(head);

    const leftEye = new THREE.Mesh(SHARED_GEO.zombieEye, eyeMat);
    leftEye.position.set(-0.09, 2.06, 0.26);
    group.add(leftEye);

    const rightEye = new THREE.Mesh(SHARED_GEO.zombieEye, eyeMat);
    rightEye.position.set(0.09, 2.06, 0.26);
    group.add(rightEye);

    const leftArm = new THREE.Mesh(SHARED_GEO.zombieArm, skinMat);
    leftArm.position.set(-0.44, 1.54, 0.32);
    leftArm.rotation.x = Math.PI / 2 - 0.15;
    group.add(leftArm);

    const rightArm = new THREE.Mesh(SHARED_GEO.zombieArm, skinMat);
    rightArm.position.set(0.44, 1.54, 0.32);
    rightArm.rotation.x = Math.PI / 2 + 0.1;
    group.add(rightArm);

    scene.add(group);

    const baseHp = Math.round(95 + (waveMultiplier - 1) * 20);
    const baseSpeed = Math.min(4.8, 3.0 + (waveMultiplier - 1) * 0.25 + Math.random() * 0.35);

    // Reasonable, fair zombie damage values
    let maxHp = baseHp;
    let speed = baseSpeed;
    let damage = 10; // Shambler: 10 hits to down a 100 HP Ranger

    if (archetype === 'JOGGER') {
        maxHp = Math.round(baseHp * 0.75);
        speed = baseSpeed * 2.0;
        damage = 8; // Fast sprinter, lighter claw strike
    } else if (archetype === 'GUNNER') {
        maxHp = baseHp * 2;
        speed = Math.max(2.1, baseSpeed * 0.72);
        damage = 18; // Heavy brute melee
    } else if (archetype === 'AGGRESSION') {
        maxHp = Math.round(baseHp * 0.9);
        speed = baseSpeed * 1.25;
        damage = 12; // Explosion burst + 4/s burn DoT
    }

    const zombieObj = {
        id: forcedId || mp.nextZombieId++,
        archetype,
        mesh: group,
        headMesh: head,
        torsoMesh: torso,
        volatileCore,
        leftLeg, rightLeg, leftArm, rightArm,
        hp: maxHp, maxHp, speed, damage,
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
    if (selectedGameMode !== 'coop') return;

    const streetCoords = [-45, -15, 15, 45];
    let bestPos = new THREE.Vector3(45, 0, 45);

    for (let attempt = 0; attempt < 15; attempt++) {
        const useXStreet = Math.random() > 0.5;
        const sx = useXStreet
            ? streetCoords[Math.floor(Math.random() * streetCoords.length)]
            : (Math.random() - 0.5) * 130;
        const sz = !useXStreet
            ? streetCoords[Math.floor(Math.random() * streetCoords.length)]
            : (Math.random() - 0.5) * 130;

        const candidate = new THREE.Vector3(sx, 0, sz);
        if (candidate.distanceTo(player.position) > 22 && !checkCollisionXZ(sx, sz, 0.75)) {
            bestPos = candidate;
            break;
        }
    }

    createZombie(bestPos.x, bestPos.z, stats.wave);
}

// --- 8. PICKUPS, TRACERS, SHELLS & PARTICLES ---
const pickupHealthMat = new THREE.MeshBasicMaterial({ color: 0x10b981 });
const pickupAmmoMat = new THREE.MeshBasicMaterial({ color: 0xf59e0b });
const shellMat = new THREE.MeshBasicMaterial({ color: 0xfbbf24 });

function spawnPickup(x, z, type = 'ammo') {
    const isHealth = type === 'health';
    const mesh = new THREE.Mesh(SHARED_GEO.pickupBox, isHealth ? pickupHealthMat : pickupAmmoMat);
    mesh.position.set(x, 0.45, z);
    scene.add(mesh);
    pickups.push({ mesh, type, life: 32 });
}

function spawnShellCasing() {
    if (currentGfxQuality === 'low') return;
    const shell = new THREE.Mesh(SHARED_GEO.shellCyl, shellMat);
    const ejectPos = new THREE.Vector3(0.05, 0.04, -0.05);
    gunGroup.localToWorld(ejectPos);
    shell.position.copy(ejectPos);

    const rightVec = new THREE.Vector3(1, 0, 0).applyQuaternion(camera.quaternion);
    const upVec = new THREE.Vector3(0, 1, 0).applyQuaternion(camera.quaternion);
    const vel = rightVec.multiplyScalar(2.2 + Math.random() * 1.2).addScaledVector(upVec, 2.0 + Math.random());
    scene.add(shell);
    shellCasings.push({ mesh: shell, vel, life: 1.0 });
}

function spawnBulletTracer(startPos, endPos, colorHex = 0xfef08a) {
    const geo = new THREE.BufferGeometry().setFromPoints([startPos, endPos]);
    const mat = new THREE.LineBasicMaterial({ color: colorHex, transparent: true, opacity: 0.9 });
    const line = new THREE.Line(geo, mat);
    scene.add(line);
    tracers.push({ mesh: line, life: 0.075 });
}

function spawnImpactParticles(pos, colorHex, count = 6) {
    const actualCount = currentGfxQuality === 'low' ? Math.ceil(count * 0.45) : count;
    const mat = new THREE.MeshBasicMaterial({ color: colorHex });
    for (let i = 0; i < actualCount; i++) {
        const mesh = new THREE.Mesh(SHARED_GEO.particleBox, mat);
        mesh.position.copy(pos);
        scene.add(mesh);
        particles.push({
            mesh,
            vel: new THREE.Vector3(
                (Math.random() - 0.5) * 7.5,
                Math.random() * 5.2 + 1.5,
                (Math.random() - 0.5) * 7.5
            ),
            life: 0.32 + Math.random() * 0.2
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

// --- 9. COLLISION, COMBAT & PVP LOGIC ---
function checkCollisionXZ(x, z, radius) {
    const limit = CITY_SIZE / 2 - 2.3;
    if (x < -limit || x > limit || z < -limit || z > limit) return true;

    for (let i = 0; i < colliders.length; i++) {
        const b = colliders[i];
        if (x + radius > b.minX && x - radius < b.maxX && z + radius > b.minZ && z - radius < b.maxZ) {
            return true;
        }
    }
    return false;
}

function getSpawnPointForPlayer() {
    if (selectedGameMode === 'tdm') {
        const baseZ = player.team === 'red' ? -45 : 45;
        for (let i = 0; i < 12; i++) {
            const sx = (Math.random() - 0.5) * 32;
            const sz = baseZ + (Math.random() - 0.5) * 14;
            if (!checkCollisionXZ(sx, sz, PLAYER_RADIUS)) {
                return { x: sx, z: sz, yaw: player.team === 'red' ? Math.PI : 0 };
            }
        }
        return { x: 0, z: baseZ, yaw: player.team === 'red' ? Math.PI : 0 };
    }

    if (selectedGameMode === 'ffa') {
        const spots = [[-45, -45], [45, -45], [-45, 45], [45, 45], [0, -45], [0, 45], [-45, 0], [45, 0]];
        const pick = spots[Math.floor(Math.random() * spots.length)];
        return { x: pick[0], z: pick[1], yaw: Math.atan2(pick[0], pick[1]) };
    }

    const offset = mp.remotePlayers.size * 1.8;
    return { x: offset, z: 8, yaw: 0 };
}

function applyPvPDamageToLocalPlayer(damage, attackerName, attackerId, attackerTeam, isHead) {
    if (gameState !== 'PLAYING' || player.isDead) return;

    player.health = Math.max(0, player.health - damage);
    sound.playPlayerHurt();
    updateHUD();

    damageVignette.style.opacity = '1';
    setTimeout(() => { damageVignette.style.opacity = '0'; }, 240);

    if (player.health <= 0) {
        player.isDead = true;
        player.respawnTimer = 3.0;
        pvpStats.myDeaths++;
        isMouseDown = false;
        updateHUD();

        const killPayload = {
            type: 'pvp_kill',
            killerId: attackerId,
            killerName: attackerName,
            killerTeam: attackerTeam,
            victimId: mp.myId,
            victimName: player.name,
            victimTeam: player.team,
            isHead
        };

        handlePvPKillEvent(killPayload);
        mp.broadcast(killPayload);

        const overlay = document.getElementById('respawn-overlay');
        const killerTxt = document.getElementById('respawn-killer-text');
        const cdTxt = document.getElementById('respawn-countdown');
        if (killerTxt) killerTxt.textContent = `ELIMINATED BY ${attackerName.toUpperCase()}`;
        if (cdTxt) cdTxt.textContent = '3';
        if (overlay) overlay.classList.remove('hidden');
    }
}

function handlePvPKillEvent(msg) {
    if (selectedGameMode === 'coop') return;

    const headTag = msg.isHead ? ' [HEADSHOT]' : '';
    const colorClass = msg.killerTeam === 'red' ? 'text-rose-300' : msg.killerTeam === 'blue' ? 'text-sky-300' : 'text-amber-300';
    addKillfeedMessage(`${msg.killerName} ⌖ ${msg.victimName}${headTag}`, colorClass);

    if (msg.killerId === mp.myId) {
        pvpStats.myKills++;
    }

    if (selectedGameMode === 'tdm') {
        if (msg.killerTeam === 'red') pvpStats.redScore++;
        else if (msg.killerTeam === 'blue') pvpStats.blueScore++;
    }

    updateHUD();

    // Check 15-kill victory condition
    if (selectedGameMode === 'tdm') {
        if (pvpStats.redScore >= PVP_SCORE_LIMIT || pvpStats.blueScore >= PVP_SCORE_LIMIT) {
            const winningTeam = pvpStats.redScore >= PVP_SCORE_LIMIT ? 'RED' : 'BLUE';
            triggerPvPMatchEnd(winningTeam === player.team.toUpperCase(), `${winningTeam} TEAM VICTORY`);
        }
    } else if (selectedGameMode === 'ffa') {
        if (pvpStats.myKills >= PVP_SCORE_LIMIT) {
            triggerPvPMatchEnd(true, `${player.name} WINS FFA`);
        } else if (msg.killerId !== mp.myId && msg.killerTotalKills >= PVP_SCORE_LIMIT) {
            triggerPvPMatchEnd(false, `${msg.killerName} WINS FFA`);
        }
    }
}

function triggerPvPMatchEnd(didWin, headline) {
    gameState = 'GAMEOVER';
    sound.stopMapBGM();
    clearControlInputs();
    document.getElementById('respawn-overlay')?.classList.add('hidden');
    if (document.pointerLockElement === canvas) {
        document.exitPointerLock();
    }

    document.getElementById('gameover-subtitle').textContent = didWin ? 'MATCH VICTORY' : 'MATCH COMPLETE';
    document.getElementById('gameover-title').textContent = headline;
    document.getElementById('gameover-desc').textContent =
        selectedGameMode === 'tdm'
            ? `Final Score — RED ${pvpStats.redScore} : ${pvpStats.blueScore} BLUE`
            : 'Free-For-All elimination target reached.';

    document.getElementById('final-stat1-label').textContent = 'Team';
    document.getElementById('final-wave').textContent = selectedGameMode === 'tdm' ? player.team.toUpperCase() : 'FFA';
    document.getElementById('final-stat2-label').textContent = 'Kills';
    document.getElementById('final-kills').textContent = pvpStats.myKills;
    document.getElementById('final-stat3-label').textContent = 'Deaths';
    document.getElementById('final-score').textContent = pvpStats.myDeaths;

    hud.classList.add('hidden');
    crosshair.classList.add('hidden');
    touchControls.classList.remove('active');
    pauseScreen.classList.add('hidden');
    gameoverScreen.classList.remove('hidden');
}

function shootWeapon() {
    if (gameState !== 'PLAYING' || player.isDead || player.isReloading || player.fireCooldown > 0) return;

    const cls = CHARACTER_CLASSES[player.survivorClass] || CHARACTER_CLASSES.ranger;

    if (player.ammoMag <= 0) {
        sound.playEmptyClick();
        player.fireCooldown = 0.2;
        document.getElementById('low-ammo-warning').classList.remove('hidden');
        return;
    }

    player.ammoMag--;
    player.fireCooldown = cls.fireCooldown;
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

    // Collect shootable target meshes (Zombies in Co-Op, Remote Players in PvP)
    const targetMeshes = [];
    if (selectedGameMode === 'coop') {
        zombies.forEach(z => targetMeshes.push(...z.mesh.children));
    } else {
        mp.remotePlayers.forEach(rp => {
            if (rp.group.visible) {
                targetMeshes.push(rp.torso, rp.head, rp.leftLeg, rp.rightLeg);
            }
        });
    }

    const entityHits = raycaster.intersectObjects(targetMeshes, false);

    let wallDist = 150;
    const envHits = raycaster.intersectObjects(worldGroup.children, true);
    for (const hit of envHits) {
        if (hit.object.isMesh && hit.distance < wallDist) {
            wallDist = hit.distance;
        }
    }

    let finalEndPoint;

    if (entityHits.length > 0 && entityHits[0].distance < wallDist) {
        const hit = entityHits[0];
        finalEndPoint = hit.point;
        const isHead = hit.object.userData.isHead;

        if (hit.object.userData.isZombiePart) {
            const zObj = hit.object.userData.zombie;
            spawnBulletTracer(muzzleWorldPos, hit.point);
            spawnImpactParticles(hit.point, 0xdc2626, isHead ? 12 : 6);

            crosshair.classList.add('hit');
            setTimeout(() => crosshair.classList.remove('hit'), 110);

            if (zObj && zObj.hp > 0) {
                const dmg = isHead ? 110 : 36;
                zObj.hp -= dmg;
                zObj.hitFlashTimer = 0.12;

                const pushScale = zObj.archetype === 'GUNNER' ? 1.8 : isHead ? 7.8 : 4.5;
                const pushDir = raycaster.ray.direction.clone().setY(0).normalize();
                zObj.knockbackVel.addScaledVector(pushDir, pushScale);

                sound.playHit(isHead);

                if (isHead) {
                    showFloatingFeedback('HEADSHOT! -110', 'text-amber-400');
                } else {
                    showFloatingFeedback('-36', 'text-slate-200');
                }

                if (!mp.isHost) {
                    mp.broadcast({ type: 'hit_zombie', zombieId: zObj.id, damage: dmg, isHead });
                }

                if (zObj.hp <= 0) killZombie(zObj, isHead, true);
            }
        } else if (hit.object.userData.isRemotePlayer) {
            const rp = hit.object.userData.remotePlayer;
            const isFriendly = selectedGameMode === 'tdm' && rp.team === player.team;

            spawnBulletTracer(muzzleWorldPos, hit.point, player.team === 'red' ? 0xf43f5e : 0x38bdf8);

            if (isFriendly) {
                showFloatingFeedback('FRIENDLY FIRE OFF', 'text-slate-400');
            } else {
                const dmg = isHead ? 85 : 28;
                spawnImpactParticles(hit.point, 0xdc2626, isHead ? 12 : 6);
                crosshair.classList.add('hit');
                setTimeout(() => crosshair.classList.remove('hit'), 110);
                sound.playHit(isHead);

                showFloatingFeedback(isHead ? `HEADSHOT -${dmg}` : `HIT -${dmg}`, isHead ? 'text-amber-400' : 'text-cyan-300');

                mp.broadcast({
                    type: 'pvp_hit',
                    targetPeerId: rp.peerId,
                    attackerId: mp.myId,
                    attackerName: player.name,
                    attackerTeam: player.team,
                    damage: dmg,
                    isHead
                });
            }
        }
    } else {
        finalEndPoint = raycaster.ray.origin.clone().addScaledVector(raycaster.ray.direction, wallDist);
        spawnBulletTracer(muzzleWorldPos, finalEndPoint, selectedGameMode === 'tdm' ? (player.team === 'red' ? 0xf43f5e : 0x38bdf8) : 0xfef08a);
        if (wallDist < 149) spawnImpactParticles(finalEndPoint, 0x94a3b8, 4);
    }

    if (mp.remotePlayers.size > 0 && finalEndPoint) {
        mp.broadcast({
            type: 'shoot',
            team: player.team,
            sx: Number(muzzleWorldPos.x.toFixed(2)),
            sy: Number(muzzleWorldPos.y.toFixed(2)),
            sz: Number(muzzleWorldPos.z.toFixed(2)),
            ex: Number(finalEndPoint.x.toFixed(2)),
            ey: Number(finalEndPoint.y.toFixed(2)),
            ez: Number(finalEndPoint.z.toFixed(2))
        });
    }

    if (player.ammoMag === 0 && player.ammoReserve > 0) startReload();
}

function startReload() {
    if (player.isDead || player.isReloading || player.ammoMag === player.magSize || player.ammoReserve <= 0) return;
    player.isReloading = true;
    player.reloadTimer = player.survivorClass === 'engineer' ? 0.85 : 1.25;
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

function triggerAggressionExplosion(zObj) {
    const boomPos = zObj.mesh.position.clone().add(new THREE.Vector3(0, 1.2, 0));
    spawnImpactParticles(boomPos, 0xf97316, 22);
    spawnImpactParticles(boomPos, 0xef4444, 14);
    sound.playExplosion();

    const dist = Math.hypot(
        player.position.x - zObj.mesh.position.x,
        player.position.z - zObj.mesh.position.z
    );
    if (dist < 6.0) {
        damagePlayer(zObj.damage);
        player.dotTimer = 2.5;
        player.dotDamagePerSec = 4;
        player.dotTickAccum = 0;
        player.blurTimer = 1.8;

        if (blurOverlay) blurOverlay.classList.add('active');
        showFloatingFeedback('TOXIC BLAST! 2.5s BURN', 'text-orange-400');
    }
}

function killZombie(zObj, wasHeadshot, awardKiller = true) {
    const idx = zombies.indexOf(zObj);
    if (idx === -1) return;

    if (zObj.archetype === 'AGGRESSION') {
        triggerAggressionExplosion(zObj);
    } else {
        spawnImpactParticles(zObj.mesh.position.clone().add(new THREE.Vector3(0, 1.2, 0)), 0x991b1b, 14);
    }

    const dropRoll = Math.random();
    if (dropRoll < 0.3) {
        spawnPickup(zObj.mesh.position.x, zObj.mesh.position.z, 'ammo');
    } else if (dropRoll < 0.44 && player.health < player.maxHealth) {
        spawnPickup(zObj.mesh.position.x, zObj.mesh.position.z, 'health');
    }

    scene.remove(zObj.mesh);
    zombies.splice(idx, 1);

    if (awardKiller) {
        stats.kills++;
        const basePts =
            zObj.archetype === 'GUNNER' ? 250 :
            zObj.archetype === 'AGGRESSION' ? 200 :
            zObj.archetype === 'JOGGER' ? 150 : 100;
        stats.score += wasHeadshot ? basePts + 50 : basePts;
    }
    updateHUD();
}

function startWave(waveNum) {
    if (selectedGameMode !== 'coop') return;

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

    const cls = CHARACTER_CLASSES[player.survivorClass] || CHARACTER_CLASSES.ranger;

    // Handle PvP Elimination Respawn Timer
    if (player.isDead) {
        player.respawnTimer -= dt;
        const cdTxt = document.getElementById('respawn-countdown');
        if (cdTxt) cdTxt.textContent = Math.max(1, Math.ceil(player.respawnTimer));

        if (player.respawnTimer <= 0) {
            player.isDead = false;
            player.health = player.maxHealth;
            player.stamina = 100;
            player.ammoMag = player.magSize;
            player.ammoReserve = cls.reserve;
            player.isReloading = false;
            const spawn = getSpawnPointForPlayer();
            player.position.set(spawn.x, PLAYER_HEIGHT, spawn.z);
            player.yaw = spawn.yaw;
            player.pitch = 0;
            document.getElementById('respawn-overlay')?.classList.add('hidden');
            updateHUD();
        }
        mp.update(dt, false);
        return;
    }

    if (cls.regenPerSec > 0 && player.health < player.maxHealth) {
        player.health = Math.min(player.maxHealth, player.health + cls.regenPerSec * dt);
        updateHUD();
    }

    if (player.blurTimer > 0) {
        player.blurTimer -= dt;
        if (player.blurTimer <= 0 && blurOverlay) {
            blurOverlay.classList.remove('active');
        }
    }

    if (player.dotTimer > 0) {
        player.dotTimer -= dt;
        player.dotTickAccum += dt;
        damageVignette.style.opacity = '0.45';
        if (player.dotTickAccum >= 0.5) {
            const halfSecDmg = Math.ceil(player.dotDamagePerSec * player.dotTickAccum);
            player.dotTickAccum = 0;
            damagePlayer(halfSecDmg);
        }
        if (player.dotTimer <= 0) {
            damageVignette.style.opacity = '0';
        }
    }

    if (player.fireCooldown > 0) player.fireCooldown -= dt;
    if (isMouseDown) shootWeapon();

    if (player.isReloading) {
        player.reloadTimer -= dt;
        gunGroup.rotation.x = THREE.MathUtils.lerp(gunGroup.rotation.x, -0.68, smoothAlpha(10, dt));
        gunGroup.rotation.z = THREE.MathUtils.lerp(gunGroup.rotation.z, 0.32, smoothAlpha(10, dt));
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
        gunGroup.rotation.x = THREE.MathUtils.lerp(gunGroup.rotation.x, 0, smoothAlpha(12, dt));
        gunGroup.rotation.z = THREE.MathUtils.lerp(gunGroup.rotation.z, 0, smoothAlpha(12, dt));
    }

    player.recoilOffset = THREE.MathUtils.lerp(player.recoilOffset, 0, smoothAlpha(16, dt));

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
        player.stamina = Math.max(0, player.stamina - 26 * dt);
        sprintVignette.style.opacity = '1';
        crosshair.classList.add('spread');
    } else {
        const regenRate = player.survivorClass === 'recon' ? 28 : 18;
        player.stamina = Math.min(player.maxStamina, player.stamina + regenRate * dt);
        sprintVignette.style.opacity = '0';
        crosshair.classList.remove('spread');
    }

    const activeSpeed = isSprinting ? cls.sprintSpeed : cls.walkSpeed;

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
        camera.position.y += Math.sin(player.bobTimer) * (isSprinting ? 0.08 : 0.05);
        gunGroup.position.x = 0.28 + Math.cos(player.bobTimer * 0.5) * 0.016;
        gunGroup.position.y = -0.25 + Math.abs(Math.sin(player.bobTimer * 0.5)) * 0.016;
    } else {
        const restAlpha = smoothAlpha(8, dt);
        gunGroup.position.x = THREE.MathUtils.lerp(gunGroup.position.x, 0.28, restAlpha);
        gunGroup.position.y = THREE.MathUtils.lerp(gunGroup.position.y, -0.25, restAlpha);
    }
    gunGroup.position.z = -0.45 + player.recoilOffset;

    updateStaminaHUD();
    mp.update(dt, isMoving);

    // Zombie Wave Logic (Co-Op Survival only)
    if (selectedGameMode === 'coop' && mp.isHost) {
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
                const pitch = z.archetype === 'GUNNER' ? 0.68 : z.archetype === 'JOGGER' ? 1.35 : 1.0;
                sound.playZombieGroan(pitch);
            }
            z.groanTimer = 5 + Math.random() * 8;
        }

        const horizDistToPlayer = Math.hypot(
            player.position.x - z.mesh.position.x,
            player.position.z - z.mesh.position.z
        );

        if (!mp.isHost && z.netTargetPos) {
            z.mesh.position.lerp(z.netTargetPos, smoothAlpha(10, dt));
            z.mesh.rotation.y = smoothAngle(z.mesh.rotation.y, z.netTargetRot, 10, dt);
        } else {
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

            const zRadius = z.archetype === 'GUNNER' ? 0.72 : 0.5;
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
        z.leftArm.rotation.x = Math.PI / 2 - 0.15 + Math.cos(z.walkPhase) * 0.18;
        z.rightArm.rotation.x = Math.PI / 2 + 0.1 - Math.cos(z.walkPhase) * 0.18;
        z.mesh.rotation.z = Math.sin(z.walkPhase * 0.5) * 0.05;

        if (z.volatileCore) {
            const pulse = 0.85 + Math.sin(clock.elapsedTime * 16 + z.id) * 0.3;
            z.volatileCore.scale.set(pulse, pulse, pulse);
        }

        if (z.attackCooldown > 0) z.attackCooldown -= dt;
        const attackRange =
            z.archetype === 'GUNNER' ? 1.85 :
            z.archetype === 'AGGRESSION' ? 1.75 :
            1.55;

        if (horizDistToPlayer <= attackRange && player.position.y < 2.7) {
            if (z.archetype === 'AGGRESSION') {
                killZombie(z, false, false);
                continue;
            } else if (z.attackCooldown <= 0) {
                z.attackCooldown = 1.35; // Fair attack interval
                damagePlayer(z.damage);
            }
        }
    }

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
                const bonus = player.survivorClass === 'engineer' ? 60 : 45;
                player.ammoReserve += bonus;
                showFloatingFeedback(`+${bonus} AMMO`, 'text-amber-400');
            } else {
                const heal = player.survivorClass === 'medic' ? 55 : 35;
                player.health = Math.min(player.maxHealth, player.health + heal);
                showFloatingFeedback(`+${heal} HEALTH`, 'text-emerald-400');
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

function updateEnvironmentAnimations(elapsed, dt) {
    for (const bar of policeLightbars) {
        const isRedPhase = Math.sin(elapsed * 9 + bar.phase) > 0;
        bar.redBeacon.material.color.setHex(isRedPhase ? 0xff2a2a : 0x450a0a);
        bar.blueBeacon.material.color.setHex(!isRedPhase ? 0x3b82f6 : 0x172554);
        bar.sirenLight.color.setHex(isRedPhase ? 0xef4444 : 0x3b82f6);
    }

    for (const b of burningBarrels) {
        const flicker = 0.85 + Math.sin(elapsed * 18 + b.phase) * 0.25;
        b.fireLight.intensity = 1.8 * flicker;
        b.fireCore.scale.y = flicker;
    }

    if (ambientDustPoints) {
        ambientDustPoints.position.y = 0;
        ambientDustPoints.rotation.y = elapsed * 0.015;
    }
}

function damagePlayer(amount) {
    if (selectedGameMode !== 'coop') return;

    player.health = Math.max(0, player.health - amount);
    sound.playPlayerHurt();
    updateHUD();

    damageVignette.style.opacity = '1';
    setTimeout(() => { damageVignette.style.opacity = '0'; }, 240);

    if (player.health <= 0) triggerGameOver();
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

    // PvP HUD counters
    const redScoreEl = document.getElementById('hud-red-score');
    const blueScoreEl = document.getElementById('hud-blue-score');
    const pvpKillsEl = document.getElementById('hud-pvp-kills');
    const pvpDeathsEl = document.getElementById('hud-pvp-deaths');
    if (redScoreEl) redScoreEl.textContent = pvpStats.redScore;
    if (blueScoreEl) blueScoreEl.textContent = pvpStats.blueScore;
    if (pvpKillsEl) pvpKillsEl.textContent = pvpStats.myKills;
    if (pvpDeathsEl) pvpDeathsEl.textContent = pvpStats.myDeaths;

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

// --- 11. DEPLOYMENT PRESETS, TEAM PICKER & MOBILE MULTI-TOUCH LOOK ---
function selectTeam(teamColor, silent = false) {
    player.team = teamColor === 'blue' ? 'blue' : 'red';
    const isRed = player.team === 'red';

    const btnRed = document.getElementById('btn-choose-red');
    const btnBlue = document.getElementById('btn-choose-blue');
    const badge = document.getElementById('selected-team-badge');

    if (btnRed) btnRed.classList.toggle('active-red', isRed);
    if (btnBlue) btnBlue.classList.toggle('active-blue', !isRed);
    if (badge) {
        badge.textContent = isRed ? 'RED TEAM' : 'BLUE TEAM';
        badge.className = isRed
            ? 'font-hud text-[9px] font-black text-rose-400'
            : 'font-hud text-[9px] font-black text-sky-400';
    }

    mp.updateSquadUI();
    if (!silent) {
        mp.broadcastLobbyUpdate();
    } else {
        mp.renderLobbyRoster();
    }
}

function applyDeploymentPreview() {
    const mapKey = document.getElementById('map-select')?.value || 'city';
    const lvlKey = document.getElementById('level-select')?.value || '1';
    const clsKey = document.getElementById('character-select')?.value || 'ranger';

    const mapCfg = MAP_PRESETS[mapKey] || MAP_PRESETS.city;
    const lvlCfg = LEVEL_PRESETS[lvlKey] || LEVEL_PRESETS[1];
    const clsCfg = CHARACTER_CLASSES[clsKey] || CHARACTER_CLASSES.ranger;

    document.getElementById('map-preview-title').textContent = mapCfg.title;
    document.getElementById('map-preview-desc').textContent = mapCfg.desc;
    document.getElementById('hud-map').textContent = mapCfg.chip;

    const previewBox = document.getElementById('map-preview');
    previewBox.className = `map-preview ${mapCfg.previewClass}`;

    document.getElementById('class-perk-title').textContent = clsCfg.perkTitle;
    document.getElementById('class-role-tag').textContent = clsCfg.roleTag;
    document.getElementById('class-perk-desc').textContent = clsCfg.perkDesc;

    const badgesContainer = document.getElementById('class-stats-badges');
    if (badgesContainer && clsCfg.badges) {
        badgesContainer.innerHTML = clsCfg.badges.map(b =>
            `<span class="px-2 py-0.5 rounded bg-slate-900 border border-slate-700 text-slate-200">${b}</span>`
        ).join('');
    }

    renderZombieIntel(mapKey);

    const threatEl = document.getElementById('threat-label');
    threatEl.textContent = lvlCfg.label;
    threatEl.style.color = lvlCfg.color;
    document.getElementById('threat-desc').textContent = lvlCfg.desc;
    document.getElementById('hud-level').textContent = selectedGameMode === 'coop' ? lvlCfg.chip : selectedGameMode.toUpperCase();

    document.body.className = mapCfg.bodyClass;
    if (scene) {
        scene.background = new THREE.Color(mapCfg.bg);
        scene.fog = new THREE.FogExp2(mapCfg.fog, mapCfg.fogDensity);
        if (currentBuiltMap !== mapKey) {
            buildMapEnvironment(mapKey);
        }
    }
    if (ambientDustPoints) {
        const dustColors = {
            forest: 0x86efac,
            cemetery: 0xd8b4fe,
            mall: 0xfda4af,
            city: 0x94a3b8
        };
        ambientDustPoints.material.color.setHex(dustColors[mapKey] || 0x94a3b8);
        ambientDustPoints.material.size = 0.16;
    }
}

function resetGame() {
    applyDeploymentPreview();

    const customName = document.getElementById('player-name-input')?.value.trim();
    if (customName) player.name = customName.toUpperCase();

    const selectedClass = document.getElementById('character-select')?.value || 'ranger';
    player.survivorClass = selectedClass;
    const cls = CHARACTER_CLASSES[selectedClass] || CHARACTER_CLASSES.ranger;

    player.maxHealth = cls.maxHealth;
    player.magSize = cls.magSize;
    player.ammoReserve = cls.reserve;
    player.isDead = false;
    player.respawnTimer = 0;
    document.getElementById('respawn-overlay')?.classList.add('hidden');

    document.getElementById('hud-class-badge').textContent = cls.label;
    if (gunAccentMesh) {
        const rifleAccent = selectedGameMode === 'tdm'
            ? (player.team === 'red' ? 0xf43f5e : 0x38bdf8)
            : cls.gunAccent;
        gunAccentMesh.material.color.setHex(rifleAccent);
    }

    zombies.forEach(z => scene.remove(z.mesh));
    zombies.length = 0;
    pickups.forEach(p => scene.remove(p.mesh));
    pickups.length = 0;
    particles.forEach(p => scene.remove(p.mesh));
    particles.length = 0;

    const spawn = getSpawnPointForPlayer();
    player.position.set(spawn.x, PLAYER_HEIGHT, spawn.z);
    player.velocity.set(0, 0, 0);
    player.yaw = spawn.yaw;
    player.pitch = 0;
    player.health = player.maxHealth;
    player.stamina = 100;
    player.ammoMag = player.magSize;
    player.isReloading = false;
    player.reloadTimer = 0;
    player.fireCooldown = 0;
    player.recoilOffset = 0;
    player.flashlightOn = true;
    player.dotTimer = 0;
    player.dotDamagePerSec = 0;
    player.dotTickAccum = 0;
    player.blurTimer = 0;
    if (blurOverlay) blurOverlay.classList.remove('active');
    flashlight.visible = true;

    // Reset PvP scores
    pvpStats.myKills = 0;
    pvpStats.myDeaths = 0;
    pvpStats.redScore = 0;
    pvpStats.blueScore = 0;

    const lvlKey = document.getElementById('level-select')?.value || '1';
    const startWaveNum = (LEVEL_PRESETS[lvlKey] || LEVEL_PRESETS[1]).startWave;
    stats.wave = startWaveNum;
    stats.kills = 0;
    stats.score = 0;
    stats.zombiesToSpawn = 0;
    stats.spawnTimer = 0;

    document.getElementById('reload-indicator').classList.add('hidden');
    document.getElementById('low-ammo-warning').classList.add('hidden');

    mp.refreshAllRemoteAppearances();
    mp.updateSquadUI();

    if (selectedGameMode === 'coop') {
        startWave(startWaveNum);
    } else {
        const banner = document.getElementById('wave-banner');
        const bannerText = document.getElementById('wave-banner-text');
        bannerText.textContent = selectedGameMode === 'tdm'
            ? `${player.team.toUpperCase()} TEAM — FIRST TO 15 KILLS`
            : 'FREE-FOR-ALL — FIRST TO 15 KILLS';
        banner.classList.remove('opacity-0');
        setTimeout(() => banner.classList.add('opacity-0'), 3000);
    }

    updateHUD();
}

function requestPlay(fromNetworkStart = false) {
    sound.init();
    const mapKey = document.getElementById('map-select')?.value || 'city';
    const lvlKey = document.getElementById('level-select')?.value || '1';

    if (gameState === 'START' || gameState === 'GAMEOVER') {
        resetGame();
        if (mp.isHost && !fromNetworkStart && mp.remotePlayers.size > 0) {
            mp.broadcast({
                type: 'start_match',
                gameMode: selectedGameMode,
                map: mapKey,
                level: lvlKey
            });
        }
    }
    sound.startMapBGM(mapKey);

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
    settingsModal.classList.add('hidden');
    hud.classList.remove('hidden');
    crosshair.classList.remove('hidden');
    touchControls.classList.toggle('active', isTouchDevice);
    clock.getDelta();
}

function resetJoystick() {
    moveTouchId = null;
    keys.w = false;
    keys.a = false;
    keys.s = false;
    keys.d = false;
    touchJoystickKnob.style.transform = 'translate(0, 0)';
}

function resetLookTouch() {
    lookTouchId = null;
}

function clearControlInputs() {
    Object.keys(keys).forEach((key) => { keys[key] = false; });
    isMouseDown = false;
    resetJoystick();
    resetLookTouch();
}

function pauseGame() {
    if (gameState !== 'PLAYING') return;
    gameState = 'PAUSED';
    sound.stopMapBGM();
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
    sound.stopMapBGM();
    clearControlInputs();
    if (blurOverlay) blurOverlay.classList.remove('active');
    document.getElementById('respawn-overlay')?.classList.add('hidden');
    if (document.pointerLockElement === canvas) {
        document.exitPointerLock();
    }
    hud.classList.add('hidden');
    crosshair.classList.add('hidden');
    touchControls.classList.remove('active');
    pauseScreen.classList.add('hidden');
    gameoverScreen.classList.add('hidden');
    startScreen.classList.remove('hidden');
    mp.renderLobbyRoster();
}

function triggerGameOver() {
    gameState = 'GAMEOVER';
    sound.stopMapBGM();
    clearControlInputs();
    if (blurOverlay) blurOverlay.classList.remove('active');
    if (document.pointerLockElement === canvas) {
        document.exitPointerLock();
    }

    document.getElementById('gameover-subtitle').textContent = 'SIGNAL LOST';
    document.getElementById('gameover-title').textContent = 'YOU WERE OVERRUN';
    document.getElementById('gameover-desc').textContent = 'The horde breached your perimeter.';

    document.getElementById('final-stat1-label').textContent = 'Wave';
    document.getElementById('final-wave').textContent = stats.wave;
    document.getElementById('final-stat2-label').textContent = 'Kills';
    document.getElementById('final-kills').textContent = stats.kills;
    document.getElementById('final-stat3-label').textContent = 'Score';
    document.getElementById('final-score').textContent = stats.score;

    hud.classList.add('hidden');
    crosshair.classList.add('hidden');
    touchControls.classList.remove('active');
    pauseScreen.classList.add('hidden');
    gameoverScreen.classList.remove('hidden');
}

// Desktop Mouse Look & Pointer Lock
document.addEventListener('pointerlockchange', () => {
    if (document.pointerLockElement === canvas) {
        showGameplay();
    } else if (gameState === 'PLAYING' && !isTouchDevice) {
        pauseGame();
    }
});

document.addEventListener('mousemove', (event) => {
    if (gameState !== 'PLAYING' || isTouchDevice) return;
    const sensitivity = 0.0022 * lookSensitivityScale;
    player.yaw -= event.movementX * sensitivity;
    player.pitch -= event.movementY * sensitivity;
    const maxPitch = Math.PI / 2 - 0.05;
    player.pitch = Math.max(-maxPitch, Math.min(maxPitch, player.pitch));
});

document.addEventListener('mousedown', (event) => {
    if (gameState === 'PLAYING' && !isTouchDevice && event.button === 0) {
        isMouseDown = true;
        shootWeapon();
    }
});

document.addEventListener('mouseup', (event) => {
    if (event.button === 0) isMouseDown = false;
});

document.addEventListener('keydown', (event) => {
    if (gameState !== 'PLAYING') return;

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

// --- RELIABLE MULTI-TOUCH JOYSTICK & LOOK ENGINE ---
function handleJoystickMove(clientX, clientY) {
    const rect = touchJoystick.getBoundingClientRect();
    const maxDistance = rect.width * 0.34;
    const dx = clientX - (rect.left + rect.width / 2);
    const dy = clientY - (rect.top + rect.height / 2);
    const distance = Math.hypot(dx, dy);
    const scale = distance > maxDistance ? maxDistance / distance : 1;
    const x = dx * scale;
    const y = dy * scale;
    touchJoystickKnob.style.transform = `translate(${x}px, ${y}px)`;

    const deadzone = maxDistance * 0.28;
    keys.a = x < -deadzone;
    keys.d = x > deadzone;
    keys.w = y < -deadzone;
    keys.s = y > deadzone;
}

touchJoystick.addEventListener('touchstart', (e) => {
    if (gameState !== 'PLAYING' || isEditingHudLayout) return;
    e.preventDefault();
    e.stopPropagation();
    if (moveTouchId === null && e.changedTouches.length > 0) {
        const t = e.changedTouches[0];
        moveTouchId = t.identifier;
        handleJoystickMove(t.clientX, t.clientY);
    }
}, { passive: false });

touchJoystick.addEventListener('touchmove', (e) => {
    if (moveTouchId === null || isEditingHudLayout) return;
    e.preventDefault();
    e.stopPropagation();
    for (let i = 0; i < e.changedTouches.length; i++) {
        const t = e.changedTouches[i];
        if (t.identifier === moveTouchId) {
            handleJoystickMove(t.clientX, t.clientY);
            break;
        }
    }
}, { passive: false });

touchJoystick.addEventListener('touchend', (e) => {
    for (let i = 0; i < e.changedTouches.length; i++) {
        if (e.changedTouches[i].identifier === moveTouchId) {
            resetJoystick();
            break;
        }
    }
});
touchJoystick.addEventListener('touchcancel', resetJoystick);

touchLookArea.addEventListener('touchstart', (e) => {
    if (gameState !== 'PLAYING' || isEditingHudLayout) return;
    e.preventDefault();
    for (let i = 0; i < e.changedTouches.length; i++) {
        const t = e.changedTouches[i];
        if (t.identifier !== moveTouchId && lookTouchId === null) {
            lookTouchId = t.identifier;
            lastLookX = t.clientX;
            lastLookY = t.clientY;
            break;
        }
    }
}, { passive: false });

touchLookArea.addEventListener('touchmove', (e) => {
    if (gameState !== 'PLAYING' || lookTouchId === null || isEditingHudLayout) return;
    e.preventDefault();
    for (let i = 0; i < e.changedTouches.length; i++) {
        const t = e.changedTouches[i];
        if (t.identifier === lookTouchId) {
            const dx = t.clientX - lastLookX;
            const dy = t.clientY - lastLookY;

            if (Math.abs(dx) < 180 && Math.abs(dy) < 180) {
                const sensitivity = 0.0055 * lookSensitivityScale;
                player.yaw -= dx * sensitivity;
                player.pitch -= dy * sensitivity;
                const maxPitch = Math.PI / 2 - 0.05;
                player.pitch = Math.max(-maxPitch, Math.min(maxPitch, player.pitch));
            }

            lastLookX = t.clientX;
            lastLookY = t.clientY;
            break;
        }
    }
}, { passive: false });

touchLookArea.addEventListener('touchend', (e) => {
    for (let i = 0; i < e.changedTouches.length; i++) {
        if (e.changedTouches[i].identifier === lookTouchId) {
            resetLookTouch();
            break;
        }
    }
});
touchLookArea.addEventListener('touchcancel', resetLookTouch);

window.addEventListener('touchend', (e) => {
    if (e.touches.length === 0) {
        resetJoystick();
        resetLookTouch();
    }
});

// --- MOBILE ACTION BUTTONS ---
document.querySelectorAll('[data-touch-action]').forEach((button) => {
    const action = button.dataset.touchAction;
    let btnTouchId = null;
    let btnLastX = 0;
    let btnLastY = 0;

    button.addEventListener('touchstart', (e) => {
        if (gameState !== 'PLAYING' || isEditingHudLayout) return;
        e.preventDefault();
        e.stopPropagation();
        const t = e.changedTouches[0];
        btnTouchId = t.identifier;
        btnLastX = t.clientX;
        btnLastY = t.clientY;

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
    }, { passive: false });

    button.addEventListener('touchmove', (e) => {
        if (gameState !== 'PLAYING' || action !== 'fire' || btnTouchId === null || isEditingHudLayout) return;
        e.preventDefault();
        e.stopPropagation();
        for (let i = 0; i < e.changedTouches.length; i++) {
            const t = e.changedTouches[i];
            if (t.identifier === btnTouchId) {
                const dx = t.clientX - btnLastX;
                const dy = t.clientY - btnLastY;
                const sensitivity = 0.0052 * lookSensitivityScale;
                player.yaw -= dx * sensitivity;
                player.pitch -= dy * sensitivity;
                const maxPitch = Math.PI / 2 - 0.05;
                player.pitch = Math.max(-maxPitch, Math.min(maxPitch, player.pitch));
                btnLastX = t.clientX;
                btnLastY = t.clientY;
                break;
            }
        }
    }, { passive: false });

    const endBtn = (e) => {
        for (let i = 0; i < e.changedTouches.length; i++) {
            if (e.changedTouches[i].identifier === btnTouchId) {
                btnTouchId = null;
                if (action === 'fire') isMouseDown = false;
                if (action === 'jump') keys.space = false;
                if (action === 'sprint') keys.shift = false;
                break;
            }
        }
    };

    button.addEventListener('touchend', endBtn);
    button.addEventListener('touchcancel', endBtn);
});

// --- 12. MOBILE HUD LAYOUT CUSTOMIZER ---
const HUD_LAYOUT_STORAGE_KEY = 'deadcity_mobile_hud_layout_v1';
const hudEditorBar = document.getElementById('hud-editor-bar');
const hudScaleSlider = document.getElementById('hud-scale-slider');
const hudScaleVal = document.getElementById('hud-scale-val');
const hudSelectedLabel = document.getElementById('hud-editor-selected');

let selectedHudControlKey = 'joystick';
let customHudLayout = {};

function getEditableHudControls() {
    return {
        joystick: { el: touchJoystick, label: 'MOVE JOYSTICK' },
        fire: { el: document.querySelector('[data-touch-action="fire"]'), label: 'FIRE BUTTON' },
        jump: { el: document.querySelector('[data-touch-action="jump"]'), label: 'JUMP BUTTON' },
        sprint: { el: document.querySelector('[data-touch-action="sprint"]'), label: 'SPRINT BUTTON' },
        reload: { el: document.querySelector('[data-touch-action="reload"]'), label: 'RELOAD BUTTON' },
        flashlight: { el: document.querySelector('[data-touch-action="flashlight"]'), label: 'LIGHT BUTTON' },
        pause: { el: document.getElementById('touch-pause'), label: 'PAUSE BUTTON' }
    };
}

function loadSavedHudLayout() {
    try {
        const raw = localStorage.getItem(HUD_LAYOUT_STORAGE_KEY);
        customHudLayout = raw ? JSON.parse(raw) : {};
    } catch {
        customHudLayout = {};
    }
    applySavedHudLayout();
}

function applySavedHudLayout() {
    const controls = getEditableHudControls();
    Object.entries(controls).forEach(([key, item]) => {
        if (!item.el) return;
        const cfg = customHudLayout[key];
        if (cfg) {
            item.el.style.position = 'fixed';
            item.el.style.left = `${cfg.x}px`;
            item.el.style.top = `${cfg.y}px`;
            item.el.style.right = 'auto';
            item.el.style.bottom = 'auto';
            item.el.style.transform = `scale(${cfg.scale || 1})`;
            item.el.style.transformOrigin = 'top left';
        } else {
            item.el.style.position = '';
            item.el.style.left = '';
            item.el.style.top = '';
            item.el.style.right = '';
            item.el.style.bottom = '';
            item.el.style.transform = '';
            item.el.style.transformOrigin = '';
        }
    });
}

function selectHudControl(key) {
    selectedHudControlKey = key;
    const controls = getEditableHudControls();
    Object.entries(controls).forEach(([k, item]) => {
        if (!item.el) return;
        item.el.classList.toggle('hud-selected-control', k === key);
    });
    const active = controls[key];
    const scale = customHudLayout[key]?.scale || 1.0;
    if (hudSelectedLabel && active) {
        hudSelectedLabel.textContent = `EDITING: ${active.label}`;
    }
    if (hudScaleSlider) hudScaleSlider.value = scale;
    if (hudScaleVal) hudScaleVal.textContent = `${Math.round(scale * 100)}%`;
}

function openHudLayoutEditor() {
    isEditingHudLayout = true;
    settingsModal.classList.add('hidden');
    touchControls.classList.add('active', 'editing-layout');
    hudEditorBar.classList.remove('hidden');
    selectHudControl('joystick');
}

function closeHudLayoutEditor(saveToDisk = true) {
    isEditingHudLayout = false;
    touchControls.classList.remove('editing-layout');
    hudEditorBar.classList.add('hidden');
    Object.values(getEditableHudControls()).forEach(item => {
        if (item.el) item.el.classList.remove('hud-selected-control');
    });

    if (saveToDisk) {
        try {
            localStorage.setItem(HUD_LAYOUT_STORAGE_KEY, JSON.stringify(customHudLayout));
        } catch (e) {
            console.warn('Could not save HUD layout:', e);
        }
    }

    if (gameState !== 'PLAYING' || !isTouchDevice) {
        touchControls.classList.remove('active');
    }
}

function initHudDragHandlers() {
    const controls = getEditableHudControls();

    Object.entries(controls).forEach(([key, item]) => {
        const el = item.el;
        if (!el) return;

        let dragging = false;
        let offsetX = 0;
        let offsetY = 0;

        const startDrag = (clientX, clientY) => {
            if (!isEditingHudLayout) return;
            dragging = true;
            selectHudControl(key);

            const rect = el.getBoundingClientRect();
            const currentScale = customHudLayout[key]?.scale || 1.0;
            el.style.position = 'fixed';
            el.style.left = `${rect.left}px`;
            el.style.top = `${rect.top}px`;
            el.style.right = 'auto';
            el.style.bottom = 'auto';
            el.style.transform = `scale(${currentScale})`;
            el.style.transformOrigin = 'top left';

            offsetX = clientX - rect.left;
            offsetY = clientY - rect.top;
        };

        const moveDrag = (clientX, clientY) => {
            if (!dragging || !isEditingHudLayout) return;
            const rect = el.getBoundingClientRect();
            const maxX = Math.max(0, window.innerWidth - rect.width);
            const maxY = Math.max(0, window.innerHeight - rect.height);
            const clampedX = Math.max(0, Math.min(maxX, clientX - offsetX));
            const clampedY = Math.max(0, Math.min(maxY, clientY - offsetY));

            el.style.left = `${clampedX}px`;
            el.style.top = `${clampedY}px`;

            customHudLayout[key] = {
                x: Math.round(clampedX),
                y: Math.round(clampedY),
                scale: customHudLayout[key]?.scale || 1.0
            };
        };

        const stopDrag = () => {
            dragging = false;
        };

        el.addEventListener('touchstart', (e) => {
            if (!isEditingHudLayout) return;
            e.preventDefault();
            e.stopPropagation();
            const t = e.changedTouches[0];
            startDrag(t.clientX, t.clientY);
        }, { passive: false });

        el.addEventListener('touchmove', (e) => {
            if (!dragging || !isEditingHudLayout) return;
            e.preventDefault();
            e.stopPropagation();
            const t = e.changedTouches[0];
            moveDrag(t.clientX, t.clientY);
        }, { passive: false });

        el.addEventListener('touchend', stopDrag);
        el.addEventListener('touchcancel', stopDrag);

        el.addEventListener('mousedown', (e) => {
            if (!isEditingHudLayout) return;
            e.preventDefault();
            e.stopPropagation();
            startDrag(e.clientX, e.clientY);
        });
        window.addEventListener('mousemove', (e) => moveDrag(e.clientX, e.clientY));
        window.addEventListener('mouseup', stopDrag);
    });
}

document.getElementById('btn-edit-hud-layout')?.addEventListener('click', openHudLayoutEditor);

hudScaleSlider?.addEventListener('input', (e) => {
    const scale = parseFloat(e.target.value) || 1.0;
    hudScaleVal.textContent = `${Math.round(scale * 100)}%`;

    const controls = getEditableHudControls();
    const item = controls[selectedHudControlKey];
    if (!item || !item.el) return;

    const rect = item.el.getBoundingClientRect();
    const x = customHudLayout[selectedHudControlKey]?.x ?? Math.round(rect.left);
    const y = customHudLayout[selectedHudControlKey]?.y ?? Math.round(rect.top);

    customHudLayout[selectedHudControlKey] = { x, y, scale };
    applySavedHudLayout();
    selectHudControl(selectedHudControlKey);
});

document.getElementById('btn-hud-reset')?.addEventListener('click', () => {
    customHudLayout = {};
    localStorage.removeItem(HUD_LAYOUT_STORAGE_KEY);
    applySavedHudLayout();
    selectHudControl(selectedHudControlKey);
});

document.getElementById('btn-hud-save')?.addEventListener('click', () => {
    closeHudLayoutEditor(true);
});

// --- UI & SETTINGS EVENT LISTENERS ---
function selectGameMode(mode, silent = false) {
    const modes = {
        coop: { label: 'CO-OP SURVIVAL', startLabel: 'DEPLOY INTO SECTOR' },
        tdm: { label: 'TEAM DEATHMATCH', startLabel: 'DEPLOY INTO TDM' },
        ffa: { label: 'FREE-FOR-ALL', startLabel: 'DEPLOY INTO FFA' }
    };
    const selectedMode = modes[mode];
    if (!selectedMode) return;

    selectedGameMode = mode;
    document.querySelectorAll('[data-gamemode]').forEach((button) => {
        const isSelected = button.dataset.gamemode === selectedGameMode;
        button.classList.toggle('active', isSelected);
        button.setAttribute('aria-pressed', String(isSelected));
    });

    const isCoop = mode === 'coop';
    const isTdm = mode === 'tdm';
    const modeBadge = document.getElementById('mode-badge');
    modeBadge.textContent = selectedMode.label;
    modeBadge.classList.toggle('text-emerald-400', isCoop);
    modeBadge.classList.toggle('text-cyan-400', isTdm);
    modeBadge.classList.toggle('text-rose-400', mode === 'ffa');

    // Show Red vs Blue Team picker before start in Team Deathmatch
    document.getElementById('team-select-panel')?.classList.toggle('hidden', !isTdm);
    document.getElementById('btn-switch-team')?.classList.toggle('hidden', !isTdm);

    document.getElementById('level-select-wrapper').classList.toggle('hidden', !isCoop);
    document.getElementById('zombie-intel-section').classList.toggle('hidden', !isCoop);
    document.querySelector('.threat-card').classList.toggle('hidden', !isCoop);
    document.getElementById('btn-start').textContent = selectedMode.startLabel;

    document.getElementById('hud-coop-stats').classList.toggle('hidden', !isCoop);
    document.getElementById('hud-pvp-stats').classList.toggle('hidden', isCoop);
    document.getElementById('hud-tdm-scores').classList.toggle('hidden', !isTdm);

    applyDeploymentPreview();
    mp.updateSquadUI();
    if (!silent) {
        mp.broadcastLobbyUpdate();
    } else {
        mp.renderLobbyRoster();
    }
}

document.querySelectorAll('[data-gamemode]').forEach((button) => {
    button.addEventListener('click', () => selectGameMode(button.dataset.gamemode));
});

// Pre-match Red vs Blue Team Selector Listeners
document.getElementById('btn-choose-red')?.addEventListener('click', () => selectTeam('red'));
document.getElementById('btn-choose-blue')?.addEventListener('click', () => selectTeam('blue'));
document.getElementById('btn-switch-team')?.addEventListener('click', () => {
    selectTeam(player.team === 'red' ? 'blue' : 'red');
});

// Ready Up Button Listener
document.getElementById('btn-toggle-ready')?.addEventListener('click', () => {
    player.isReady = !player.isReady;
    const btn = document.getElementById('btn-toggle-ready');
    if (btn) {
        btn.textContent = player.isReady ? 'READY ✓' : 'READY UP';
        btn.className = player.isReady
            ? 'px-3 py-1.5 rounded-lg bg-emerald-500/25 hover:bg-emerald-500/35 border border-emerald-500/70 text-emerald-300 font-hud text-[9px] font-bold cursor-pointer'
            : 'px-3 py-1.5 rounded-lg bg-amber-500/20 hover:bg-amber-500/30 border border-amber-500/60 text-amber-300 font-hud text-[9px] font-bold cursor-pointer';
    }
    mp.broadcastLobbyUpdate();
});

document.getElementById('player-name-input')?.addEventListener('input', (e) => {
    const val = e.target.value.trim();
    if (val) player.name = val.toUpperCase();
    mp.broadcastLobbyUpdate();
});

selectGameMode(selectedGameMode, true);
selectTeam('red', true);

document.getElementById('touch-pause').addEventListener('click', () => {
    if (!isEditingHudLayout) pauseGame();
});
document.getElementById('btn-start').addEventListener('click', () => requestPlay(false));
document.getElementById('btn-resume').addEventListener('click', () => requestPlay(false));
document.getElementById('btn-play-again').addEventListener('click', () => requestPlay(false));
document.getElementById('btn-restart-pause').addEventListener('click', () => {
    resetGame();
    sound.startMapBGM(document.getElementById('map-select')?.value || 'city');
    if (isTouchDevice) showGameplay();
    else canvas.requestPointerLock();
});
document.getElementById('btn-menu-pause').addEventListener('click', returnToMainMenu);
document.getElementById('btn-menu-gameover').addEventListener('click', returnToMainMenu);

document.getElementById('btn-open-settings-start').addEventListener('click', () => {
    settingsModal.classList.remove('hidden');
});
document.getElementById('btn-open-settings-pause').addEventListener('click', () => {
    settingsModal.classList.remove('hidden');
});
document.getElementById('btn-close-settings').addEventListener('click', () => {
    settingsModal.classList.add('hidden');
});
document.getElementById('btn-save-settings').addEventListener('click', () => {
    settingsModal.classList.add('hidden');
});

document.querySelectorAll('.gfx-btn').forEach(btn => {
    btn.addEventListener('click', () => {
        applyGraphicsQuality(btn.dataset.gfx);
    });
});

document.getElementById('setting-sensitivity').addEventListener('input', (e) => {
    lookSensitivityScale = parseFloat(e.target.value) || 1.0;
    document.getElementById('setting-sens-val').textContent = lookSensitivityScale.toFixed(1) + 'x';
});

document.getElementById('setting-bgm').addEventListener('input', (e) => {
    const val = parseInt(e.target.value, 10);
    sound.setBGMVolume(val / 100);
    document.getElementById('setting-bgm-val').textContent = val === 0 ? 'OFF' : `${val}%`;
});

document.getElementById('setting-brightness').addEventListener('input', (e) => {
    const val = parseInt(e.target.value, 10) || 100;
    applyBrightness(val / 100);
    document.getElementById('setting-brightness-val').textContent = `${val}%`;
});

document.getElementById('map-select').addEventListener('change', () => {
    applyDeploymentPreview();
    mp.broadcastLobbyUpdate();
});
document.getElementById('level-select').addEventListener('change', () => {
    applyDeploymentPreview();
    mp.broadcastLobbyUpdate();
});
document.getElementById('character-select').addEventListener('change', () => {
    applyDeploymentPreview();
    mp.broadcastLobbyUpdate();
});

document.getElementById('btn-join-id').addEventListener('click', () => {
    mp.joinHost(document.getElementById('join-peer-id').value);
});
document.getElementById('btn-copy-id').addEventListener('click', async () => {
    const peerId = document.getElementById('my-peer-id').value;
    if (peerId && peerId !== 'GENERATING...') {
        await navigator.clipboard.writeText(peerId);
    }
});

function handleViewportResize() {
    if (!camera || !renderer) return;
    resetJoystick();
    resetLookTouch();
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
}

window.addEventListener('resize', handleViewportResize);
window.addEventListener('orientationchange', () => {
    setTimeout(handleViewportResize, 120);
});

function animate() {
    requestAnimationFrame(animate);
    const dt = Math.min(clock.getDelta(), 0.1);
    const elapsed = clock.elapsedTime;
    updateEnvironmentAnimations(elapsed, dt);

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
    loadSavedHudLayout();
    initHudDragHandlers();
    mp.init();
    animate();
});