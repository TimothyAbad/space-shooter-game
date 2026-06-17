// Retro Space Shooter — Milestone 3: Boss, Second Level & Full Game Loop

const W = 480;
const H = 640;
const PLAYER_SPEED  = 220;
const BULLET_SPEED  = 520;
const FIRE_COOLDOWN = 200;
const PLAYER_MAX_HP = 50;
const PLAYER_LIVES  = 3;
const DAMAGE_LASER  = 5;
const DAMAGE_RAM    = 8;

const BASE      = 'Legacy Collection/Assets/';
const BG_BASE   = BASE + 'Warped/Environments/space_background_pack/Old Version/layers/';
const BLUE_BASE = BASE + 'Warped/Environments/space_background_pack/Blue Version/layered/';
const TEAL_BASE = BASE + 'Warped/Environments/top-down-space-environment/PNG/';
const SHIP_BASE = BASE + 'Warped/Misc/asteroid-fighter Pack/PNG/';
const FX_BASE   = BASE + 'Explosions and Magic/';

const WAVE_CONFIG = [
    { count: 90, spawnDelay: 650, maxSpeed: 280 },
];
const WAVE_CONFIG_L2 = [
    { count: 63, spawnDelay: 950, maxSpeed: 230 },
];
const WAVE_CONFIG_L3 = [
    { count: 55, spawnDelay: 1100, maxSpeed: 310 },
];
const BOSS_HP         = [65, 65, 80];
const BOSS_BONUS      = 2000;
const WAVE_CLEAR_BONUS = 500;
const PU_DURATION = { dual: 12000, spread: 15000 };

// ── Leaderboard helpers ────────────────────────────────────────────────────────
function getLB() {
    try { return JSON.parse(localStorage.getItem('rssLB') || '[]'); } catch { return []; }
}
function saveLB(name, score) {
    const lb = getLB();
    lb.push({ name: name.slice(0, 3).toUpperCase(), score });
    lb.sort((a, b) => b.score - a.score);
    lb.splice(5);
    localStorage.setItem('rssLB', JSON.stringify(lb));
}
function qualifiesLB(score) {
    const lb = getLB();
    return lb.length < 5 || score > lb[lb.length - 1].score;
}

// ─────────────────────────────────────────────────────────────────────────────
// Boot Scene
// ─────────────────────────────────────────────────────────────────────────────
class BootScene extends Phaser.Scene {
    constructor() { super('Boot'); }

    preload() {
        this.add.rectangle(W / 2, H / 2, 304, 14, 0x222233);
        const bar = this.add.rectangle(W / 2 - 150, H / 2, 0, 10, 0x4488ff).setOrigin(0, 0.5);
        this.load.on('progress', v => { bar.width = 300 * v; });
        this.add.text(W / 2, H / 2 - 28, 'LOADING', {
            fontFamily: 'monospace', fontSize: '16px', color: '#8899aa'
        }).setOrigin(0.5);

        // Level 1 backgrounds
        this.load.image('bg',         BG_BASE + 'parallax-space-backgound.png');
        this.load.image('stars',      BG_BASE + 'parallax-space-stars.png');
        this.load.image('farPlanets', BG_BASE + 'parallax-space-far-planets.png');
        this.load.image('ringPlanet', BG_BASE + 'parallax-space-ring-planet.png');
        this.load.image('bigPlanet',  BG_BASE + 'parallax-space-big-planet.png');

        // Level 2 backgrounds (blue nebula)
        this.load.image('blueBack',        BLUE_BASE + 'blue-back.png');
        this.load.image('blueStars',       BLUE_BASE + 'blue-stars.png');
        this.load.image('bluePlanetBig',   BLUE_BASE + 'prop-planet-big.png');
        this.load.image('bluePlanetSmall', BLUE_BASE + 'prop-planet-small.png');

        // Level 3 backgrounds (teal nebula)
        this.load.image('tealBack',   TEAL_BASE + 'layers/stage-back.png');
        this.load.image('eclipse1',   TEAL_BASE + 'layers/cut-out-sprites/eclipse-1.png');
        this.load.image('eclipse2',   TEAL_BASE + 'layers/cut-out-sprites/eclipse-2.png');

        // Boss 3 frames — spaceship-unit heavy cruiser
        const BOSS3_BASE = BASE + 'Warped/Characters/spaceship-unit/Sprites/Ship/';
        for (let i = 1; i <= 4; i++) {
            this.load.image(`bossC${i}`, BOSS3_BASE + `frame${i}.png`);
        }

        // Level 1 enemy ship — top-down-shooter enemy-02 (4 frames)
        const E02_BASE = BASE + 'Warped/Characters/top-down-shooter-enemies/sprites/enemy-02/';
        this.load.image('e02_0', E02_BASE + '_0000_Layer-1.png');
        this.load.image('e02_1', E02_BASE + '_0001_Layer-2.png');
        this.load.image('e02_2', E02_BASE + '_0002_Layer-3.png');
        this.load.image('e02_3', E02_BASE + '_0003_Layer-4.png');

        // Level 3 enemy ship — top-down-shooter enemy-03 (4 frames)
        const E03_BASE = BASE + 'Warped/Characters/top-down-shooter-enemies/sprites/enemy-03/';
        this.load.image('e03_0', E03_BASE + '_0000_Layer-1.png');
        this.load.image('e03_1', E03_BASE + '_0001_Layer-2.png');
        this.load.image('e03_2', E03_BASE + '_0002_Layer-3.png');
        this.load.image('e03_3', E03_BASE + '_0003_Layer-4.png');

        // Level 2 enemy ship — top-down-shooter enemy-01 (5 frames)
        const E01_BASE = BASE + 'Warped/Characters/top-down-shooter-enemies/sprites/enemy-01/';
        this.load.image('e01_0', E01_BASE + '_0000_Layer-1.png');
        this.load.image('e01_1', E01_BASE + '_0001_Layer-2.png');
        this.load.image('e01_2', E01_BASE + '_0002_Layer-3.png');
        this.load.image('e01_3', E01_BASE + '_0003_4.png');
        this.load.image('e01_4', E01_BASE + '_0004_5.png');

        // Level 1 alien enemy ships
        this.load.image('alienShip1', 'Ship_Alien_Assets/png/ship (1).png');
        this.load.image('alienShip3', 'Ship_Alien_Assets/png/ship (3).png');
        this.load.image('alienShip8', 'Ship_Alien_Assets/png/ship (8).png');
        // Level 1 boss ship
        this.load.image('alienBoss1', 'Ship_Alien_Assets/png/ship (16).png');
        // Level 2 boss ship
        this.load.image('alienBoss2', 'Ship_Alien_Assets/png/ship (15).png');

        // Militaristic fighter enemies (opengameart top-down space fighters)
        this.load.image('fighter1',     'assets/enemy_ships/Fighter1.png');
        this.load.image('fighter1b',    'assets/enemy_ships/Fighter1B.png');
        this.load.image('fighter2',     'assets/enemy_ships/Fighter2.png');
        this.load.image('fighter2b',    'assets/enemy_ships/Fighter2B.png');
        this.load.image('fighter3',     'assets/enemy_ships/Fighter3.png');
        this.load.image('fighter4',     'assets/enemy_ships/Fighter4.png');
        this.load.image('fighter5',     'assets/enemy_ships/Fighter5.png');
        this.load.image('corvette',     'assets/enemy_ships/Corvette.png');
        this.load.image('assaultboat',  'assets/enemy_ships/Assaultboat.png');
        this.load.image('assaultboatb', 'assets/enemy_ships/AssaultboatB.png');
        this.load.image('enemy_laser',  'assets/enemy_laser.png');

        // Boss ships (opengameart spaceships top-down)
        for (let i = 1; i <= 13; i++) {
            this.load.image(`newBoss${i}`, `assets/bosses/${i}.png`);
        }

        // Intro scene — sci-fi interior platform
        const SFI_BASE = BASE + 'Warped/Environments/sci-fi-interior-platform/PNG/';
        this.load.image('sfiBack', SFI_BASE + 'background.png');

        // Boss backdrop planet (120×120)
        this.load.image('planet', SHIP_BASE + 'planet.png');

        // Ship frames (48×48)
        this.load.image('ship1', SHIP_BASE + 'ship sprites/frame1.png');
        this.load.image('ship2', SHIP_BASE + 'ship sprites/frame2.png');

        // Boss 1 frames — dedicated mechanical boss sprite
        const BOSS1_BASE = BASE + 'Warped/Characters/top-down-boss/PNG/sprites/boss/';
        for (let i = 0; i < 5; i++) {
            this.load.image(`bossA${i}`, BOSS1_BASE + `_000${i}_Layer-${i + 1}.png`);
        }

        // Boss 2 / player ship — spread-wing ship-02
        const BOSS2_BASE = BASE + 'Warped/Characters/top-down-shooter-ship/sprites/ship 02/';
        for (let i = 0; i < 5; i++) {
            this.load.image(`bossB${i}`, BOSS2_BASE + `_000${i}_Layer-${i + 1}.png`);
        }

        // Player thruster exhaust frames
        const THR_BASE = BASE + 'Warped/Characters/top-down-shooter-ship/sprites/thrust/01/';
        this.load.image('thrA', THR_BASE + '_0000_Layer-2.png');
        this.load.image('thrB', THR_BASE + '_0001_Layer-1.png');

        // Bolt projectile frames (48×32 horizontal)
        for (let i = 1; i <= 4; i++) {
            this.load.image(`bolt${i}`, FX_BASE + `Warped shooting fx/Bolt/sprites/bolt${i}.png`);
        }

        // Waveform frames (95×32) — enemy lasers & spread shot
        for (let i = 1; i <= 4; i++) {
            this.load.image(`waveform${i}`, FX_BASE + `Warped shooting fx/waveform/sprites/waveform${i}.png`);
        }

        // Charged frames (63×48) — charged shot power-up
        for (let i = 1; i <= 6; i++) {
            this.load.image(`charged${i}`, FX_BASE + `Warped shooting fx/charged/sprites/charged${i}.png`);
        }

        // Spark (63×32) — hit effect only
        this.load.image('spark', FX_BASE + 'Warped shooting fx/spark/sprites/spark-preview1.png');
        // Muzzle flash — fire-ball (52×29, 3 frames)
        const FB_BASE = 'Legacy Collection/Assets/Explosions and Magic/Grotto-escape-2-FX/sprites/fire-ball/';
        for (let i = 0; i < 3; i++) {
            this.load.image(`muzzle${i}`, FB_BASE + `_000${i}_Layer-${i + 1}.png`);
        }

        // Explosion spritesheets
        this.load.spritesheet('expSmall', FX_BASE + 'Explosions pack/explosion-1-a/spritesheet.png',
            { frameWidth: 32, frameHeight: 32 });
        this.load.spritesheet('expMed', FX_BASE + 'Explosions pack/explosion-1-b/spritesheet.png',
            { frameWidth: 64, frameHeight: 64 });
        this.load.spritesheet('expAlt', FX_BASE + 'Explosions pack/explosion-1-f/Sprites.png',
            { frameWidth: 48, frameHeight: 48 });

        // Ground explosion: 9 individual 112×128 frames
        for (let i = 1; i <= 9; i++) {
            this.load.image(`gexp${i}`, FX_BASE + `Ground Explosion/sprites/explosion-animation${i}.png`);
        }

        // Enemy death: 448×64 → 7 frames at 64×64
        this.load.spritesheet('enemyDeath', FX_BASE + 'Grotto-escape-2-FX/spritesheets/enemy-death.png',
            { frameWidth: 64, frameHeight: 64 });

    }

    create() {
        this.anims.create({
            key: 'thruster',
            frames: [{ key: 'ship1' }, { key: 'ship2' }],
            frameRate: 6, repeat: -1
        });
        this.anims.create({
            key: 'bolt',
            frames: [{ key: 'bolt1' }, { key: 'bolt2' }, { key: 'bolt3' }, { key: 'bolt4' }],
            frameRate: 12, repeat: -1
        });
        this.anims.create({
            key: 'waveform',
            frames: [{ key: 'waveform1' }, { key: 'waveform2' }, { key: 'waveform3' }, { key: 'waveform4' }],
            frameRate: 14, repeat: -1
        });
        this.anims.create({
            key: 'charged',
            frames: [{ key: 'charged1' }, { key: 'charged2' }, { key: 'charged3' },
                     { key: 'charged4' }, { key: 'charged5' }, { key: 'charged6' }],
            frameRate: 14, repeat: -1
        });
        this.anims.create({
            key: 'muzzleFlash',
            frames: Array.from({ length: 3 }, (_, i) => ({ key: `muzzle${i}` })),
            frameRate: 20, repeat: 0
        });
        this.anims.create({ key: 'expSmall',
            frames: this.anims.generateFrameNumbers('expSmall', { start: 0, end: 7 }),
            frameRate: 20, repeat: 0 });
        this.anims.create({ key: 'expMed',
            frames: this.anims.generateFrameNumbers('expMed', { start: 0, end: 7 }),
            frameRate: 16, repeat: 0 });
        this.anims.create({ key: 'expAlt',
            frames: this.anims.generateFrameNumbers('expAlt', { start: 0, end: 7 }),
            frameRate: 16, repeat: 0 });
        this.anims.create({ key: 'gexp',
            frames: Array.from({ length: 9 }, (_, i) => ({ key: `gexp${i + 1}` })),
            frameRate: 20, repeat: 0 });
        this.anims.create({ key: 'enemyDeath',
            frames: this.anims.generateFrameNumbers('enemyDeath', { start: 0, end: 6 }),
            frameRate: 14, repeat: 0 });
        this.anims.create({
            key: 'bossAnim_1',
            frames: Array.from({ length: 5 }, (_, i) => ({ key: `bossA${i}` })),
            frameRate: 8, repeat: -1
        });
        this.anims.create({
            key: 'bossAnim_2',
            frames: Array.from({ length: 5 }, (_, i) => ({ key: `bossB${i}` })),
            frameRate: 8, repeat: -1
        });
        this.anims.create({
            key: 'bossAnim_3',
            frames: [{ key: 'bossC1' }, { key: 'bossC2' }, { key: 'bossC3' }, { key: 'bossC4' }],
            frameRate: 8, repeat: -1
        });
        this.anims.create({
            key: 'thrustAnim',
            frames: [{ key: 'thrA' }, { key: 'thrB' }],
            frameRate: 10, repeat: -1
        });
        this.anims.create({
            key: 'enemy02',
            frames: [{ key: 'e02_0' }, { key: 'e02_1' }, { key: 'e02_2' }, { key: 'e02_3' }],
            frameRate: 8, repeat: -1
        });
        this.anims.create({
            key: 'enemy03',
            frames: [{ key: 'e03_0' }, { key: 'e03_1' }, { key: 'e03_2' }, { key: 'e03_3' }],
            frameRate: 8, repeat: -1
        });
        this.anims.create({
            key: 'enemy01',
            frames: [{ key: 'e01_0' }, { key: 'e01_1' }, { key: 'e01_2' }, { key: 'e01_3' }, { key: 'e01_4' }],
            frameRate: 8, repeat: -1
        });
        // Exhaust glow — soft orange-red radial gradient (16×16)
        const exCv  = document.createElement('canvas');
        exCv.width  = 16; exCv.height = 16;
        const exCtx = exCv.getContext('2d');
        const exGrad = exCtx.createRadialGradient(8, 8, 0, 8, 8, 8);
        exGrad.addColorStop(0,   'rgba(255,255,200,1)');
        exGrad.addColorStop(0.3, 'rgba(255,140,0,0.85)');
        exGrad.addColorStop(1,   'rgba(255,40,0,0)');
        exCtx.fillStyle = exGrad;
        exCtx.fillRect(0, 0, 16, 16);
        this.textures.addCanvas('exhaustGlow', exCv);

        // Power-up pickup textures (20×20 colored circles)
        const puColors = { dual: 0xffaa00, spread: 0x00ccff };
        Object.entries(puColors).forEach(([type, color]) => {
            const g = this.make.graphics({ add: false });
            g.fillStyle(color, 0.95);
            g.fillCircle(10, 10, 10);
            g.fillStyle(0xffffff, 0.5);
            g.fillCircle(10, 10, 4);
            g.generateTexture(`pu_${type}`, 20, 20);
            g.destroy();
        });

        // Pre-brighten the Level 1 enemy ship textures once, avoiding per-sprite postFX overhead
        for (const key of ['alienShip1', 'alienShip3', 'alienShip8']) {
            const alienSrc = this.textures.get(key).getSourceImage();
            const alienCv  = document.createElement('canvas');
            alienCv.width  = alienSrc.width;
            alienCv.height = alienSrc.height;
            const alienCtx = alienCv.getContext('2d');
            alienCtx.drawImage(alienSrc, 0, 0);
            const alienImg = alienCtx.getImageData(0, 0, alienCv.width, alienCv.height);
            const ad = alienImg.data;
            for (let i = 0; i < ad.length; i += 4) {
                ad[i]   = Math.min(255, ad[i]   * 1.8);
                ad[i+1] = Math.min(255, ad[i+1] * 1.8);
                ad[i+2] = Math.min(255, ad[i+2] * 1.8);
            }
            alienCtx.putImageData(alienImg, 0, 0);
            this.textures.addCanvas(`${key}Bright`, alienCv);
        }

        this.scene.start('Title');
    }
}

// ─────────────────────────────────────────────────────────────────────────────
// Title Scene
// ─────────────────────────────────────────────────────────────────────────────
class TitleScene extends Phaser.Scene {
    constructor() { super('Title'); }

    create() {
        // Simple black starfield
        this.add.rectangle(W / 2, H / 2, W, H, 0x000000);
        if (!this.textures.exists('titleStars')) {
            const cv  = document.createElement('canvas');
            cv.width  = W; cv.height = H;
            const ctx = cv.getContext('2d');
            for (let i = 0; i < 220; i++) {
                const x      = Math.random() * W;
                const y      = Math.random() * H;
                const rand   = Math.random();
                const size   = rand < 0.72 ? 1 : rand < 0.92 ? 1.5 : 2;
                const bright = Math.floor(160 + Math.random() * 95);
                const alpha  = 0.45 + Math.random() * 0.55;
                ctx.fillStyle = `rgba(${bright},${bright},${bright},${alpha})`;
                ctx.fillRect(x, y, size, size);
            }
            this.textures.addCanvas('titleStars', cv);
        }
        this.starfield = this.add.tileSprite(W / 2, H / 2, W, H, 'titleStars');

        this.add.text(W / 2, H / 2 - 150, 'RETRO', {
            fontFamily: 'Impact, Arial Black, sans-serif',
            fontSize: '38px', color: '#ff2200',
            stroke: '#660000', strokeThickness: 6
        }).setOrigin(0.5);
        this.add.text(W / 2, H / 2 - 105, 'SPACE SHOOTER', {
            fontFamily: 'Orbitron, sans-serif',
            fontSize: '28px', color: '#00ccff',
            stroke: '#003366', strokeThickness: 3,
            shadow: { offsetX: 0, offsetY: 0, color: '#00aaff', blur: 12, fill: true }
        }).setOrigin(0.5);

        this.add.text(W / 2, H / 2 - 38, '— SELECT LEVEL —', {
            fontFamily: 'monospace', fontSize: '13px', color: '#445566'
        }).setOrigin(0.5);

        const levelDefs = [
            { n: 1, label: '[ 1 — DEEP SPACE ]' },
            { n: 2, label: '[ 2 — BLUE NEBULA ]' },
            { n: 3, label: '[ 3 — TEAL VOID ]'   },
        ];
        levelDefs.forEach((lv, i) => {
            const btn = this.add.text(W / 2, H / 2 + 6 + i * 44, lv.label, {
                fontFamily: 'monospace', fontSize: '21px', color: '#44aaff'
            }).setOrigin(0.5).setInteractive({ useHandCursor: true });
            btn.on('pointerdown', () => lv.n === 1 ? this.scene.start('Intro') : this.scene.start('Game', { level: lv.n }));
            btn.on('pointerover', () => btn.setStyle({ color: '#aaddff' }));
            btn.on('pointerout',  () => btn.setStyle({ color: '#44aaff' }));
        });

        const lbBtn = this.add.text(W / 2, H / 2 + 152, 'LEADERBOARD', {
            fontFamily: 'Orbitron, sans-serif', fontSize: '17px', color: '#ffdd00',
            stroke: '#886600', strokeThickness: 3
        }).setOrigin(0.5).setInteractive({ useHandCursor: true });
        lbBtn.on('pointerdown', () => this.scene.start('Leaderboard'));
        lbBtn.on('pointerover', () => lbBtn.setStyle({ color: '#ffffff' }));
        lbBtn.on('pointerout',  () => lbBtn.setStyle({ color: '#ffdd00' }));

        const bossTitle = this.add.text(W / 2, H / 2 + 182, '— BOSS BATTLE —', {
            fontFamily: 'monospace', fontSize: '26px', color: '#ff2200',
            stroke: '#880000', strokeThickness: 3
        }).setOrigin(0.5).setVisible(false);

        const bossDefs = [
            { n: 1, label: '[ LV.1 ]', x: W / 2 - 110 },
            { n: 2, label: '[ LV.2 ]', x: W / 2        },
            { n: 3, label: '[ LV.3 ]', x: W / 2 + 110  },
        ];
        const bossBtns = bossDefs.map(({ n, label, x }) => {
            const btn = this.add.text(x, H / 2 + 216, label, {
                fontFamily: 'monospace', fontSize: '16px', color: '#ff2200',
                stroke: '#880000', strokeThickness: 2
            }).setOrigin(0.5).setInteractive({ useHandCursor: true }).setVisible(false);
            btn.on('pointerdown', () => this.scene.start('Game', { level: n, bossBattle: true }));
            btn.on('pointerover', () => btn.setStyle({ color: '#ff7755', stroke: '#880000', strokeThickness: 2 }));
            btn.on('pointerout',  () => btn.setStyle({ color: '#ff2200', stroke: '#880000', strokeThickness: 2 }));
            return btn;
        });

        this.input.keyboard.on('keydown-B', () => {
            const show = !bossTitle.visible;
            bossTitle.setVisible(show);
            bossBtns.forEach(b => b.setVisible(show));
        });

        this.add.text(W / 2, H - 40, 'MOVE: WASD / ARROWS     SHOOT: SPACE', {
            fontFamily: 'monospace', fontSize: '12px', color: '#445566'
        }).setOrigin(0.5);

        this.demoTimer = this.time.delayedCall(60000, () => {
            this.scene.start('Game', { level: Phaser.Math.Between(1, 3), demo: true });
        });

        this.input.keyboard.on('keydown-ONE',   () => { this.demoTimer.remove(); this.scene.start('Intro'); });
        this.input.keyboard.on('keydown-TWO',   () => { this.demoTimer.remove(); this.scene.start('Game', { level: 2 }); });
        this.input.keyboard.on('keydown-THREE', () => { this.demoTimer.remove(); this.scene.start('Game', { level: 3 }); });
    }

    update() {
        this.starfield.tilePositionY -= 0.4;
    }
}

// ─────────────────────────────────────────────────────────────────────────────
// Intro Scene — ship launches from base before Level 1
// ─────────────────────────────────────────────────────────────────────────────
class IntroScene extends Phaser.Scene {
    constructor() { super('Intro'); }

    create() {
        this._done = false;

        // Launch bay background — tiled to fill canvas
        this.add.tileSprite(W / 2, H / 2, W, H, 'sfiBack').setDepth(0);

        // Floor platform
        this.add.rectangle(W / 2, H, W, 60, 0x010e1e).setOrigin(0.5, 1).setDepth(1);
        this.add.rectangle(W / 2, H - 59, W, 2, 0x1a4466, 0.9).setDepth(1);

        // ── Emergency lights ──────────────────────────────────────────────────
        // Full-screen red flash
        const screenFlash = this.add.rectangle(W / 2, H / 2, W, H, 0xff1100)
            .setAlpha(0).setDepth(5).setBlendMode(Phaser.BlendModes.ADD);
        this.tweens.add({
            targets: screenFlash,
            alpha: { from: 0, to: 0.12 },
            duration: 120, hold: 160, yoyo: true,
            repeat: -1, repeatDelay: 350
        });

        // Bulbs on the 5 wall circles to the left of the runway
        for (let i = 0; i < 5; i++) {
            const cy = 70 + i * 112;
            const bulb = this.add.ellipse(59, cy, 8, 8, 0xff2200).setDepth(6);
            const halo = this.add.ellipse(59, cy, 26, 26, 0xff1100, 0.3).setDepth(5);
            [bulb, halo].forEach(obj => this.tweens.add({
                targets: obj,
                alpha: { from: 1, to: 0.05 },
                duration: 220, yoyo: true,
                repeat: -1, delay: i * 150, repeatDelay: 180
            }));
        }

        // Station label
        this.add.text(W / 2, 30, 'STARBASE  ALPHA', {
            fontFamily: 'monospace', fontSize: '13px', color: '#1a3a66'
        }).setOrigin(0.5).setDepth(20);

        // Ship + thruster grouped in a container
        const thr  = this.add.sprite(0, 28, 'thrA').setScale(0.1).setAlpha(0);
        const ship = this.add.sprite(0,  0, 'bossB0');
        thr.play('thrustAnim');
        this._craft = this.add.container(W * 0.25, H - 75, [thr, ship]).setDepth(10);

        // Thruster buildup: ignition flicker then ramp to full power
        this.time.delayedCall(400, () => {
            this.tweens.add({
                targets: thr,
                alpha: { from: 0, to: 0.6 },
                scaleX: 0.4, scaleY: 0.4,
                duration: 120,
                yoyo: true,
                repeat: 3,
                onComplete: () => {
                    this.tweens.add({
                        targets: thr,
                        alpha: 1,
                        scaleX: 2.5, scaleY: 2.5,
                        duration: 1000,
                        ease: 'Quad.easeIn'
                    });
                }
            });
        });

        // Skip hint
        this.add.text(W / 2, H - 6, 'PRESS ANY KEY TO SKIP', {
            fontFamily: 'monospace', fontSize: '10px', color: '#1a2a3a'
        }).setOrigin(0.5, 1).setDepth(20);

        // ── Launch countdown ─────────────────────────────────────────────────
        const countLabel = this.add.text(W / 2, H / 2 - 64, 'LAUNCH IN', {
            fontFamily: 'Orbitron, sans-serif',
            fontSize: '21px',
            fontStyle: 'bold',
            color: '#ff5500',
            stroke: '#7a0000',
            strokeThickness: 5,
            shadow: { offsetX: 0, offsetY: 0, color: '#ff2200', blur: 12, fill: true }
        }).setOrigin(0.5).setDepth(30);

        const countNum = this.add.text(W / 2, H / 2 + 16, '5', {
            fontFamily: 'Orbitron, sans-serif',
            fontSize: '110px',
            fontStyle: 'bold',
            color: '#ffffff',
            stroke: '#ff4400',
            strokeThickness: 9,
            shadow: { offsetX: 0, offsetY: 0, color: '#ff6600', blur: 28, fill: true }
        }).setOrigin(0.5).setDepth(30).setAlpha(0);

        const showCount = (n) => {
            if (n > 0) {
                countNum.setText(String(n));
                countNum.setStyle({
                    fontFamily: 'Orbitron, sans-serif', fontSize: '110px', fontStyle: 'bold',
                    color: '#ffffff', stroke: '#ff4400', strokeThickness: 9,
                    shadow: { offsetX: 0, offsetY: 0, color: '#ff6600', blur: 28, fill: true }
                });
                countLabel.setAlpha(1);
            } else {
                countLabel.setAlpha(0);
                countNum.setText('LIFTOFF!');
                countNum.setStyle({
                    fontFamily: 'Orbitron, sans-serif', fontSize: '48px', fontStyle: 'bold',
                    color: '#ffff00', stroke: '#ff6600', strokeThickness: 6,
                    shadow: { offsetX: 0, offsetY: 0, color: '#ffaa00', blur: 24, fill: true }
                });
            }
            this.tweens.killTweensOf(countNum);
            countNum.setScale(1.5).setAlpha(0);
            this.tweens.add({
                targets: countNum,
                scaleX: 1, scaleY: 1, alpha: 1,
                duration: 180, ease: 'Back.easeOut'
            });
        };

        showCount(5);
        for (let n = 4; n >= 0; n--) {
            this.time.delayedCall((5 - n) * 700, () => { if (!this._done) showCount(n); });
        }
        this.time.delayedCall(4100, () => {
            this.tweens.add({ targets: [countLabel, countNum], alpha: 0, duration: 350 });
        });

        this.cameras.main.fadeIn(600, 0, 0, 0);

        // Bombardment — random shakes throughout the scene
        const bombard = () => {
            if (this._done) return;
            this.cameras.main.shake(
                Phaser.Math.Between(100, 220),
                Phaser.Math.FloatBetween(0.002, 0.008)
            );
            this.time.delayedCall(Phaser.Math.Between(600, 1400), bombard);
        };
        this.time.delayedCall(400, bombard);

        this.input.keyboard.once('keydown', () => this._finish(true));

        // Hold until thrusters at full, then shake → launch → fade to game
        this.time.delayedCall(3500, () => {
            if (this._done) return;
            this.cameras.main.shake(350, 0.007);
            this.time.delayedCall(350, () => {
                if (this._done) return;
                this.tweens.add({
                    targets: this._craft,
                    y: -140,
                    duration: 1100,
                    ease: 'Cubic.easeIn'
                });
                this.time.delayedCall(850, () => this._finish(false));
            });
        });
    }

    _finish(immediate) {
        if (this._done) return;
        this._done = true;
        this.cameras.main.fadeOut(immediate ? 200 : 400, 0, 0, 0);
        this.time.delayedCall(immediate ? 200 : 400, () => {
            this.scene.start('Game', { level: 1 });
        });
    }
}

// ─────────────────────────────────────────────────────────────────────────────
// Game Scene
// ─────────────────────────────────────────────────────────────────────────────
class GameScene extends Phaser.Scene {
    constructor() { super('Game'); }

    init(data) {
        this.currentLevel       = data?.level || 1;
        this.score              = data?.score || 0;
        this.hp                 = data?.hp ?? PLAYER_MAX_HP;
        this.lives              = data?.lives ?? PLAYER_LIVES;
        this.fireCooldown       = 0;
        this.invincible         = false;
        this.gameIsOver         = false;
        // Wave state
        this.waveNum            = 0;
        this.remainingToSpawn   = 0;
        this.enemiesAlive       = 0;
        this.waveActive         = false;
        this.damageTakenThisWave = false;
        this.currentWaveCfg     = null;
        this.spawnTimer         = null;
        this.eliteShootTimer    = null;
        // Power-up state
        this.activeWeapon       = null;   // 'dual' | null
        this.weaponTimeLeft     = 0;
        // Boss state
        this.bossPhase          = null;   // null | 'entering' | 'fighting' | 'waveBreak' | 'returning' | 'dying'
        this.retreatWaveAlive   = 0;
        this._exhaustTimer      = 0;
        this.bossHP             = 0;
        this.bossMaxHP          = 0;
        this.bossPhase2         = false;

        this.bossTime           = 0;
        this.bossEnterY         = -160;
        this.bossShip           = null;
        this.bossPlanet         = null;
        this.bossHPBg           = null;
        this.bossHPBar          = null;
        this.bossHPLabel        = null;
        this.bossShootTimer     = null;
        this.bossDiveTimer      = null;
        this.laserBeamTimer     = null;
        this.bossCallTimer      = null;
        this._l1EscapeTimer     = null;
        this._l1IsEscaping      = false;
        this.satelliteTimer     = null;

        this._dive              = { y: 0 };
        this.bossTint           = 0xffffff;
        this.bgPropList         = null;
        this.isPaused           = false;
        this.demoMode           = data?.demo || false;
        this.bossBattle         = data?.bossBattle || false;
    }

    create() {
        // ── Background (level-conditional) ────────────────────────────────────
        // All levels share the blue nebula background
        this.bgTile       = null;
        this.farPlaneTile = null;
        this.starTile     = this.add.tileSprite(W / 2, H / 2, W, H, 'blueStars').setDepth(2);
        this.propA = this.add.image(
            Phaser.Math.Between(80, W - 80), Phaser.Math.Between(-240, -60), 'bluePlanetBig'
        ).setScale(5.5).setAlpha(0.80).setDepth(1);
        this.propB = this.add.image(
            Phaser.Math.Between(80, W - 80), Phaser.Math.Between(-500, -200), 'bluePlanetSmall'
        ).setScale(4.5).setAlpha(0.70).setDepth(1);

        const enemyTints = { 1: 0xee2222, 2: 0x3366ff, 3: 0x22cc44 };
        this.enemyTint = enemyTints[this.currentLevel] || 0xee2222;

        // ── Physics groups ────────────────────────────────────────────────────
        const grpCfg = { classType: Phaser.Physics.Arcade.Sprite, runChildUpdate: false };
        this.bullets      = this.physics.add.group({ ...grpCfg, maxSize: 40 });
        this.enemies      = this.physics.add.group({ ...grpCfg });
        this.enemyBullets = this.physics.add.group({ ...grpCfg, maxSize: 120 });
        this.powerUps     = this.physics.add.group();
        this.satellites   = this.physics.add.group({ ...grpCfg });

        // ── Player ────────────────────────────────────────────────────────────
        this.player = this.physics.add.sprite(W / 2, H - 80, 'bossB0');
        this.player.setCollideWorldBounds(true);
        this.player.body.setSize(24, 30, true);
        this.player.setDepth(10);

        // ── Thruster exhaust ──────────────────────────────────────────────────
        this.thrusterSprite = this.add.sprite(W / 2, H - 80 + 30, 'thrA')
            .setScale(2.5).setDepth(9);
        this.thrusterSprite.play('thrustAnim');

        // ── Colliders ─────────────────────────────────────────────────────────
        this.physics.add.overlap(this.bullets,      this.enemies,    this.onBulletHitsEnemy,    null, this);
        this.physics.add.overlap(this.player,       this.enemies,    this.onEnemyRamsPlayer,    null, this);
        this.physics.add.overlap(this.enemyBullets, this.player,     this.onLaserHitsPlayer,    null, this);
        this.physics.add.overlap(this.player,       this.powerUps,   this.onPickupPowerUp,      null, this);
        this.physics.add.overlap(this.bullets,      this.satellites, this.onBulletHitsSatellite, null, this);

        // ── Enemy shoot timer ─────────────────────────────────────────────────
        this.shootTimer = this.time.addEvent({
            delay: 1400, callback: this.enemyShoot, callbackScope: this, loop: true
        });
        this.eliteShootTimer = this.time.addEvent({
            delay: 2000, callback: this.eliteShoot, callbackScope: this, loop: true
        });

        // ── Input ─────────────────────────────────────────────────────────────
        this.cursors  = this.input.keyboard.createCursorKeys();
        this.wasd     = this.input.keyboard.addKeys('W,A,S,D');
        this.spaceKey = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.SPACE);
        this.input.keyboard.on('keydown-M', () => {
            if (this.demoMode) return;
            this._stopTimers();
            this.clearPowerUp();
            this.scene.start('Title');
        });

        // ── Pause overlay ─────────────────────────────────────────────────────
        const pauseBg  = this.add.rectangle(W / 2, H / 2, W, H, 0x000000, 0.60).setDepth(30).setVisible(false);
        const pauseTxt = this.add.text(W / 2, H / 2 - 22, 'PAUSED', {
            fontFamily: 'monospace', fontSize: '44px', color: '#ffffff',
            stroke: '#000033', strokeThickness: 5
        }).setOrigin(0.5).setDepth(31).setVisible(false);
        const resumeTxt = this.add.text(W / 2, H / 2 + 34, 'P — RESUME', {
            fontFamily: 'monospace', fontSize: '15px', color: '#7799aa'
        }).setOrigin(0.5).setDepth(31).setVisible(false);
        this.pauseOverlay = [pauseBg, pauseTxt, resumeTxt];

        this.input.keyboard.on('keydown-P', () => {
            if (this.gameIsOver || this.demoMode) return;
            this.isPaused = !this.isPaused;
            if (this.isPaused) {
                this.physics.pause();
                this.time.paused = true;
                this.tweens.pauseAll();
            } else {
                this.physics.resume();
                this.time.paused = false;
                this.tweens.resumeAll();
            }
            this.pauseOverlay.forEach(o => o.setVisible(this.isPaused));
        });

        // ── HUD ───────────────────────────────────────────────────────────────
        const hud = { fontFamily: 'monospace', fontSize: '16px', color: '#ffffff' };
        this.scoreText   = this.add.text(10, 10, `SCORE  ${this.score}`, hud).setDepth(20);

        // ── Compact bottom-right HUD: HP bar / power-up / lives ──────────────
        const hudR    = W - 10;          // right edge
        const hudY    = H - 56;          // HP bar centre-y
        const iconPx  = Math.round(64 * 0.22);                 // rendered life-icon width (14px)
        const hudBarW = (PLAYER_LIVES - 1) * 26 + iconPx;     // matches total lives-row width
        const hudBarX = hudR - 3 + iconPx / 2;                // right-aligns with rightmost icon edge
        this.hpBarMaxW = hudBarW;

        this.hpBarBg = this.add.rectangle(hudBarX, hudY, hudBarW, 8, 0x112233)
            .setOrigin(1, 0.5).setDepth(20);
        this.hpBar   = this.add.rectangle(hudBarX, hudY, hudBarW, 6, 0x44ff44)
            .setOrigin(1, 0.5).setDepth(21);
        this._updateHPBar();

        this.puText = this.add.text(hudR, H - 40, '', {
            fontFamily: 'monospace', fontSize: '11px', color: '#44ffff'
        }).setOrigin(1, 0).setDepth(20);

        // Lives icons
        this.livesIcons = [];
        for (let i = 0; i < PLAYER_LIVES; i++) {
            const icon = this.add.image(hudR - 3 - i * 26, H - 18, 'bossB0')
                .setScale(0.22).setTint(0x44ffff).setDepth(20);
            this.livesIcons.push(icon);
        }
        this._updateLivesHUD();
        if (!this.demoMode) {
            this.add.text(10, H - 20, 'M - MENU', {
                fontFamily: 'monospace', fontSize: '14px', color: '#7799aa'
            }).setDepth(20);
            this.add.text(10, H - 38, 'P - PAUSE', {
                fontFamily: 'monospace', fontSize: '14px', color: '#7799aa'
            }).setDepth(20);
        }

        // Level banner
        const lvlLabels = { 1: 'DEEP  SPACE', 2: 'BLUE  NEBULA', 3: 'TEAL  VOID' };
        const lvlLabel = lvlLabels[this.currentLevel] || 'DEEP  SPACE';
        if (this.bossBattle) {
            this.showBanner(`BOSS  BATTLE  —  ${lvlLabel}`, 2000);
            this.time.delayedCall(600, () => this.startBoss());
        } else {
            this.showBanner(`LEVEL  ${this.currentLevel}  —  ${lvlLabel}`, 2000);
            this.time.delayedCall(600, () => this.startWave(1));
        }

        if (this.demoMode) {
            this.add.text(W - 6, 38, 'DEMO', {
                fontFamily: 'monospace', fontSize: '11px', color: '#334455'
            }).setOrigin(1, 0).setDepth(25);
            this.add.text(W / 2, H - 8, 'Press any key', {
                fontFamily: 'monospace', fontSize: '11px', color: '#445566'
            }).setOrigin(0.5, 1).setDepth(25);
            this.input.keyboard.once('keydown', () => {
                this._stopTimers();
                this.clearPowerUp();
                this.scene.start('Title');
            });
        }
    }

    // ── Wave management ───────────────────────────────────────────────────────

    startWave(n) {
        this.waveNum           = n;
        this.damageTakenThisWave = false;
        const configs          = this.currentLevel === 1 ? WAVE_CONFIG : this.currentLevel === 3 ? WAVE_CONFIG_L3 : WAVE_CONFIG_L2;
        this.currentWaveCfg    = configs[n - 1];
        this.remainingToSpawn  = this.currentWaveCfg.count;
        this.enemiesAlive      = 0;
        this.waveActive        = false;


        this.time.delayedCall(1600, () => {
            if (this.gameIsOver) return;
            this.waveActive = true;
            this.doSpawnEnemy();
            this.spawnTimer = this.time.addEvent({
                delay: this.currentWaveCfg.spawnDelay,
                callback: this.doSpawnEnemy,
                callbackScope: this,
                loop: true
            });
            // Satellite spawner — rolls every 10 s with 40% chance
            if (this.satelliteTimer) this.satelliteTimer.remove();
            this.satelliteTimer = this.time.addEvent({
                delay: 5000, loop: true, callbackScope: this,
                callback: () => {
                    if (!this.gameIsOver && Math.random() < 0.65) this._spawnSatellite();
                }
            });
        });
    }

    doSpawnEnemy() {
        if (this.remainingToSpawn <= 0 || this.gameIsOver) {
            if (this.spawnTimer) { this.spawnTimer.remove(); this.spawnTimer = null; }
            return;
        }

        const cfg  = this.currentWaveCfg;
        const x    = Phaser.Math.Between(60, W - 60);
        const isL1 = this.currentLevel === 1;

        const L1_FIGHTERS = ['fighter1'];
        const L2_FIGHTERS = ['fighter1b'];
        const L3_FIGHTERS = ['fighter4'];

        const spd  = Phaser.Math.Between(55, cfg.maxSpeed);
        const pool = isL1 ? L1_FIGHTERS : (this.currentLevel === 2 ? L2_FIGHTERS : L3_FIGHTERS);
        const eKey = Phaser.Utils.Array.GetRandom(pool);

        if (eKey === 'fighter1b') {
            // V formation — leader at tip, two wings behind and to the sides
            const offsets = [[0, -70], [-40, -40], [40, -40]];
            offsets.forEach(([ox, oy]) => {
                const fx = Phaser.Math.Clamp(x + ox, 60, W - 60);
                const fe = this.enemies.create(fx, oy, 'fighter1b');
                fe.setAngle(90).setScale(2.2).setDepth(5);
                fe.body.setSize(28, 28, true);
                fe.setVelocityY(cfg.maxSpeed);
                fe.isFormation = true;
                fe.formationOffsetX = ox;
                fe.sinePhase = 0; fe.sineMag = 0; fe.sineSpeed = 0;
            });
            this.enemiesAlive += 2;
        } else if (eKey === 'fighter4') {
            // Pincer pair — enter from opposite top corners, arc inward toward player
            const sides = [Phaser.Math.Between(20, 70), Phaser.Math.Between(W - 70, W - 20)];
            sides.forEach((sx, i) => {
                const fe = this.enemies.create(sx, -50, 'fighter4');
                fe.setAngle(90).setScale(2.2).setDepth(5);
                fe.body.setSize(28, 28, true);
                fe.isPincer  = true;
                fe.diveSpeed = spd;
                fe.setVelocityX(i === 0 ? spd * 0.8 : -spd * 0.8);
                fe.setVelocityY(spd);
            });
            this.enemiesAlive += 1;
        } else {
            const e = this.enemies.create(x, -50, eKey);
            e.setAngle(90).setScale(2.2).setDepth(5);
            e.body.setSize(28, 28, true);
            e.setVelocityY(spd);
            e.sinePhase = Phaser.Math.FloatBetween(0, Math.PI * 2);
            e.sineMag   = isL1 ? Phaser.Math.Between(60, 130) : Phaser.Math.Between(40, 110);
            e.sineSpeed = Phaser.Math.FloatBetween(1.0, 2.5);
        }

        this.remainingToSpawn--;
        this.enemiesAlive++;

        if (this.remainingToSpawn <= 0) {
            if (this.spawnTimer) { this.spawnTimer.remove(); this.spawnTimer = null; }
        }
    }

    enemyGone() {
        this.enemiesAlive = Math.max(0, this.enemiesAlive - 1);
        this.checkWaveClear();
    }

    checkWaveClear() {
        if (!this.waveActive || this.remainingToSpawn > 0 || this.enemiesAlive > 0) return;
        this.waveActive = false;

        const bonus = this.damageTakenThisWave ? 0 : WAVE_CLEAR_BONUS;
        if (bonus > 0) {
            this.score += bonus;
            this.scoreText.setText(`SCORE  ${this.score}`);
        }

        this.hp = PLAYER_MAX_HP;
        this._updateHPBar();

        const bonusStr = bonus > 0 ? `  +${bonus}` : '';

        this.time.delayedCall(2200, () => {
            if (this.gameIsOver) return;
            this.startBoss();
        });
    }

    showBanner(text, duration = 1500) {
        if (this.bannerText) { this.bannerText.destroy(); this.bannerText = null; }
        this.bannerText = this.add.text(W / 2, H / 2 - 55, text, {
            fontFamily: 'monospace', fontSize: '22px', color: '#ffdd00',
            stroke: '#000000', strokeThickness: 3
        }).setOrigin(0.5).setDepth(25);

        this.tweens.add({
            targets: this.bannerText,
            alpha: { from: 1, to: 0 },
            delay: duration - 420,
            duration: 420,
            onComplete: () => { this.bannerText?.destroy(); this.bannerText = null; }
        });
    }

    // ── Boss encounter ────────────────────────────────────────────────────────

    startBoss() {
        if (this.gameIsOver) return;
        if (this.satelliteTimer) { this.satelliteTimer.remove(); this.satelliteTimer = null; }
        this.time.delayedCall(2400, () => {
            if (this.gameIsOver) return;
            this._spawnBoss();
        });
    }

    _spawnBoss() {
        this.bossPhase          = 'entering';
        this.bossPhase2         = false;
        this._l2GatSide         = -1;
        this._l1IsEscaping      = false;

        this.bossTime           = 0;
        this.bossEnterY  = -160;
        this._bossVx     = 180;
        this.bossMaxHP   = BOSS_HP[this.currentLevel - 1];
        this.bossHP      = this.bossMaxHP;

        // Boss ship — different sprite per level
        const bossFrames = { 1: 'newBoss3',  2: 'newBoss2',  3: 'newBoss13' };
        const bossTints  = { 1: 0xffffff,    2: 0xffffff,    3: 0xffffff    };
        const bossScales = { 1: 0.88,        2: 2.5,         3: 1.2         };
        const bossAngles = { 1: 90,           2: 90,          3: 90          };
        const bossFrame = bossFrames[this.currentLevel];
        this.bossTint   = bossTints[this.currentLevel];
        const bossScale = bossScales[this.currentLevel];
        const bossAngle = bossAngles[this.currentLevel];

        this.bossShip = this.add.sprite(W / 2, -160, bossFrame)
            .setAngle(bossAngle)
            .setScale(bossScale)
            .setTint(this.bossTint)
            .setDepth(5);

        // Level 3 — pulsing strobe orbs matching the ship's built-in eye/reactor ports
        this.l3OrbL = null;
        this.l3OrbR = null;
        if (this.currentLevel === 3) {
            [-22, 22].forEach((xOff, i) => {
                const orb = this.add.image(W / 2 + xOff, -160 - 30, 'exhaustGlow')
                    .setScale(2.5)
                    .setTint(0xffffff)
                    .setAlpha(0.85)
                    .setBlendMode(Phaser.BlendModes.ADD)
                    .setDepth(6);
                this.tweens.add({
                    targets: orb,
                    alpha: 0.05,
                    duration: 120,
                    yoyo: true,
                    repeat: -1,
                    ease: 'Quad.easeIn'
                });
                if (i === 0) this.l3OrbL = orb;
                else         this.l3OrbR = orb;
            });
        }


        // Boss health bar — top-centre of screen
        const bossBarW = 200;
        const bossBarY = 12;
        this.bossBarMaxW = bossBarW;
        this.bossHPBg  = this.add.rectangle(W / 2, bossBarY, bossBarW, 7, 0x112233)
            .setOrigin(0.5, 0).setDepth(20);
        this.bossHPBar = this.add.rectangle(W / 2 - bossBarW / 2, bossBarY, bossBarW, 5, 0xff2200)
            .setOrigin(0, 0).setDepth(21);
    }

    _startBossShooting() {
        if (this.currentLevel === 1) {
            this._fireLaserBeam();
            this._scheduleLaserBeam(true);
            if (this._l1EscapeTimer) this._l1EscapeTimer.remove();
            this._l1EscapeTimer = this.time.addEvent({
                delay: 14000,
                callback: this._l1SideEscape,
                callbackScope: this,
                loop: true
            });
            return;
        }
        if (this.bossShootTimer) this.bossShootTimer.remove();
        if (this.bossCallTimer)  { this.bossCallTimer.remove();  this.bossCallTimer  = null; }
        const delay = this.currentLevel === 2
            ? 380
            : (this.bossPhase2 ? 1100 : 1750);
        this.bossShootTimer = this.time.addEvent({
            delay,
            callback: this._bossShoot,
            callbackScope: this,
            loop: true
        });
        // L3 phase 1 — periodic reinforcement calls every 12 s
        if (this.currentLevel === 3 && !this.bossPhase2) {
            this.bossCallTimer = this.time.addEvent({
                delay: 5000,
                callback: this._callReinforcementsL3,
                callbackScope: this,
                loop: true
            });
        }
        if (this.bossPhase2 && this.currentLevel === 2) {
            if (this.bossDiveTimer) this.bossDiveTimer.remove();
            this.bossDiveTimer = this.time.addEvent({
                delay: 2200,
                callback: this._diveBomb,
                callbackScope: this,
                loop: true
            });
            if (this.laserBeamTimer) this.laserBeamTimer.remove();
            this._fireCenterBeamL2();
            this.laserBeamTimer = this.time.addEvent({
                delay: 3500,
                callback: this._fireCenterBeamL2,
                callbackScope: this,
                loop: true
            });
        }
    }

    _diveBomb() {
        if (!this.bossShip || this.bossPhase !== 'fighting') return;
        this.cameras.main.shake(100, 0.005);
        this.tweens.add({
            targets: this._dive,
            y: 360,
            duration: 620,
            ease: 'Quad.easeIn',
            onComplete: () => {
                this.tweens.add({
                    targets: this._dive,
                    y: 0,
                    duration: 900,
                    ease: 'Quad.easeOut'
                });
            }
        });
    }

    _bossShoot() {
        if (!this.bossShip || this.bossPhase !== 'fighting') return;
        if      (this.currentLevel === 1) return;
        else if (this.currentLevel === 2) this._bossShootL2();
        else                              this._bossShootL3();
    }

    // Boss 1 — bolt burst, Phase 2 adds a fast aimed shot
    _bossShootL1() {
        const bx = this.bossShip.x, by = this.bossShip.y + 60;
        const count  = this.bossPhase2 ? 5 : 3;
        const spread = this.bossPhase2 ? 12 : 10;
        const base   = 90 - (count - 1) / 2 * spread;

        for (let i = 0; i < count; i++) {
            const deg = base + i * spread;
            const rad = Phaser.Math.DegToRad(deg);
            const b = this.enemyBullets.get(bx, by, 'bolt1');
            if (!b) continue;
            b.setActive(true).setVisible(true); b.body.enable = true;
            b.setPosition(bx, by);
            b.setVelocity(Math.cos(rad) * 400, Math.sin(rad) * 400);
            b.setAngle(deg).setScale(0.7).setTint(0xff6600);
            b.setBlendMode(Phaser.BlendModes.ADD);
            b.body.setSize(14, 14, true); b.setDepth(8); b.play('bolt');
        }

        if (this.bossPhase2 && this.player?.active) {
            // Aimed shot
            const ang = Phaser.Math.Angle.Between(bx, by, this.player.x, this.player.y);
            const b = this.enemyBullets.get(bx, by, 'bolt1');
            if (b) {
                b.setActive(true).setVisible(true); b.body.enable = true;
                b.setPosition(bx, by);
                b.setVelocity(Math.cos(ang) * 460, Math.sin(ang) * 460);
                b.setAngle(Phaser.Math.RadToDeg(ang)).setScale(1.1).setTint(0xff2200);
                b.setBlendMode(Phaser.BlendModes.ADD);
                b.body.setSize(14, 14, true); b.setDepth(8); b.play('bolt');
            }
            // Diagonal side shots
            [-1, 1].forEach(dir => {
                const sb = this.enemyBullets.get(bx + dir * 36, by, 'bolt1');
                if (!sb) return;
                sb.setActive(true).setVisible(true); sb.body.enable = true;
                sb.setPosition(bx + dir * 36, by);
                sb.setVelocity(dir * 200, 360);
                sb.setAngle(dir > 0 ? 61 : 119).setScale(0.8).setTint(0xff4400);
                sb.setBlendMode(Phaser.BlendModes.ADD);
                sb.body.setSize(14, 14, true); sb.setDepth(8); sb.play('bolt');
            });
        }
    }


    // Schedules the next laser beam; delay shrinks as boss HP drops (4000ms → 1200ms)
    _scheduleLaserBeam(nextIsDiagonal = false) {
        if (this.laserBeamTimer) this.laserBeamTimer.remove();
        if (this.gameIsOver || this.bossPhase !== 'fighting') return;
        const ratio = this.bossHP / this.bossMaxHP;
        const delay = Math.round(Phaser.Math.Linear(1200, 4000, ratio));
        this.laserBeamTimer = this.time.delayedCall(delay, () => {
            if (nextIsDiagonal) this._fireDiagonalLaser();
            else                this._fireLaserBeam();
            this._scheduleLaserBeam(!nextIsDiagonal);
        }, [], this);
    }

    // Boss 1 — charged laser beam: wind-up glow follows boss, beam fires from current position
    _fireLaserBeam() {
        if (!this.bossShip || this.bossPhase !== 'fighting') return;

        const windupMs = 750;

        // Charging orb that follows the boss during wind-up
        const orbGfx = this.add.graphics().setDepth(13).setBlendMode(Phaser.BlendModes.ADD);
        this.tweens.add({
            targets: { t: 0 },
            t: 1,
            duration: windupMs,
            ease: 'Quad.easeIn',
            onUpdate: (tw, obj) => {
                if (!this.bossShip) return;
                const t  = obj.t;
                const cx = this.bossShip.x;
                const cy = this.bossShip.y + 58;
                orbGfx.clear();
                orbGfx.fillStyle(0xff4400, 0.35 * t);
                orbGfx.fillCircle(cx, cy, 10 + t * 38);
                orbGfx.fillStyle(0xff9900, 0.7 * t);
                orbGfx.fillCircle(cx, cy, 5 + t * 18);
                orbGfx.fillStyle(0xffffff, t);
                orbGfx.fillCircle(cx, cy, 2 + t * 6);
            },
            onComplete: () => {
                orbGfx.destroy();
                if (this.gameIsOver || this.bossPhase !== 'fighting' || !this.bossShip) return;

                const fireX = this.bossShip.x;
                const fireY = this.bossShip.y + 60;

                // Beam visual — three-layer glow column
                const beam = this.add.graphics().setDepth(11).setBlendMode(Phaser.BlendModes.ADD);
                const drawBeam = (alpha) => {
                    beam.clear();
                    beam.fillStyle(0xff2200, 0.22 * alpha);
                    beam.fillRect(fireX - 28, fireY, 56, H);
                    beam.fillStyle(0xff6600, 0.55 * alpha);
                    beam.fillRect(fireX - 9,  fireY, 18, H);
                    beam.fillStyle(0xffffff,  0.95 * alpha);
                    beam.fillRect(fireX - 2,  fireY, 4,  H);
                };
                drawBeam(1);
                this.tweens.add({
                    targets: { t: 1 },
                    t: 0,
                    duration: 500,
                    ease: 'Quad.easeIn',
                    onUpdate: (tw, obj) => drawBeam(obj.t),
                    onComplete: () => beam.destroy()
                });

                // Dense bullet burst down the beam
                const count = 7;
                for (let i = 0; i < count; i++) {
                    this.time.delayedCall(i * 50, () => {
                        if (this.gameIsOver || !this.bossShip) return;
                        const b = this.enemyBullets.get(fireX + Phaser.Math.Between(-5, 5), fireY, 'bolt1');
                        if (!b) return;
                        b.setActive(true).setVisible(true); b.body.enable = true;
                        b.setPosition(fireX + Phaser.Math.Between(-4, 4), fireY);
                        b.setVelocity(0, 530);
                        b.setAngle(90).setScale(1.1).setTint(0xff4400);
                        b.setBlendMode(Phaser.BlendModes.ADD);
                        b.body.setSize(14, 14, true); b.setDepth(8); b.play('bolt');
                    });
                }
            }
        });
    }

    // Boss 1 — aimed diagonal laser: wind-up glow, then beam fires toward player's current position
    _fireDiagonalLaser() {
        if (!this.bossShip || this.bossPhase !== 'fighting' || !this.player?.active) return;

        const windupMs = 750;
        const orbGfx = this.add.graphics().setDepth(13).setBlendMode(Phaser.BlendModes.ADD);

        this.tweens.add({
            targets: { t: 0 },
            t: 1,
            duration: windupMs,
            ease: 'Quad.easeIn',
            onUpdate: (tw, obj) => {
                if (!this.bossShip) return;
                const t = obj.t, cx = this.bossShip.x, cy = this.bossShip.y + 58;
                orbGfx.clear();
                orbGfx.fillStyle(0x2244ff, 0.35 * t);
                orbGfx.fillCircle(cx, cy, 10 + t * 38);
                orbGfx.fillStyle(0x88ccff, 0.7 * t);
                orbGfx.fillCircle(cx, cy, 5 + t * 18);
                orbGfx.fillStyle(0xffffff, t);
                orbGfx.fillCircle(cx, cy, 2 + t * 6);
            },
            onComplete: () => {
                orbGfx.destroy();
                if (this.gameIsOver || this.bossPhase !== 'fighting' || !this.bossShip || !this.player?.active) return;

                const fireX = this.bossShip.x;
                const fireY = this.bossShip.y + 60;
                const angle = Phaser.Math.Angle.Between(fireX, fireY, this.player.x, this.player.y);
                const cosA  = Math.cos(angle), sinA = Math.sin(angle);
                const len   = Math.hypot(W, H) + 100;

                // Three-layer rotated beam drawn as filled polygons
                const beam = this.add.graphics().setDepth(11).setBlendMode(Phaser.BlendModes.ADD);
                const makeRect = (hw) => [
                    { x: fireX - sinA * hw,            y: fireY + cosA * hw            },
                    { x: fireX + cosA * len - sinA * hw, y: fireY + sinA * len + cosA * hw },
                    { x: fireX + cosA * len + sinA * hw, y: fireY + sinA * len - cosA * hw },
                    { x: fireX + sinA * hw,            y: fireY - cosA * hw            },
                ];
                const drawBeam = (alpha) => {
                    beam.clear();
                    beam.fillStyle(0x2244ff, 0.22 * alpha); beam.fillPoints(makeRect(28), true);
                    beam.fillStyle(0x66aaff, 0.55 * alpha); beam.fillPoints(makeRect(9),  true);
                    beam.fillStyle(0xffffff, 0.95 * alpha); beam.fillPoints(makeRect(2),  true);
                };
                drawBeam(1);
                this.tweens.add({
                    targets: { t: 1 }, t: 0, duration: 500, ease: 'Quad.easeIn',
                    onUpdate:  (tw, obj) => drawBeam(obj.t),
                    onComplete: () => beam.destroy()
                });

                const count = 7, speed = 530;
                for (let i = 0; i < count; i++) {
                    this.time.delayedCall(i * 50, () => {
                        if (this.gameIsOver || !this.bossShip) return;
                        const b = this.enemyBullets.get(fireX, fireY, 'bolt1');
                        if (!b) return;
                        b.setActive(true).setVisible(true); b.body.enable = true;
                        b.setPosition(fireX + Phaser.Math.Between(-4, 4), fireY + Phaser.Math.Between(-4, 4));
                        b.setVelocity(cosA * speed, sinA * speed);
                        b.setAngle(Phaser.Math.RadToDeg(angle)).setScale(1.1).setTint(0x4488ff);
                        b.setBlendMode(Phaser.BlendModes.ADD);
                        b.body.setSize(14, 14, true); b.setDepth(8); b.play('bolt');
                    });
                }
            }
        });
    }

    // Boss 2 — alternating gatling laser beams from left/right gun ports
    _bossShootL2() {
        if (!this.bossShip || this.bossPhase !== 'fighting') return;

        // Alternate left (-1) and right (+1) ports
        this._l2GatSide = (this._l2GatSide ?? -1) * -1;
        const side  = this._l2GatSide;
        const cx    = this.bossShip.x;
        const cy    = this.bossShip.y;
        const portX = cx + side * 55;
        const portY = cy + 90;

        const beamLen = 180;
        const speed   = 640; // px/s

        // Muzzle flash at gun port
        const flash = this.add.graphics().setDepth(13).setBlendMode(Phaser.BlendModes.ADD);
        flash.fillStyle(0x00ff44, 1.0); flash.fillCircle(portX, portY, 12);
        flash.fillStyle(0xffffff, 1.0); flash.fillCircle(portX, portY, 4);
        this.tweens.add({ targets: flash, alpha: 0, duration: 120, onComplete: () => flash.destroy() });

        // Travelling green beam — coords relative to graphics origin so y tween moves the whole segment
        const beam = this.add.graphics().setDepth(11).setBlendMode(Phaser.BlendModes.ADD);
        beam.fillStyle(0x003300, 0.40); beam.fillRect(-12, 0, 24, beamLen);
        beam.fillStyle(0x00ff44, 0.72); beam.fillRect(-5,  0, 10, beamLen);
        beam.fillStyle(0xffffff, 0.95); beam.fillRect(-1,  0, 2,  beamLen);
        beam.setPosition(portX, portY);

        const travelDist = H + beamLen - portY;
        let beamHit = false;
        this.tweens.add({
            targets: beam,
            y: portY + travelDist,
            duration: (travelDist / speed) * 1000,
            ease: 'Linear',
            onUpdate: () => {
                if (beamHit || this.invincible || this.gameIsOver || !this.player?.active) return;
                const px = this.player.x, py = this.player.y;
                if (px >= portX - 14 && px <= portX + 14 && py >= beam.y && py <= beam.y + beamLen) {
                    beamHit = true;
                    this.damagePlayer(DAMAGE_LASER);
                }
            },
            onComplete: () => beam.destroy()
        });
    }

    // Boss 2 Phase 2 — charged center beam (green, full height, no bullets)
    _fireCenterBeamL2() {
        if (!this.bossShip || this.bossPhase !== 'fighting') return;
        const windupMs = 800;

        // Growing green charging orb that tracks the boss during wind-up
        const orbGfx = this.add.graphics().setDepth(13).setBlendMode(Phaser.BlendModes.ADD);
        this.tweens.add({
            targets: { t: 0 }, t: 1, duration: windupMs, ease: 'Quad.easeIn',
            onUpdate: (tw, obj) => {
                if (!this.bossShip) return;
                const t = obj.t, cx = this.bossShip.x, cy = this.bossShip.y + 90;
                orbGfx.clear();
                orbGfx.fillStyle(0x003300, 0.35 * t); orbGfx.fillCircle(cx, cy, 10 + t * 40);
                orbGfx.fillStyle(0x00ff44, 0.70 * t); orbGfx.fillCircle(cx, cy,  5 + t * 20);
                orbGfx.fillStyle(0xffffff, t);         orbGfx.fillCircle(cx, cy,  2 + t *  7);
            },
            onComplete: () => {
                orbGfx.destroy();
                if (this.gameIsOver || this.bossPhase !== 'fighting' || !this.bossShip) return;

                const fireX = this.bossShip.x;
                const fireY = this.bossShip.y + 90;

                // Full-height green beam — static, fades over 500ms
                const beam = this.add.graphics().setDepth(11).setBlendMode(Phaser.BlendModes.ADD);
                const drawBeam = (alpha) => {
                    beam.clear();
                    beam.fillStyle(0x003300, 0.22 * alpha); beam.fillRect(fireX - 32, fireY, 64, H);
                    beam.fillStyle(0x00ff44, 0.55 * alpha); beam.fillRect(fireX - 11, fireY, 22, H);
                    beam.fillStyle(0xaaffaa, 0.80 * alpha); beam.fillRect(fireX - 4,  fireY, 8,  H);
                    beam.fillStyle(0xffffff, 0.95 * alpha); beam.fillRect(fireX - 2,  fireY, 4,  H);
                };
                drawBeam(1);
                this.tweens.add({
                    targets: { t: 1 }, t: 0, duration: 500, ease: 'Quad.easeIn',
                    onUpdate: (tw, obj) => drawBeam(obj.t),
                    onComplete: () => beam.destroy()
                });

                // Damage — check at fire time and once mid-beam
                const checkHit = () => {
                    if (!this.invincible && !this.gameIsOver && this.player?.active) {
                        const px = this.player.x, py = this.player.y;
                        if (px >= fireX - 14 && px <= fireX + 14 && py >= fireY) {
                            this.damagePlayer(DAMAGE_LASER * 2);
                        }
                    }
                };
                checkHit();
                this.time.delayedCall(250, checkHit);
            }
        });
    }

    // Boss 3 — twin red lasers from left and right ports
    _bossShootL3() {
        if (!this.bossShip || this.bossPhase !== 'fighting') return;
        const bx    = this.bossShip.x;
        const portY = this.bossShip.y + 24;
        const ports = [bx - 38, bx + 38];

        ports.forEach(px => {
            // Phase 2: aimed shot at player from each port
            if (this.bossPhase2 && this.player?.active) {
                const ang = Phaser.Math.Angle.Between(px, portY, this.player.x, this.player.y);
                const b = this.enemyBullets.get(px, portY, 'waveform1');
                if (b) {
                    b.setActive(true).setVisible(true); b.body.enable = true;
                    b.setPosition(px, portY);
                    b.setVelocity(Math.cos(ang) * 460, Math.sin(ang) * 460);
                    b.setAngle(Phaser.Math.RadToDeg(ang)).setScale(0.75).setTint(0xff0000);
                    b.setBlendMode(Phaser.BlendModes.ADD);
                    b.body.setSize(8, 26, true); b.setDepth(8); b.play('waveform');
                }
            }
            // Phase 1 + 2: straight-down shot from each port
            const b = this.enemyBullets.get(px, portY, 'waveform1');
            if (!b) return;
            b.setActive(true).setVisible(true); b.body.enable = true;
            b.setPosition(px, portY);
            b.setVelocity(0, 420);
            b.setAngle(90).setScale(0.75).setTint(0xff0000);
            b.setBlendMode(Phaser.BlendModes.ADD);
            b.body.setSize(8, 26, true); b.setDepth(8); b.play('waveform');
        });
    }

    // Boss 3 Phase 1 — communication strobe then spawn a small reinforcement squad
    _callReinforcementsL3() {
        if (!this.bossShip || this.bossPhase !== 'fighting' || this.bossPhase2) return;

        // Pause shooting for the duration of the call
        if (this.bossShootTimer) { this.bossShootTimer.remove(); this.bossShootTimer = null; }

        this.showBanner('REINFORCEMENTS  INCOMING', 2000);

        // Strobe the boss ship tint white — rapid communication flash
        let strobeOn = false;
        const strobeTimer = this.time.addEvent({
            delay: 70, loop: true,
            callback: () => {
                if (!this.bossShip) return;
                strobeOn = !strobeOn;
                this.bossShip.setTint(strobeOn ? 0xffffff : this.bossTint);
            }
        });

        // Expanding signal rings that pulse outward from the boss
        const ringTimer = this.time.addEvent({
            delay: 380, loop: true,
            callback: () => {
                if (!this.bossShip) return;
                const bx = this.bossShip.x, by = this.bossShip.y;
                const ring = this.add.graphics().setDepth(9).setBlendMode(Phaser.BlendModes.ADD);
                const obj  = { r: 20, alpha: 0.75 };
                this.tweens.add({
                    targets: obj, r: 150, alpha: 0, duration: 750, ease: 'Quad.easeOut',
                    onUpdate: () => {
                        ring.clear();
                        ring.lineStyle(2.5, 0xffffff, obj.alpha);
                        ring.strokeCircle(bx, by, obj.r);
                    },
                    onComplete: () => ring.destroy()
                });
            }
        });

        // After strobe ends: reset tint, spawn squad, resume shooting
        this.time.delayedCall(2400, () => {
            strobeTimer.remove();
            ringTimer.remove();
            if (this.bossShip) this.bossShip.setTint(this.bossTint);
            if (this.gameIsOver || this.bossPhase !== 'fighting' || this.bossPhase2) return;

            const count = Phaser.Math.Between(3, 4);
            const pool  = ['fighter1', 'fighter1b', 'fighter4', 'fighter5'];
            for (let i = 0; i < count; i++) {
                this.time.delayedCall(i * 350, () => {
                    if (this.gameIsOver) return;
                    const e = this.enemies.create(Phaser.Math.Between(60, W - 60), -50,
                        Phaser.Utils.Array.GetRandom(pool));
                    e.setAngle(90).setScale(2.2).setDepth(5);
                    e.body.setSize(28, 28, true);
                    e.setVelocityY(Phaser.Math.Between(130, 210));
                    e.sinePhase = Phaser.Math.FloatBetween(0, Math.PI * 2);
                    e.sineMag   = Phaser.Math.Between(50, 110);
                    e.sineSpeed = Phaser.Math.FloatBetween(1.0, 2.2);
                    e.shootTimer = this.time.addEvent({
                        delay: Phaser.Math.Between(900, 1800), loop: true,
                        callback: () => this._fireReinforcementLaser(e)
                    });
                });
            }

            // Resume shooting once the last enemy has spawned
            this.time.delayedCall(count * 350 + 300, () => {
                if (!this.gameIsOver && this.bossPhase === 'fighting' && !this.bossPhase2) {
                    this._startBossShooting();
                }
            });
        });
    }

    // Boss 1 — slides off one side, fires horizontal beams across screen, slides back in
    _l1SideEscape() {
        if (!this.bossShip || this.bossPhase !== 'fighting' || this._l1IsEscaping) return;
        this._l1IsEscaping = true;

        if (this.laserBeamTimer) { this.laserBeamTimer.remove(); this.laserBeamTimer = null; }

        const goLeft  = Math.random() < 0.5;
        const exitX   = goLeft ? -260 : W + 260;

        // Slide off screen
        this.tweens.add({
            targets: this.bossShip, x: exitX, duration: 550, ease: 'Quad.easeIn',
            onComplete: () => {
                if (this.gameIsOver || this.bossPhase !== 'fighting') { this._l1IsEscaping = false; return; }
                this._fireHorizontalBeams(goLeft, () => {
                    if (this.gameIsOver || this.bossPhase !== 'fighting') { this._l1IsEscaping = false; return; }
                    // Slide back in from the same edge to player's x
                    this.bossShip.setX(exitX);
                    const returnX = Phaser.Math.Clamp(this.player?.x ?? W / 2, 80, W - 80);
                    this.tweens.add({
                        targets: this.bossShip, x: returnX, duration: 650, ease: 'Quad.easeOut',
                        onComplete: () => {
                            this._l1IsEscaping = false;
                            if (!this.gameIsOver && this.bossPhase === 'fighting') {
                                this._fireLaserBeam();
                                this._scheduleLaserBeam(true);
                            }
                        }
                    });
                });
            }
        });
    }

    _fireHorizontalBeams(fromLeft, onComplete) {
        if (!this.bossShip) { onComplete(); return; }

        // Zone y-positions — one zone is left open as the safe gap
        const zones    = this.bossPhase2 ? [175, 295, 415, 535] : [200, 350, 500];
        const safeIdx  = Phaser.Math.Between(0, zones.length - 1);
        const beamYs   = zones.filter((_, i) => i !== safeIdx);
        const edgeX    = fromLeft ? 5 : W - 5;

        // Telegraph lines — full-width strobe at each beam row during wind-up
        const telegraphs = beamYs.map(y => {
            const g = this.add.graphics().setDepth(10).setBlendMode(Phaser.BlendModes.ADD);
            g.fillStyle(0xff5500, 1.0);
            g.fillRect(0, y - 3, W, 6);
            return g;
        });
        this.tweens.add({
            targets: telegraphs,
            alpha: 0.05,
            duration: 90,
            yoyo: true,
            repeat: -1,
            ease: 'Linear'
        });

        // Charging orbs on the edge — one per beam
        const orbs = beamYs.map(y => {
            const g = this.add.graphics().setDepth(13).setBlendMode(Phaser.BlendModes.ADD);
            return { g, y };
        });

        this.tweens.add({
            targets: { t: 0 }, t: 1, duration: 750, ease: 'Quad.easeIn',
            onUpdate: (tw, obj) => {
                const t = obj.t;
                orbs.forEach(({ g, y }) => {
                    g.clear();
                    g.fillStyle(0xff4400, 0.35 * t); g.fillCircle(edgeX, y, 8  + t * 32);
                    g.fillStyle(0xff9900, 0.70 * t); g.fillCircle(edgeX, y, 4  + t * 15);
                    g.fillStyle(0xffffff, t);         g.fillCircle(edgeX, y, 2  + t * 5);
                });
            },
            onComplete: () => {
                telegraphs.forEach(g => { this.tweens.killTweensOf(g); g.destroy(); });
                orbs.forEach(({ g }) => g.destroy());
                if (this.gameIsOver) { onComplete(); return; }

                // Fire all beams simultaneously
                beamYs.forEach(y => {
                    const beam = this.add.graphics().setDepth(11).setBlendMode(Phaser.BlendModes.ADD);
                    const draw = (a) => {
                        beam.clear();
                        beam.fillStyle(0xff2200, 0.22 * a); beam.fillRect(0, y - 26, W, 52);
                        beam.fillStyle(0xff6600, 0.55 * a); beam.fillRect(0, y - 9,  W, 18);
                        beam.fillStyle(0xffffff, 0.95 * a); beam.fillRect(0, y - 2,  W, 4);
                    };
                    draw(1);
                    this.tweens.add({
                        targets: { t: 1 }, t: 0, duration: 450, ease: 'Quad.easeIn',
                        onUpdate: (tw, obj) => draw(obj.t),
                        onComplete: () => beam.destroy()
                    });

                    // Damage if player is in this beam's row
                    if (!this.invincible && !this.gameIsOver && this.player?.active) {
                        if (Math.abs(this.player.y - y) < 22) {
                            this.damagePlayer(DAMAGE_LASER);
                        }
                    }
                });

                this.time.delayedCall(500, onComplete);
            }
        });
    }

    _bossRetreat() {
        this.bossPhase = 'waveBreak';
        if (this.bossShootTimer)  { this.bossShootTimer.remove();  this.bossShootTimer  = null; }
        if (this.laserBeamTimer)  { this.laserBeamTimer.remove();  this.laserBeamTimer  = null; }
        if (this.bossCallTimer)   { this.bossCallTimer.remove();   this.bossCallTimer   = null; }
        this.l3OrbL?.setVisible(false);
        this.l3OrbR?.setVisible(false);
        this.cameras.main.shake(220, 0.009);
        this.tweens.add({
            targets: this.bossShip,
            y: -220,
            duration: 1100,
            ease: 'Quad.easeIn',
            onComplete: () => { if (!this.gameIsOver) this._spawnRetreatWave(); }
        });
    }

    _spawnRetreatWave() {
        const count = 10;
        this.retreatWaveAlive = count;
        const pool = ['fighter1', 'fighter1b', 'fighter4', 'fighter5'];
        for (let i = 0; i < count; i++) {
            this.time.delayedCall(i * 380, () => {
                if (this.gameIsOver || this.bossPhase !== 'waveBreak') return;
                const x   = Phaser.Math.Between(60, W - 60);
                const key = Phaser.Utils.Array.GetRandom(pool);
                const e   = this.enemies.create(x, -50, key);
                e.setAngle(90).setScale(2.2).setDepth(5);
                e.body.setSize(28, 28, true);
                e.setVelocityY(Phaser.Math.Between(130, 210));
                e.sinePhase = Phaser.Math.FloatBetween(0, Math.PI * 2);
                e.sineMag   = Phaser.Math.Between(50, 110);
                e.sineSpeed = Phaser.Math.FloatBetween(1.0, 2.2);
                e.isRetreatFighter = true;
                e.shootTimer = this.time.addEvent({
                    delay: Phaser.Math.Between(900, 1800), loop: true,
                    callback: () => this._fireReinforcementLaser(e)
                });
            });
        }
    }

    _bossReturn() {
        if (this.gameIsOver) return;
        this.bossEnterY = -200;
        this.bossShip.setPosition(W / 2, this.bossEnterY);
        this.l3OrbL?.setPosition(W / 2 - 22, this.bossEnterY - 30).setVisible(true);
        this.l3OrbR?.setPosition(W / 2 + 22, this.bossEnterY - 30).setVisible(true);
        this.bossPhase = 'returning';
        this.showBanner('⚠  BOSS  INCOMING  ⚠', 1800);
        this.cameras.main.shake(200, 0.008);
    }

    _retreatFighterGone() {
        this.retreatWaveAlive = Math.max(0, this.retreatWaveAlive - 1);
        if (this.retreatWaveAlive === 0) this._bossReturn();
    }

    _demoAI() {
        let targetX = W / 2;
        if (this.bossPhase === 'fighting' && this.bossShip) {
            targetX = this.bossShip.x;
        } else {
            const active = this.enemies.getChildren().filter(e => e.active && e.y > -20);
            if (active.length > 0) {
                let nearest = active[0];
                let minDist = Math.abs(this.player.x - active[0].x);
                for (const e of active) {
                    const d = Math.abs(this.player.x - e.x);
                    if (d < minDist) { minDist = d; nearest = e; }
                }
                targetX = nearest.x;
            }
        }
        const dx = targetX - this.player.x;
        const vx = Math.abs(dx) > 8 ? Math.sign(dx) * PLAYER_SPEED : 0;
        this.player.setVelocity(vx, 0);
    }

    _handleBossHit(hitX, hitY) {
        if (this.bossPhase !== 'fighting' || !this.bossShip) return;

        this.bossHP--;
        this._updateBossHPBar();

        // Hit flash — white for 80 ms then back to tint
        this.bossShip.setTint(0xffffff);
        this.time.delayedCall(80, () => {
            if (this.bossShip && this.bossPhase === 'fighting') {
                this.bossShip.setTint(this.bossTint);
            }
        });

        // Spark
        const spark = this.add.image(hitX, hitY, 'spark').setScale(0.7).setDepth(15);
        this.tweens.add({
            targets: spark, alpha: 0, scaleX: 1.8, scaleY: 1.8,
            duration: 160, onComplete: () => spark.destroy()
        });

        // Phase 2 at 50% HP
        if (!this.bossPhase2 && this.bossHP <= Math.ceil(this.bossMaxHP * 0.5)) {
            this.bossPhase2 = true;
            this._startBossShooting();
            this._bossShoot();
            this.cameras.main.shake(400, 0.018);
            if (this.currentLevel === 3) {
                this.time.delayedCall(3000, () => {
                    if (!this.gameIsOver && this.bossPhase === 'fighting') this._bossRetreat();
                });
            }
        }

        if (this.bossHP <= 0) this._bossDefeated();
    }

    _updateBossHPBar() {
        const ratio = Math.max(0, this.bossHP / this.bossMaxHP);
        this.bossHPBar.width = this.bossBarMaxW * ratio;
        this.bossHPBar.setFillStyle(0xff2200);
    }

    _bossDefeated() {
        this.bossPhase  = 'dying';
        this.gameIsOver = true;
        this._stopTimers();
        this.clearPowerUp();

        this.cameras.main.shake(600, 0.018);

        // Staggered explosion chain
        for (let i = 0; i < 8; i++) {
            this.time.delayedCall(i * 180, () => {
                if (!this.bossShip) return;
                const ox  = Phaser.Math.Between(-70, 70);
                const oy  = Phaser.Math.Between(-50, 50);
                const key = ['expMed', 'expAlt'][i % 2];
                const exp = this.add.sprite(this.bossShip.x + ox, this.bossShip.y + oy, key)
                    .setScale(1.6).setDepth(16);
                exp.play(key);
                exp.once('animationcomplete', () => exp.destroy());
            });
        }

        this.time.delayedCall(1600, () => {
            // Big final blast
            if (this.bossShip) {
                const final = this.add.sprite(this.bossShip.x, this.bossShip.y, 'gexp1')
                    .setScale(0.75).setDepth(17);
                final.play('gexp');
                final.once('animationcomplete', () => final.destroy());
            }
            this._destroyBossSprites();

            this.hp = PLAYER_MAX_HP;
            this._updateHPBar();

            this.score += BOSS_BONUS;
            this.scoreText.setText(`SCORE  ${this.score}`);
            this.showBanner('BOSS  DEFEATED!  +2000', 2600);

            // Ship zooms out after a few seconds
            this.time.delayedCall(2000, () => {
                this.player.setCollideWorldBounds(false);
                this.player.setVelocity(0, -1200);
                this.tweens.add({
                    targets: this.thrusterSprite,
                    scaleY: 7,
                    duration: 700,
                    ease: 'Quad.easeIn'
                });
            });

            this.time.delayedCall(3000, () => {
                if (this.demoMode) {
                    const nextLevel = this.currentLevel < 3 ? this.currentLevel + 1 : 1;
                    this.scene.start('Game', { level: nextLevel, demo: true });
                    return;
                }
                if (this.currentLevel < 3) {
                    this.scene.start('Game', { level: this.currentLevel + 1, score: this.score, hp: this.hp, lives: this.lives });
                } else {
                    this.gameIsOver = true;
                    this._stopTimers();
                    this.scene.start('Victory', { score: this.score });
                }
            });
        });
    }

    _destroyBossSprites() {
        this.bossPlanet?.destroy();  this.bossPlanet  = null;
        this.bossShip?.destroy();    this.bossShip    = null;
        this.bossHPBg?.destroy();    this.bossHPBg    = null;
        this.bossHPBar?.destroy();   this.bossHPBar   = null;
        this.bossHPLabel?.destroy(); this.bossHPLabel = null;
        this.l3OrbL?.destroy();      this.l3OrbL      = null;
        this.l3OrbR?.destroy();      this.l3OrbR      = null;
    }

    // ── Firing ────────────────────────────────────────────────────────────────

    _spawnMuzzleFlash(offsets = [0]) {
        this._muzzleFlashes?.forEach(f => f.destroy());
        this._muzzleFlashes = offsets.map(xOff => {
            const flash = this.add.sprite(this.player.x + xOff, this.player.y - 14, 'muzzle0')
                .setScale(0.3).setAngle(-90).setDepth(25).setAlpha(0.9);
            flash._xOff = xOff;
            flash.play('muzzleFlash');
            flash.once('animationcomplete', () => flash.destroy());
            return flash;
        });
    }

    fireBullet() {
        if      (this.activeWeapon === 'dual')   { this.fireDual(); }
        else if (this.activeWeapon === 'spread') { this.fireSpread(); }
        else                                     { this.fireStandardBolt(); }
    }

    fireStandardBolt() {
        this._portSide = (this._portSide === -5) ? 5 : -5;
        const bx = this.player.x + this._portSide;
        const by = this.player.y - 14;
        const b = this.bullets.get(bx, by, 'waveform1');
        if (!b) return;
        b.setActive(true).setVisible(true);
        b.body.enable = true;
        b.clearTint();
        b.setScale(0.35);
        b.setPosition(bx, by);
        b.setVelocity(0, -BULLET_SPEED);
        b.setAngle(-90);
        b.body.setSize(28, 28, true);
        b.setDepth(8);
        b.play('waveform');
        this._spawnMuzzleFlash([this._portSide]);
    }

    fireDual() {
        [-5, 5].forEach(xOff => {
            const bx = this.player.x + xOff;
            const by = this.player.y - 14;
            const b = this.bullets.get(bx, by, 'waveform1');
            if (!b) return;
            b.setActive(true).setVisible(true);
            b.body.enable = true;
            b.clearTint();
            b.setScale(0.35);
            b.setPosition(bx, by);
            b.setVelocity(0, -BULLET_SPEED);
            b.setAngle(-90);
            b.body.setSize(28, 28, true);
            b.setDepth(8);
            b.play('waveform');
        });
        this._spawnMuzzleFlash([-5, 5]);
    }

    fireSpread() {
        [-25, 0, 25].forEach(angleOff => {
            const b = this.bullets.get(this.player.x, this.player.y - 14, 'waveform1');
            if (!b) return;
            const rad = Phaser.Math.DegToRad(-90 + angleOff);
            b.setActive(true).setVisible(true);
            b.body.enable = true;
            b.clearTint();
            b.setScale(0.35);
            b.setPosition(this.player.x, this.player.y - 14);
            b.setVelocity(Math.cos(rad) * BULLET_SPEED, Math.sin(rad) * BULLET_SPEED);
            b.setAngle(-90 + angleOff);
            b.body.setSize(28, 28, true);
            b.setDepth(8);
            b.play('waveform');
        });
        this._spawnMuzzleFlash([0]);
    }

    _fireReinforcementLaser(e) {
        if (!e.active || this.gameIsOver || !this.player?.active) return;
        if (e.y < 0 || e.y > H) return;
        const angle = Phaser.Math.Angle.Between(e.x, e.y, this.player.x, this.player.y);
        const laser = this.enemyBullets.get(e.x, e.y + 20, 'enemy_laser');
        if (!laser) return;
        laser.setActive(true).setVisible(true); laser.body.enable = true;
        laser.setPosition(e.x, e.y + 20);
        laser.setVelocity(Math.cos(angle) * 650, Math.sin(angle) * 650);
        laser.setAngle(Phaser.Math.RadToDeg(angle));
        laser.setScale(0.14).setTint(0xffffff);
        laser.setAlpha(1.0).setBlendMode(Phaser.BlendModes.ADD);
        laser.body.setSize(6, 20, true); laser.setDepth(8);
    }

    _spawnSatellite() {
        if (this.gameIsOver) return;
        const x   = Phaser.Math.Between(70, W - 70);
        const sat = this.satellites.create(x, -90, 'corvette');
        sat.setAngle(90).setScale(0.45).setDepth(5);
        sat.body.setSize(30, 44, true);
        sat.setVelocityY(28);
        sat.satHP = 3;

        // Glowing red orb
        sat.glow = this.add.image(x, -90, 'exhaustGlow')
            .setScale(1.8).setTint(0xff0000).setAlpha(0.9)
            .setBlendMode(Phaser.BlendModes.ADD).setDepth(6);
        this.tweens.add({
            targets: sat.glow, alpha: 0.15, duration: 110,
            yoyo: true, repeat: -1, ease: 'Quad.easeIn'
        });
        sat.shootTimer = this.time.addEvent({
            delay: 1000, loop: true,
            callback: () => {
                if (!sat.active || this.gameIsOver || !this.player?.active) return;
                if (sat.y < 0) return;
                const angle = Phaser.Math.Angle.Between(sat.x, sat.y, this.player.x, this.player.y);
                const laser = this.enemyBullets.get(sat.x, sat.y, 'enemy_laser');
                if (!laser) return;
                laser.setActive(true).setVisible(true); laser.body.enable = true;
                laser.setPosition(sat.x, sat.y);
                laser.setVelocity(Math.cos(angle) * 520, Math.sin(angle) * 520);
                laser.setAngle(Phaser.Math.RadToDeg(angle));
                laser.setScale(0.12).setTint(0xff4400).setAlpha(1.0);
                laser.setBlendMode(Phaser.BlendModes.ADD);
                laser.body.setSize(6, 20, true); laser.setDepth(8);
            }
        });
    }

    onBulletHitsSatellite(bullet, sat) {
        if (!bullet.active || !sat.active) return;
        bullet.setActive(false).setVisible(false); bullet.body.enable = false;

        sat.setTint(0xffffff);
        this.time.delayedCall(80, () => { if (sat.active) sat.clearTint(); });

        sat.satHP--;
        if (sat.satHP <= 0) {
            sat.shootTimer?.remove();
            this.tweens.killTweensOf(sat.glow);
            sat.glow?.destroy();
            const { x, y } = sat;
            sat.destroy();
            this.score += 150;
            this.scoreText.setText(`SCORE  ${this.score}`);
            const exp = this.add.sprite(x, y, 'expMed').setScale(1.2).setDepth(13);
            exp.play('expMed');
            exp.once('animationcomplete', () => exp.destroy());
        }
    }

    enemyShoot() {
        if (this.bossPhase && this.bossPhase !== 'waveBreak') return;
        const active = this.enemies.getChildren().filter(e => e.active && !e.isElite && e.y > 0 && e.y < H);
        if (!active.length) return;

        const shooter = Phaser.Utils.Array.GetRandom(active);
        const laser   = this.enemyBullets.get(shooter.x, shooter.y + 30, 'enemy_laser');
        if (!laser) return;

        laser.setActive(true).setVisible(true);
        laser.body.enable = true;
        laser.setTexture('enemy_laser');
        laser.setPosition(shooter.x, shooter.y + 30);
        laser.setVelocity(0, 850);
        laser.setAngle(90);
        laser.setScale(0.09);
        laser.clearTint();
        laser.setBlendMode(Phaser.BlendModes.ADD);
        laser.body.setSize(6, 20, true);
        laser.setDepth(8);
    }

    eliteShoot() {
        if (this.bossPhase && this.bossPhase !== 'waveBreak') return;
        this.enemies.getChildren().forEach(e => {
            if (!e.active || !e.isElite || e.y < e.hoverY - 5) return;
            const count = 3, spread = 25;
            const baseAng = 90 - (count - 1) / 2 * spread;
            for (let i = 0; i < count; i++) {
                const deg   = baseAng + i * spread;
                const rad   = Phaser.Math.DegToRad(deg);
                const laser = this.enemyBullets.get(e.x, e.y + 30, 'enemy_laser');
                if (!laser) continue;
                laser.setActive(true).setVisible(true);
                laser.body.enable = true;
                laser.setTexture('enemy_laser');
                laser.setPosition(e.x, e.y + 30);
                laser.setVelocity(Math.cos(rad) * 440, Math.sin(rad) * 440);
                laser.setAngle(deg);
                laser.setScale(0.09);
                laser.clearTint();
                laser.setBlendMode(Phaser.BlendModes.ADD);
                laser.body.setSize(6, 20, true);
                laser.setDepth(8);
            }
        });
    }

    // ── Power-ups ─────────────────────────────────────────────────────────────

    spawnPowerUp(x, y) {
        const type = Phaser.Utils.Array.GetRandom(['dual', 'spread']);
        if (this.activeWeapon === type) return;
        const pu   = this.powerUps.create(x, y, `pu_${type}`);
        if (!pu) return;
        pu.puType = type;
        pu.setVelocityY(60);
        pu.setDepth(7);
        this.tweens.add({ targets: pu, scaleX: 1.4, scaleY: 1.4, duration: 450, yoyo: true, repeat: -1 });
    }

    applyPowerUp(type) {
        this.activeWeapon = type;
        if (this._puExpireTimer) this._puExpireTimer.remove();
        this._puExpireTimer = this.time.delayedCall(PU_DURATION[type], () => {
            this.clearPowerUp(type);
            this._puExpireTimer = null;
        });
        this.updatePUHud();
    }

    clearPowerUp(type) {
        if (!type || type === 'dual' || type === 'spread') {
            this.activeWeapon   = null;
            this.weaponTimeLeft = 0;
            if (this._puExpireTimer) { this._puExpireTimer.remove(); this._puExpireTimer = null; }
        }
        this.updatePUHud();
    }

    updatePUHud() {
        const lines = [];
        if (this.activeWeapon) lines.push(this.activeWeapon.toUpperCase());

        this.puText.setText(lines.join('\n'));
    }

    // ── Collisions ────────────────────────────────────────────────────────────

    onBulletHitsEnemy(bullet, enemy) {
        if (!bullet.active || !enemy.active) return;

        bullet.setActive(false).setVisible(false);
        bullet.body.enable = false;

        if (enemy.isElite) {
            enemy.eliteHP--;
            enemy.setTint(0xffffff);
            this.time.delayedCall(80, () => { if (enemy.active) enemy.clearTint(); });
            const hitSpark = this.add.image(bullet.x, bullet.y, 'spark').setScale(0.55).setDepth(15);
            this.tweens.add({ targets: hitSpark, alpha: 0, scaleX: 1.5, scaleY: 1.5, duration: 160, onComplete: () => hitSpark.destroy() });
            if (enemy.eliteHP > 0) return;
        }

        const { x, y } = enemy;
        const wasRetreat = enemy.isRetreatFighter;
        enemy.shootTimer?.remove();
        enemy.destroy();
        this.enemyGone();
        if (wasRetreat) this._retreatFighterGone();

        if (Phaser.Math.Between(0, 14) === 0) this.spawnPowerUp(x, y);

        const expKey = Phaser.Math.Between(0, 1) ? 'expMed' : 'expAlt';
        const exp = this.add.sprite(x, y, expKey).setDepth(13);
        exp.play(expKey);
        exp.once('animationcomplete', () => exp.destroy());

        const pop = this.add.sprite(x, y, 'enemyDeath').setScale(0.65).setDepth(14);
        pop.play('enemyDeath');
        pop.once('animationcomplete', () => pop.destroy());

        const spark = this.add.image(x, y, 'spark').setScale(0.55).setDepth(15);
        this.tweens.add({
            targets: spark, alpha: 0, scaleX: 1.5, scaleY: 1.5,
            duration: 180, onComplete: () => spark.destroy()
        });

        this.score += 100;
        this.scoreText.setText(`SCORE  ${this.score}`);
    }

    onEnemyRamsPlayer(player, enemy) {
        if (this.invincible || !enemy.active || this.gameIsOver) return;
        const wasRetreat = enemy.isRetreatFighter;
        enemy.shootTimer?.remove();
        enemy.destroy();
        this.enemyGone();
        if (wasRetreat) this._retreatFighterGone();
        this.damagePlayer(DAMAGE_RAM);
    }

    onLaserHitsPlayer(player, laser) {
        if (this.invincible || !laser.active || this.gameIsOver) return;
        laser.setActive(false).setVisible(false);
        laser.body.enable = false;
        this.damagePlayer();
    }

    onPickupPowerUp(player, pu) {
        if (!pu.active) return;
        const type = pu.puType;
        this.tweens.killTweensOf(pu);
        pu.destroy();
        this.applyPowerUp(type);
    }

    _updateHPBar() {
        const ratio = Math.max(0, this.hp / PLAYER_MAX_HP);
        this.hpBar.width = this.hpBarMaxW * ratio;
        if      (ratio > 0.5)  this.hpBar.setFillStyle(0x44ff44);
        else if (ratio > 0.25) this.hpBar.setFillStyle(0xffff00);
        else                   this.hpBar.setFillStyle(0xff2200);
    }

    _updateLivesHUD() {
        this.livesIcons.forEach((icon, i) => icon.setVisible(i < this.lives));
    }

    _loseLife() {
        this.invincible = true;
        this.tweens.killTweensOf(this.player);

        const gexp = this.add.sprite(this.player.x, this.player.y, 'gexp1')
            .setScale(0.55).setDepth(16);
        gexp.play('gexp');
        gexp.once('animationcomplete', () => gexp.destroy());
        this.player.setVisible(false);
        this.thrusterSprite.setVisible(false);

        this.lives--;
        this._updateLivesHUD();

        if (this.lives <= 0) {
            this.time.delayedCall(900, () => this.endGame());
            return;
        }

        this.showBanner('SHIP  LOST', 1400);
        this.time.delayedCall(1400, () => {
            if (this.gameIsOver) return;
            this.player.setPosition(W / 2, H - 80);
            this.player.setVelocity(0, 0);
            this.player.setVisible(true);
            this.thrusterSprite.setVisible(true);
            this.hp = PLAYER_MAX_HP;
            this._updateHPBar();
            this.tweens.add({
                targets: this.player, alpha: 0.15, duration: 80, yoyo: true, repeat: 14,
                onComplete: () => { this.player.setAlpha(1); this.invincible = false; }
            });
        });
    }

    damagePlayer(amount = DAMAGE_LASER) {
        this.damageTakenThisWave = true;
        const { x, y } = this.player;

        const flash = this.add.sprite(x, y, 'expSmall').setScale(1.4).setDepth(15);
        flash.play('expSmall');
        flash.once('animationcomplete', () => flash.destroy());

        this.hp -= amount;
        this._updateHPBar();
        if (this.hp <= 0) { this._loseLife(); return; }
    }

    // ── End states ────────────────────────────────────────────────────────────

    endGame() {
        if (this.gameIsOver) return;
        this.gameIsOver = true;
        this._stopTimers();
        this.clearPowerUp();
        this.physics.pause();

        if (this.player.visible) {
            const gexp = this.add.sprite(this.player.x, this.player.y, 'gexp1')
                .setScale(0.65).setDepth(16);
            gexp.play('gexp');
            gexp.once('animationcomplete', () => gexp.destroy());
            this.player.setVisible(false);
        }

        this.time.delayedCall(900, () => {
            this.scene.start('GameOver', { score: this.score });
        });
    }

    _stopTimers() {
        if (this.spawnTimer)      { this.spawnTimer.remove();      this.spawnTimer      = null; }
        if (this.shootTimer)      { this.shootTimer.remove();      this.shootTimer      = null; }
        if (this.eliteShootTimer) { this.eliteShootTimer.remove(); this.eliteShootTimer = null; }
        if (this.bossShootTimer)  { this.bossShootTimer.remove();  this.bossShootTimer  = null; }
        if (this.bossDiveTimer)   { this.bossDiveTimer.remove();   this.bossDiveTimer   = null; }
        if (this.laserBeamTimer)  { this.laserBeamTimer.remove();  this.laserBeamTimer  = null; }
        if (this.bossCallTimer)   { this.bossCallTimer.remove();   this.bossCallTimer   = null; }
        if (this._l1EscapeTimer)  { this._l1EscapeTimer.remove();  this._l1EscapeTimer  = null; }
        if (this.satelliteTimer)  { this.satelliteTimer.remove();  this.satelliteTimer  = null; }
        this.satellites?.getChildren().slice().forEach(s => {
            s.shootTimer?.remove();
            this.tweens.killTweensOf(s.glow);
            s.glow?.destroy();
            s.destroy();
        });
    }

    // ── Update ────────────────────────────────────────────────────────────────

    update(time, delta) {
        // Thruster always tracks player, even during end states
        this.thrusterSprite.setPosition(this.player.x, this.player.y + 30);
        this._muzzleFlashes?.forEach(f => f.active && f.setPosition(this.player.x + (f._xOff ?? 0), this.player.y - 14));

        if (this.gameIsOver || this.isPaused) return;

        // Parallax
        if (this.bgTile) this.bgTile.tilePositionY -= 0.15;
        if (this.farPlaneTile) this.farPlaneTile.tilePositionY -= 0.40;
        this.starTile.tilePositionY -= 0.75;
        if (this.bgPropList) {
            for (const p of this.bgPropList) {
                p.y += p.getData('spd');
                if (p.y > H + 160) {
                    p.x = Phaser.Math.Between(20, W - 20);
                    p.y = Phaser.Math.Between(-220, -60);
                }
            }
        }
        this.propA.y += 0.45;
        this.propB.y += 0.65;
        if (this.propA.y > H + 150) this.propA.setPosition(Phaser.Math.Between(80, W - 80), -150);
        if (this.propB.y > H + 110) this.propB.setPosition(Phaser.Math.Between(80, W - 80), -110);

        // Boss movement — plain sprites, no physics body
        if (this.bossPhase === 'entering' && this.bossShip) {
            this.bossEnterY = Math.min(this.bossEnterY + 140 * delta / 1000, 165);
            this.bossShip.setPosition(W / 2, this.bossEnterY);
            if (this.bossEnterY >= 165) {
                this.bossPhase = 'fighting';
                this._startBossShooting();
                this._bossShoot();
            }
        }
        if (this.bossPhase === 'returning' && this.bossShip) {
            this.bossEnterY = Math.min(this.bossEnterY + 160 * delta / 1000, 165);
            this.bossShip.setPosition(W / 2, this.bossEnterY);
            if (this.bossEnterY >= 165) {
                this.bossTime = 0;
                this.bossPhase = 'fighting';
                this._startBossShooting();
                this._bossShoot();
                this.cameras.main.shake(350, 0.014);
            }
        }
        if (this.bossPhase === 'fighting' && this.bossShip) {
            const bossSpeed = (this.currentLevel === 3 && this.bossPhase2) ? 1.55 :
                              (this.currentLevel === 1 && this.bossPhase2) ? 1.4 : 1.0;
            this.bossTime += delta * 0.001 * bossSpeed;
            let bossX, bossY;
            if (this.currentLevel === 2) {
                // Figure-8 (Lissajous): x=sin(t), y=sin(2t); dive offset added in phase 2
                bossX = Phaser.Math.Clamp(
                    W / 2 + Math.sin(this.bossTime * 0.9) * (W / 2 - 90),
                    80, W - 80
                );
                bossY = Phaser.Math.Clamp(130 + Math.sin(this.bossTime * 1.8) * 55 + this._dive.y, 75, H - 100);
            } else if (this.currentLevel === 3) {
                bossX = Phaser.Math.Clamp(
                    W / 2 + Math.sin(this.bossTime * 1.4) * (W / 2 - 70),
                    70, W - 70
                );
                bossY = Phaser.Math.Clamp(
                    150 + Math.sin(this.bossTime * 0.85) * 110,
                    85, H - 220
                );
            } else {
                // Level 1 — softly stalks player x with sine y-drift (skip when escaping)
                if (this._l1IsEscaping) {
                    bossX = this.bossShip.x;
                    bossY = this.bossShip.y;
                } else {
                    const trackX = Phaser.Math.Clamp(this.player?.x ?? W / 2, 70, W - 70);
                    bossX = this.bossShip.x + (trackX - this.bossShip.x) * 0.055 * (delta / 16.67);
                    bossY = Phaser.Math.Clamp(145 + Math.sin(this.bossTime * 0.9) * 30, 115, 195);
                }
            }
            this.bossShip.setPosition(bossX, bossY);
            if (this.l3OrbL) {
                this.l3OrbL.setPosition(bossX - 22, bossY - 30);
                this.l3OrbR.setPosition(bossX + 22, bossY - 30);
            }

            // Manual bullet-boss proximity check (no physics body on boss)
            this.bullets.getChildren().slice().forEach(b => {
                if (!b.active) return;
                if (Phaser.Math.Distance.Between(b.x, b.y, bossX, bossY) < 75) {
                    const hx = b.x, hy = b.y;
                    b.setActive(false).setVisible(false);
                    b.body.enable = false;
                    this._handleBossHit(hx, hy);
                }
            });

        }

        if (this.activeWeapon) this.updatePUHud();

        // Player movement + firing
        this.fireCooldown -= delta;
        if (this.demoMode) {
            this._demoAI();
            if (this.fireCooldown <= 0) {
                this.fireBullet();
                this.fireCooldown = FIRE_COOLDOWN;
            }
        } else {
            const left  = this.cursors.left.isDown  || this.wasd.A.isDown;
            const right = this.cursors.right.isDown || this.wasd.D.isDown;
            const up    = this.cursors.up.isDown    || this.wasd.W.isDown;
            const down  = this.cursors.down.isDown  || this.wasd.S.isDown;

            const spd = PLAYER_SPEED;
            let vx = 0, vy = 0;
            if (left)  vx -= spd;
            if (right) vx += spd;
            if (up)    vy -= spd;
            if (down)  vy += spd;
            if (vx !== 0 && vy !== 0) { vx *= 0.707; vy *= 0.707; }
            this.player.setVelocity(vx, vy);

            if (this.spaceKey.isDown && this.fireCooldown <= 0) {
                this.fireBullet();
                this.fireCooldown = FIRE_COOLDOWN;
            }
        }

        // Banking frame + lean rotation
        const vx = this.player.body.velocity.x;
        if (Math.abs(vx) > 20) {
            this.player.setTexture('bossB4').setFlipX(vx > 0);
        } else {
            this.player.setTexture('bossB0').setFlipX(false);
        }

        // Enemy movement + escape
        this.enemies.getChildren().slice().forEach(e => {
            if (!e.active) return;
            if (e.isElite) {
                if (e.y < e.hoverY) {
                    e.setVelocityY(100);
                    e.setVelocityX(0);
                } else {
                    e.sinePhase += 0.025;
                    e.setVelocityY(Math.sin(e.sinePhase) * 35);
                    e.setVelocityX(Math.sin(e.sinePhase * 0.45) * 70);
                }
            } else {
                if (e.isFormation && this.player?.active) {
                    const dx = e.x - this.player.x;
                    const dy = e.y - this.player.y;
                    if (dx * dx + dy * dy < 160 * 160) {
                        e.isFormation = false;
                        e.sinePhase = Phaser.Math.FloatBetween(0, Math.PI * 2);
                        e.sineMag   = Phaser.Math.Between(60, 130);
                        e.sineSpeed = Phaser.Math.FloatBetween(1.0, 2.5);
                    } else {
                        const targetX = this.player.x + e.formationOffsetX;
                        e.setVelocityX(Phaser.Math.Clamp((targetX - e.x) * 3, -200, 200));
                    }
                }
                if (e.isPincer) {
                    if (this.player?.active) {
                        // Arc inward — homing force pulls toward player x, creating the pincer curve
                        const vx = Phaser.Math.Clamp((this.player.x - e.x) * 3.5, -e.diveSpeed * 0.9, e.diveSpeed * 0.9);
                        e.setVelocityX(vx);
                    }
                    e.setVelocityY(e.diveSpeed);
                } else if (!e.isFormation) {
                    e.sinePhase += e.sineSpeed * 0.02;
                    e.setVelocityX(Math.sin(e.sinePhase) * e.sineMag);
                }
                if (e.y > H + 80) {
                    const wasRetreat = e.isRetreatFighter;
                    e.shootTimer?.remove();
                    e.destroy(); this.enemyGone();
                    if (wasRetreat) this._retreatFighterGone();
                }
            }
        });

        // Satellite update — track orb, off-screen cleanup
        this.satellites.getChildren().slice().forEach(sat => {
            if (!sat.active) return;
            sat.glow?.setPosition(sat.x, sat.y);
            if (sat.y > H + 100) {
                sat.shootTimer?.remove();
                this.tweens.killTweensOf(sat.glow);
                sat.glow?.destroy();
                sat.destroy();
            }
        });

        // Exhaust heat glow — two ports per ship, drift upward and fade
        this._exhaustTimer += delta;
        if (this._exhaustTimer >= 70) {
            this._exhaustTimer = 0;

            // Regular enemies
            this.enemies.getChildren().forEach(e => {
                if (!e.active || e.isElite || e.y < 0 || e.y > H) return;
                [-6, 6].forEach(xOff => {
                    const px = e.x + xOff + Phaser.Math.Between(-2, 2);
                    const py = e.y - 22 + Phaser.Math.Between(-3, 3);
                    const p  = this.add.image(px, py, 'exhaustGlow')
                        .setScale(Phaser.Math.FloatBetween(0.22, 0.52))
                        .setAlpha(0.8)
                        .setBlendMode(Phaser.BlendModes.ADD)
                        .setDepth(4);
                    this.tweens.add({
                        targets: p,
                        alpha: 0, scaleX: 0.05, scaleY: 0.05,
                        y: py - Phaser.Math.Between(10, 22),
                        duration: Phaser.Math.Between(150, 270),
                        onComplete: () => p.destroy()
                    });
                });
            });

            // Level 1 elite exhaust — single fume from rear (top) of ship
            if (this.currentLevel === 1) {
                this.enemies.getChildren().forEach(e => {
                    if (!e.active || !e.isElite || e.y < 0 || e.y > H) return;
                    const px = e.x + Phaser.Math.Between(-4, 4);
                    const py = e.y - 55 + Phaser.Math.Between(-4, 4);
                    const p  = this.add.image(px, py, 'exhaustGlow')
                        .setScale(Phaser.Math.FloatBetween(1.4, 2.2))
                        .setAlpha(1.0)
                        .setTint(0xff8833)
                        .setBlendMode(Phaser.BlendModes.ADD)
                        .setDepth(6);
                    this.tweens.add({
                        targets: p,
                        alpha: 0, scaleX: 0.05, scaleY: 0.05,
                        y: py - Phaser.Math.Between(25, 50),
                        duration: Phaser.Math.Between(200, 360),
                        onComplete: () => p.destroy()
                    });
                });
            }

            // Boss exhaust — larger particles, wider port spread, above boss depth
            if (this.bossShip && this.bossShip.y > -60 &&
                (this.bossPhase === 'fighting' || this.bossPhase === 'entering' || this.bossPhase === 'returning')) {
                const bx = this.bossShip.x, by = this.bossShip.y;
                const isL1 = this.currentLevel === 1;
                const isL3 = this.currentLevel === 3;

                if (this.currentLevel === 2) {
                    // Exhaust plume above the ship — origin just past the top edge (~131px)
                    const rearY = by - 145;
                    // Outer glow — large diffuse orange bloom
                    const op = this.add.image(bx + Phaser.Math.Between(-6, 6), rearY + Phaser.Math.Between(-6, 6), 'exhaustGlow')
                        .setScale(Phaser.Math.FloatBetween(9.0, 13.0))
                        .setAlpha(0.75)
                        .setBlendMode(Phaser.BlendModes.ADD)
                        .setDepth(6);
                    this.tweens.add({
                        targets: op,
                        alpha: 0, scaleX: 0.1, scaleY: 0.1,
                        y: op.y - Phaser.Math.Between(80, 140),
                        duration: Phaser.Math.Between(350, 550),
                        onComplete: () => op.destroy()
                    });
                    // Hot white core — tight bright center
                    const cp = this.add.image(bx + Phaser.Math.Between(-3, 3), rearY + Phaser.Math.Between(-3, 3), 'exhaustGlow')
                        .setScale(Phaser.Math.FloatBetween(3.5, 5.5))
                        .setTint(0xffffff)
                        .setAlpha(1.0)
                        .setBlendMode(Phaser.BlendModes.ADD)
                        .setDepth(6);
                    this.tweens.add({
                        targets: cp,
                        alpha: 0, scaleX: 0.05, scaleY: 0.05,
                        y: cp.y - Phaser.Math.Between(60, 100),
                        duration: Phaser.Math.Between(250, 420),
                        onComplete: () => cp.destroy()
                    });
                } else if (isL3) {
                    // Level 3 — twin large plumes from engine ports, matching L2 intensity
                    const rearY = by - 140;
                    [-31, 31].forEach(xOff => {
                        const px = bx + xOff + Phaser.Math.Between(-5, 5);
                        const py = rearY + Phaser.Math.Between(-6, 6);
                        // Outer glow — large diffuse bloom
                        const op = this.add.image(px, py, 'exhaustGlow')
                            .setScale(Phaser.Math.FloatBetween(6.0, 9.0))
                            .setAlpha(0.75)
                            .setBlendMode(Phaser.BlendModes.ADD)
                            .setDepth(6);
                        this.tweens.add({
                            targets: op,
                            alpha: 0, scaleX: 0.1, scaleY: 0.1,
                            y: op.y - Phaser.Math.Between(80, 140),
                            duration: Phaser.Math.Between(350, 550),
                            onComplete: () => op.destroy()
                        });
                        // Hot white core
                        const cp = this.add.image(px + Phaser.Math.Between(-2, 2), py + Phaser.Math.Between(-2, 2), 'exhaustGlow')
                            .setScale(Phaser.Math.FloatBetween(2.5, 4.5))
                            .setTint(0xffffff)
                            .setAlpha(1.0)
                            .setBlendMode(Phaser.BlendModes.ADD)
                            .setDepth(6);
                        this.tweens.add({
                            targets: cp,
                            alpha: 0, scaleX: 0.05, scaleY: 0.05,
                            y: cp.y - Phaser.Math.Between(60, 100),
                            duration: Phaser.Math.Between(250, 420),
                            onComplete: () => cp.destroy()
                        });
                    });
                } else {
                    // Level 1 — twin large plumes from engine ports (same intensity as L3)
                    const rearY = by - 132;
                    [-35, 35].forEach(xOff => {
                        const px = bx + xOff + Phaser.Math.Between(-5, 5);
                        const py = rearY + Phaser.Math.Between(-6, 6);
                        // Outer glow — large diffuse bloom
                        const op = this.add.image(px, py, 'exhaustGlow')
                            .setScale(Phaser.Math.FloatBetween(6.0, 9.0))
                            .setAlpha(0.75)
                            .setBlendMode(Phaser.BlendModes.ADD)
                            .setDepth(6);
                        this.tweens.add({
                            targets: op,
                            alpha: 0, scaleX: 0.1, scaleY: 0.1,
                            y: op.y - Phaser.Math.Between(80, 140),
                            duration: Phaser.Math.Between(350, 550),
                            onComplete: () => op.destroy()
                        });
                        // Hot white core
                        const cp = this.add.image(px + Phaser.Math.Between(-2, 2), py + Phaser.Math.Between(-2, 2), 'exhaustGlow')
                            .setScale(Phaser.Math.FloatBetween(2.5, 4.5))
                            .setTint(0xffffff)
                            .setAlpha(1.0)
                            .setBlendMode(Phaser.BlendModes.ADD)
                            .setDepth(6);
                        this.tweens.add({
                            targets: cp,
                            alpha: 0, scaleX: 0.05, scaleY: 0.05,
                            y: cp.y - Phaser.Math.Between(60, 100),
                            duration: Phaser.Math.Between(250, 420),
                            onComplete: () => cp.destroy()
                        });
                    });
                }
            }
        }

        // Power-up escape
        this.powerUps.getChildren().slice().forEach(p => {
            if (p.active && p.y > H + 40) p.destroy();
        });

        // Bullet cleanup
        this.bullets.getChildren().forEach(b => {
            if (b.active && (b.y < -60 || b.x < -60 || b.x > W + 60)) {
                b.setActive(false).setVisible(false); b.body.enable = false;
            }
        });
        this.enemyBullets.getChildren().forEach(b => {
            if (b.active && b.y > H + 60) {
                b.setActive(false).setVisible(false); b.body.enable = false;
            }
        });
    }
}

// ─────────────────────────────────────────────────────────────────────────────
// Game Over Scene
// ─────────────────────────────────────────────────────────────────────────────
class GameOverScene extends Phaser.Scene {
    constructor() { super('GameOver'); }

    init(data) {
        this.finalScore = data.score || 0;
    }

    create() {
        this.add.rectangle(W / 2, H / 2, W, H, 0x000000, 0.86);

        this.add.text(W / 2, 100, 'GAME  OVER', {
            fontFamily: 'monospace', fontSize: '38px', color: '#ff3333'
        }).setOrigin(0.5);

        this.add.text(W / 2, 162, `SCORE  ${this.finalScore}`, {
            fontFamily: 'monospace', fontSize: '22px', color: '#ffffff'
        }).setOrigin(0.5);

        if (qualifiesLB(this.finalScore)) {
            this._setupInitialsEntry();
        } else {
            this._setupButtons(220);
        }
    }

    _setupInitialsEntry() {
        this.initials = ['A', 'A', 'A'];
        this.slot     = 0;

        this.add.text(W / 2, 215, 'NEW  HIGH  SCORE!', {
            fontFamily: 'monospace', fontSize: '15px', color: '#ffdd00'
        }).setOrigin(0.5);

        this.add.text(W / 2, 248, 'ENTER YOUR INITIALS', {
            fontFamily: 'monospace', fontSize: '13px', color: '#778899'
        }).setOrigin(0.5);

        const xs = [W / 2 - 52, W / 2, W / 2 + 52];
        this.letterTexts = xs.map(x =>
            this.add.text(x, 290, 'A', {
                fontFamily: 'monospace', fontSize: '42px', color: '#ffffff'
            }).setOrigin(0.5)
        );

        this.add.text(W / 2, 350, '▲▼  change  letter     ◄►  move  cursor     ENTER  confirm', {
            fontFamily: 'monospace', fontSize: '10px', color: '#445566'
        }).setOrigin(0.5);

        this._refreshLetters();
        this.input.keyboard.on('keydown', this._handleKey, this);
    }

    _handleKey(e) {
        const K = Phaser.Input.Keyboard.KeyCodes;
        const c = this.initials[this.slot].charCodeAt(0);

        if      (e.keyCode === K.UP)    { this.initials[this.slot] = String.fromCharCode(c === 90 ? 65 : c + 1); }
        else if (e.keyCode === K.DOWN)  { this.initials[this.slot] = String.fromCharCode(c === 65 ? 90 : c - 1); }
        else if (e.keyCode === K.RIGHT && this.slot < 2) { this.slot++; }
        else if (e.keyCode === K.LEFT  && this.slot > 0) { this.slot--; }
        else if (e.keyCode === K.ENTER) {
            this.input.keyboard.off('keydown', this._handleKey, this);
            saveLB(this.initials.join(''), this.finalScore);
            this.scene.start('Leaderboard', { fromGame: true });
            return;
        }

        this._refreshLetters();
    }

    _refreshLetters() {
        this.letterTexts.forEach((t, i) => {
            t.setText(this.initials[i]);
            t.setColor(i === this.slot ? '#ffdd00' : '#ffffff');
        });
    }

    _setupButtons(yStart) {
        const mk = (label, y, color, fontSize = '20px') =>
            this.add.text(W / 2, y, label, {
                fontFamily: 'monospace', fontSize, color
            }).setOrigin(0.5).setInteractive({ useHandCursor: true });

        const playBtn = mk('[ PLAY  AGAIN ]', yStart + 60, '#44aaff');
        const lbBtn   = mk('[ LEADERBOARD ]', yStart + 110, '#778899', '17px');

        [playBtn, lbBtn].forEach(b => {
            b.on('pointerover', () => b.setAlpha(0.65));
            b.on('pointerout',  () => b.setAlpha(1));
        });

        playBtn.on('pointerdown', () => this.scene.start('Game', { level: 1 }));
        lbBtn.on('pointerdown',   () => this.scene.start('Leaderboard', { fromGame: true }));
        this.input.keyboard.once('keydown-SPACE', () => this.scene.start('Game', { level: 1 }));
    }
}

// ─────────────────────────────────────────────────────────────────────────────
// Victory Scene
// ─────────────────────────────────────────────────────────────────────────────
class VictoryScene extends Phaser.Scene {
    constructor() { super('Victory'); }

    init(data) {
        this.finalScore = data.score || 0;
    }

    create() {
        this.add.tileSprite(W / 2, H / 2, W, H, 'bg');
        this.add.tileSprite(W / 2, H / 2, W, H, 'stars');
        this.add.rectangle(W / 2, H / 2, W, H, 0x000000, 0.72);

        this.add.text(W / 2, 85, 'VICTORY!', {
            fontFamily: 'monospace', fontSize: '52px', color: '#ffdd00',
            stroke: '#885500', strokeThickness: 5
        }).setOrigin(0.5);

        this.add.text(W / 2, 154, 'GALAXY  SAVED', {
            fontFamily: 'monospace', fontSize: '20px', color: '#88ffcc'
        }).setOrigin(0.5);

        this.add.text(W / 2, 200, `FINAL  SCORE  ${this.finalScore}`, {
            fontFamily: 'monospace', fontSize: '22px', color: '#ffffff'
        }).setOrigin(0.5);

        if (qualifiesLB(this.finalScore)) {
            this._setupInitialsEntry();
        } else {
            this._setupButtons(240);
        }
    }

    _setupInitialsEntry() {
        this.initials = ['A', 'A', 'A'];
        this.slot     = 0;

        this.add.text(W / 2, 250, 'NEW  HIGH  SCORE!', {
            fontFamily: 'monospace', fontSize: '15px', color: '#ffdd00'
        }).setOrigin(0.5);

        this.add.text(W / 2, 278, 'ENTER YOUR INITIALS', {
            fontFamily: 'monospace', fontSize: '13px', color: '#778899'
        }).setOrigin(0.5);

        const xs = [W / 2 - 52, W / 2, W / 2 + 52];
        this.letterTexts = xs.map(x =>
            this.add.text(x, 318, 'A', {
                fontFamily: 'monospace', fontSize: '42px', color: '#ffffff'
            }).setOrigin(0.5)
        );

        this.add.text(W / 2, 376, '▲▼  change     ◄►  cursor     ENTER  confirm', {
            fontFamily: 'monospace', fontSize: '10px', color: '#445566'
        }).setOrigin(0.5);

        this._refreshLetters();
        this.input.keyboard.on('keydown', this._handleKey, this);
    }

    _handleKey(e) {
        const K = Phaser.Input.Keyboard.KeyCodes;
        const c = this.initials[this.slot].charCodeAt(0);

        if      (e.keyCode === K.UP)    { this.initials[this.slot] = String.fromCharCode(c === 90 ? 65 : c + 1); }
        else if (e.keyCode === K.DOWN)  { this.initials[this.slot] = String.fromCharCode(c === 65 ? 90 : c - 1); }
        else if (e.keyCode === K.RIGHT && this.slot < 2) { this.slot++; }
        else if (e.keyCode === K.LEFT  && this.slot > 0) { this.slot--; }
        else if (e.keyCode === K.ENTER) {
            this.input.keyboard.off('keydown', this._handleKey, this);
            saveLB(this.initials.join(''), this.finalScore);
            this.scene.start('Leaderboard', { fromGame: true });
            return;
        }

        this._refreshLetters();
    }

    _refreshLetters() {
        this.letterTexts.forEach((t, i) => {
            t.setText(this.initials[i]);
            t.setColor(i === this.slot ? '#ffdd00' : '#ffffff');
        });
    }

    _setupButtons(yStart) {
        const mk = (label, y, color, fontSize = '20px') =>
            this.add.text(W / 2, y, label, {
                fontFamily: 'monospace', fontSize, color
            }).setOrigin(0.5).setInteractive({ useHandCursor: true });

        const playBtn = mk('[ PLAY  AGAIN ]', yStart + 60, '#44aaff');
        const lbBtn   = mk('[ LEADERBOARD ]', yStart + 110, '#778899', '17px');

        [playBtn, lbBtn].forEach(b => {
            b.on('pointerover', () => b.setAlpha(0.65));
            b.on('pointerout',  () => b.setAlpha(1));
        });

        playBtn.on('pointerdown', () => this.scene.start('Game', { level: 1 }));
        lbBtn.on('pointerdown',   () => this.scene.start('Leaderboard', { fromGame: true }));
        this.input.keyboard.once('keydown-SPACE', () => this.scene.start('Game', { level: 1 }));
    }
}

// ─────────────────────────────────────────────────────────────────────────────
// Leaderboard Scene
// ─────────────────────────────────────────────────────────────────────────────
class LeaderboardScene extends Phaser.Scene {
    constructor() { super('Leaderboard'); }

    init(data) { this.fromGame = data?.fromGame || false; }

    create() {
        this.add.rectangle(W / 2, H / 2, W, H, 0x000000, 0.92);

        this.add.text(W / 2, 55, 'HIGH  SCORES', {
            fontFamily: 'monospace', fontSize: '28px', color: '#ffdd00'
        }).setOrigin(0.5);

        this.add.rectangle(W / 2, 92, 320, 2, 0x334455);

        const lb = getLB();

        if (!lb.length) {
            this.add.text(W / 2, H / 2, 'NO  SCORES  YET', {
                fontFamily: 'monospace', fontSize: '18px', color: '#445566'
            }).setOrigin(0.5);
        } else {
            lb.forEach((entry, i) => {
                const y     = 120 + i * 58;
                const color = i === 0 ? '#ffdd00' : '#cccccc';
                this.add.text(W / 2 - 130, y, `${i + 1}.`, { fontFamily: 'monospace', fontSize: '20px', color });
                this.add.text(W / 2 - 90,  y, entry.name,  { fontFamily: 'monospace', fontSize: '20px', color });
                this.add.text(W / 2 + 130, y, String(entry.score),
                    { fontFamily: 'monospace', fontSize: '20px', color }).setOrigin(1, 0);
            });
        }

        const titleY = this.fromGame ? H - 50 : H - 70;

        if (this.fromGame) {
            const playBtn = this.add.text(W / 2, H - 90, '[ PLAY  AGAIN ]', {
                fontFamily: 'monospace', fontSize: '20px', color: '#44aaff'
            }).setOrigin(0.5).setInteractive({ useHandCursor: true });
            playBtn.on('pointerover', () => playBtn.setAlpha(0.65));
            playBtn.on('pointerout',  () => playBtn.setAlpha(1));
            playBtn.on('pointerdown', () => this.scene.start('Game', { level: 1 }));
            this.input.keyboard.once('keydown-SPACE', () => this.scene.start('Game', { level: 1 }));
            this.input.keyboard.once('keydown-ENTER', () => this.scene.start('Game', { level: 1 }));
        }

        const titleBtn = this.add.text(W / 2, titleY, '[ MAIN MENU ]', {
            fontFamily: 'monospace', fontSize: '15px', color: '#556677'
        }).setOrigin(0.5).setInteractive({ useHandCursor: true });
        titleBtn.on('pointerover', () => titleBtn.setAlpha(0.65));
        titleBtn.on('pointerout',  () => titleBtn.setAlpha(1));
        titleBtn.on('pointerdown', () => this.scene.start('Title'));
    }
}

// ─────────────────────────────────────────────────────────────────────────────
// Phaser config
// ─────────────────────────────────────────────────────────────────────────────
new Phaser.Game({
    type: Phaser.AUTO,
    width: W,
    height: H,
    backgroundColor: '#060010',
    physics: {
        default: 'arcade',
        arcade: { gravity: { y: 0 }, debug: false }
    },
    scene: [BootScene, TitleScene, IntroScene, GameScene, GameOverScene, VictoryScene, LeaderboardScene]
});
