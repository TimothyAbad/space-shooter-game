# Retro Space Shooter — Game Spec

**Engine:** Phaser.js (HTML5)  
**Style:** Vertical scroller (top-down, ship faces up, enemies and hazards descend)

---

## Requirements

### Gameplay
- Player controls a spaceship that moves in 8 directions across the bottom portion of the screen
- Enemies and asteroids spawn from the top and scroll downward
- Player fires projectiles upward to destroy incoming threats
- Three distinct waves per level, with a boss encounter at the end of each level
- Two levels minimum, each with a different background theme
- Three lives; losing all lives ends the run

### Progression
- Each wave increases enemy spawn rate and movement speed
- Power-ups drop from destroyed enemies at random
- Power-up types: spread shot, pulse cannon, speed boost, shield
- Boss has multiple hit points and fires back at the player

### Scoring & Persistence
- Score increments per asteroid/enemy destroyed
- Bonus points for completing a wave without taking damage
- Top 5 scores saved to `localStorage` with player initials
- Leaderboard screen accessible from the title and game over screens

### Game Loop
```
Title Screen → Game → Game Over → Leaderboard → Title Screen
```

---

## Pixel Art Assets

### Player Ship
| Role | File |
|---|---|
| Ship spritesheet (2-frame idle) | [`Legacy Collection/Assets/Warped/Misc/asteroid-fighter Pack/PNG/ship.png`](Legacy%20Collection/Assets/Warped/Misc/asteroid-fighter%20Pack/PNG/ship.png) |
| Ship frame 1 | [`Legacy Collection/Assets/Warped/Misc/asteroid-fighter Pack/PNG/ship sprites/frame1.png`](Legacy%20Collection/Assets/Warped/Misc/asteroid-fighter%20Pack/PNG/ship%20sprites/frame1.png) |
| Ship frame 2 | [`Legacy Collection/Assets/Warped/Misc/asteroid-fighter Pack/PNG/ship sprites/frame2.png`](Legacy%20Collection/Assets/Warped/Misc/asteroid-fighter%20Pack/PNG/ship%20sprites/frame2.png) |

### Backgrounds (Parallax Layers)

**Level 1 — Deep Space (Old Version)**
| Layer | File |
|---|---|
| Background nebula | [`Legacy Collection/Assets/Warped/Environments/space_background_pack/Old Version/layers/parallax-space-backgound.png`](Legacy%20Collection/Assets/Warped/Environments/space_background_pack/Old%20Version/layers/parallax-space-backgound.png) |
| Stars | [`Legacy Collection/Assets/Warped/Environments/space_background_pack/Old Version/layers/parallax-space-stars.png`](Legacy%20Collection/Assets/Warped/Environments/space_background_pack/Old%20Version/layers/parallax-space-stars.png) |
| Far planets | [`Legacy Collection/Assets/Warped/Environments/space_background_pack/Old Version/layers/parallax-space-far-planets.png`](Legacy%20Collection/Assets/Warped/Environments/space_background_pack/Old%20Version/layers/parallax-space-far-planets.png) |
| Ringed planet | [`Legacy Collection/Assets/Warped/Environments/space_background_pack/Old Version/layers/parallax-space-ring-planet.png`](Legacy%20Collection/Assets/Warped/Environments/space_background_pack/Old%20Version/layers/parallax-space-ring-planet.png) |
| Big planet | [`Legacy Collection/Assets/Warped/Environments/space_background_pack/Old Version/layers/parallax-space-big-planet.png`](Legacy%20Collection/Assets/Warped/Environments/space_background_pack/Old%20Version/layers/parallax-space-big-planet.png) |

**Level 2 — Blue Nebula**
| Layer | File |
|---|---|
| Back layer | [`Legacy Collection/Assets/Warped/Environments/space_background_pack/Blue Version/layered/blue-back.png`](Legacy%20Collection/Assets/Warped/Environments/space_background_pack/Blue%20Version/layered/blue-back.png) |
| Stars | [`Legacy Collection/Assets/Warped/Environments/space_background_pack/Blue Version/layered/blue-stars.png`](Legacy%20Collection/Assets/Warped/Environments/space_background_pack/Blue%20Version/layered/blue-stars.png) |
| Big planet | [`Legacy Collection/Assets/Warped/Environments/space_background_pack/Blue Version/layered/prop-planet-big.png`](Legacy%20Collection/Assets/Warped/Environments/space_background_pack/Blue%20Version/layered/prop-planet-big.png) |
| Small planet | [`Legacy Collection/Assets/Warped/Environments/space_background_pack/Blue Version/layered/prop-planet-small.png`](Legacy%20Collection/Assets/Warped/Environments/space_background_pack/Blue%20Version/layered/prop-planet-small.png) |

### Obstacles / Enemies
| Role | File |
|---|---|
| Asteroid 1 | [`Legacy Collection/Assets/Warped/Misc/asteroid-fighter Pack/PNG/asteroids/asteroid-1.png`](Legacy%20Collection/Assets/Warped/Misc/asteroid-fighter%20Pack/PNG/asteroids/asteroid-1.png) |
| Asteroid 2 | [`Legacy Collection/Assets/Warped/Misc/asteroid-fighter Pack/PNG/asteroids/asteroid-2.png`](Legacy%20Collection/Assets/Warped/Misc/asteroid-fighter%20Pack/PNG/asteroids/asteroid-2.png) |
| Asteroid 3 | [`Legacy Collection/Assets/Warped/Misc/asteroid-fighter Pack/PNG/asteroids/asteroid-3.png`](Legacy%20Collection/Assets/Warped/Misc/asteroid-fighter%20Pack/PNG/asteroids/asteroid-3.png) |
| Asteroid 4 | [`Legacy Collection/Assets/Warped/Misc/asteroid-fighter Pack/PNG/asteroids/asteroid-4.png`](Legacy%20Collection/Assets/Warped/Misc/asteroid-fighter%20Pack/PNG/asteroids/asteroid-4.png) |
| Asteroid 5 | [`Legacy Collection/Assets/Warped/Misc/asteroid-fighter Pack/PNG/asteroids/asteroid-5.png`](Legacy%20Collection/Assets/Warped/Misc/asteroid-fighter%20Pack/PNG/asteroids/asteroid-5.png) |
| Blue asteroid 1 (level 2) | [`Legacy Collection/Assets/Warped/Environments/space_background_pack/Blue Version/layered/asteroid-1.png`](Legacy%20Collection/Assets/Warped/Environments/space_background_pack/Blue%20Version/layered/asteroid-1.png) |
| Blue asteroid 2 (level 2) | [`Legacy Collection/Assets/Warped/Environments/space_background_pack/Blue Version/layered/asteroid-2.png`](Legacy%20Collection/Assets/Warped/Environments/space_background_pack/Blue%20Version/layered/asteroid-2.png) |
| Boss backdrop planet | [`Legacy Collection/Assets/Warped/Misc/asteroid-fighter Pack/PNG/planet.png`](Legacy%20Collection/Assets/Warped/Misc/asteroid-fighter%20Pack/PNG/planet.png) |

### Projectiles
| Role | File |
|---|---|
| Default shot — bolt (4 frames) | [`Legacy Collection/Assets/Explosions and Magic/Warped shooting fx/Bolt/sprites/`](Legacy%20Collection/Assets/Explosions%20and%20Magic/Warped%20shooting%20fx/Bolt/sprites/) `bolt1–4.png` |
| Power-up shot — pulse (4 frames) | [`Legacy Collection/Assets/Explosions and Magic/Warped shooting fx/Pulse/sprites/`](Legacy%20Collection/Assets/Explosions%20and%20Magic/Warped%20shooting%20fx/Pulse/sprites/) `pulse1–4.png` |
| Power-up shot — spread/waveform (4 frames) | [`Legacy Collection/Assets/Explosions and Magic/Warped shooting fx/waveform/sprites/`](Legacy%20Collection/Assets/Explosions%20and%20Magic/Warped%20shooting%20fx/waveform/sprites/) `waveform1–4.png` |
| Hit spark | [`Legacy Collection/Assets/Explosions and Magic/Warped shooting fx/spark/sprites/spark-preview1.png`](Legacy%20Collection/Assets/Explosions%20and%20Magic/Warped%20shooting%20fx/spark/sprites/spark-preview1.png) |

### Explosions & Death FX
| Role | File |
|---|---|
| Explosion variant A | [`Legacy Collection/Assets/Explosions and Magic/Explosions pack/explosion-1-a/spritesheet.png`](Legacy%20Collection/Assets/Explosions%20and%20Magic/Explosions%20pack/explosion-1-a/spritesheet.png) |
| Explosion variant B | [`Legacy Collection/Assets/Explosions and Magic/Explosions pack/explosion-1-b/spritesheet.png`](Legacy%20Collection/Assets/Explosions%20and%20Magic/Explosions%20pack/explosion-1-b/spritesheet.png) |
| Explosion variant C | [`Legacy Collection/Assets/Explosions and Magic/Explosions pack/explosion-1-c/spritesheet.png`](Legacy%20Collection/Assets/Explosions%20and%20Magic/Explosions%20pack/explosion-1-c/spritesheet.png) |
| Explosion variant D | [`Legacy Collection/Assets/Explosions and Magic/Explosions pack/explosion-1-d/spritsheet.png`](Legacy%20Collection/Assets/Explosions%20and%20Magic/Explosions%20pack/explosion-1-d/spritsheet.png) |
| Explosion variant E | [`Legacy Collection/Assets/Explosions and Magic/Explosions pack/explosion-1-e/explosion-5.png`](Legacy%20Collection/Assets/Explosions%20and%20Magic/Explosions%20pack/explosion-1-e/explosion-5.png) |
| Explosion variant F | [`Legacy Collection/Assets/Explosions and Magic/Explosions pack/explosion-1-f/Sprites.png`](Legacy%20Collection/Assets/Explosions%20and%20Magic/Explosions%20pack/explosion-1-f/Sprites.png) |
| Ground explosion | [`Legacy Collection/Assets/Explosions and Magic/Ground Explosion/spritesheet/explosion-animation.png`](Legacy%20Collection/Assets/Explosions%20and%20Magic/Ground%20Explosion/spritesheet/explosion-animation.png) |
| Enemy death | [`Legacy Collection/Assets/Explosions and Magic/Grotto-escape-2-FX/spritesheets/enemy-death.png`](Legacy%20Collection/Assets/Explosions%20and%20Magic/Grotto-escape-2-FX/spritesheets/enemy-death.png) |

### Special FX
| Role | File |
|---|---|
| Player shield | [`Legacy Collection/Assets/Explosions and Magic/Grotto-escape-2-FX/spritesheets/energy-shield.png`](Legacy%20Collection/Assets/Explosions%20and%20Magic/Grotto-escape-2-FX/spritesheets/energy-shield.png) |
| EMP / area attack | [`Legacy Collection/Assets/Explosions and Magic/Grotto-escape-2-FX/spritesheets/electro-shock.png`](Legacy%20Collection/Assets/Explosions%20and%20Magic/Grotto-escape-2-FX/spritesheets/electro-shock.png) |
| Impact burst | [`Legacy Collection/Assets/Explosions and Magic/Grotto-escape-2-FX/spritesheets/energy-smack.png`](Legacy%20Collection/Assets/Explosions%20and%20Magic/Grotto-escape-2-FX/spritesheets/energy-smack.png) |

---

## Milestones

### Milestone 1 — Core Combat Loop
**Goal:** Playable prototype with basic shooting mechanics. Everything needed to feel the core gameplay — move, shoot, hit, die — with no menus or progression required.

**Deliverables:**
- Phaser.js project scaffolded, canvas renders at target resolution
- Parallax scrolling background (Level 1 layers at 3 different scroll speeds)
- Player ship renders with 2-frame thruster animation loop
- 8-directional movement (keyboard arrows / WASD), constrained to screen bounds
- Player fires bolt projectiles upward (spacebar), with a basic fire-rate limiter
- Asteroids spawn randomly from the top at varying speeds and sizes (random pick from asteroid-1 through asteroid-5)
- Collision detection: bullet destroys asteroid (spawn explosion), asteroid destroys player (lose a life, respawn, or game over at 0 lives)
- Score counter in HUD (top-left), lives display (top-right)
- Game over screen with final score and "Play Again" button

---

### Milestone 2 — Waves, Power-ups & Leaderboard
**Playable as:** Structured 3-wave gauntlet. Waves get faster, power-ups reward good play.

**Deliverables:**
- Wave system: 3 waves per level, each wave has a fixed asteroid count; wave clears when all are destroyed
- Between-wave: brief "Wave X Clear!" banner, 2-second pause before next wave
- Wave difficulty scaling: each wave increases spawn rate and max asteroid speed by 20%
- Power-up drops: 1-in-4 chance when an asteroid is destroyed; randomly awards one of:
  - **Spread shot** — fires 3 waveform bolts in a fan (10-second duration)
  - **Pulse cannon** — fires slower but larger pulse shots (10-second duration)
  - **Speed boost** — increases ship move speed (8-second duration)
  - **Shield** — absorbs one hit (energy-shield FX rendered around ship)
- Active power-up shown in HUD with a countdown timer
- "Wave clear bonus" points added to score for damage-free waves
- Top 5 local leaderboard saved to `localStorage` (player enters 3-letter initials on game over)
- Leaderboard screen accessible from game over and title screens

---

### Milestone 3 — Boss, Second Level & Full Game Loop
**Playable as:** Complete two-level game with boss fights and persistent leaderboard.

**Deliverables:**
- After Wave 3 of each level: boss encounter begins
  - Boss is a large composite sprite (re-use `planet.png` as backdrop + enlarged ship sprite as the vessel)
  - Boss has a health bar displayed at the top of the screen
  - Boss fires back at the player (bullet pattern: 3-way spread, timed intervals)
  - Boss defeated → level complete fanfare → transition to next level
- Level 2 loads the Blue Nebula background set and swaps in the blue asteroid variants
- Level 2 waves start at Level 1 Wave 3 difficulty (keeps the ramp tight)
- After Level 2 boss: victory screen with total score and leaderboard entry
- Title screen with "Play", "Leaderboard", and controls displayed
- Full game loop: Title → Level 1 → Boss 1 → Level 2 → Boss 2 → Victory → Leaderboard → Title
