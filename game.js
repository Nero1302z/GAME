// ========================================
// GAME DATA & PERSISTENCE
// ========================================
const GameData = {
    gems: 0,
    highScore: 0,
    unlocked: ["starter"],
    equipped: 'starter',
    
    init() {
        const stored = this.loadFromMemory();
        if (stored) {
            this.gems = stored.gems;
            this.highScore = stored.highScore;
            this.unlocked = stored.unlocked;
            this.equipped = stored.equipped;
        }
    },
    
    save() {
        window.gameDataStore = {
            gems: this.gems,
            highScore: this.highScore,
            unlocked: [...this.unlocked],
            equipped: this.equipped
        };
    },
    
    loadFromMemory() {
        return window.gameDataStore || null;
    }
};

// ========================================
// GEAR DEFINITIONS
// ========================================
const Gear = {
    starter: {
        id: 'starter', name: 'Starter Gear', icon: '🗡️',
        desc: 'Basic equipment for beginners',
        cost: 0,
        stats: { hp: 0, spd: 0, dmg: 0, sta: 0, mp: 0, mpRegen: 0, range: 0 },
        color: 0x4a90e2
    },
    heavy: {
        id: 'heavy', name: 'Heavy Armor', icon: '🛡️',
        desc: 'Tank build - slow but incredibly durable',
        cost: 50,
        stats: { hp: 50, spd: -0.03, dmg: 0, sta: 20, mp: 0, mpRegen: 0, range: 0 },
        color: 0x555555
    },
    mage: {
        id: 'mage', name: 'Arcane Staff', icon: '🔮',
        desc: 'Mage build - master of mystical arts',
        cost: 60,
        stats: { hp: 0, spd: 0, dmg: -10, sta: 0, mp: 30, mpRegen: 0.3, range: 0 },
        color: 0x9966ff
    },
    sword: {
        id: 'sword', name: 'Longsword', icon: '⚔️',
        desc: 'Extended range fighter with deadly reach',
        cost: 45,
        stats: { hp: 0, spd: 0, dmg: 20, sta: -20, mp: 0, mpRegen: 0, range: 0.3 },
        color: 0xcccccc
    },
    berserker: {
        id: 'berserker', name: 'Berserker Axe', icon: '🪓',
        desc: 'Glass cannon - overwhelming damage output',
        cost: 70,
        stats: { hp: -20, spd: 0.02, dmg: 40, sta: 0, mp: 0, mpRegen: 0, range: 0 },
        color: 0xcc0000
    },
    shadow: {
        id: 'shadow', name: 'Shadow Cloak', icon: '🌑',
        desc: 'Assassin build - swift but fragile',
        cost: 55,
        stats: { hp: -30, spd: 0.05, dmg: 0, sta: 30, mp: 0, mpRegen: 0, range: 0 },
        color: 0x2a2a3a
    }
};

// ========================================
// UI MANAGEMENT
// ========================================
const UI = {
    init() {
        GameData.init();
        this.updateMenuStats();
        this.attachEventListeners();
    },
    
    updateMenuStats() {
        document.getElementById('high-score').textContent = GameData.highScore;
        document.getElementById('total-gems').textContent = `💎 ${GameData.gems}`;
        document.getElementById('shop-gems').textContent = GameData.gems;
    },
    
    attachEventListeners() {
        document.getElementById('start-btn').addEventListener('click', () => this.startGame());
        document.getElementById('shop-btn').addEventListener('click', () => this.showShop());
        document.getElementById('back-btn').addEventListener('click', () => this.showMenu());
        document.getElementById('menu-return-btn').addEventListener('click', () => this.returnToMenu());
    },
    
    showMenu() {
        document.getElementById('main-menu').classList.remove('hidden');
        document.getElementById('gear-shop').classList.add('hidden');
        document.getElementById('game-canvas-container').classList.add('hidden');
        this.updateMenuStats();
    },
    
    showShop() {
        document.getElementById('main-menu').classList.add('hidden');
        document.getElementById('gear-shop').classList.remove('hidden');
        this.renderGearShop();
    },
    
    startGame() {
        document.getElementById('main-menu').classList.add('hidden');
        document.getElementById('game-canvas-container').classList.remove('hidden');
        Game.init();
    },
    
    returnToMenu() {
        Game.cleanup();
        document.getElementById('death-screen').classList.add('hidden');
        this.showMenu();
    },
    startGame() {
        document.getElementById('main-menu').classList.add('hidden');
        document.getElementById('game-canvas-container').classList.remove('hidden');
        Game.init();
        Game.animate(); // ADD THIS LINE
    },
    renderGearShop() {
        const grid = document.getElementById('gear-list');
        grid.innerHTML = '';
        
        Object.values(Gear).forEach(gear => {
            const isLocked = !GameData.unlocked.includes(gear.id);
            const isEquipped = GameData.equipped === gear.id;
            
            const card = document.createElement('div');
            card.className = `gear-item${isLocked ? ' locked' : ''}${isEquipped ? ' equipped' : ''}`;
            
            let statsHTML = '';
            const stats = gear.stats;
            if (stats.hp) statsHTML += `<div class="stat-line"><span>Health</span><span class="${stats.hp > 0 ? 'stat-positive' : 'stat-negative'}">${stats.hp > 0 ? '+' : ''}${stats.hp}</span></div>`;
            if (stats.spd) statsHTML += `<div class="stat-line"><span>Speed</span><span class="${stats.spd > 0 ? 'stat-positive' : 'stat-negative'}">${stats.spd > 0 ? '+' : ''}${stats.spd.toFixed(2)}</span></div>`;
            if (stats.dmg) statsHTML += `<div class="stat-line"><span>Damage</span><span class="${stats.dmg > 0 ? 'stat-positive' : 'stat-negative'}">${stats.dmg > 0 ? '+' : ''}${stats.dmg}</span></div>`;
            if (stats.sta) statsHTML += `<div class="stat-line"><span>Stamina</span><span class="${stats.sta > 0 ? 'stat-positive' : 'stat-negative'}">${stats.sta > 0 ? '+' : ''}${stats.sta}</span></div>`;
            if (stats.mp) statsHTML += `<div class="stat-line"><span>Mana</span><span class="stat-positive">+${stats.mp}</span></div>`;
            if (stats.mpRegen) statsHTML += `<div class="stat-line"><span>Mana Regen</span><span class="stat-positive">+${stats.mpRegen.toFixed(1)}</span></div>`;
            if (stats.range) statsHTML += `<div class="stat-line"><span>Attack Range</span><span class="stat-positive">+${Math.round(stats.range * 100)}%</span></div>`;
            
            card.innerHTML = `
                <div class="gear-icon">${gear.icon}</div>
                <div class="gear-name">${gear.name}</div>
                <div class="gear-desc">${gear.desc}</div>
                <div class="gear-stats">${statsHTML}</div>
                <div class="gear-cost">${gear.cost > 0 ? `💎 ${gear.cost} Gems` : 'Free Starter'}</div>
                <div class="gear-actions">
                    ${isLocked 
                        ? `<button class="gear-btn buy" onclick="UI.buyGear('${gear.id}')" ${GameData.gems < gear.cost ? 'disabled' : ''}>Purchase</button>`
                        : isEquipped
                        ? '<button class="gear-btn equipped">Equipped</button>'
                        : `<button class="gear-btn equip" onclick="UI.equipGear('${gear.id}')">Equip</button>`
                    }
                </div>
            `;
            
            grid.appendChild(card);
        });
    },
    
    buyGear(id) {
        const gear = Gear[id];
        if (GameData.gems >= gear.cost && !GameData.unlocked.includes(id)) {
            GameData.gems -= gear.cost;
            GameData.unlocked.push(id);
            GameData.save();
            this.updateMenuStats();
            this.renderGearShop();
        }
    },
    
    equipGear(id) {
        GameData.equipped = id;
        GameData.save();
        this.renderGearShop();
    }
};

// ========================================
// THREE.JS GAME ENGINE
// ========================================
const Game = {
    scene: null,
    camera: null,
    renderer: null,
    player: null,
    enemies: [],
    wave: 1,
    score: 0,
    coins: 0,
    keys: {},
    cameraRotation: { x: 0, y: Math.PI },
    isPaused: false,
    isLocked: false,
    hitStopTimer: 0,
    isSpawning: false,
    screenShake: { intensity: 0, duration: 0 },
    breathingTime: 0,
    animationFrameId: null,
    torches: [],
    introComplete: false,
    introTime: 0,
    
    init() {
        this.wave = 1;
        this.score = 0;
        this.coins = 0;
        this.enemies = [];
        this.keys = {};
        this.isPaused = false;
        this.isLocked = false;
        this.hitStopTimer = 0;
        this.isSpawning = false;
        this.screenShake = { intensity: 0, duration: 0 };
        this.breathingTime = 0;
        this.cameraRotation = { x: 0, y: Math.PI };
        this.torches = [];
        this.introComplete = false;
        this.introTime = 0;
        
        this.setupScene();
this.setupPlayer();
this.setupControls();
this.introComplete = true;
this.isPaused = false;
this.spawnWaveSequential();
this.animate(); // Make sure animation loop starts
    },
    
    setupScene() {
        this.scene = new THREE.Scene();
        this.scene.background = new THREE.Color(0x000510);
        this.scene.fog = new THREE.FogExp2(0x000510, 0.015);
        
        this.camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
        
        const canvas = document.getElementById('game-canvas');
        this.renderer = new THREE.WebGLRenderer({ canvas, antialias: false });
        this.renderer.setSize(window.innerWidth, window.innerHeight);
        this.renderer.setPixelRatio(1);
        this.renderer.shadowMap.enabled = true;
        this.renderer.shadowMap.type = THREE.BasicShadowMap;
        // Starry sky
        this.createStars();
        
        // Moon
        this.createMoon();
        
        // Ambient light (very dark)
        const ambient = new THREE.AmbientLight(0x1a1a3a, 0.3);
        this.scene.add(ambient);
        
        // Moonlight (directional)
        const moonLight = new THREE.DirectionalLight(0x6688cc, 0.8);
        moonLight.position.set(100, 150, 100);
        moonLight.castShadow = true;
        moonLight.shadow.camera.left = -80;
        moonLight.shadow.camera.right = 80;
        moonLight.shadow.camera.top = 80;
        moonLight.shadow.camera.bottom = -80;
        moonLight.shadow.mapSize.width = 2048;
        moonLight.shadow.mapSize.height = 2048;
        moonLight.shadow.bias = -0.001;
        this.scene.add(moonLight);
        
        // Cathedral Arena Floor
        this.createArenaFloor();
        
        // Gothic Pillars with Crystals
        this.createGothicPillars();
        
        // Boundary Walls
        this.createBoundaryWalls();
        
        // Torches
        this.createTorches();
        
        window.addEventListener('resize', () => this.onResize());
    },
    
    createStars() {
        const starGeo = new THREE.BufferGeometry();
        const starCount = 300;
        const positions = new Float32Array(starCount * 3);
        
        for (let i = 0; i < starCount * 3; i += 3) {
            positions[i] = (Math.random() - 0.5) * 1000;
            positions[i + 1] = Math.random() * 500 + 100;
            positions[i + 2] = (Math.random() - 0.5) * 1000;
        }
        
        starGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
        const starMat = new THREE.PointsMaterial({ 
            color: 0xffffff, 
            size: 1.5,
            transparent: true,
            opacity: 0.8
        });
        const stars = new THREE.Points(starGeo, starMat);
        this.scene.add(stars);
    },
    
    createMoon() {
        const moonGeo = new THREE.SphereGeometry(20, 32, 32);
        const moonMat = new THREE.MeshStandardMaterial({ 
            color: 0xffffee,
            emissive: 0xffffcc,
            emissiveIntensity: 0.8
        });
        const moon = new THREE.Mesh(moonGeo, moonMat);
        moon.position.set(120, 180, 120);
        this.scene.add(moon);
        
        const moonGlow = new THREE.PointLight(0xffffcc, 1, 300);
        moonGlow.position.copy(moon.position);
        this.scene.add(moonGlow);
    },
    
    createArenaFloor() {
        const arenaRadius = 60;
        const segments = 64;
        
        // Main circular floor
        const floorGeo = new THREE.CylinderGeometry(arenaRadius, arenaRadius, 1, segments);
        const floorMat = new THREE.MeshStandardMaterial({ 
            color: 0x1a1a1a,
            roughness: 0.2,
            metalness: 0.6
        });
        const floor = new THREE.Mesh(floorGeo, floorMat);
        floor.position.y = -0.5;
        floor.receiveShadow = true;
        this.scene.add(floor);
        
        // Stone pavement pattern
        for (let i = 0; i < 10; i++) {
            const angle = Math.random() * Math.PI * 2;
            const dist = Math.random() * (arenaRadius - 5);
            const x = Math.cos(angle) * dist;
            const z = Math.sin(angle) * dist;
            
            const tileGeo = new THREE.BoxGeometry(
                Math.random() * 4 + 2,
                0.2,
                Math.random() * 4 + 2
            );
            const tileMat = new THREE.MeshStandardMaterial({
                color: 0x2a2a2a,
                roughness: 0.8
            });
            const tile = new THREE.Mesh(tileGeo, tileMat);
            tile.position.set(x, 0.1, z);
            tile.rotation.y = Math.random() * Math.PI;
            tile.receiveShadow = true;
            tile.castShadow = true;
            this.scene.add(tile);
        }
    },
    
    createGothicPillars() {
        const pillarCount = 8;
        const radius = 55;
        
        for (let i = 0; i < pillarCount; i++) {
            const angle = (i / pillarCount) * Math.PI * 2;
            const x = Math.cos(angle) * radius;
            const z = Math.sin(angle) * radius;
            
            // Pillar base
            const baseGeo = new THREE.CylinderGeometry(3, 4, 2, 8);
            const baseMat = new THREE.MeshStandardMaterial({
                color: 0x3a3a4a,
                roughness: 0.8
            });
            const base = new THREE.Mesh(baseGeo, baseMat);
            base.position.set(x, 1, z);
            base.castShadow = true;
            base.receiveShadow = true;
            this.scene.add(base);
            
            // Pillar shaft
            const shaftGeo = new THREE.CylinderGeometry(2.5, 2.5, 20, 8);
            const shaftMat = new THREE.MeshStandardMaterial({
                color: 0x2a2a3a,
                roughness: 0.7
            });
            const shaft = new THREE.Mesh(shaftGeo, shaftMat);
            shaft.position.set(x, 12, z);
            shaft.castShadow = true;
            shaft.receiveShadow = true;
            this.scene.add(shaft);
            
            // Crystal on top
            const crystalGeo = new THREE.OctahedronGeometry(1.5, 0);
            const crystalMat = new THREE.MeshStandardMaterial({
                color: 0x4444ff,
                emissive: 0x2222ff,
                emissiveIntensity: 1,
                transparent: true,
                opacity: 0.8
            });
            const crystal = new THREE.Mesh(crystalGeo, crystalMat);
            crystal.position.set(x, 23, z);
            crystal.rotation.y = i;
            this.scene.add(crystal);
            
            // Crystal light
            const crystalLight = new THREE.PointLight(0x4444ff, 0.8, 30);
            crystalLight.position.set(x, 23, z);
            crystalLight.castShadow = true;
            this.scene.add(crystalLight);
        }
    },
    
    createBoundaryWalls() {
        const wallHeight = 30;
        const wallRadius = 65;
        const segments = 32;
        
        const wallGeo = new THREE.CylinderGeometry(wallRadius, wallRadius, wallHeight, segments, 1, true);
        const wallMat = new THREE.MeshStandardMaterial({
            color: 0x1a1a2a,
            side: THREE.BackSide,
            roughness: 0.9
        });
        const wall = new THREE.Mesh(wallGeo, wallMat);
        wall.position.y = wallHeight / 2;
        wall.receiveShadow = true;
        this.scene.add(wall);
    },
    
    createTorches() {
        const positions = [
            { x: 0, z: 50 },
            { x: 50, z: 0 },
            { x: 0, z: -50 },
            { x: -50, z: 0 }
        ];
        
        positions.forEach(pos => {
            // Torch stand
            const standGeo = new THREE.CylinderGeometry(0.3, 0.5, 5, 8);
            const standMat = new THREE.MeshStandardMaterial({ color: 0x1a1a1a });
            const stand = new THREE.Mesh(standGeo, standMat);
            stand.position.set(pos.x, 2.5, pos.z);
            stand.castShadow = true;
            this.scene.add(stand);
            
            // Fire light
            const fireLight = new THREE.PointLight(0xff6600, 2, 25);
            fireLight.position.set(pos.x, 5, pos.z);
            fireLight.castShadow = true;
            this.scene.add(fireLight);
            
            // Fire particles
            const particles = this.createFireParticles(pos.x, 5, pos.z);
            this.scene.add(particles);
            
            this.torches.push({ light: fireLight, particles, baseIntensity: 2 });
        });
    },
    
    createFireParticles(x, y, z) {
        const particleCount = 15;
        const geo = new THREE.BufferGeometry();
        const positions = new Float32Array(particleCount * 3);
        const velocities = [];
        
        for (let i = 0; i < particleCount; i++) {
            positions[i * 3] = x + (Math.random() - 0.5) * 0.5;
            positions[i * 3 + 1] = y + Math.random() * 2;
            positions[i * 3 + 2] = z + (Math.random() - 0.5) * 0.5;
            
            velocities.push({
                y: Math.random() * 0.05 + 0.02,
                life: Math.random() * 60
            });
        }
        
        geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
        
        const mat = new THREE.PointsMaterial({
            color: 0xff6600,
            size: 0.3,
            transparent: true,
            opacity: 0.8,
            blending: THREE.AdditiveBlending
        });
        
        const particles = new THREE.Points(geo, mat);
        particles.userData = { velocities, baseX: x, baseY: y, baseZ: z };
        
        return particles;
    },
    
    updateTorches() {
        this.torches.forEach(torch => {
            // Flicker effect
            const flicker = Math.sin(Date.now() * 0.01) * 0.3 + Math.random() * 0.2;
            torch.light.intensity = torch.baseIntensity + flicker;
            
            // Update particles
            const particles = torch.particles;
            const positions = particles.geometry.attributes.position.array;
            const { velocities, baseX, baseY, baseZ } = particles.userData;
            
            for (let i = 0; i < velocities.length; i++) {
                const idx = i * 3;
                positions[idx + 1] += velocities[i].y;
                
                velocities[i].life--;
                if (velocities[i].life <= 0) {
                    positions[idx] = baseX + (Math.random() - 0.5) * 0.5;
                    positions[idx + 1] = baseY;
                    positions[idx + 2] = baseZ + (Math.random() - 0.5) * 0.5;
                    velocities[i].life = 60;
                }
            }
            
            particles.geometry.attributes.position.needsUpdate = true;
        });
    },
    
    playIntroCamera() {
        this.isPaused = true;
        this.introTime = 0;
        this.introComplete = false;
    },
    
    updateIntroCamera() {
        if (this.introComplete) return;
        
        this.introTime += 0.016;
        const progress = Math.min(this.introTime / 3, 1);
        
        const radius = 40;
        const angle = progress * Math.PI * 2;
        const height = 20 - progress * 10;
        
        this.camera.position.x = Math.cos(angle) * radius;
        this.camera.position.y = height;
        this.camera.position.z = Math.sin(angle) * radius;
        this.camera.lookAt(0, 5, 0);
        
        if (progress >= 1) {
            this.introComplete = true;
            this.isPaused = false;
            this.spawnWaveSequential();
        }
    },
    
    setupPlayer() {
        const eq = Gear[GameData.equipped];
        const mesh = this.createKnight(eq.color);
        mesh.position.set(0, 3, 0);
        this.scene.add(mesh);
        
        this.player = {
            mesh,
            x: 0, z: 0,
            vx: 0, vz: 0,
            rotation: 0,
            speed: 0.15 + eq.stats.spd,
            health: 100 + eq.stats.hp,
            maxHealth: 100 + eq.stats.hp,
            stamina: 100 + eq.stats.sta,
            maxStamina: 100 + eq.stats.sta,
            mana: 50 + eq.stats.mp,
            maxMana: 50 + eq.stats.mp,
            damage: 30 + eq.stats.dmg,
            attackRange: eq.stats.range,
            manaRegen: 0.3 + eq.stats.mpRegen,
            staminaRegen: 0.8,
            isAttacking: false,
            attackDuration: 0,
            attackCooldown: 0,
            isRolling: false,
            rollDuration: 0,
            rollCooldown: 0,
            iframes: 0,
            recoveryTimer: 0,
            walkTime: 0
        };
    },
    
    createKnight(armorColor) {
        const group = new THREE.Group();
        
        // Armor material
        const armorMat = new THREE.MeshStandardMaterial({ 
            color: armorColor,
            roughness: 0.4,
            metalness: 0.8
        });
        
        // Torso (Breastplate)
        const torso = new THREE.Mesh(new THREE.BoxGeometry(2, 2.5, 1.2), armorMat);
        torso.castShadow = true;
        torso.receiveShadow = true;
        group.add(torso);
        
        // Helmet
        const helmetGeo = new THREE.SphereGeometry(0.7, 16, 16);
        const helmet = new THREE.Mesh(helmetGeo, armorMat);
        helmet.position.y = 2;
        helmet.scale.y = 1.2;
        helmet.castShadow = true;
        group.add(helmet);
        
        // Gold visor
        const visorMat = new THREE.MeshStandardMaterial({ 
            color: 0xffcc00,
            emissive: 0xffaa00,
            emissiveIntensity: 0.3,
            metalness: 1
        });
        const visor = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.3, 0.8), visorMat);
        visor.position.set(0, 1.9, 0.4);
        visor.castShadow = true;
        group.add(visor);
        
        // Red Cape
        const capeMat = new THREE.MeshStandardMaterial({ 
            color: 0xaa0000,
            side: THREE.DoubleSide,
            roughness: 0.8
        });
        const cape = new THREE.Mesh(new THREE.PlaneGeometry(1.8, 3), capeMat);
        cape.position.set(0, 0, -0.7);
        cape.castShadow = true;
        group.add(cape);
        
        // Shoulders
        const shoulderMat = new THREE.MeshStandardMaterial({ 
            color: armorColor,
            roughness: 0.3,
            metalness: 0.9
        });
        const leftShoulder = new THREE.Mesh(new THREE.SphereGeometry(0.6, 8, 8), shoulderMat);
        leftShoulder.position.set(-1.3, 1, 0);
        leftShoulder.castShadow = true;
        group.add(leftShoulder);
        
        const rightShoulder = new THREE.Mesh(new THREE.SphereGeometry(0.6, 8, 8), shoulderMat);
        rightShoulder.position.set(1.3, 1, 0);
        rightShoulder.castShadow = true;
        group.add(rightShoulder);
        
        // Arms
        const leftArmGroup = new THREE.Group();
        const leftArm = new THREE.Mesh(new THREE.CylinderGeometry(0.25, 0.25, 2), armorMat);
        leftArm.castShadow = true;
        leftArmGroup.add(leftArm);
        leftArmGroup.position.set(-1.3, 0, 0);
        group.add(leftArmGroup);
        
        const rightArmGroup = new THREE.Group();
        const rightArm = new THREE.Mesh(new THREE.CylinderGeometry(0.25, 0.25, 2), armorMat);
        rightArm.castShadow = true;
        rightArmGroup.add(rightArm);
        rightArmGroup.position.set(1.3, 0, 0);
        group.add(rightArmGroup);
        
        // Silver Sword
        const swordMat = new THREE.MeshStandardMaterial({ 
            color: 0xcccccc,
            metalness: 1,
            roughness: 0.2
        });
        const blade = new THREE.Mesh(new THREE.BoxGeometry(0.2, 3, 0.1), swordMat);
        blade.position.y = -2.5;
        blade.castShadow = true;
        rightArmGroup.add(blade);
        
        const hilt = new THREE.Mesh(new THREE.BoxGeometry(0.8, 0.2, 0.2), new THREE.MeshStandardMaterial({ color: 0x8B4513 }));
        hilt.position.y = -1;
        rightArmGroup.add(hilt);
        
        // Legs
        const leftLegGroup = new THREE.Group();
        const leftLeg = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.3, 2.5), armorMat);
        leftLeg.position.y = -1.25;
        leftLeg.castShadow = true;
        leftLegGroup.add(leftLeg);
        leftLegGroup.position.set(-0.6, -1.5, 0);
        group.add(leftLegGroup);
        
        const rightLegGroup = new THREE.Group();
        const rightLeg = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.3, 2.5), armorMat);
        rightLeg.position.y = -1.25;
        rightLeg.castShadow = true;
        rightLegGroup.add(rightLeg);
        rightLegGroup.position.set(0.6, -1.5, 0);
        group.add(rightLegGroup);
        
        group.torso = torso;
        group.helmet = helmet;
        group.cape = cape;
        group.leftArmGroup = leftArmGroup;
        group.rightArmGroup = rightArmGroup;
        group.leftLegGroup = leftLegGroup;
        group.rightLegGroup = rightLegGroup;
        group.blade = blade;
        
        return group;
    },
    
    createSkeleton() {
        const group = new THREE.Group();
        const boneMat = new THREE.MeshStandardMaterial({ 
            color: 0xeeeecc,
            roughness: 0.9
        });
        
        const body = new THREE.Mesh(new THREE.BoxGeometry(1.2, 2, 0.8), boneMat);
        body.castShadow = true;
        group.add(body);
        
        const head = new THREE.Mesh(new THREE.BoxGeometry(0.8, 0.8, 0.8), boneMat);
        head.position.y = 1.6;
        head.castShadow = true;
        group.add(head);
        
        const eyeMat = new THREE.MeshStandardMaterial({ 
            color: 0x000000,
            emissive: 0xff0000,
            emissiveIntensity: 0.5
        });
        const leftEye = new THREE.Mesh(new THREE.SphereGeometry(0.1, 8, 8), eyeMat);
        leftEye.position.set(-0.2, 1.6, 0.4);
        group.add(leftEye);
        
        const rightEye = new THREE.Mesh(new THREE.SphereGeometry(0.1, 8, 8), eyeMat);
        rightEye.position.set(0.2, 1.6, 0.4);
        group.add(rightEye);
        
        const leftArmGroup = new THREE.Group();
        const leftArm = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.15, 1.5), boneMat);
        leftArm.castShadow = true;
        leftArmGroup.add(leftArm);
        leftArmGroup.position.set(-0.8, 0.2, 0);
        group.add(leftArmGroup);
        
        const rightArmGroup = new THREE.Group();
        const rightArm = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.15, 1.5), boneMat);
        rightArm.castShadow = true;
        rightArmGroup.add(rightArm);
        
        const axeMat = new THREE.MeshStandardMaterial({ 
            color: 0x8B4513,
            roughness: 0.8
        });
        const axeHandle = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 2), axeMat);
        axeHandle.position.y = -1.5;
        rightArmGroup.add(axeHandle);
        
        const axeHead = new THREE.Mesh(new THREE.BoxGeometry(1, 0.8, 0.2), new THREE.MeshStandardMaterial({ color: 0x555555 }));
        axeHead.position.y = -2.5;
        rightArmGroup.add(axeHead);
        
        rightArmGroup.position.set(0.8, 0.2, 0);
        group.add(rightArmGroup);
        
        const leftLegGroup = new THREE.Group();
        const leftLeg = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 2), boneMat);
        leftLeg.position.y = -1;
        leftLeg.castShadow = true;
        leftLegGroup.add(leftLeg);
        leftLegGroup.position.set(-0.4, -1.2, 0);
        group.add(leftLegGroup);
        
        const rightLegGroup = new THREE.Group();
        const rightLeg = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 2), boneMat);
        rightLeg.position.y = -1;
        rightLeg.castShadow = true;
        rightLegGroup.add(rightLeg);
        rightLegGroup.position.set(0.4, -1.2, 0);
        group.add(rightLegGroup);
        
        group.body = body;
        group.head = head;
        group.leftArmGroup = leftArmGroup;
        group.rightArmGroup = rightArmGroup;
        group.leftLegGroup = leftLegGroup;
        group.rightLegGroup = rightLegGroup;
        group.leftEye = leftEye;
        group.rightEye = rightEye;
        
        return group;
    },
    
    createVoidKnight() {
        const group = new THREE.Group();
        const voidMat = new THREE.MeshStandardMaterial({ 
            color: 0x0a0a0a,
            roughness: 0.3,
            metalness: 0.9,
            emissive: 0x110011,
            emissiveIntensity: 0.2
        });
        
        const body = new THREE.Mesh(new THREE.BoxGeometry(2, 2.8, 1.4), voidMat);
        body.castShadow = true;
        group.add(body);
        
        const helmet = new THREE.Mesh(new THREE.SphereGeometry(0.8, 16, 16), voidMat);
        helmet.position.y = 2.2;
        helmet.scale.y = 1.3;
        helmet.castShadow = true;
        group.add(helmet);
        
        const eyeMat = new THREE.MeshStandardMaterial({ 
            color: 0x8800ff,
            emissive: 0x8800ff,
            emissiveIntensity: 2
        });
        const leftEye = new THREE.Mesh(new THREE.SphereGeometry(0.15, 8, 8), eyeMat);
        leftEye.position.set(-0.3, 2.2, 0.6);
        group.add(leftEye);
        
        const rightEye = new THREE.Mesh(new THREE.SphereGeometry(0.15, 8, 8), eyeMat);
        rightEye.position.set(0.3, 2.2, 0.6);
        group.add(rightEye);
        
        const eyeGlow = new THREE.PointLight(0x8800ff, 0.5, 10);
        eyeGlow.position.set(0, 2.2, 0.6);
        group.add(eyeGlow);
        
        const leftArmGroup = new THREE.Group();
        const leftArm = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.3, 2.2), voidMat);
        leftArm.castShadow = true;
        leftArmGroup.add(leftArm);
        leftArmGroup.position.set(-1.4, 0.2, 0);
        group.add(leftArmGroup);
        
        const rightArmGroup = new THREE.Group();
        const rightArm = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.3, 2.2), voidMat);
        rightArm.castShadow = true;
        rightArmGroup.add(rightArm);
        rightArmGroup.position.set(1.4, 0.2, 0);
        group.add(rightArmGroup);
        
        const leftLegGroup = new THREE.Group();
        const leftLeg = new THREE.Mesh(new THREE.CylinderGeometry(0.4, 0.35, 2.8), voidMat);
        leftLeg.position.y = -1.4;
        leftLeg.castShadow = true;
        leftLegGroup.add(leftLeg);
        leftLegGroup.position.set(-0.6, -1.6, 0);
        group.add(leftLegGroup);
        
        const rightLegGroup = new THREE.Group();
        const rightLeg = new THREE.Mesh(new THREE.CylinderGeometry(0.4, 0.35, 2.8), voidMat);
        rightLeg.position.y = -1.4;
        rightLeg.castShadow = true;
        rightLegGroup.add(rightLeg);
        rightLegGroup.position.set(0.6, -1.6, 0);
        group.add(rightLegGroup);
        
        group.body = body;
        group.helmet = helmet;
        group.leftArmGroup = leftArmGroup;
        group.rightArmGroup = rightArmGroup;
        group.leftLegGroup = leftLegGroup;
        group.rightLegGroup = rightLegGroup;
        group.leftEye = leftEye;
        group.rightEye = rightEye;
        group.eyeGlow = eyeGlow;
        
        return group;
    },
    
    setupControls() {
        document.addEventListener('keydown', (e) => {
            this.keys[e.key.toLowerCase()] = true;
            
            if (e.key === ' ' && !this.player.isRolling && this.player.rollCooldown === 0 && this.player.stamina >= 25) {
                this.player.isRolling = true;
                this.player.rollDuration = 25;
                this.player.rollCooldown = 60;
                this.player.iframes = 18;
                this.player.stamina -= 25;
            }
        });
        
        document.addEventListener('keyup', (e) => {
            this.keys[e.key.toLowerCase()] = false;
        });
        
        document.addEventListener('mousedown', () => {
            if (this.introComplete && this.player && !this.player.isAttacking && this.player.attackCooldown === 0 && this.player.stamina >= 20) {
                this.player.isAttacking = true;
                this.player.attackDuration = 20;
                this.player.attackCooldown = 25;
                this.player.stamina -= 20;
            }
        });
        
        document.addEventListener('mousemove', (e) => {
            if (this.isLocked && this.introComplete) {
                this.cameraRotation.y -= e.movementX * 0.002;
                this.cameraRotation.x = Math.max(-Math.PI / 3, Math.min(Math.PI / 3, 
                    this.cameraRotation.x - e.movementY * 0.002));
            }
        });
        
        document.getElementById('game-canvas').addEventListener('click', () => {
            if (!this.isLocked && this.introComplete) {
                document.getElementById('game-canvas').requestPointerLock();
            }
        });
        
        document.addEventListener('pointerlockchange', () => {
            this.isLocked = document.pointerLockElement === document.getElementById('game-canvas');
        });
        
        document.getElementById('skip-btn').addEventListener('click', () => this.nextWave());
    },
    
    triggerHitStop(frames) {
        this.hitStopTimer = frames;
    },
    
    triggerScreenShake(intensity, duration) {
        this.screenShake.intensity = intensity;
        this.screenShake.duration = duration;
    },
    
    spawnWaveSequential() {
        this.isSpawning = true;
        const mult = Math.pow(1.1, this.wave - 1);
        const count = 8 + Math.floor((this.wave - 1) * 2);
        const spawnQueue = [];
        
        for (let i = 0; i < count; i++) {
            const angle = (i / count) * Math.PI * 2 + Math.random() * 0.5;
            const dist = Math.max(20, 30 + Math.random() * 20);
            const x = this.player.x + Math.cos(angle) * dist;
            const z = this.player.z + Math.sin(angle) * dist;
            const type = Math.random() > 0.8 ? 'elite' : 'basic';
            spawnQueue.push({ x, z, mult, type });
        }
        
        let index = 0;
        const spawnNext = () => {
            if (index >= spawnQueue.length) {
                this.isSpawning = false;
                this.updateUI();
                return;
            }
            
            const spawn = spawnQueue[index];
            this.createSpawnWarning(spawn.x, spawn.z, () => {
                this.enemies.push(new Enemy(spawn.x, spawn.z, spawn.mult, spawn.type, this.scene));
                this.updateUI();
                index++;
                setTimeout(spawnNext, 800);
            });
        };
        
        spawnNext();
    },
    
    createSpawnWarning(x, z, onComplete) {
        const warningGeo = new THREE.RingGeometry(1, 3, 32);
        const warningMat = new THREE.MeshBasicMaterial({ 
            color: 0xff0000, 
            transparent: true, 
            opacity: 0.7,
            side: THREE.DoubleSide
        });
        const warning = new THREE.Mesh(warningGeo, warningMat);
        warning.rotation.x = -Math.PI / 2;
        warning.position.set(x, 0.1, z);
        this.scene.add(warning);
        
        let pulseTime = 0;
        const pulseInterval = setInterval(() => {
            pulseTime += 0.1;
            warning.scale.set(
                1 + Math.sin(pulseTime * 10) * 0.2,
                1 + Math.sin(pulseTime * 10) * 0.2,
                1
            );
            warningMat.opacity = 0.7 + Math.sin(pulseTime * 10) * 0.3;
        }, 16);
        
        setTimeout(() => {
            clearInterval(pulseInterval);
            this.scene.remove(warning);
            warningGeo.dispose();
            warningMat.dispose();
            onComplete();
        }, 800);
    },
    
    updatePlayer() {
        if (!this.player) return;
        const p = this.player;
        
        if (this.hitStopTimer > 0) {
            this.hitStopTimer--;
            return;
        }
        
        if (p.recoveryTimer > 0) {
            p.recoveryTimer--;
            p.vx = 0;
            p.vz = 0;
            return;
        }
        
        if (!p.isRolling && !p.isAttacking) {
            p.vx = 0;
            p.vz = 0;
            
            const forward = new THREE.Vector3(0, 0, -1).applyAxisAngle(new THREE.Vector3(0, 1, 0), this.cameraRotation.y);
            const right = new THREE.Vector3(1, 0, 0).applyAxisAngle(new THREE.Vector3(0, 1, 0), this.cameraRotation.y);
            
            let moving = false;
            if (this.keys.w) { p.vx += forward.x * p.speed; p.vz += forward.z * p.speed; moving = true; }
            if (this.keys.s) { p.vx -= forward.x * p.speed; p.vz -= forward.z * p.speed; moving = true; }
            if (this.keys.a) { p.vx -= right.x * p.speed; p.vz -= right.z * p.speed; moving = true; }
            if (this.keys.d) { p.vx += right.x * p.speed; p.vz += right.z * p.speed; moving = true; }
            
            if (moving) {
                p.walkTime += 0.15;
                const swing = Math.sin(p.walkTime) * 0.6;
                p.mesh.leftLegGroup.rotation.x = swing;
                p.mesh.rightLegGroup.rotation.x = -swing;
                p.mesh.leftArmGroup.rotation.x = -swing * 0.5;
                
                if (p.mesh.cape) {
                    p.mesh.cape.rotation.x = Math.sin(p.walkTime * 0.5) * 0.2;
                }
            } else {
                p.mesh.leftLegGroup.rotation.x = 0;
                p.mesh.rightLegGroup.rotation.x = 0;
                p.mesh.leftArmGroup.rotation.x = 0;
                
                if (p.mesh.cape) {
                    p.mesh.cape.rotation.x = 0;
                }
            }
        }
        
        if (p.isRolling) {
            p.rollDuration--;
            const dir = new THREE.Vector3(p.vx, 0, p.vz).normalize();
            if (dir.length() > 0) {
                p.vx = dir.x * p.speed * 2.5;
                p.vz = dir.z * p.speed * 2.5;
            }
            p.mesh.rotation.x = (p.rollDuration / 25) * Math.PI * 2;
            if (p.rollDuration <= 0) {
                p.isRolling = false;
                p.mesh.rotation.x = 0;
            }
        }
        
        if (p.isAttacking) {
            p.attackDuration--;
            const progress = 1 - (p.attackDuration / 20);
            
            const attackAngle = Math.sin(progress * Math.PI) * 2.5;
            p.mesh.rightArmGroup.rotation.x = -attackAngle;
            p.mesh.rightArmGroup.rotation.z = attackAngle * 0.5;
            
            if (p.mesh.blade) {
                p.mesh.blade.rotation.z = Math.sin(progress * Math.PI) * 0.5;
            }
            
            if (p.attackDuration === 10) {
                this.checkPlayerAttack();
            }
            if (p.attackDuration <= 0) {
                p.isAttacking = false;
                p.mesh.rightArmGroup.rotation.x = 0;
                p.mesh.rightArmGroup.rotation.z = 0;
                if (p.mesh.blade) p.mesh.blade.rotation.z = 0;
                p.recoveryTimer = 8;
            }
        }
        
        p.x += p.vx;
        p.z += p.vz;
        
        const maxDist = 55;
        const dist = Math.sqrt(p.x * p.x + p.z * p.z);
        if (dist > maxDist) {
            const angle = Math.atan2(p.z, p.x);
            p.x = Math.cos(angle) * maxDist;
            p.z = Math.sin(angle) * maxDist;
        }
        
        p.mesh.position.set(p.x, 3, p.z);
        
        if (Math.abs(p.vx) > 0.01 || Math.abs(p.vz) > 0.01) {
            p.rotation = Math.atan2(p.vx, p.vz);
            p.mesh.rotation.y = p.rotation;
        }
        
        if (p.rollCooldown > 0) p.rollCooldown--;
        if (p.attackCooldown > 0) p.attackCooldown--;
        if (p.iframes > 0) p.iframes--;
        
        if (p.stamina < p.maxStamina) p.stamina = Math.min(p.maxStamina, p.stamina + p.staminaRegen);
        if (p.mana < p.maxMana) p.mana = Math.min(p.maxMana, p.mana + p.manaRegen);
        
        if (p.health <= 0) this.handleDeath();
    },
    
    checkPlayerAttack() {
        const range = 7 * (1 + this.player.attackRange);
        let hitSomething = false;
        
        this.enemies.forEach(enemy => {
            const dx = enemy.x - this.player.x;
            const dz = enemy.z - this.player.z;
            const dist = Math.sqrt(dx * dx + dz * dz);
            
            const angleToEnemy = Math.atan2(dx, dz);
            const angleDiff = Math.abs(angleToEnemy - this.player.rotation);
            
            if (dist < range && angleDiff < Math.PI / 3) {
                enemy.takeDamage(this.player.damage, this);
                enemy.x += Math.sin(this.player.rotation) * 3;
                enemy.z += Math.cos(this.player.rotation) * 3;
                hitSomething = true;
            }
        });
        
        if (!hitSomething) {
            this.player.recoveryTimer = 15;
        }
    },
    
    updateCamera() {
        if (!this.introComplete) {
            this.updateIntroCamera();
            return;
        }
        
        if (!this.player) return;
        
        const dist = 15, height = 8;
        
        this.breathingTime += 0.01;
        const breathX = Math.sin(this.breathingTime * 0.5) * 0.05;
        const breathY = Math.cos(this.breathingTime * 0.7) * 0.05;
        
        let shakeX = 0, shakeY = 0, shakeZ = 0;
        if (this.screenShake.duration > 0) {
            const intensity = this.screenShake.intensity * (this.screenShake.duration / 20);
            shakeX = (Math.random() - 0.5) * intensity;
            shakeY = (Math.random() - 0.5) * intensity;
            shakeZ = (Math.random() - 0.5) * intensity;
            this.screenShake.duration--;
        }
        
        this.camera.position.x = this.player.x - Math.sin(this.cameraRotation.y) * dist + breathX + shakeX;
        this.camera.position.z = this.player.z - Math.cos(this.cameraRotation.y) * dist + breathY + shakeZ;
        this.camera.position.y = 3 + height + this.cameraRotation.x * 5 + breathY + shakeY;
        this.camera.lookAt(this.player.x, 5, this.player.z);
    },
    
    updateUI() {
        if (!this.player) return;
        const p = this.player;
        document.getElementById('hp-bar').style.width = `${(p.health / p.maxHealth) * 100}%`;
        document.getElementById('hp-text').textContent = `${Math.floor(p.health)}/${p.maxHealth}`;
        document.getElementById('sp-bar').style.width = `${(p.stamina / p.maxStamina) * 100}%`;
        document.getElementById('sp-text').textContent = `${Math.floor(p.stamina)}/${p.maxStamina}`;
        document.getElementById('mp-bar').style.width = `${(p.mana / p.maxMana) * 100}%`;
        document.getElementById('mp-text').textContent = `${Math.floor(p.mana)}/${p.maxMana}`;
        
        document.getElementById('wave-num').textContent = this.wave;
        document.getElementById('score-num').textContent = this.score;
        document.getElementById('coins-num').textContent = this.coins;
        document.getElementById('enemies-num').textContent = this.enemies.length;
    },
    
    waveComplete() {
        this.isPaused = true;
        document.getElementById('wave-shop').classList.remove('hidden');
        this.generateUpgrades();
    },
    
    generateUpgrades() {
        const upgrades = [
            { name: 'Max Health +20', icon: '❤️', cost: 15, apply: () => { this.player.maxHealth += 20; this.player.health = this.player.maxHealth; } },
            { name: 'Max Stamina +20', icon: '⚡', cost: 15, apply: () => { this.player.maxStamina += 20; this.player.stamina = this.player.maxStamina; } },
            { name: 'Damage +15', icon: '⚔️', cost: 25, apply: () => { this.player.damage += 15; } },
            { name: 'Speed +15%', icon: '💨', cost: 20, apply: () => { this.player.speed *= 1.15; } },
            { name: 'Attack Range +20%', icon: '🎯', cost: 20, apply: () => { this.player.attackRange += 0.2; } }
        ];
        
        const selected = upgrades.sort(() => Math.random() - 0.5).slice(0, 3);
        const grid = document.getElementById('upgrades-grid');
        grid.innerHTML = '';
        
        selected.forEach(up => {
            const card = document.createElement('div');
            card.className = `upgrade-card${this.coins < up.cost ? ' disabled' : ''}`;
            card.innerHTML = `
                <div class="upgrade-icon">${up.icon}</div>
                <div class="upgrade-name">${up.name}</div>
                <div class="upgrade-desc">Enhance your capabilities</div>
                <div class="upgrade-cost">Cost: ${up.cost} 💰</div>
            `;
            card.onclick = () => {
                if (this.coins >= up.cost) {
                    this.coins -= up.cost;
                    up.apply();
                    this.nextWave();
                }
            };
            grid.appendChild(card);
        });
    },
    
    nextWave() {
        this.wave++;
        this.isPaused = false;
        document.getElementById('wave-shop').classList.add('hidden');
        this.spawnWaveSequential();
    },
    
    handleDeath() {
        this.isPaused = true;
        const gemsEarned = Math.floor(this.score / 100);
        GameData.gems += gemsEarned;
        GameData.highScore = Math.max(GameData.highScore, this.score);
        GameData.save();
        
        document.getElementById('death-wave').textContent = this.wave;
        document.getElementById('death-score').textContent = this.score;
        document.getElementById('gems-earned').textContent = gemsEarned;
        document.getElementById('death-screen').classList.remove('hidden');
    },
    
    animate() {
        this.animationFrameId = requestAnimationFrame(() => this.animate());
        
        this.updateTorches();
        
        if (!this.isPaused) {
            this.updatePlayer();
            this.enemies.forEach(e => e.update(this));
            this.updateCamera();
            this.updateUI();
        } else if (!this.introComplete) {
            this.updateCamera();
        }
        
        this.renderer.render(this.scene, this.camera);
    },
    
    onResize() {
        this.camera.aspect = window.innerWidth / window.innerHeight;
        this.camera.updateProjectionMatrix();
        this.renderer.setSize(window.innerWidth, window.innerHeight);
    },
    
    cleanup() {
        if (this.animationFrameId) {
            cancelAnimationFrame(this.animationFrameId);
            this.animationFrameId = null;
        }
        
        this.enemies.forEach(e => {
            if (e.mesh && e.mesh.parent) {
                this.scene.remove(e.mesh);
                e.mesh.traverse(child => {
                    if (child.geometry) child.geometry.dispose();
                    if (child.material) child.material.dispose();
                });
            }
        });
        this.enemies = [];
        
        if (this.player && this.player.mesh && this.player.mesh.parent) {
            this.scene.remove(this.player.mesh);
            this.player.mesh.traverse(child => {
                if (child.geometry) child.geometry.dispose();
                if (child.material) child.material.dispose();
            });
        }
        this.player = null;
        
        if (this.scene) {
            while(this.scene.children.length > 0) { 
                const object = this.scene.children[0];
                if (object.geometry) object.geometry.dispose();
                if (object.material) {
                    if (Array.isArray(object.material)) {
                        object.material.forEach(mat => mat.dispose());
                    } else {
                        object.material.dispose();
                    }
                }
                this.scene.remove(object);
            }
        }
        
        if (this.renderer) {
            this.renderer.dispose();
            this.renderer = null;
        }
        
        this.camera = null;
        this.scene = null;
        
        if (document.pointerLockElement) {
            document.exitPointerLock();
        }
    }
};

// ========================================
// ENEMY CLASS
// ========================================
const EnemyState = {
    IDLE: 'IDLE',
    CHASING: 'CHASING',
    TELEGRAPHING: 'TELEGRAPHING',
    ATTACKING: 'ATTACKING',
    STUNNED: 'STUNNED'
};

class Enemy {
    constructor(x, z, multiplier, type, scene) {
        this.type = type;
        
        if (type === 'elite') {
            this.mesh = Game.createVoidKnight();
        } else {
            this.mesh = Game.createSkeleton();
        }
        
        this.mesh.position.set(x, 3, z);
        scene.add(this.mesh);
        this.scene = scene;
        
        this.x = x;
        this.z = z;
        this.health = Math.floor((type === 'elite' ? 250 : 150) * multiplier);
        this.maxHealth = this.health;
        this.damage = Math.floor((type === 'elite' ? 35 : 25) * multiplier);
        this.coinValue = Math.floor((type === 'elite' ? 20 : 10) * multiplier);
        this.speed = type === 'elite' ? 0.1 : 0.08;
        this.attackRange = 6;
        this.rotation = 0;
        
        this.state = EnemyState.IDLE;
        this.stateTimer = 0;
        this.attackCooldown = 0;
        
        this.animTime = 0;
        this.walkTime = 0;
        this.baseY = 3;
        
        this.originalColor = type === 'elite' ? 0x0a0a0a : 0xeeeecc;
        this.hitFlashTimer = 0;
        this.staggerRotation = 0;
    }
    
    setState(newState, duration = 0) {
        this.state = newState;
        this.stateTimer = duration;
    }
    
    update(game) {
        if (game.hitStopTimer > 0) return;
        
        const dx = game.player.x - this.x;
        const dz = game.player.z - this.z;
        const dist = Math.sqrt(dx * dx + dz * dz);
        
        this.animTime += 0.1;
        
        if (this.stateTimer > 0) {
            this.stateTimer--;
            if (this.stateTimer === 0) {
                this.onStateComplete(game, dist);
            }
        }
        
        if (this.attackCooldown > 0) this.attackCooldown--;
        
        if (this.hitFlashTimer > 0) {
            this.hitFlashTimer--;
            if (this.hitFlashTimer === 0) {
                this.resetMaterialColor();
            }
        }
        
        if (this.staggerRotation !== 0) {
            this.staggerRotation *= 0.9;
            if (Math.abs(this.staggerRotation) < 0.01) {
                this.staggerRotation = 0;
            }
        }
        
        switch (this.state) {
            case EnemyState.IDLE:
                this.updateIdle(game, dist, dx, dz);
                break;
            case EnemyState.CHASING:
                this.updateChasing(dx, dz, dist);
                break;
            case EnemyState.TELEGRAPHING:
                this.updateTelegraphing();
                break;
            case EnemyState.ATTACKING:
                this.updateAttacking(game, dist);
                break;
            case EnemyState.STUNNED:
                this.updateStunned();
                break;
        }
        
        const breathOffset = Math.sin(this.animTime * 2) * 0.1;
        this.mesh.position.set(this.x, this.baseY + breathOffset, this.z);
        this.mesh.rotation.y = this.rotation;
        this.mesh.rotation.z = this.staggerRotation;
        
        if (this.health <= 0) {
            this.onDeath(game);
        }
    }
    
    updateIdle(game, dist, dx, dz) {
        if (dist < 40) {
            this.setState(EnemyState.CHASING);
            this.rotation = Math.atan2(dx, dz);
        }
        
        this.mesh.leftLegGroup.rotation.x = 0;
        this.mesh.rightLegGroup.rotation.x = 0;
        this.mesh.leftArmGroup.rotation.x = 0;
        this.mesh.rightArmGroup.rotation.x = 0;
    }
    
    updateChasing(dx, dz, dist) {
        if (dist > this.attackRange) {
            this.x += (dx / dist) * this.speed;
            this.z += (dz / dist) * this.speed;
            this.rotation = Math.atan2(dx, dz);
            
            this.walkTime += 0.12;
            const swing = Math.sin(this.walkTime) * 0.5;
            this.mesh.leftLegGroup.rotation.x = swing;
            this.mesh.rightLegGroup.rotation.x = -swing;
            this.mesh.leftArmGroup.rotation.x = -swing * 0.4;
            this.mesh.rightArmGroup.rotation.x = swing * 0.4;
        } else if (this.attackCooldown === 0) {
            this.setState(EnemyState.TELEGRAPHING, 30);
            this.attackCooldown = 120;
            
            this.mesh.leftLegGroup.rotation.x = 0;
            this.mesh.rightLegGroup.rotation.x = 0;
            this.mesh.leftArmGroup.rotation.x = 0;
            this.mesh.rightArmGroup.rotation.x = 0;
        }
    }
    
    updateTelegraphing() {
        const glowIntensity = Math.sin(this.stateTimer * 0.5) * 0.5 + 0.5;
        this.mesh.traverse(child => {
            if (child.material) {
                child.material.emissive = new THREE.Color(0xff0000);
                child.material.emissiveIntensity = glowIntensity * 0.9;
            }
        });
        
        const progress = 1 - (this.stateTimer / 30);
        this.mesh.rightArmGroup.rotation.x = -progress * 1.5;
    }
    
    updateAttacking(game, dist) {
        const progress = 1 - (this.stateTimer / 30);
        const attackAngle = Math.sin(progress * Math.PI) * 2;
        this.mesh.rightArmGroup.rotation.x = -attackAngle;
        
        if (this.stateTimer === 15 && dist < this.attackRange && game.player.iframes === 0) {
            game.player.health = Math.max(0, game.player.health - this.damage);
            game.triggerHitStop(3);
            game.triggerScreenShake(0.5, 20);
            
            this.spawnDamageParticles(game.player.x, game.player.z, game.scene);
        }
    }
    
    updateStunned() {
        const shakeX = Math.sin(this.animTime * 10) * 0.1;
        const shakeZ = Math.cos(this.animTime * 10) * 0.1;
        this.mesh.position.x += shakeX;
        this.mesh.position.z += shakeZ;
    }
    
    onStateComplete(game, dist) {
        switch (this.state) {
            case EnemyState.TELEGRAPHING:
                this.resetMaterialColor();
                this.setState(EnemyState.ATTACKING, 30);
                break;
            case EnemyState.ATTACKING:
                this.mesh.rightArmGroup.rotation.x = 0;
                this.setState(EnemyState.CHASING);
                break;
            case EnemyState.STUNNED:
                this.setState(EnemyState.CHASING);
                break;
        }
    }
    
    takeDamage(amount, game) {
        this.health -= amount;
        
        game.triggerHitStop(3);
        
        this.staggerRotation = 0.3;
        
        this.hitFlashTimer = 10;
        this.mesh.traverse(child => {
            if (child.material) {
                child.material.color.setHex(0xffffff);
                child.material.emissive.setHex(0xffffff);
                child.material.emissiveIntensity = 1;
            }
        });
        
        this.spawnBloodParticles(game.scene);
        
        if (this.health > 0) {
            this.setState(EnemyState.STUNNED, 12);
        }
    }
    
    spawnBloodParticles(scene) {
        const particleCount = 15;
        const geometry = new THREE.BufferGeometry();
        const positions = new Float32Array(particleCount * 3);
        const velocities = [];
        
        for (let i = 0; i < particleCount; i++) {
            positions[i * 3] = this.x;
            positions[i * 3 + 1] = this.baseY + 1;
            positions[i * 3 + 2] = this.z;
            
            velocities.push({
                x: (Math.random() - 0.5) * 0.4,
                y: Math.random() * 0.4 + 0.2,
                z: (Math.random() - 0.5) * 0.4
            });
        }
        
        geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
        
        const material = new THREE.PointsMaterial({
            color: this.type === 'elite' ? 0x8800ff : 0xff0000,
            size: 0.4,
            transparent: true,
            opacity: 1
        });
        
        const particles = new THREE.Points(geometry, material);
        scene.add(particles);
        
        let life = 40;
        const animate = () => {
            life--;
            const positions = particles.geometry.attributes.position.array;
            
            for (let i = 0; i < particleCount; i++) {
                positions[i * 3] += velocities[i].x;
                positions[i * 3 + 1] += velocities[i].y;
                positions[i * 3 + 2] += velocities[i].z;
                
                velocities[i].y -= 0.015;
            }
            
            particles.geometry.attributes.position.needsUpdate = true;
            material.opacity = life / 40;
            
            if (life > 0) {
                requestAnimationFrame(animate);
            } else {
                scene.remove(particles);
                geometry.dispose();
                material.dispose();
            }
        };
        animate();
    }
    
    spawnDamageParticles(x, z, scene) {
        const particleCount = 12;
        const geometry = new THREE.BufferGeometry();
        const positions = new Float32Array(particleCount * 3);
        const velocities = [];
        
        for (let i = 0; i < particleCount; i++) {
            positions[i * 3] = x;
            positions[i * 3 + 1] = 3;
            positions[i * 3 + 2] = z;
            
            velocities.push({
                x: (Math.random() - 0.5) * 0.3,
                y: Math.random() * 0.3 + 0.1,
                z: (Math.random() - 0.5) * 0.3
            });
        }
        
        geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
        
        const material = new THREE.PointsMaterial({
            color: 0xffaa00,
            size: 0.5,
            transparent: true,
            opacity: 1
        });
        
        const particles = new THREE.Points(geometry, material);
        scene.add(particles);
        
        let life = 30;
        const animate = () => {
            life--;
            const positions = particles.geometry.attributes.position.array;
            
            for (let i = 0; i < particleCount; i++) {
                positions[i * 3] += velocities[i].x;
                positions[i * 3 + 1] += velocities[i].y;
                positions[i * 3 + 2] += velocities[i].z;
                
                velocities[i].y -= 0.01;
            }
            
            particles.geometry.attributes.position.needsUpdate = true;
            material.opacity = life / 30;
            
            if (life > 0) {
                requestAnimationFrame(animate);
            } else {
                scene.remove(particles);
                geometry.dispose();
                material.dispose();
            }
        };
        animate();
    }
    
    resetMaterialColor() {
        this.mesh.traverse(child => {
            if (child.material && child !== this.mesh.leftEye && child !== this.mesh.rightEye && child !== this.mesh.eyeGlow) {
                child.material.color.setHex(this.originalColor);
                child.material.emissive.setHex(0x000000);
                child.material.emissiveIntensity = 0;
            }
        });
        
        if (this.type === 'elite' && this.mesh.leftEye) {
            this.mesh.leftEye.material.emissive.setHex(0x8800ff);
            this.mesh.rightEye.material.emissive.setHex(0x8800ff);
            this.mesh.leftEye.material.emissiveIntensity = 2;
            this.mesh.rightEye.material.emissiveIntensity = 2;
        } else if (this.mesh.leftEye) {
            this.mesh.leftEye.material.emissive.setHex(0xff0000);
            this.mesh.rightEye.material.emissive.setHex(0xff0000);
            this.mesh.leftEye.material.emissiveIntensity = 0.5;
            this.mesh.rightEye.material.emissiveIntensity = 0.5;
        }
    }
    
    onDeath(game) {
        game.coins += this.coinValue;
        game.score += this.type === 'elite' ? 200 : 100;
        
        this.spawnGemParticles(game);
        
        let dissolveProgress = 0;
        const deathAnim = () => {
            dissolveProgress += 0.03;
            this.mesh.position.y += 0.05;
            this.mesh.rotation.y += 0.1;
            
            this.mesh.traverse(child => {
                if (child.material) {
                    child.material.opacity = 1 - dissolveProgress;
                    child.material.transparent = true;
                    child.material.emissive = new THREE.Color(this.type === 'elite' ? 0x8800ff : 0xffaa00);
                    child.material.emissiveIntensity = dissolveProgress * 2;
                }
            });
            
            if (dissolveProgress < 1) {
                requestAnimationFrame(deathAnim);
            } else {
                this.scene.remove(this.mesh);
                this.mesh.traverse(child => {
                    if (child.geometry) child.geometry.dispose();
                    if (child.material) child.material.dispose();
                });
                
                game.enemies = game.enemies.filter(e => e !== this);
                
                if (game.enemies.length === 0 && !game.isSpawning) {
                    game.waveComplete();
                }
            }
        };
        deathAnim();
    }
    
    spawnGemParticles(game) {
        const gemCount = this.type === 'elite' ? 20 : 10;
        
        for (let i = 0; i < gemCount; i++) {
            const gemGeo = new THREE.OctahedronGeometry(0.3, 0);
            const gemMat = new THREE.MeshStandardMaterial({
                color: this.type === 'elite' ? 0x8800ff : 0x00ffff,
                emissive: this.type === 'elite' ? 0x8800ff : 0x00ffff,
                emissiveIntensity: 1,
                transparent: true,
                opacity: 1
            });
            const gem = new THREE.Mesh(gemGeo, gemMat);
            
            const angle = (i / gemCount) * Math.PI * 2;
            gem.position.set(
                this.x + Math.cos(angle) * 2,
                this.baseY + 2,
                this.z + Math.sin(angle) * 2
            );
            
            this.scene.add(gem);
            
            const targetX = game.player.x;
            const targetZ = game.player.z;
            
            let progress = 0;
            const animateGem = () => {
                progress += 0.05;
                
                const dx = targetX - this.x;
                const dz = targetZ - this.z;
                
                gem.position.x = this.x + Math.cos(angle) * 2 * (1 - progress) + dx * progress;
                gem.position.y = this.baseY + 2 + Math.sin(progress * Math.PI) * 3;
                gem.position.z = this.z + Math.sin(angle) * 2 * (1 - progress) + dz * progress;
                
                gem.rotation.x += 0.2;
                gem.rotation.y += 0.2;
                
                if (progress < 1) {
                    requestAnimationFrame(animateGem);
                } else {
                    this.scene.remove(gem);
                    gemGeo.dispose();
                    gemMat.dispose();
                }
            };
            
            setTimeout(() => animateGem(), i * 50);
        }
    }
}

// ========================================
// INIT
// ========================================
UI.init();