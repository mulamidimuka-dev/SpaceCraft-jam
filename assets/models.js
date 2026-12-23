const MODELS={};
MODELS.cruiser=function(THREE,document,window){

        let scene, camera, renderer, controls, roverGroup, terrainGroup;
        let hullMat, greyHullMat, chassisMat, visorMat, tireMat, rimMat, headlightMat;
        let keyLight, rimLight, fillLight, ambientLight;
        let wheels = [], headLights = [], allMeshes = [];
        let frameCount = 0, lastTime = performance.now();

        const config = {
            autoRotate: true,
            rotateSpeed: 0.18,
            wheelSpeed: 0,
            lightsOn: true,
            wireframe: false
        };

        /**
         * Texture procédurale du logo JAXA + point rouge japonais sur le flanc
         */
        function createJaxaDecalTexture() {
            const canvas = document.createElement('canvas');
            canvas.width = 512;
            canvas.height = 192;
            const ctx = canvas.getContext('2d');
            ctx.clearRect(0, 0, 512, 192);

            // Petit point rouge (drapeau du Japon)
            ctx.fillStyle = '#e11d48';
            ctx.beginPath();
            ctx.arc(88, 96, 14, 0, Math.PI * 2);
            ctx.fill();

            // Texte JAXA stylisé
            ctx.fillStyle = '#2563eb';
            ctx.font = 'bold italic 76px Inter, sans-serif';
            ctx.textAlign = 'left';
            ctx.textBaseline = 'middle';
            ctx.fillText('JAXA', 145, 98);

            // Petite étoile/ligne fine style logo
            ctx.strokeStyle = '#38bdf8';
            ctx.lineWidth = 4;
            ctx.beginPath();
            ctx.moveTo(215, 58);
            ctx.lineTo(295, 134);
            ctx.stroke();

            return new THREE.CanvasTexture(canvas);
        }

        /**
         * Texture procédurale du badge TOYOTA sur le pare-chocs avant
         */
        function createToyotaBadgeTexture() {
            const canvas = document.createElement('canvas');
            canvas.width = 256;
            canvas.height = 64;
            const ctx = canvas.getContext('2d');
            ctx.clearRect(0, 0, 256, 64);

            ctx.fillStyle = '#e2e8f0';
            ctx.font = 'bold 34px Inter, sans-serif';
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.fillText('TOYOTA', 128, 34);

            return new THREE.CanvasTexture(canvas);
        }

        /**
         * Texture procédurale du sol régolithe lunaire avec poussière fine
         */
        function createLunarGroundTexture() {
            const canvas = document.createElement('canvas');
            canvas.width = 512;
            canvas.height = 512;
            const ctx = canvas.getContext('2d');
            ctx.fillStyle = '#6b7280';
            ctx.fillRect(0, 0, 512, 512);

            for (let i = 0; i < 22000; i++) {
                const v = Math.floor(Math.random() * 85 + 70);
                ctx.fillStyle = `rgba(${v},${v},${v},0.22)`;
                ctx.fillRect(Math.random() * 512, Math.random() * 512, Math.random() * 3 + 1, Math.random() * 3 + 1);
            }
            const tex = new THREE.CanvasTexture(canvas);
            tex.wrapS = THREE.RepeatWrapping;
            tex.wrapT = THREE.RepeatWrapping;
            tex.repeat.set(10, 10);
            return tex;
        }

        /**
         * Construit une roue tout-terrain du Lunar Cruiser
         */
        function createWheel() {
            const wheelGroup = new THREE.Group();

            // Pneu noir large
            const tireGeo = new THREE.CylinderGeometry(0.62, 0.62, 0.56, 36);
            tireGeo.rotateZ(Math.PI / 2);
            const tire = new THREE.Mesh(tireGeo, tireMat);
            tire.castShadow = true;
            tire.receiveShadow = true;
            wheelGroup.add(tire);
            allMeshes.push(tire);

            // Flancs biseautés
            [-0.28, 0.28].forEach(sideX => {
                const torus = new THREE.Mesh(new THREE.TorusGeometry(0.49, 0.13, 14, 36), tireMat);
                torus.rotation.y = Math.PI / 2;
                torus.position.x = sideX;
                torus.castShadow = true;
                wheelGroup.add(torus);
                allMeshes.push(torus);
            });

            // Jante intérieure foncée
            const innerRim = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.36, 0.58, 28), chassisMat);
            innerRim.rotation.z = Math.PI / 2;
            wheelGroup.add(innerRim);

            // Anneau chromé de jante (effet lumineux visible sur l'image)
            [-0.29, 0.29].forEach(sideX => {
                const ring = new THREE.Mesh(new THREE.TorusGeometry(0.31, 0.03, 12, 32), rimMat);
                ring.rotation.y = Math.PI / 2;
                ring.position.x = sideX;
                wheelGroup.add(ring);

                // Rayons chromés fins
                for (let i = 0; i < 16; i++) {
                    const angle = (i * Math.PI * 2) / 16;
                    const spoke = new THREE.Mesh(new THREE.BoxGeometry(0.025, 0.24, 0.02), rimMat);
                    spoke.position.set(sideX, Math.sin(angle) * 0.17, Math.cos(angle) * 0.17);
                    spoke.rotation.x = -angle;
                    wheelGroup.add(spoke);
                }
            });

            return wheelGroup;
        }

        /**
         * Construit le Lunar Cruiser JAXA / Toyota à 6 roues
         */
        function buildLunarCruiser() {
            roverGroup = new THREE.Group();

            hullMat = new THREE.MeshStandardMaterial({
                color: 0xe2e8f0,
                metalness: 0.35,
                roughness: 0.28
            });

            greyHullMat = new THREE.MeshStandardMaterial({
                color: 0x64748b,
                metalness: 0.45,
                roughness: 0.38
            });

            chassisMat = new THREE.MeshStandardMaterial({
                color: 0x272c35,
                metalness: 0.65,
                roughness: 0.45
            });

            visorMat = new THREE.MeshStandardMaterial({
                color: 0xc8962e,
                metalness: 0.92,
                roughness: 0.12
            });

            tireMat = new THREE.MeshStandardMaterial({
                color: 0x181a1f,
                metalness: 0.08,
                roughness: 0.85
            });

            rimMat = new THREE.MeshStandardMaterial({
                color: 0xe2e8f0,
                metalness: 0.95,
                roughness: 0.15
            });

            headlightMat = new THREE.MeshStandardMaterial({
                color: 0xffffff,
                emissive: 0xe0f2fe,
                emissiveIntensity: 3.0
            });

            const addMesh = (mesh, parent = roverGroup) => {
                mesh.castShadow = true;
                mesh.receiveShadow = true;
                allMeshes.push(mesh);
                parent.add(mesh);
                return mesh;
            };

            // ==========================================
            // 1. CABINE PRESSURISÉE À FACETTES (Avant)
            // ==========================================
            // Bloc principal de la cabine
            const cabinMain = addMesh(new THREE.Mesh(new THREE.BoxGeometry(2.55, 1.55, 2.5), hullMat));
            cabinMain.position.set(0, 2.02, 1.25);

            // Nez incliné biseauté (haut & bas)
            const noseUpper = addMesh(new THREE.Mesh(new THREE.BoxGeometry(2.5, 0.95, 1.35), hullMat));
            noseUpper.position.set(0, 2.38, 2.35);
            noseUpper.rotation.x = 0.55;

            const noseLower = addMesh(new THREE.Mesh(new THREE.BoxGeometry(2.5, 0.85, 1.15), hullMat));
            noseLower.position.set(0, 1.62, 2.55);
            noseLower.rotation.x = -0.45;

            // Panneau latéral gris incliné derrière la cabine blanche
            const rearCabin = addMesh(new THREE.Mesh(new THREE.BoxGeometry(2.48, 1.48, 2.65), greyHullMat));
            rearCabin.position.set(0, 2.0, -1.25);

            // Module technique arrière carré
            const rearModule = addMesh(new THREE.Mesh(new THREE.BoxGeometry(2.2, 1.35, 1.25), chassisMat));
            rearModule.position.set(0, 1.95, -3.05);

            // Pare-brise panoramique doré (Gold Visor)
            const visor = addMesh(new THREE.Mesh(new THREE.BoxGeometry(2.15, 0.48, 0.14), visorMat));
            visor.position.set(0, 2.08, 2.96);
            visor.rotation.x = 0.12;

            // Décals JAXA sur les deux flancs de la cabine blanche
            const jaxaTex = createJaxaDecalTexture();
            const jaxaMat = new THREE.MeshBasicMaterial({ map: jaxaTex, transparent: true });
            [-1.29, 1.29].forEach(sideX => {
                const decal = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 0.56), jaxaMat);
                decal.position.set(sideX, 2.15, 1.45);
                decal.rotation.y = sideX > 0 ? Math.PI / 2 : -Math.PI / 2;
                roverGroup.add(decal);
            });

            // ==========================================
            // 2. PARE-CHOCS AVANT & BADGE TOYOTA
            // ==========================================
            const bumperTop = addMesh(new THREE.Mesh(new THREE.BoxGeometry(2.85, 0.28, 6.2), chassisMat));
            bumperTop.position.set(0, 1.18, -0.25);

            // Montants avant massifs du pare-chocs
            [-1.08, 1.08].forEach(px => {
                const pillar = addMesh(new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.85, 0.55), greyHullMat));
                pillar.position.set(px, 0.78, 2.72);
            });

            // Réservoir / cylindre horizontal sous le pare-chocs avant
            const frontTank = addMesh(new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 1.7, 20), hullMat));
            frontTank.rotation.z = Math.PI / 2;
            frontTank.position.set(0, 0.75, 2.68);

            // Badge TOYOTA
            const toyotaBadge = new THREE.Mesh(
                new THREE.PlaneGeometry(0.68, 0.17),
                new THREE.MeshBasicMaterial({ map: createToyotaBadgeTexture(), transparent: true })
            );
            toyotaBadge.position.set(0, 1.19, 2.86);
            roverGroup.add(toyotaBadge);

            // ==========================================
            // 3. PHARES LED (Bas et Haut)
            // ==========================================
            const lightPositions = [
                [-0.95, 1.66, 3.04], [0.95, 1.66, 3.04], // Phares principaux
                [-1.12, 2.52, 2.58], [1.12, 2.52, 2.58]  // Projecteurs supérieurs
            ];
            lightPositions.forEach(([lx, ly, lz]) => {
                const bulb = addMesh(new THREE.Mesh(new THREE.SphereGeometry(0.09, 16, 16), headlightMat));
                bulb.position.set(lx, ly, lz);

                const spot = new THREE.PointLight(0xe0f2fe, 1.8, 10);
                spot.position.set(lx, ly, lz + 0.35);
                roverGroup.add(spot);
                headLights.push(spot);
            });

            // ==========================================
            // 4. ANTENNE PARABOLIQUE & ANTENNES VERTICALES
            // ==========================================
            // Mât de la parabole
            const dishMast = addMesh(new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.06, 0.75, 12), hullMat));
            dishMast.position.set(0.35, 3.15, 1.65);

            // Parabole blanche inclinée
            const dishGeo = new THREE.SphereGeometry(0.52, 28, 16, 0, Math.PI * 2, 0, Math.PI * 0.42);
            const dish = addMesh(new THREE.Mesh(dishGeo, hullMat));
            dish.position.set(0.35, 3.52, 1.65);
            dish.rotation.set(Math.PI * 0.65, 0.25, 0);

            // Antennes verticales de communication
            const ant1 = addMesh(new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.04, 1.55, 12), hullMat));
            ant1.position.set(-1.12, 3.45, 1.25);

            const ant2 = addMesh(new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.035, 1.15, 12), hullMat));
            ant2.position.set(1.12, 3.25, 1.05);

            const ant3 = addMesh(new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.05, 0.9, 12), hullMat));
            ant3.position.set(-1.05, 3.05, -1.65);

            // ==========================================
            // 5. LES 6 ROUES (3 ESSIEUX)
            // ==========================================
            const axleZ = [1.85, 0.0, -1.85];
            axleZ.forEach(zPos => {
                // Essieu
                const axle = addMesh(new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 2.75, 16), chassisMat));
                axle.rotation.z = Math.PI / 2;
                axle.position.set(0, 0.62, zPos);

                // Roue gauche & droite
                [-1.38, 1.38].forEach(xPos => {
                    const wheel = createWheel();
                    wheel.position.set(xPos, 0.62, zPos);
                    roverGroup.add(wheel);
                    wheels.push(wheel);
                });
            });

            scene.add(roverGroup);
        }

        /**
         * Construit le terrain lunaire avec relief et étoiles
         */
        function buildEnvironment() {
            terrainGroup = new THREE.Group();

            const groundGeo = new THREE.PlaneGeometry(70, 70, 80, 80);
            groundGeo.rotateX(-Math.PI / 2);
            const pos = groundGeo.attributes.position;
            for (let i = 0; i < pos.count; i++) {
                const x = pos.getX(i);
                const z = pos.getZ(i);
                const dist = Math.sqrt(x * x + z * z);
                let y = 0;
                if (dist > 4.2) {
                    y = (Math.sin(x * 0.22) * Math.cos(z * 0.22) * 0.75) +
                        (Math.sin(x * 0.7 + z * 0.5) * 0.14) +
                        Math.max(0, (dist - 14) * 0.14);
                }
                pos.setY(i, y);
            }
            groundGeo.computeVertexNormals();

            const groundMat = new THREE.MeshStandardMaterial({
                color: 0xa1a7b0,
                map: createLunarGroundTexture(),
                roughness: 0.96,
                metalness: 0.04
            });
            const ground = new THREE.Mesh(groundGeo, groundMat);
            ground.receiveShadow = true;
            terrainGroup.add(ground);

            // Étoiles dans le ciel spatial noir
            const starGeo = new THREE.BufferGeometry();
            const starCoords = [];
            for (let i = 0; i < 800; i++) {
                starCoords.push(
                    (Math.random() - 0.5) * 150,
                    10 + Math.random() * 60,
                    (Math.random() - 0.5) * 150
                );
            }
            starGeo.setAttribute('position', new THREE.Float32BufferAttribute(starCoords, 3));
            const stars = new THREE.Points(starGeo, new THREE.PointsMaterial({ color: 0xffffff, size: 0.16, transparent: true, opacity: 0.8 }));
            terrainGroup.add(stars);

            scene.add(terrainGroup);
        }

        function init() {
            const container = document.getElementById('canvas-container');

            scene = new THREE.Scene();
            scene.background = new THREE.Color(0x050608);
            scene.fog = new THREE.FogExp2(0x050608, 0.016);

            camera = new THREE.PerspectiveCamera(36, window.innerWidth / window.innerHeight, 0.1, 200);
            camera.position.set(5.4, 2.35, 7.6);

            renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: "high-performance" });
            renderer.setSize(window.innerWidth, window.innerHeight);
            renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
            renderer.shadowMap.enabled = true;
            renderer.shadowMap.type = THREE.PCFSoftShadowMap;
            renderer.toneMapping = THREE.ACESFilmicToneMapping;
            renderer.toneMappingExposure = 1.2;
            container.appendChild(renderer.domElement);

            controls = new THREE.OrbitControls(camera, renderer.domElement);
            controls.enableDamping = true;
            controls.dampingFactor = 0.06;
            controls.minDistance = 4.2;
            controls.maxDistance = 22;
            controls.maxPolarAngle = Math.PI / 2 - 0.04;
            controls.target.set(0, 1.5, 0.2);

            // Éclairage solaire lunaire
            ambientLight = new THREE.AmbientLight(0x64748b, 0.5);
            scene.add(ambientLight);

            keyLight = new THREE.DirectionalLight(0xffffff, 2.4);
            keyLight.position.set(8, 12, 8);
            keyLight.castShadow = true;
            keyLight.shadow.mapSize.width = 2048;
            keyLight.shadow.mapSize.height = 2048;
            keyLight.shadow.camera.left = -10;
            keyLight.shadow.camera.right = 10;
            keyLight.shadow.camera.top = 10;
            keyLight.shadow.camera.bottom = -10;
            scene.add(keyLight);

            rimLight = new THREE.DirectionalLight(0x93c5fd, 1.2);
            rimLight.position.set(-8, 6, -7);
            scene.add(rimLight);

            fillLight = new THREE.DirectionalLight(0x94a3b8, 0.65);
            fillLight.position.set(-4, 3, 6);
            scene.add(fillLight);

            buildEnvironment();
            buildLunarCruiser();
            window.addEventListener('resize', onWindowResize, false);
            setupDevMenu();
        }

        function setupDevMenu() {
            const toggleBtn = document.getElementById('toggle-dev-btn');
            const panel = document.getElementById('dev-panel');
            toggleBtn.addEventListener('click', () => panel.classList.toggle('collapsed'));

            document.getElementById('color-hull').addEventListener('input', e => hullMat.color.set(e.target.value));
            document.getElementById('color-chassis').addEventListener('input', e => chassisMat.color.set(e.target.value));
            document.getElementById('color-visor').addEventListener('input', e => visorMat.color.set(e.target.value));
            document.getElementById('color-bg').addEventListener('input', e => {
                scene.background.set(e.target.value);
                scene.fog.color.set(e.target.value);
                document.body.style.backgroundColor = e.target.value;
            });

            document.getElementById('metalness').addEventListener('input', e => {
                const v = parseFloat(e.target.value);
                document.getElementById('metal-val').innerText = v.toFixed(2);
                hullMat.metalness = v;
            });
            document.getElementById('roughness').addEventListener('input', e => {
                const v = parseFloat(e.target.value);
                document.getElementById('rough-val').innerText = v.toFixed(2);
                hullMat.roughness = v;
            });

            document.getElementById('toggle-terrain').addEventListener('change', e => {
                if (terrainGroup) terrainGroup.visible = e.target.checked;
            });
            document.getElementById('toggle-lights').addEventListener('change', e => {
                config.lightsOn = e.target.checked;
                headlightMat.emissiveIntensity = config.lightsOn ? 3.0 : 0.0;
                headLights.forEach(l => l.intensity = config.lightsOn ? 1.8 : 0.0);
            });
            document.getElementById('wheel-speed').addEventListener('input', e => {
                config.wheelSpeed = parseFloat(e.target.value);
                document.getElementById('wheel-val').innerText = config.wheelSpeed.toFixed(1);
            });

            document.getElementById('light-intensity').addEventListener('input', e => {
                const v = parseFloat(e.target.value);
                document.getElementById('light-val').innerText = v.toFixed(1);
                keyLight.intensity = v;
            });
            document.getElementById('exposure').addEventListener('input', e => {
                const v = parseFloat(e.target.value);
                document.getElementById('exp-val').innerText = v.toFixed(2);
                renderer.toneMappingExposure = v;
            });
            document.getElementById('cam-fov').addEventListener('input', e => {
                const v = parseInt(e.target.value);
                document.getElementById('fov-val').innerText = `${v}°`;
                camera.fov = v;
                camera.updateProjectionMatrix();
            });

            document.getElementById('auto-rotate').addEventListener('change', e => config.autoRotate = e.target.checked);
            document.getElementById('rotate-speed').addEventListener('input', e => {
                config.rotateSpeed = parseFloat(e.target.value);
                document.getElementById('speed-val').innerText = config.rotateSpeed.toFixed(2);
            });
            document.getElementById('wireframe-mode').addEventListener('change', e => {
                config.wireframe = e.target.checked;
                allMeshes.forEach(m => { if (m.material) m.material.wireframe = config.wireframe; });
            });

            document.getElementById('reset-cam-btn').addEventListener('click', () => {
                camera.position.set(5.4, 2.35, 7.6);
                camera.fov = 36;
                camera.updateProjectionMatrix();
                document.getElementById('cam-fov').value = 36;
                document.getElementById('fov-val').innerText = '36°';
                controls.target.set(0, 1.5, 0.2);
                controls.update();
            });
            document.getElementById('reset-colors-btn').addEventListener('click', () => {
                hullMat.color.set('#e2e8f0');
                chassisMat.color.set('#272c35');
                visorMat.color.set('#c8962e');
                scene.background.set('#050608');
                scene.fog.color.set('#050608');
                document.getElementById('color-hull').value = '#e2e8f0';
                document.getElementById('color-chassis').value = '#272c35';
                document.getElementById('color-visor').value = '#c8962e';
                document.getElementById('color-bg').value = '#050608';
            });
        }

        function onWindowResize() {
            camera.aspect = window.innerWidth / window.innerHeight;
            camera.updateProjectionMatrix();
            renderer.setSize(window.innerWidth, window.innerHeight);
        }

        function animate() {
            requestAnimationFrame(animate);

            if (roverGroup && config.autoRotate) {
                roverGroup.rotation.y += 0.004 * config.rotateSpeed;
            }
            if (config.wheelSpeed > 0) {
                wheels.forEach(w => {
                    w.rotation.x += 0.025 * config.wheelSpeed;
                });
            }

            controls.update();
            renderer.render(scene, camera);

            frameCount++;
            const now = performance.now();
            if (now - lastTime >= 1000) {
                const fpsEl = document.getElementById('fps-counter');
                if (fpsEl) fpsEl.innerText = `${frameCount} FPS`;
                frameCount = 0;
                lastTime = now;
            }
        }

        window.onload = function () {
            init();
            animate();
        };
    
function createJaxaDecalTexture(){const c=document.createElement('canvas');c.width=256;c.height=128;const g=c.getContext('2d');g.fillStyle='#ddd';g.fillRect(0,0,256,128);g.fillStyle='#123';g.font='bold 70px sans-serif';g.fillText('BGS',55,90);return new THREE.CanvasTexture(c)}
function createToyotaBadgeTexture(){const c=document.createElement('canvas');c.width=256;c.height=128;const g=c.getContext('2d');g.fillStyle='#ddd';g.fillRect(0,0,256,128);g.fillStyle='#123';g.font='bold 70px sans-serif';g.fillText('BGS',55,90);return new THREE.CanvasTexture(c)}
const _w=createWheel;createWheel=(...a)=>{const r=_w(...a);if(r)r.userData.wheel=1;return r};scene=new THREE.Scene();buildLunarCruiser();return scene.children[scene.children.length-1];};
MODELS.futur=function(THREE,document,window){

        let scene, camera, renderer, controls, roverGroup, terrainGroup;
        let bodyMat, visorMat, tireMat, rimMat, chassisMat, moonMat;
        let keyLight, rimLight, fillLight, ambientLight;
        let wheels = [], allMeshes = [];
        let frameCount = 0, lastTime = performance.now();

        const config = {
            autoRotate: true,
            rotateSpeed: 0.2,
            wheelSpeed: 0,
            wireframe: false
        };

        /**
         * Texture procédurale des sculptures en chevrons des pneus lunaires
         */
        function createTireTreadTexture() {
            const canvas = document.createElement('canvas');
            canvas.width = 512;
            canvas.height = 512;
            const ctx = canvas.getContext('2d');

            // Fond gris clair (pneu lunaire poussiéreux)
            ctx.fillStyle = '#9aa2ab';
            ctx.fillRect(0, 0, 512, 512);

            // Chevrons profonds
            ctx.strokeStyle = '#383e47';
            ctx.lineWidth = 22;
            ctx.lineCap = 'round';
            const rows = 12;
            const step = 512 / rows;

            for (let i = -1; i <= rows; i++) {
                const y = i * step;
                ctx.beginPath();
                ctx.moveTo(0, y + 36);
                ctx.lineTo(256, y);
                ctx.lineTo(512, y + 36);
                ctx.stroke();
            }

            // Micro-grain de poussière lunaire
            for (let i = 0; i < 8000; i++) {
                const v = Math.floor(Math.random() * 50 + 130);
                ctx.fillStyle = `rgba(${v},${v},${v},0.12)`;
                ctx.fillRect(Math.random() * 512, Math.random() * 512, 2, 2);
            }

            const tex = new THREE.CanvasTexture(canvas);
            tex.wrapS = THREE.RepeatWrapping;
            tex.wrapT = THREE.RepeatWrapping;
            tex.repeat.set(1, 2);
            return tex;
        }

        /**
         * Texture de la visière frontale avec la ligne LED blanche et le texte/capteur rouge
         */
        function createVisorTexture() {
            const canvas = document.createElement('canvas');
            canvas.width = 1024;
            canvas.height = 256;
            const ctx = canvas.getContext('2d');

            ctx.fillStyle = '#050608';
            ctx.fillRect(0, 0, 1024, 256);

            // Fine ligne lumineuse horizontale blanche
            ctx.strokeStyle = '#ffffff';
            ctx.lineWidth = 3;
            ctx.shadowColor = '#ffffff';
            ctx.shadowBlur = 10;
            ctx.beginPath();
            ctx.moveTo(220, 128);
            ctx.lineTo(804, 128);
            ctx.stroke();

            // Petit point / icône centrale
            ctx.fillStyle = '#ffffff';
            ctx.beginPath();
            ctx.arc(410, 128, 6, 0, Math.PI * 2);
            ctx.fill();

            // Affichage LED rouge style capteur futuriste
            ctx.shadowColor = '#ef4444';
            ctx.shadowBlur = 12;
            ctx.fillStyle = '#ff3b3b';
            ctx.font = 'bold 20px monospace';
            ctx.fillText('::: 04.88 :::', 460, 134);

            return new THREE.CanvasTexture(canvas);
        }

        /**
         * Texture procédurale du sol régolithe lunaire
         */
        function createLunarGroundTexture() {
            const canvas = document.createElement('canvas');
            canvas.width = 512;
            canvas.height = 512;
            const ctx = canvas.getContext('2d');
            ctx.fillStyle = '#9ca3af';
            ctx.fillRect(0, 0, 512, 512);

            for (let i = 0; i < 20000; i++) {
                const v = Math.floor(Math.random() * 60 + 120);
                ctx.fillStyle = `rgba(${v},${v},${v},0.16)`;
                ctx.fillRect(Math.random() * 512, Math.random() * 512, Math.random() * 3 + 1, Math.random() * 3 + 1);
            }
            const tex = new THREE.CanvasTexture(canvas);
            tex.wrapS = THREE.RepeatWrapping;
            tex.wrapT = THREE.RepeatWrapping;
            tex.repeat.set(8, 8);
            return tex;
        }

        /**
         * Construit une roue lunaire ultra-détaillée (pneu + jante multi-branches chromée)
         */
        function createWheel() {
            const wheelGroup = new THREE.Group();

            // Pneu épais arrondi
            const tireGeo = new THREE.CylinderGeometry(0.76, 0.76, 0.68, 40);
            tireGeo.rotateZ(Math.PI / 2);
            const tire = new THREE.Mesh(tireGeo, tireMat);
            tire.castShadow = true;
            tire.receiveShadow = true;
            wheelGroup.add(tire);
            allMeshes.push(tire);

            // Flancs légèrement biseautés
            [-0.34, 0.34].forEach(sideX => {
                const torus = new THREE.Mesh(new THREE.TorusGeometry(0.62, 0.14, 16, 40), tireMat);
                torus.rotation.y = Math.PI / 2;
                torus.position.x = sideX;
                torus.castShadow = true;
                wheelGroup.add(torus);
                allMeshes.push(torus);
            });

            // Jante intérieure noire
            const innerRim = new THREE.Mesh(new THREE.CylinderGeometry(0.46, 0.46, 0.69, 32), chassisMat);
            innerRim.rotation.z = Math.PI / 2;
            wheelGroup.add(innerRim);
            allMeshes.push(innerRim);

            // Cercle chromé extérieur de la jante
            const outerRimRing = new THREE.Mesh(new THREE.TorusGeometry(0.42, 0.04, 12, 32), rimMat);
            outerRimRing.rotation.y = Math.PI / 2;
            outerRimRing.position.x = 0.33;
            wheelGroup.add(outerRimRing);

            const outerRimRingIn = outerRimRing.clone();
            outerRimRingIn.position.x = -0.33;
            wheelGroup.add(outerRimRingIn);

            // 12 branches chromées radiales
            for (let i = 0; i < 12; i++) {
                const angle = (i * Math.PI * 2) / 12;
                const spoke = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.36, 0.045), rimMat);
                spoke.position.set(0.32, Math.sin(angle) * 0.24, Math.cos(angle) * 0.24);
                spoke.rotation.x = -angle;
                wheelGroup.add(spoke);

                const spokeIn = spoke.clone();
                spokeIn.position.x = -0.32;
                wheelGroup.add(spokeIn);
            }

            // Moyeu central chromé
            const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 0.72, 20), rimMat);
            hub.rotation.z = Math.PI / 2;
            wheelGroup.add(hub);

            return wheelGroup;
        }

        /**
         * Construit le Rover Lunaire Futuriste 3D
         */
        function buildRover() {
            roverGroup = new THREE.Group();

            const tireTex = createTireTreadTexture();

            bodyMat = new THREE.MeshStandardMaterial({
                color: 0xeef2f6, // Blanc nacré futuriste
                metalness: 0.25,
                roughness: 0.18
            });

            visorMat = new THREE.MeshStandardMaterial({
                color: 0x0a0c10, // Noir laqué brillant
                metalness: 0.75,
                roughness: 0.06
            });

            tireMat = new THREE.MeshStandardMaterial({
                color: 0xcfd6de, // Gris clair régolithe
                metalness: 0.05,
                roughness: 0.9,
                bumpMap: tireTex,
                bumpScale: 0.08,
                map: tireTex
            });

            rimMat = new THREE.MeshStandardMaterial({
                color: 0xd1d5db,
                metalness: 0.95,
                roughness: 0.15
            });

            chassisMat = new THREE.MeshStandardMaterial({
                color: 0x16181d,
                metalness: 0.7,
                roughness: 0.45
            });

            const addMesh = (mesh, parent = roverGroup) => {
                mesh.castShadow = true;
                mesh.receiveShadow = true;
                allMeshes.push(mesh);
                parent.add(mesh);
                return mesh;
            };

            // ==========================================
            // 1. COQUE PRINCIPALE OVOÏDE BLANCHE
            // ==========================================
            const bodyGeo = new THREE.SphereGeometry(1.42, 48, 36);
            bodyGeo.scale(0.95, 0.68, 1.38);
            const body = addMesh(new THREE.Mesh(bodyGeo, bodyMat));
            body.position.set(0, 1.15, 0);

            // Toit panoramique noir brillant
            const roofGeo = new THREE.SphereGeometry(1.38, 40, 24, 0, Math.PI * 2, 0, Math.PI * 0.34);
            roofGeo.scale(0.76, 0.66, 1.25);
            const roof = addMesh(new THREE.Mesh(roofGeo, visorMat));
            roof.position.set(0, 1.23, -0.05);

            // Bande visière frontale & latérale noire laquée
            const visorGeo = new THREE.SphereGeometry(1.44, 48, 24, 0, Math.PI * 2, Math.PI * 0.38, Math.PI * 0.24);
            visorGeo.scale(0.96, 0.68, 1.39);
            const visorBand = addMesh(new THREE.Mesh(visorGeo, visorMat));
            visorBand.position.set(0, 1.15, 0);

            // Écran / Ligne LED frontale (face avant)
            const visorDisplayMat = new THREE.MeshBasicMaterial({
                map: createVisorTexture(),
                transparent: true,
                opacity: 0.95
            });
            const frontVisorCurve = new THREE.Mesh(
                new THREE.CylinderGeometry(1.39, 1.39, 0.38, 32, 1, true, -Math.PI * 0.25, Math.PI * 0.5),
                visorDisplayMat
            );
            frontVisorCurve.scale.set(0.96, 1, 1.41);
            frontVisorCurve.position.set(0, 1.14, 0.01);
            roverGroup.add(frontVisorCurve);

            // ==========================================
            // 2. CHÂSSIS, ESSIEUX & SUSPENSIONS
            // ==========================================
            // Essieu avant
            const frontAxle = addMesh(new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 2.7, 20), chassisMat));
            frontAxle.rotation.z = Math.PI / 2;
            frontAxle.position.set(0, 0.72, 1.05);

            // Essieu arrière
            const rearAxle = addMesh(new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 2.7, 20), chassisMat));
            rearAxle.rotation.z = Math.PI / 2;
            rearAxle.position.set(0, 0.72, -1.05);

            // Poutres longitudinales de châssis reliant les essieux
            [-0.55, 0.55].forEach(xPos => {
                const beam = addMesh(new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.16, 2.2), chassisMat));
                beam.position.set(xPos, 0.68, 0);
            });

            // ==========================================
            // 3. LES 4 ROUES LUNAIRES
            // ==========================================
            const wheelPositions = [
                [-1.42, 0.76, 1.05],  // Avant Gauche
                [1.42, 0.76, 1.05],   // Avant Droit
                [-1.42, 0.76, -1.05], // Arrière Gauche
                [1.42, 0.76, -1.05]   // Arrière Droit
            ];

            wheelPositions.forEach(([wx, wy, wz]) => {
                const w = createWheel();
                w.position.set(wx, wy, wz);
                roverGroup.add(w);
                wheels.push(w);
            });

            scene.add(roverGroup);
        }

        /**
         * Construit le sol lunaire, les étoiles et la Lune en croissant
         */
        function buildEnvironment() {
            terrainGroup = new THREE.Group();

            // Sol lunaire vallonné (Plane déformé)
            const groundGeo = new THREE.PlaneGeometry(60, 60, 80, 80);
            groundGeo.rotateX(-Math.PI / 2);
            const pos = groundGeo.attributes.position;
            for (let i = 0; i < pos.count; i++) {
                const x = pos.getX(i);
                const z = pos.getZ(i);
                const dist = Math.sqrt(x * x + z * z);
                // Plat sous le rover, vallonné autour
                let y = 0;
                if (dist > 3.0) {
                    y = (Math.sin(x * 0.25) * Math.cos(z * 0.25) * 0.65) +
                        (Math.sin(x * 0.8 + z * 0.6) * 0.12) +
                        Math.max(0, (dist - 12) * 0.12);
                }
                pos.setY(i, y);
            }
            groundGeo.computeVertexNormals();

            const groundMat = new THREE.MeshStandardMaterial({
                color: 0xc2c8d0,
                map: createLunarGroundTexture(),
                roughness: 0.96,
                metalness: 0.02
            });
            const ground = new THREE.Mesh(groundGeo, groundMat);
            ground.receiveShadow = true;
            terrainGroup.add(ground);

            // Quelques rochers lunaires dispersés
            for (let i = 0; i < 28; i++) {
                const angle = Math.random() * Math.PI * 2;
                const radius = 5.5 + Math.random() * 14;
                const rGeo = new THREE.DodecahedronGeometry(0.15 + Math.random() * 0.35, 1);
                rGeo.scale(1.2, 0.6, 1.0);
                const rock = new THREE.Mesh(rGeo, groundMat);
                rock.position.set(Math.cos(angle) * radius, 0.05, Math.sin(angle) * radius);
                rock.rotation.set(Math.random(), Math.random(), Math.random());
                rock.castShadow = true;
                rock.receiveShadow = true;
                terrainGroup.add(rock);
            }

            // Étoiles dans le ciel noir
            const starGeo = new THREE.BufferGeometry();
            const starCoords = [];
            for (let i = 0; i < 900; i++) {
                starCoords.push(
                    (Math.random() - 0.5) * 140,
                    8 + Math.random() * 60,
                    (Math.random() - 0.5) * 140
                );
            }
            starGeo.setAttribute('position', new THREE.Float32BufferAttribute(starCoords, 3));
            const stars = new THREE.Points(starGeo, new THREE.PointsMaterial({ color: 0xffffff, size: 0.18, transparent: true, opacity: 0.85 }));
            terrainGroup.add(stars);

            // Planète / Lune au loin en croissant
            moonMat = new THREE.MeshStandardMaterial({ color: 0xd1d5db, roughness: 0.9 });
            const moon = new THREE.Mesh(new THREE.SphereGeometry(2.6, 32, 32), moonMat);
            moon.position.set(-14, 12, -26);
            terrainGroup.add(moon);

            scene.add(terrainGroup);
        }

        function init() {
            const container = document.getElementById('canvas-container');

            scene = new THREE.Scene();
            scene.background = new THREE.Color(0x06070a);
            scene.fog = new THREE.FogExp2(0x06070a, 0.018);

            camera = new THREE.PerspectiveCamera(36, window.innerWidth / window.innerHeight, 0.1, 200);
            camera.position.set(3.8, 1.55, 5.4);

            renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: "high-performance" });
            renderer.setSize(window.innerWidth, window.innerHeight);
            renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
            renderer.shadowMap.enabled = true;
            renderer.shadowMap.type = THREE.PCFSoftShadowMap;
            renderer.toneMapping = THREE.ACESFilmicToneMapping;
            renderer.toneMappingExposure = 1.15;
            container.appendChild(renderer.domElement);

            controls = new THREE.OrbitControls(camera, renderer.domElement);
            controls.enableDamping = true;
            controls.dampingFactor = 0.06;
            controls.minDistance = 2.8;
            controls.maxDistance = 16;
            controls.maxPolarAngle = Math.PI / 2 - 0.04;
            controls.target.set(0, 0.95, 0);

            // Éclairage solaire lunaire contrasté
            ambientLight = new THREE.AmbientLight(0x64748b, 0.45);
            scene.add(ambientLight);

            keyLight = new THREE.DirectionalLight(0xffffff, 2.6);
            keyLight.position.set(8, 10, 6);
            keyLight.castShadow = true;
            keyLight.shadow.mapSize.width = 2048;
            keyLight.shadow.mapSize.height = 2048;
            keyLight.shadow.camera.near = 1;
            keyLight.shadow.camera.far = 35;
            keyLight.shadow.camera.left = -8;
            keyLight.shadow.camera.right = 8;
            keyLight.shadow.camera.top = 8;
            keyLight.shadow.camera.bottom = -8;
            scene.add(keyLight);

            rimLight = new THREE.DirectionalLight(0x93c5fd, 1.1);
            rimLight.position.set(-7, 5, -6);
            scene.add(rimLight);

            fillLight = new THREE.DirectionalLight(0x94a3b8, 0.6);
            fillLight.position.set(-4, 2, 6);
            scene.add(fillLight);

            buildEnvironment();
            buildRover();
            window.addEventListener('resize', onWindowResize, false);
            setupDevMenu();
        }

        function setupDevMenu() {
            const toggleBtn = document.getElementById('toggle-dev-btn');
            const panel = document.getElementById('dev-panel');
            toggleBtn.addEventListener('click', () => panel.classList.toggle('collapsed'));

            document.getElementById('color-body').addEventListener('input', e => bodyMat.color.set(e.target.value));
            document.getElementById('color-visor').addEventListener('input', e => visorMat.color.set(e.target.value));
            document.getElementById('color-tire').addEventListener('input', e => tireMat.color.set(e.target.value));
            document.getElementById('color-bg').addEventListener('input', e => {
                scene.background.set(e.target.value);
                scene.fog.color.set(e.target.value);
                document.body.style.backgroundColor = e.target.value;
            });

            document.getElementById('metalness').addEventListener('input', e => {
                const v = parseFloat(e.target.value);
                document.getElementById('metal-val').innerText = v.toFixed(2);
                bodyMat.metalness = v;
            });
            document.getElementById('roughness').addEventListener('input', e => {
                const v = parseFloat(e.target.value);
                document.getElementById('rough-val').innerText = v.toFixed(2);
                bodyMat.roughness = v;
            });

            document.getElementById('toggle-terrain').addEventListener('change', e => {
                if (terrainGroup) terrainGroup.visible = e.target.checked;
            });
            document.getElementById('wheel-speed').addEventListener('input', e => {
                config.wheelSpeed = parseFloat(e.target.value);
                document.getElementById('wheel-val').innerText = config.wheelSpeed.toFixed(1);
            });

            document.getElementById('light-intensity').addEventListener('input', e => {
                const v = parseFloat(e.target.value);
                document.getElementById('light-val').innerText = v.toFixed(1);
                keyLight.intensity = v;
            });
            document.getElementById('exposure').addEventListener('input', e => {
                const v = parseFloat(e.target.value);
                document.getElementById('exp-val').innerText = v.toFixed(2);
                renderer.toneMappingExposure = v;
            });
            document.getElementById('cam-fov').addEventListener('input', e => {
                const v = parseInt(e.target.value);
                document.getElementById('fov-val').innerText = `${v}°`;
                camera.fov = v;
                camera.updateProjectionMatrix();
            });

            document.getElementById('auto-rotate').addEventListener('change', e => config.autoRotate = e.target.checked);
            document.getElementById('rotate-speed').addEventListener('input', e => {
                config.rotateSpeed = parseFloat(e.target.value);
                document.getElementById('speed-val').innerText = config.rotateSpeed.toFixed(2);
            });
            document.getElementById('wireframe-mode').addEventListener('change', e => {
                config.wireframe = e.target.checked;
                allMeshes.forEach(m => { if (m.material) m.material.wireframe = config.wireframe; });
            });

            document.getElementById('reset-cam-btn').addEventListener('click', () => {
                camera.position.set(3.8, 1.55, 5.4);
                camera.fov = 36;
                camera.updateProjectionMatrix();
                document.getElementById('cam-fov').value = 36;
                document.getElementById('fov-val').innerText = '36°';
                controls.target.set(0, 0.95, 0);
                controls.update();
            });
            document.getElementById('reset-colors-btn').addEventListener('click', () => {
                bodyMat.color.set('#eef2f6');
                visorMat.color.set('#0a0c10');
                tireMat.color.set('#cfd6de');
                scene.background.set('#06070a');
                scene.fog.color.set('#06070a');
                document.getElementById('color-body').value = '#eef2f6';
                document.getElementById('color-visor').value = '#0a0c10';
                document.getElementById('color-tire').value = '#cfd6de';
                document.getElementById('color-bg').value = '#06070a';
            });
        }

        function onWindowResize() {
            camera.aspect = window.innerWidth / window.innerHeight;
            camera.updateProjectionMatrix();
            renderer.setSize(window.innerWidth, window.innerHeight);
        }

        function animate() {
            requestAnimationFrame(animate);

            if (roverGroup && config.autoRotate) {
                roverGroup.rotation.y += 0.004 * config.rotateSpeed;
            }
            if (config.wheelSpeed > 0) {
                wheels.forEach(w => {
                    w.rotation.x += 0.025 * config.wheelSpeed;
                });
            }

            controls.update();
            renderer.render(scene, camera);

            frameCount++;
            const now = performance.now();
            if (now - lastTime >= 1000) {
                const fpsEl = document.getElementById('fps-counter');
                if (fpsEl) fpsEl.innerText = `${frameCount} FPS`;
                frameCount = 0;
                lastTime = now;
            }
        }

        window.onload = function () {
            init();
            animate();
        };
    
const _w=createWheel;createWheel=(...a)=>{const r=_w(...a);if(r)r.userData.wheel=1;return r};scene=new THREE.Scene();buildRover();return scene.children[scene.children.length-1];};
MODELS.smg=function(THREE,document,window){

        let scene, camera, renderer, controls, smgGroup, chargingHandleGroup, magGroup;
        let bodyMat, suppMat, accMat, polymerMat, chromeMat, glassMat;
        let keyLight, rimLight, fillLight, ambientLight;
        let allMeshes = [];
        let frameCount = 0, lastTime = performance.now();

        const config = {
            autoRotate: true,
            rotateSpeed: 0.25,
            boltOffset: 0,
            magOffset: 0,
            wireframe: false
        };

        /**
         * Texture procédurale métal anodisé usé (rayures subtiles et micro-grain)
         */
        function createAnodizedTexture() {
            const canvas = document.createElement('canvas');
            canvas.width = 512;
            canvas.height = 512;
            const ctx = canvas.getContext('2d');
            ctx.fillStyle = '#808080';
            ctx.fillRect(0, 0, 512, 512);

            for (let i = 0; i < 16000; i++) {
                const v = Math.floor(Math.random() * 35 + 110);
                ctx.fillStyle = `rgba(${v},${v},${v},0.12)`;
                ctx.fillRect(Math.random() * 512, Math.random() * 512, 2, 2);
            }
            for (let i = 0; i < 180; i++) {
                const x = Math.random() * 512;
                const y = Math.random() * 512;
                ctx.strokeStyle = 'rgba(220,225,230,0.09)';
                ctx.lineWidth = Math.random() * 1.2;
                ctx.beginPath();
                ctx.moveTo(x, y);
                ctx.lineTo(x + (Math.random() - 0.5) * 35, y + (Math.random() - 0.5) * 10);
                ctx.stroke();
            }
            const tex = new THREE.CanvasTexture(canvas);
            tex.wrapS = THREE.RepeatWrapping;
            tex.wrapT = THREE.RepeatWrapping;
            return tex;
        }

        /**
         * Texture du réticule holographique rouge (style Vortex Razor UH-1)
         */
        function createHoloReticleTexture() {
            const canvas = document.createElement('canvas');
            canvas.width = 256;
            canvas.height = 256;
            const ctx = canvas.getContext('2d');
            ctx.clearRect(0, 0, 256, 256);

            // Léger reflet rougeâtre de la vitre
            ctx.fillStyle = 'rgba(220, 38, 38, 0.14)';
            ctx.fillRect(0, 0, 256, 256);

            // Réticule holographique
            ctx.strokeStyle = '#ff2a2a';
            ctx.lineWidth = 4;
            ctx.shadowColor = '#ff0000';
            ctx.shadowBlur = 12;

            // Cercle segmenté
            ctx.beginPath();
            ctx.arc(128, 128, 42, 0.25, Math.PI * 0.75);
            ctx.stroke();
            ctx.beginPath();
            ctx.arc(128, 128, 42, Math.PI * 1.25, Math.PI * 1.75);
            ctx.stroke();

            // Point central
            ctx.fillStyle = '#ff4444';
            ctx.beginPath();
            ctx.arc(128, 128, 5, 0, Math.PI * 2);
            ctx.fill();

            return new THREE.CanvasTexture(canvas);
        }

        /**
         * Construit le pistolet-mitrailleur tactique B&T SPC9 SD en 3D
         */
        function buildSMG() {
            smgGroup = new THREE.Group();
            chargingHandleGroup = new THREE.Group();
            magGroup = new THREE.Group();

            const metalTex = createAnodizedTexture();

            bodyMat = new THREE.MeshStandardMaterial({
                color: 0x26292e,
                metalness: 0.78,
                roughness: 0.38,
                bumpMap: metalTex,
                bumpScale: 0.018
            });

            suppMat = new THREE.MeshStandardMaterial({
                color: 0x1f2124,
                metalness: 0.68,
                roughness: 0.48,
                bumpMap: metalTex,
                bumpScale: 0.02
            });

            accMat = new THREE.MeshStandardMaterial({
                color: 0x1a1c20,
                metalness: 0.55,
                roughness: 0.42,
                bumpMap: metalTex,
                bumpScale: 0.015
            });

            polymerMat = new THREE.MeshStandardMaterial({
                color: 0x191b1f,
                metalness: 0.15,
                roughness: 0.76,
                bumpMap: metalTex,
                bumpScale: 0.025
            });

            chromeMat = new THREE.MeshStandardMaterial({
                color: 0x9ca3af,
                metalness: 0.92,
                roughness: 0.22
            });

            glassMat = new THREE.MeshBasicMaterial({
                map: createHoloReticleTexture(),
                transparent: true,
                side: THREE.DoubleSide
            });

            const addMesh = (mesh, parent = smgGroup) => {
                mesh.castShadow = true;
                mesh.receiveShadow = true;
                allMeshes.push(mesh);
                parent.add(mesh);
                return mesh;
            };

            // ==========================================
            // 1. BOÎTIER SUPÉRIEUR (Upper Receiver) & GARDE-MAIN
            // ==========================================
            const upper = addMesh(new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.76, 0.66), bodyMat));
            upper.position.set(0.35, 0.28, 0);

            // Garde-main M-LOK octogonal à l'avant
            const handguard = addMesh(new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.72, 0.64), bodyMat));
            handguard.position.set(-2.3, 0.26, 0);

            // Évents M-LOK latéraux sur le garde-main
            for (let i = 0; i < 4; i++) {
                [-0.325, 0.325].forEach(zSide => {
                    const slotTop = addMesh(new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.11, 0.03), polymerMat));
                    slotTop.position.set(-1.5 - i * 0.56, 0.38, zSide);
                    const slotBot = addMesh(new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.11, 0.03), polymerMat));
                    slotBot.position.set(-1.5 - i * 0.56, 0.14, zSide);
                });
            }

            // Rail Picatinny supérieur continu
            const railTopBase = addMesh(new THREE.Mesh(new THREE.BoxGeometry(5.55, 0.09, 0.36), accMat));
            railTopBase.position.set(-0.8, 0.7, 0);
            for (let i = 0; i < 28; i++) {
                const tooth = addMesh(new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.06, 0.38), accMat));
                tooth.position.set(-3.45 + i * 0.195, 0.76, 0);
            }

            // Rail Picatinny inférieur sous le garde-main
            for (let i = 0; i < 10; i++) {
                const tooth = addMesh(new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.06, 0.36), accMat));
                tooth.position.set(-1.4 - i * 0.2, -0.14, 0);
            }

            // Levier d'armement latéral mobile (gauche)
            smgGroup.add(chargingHandleGroup);
            const chStem = addMesh(new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.14, 0.2), accMat), chargingHandleGroup);
            chStem.position.set(-2.35, 0.52, 0.42);
            const chRear = addMesh(new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.18, 0.5), accMat), chargingHandleGroup);
            chRear.position.set(1.92, 0.56, 0);

            // ==========================================
            // 2. SILENCIEUX INTÉGRÉ (Suppressor)
            // ==========================================
            const suppressor = addMesh(new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.38, 2.8, 32), suppMat));
            suppressor.rotation.z = Math.PI / 2;
            suppressor.position.set(-4.8, 0.26, 0);

            // Embout / bouche du silencieux
            const suppTipRing = addMesh(new THREE.Mesh(new THREE.TorusGeometry(0.32, 0.055, 16, 32), accMat));
            suppTipRing.rotation.y = Math.PI / 2;
            suppTipRing.position.set(-6.19, 0.26, 0);

            const suppBore = addMesh(new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.15, 0.2, 24), new THREE.MeshBasicMaterial({ color: 0x050505 })));
            suppBore.rotation.z = Math.PI / 2;
            suppBore.position.set(-6.14, 0.26, 0);

            const innerBaffle = addMesh(new THREE.Mesh(new THREE.CylinderGeometry(0.19, 0.19, 0.08, 24), chromeMat));
            innerBaffle.rotation.z = Math.PI / 2;
            innerBaffle.position.set(-6.16, 0.26, 0);

            // ==========================================
            // 3. POIGNÉE VERTICALE TACTIQUE (VFG)
            // ==========================================
            const vfgMount = addMesh(new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.2, 0.42), accMat));
            vfgMount.position.set(-2.2, -0.22, 0);

            const vfgBody = addMesh(new THREE.Mesh(new THREE.CylinderGeometry(0.21, 0.19, 1.05, 24), polymerMat));
            vfgBody.position.set(-2.2, -0.82, 0);

            const vfgCap = addMesh(new THREE.Mesh(new THREE.CylinderGeometry(0.23, 0.22, 0.16, 24), accMat));
            vfgCap.position.set(-2.2, -1.32, 0);

            // ==========================================
            // 4. BOÎTIER INFÉRIEUR (Lower) & POIGNÉE PISTOLET
            // ==========================================
            const lower = addMesh(new THREE.Mesh(new THREE.BoxGeometry(2.65, 0.72, 0.56), bodyMat));
            lower.position.set(0.45, -0.44, 0);

            // Puits de chargeur (Magwell)
            const magwell = addMesh(new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.72, 0.58), bodyMat));
            magwell.position.set(-0.35, -0.52, 0);

            // Pontet et détente
            const triggerGuard = addMesh(new THREE.Mesh(new THREE.BoxGeometry(0.8, 0.08, 0.26), bodyMat));
            triggerGuard.position.set(0.48, -0.82, 0);

            const trigger = addMesh(new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.34, 0.14), accMat));
            trigger.position.set(0.55, -0.62, 0);
            trigger.rotation.z = -0.22;

            // Sélecteur de tir (gauche/droite)
            [-0.3, 0.3].forEach(zSide => {
                const selector = addMesh(new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.09, 0.06), accMat));
                selector.position.set(1.12, -0.35, zSide);
                selector.rotation.z = -0.4;
            });

            // Poignée pistolet ergonomique striée
            const grip = addMesh(new THREE.Mesh(new THREE.BoxGeometry(0.56, 1.38, 0.44), polymerMat));
            grip.position.set(1.38, -1.25, 0);
            grip.rotation.z = 0.34;

            for (let i = 0; i < 10; i++) {
                const ridge = addMesh(new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.035, 0.46), accMat));
                ridge.position.set(1.25 + i * 0.04, -0.82 - i * 0.1, 0);
                ridge.rotation.z = 0.34;
            }

            // ==========================================
            // 5. CHARGEUR DROIT 9mm (Magazine) - Mobile
            // ==========================================
            smgGroup.add(magGroup);
            const magBody = addMesh(new THREE.Mesh(new THREE.BoxGeometry(0.62, 2.35, 0.4), polymerMat), magGroup);
            magBody.position.set(-0.35, -1.85, 0);

            // Fenêtres / nervures sur le chargeur
            for (let i = 0; i < 4; i++) {
                const rib = addMesh(new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.34, 0.43), accMat), magGroup);
                rib.position.set(-0.35, -1.2 - i * 0.45, 0);
            }

            // ==========================================
            // 6. CROSSE TÉLESCOPIQUE
            // ==========================================
            const bufferTube = addMesh(new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 1.4, 24), bodyMat));
            bufferTube.rotation.z = Math.PI / 2;
            bufferTube.position.set(2.6, 0.32, 0);

            const stockBody = addMesh(new THREE.Mesh(new THREE.BoxGeometry(1.55, 0.52, 0.44), polymerMat));
            stockBody.position.set(3.2, 0.22, 0);

            const buttpad = addMesh(new THREE.Mesh(new THREE.BoxGeometry(0.26, 1.42, 0.48), polymerMat));
            buttpad.position.set(3.88, -0.18, 0);

            // Tige de renfort inférieure de la crosse
            const stockBar = addMesh(new THREE.Mesh(new THREE.BoxGeometry(1.3, 0.14, 0.36), accMat));
            stockBar.position.set(3.2, -0.35, 0);
            stockBar.rotation.z = -0.25;

            // ==========================================
            // 7. VISEUR HOLOGRAPHIQUE (Vortex Razor UH-1)
            // ==========================================
            const opticGroup = new THREE.Group();
            opticGroup.position.set(0.15, 1.15, 0);
            smgGroup.add(opticGroup);

            // Base de montage Picatinny
            const opticBase = addMesh(new THREE.Mesh(new THREE.BoxGeometry(1.65, 0.18, 0.66), accMat), opticGroup);
            opticBase.position.set(0, -0.28, 0);

            // Capot anguleux gauche / droite
            const hoodTop = addMesh(new THREE.Mesh(new THREE.BoxGeometry(1.35, 0.14, 0.72), accMat), opticGroup);
            hoodTop.position.set(0.08, 0.55, 0);

            [-0.32, 0.32].forEach(zSide => {
                const hoodSide = addMesh(new THREE.Mesh(new THREE.BoxGeometry(1.38, 0.85, 0.12), accMat), opticGroup);
                hoodSide.position.set(0.08, 0.18, zSide);
            });

            // Vitre holographique teintée rouge avec réticule lumineux
            const holoGlass = new THREE.Mesh(new THREE.PlaneGeometry(0.54, 0.68), glassMat);
            holoGlass.rotation.y = Math.PI / 2;
            holoGlass.position.set(0.25, 0.18, 0);
            opticGroup.add(holoGlass);

            // Boutons / molettes latérales du viseur
            const knob = addMesh(new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 0.08, 16), chromeMat), opticGroup);
            knob.rotation.x = Math.PI / 2;
            knob.position.set(0.05, 0.12, 0.38);

            // Centrage global
            smgGroup.position.set(0.75, 0.15, 0);
            scene.add(smgGroup);
        }

        function init() {
            const container = document.getElementById('canvas-container');

            scene = new THREE.Scene();
            scene.background = new THREE.Color(0x121316);

            camera = new THREE.PerspectiveCamera(34, window.innerWidth / window.innerHeight, 0.1, 100);
            camera.position.set(-5.8, 1.9, 6.8);

            renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: "high-performance" });
            renderer.setSize(window.innerWidth, window.innerHeight);
            renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
            renderer.shadowMap.enabled = true;
            renderer.shadowMap.type = THREE.PCFSoftShadowMap;
            renderer.toneMapping = THREE.ACESFilmicToneMapping;
            renderer.toneMappingExposure = 1.2;
            container.appendChild(renderer.domElement);

            controls = new THREE.OrbitControls(camera, renderer.domElement);
            controls.enableDamping = true;
            controls.dampingFactor = 0.06;
            controls.minDistance = 3.5;
            controls.maxDistance = 20;
            controls.target.set(-0.2, 0.05, 0);

            // Éclairage Studio 3 points
            ambientLight = new THREE.AmbientLight(0x9aa4b2, 0.55);
            scene.add(ambientLight);

            keyLight = new THREE.DirectionalLight(0xffffff, 2.2);
            keyLight.position.set(-6, 9, 7);
            keyLight.castShadow = true;
            scene.add(keyLight);

            rimLight = new THREE.DirectionalLight(0xe2e8f0, 1.5);
            rimLight.position.set(7, 5, -6);
            scene.add(rimLight);

            fillLight = new THREE.DirectionalLight(0x94a3b8, 0.9);
            fillLight.position.set(0, -4, 5);
            scene.add(fillLight);

            buildSMG();
            window.addEventListener('resize', onWindowResize, false);
            setupDevMenu();
        }

        function setupDevMenu() {
            const toggleBtn = document.getElementById('toggle-dev-btn');
            const panel = document.getElementById('dev-panel');
            toggleBtn.addEventListener('click', () => panel.classList.toggle('collapsed'));

            document.getElementById('color-body').addEventListener('input', e => bodyMat.color.set(e.target.value));
            document.getElementById('color-supp').addEventListener('input', e => suppMat.color.set(e.target.value));
            document.getElementById('color-acc').addEventListener('input', e => accMat.color.set(e.target.value));
            document.getElementById('color-bg').addEventListener('input', e => {
                scene.background.set(e.target.value);
                document.body.style.backgroundColor = e.target.value;
            });

            document.getElementById('metalness').addEventListener('input', e => {
                const v = parseFloat(e.target.value);
                document.getElementById('metal-val').innerText = v.toFixed(2);
                bodyMat.metalness = v;
                suppMat.metalness = Math.max(0, v - 0.1);
                accMat.metalness = Math.max(0, v - 0.2);
            });
            document.getElementById('roughness').addEventListener('input', e => {
                const v = parseFloat(e.target.value);
                document.getElementById('rough-val').innerText = v.toFixed(2);
                bodyMat.roughness = v;
                suppMat.roughness = Math.min(1, v + 0.1);
            });

            document.getElementById('bolt-rack').addEventListener('input', e => {
                config.boltOffset = parseFloat(e.target.value);
                document.getElementById('bolt-val').innerText = `${Math.round(config.boltOffset * 100)}%`;
            });
            document.getElementById('mag-drop').addEventListener('input', e => {
                config.magOffset = parseFloat(e.target.value);
                document.getElementById('mag-val').innerText = `${Math.round(config.magOffset * 100)}%`;
            });

            document.getElementById('light-intensity').addEventListener('input', e => {
                const v = parseFloat(e.target.value);
                document.getElementById('light-val').innerText = v.toFixed(1);
                keyLight.intensity = v;
                rimLight.intensity = v * 0.68;
            });
            document.getElementById('exposure').addEventListener('input', e => {
                const v = parseFloat(e.target.value);
                document.getElementById('exp-val').innerText = v.toFixed(2);
                renderer.toneMappingExposure = v;
            });
            document.getElementById('cam-fov').addEventListener('input', e => {
                const v = parseInt(e.target.value);
                document.getElementById('fov-val').innerText = `${v}°`;
                camera.fov = v;
                camera.updateProjectionMatrix();
            });

            document.getElementById('auto-rotate').addEventListener('change', e => config.autoRotate = e.target.checked);
            document.getElementById('rotate-speed').addEventListener('input', e => {
                config.rotateSpeed = parseFloat(e.target.value);
                document.getElementById('speed-val').innerText = config.rotateSpeed.toFixed(2);
            });
            document.getElementById('wireframe-mode').addEventListener('change', e => {
                config.wireframe = e.target.checked;
                allMeshes.forEach(m => { if (m.material) m.material.wireframe = config.wireframe; });
            });

            document.getElementById('reset-cam-btn').addEventListener('click', () => {
                camera.position.set(-5.8, 1.9, 6.8);
                camera.fov = 34;
                camera.updateProjectionMatrix();
                document.getElementById('cam-fov').value = 34;
                document.getElementById('fov-val').innerText = '34°';
                controls.target.set(-0.2, 0.05, 0);
                controls.update();
            });
            document.getElementById('reset-colors-btn').addEventListener('click', () => {
                bodyMat.color.set('#26292e');
                suppMat.color.set('#1f2124');
                accMat.color.set('#1a1c20');
                scene.background.set('#121316');
                document.getElementById('color-body').value = '#26292e';
                document.getElementById('color-supp').value = '#1f2124';
                document.getElementById('color-acc').value = '#1a1c20';
                document.getElementById('color-bg').value = '#121316';
            });
        }

        function onWindowResize() {
            camera.aspect = window.innerWidth / window.innerHeight;
            camera.updateProjectionMatrix();
            renderer.setSize(window.innerWidth, window.innerHeight);
        }

        function animate() {
            requestAnimationFrame(animate);

            if (smgGroup && config.autoRotate) {
                smgGroup.rotation.y += 0.005 * config.rotateSpeed;
            }
            if (chargingHandleGroup) {
                chargingHandleGroup.position.x = config.boltOffset * 0.9;
            }
            if (magGroup) {
                magGroup.position.y = -config.magOffset * 1.4;
            }

            controls.update();
            renderer.render(scene, camera);

            frameCount++;
            const now = performance.now();
            if (now - lastTime >= 1000) {
                const fpsEl = document.getElementById('fps-counter');
                if (fpsEl) fpsEl.innerText = `${frameCount} FPS`;
                frameCount = 0;
                lastTime = now;
            }
        }

        window.onload = function () {
            init();
            animate();
        };
    
scene=new THREE.Scene();buildSMG();return scene.children[scene.children.length-1];};
MODELS.pistol=function(THREE,document,window){

        // --- VARIABLES GLOBALES ---
        let scene, camera, renderer, controls, gunGroup, slideGroup;
        let slideMat, frameMat, gripMat, barrelMat, redDotMat;
        let keyLight, rimLight, fillLight, ambientLight;
        let allMeshes = [];
        let clock = new THREE.Clock();
        let frameCount = 0, lastTime = performance.now();

        const config = {
            autoRotate: true,
            rotateSpeed: 0.3,
            slideOffset: 0,
            wireframe: false
        };

        /**
         * Texture procédurale métal brossé/usé pour culasse & carcasse
         */
        function createBrushedMetalTex() {
            const canvas = document.createElement('canvas');
            canvas.width = 512;
            canvas.height = 512;
            const ctx = canvas.getContext('2d');
            ctx.fillStyle = '#808080';
            ctx.fillRect(0, 0, 512, 512);

            for (let i = 0; i < 8000; i++) {
                const x = Math.random() * 512;
                const y = Math.random() * 512;
                const v = Math.floor(Math.random() * 45 + 105);
                ctx.fillStyle = `rgba(${v},${v},${v},0.12)`;
                ctx.fillRect(x, y, Math.random() * 14 + 2, 1);
            }
            for (let i = 0; i < 200; i++) {
                const x = Math.random() * 512;
                const y = Math.random() * 512;
                ctx.strokeStyle = 'rgba(210,215,220,0.08)';
                ctx.lineWidth = Math.random() * 1.2;
                ctx.beginPath();
                ctx.moveTo(x, y);
                ctx.lineTo(x + (Math.random() - 0.5) * 40, y + (Math.random() - 0.5) * 15);
                ctx.stroke();
            }
            const tex = new THREE.CanvasTexture(canvas);
            tex.wrapS = THREE.RepeatWrapping;
            tex.wrapT = THREE.RepeatWrapping;
            return tex;
        }

        /**
         * Texture procédurale de quadrillage fin + étoile en relief pour la poignée
         */
        function createGripTexture() {
            const canvas = document.createElement('canvas');
            canvas.width = 512;
            canvas.height = 512;
            const ctx = canvas.getContext('2d');

            // Fond sombre
            ctx.fillStyle = '#404040';
            ctx.fillRect(0, 0, 512, 512);

            // Quadrillage en losange (Checkering)
            ctx.strokeStyle = '#909090';
            ctx.lineWidth = 2;
            const step = 12;
            for (let i = -512; i < 1024; i += step) {
                ctx.beginPath();
                ctx.moveTo(i, 0);
                ctx.lineTo(i + 512, 512);
                ctx.stroke();

                ctx.beginPath();
                ctx.moveTo(i, 512);
                ctx.lineTo(i + 512, 0);
                ctx.stroke();
            }

            // Cercle central lisse pour l'étoile
            ctx.fillStyle = '#555555';
            ctx.beginPath();
            ctx.arc(256, 230, 88, 0, Math.PI * 2);
            ctx.fill();

            ctx.strokeStyle = '#a0a0a0';
            ctx.lineWidth = 6;
            ctx.beginPath();
            ctx.arc(256, 230, 82, 0, Math.PI * 2);
            ctx.stroke();

            // Étoile à 5 branches (style Makarov/MP-443)
            ctx.fillStyle = '#b5b5b5';
            ctx.beginPath();
            const cx = 256, cy = 230, spikes = 5, outerR = 68, innerR = 26;
            for (let i = 0; i < spikes * 2; i++) {
                const r = i % 2 === 0 ? outerR : innerR;
                const angle = (i * Math.PI) / spikes - Math.PI / 2;
                const px = cx + Math.cos(angle) * r;
                const py = cy + Math.sin(angle) * r;
                if (i === 0) ctx.moveTo(px, py);
                else ctx.lineTo(px, py);
            }
            ctx.closePath();
            ctx.fill();

            return new THREE.CanvasTexture(canvas);
        }

        /**
         * Construit le pistolet 3D ultra-détaillé
         */
        function buildPistol() {
            gunGroup = new THREE.Group();
            slideGroup = new THREE.Group();

            const metalTex = createBrushedMetalTex();
            const gripTex = createGripTexture();

            slideMat = new THREE.MeshStandardMaterial({
                color: 0x2b2f36,
                metalness: 0.85,
                roughness: 0.34,
                bumpMap: metalTex,
                bumpScale: 0.015
            });

            frameMat = new THREE.MeshStandardMaterial({
                color: 0x23262b,
                metalness: 0.65,
                roughness: 0.42,
                bumpMap: metalTex,
                bumpScale: 0.012
            });

            gripMat = new THREE.MeshStandardMaterial({
                color: 0x1e2024,
                metalness: 0.15,
                roughness: 0.78,
                bumpMap: gripTex,
                bumpScale: 0.045
            });

            barrelMat = new THREE.MeshStandardMaterial({
                color: 0xc2c9d1,
                metalness: 0.96,
                roughness: 0.18,
                bumpMap: metalTex,
                bumpScale: 0.01
            });

            redDotMat = new THREE.MeshStandardMaterial({
                color: 0xdc2626,
                emissive: 0x7f1d1d,
                emissiveIntensity: 0.4,
                roughness: 0.3
            });

            const addMesh = (mesh, parent = gunGroup) => {
                mesh.castShadow = true;
                mesh.receiveShadow = true;
                allMeshes.push(mesh);
                parent.add(mesh);
                return mesh;
            };

            // ==========================================
            // 1. CULASSE (Slide) - Groupe mobile
            // ==========================================
            gunGroup.add(slideGroup);

            // Profil principal de la culasse (biseauté sur le dessus)
            const slideMain = addMesh(new THREE.Mesh(new THREE.BoxGeometry(4.65, 0.78, 0.88), slideMat), slideGroup);
            slideMain.position.set(0.15, 0.72, 0);

            // Partie supérieure biseautée
            const slideTop = addMesh(new THREE.Mesh(new THREE.CylinderGeometry(0.41, 0.44, 4.63, 4), slideMat), slideGroup);
            slideTop.rotation.z = Math.PI / 2;
            slideTop.rotation.x = Math.PI / 4;
            slideTop.scale.set(0.55, 1, 1.32);
            slideTop.position.set(0.15, 1.04, 0);

            // Fenêtre d'éjection découpée / chambre chromée visible
            const chamber = addMesh(new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 1.15, 24), barrelMat), gunGroup);
            chamber.rotation.z = Math.PI / 2;
            chamber.position.set(0.15, 0.88, 0.12);

            const barrelTube = addMesh(new THREE.Mesh(new THREE.CylinderGeometry(0.19, 0.19, 2.3, 24), barrelMat), gunGroup);
            barrelTube.rotation.z = Math.PI / 2;
            barrelTube.position.set(1.5, 0.85, 0);

            // Bouche du canon (trou noir intérieur)
            const boreHole = addMesh(new THREE.Mesh(new THREE.CylinderGeometry(0.135, 0.135, 0.15, 24), new THREE.MeshBasicMaterial({ color: 0x050505 })), gunGroup);
            boreHole.rotation.z = Math.PI / 2;
            boreHole.position.set(2.58, 0.85, 0);

            // Tige guide du ressort sous le canon
            const recoilRod = addMesh(new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.12, 16), frameMat), gunGroup);
            recoilRod.rotation.z = Math.PI / 2;
            recoilRod.position.set(2.44, 0.36, 0);

            // Stries de préhension inclinées à l'arrière de la culasse (droite & gauche)
            for (let i = 0; i < 11; i++) {
                [-0.445, 0.445].forEach(zSide => {
                    const serration = addMesh(new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.62, 0.04), frameMat), slideGroup);
                    serration.position.set(-1.75 + i * 0.1, 0.72, zSide);
                    serration.rotation.z = 0.08;
                });
            }

            // Mire avant (Front Sight)
            const frontSight = addMesh(new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.18, 0.14), slideMat), slideGroup);
            frontSight.position.set(2.25, 1.24, 0);

            // Hausse arrière (Rear Sight)
            const rearSightL = addMesh(new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.2, 0.14), slideMat), slideGroup);
            rearSightL.position.set(-1.82, 1.25, 0.16);
            const rearSightR = addMesh(new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.2, 0.14), slideMat), slideGroup);
            rearSightR.position.set(-1.82, 1.25, -0.16);

            // ==========================================
            // 2. CARCASSE (Frame) & RAIL PICATINNY
            // ==========================================
            const frameMain = addMesh(new THREE.Mesh(new THREE.BoxGeometry(4.55, 0.48, 0.84), frameMat), gunGroup);
            frameMain.position.set(0.08, 0.16, 0);

            // Rail tactique Picatinny sous le canon
            for (let i = 0; i < 4; i++) {
                const slot = addMesh(new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.08, 0.66), frameMat), gunGroup);
                slot.position.set(1.0 + i * 0.36, -0.11, 0);
            }

            // Pontet (Trigger guard)
            const guardBottom = addMesh(new THREE.Mesh(new THREE.BoxGeometry(1.45, 0.12, 0.32), frameMat), gunGroup);
            guardBottom.position.set(0.02, -0.82, 0);
            const guardFront = addMesh(new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.78, 0.32), frameMat), gunGroup);
            guardFront.position.set(0.75, -0.45, 0);
            guardFront.rotation.z = 0.22;

            // Queue de détente (Trigger)
            const trigger = addMesh(new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.06, 0.56, 12), slideMat), gunGroup);
            trigger.position.set(0.02, -0.42, 0);
            trigger.rotation.z = 0.3;
            trigger.scale.set(1.8, 1, 0.6);

            // Chien externe (Hammer) à l'arrière
            const hammer = addMesh(new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.22, 0.22), slideMat), gunGroup);
            hammer.position.set(-2.32, 0.68, 0);
            hammer.rotation.z = -0.35;

            // Levier de sécurité & point rouge (côté gauche & droit)
            [-0.45, 0.45].forEach(zSide => {
                const safety = addMesh(new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.16, 0.09), slideMat), gunGroup);
                safety.position.set(-1.72, 0.42, zSide);
                safety.rotation.z = 0.48;

                const redDot = addMesh(new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.03, 16), redDotMat), gunGroup);
                redDot.rotation.x = Math.PI / 2;
                redDot.position.set(-1.46, 0.58, zSide * 0.96);
            });

            // Arrêtoir de culasse (Slide stop pin)
            const stopPin = addMesh(new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 0.9, 16), slideMat), gunGroup);
            stopPin.rotation.x = Math.PI / 2;
            stopPin.position.set(0.08, 0.18, 0);

            // Bouton d'éjection de chargeur
            const magRelease = addMesh(new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 0.9, 20), frameMat), gunGroup);
            magRelease.rotation.x = Math.PI / 2;
            magRelease.position.set(-0.78, -0.58, 0);

            // ==========================================
            // 3. POIGNÉE TEXTURÉE AVEC ÉTOILE
            // ==========================================
            const gripCore = addMesh(new THREE.Mesh(new THREE.BoxGeometry(1.42, 2.35, 0.86), frameMat), gunGroup);
            gripCore.position.set(-1.42, -1.12, 0);
            gripCore.rotation.z = -0.24;

            // Plaquettes de poignée avec texture étoile + quadrillage
            [-0.44, 0.44].forEach(zSide => {
                const panel = addMesh(new THREE.Mesh(new THREE.BoxGeometry(1.18, 1.98, 0.08), gripMat), gunGroup);
                panel.position.set(-1.42, -1.12, zSide);
                panel.rotation.z = -0.24;
            });

            // Talon du chargeur (Magazine base plate)
            const magBase = addMesh(new THREE.Mesh(new THREE.BoxGeometry(1.52, 0.2, 0.88), frameMat), gunGroup);
            magBase.position.set(-1.72, -2.28, 0);
            magBase.rotation.z = -0.24;

            // Centrage du pistolet
            gunGroup.position.set(0, 0.35, 0);
            scene.add(gunGroup);
        }

        /**
         * Initialise Three.js
         */
        function init() {
            const container = document.getElementById('canvas-container');

            scene = new THREE.Scene();
            scene.background = new THREE.Color(0x0e0f11);

            camera = new THREE.PerspectiveCamera(36, window.innerWidth / window.innerHeight, 0.1, 100);
            camera.position.set(4.5, 1.6, 5.2);

            renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: "high-performance" });
            renderer.setSize(window.innerWidth, window.innerHeight);
            renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
            renderer.shadowMap.enabled = true;
            renderer.shadowMap.type = THREE.PCFSoftShadowMap;
            renderer.toneMapping = THREE.ACESFilmicToneMapping;
            renderer.toneMappingExposure = 1.2;
            container.appendChild(renderer.domElement);

            controls = new THREE.OrbitControls(camera, renderer.domElement);
            controls.enableDamping = true;
            controls.dampingFactor = 0.06;
            controls.minDistance = 2.6;
            controls.maxDistance = 14;
            controls.target.set(-0.2, -0.1, 0);

            // Éclairage Studio 3 points
            ambientLight = new THREE.AmbientLight(0x9aa4b2, 0.5);
            scene.add(ambientLight);

            keyLight = new THREE.DirectionalLight(0xffffff, 2.0);
            keyLight.position.set(5, 8, 6);
            keyLight.castShadow = true;
            scene.add(keyLight);

            rimLight = new THREE.DirectionalLight(0xcbd5e1, 1.4);
            rimLight.position.set(-6, 4, -5);
            scene.add(rimLight);

            fillLight = new THREE.DirectionalLight(0x94a3b8, 0.8);
            fillLight.position.set(0, -4, 4);
            scene.add(fillLight);

            buildPistol();
            window.addEventListener('resize', onWindowResize, false);
            setupDevMenu();
        }

        /**
         * Connecte tous les contrôles du mini menu Dev
         */
        function setupDevMenu() {
            const toggleBtn = document.getElementById('toggle-dev-btn');
            const panel = document.getElementById('dev-panel');
            toggleBtn.addEventListener('click', () => panel.classList.toggle('collapsed'));

            // Couleurs
            document.getElementById('color-slide').addEventListener('input', e => slideMat.color.set(e.target.value));
            document.getElementById('color-frame').addEventListener('input', e => frameMat.color.set(e.target.value));
            document.getElementById('color-grip').addEventListener('input', e => gripMat.color.set(e.target.value));
            document.getElementById('color-bg').addEventListener('input', e => {
                scene.background.set(e.target.value);
                document.body.style.backgroundColor = e.target.value;
            });

            // PBR
            document.getElementById('metalness').addEventListener('input', e => {
                const v = parseFloat(e.target.value);
                document.getElementById('metal-val').innerText = v.toFixed(2);
                slideMat.metalness = v;
                frameMat.metalness = Math.max(0, v - 0.15);
            });
            document.getElementById('roughness').addEventListener('input', e => {
                const v = parseFloat(e.target.value);
                document.getElementById('rough-val').innerText = v.toFixed(2);
                slideMat.roughness = v;
                frameMat.roughness = Math.min(1, v + 0.08);
            });

            // Action Culasse
            document.getElementById('slide-rack').addEventListener('input', e => {
                config.slideOffset = parseFloat(e.target.value);
                document.getElementById('slide-val').innerText = `${Math.round(config.slideOffset * 100)}%`;
            });

            // Éclairage & Caméra
            document.getElementById('light-intensity').addEventListener('input', e => {
                const v = parseFloat(e.target.value);
                document.getElementById('light-val').innerText = v.toFixed(1);
                keyLight.intensity = v;
                rimLight.intensity = v * 0.7;
            });
            document.getElementById('exposure').addEventListener('input', e => {
                const v = parseFloat(e.target.value);
                document.getElementById('exp-val').innerText = v.toFixed(2);
                renderer.toneMappingExposure = v;
            });
            document.getElementById('cam-fov').addEventListener('input', e => {
                const v = parseInt(e.target.value);
                document.getElementById('fov-val').innerText = `${v}°`;
                camera.fov = v;
                camera.updateProjectionMatrix();
            });

            // Options
            document.getElementById('auto-rotate').addEventListener('change', e => config.autoRotate = e.target.checked);
            document.getElementById('rotate-speed').addEventListener('input', e => {
                config.rotateSpeed = parseFloat(e.target.value);
                document.getElementById('speed-val').innerText = config.rotateSpeed.toFixed(1);
            });
            document.getElementById('wireframe-mode').addEventListener('change', e => {
                config.wireframe = e.target.checked;
                allMeshes.forEach(m => { if (m.material) m.material.wireframe = config.wireframe; });
            });

            // Reset
            document.getElementById('reset-cam-btn').addEventListener('click', () => {
                camera.position.set(4.5, 1.6, 5.2);
                camera.fov = 36;
                camera.updateProjectionMatrix();
                document.getElementById('cam-fov').value = 36;
                document.getElementById('fov-val').innerText = '36°';
                controls.target.set(-0.2, -0.1, 0);
                controls.update();
            });
            document.getElementById('reset-colors-btn').addEventListener('click', () => {
                slideMat.color.set('#2b2f36');
                frameMat.color.set('#23262b');
                gripMat.color.set('#1e2024');
                scene.background.set('#0e0f11');
                document.getElementById('color-slide').value = '#2b2f36';
                document.getElementById('color-frame').value = '#23262b';
                document.getElementById('color-grip').value = '#1e2024';
                document.getElementById('color-bg').value = '#0e0f11';
            });
        }

        function onWindowResize() {
            camera.aspect = window.innerWidth / window.innerHeight;
            camera.updateProjectionMatrix();
            renderer.setSize(window.innerWidth, window.innerHeight);
        }

        function animate() {
            requestAnimationFrame(animate);

            if (gunGroup && config.autoRotate) {
                gunGroup.rotation.y += 0.006 * config.rotateSpeed;
            }
            if (slideGroup) {
                slideGroup.position.x = -config.slideOffset * 0.95;
            }

            controls.update();
            renderer.render(scene, camera);

            frameCount++;
            const now = performance.now();
            if (now - lastTime >= 1000) {
                const fpsEl = document.getElementById('fps-counter');
                if (fpsEl) fpsEl.innerText = `${frameCount} FPS`;
                frameCount = 0;
                lastTime = now;
            }
        }

        window.onload = function () {
            init();
            animate();
        };
    
scene=new THREE.Scene();buildPistol();return scene.children[scene.children.length-1];};
MODELS.rifle=function(THREE,document,window){

        let scene, camera, renderer, controls, rifleGroup, boltGroup;
        let fdeMat, scopeMat, darkMat, goldCapMat, metalBarrelMat, lensMat;
        let keyLight, rimLight, fillLight, ambientLight;
        let allMeshes = [];
        let frameCount = 0, lastTime = performance.now();

        const config = {
            autoRotate: true,
            rotateSpeed: 0.25,
            boltProgress: 0,
            wireframe: false
        };

        /**
         * Texture procédurale pour le grain du châssis Cerakote FDE / Métal
         */
        function createCerakoteTexture() {
            const canvas = document.createElement('canvas');
            canvas.width = 512;
            canvas.height = 512;
            const ctx = canvas.getContext('2d');
            ctx.fillStyle = '#808080';
            ctx.fillRect(0, 0, 512, 512);
            for (let i = 0; i < 18000; i++) {
                const v = Math.floor(Math.random() * 30 + 115);
                ctx.fillStyle = `rgba(${v},${v},${v},0.12)`;
                ctx.fillRect(Math.random() * 512, Math.random() * 512, 2, 2);
            }
            const tex = new THREE.CanvasTexture(canvas);
            tex.wrapS = THREE.RepeatWrapping;
            tex.wrapT = THREE.RepeatWrapping;
            return tex;
        }

        /**
         * Texture réticule sur le capuchon/lentille arrière de la lunette
         */
        function createReticleCapTexture() {
            const canvas = document.createElement('canvas');
            canvas.width = 256;
            canvas.height = 256;
            const ctx = canvas.getContext('2d');
            ctx.fillStyle = '#d4d8de';
            ctx.fillRect(0, 0, 256, 256);

            ctx.strokeStyle = '#64748b';
            ctx.lineWidth = 3;
            ctx.beginPath();
            ctx.arc(128, 128, 110, 0, Math.PI * 2);
            ctx.stroke();

            // Croix du réticule
            ctx.strokeStyle = '#475569';
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.moveTo(128, 18); ctx.lineTo(128, 238);
            ctx.moveTo(18, 128); ctx.lineTo(238, 128);
            ctx.stroke();

            // Graduations fines
            for (let i = 48; i <= 208; i += 20) {
                ctx.beginPath();
                ctx.moveTo(i, 122); ctx.lineTo(i, 134);
                ctx.moveTo(122, i); ctx.lineTo(134, i);
                ctx.stroke();
            }
            return new THREE.CanvasTexture(canvas);
        }

        /**
         * Construit le fusil de précision Barrett MRAD en 3D
         */
        function buildRifle() {
            rifleGroup = new THREE.Group();
            boltGroup = new THREE.Group();

            const tex = createCerakoteTexture();

            fdeMat = new THREE.MeshStandardMaterial({
                color: 0xa67c52, // Sable / Flat Dark Earth
                metalness: 0.45,
                roughness: 0.48,
                bumpMap: tex,
                bumpScale: 0.015
            });

            scopeMat = new THREE.MeshStandardMaterial({
                color: 0x4a3728, // Bronze/marron tactique
                metalness: 0.65,
                roughness: 0.36,
                bumpMap: tex,
                bumpScale: 0.012
            });

            darkMat = new THREE.MeshStandardMaterial({
                color: 0x1e2024, // Polymère / acier noir
                metalness: 0.25,
                roughness: 0.68,
                bumpMap: tex,
                bumpScale: 0.02
            });

            metalBarrelMat = new THREE.MeshStandardMaterial({
                color: 0x2a2d34,
                metalness: 0.85,
                roughness: 0.32
            });

            goldCapMat = new THREE.MeshStandardMaterial({
                color: 0xca9a2e, // Capuchons dorés/jaunes
                metalness: 0.35,
                roughness: 0.45
            });

            lensMat = new THREE.MeshStandardMaterial({
                color: 0x111827,
                metalness: 0.9,
                roughness: 0.08
            });

            const addMesh = (mesh, parent = rifleGroup) => {
                mesh.castShadow = true;
                mesh.receiveShadow = true;
                allMeshes.push(mesh);
                parent.add(mesh);
                return mesh;
            };

            // ==========================================
            // 1. BOÎTIER PRINCIPAL (Receiver) & GARDE-MAIN
            // ==========================================
            const receiver = addMesh(new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.72, 0.56), fdeMat));
            receiver.position.set(-0.2, 0.15, 0);

            // Garde-main octogonal/ventilé
            const handguard = addMesh(new THREE.Mesh(new THREE.BoxGeometry(3.6, 0.54, 0.52), fdeMat));
            handguard.position.set(3.1, 0.18, 0);

            // Évents latéraux du garde-main
            for (let i = 0; i < 8; i++) {
                [-0.265, 0.265].forEach(zSide => {
                    const vent = addMesh(new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.12, 0.02), darkMat));
                    vent.position.set(1.75 + i * 0.38, 0.24, zSide);
                });
            }

            // Rail Picatinny supérieur continu
            const railBase = addMesh(new THREE.Mesh(new THREE.BoxGeometry(6.6, 0.09, 0.28), fdeMat));
            railBase.position.set(1.5, 0.52, 0);
            for (let i = 0; i < 36; i++) {
                const tooth = addMesh(new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.06, 0.29), fdeMat));
                tooth.position.set(-1.65 + i * 0.18, 0.58, 0);
            }

            // ==========================================
            // 2. CANON FLUTÉ & FREIN DE BOUCHE
            // ==========================================
            const barrel = addMesh(new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.135, 3.2, 20), fdeMat));
            barrel.rotation.z = Math.PI / 2;
            barrel.position.set(6.0, 0.2, 0);

            // Frein de bouche massif noir
            const muzzleBrake = addMesh(new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.16, 0.65, 16), metalBarrelMat));
            muzzleBrake.rotation.z = Math.PI / 2;
            muzzleBrake.position.set(7.7, 0.2, 0);

            // Fentes du frein de bouche
            for (let i = 0; i < 2; i++) {
                const slot = addMesh(new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.22, 0.36), new THREE.MeshBasicMaterial({ color: 0x050505 })));
                slot.position.set(7.58 + i * 0.22, 0.2, 0);
            }

            // ==========================================
            // 3. CULASSE À VERROU (Bolt-Action) - Mobile
            // ==========================================
            rifleGroup.add(boltGroup);
            const boltBody = addMesh(new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.13, 1.35, 16), metalBarrelMat), boltGroup);
            boltBody.rotation.z = Math.PI / 2;
            boltBody.position.set(-0.2, 0.24, 0.12);

            const boltHandle = addMesh(new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.55, 12), metalBarrelMat), boltGroup);
            boltHandle.position.set(-0.65, 0.04, 0.34);
            boltHandle.rotation.x = 0.5;
            boltHandle.rotation.z = 0.3;

            const boltKnob = addMesh(new THREE.Mesh(new THREE.SphereGeometry(0.12, 16, 16), darkMat), boltGroup);
            boltKnob.position.set(-0.74, -0.18, 0.48);

            // ==========================================
            // 4. POIGNÉE PISTOLET, PONTET & CHARGEUR
            // ==========================================
            // Chargeur noir (Magazine)
            const mag = addMesh(new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.92, 0.4), darkMat));
            mag.position.set(0.45, -0.58, 0);
            mag.rotation.z = 0.1;

            // Poignée pistolet texturée
            const grip = addMesh(new THREE.Mesh(new THREE.BoxGeometry(0.48, 1.32, 0.38), darkMat));
            grip.position.set(-1.35, -0.78, 0);
            grip.rotation.z = -0.32;

            // Pontet et détente
            const guardBottom = addMesh(new THREE.Mesh(new THREE.BoxGeometry(0.88, 0.08, 0.22), fdeMat));
            guardBottom.position.set(-0.65, -0.55, 0);
            const trigger = addMesh(new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.34, 0.09), darkMat));
            trigger.position.set(-0.72, -0.36, 0);
            trigger.rotation.z = 0.25;

            // ==========================================
            // 5. CROSSE SQUELETTE & APPUIE-JOUE
            // ==========================================
            const stockTop = addMesh(new THREE.Mesh(new THREE.BoxGeometry(2.55, 0.26, 0.48), fdeMat));
            stockTop.position.set(-3.05, 0.3, 0);

            const stockBottom = addMesh(new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.22, 0.44), fdeMat));
            stockBottom.position.set(-3.28, -0.72, 0);

            const stockMidStrut = addMesh(new THREE.Mesh(new THREE.BoxGeometry(0.26, 1.05, 0.42), fdeMat));
            stockMidStrut.position.set(-3.1, -0.22, 0);

            const stockRearStrut = addMesh(new THREE.Mesh(new THREE.BoxGeometry(0.32, 1.25, 0.46), fdeMat));
            stockRearStrut.position.set(-4.2, -0.2, 0);

            // Plaque de couche (Buttpad) noire
            const buttpad = addMesh(new THREE.Mesh(new THREE.BoxGeometry(0.32, 1.48, 0.52), darkMat));
            buttpad.position.set(-4.48, -0.2, 0);

            // Appuie-joue réglable noir (Cheek Riser)
            const cheekRiser = addMesh(new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.32, 1.45, 12, 1, false, 0, Math.PI), darkMat));
            cheekRiser.rotation.z = Math.PI / 2;
            cheekRiser.rotation.x = -Math.PI / 2;
            cheekRiser.scale.set(1, 0.85, 0.65);
            cheekRiser.position.set(-3.2, 0.52, 0);

            // ==========================================
            // 6. BIPIED REPLIÉ (Bipod)
            // ==========================================
            const bipodMount = addMesh(new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.22, 0.4), darkMat));
            bipodMount.position.set(4.1, -0.18, 0);

            [-0.22, 0.22].forEach(zSide => {
                const leg = addMesh(new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.08, 1.35, 12), darkMat));
                leg.rotation.z = Math.PI / 2;
                leg.position.set(4.65, -0.34, zSide);

                const foot = addMesh(new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.09, 0.14, 12), darkMat));
                foot.rotation.z = Math.PI / 2;
                foot.position.set(5.32, -0.34, zSide);
            });

            // ==========================================
            // 7. LUNETTE DE PRÉCISION & CAPUCHONS DORÉS
            // ==========================================
            const scopeGroup = new THREE.Group();
            scopeGroup.position.set(0.35, 1.18, 0);
            rifleGroup.add(scopeGroup);

            // Montage double anneaux
            [-0.8, 0.4].forEach(rx => {
                const mount = addMesh(new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.48, 0.46), darkMat), scopeGroup);
                mount.position.set(rx, -0.36, 0);
            });

            // Corps principal de la lunette
            const scopeTube = addMesh(new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 3.0, 24), scopeMat), scopeGroup);
            scopeTube.rotation.z = Math.PI / 2;

            // Oculaire arrière
            const scopeRear = addMesh(new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.28, 0.85, 24), scopeMat), scopeGroup);
            scopeRear.rotation.z = Math.PI / 2;
            scopeRear.position.x = -1.65;

            // Objectif avant évasé
            const scopeFront = addMesh(new THREE.Mesh(new THREE.CylinderGeometry(0.46, 0.25, 1.45, 24), scopeMat), scopeGroup);
            scopeFront.rotation.z = Math.PI / 2;
            scopeFront.position.x = 1.35;

            // Tourelles de réglage (Élévation & Dérive)
            const turretTop = addMesh(new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.24, 0.34, 20), darkMat), scopeGroup);
            turretTop.position.set(-0.2, 0.34, 0);
            const turretSide = addMesh(new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.22, 0.3, 20), darkMat), scopeGroup);
            turretSide.rotation.x = Math.PI / 2;
            turretSide.position.set(-0.2, 0, 0.28);

            // Lentille arrière sombre
            const rearLens = addMesh(new THREE.Mesh(new THREE.CircleGeometry(0.28, 24), lensMat), scopeGroup);
            rearLens.position.x = -2.08;
            rearLens.rotation.y = -Math.PI / 2;

            // Capuchon arrière doré relevé avec réticule (Flip-up Cap)
            const rearCapRing = addMesh(new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.35, 0.08, 24), goldCapMat), scopeGroup);
            rearCapRing.rotation.z = Math.PI / 2;
            rearCapRing.position.set(-2.05, 0.72, 0);

            const reticleFace = addMesh(new THREE.Mesh(
                new THREE.CircleGeometry(0.31, 24),
                new THREE.MeshBasicMaterial({ map: createReticleCapTexture() })
            ), scopeGroup);
            reticleFace.position.set(-2.1, 0.72, 0);
            reticleFace.rotation.y = -Math.PI / 2;

            // Capuchon avant doré relevé
            const frontCap = addMesh(new THREE.Mesh(new THREE.CylinderGeometry(0.47, 0.47, 0.1, 24), goldCapMat), scopeGroup);
            frontCap.rotation.z = 0.2;
            frontCap.position.set(1.95, 0.62, 0);

            // Bagues dorées de finition
            const rearTrim = addMesh(new THREE.Mesh(new THREE.TorusGeometry(0.34, 0.03, 12, 24), goldCapMat), scopeGroup);
            rearTrim.rotation.y = Math.PI / 2;
            rearTrim.position.x = -2.06;

            const frontTrim = addMesh(new THREE.Mesh(new THREE.TorusGeometry(0.46, 0.03, 12, 24), goldCapMat), scopeGroup);
            frontTrim.rotation.y = Math.PI / 2;
            frontTrim.position.x = 2.06;

            // Centrage global
            rifleGroup.position.set(-1.1, 0.1, 0);
            scene.add(rifleGroup);
        }

        function init() {
            const container = document.getElementById('canvas-container');

            scene = new THREE.Scene();
            scene.background = new THREE.Color(0x161618);

            camera = new THREE.PerspectiveCamera(34, window.innerWidth / window.innerHeight, 0.1, 100);
            camera.position.set(-6.5, 1.8, 7.2);

            renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: "high-performance" });
            renderer.setSize(window.innerWidth, window.innerHeight);
            renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
            renderer.shadowMap.enabled = true;
            renderer.shadowMap.type = THREE.PCFSoftShadowMap;
            renderer.toneMapping = THREE.ACESFilmicToneMapping;
            renderer.toneMappingExposure = 1.15;
            container.appendChild(renderer.domElement);

            controls = new THREE.OrbitControls(camera, renderer.domElement);
            controls.enableDamping = true;
            controls.dampingFactor = 0.06;
            controls.minDistance = 4.0;
            controls.maxDistance = 24;
            controls.target.set(0.2, 0.25, 0);

            // Éclairage Studio 3 points
            ambientLight = new THREE.AmbientLight(0x9aa4b2, 0.55);
            scene.add(ambientLight);

            keyLight = new THREE.DirectionalLight(0xfff8ee, 2.2);
            keyLight.position.set(-6, 9, 7);
            keyLight.castShadow = true;
            scene.add(keyLight);

            rimLight = new THREE.DirectionalLight(0xdbeafe, 1.3);
            rimLight.position.set(8, 5, -6);
            scene.add(rimLight);

            fillLight = new THREE.DirectionalLight(0x94a3b8, 0.8);
            fillLight.position.set(0, -4, 5);
            scene.add(fillLight);

            buildRifle();
            window.addEventListener('resize', onWindowResize, false);
            setupDevMenu();
        }

        function setupDevMenu() {
            const toggleBtn = document.getElementById('toggle-dev-btn');
            const panel = document.getElementById('dev-panel');
            toggleBtn.addEventListener('click', () => panel.classList.toggle('collapsed'));

            document.getElementById('color-body').addEventListener('input', e => fdeMat.color.set(e.target.value));
            document.getElementById('color-scope').addEventListener('input', e => scopeMat.color.set(e.target.value));
            document.getElementById('color-black').addEventListener('input', e => darkMat.color.set(e.target.value));
            document.getElementById('color-bg').addEventListener('input', e => {
                scene.background.set(e.target.value);
                document.body.style.backgroundColor = e.target.value;
            });

            document.getElementById('metalness').addEventListener('input', e => {
                const v = parseFloat(e.target.value);
                document.getElementById('metal-val').innerText = v.toFixed(2);
                fdeMat.metalness = v;
                scopeMat.metalness = Math.min(1, v + 0.15);
            });
            document.getElementById('roughness').addEventListener('input', e => {
                const v = parseFloat(e.target.value);
                document.getElementById('rough-val').innerText = v.toFixed(2);
                fdeMat.roughness = v;
                scopeMat.roughness = Math.max(0.05, v - 0.1);
            });

            document.getElementById('bolt-action').addEventListener('input', e => {
                config.boltProgress = parseFloat(e.target.value);
                document.getElementById('bolt-val').innerText = `${Math.round(config.boltProgress * 100)}%`;
            });

            document.getElementById('light-intensity').addEventListener('input', e => {
                const v = parseFloat(e.target.value);
                document.getElementById('light-val').innerText = v.toFixed(1);
                keyLight.intensity = v;
                rimLight.intensity = v * 0.6;
            });
            document.getElementById('exposure').addEventListener('input', e => {
                const v = parseFloat(e.target.value);
                document.getElementById('exp-val').innerText = v.toFixed(2);
                renderer.toneMappingExposure = v;
            });
            document.getElementById('cam-fov').addEventListener('input', e => {
                const v = parseInt(e.target.value);
                document.getElementById('fov-val').innerText = `${v}°`;
                camera.fov = v;
                camera.updateProjectionMatrix();
            });

            document.getElementById('auto-rotate').addEventListener('change', e => config.autoRotate = e.target.checked);
            document.getElementById('rotate-speed').addEventListener('input', e => {
                config.rotateSpeed = parseFloat(e.target.value);
                document.getElementById('speed-val').innerText = config.rotateSpeed.toFixed(2);
            });
            document.getElementById('wireframe-mode').addEventListener('change', e => {
                config.wireframe = e.target.checked;
                allMeshes.forEach(m => { if (m.material) m.material.wireframe = config.wireframe; });
            });

            document.getElementById('reset-cam-btn').addEventListener('click', () => {
                camera.position.set(-6.5, 1.8, 7.2);
                camera.fov = 34;
                camera.updateProjectionMatrix();
                document.getElementById('cam-fov').value = 34;
                document.getElementById('fov-val').innerText = '34°';
                controls.target.set(0.2, 0.25, 0);
                controls.update();
            });
            document.getElementById('reset-colors-btn').addEventListener('click', () => {
                fdeMat.color.set('#a67c52');
                scopeMat.color.set('#4a3728');
                darkMat.color.set('#1e2024');
                scene.background.set('#161618');
                document.getElementById('color-body').value = '#a67c52';
                document.getElementById('color-scope').value = '#4a3728';
                document.getElementById('color-black').value = '#1e2024';
                document.getElementById('color-bg').value = '#161618';
            });
        }

        function onWindowResize() {
            camera.aspect = window.innerWidth / window.innerHeight;
            camera.updateProjectionMatrix();
            renderer.setSize(window.innerWidth, window.innerHeight);
        }

        function animate() {
            requestAnimationFrame(animate);

            if (rifleGroup && config.autoRotate) {
                rifleGroup.rotation.y += 0.005 * config.rotateSpeed;
            }
            if (boltGroup) {
                boltGroup.position.x = -config.boltProgress * 0.9;
                boltGroup.rotation.x = config.boltProgress * 0.45;
            }

            controls.update();
            renderer.render(scene, camera);

            frameCount++;
            const now = performance.now();
            if (now - lastTime >= 1000) {
                const fpsEl = document.getElementById('fps-counter');
                if (fpsEl) fpsEl.innerText = `${frameCount} FPS`;
                frameCount = 0;
                lastTime = now;
            }
        }

        window.onload = function () {
            init();
            animate();
        };
    
scene=new THREE.Scene();buildRifle();return scene.children[scene.children.length-1];};
MODELS.hammer=function(THREE,document,window){

        // --- INITIALISATION & CONFIGURATION ---
        let scene, camera, renderer, controls, hammerGroup;
        let orangeRuneMats = [], blueRuneMats = [], allMeshes = [];
        let dirLight, rimLight, orangeGlowLight, blueGlowLight, ambientLight;
        let clock = new THREE.Clock();
        let frameCount = 0, lastTime = performance.now();

        // Paramètres contrôlés par le menu dev
        const config = {
            autoRotate: true,
            rotateSpeed: 0.4,
            runeIntensity: 2.2,
            lightIntensity: 1.5,
            wireframe: false
        };

        /**
         * Crée une texture procédurale pour le métal usé/rayé (bump/roughness)
         */
        function createMetalTexture() {
            const canvas = document.createElement('canvas');
            canvas.width = 512;
            canvas.height = 512;
            const ctx = canvas.getContext('2d');
            ctx.fillStyle = '#4a4e54';
            ctx.fillRect(0, 0, 512, 512);

            // Bruit granuleux pour l'aspect forgé
            for (let i = 0; i < 15000; i++) {
                const x = Math.random() * 512;
                const y = Math.random() * 512;
                const v = Math.floor(Math.random() * 40 + 50);
                ctx.fillStyle = `rgba(${v},${v+2},${v+5},0.15)`;
                ctx.fillRect(x, y, Math.random() * 3 + 1, Math.random() * 3 + 1);
            }

            // Rayures et entailles de combat
            ctx.strokeStyle = 'rgba(180, 190, 205, 0.25)';
            for (let i = 0; i < 120; i++) {
                ctx.lineWidth = Math.random() * 1.5;
                ctx.beginPath();
                const x = Math.random() * 512;
                const y = Math.random() * 512;
                const len = Math.random() * 40 + 10;
                const angle = Math.random() * Math.PI * 2;
                ctx.moveTo(x, y);
                ctx.lineTo(x + Math.cos(angle) * len, y + Math.sin(angle) * len);
                ctx.stroke();
            }

            const tex = new THREE.CanvasTexture(canvas);
            tex.wrapS = THREE.RepeatWrapping;
            tex.wrapT = THREE.RepeatWrapping;
            return tex;
        }

        /**
         * Crée une texture procédurale pour le cuir du manche
         */
        function createLeatherTexture() {
            const canvas = document.createElement('canvas');
            canvas.width = 256;
            canvas.height = 256;
            const ctx = canvas.getContext('2d');
            ctx.fillStyle = '#4a2e1d';
            ctx.fillRect(0, 0, 256, 256);

            for (let i = 0; i < 6000; i++) {
                const x = Math.random() * 256;
                const y = Math.random() * 256;
                ctx.fillStyle = Math.random() > 0.5 ? 'rgba(30, 15, 5, 0.25)' : 'rgba(110, 70, 45, 0.2)';
                ctx.fillRect(x, y, 2, 2);
            }
            return new THREE.CanvasTexture(canvas);
        }

        /**
         * Génère une texture de rune lumineuse sur fond transparent
         */
        function createRuneTexture(symbolType, colorHex) {
            const canvas = document.createElement('canvas');
            canvas.width = 256;
            canvas.height = 256;
            const ctx = canvas.getContext('2d');
            ctx.clearRect(0, 0, 256, 256);

            ctx.strokeStyle = colorHex;
            ctx.lineWidth = 14;
            ctx.lineCap = 'round';
            ctx.lineJoin = 'round';
            ctx.shadowColor = colorHex;
            ctx.shadowBlur = 22;

            ctx.beginPath();
            if (symbolType === 'center') {
                // Rune centrale orange (style nordique/nain)
                ctx.moveTo(128, 40);
                ctx.lineTo(128, 216);
                ctx.moveTo(85, 85);
                ctx.lineTo(128, 128);
                ctx.lineTo(175, 75);
                ctx.moveTo(128, 40);
                ctx.lineTo(175, 75);
            } else if (symbolType === 'side_blue') {
                // Rune bleue sur le côté (face de frappe)
                ctx.moveTo(110, 45);
                ctx.lineTo(110, 210);
                ctx.moveTo(110, 55);
                ctx.lineTo(165, 100);
                ctx.lineTo(110, 130);
                ctx.moveTo(110, 130);
                ctx.lineTo(165, 165);
                ctx.lineTo(110, 200);
            } else if (symbolType === 'triangle') {
                // Petit triangle bleu
                ctx.lineWidth = 16;
                ctx.moveTo(128, 60);
                ctx.lineTo(196, 185);
                ctx.lineTo(60, 185);
                ctx.closePath();
            } else if (symbolType === 'band_1') {
                // Runes fines verticales sur la bande
                ctx.lineWidth = 12;
                ctx.moveTo(80, 50); ctx.lineTo(80, 200);
                ctx.moveTo(80, 70); ctx.lineTo(115, 95); ctx.lineTo(80, 120);
                ctx.moveTo(155, 50); ctx.lineTo(155, 200);
                ctx.moveTo(155, 65); ctx.lineTo(195, 105); ctx.lineTo(155, 145);
            } else if (symbolType === 'pommel') {
                // Gravure sombre sur le pommeau
                ctx.shadowBlur = 0;
                ctx.lineWidth = 12;
                ctx.moveTo(128, 45); ctx.lineTo(128, 210);
                ctx.moveTo(65, 85); ctx.lineTo(128, 45); ctx.lineTo(190, 85);
                ctx.moveTo(65, 85); ctx.lineTo(65, 165); ctx.lineTo(128, 210);
                ctx.moveTo(190, 85); ctx.lineTo(190, 165); ctx.lineTo(128, 210);
                ctx.moveTo(85, 125); ctx.lineTo(128, 160); ctx.lineTo(170, 125);
            }
            ctx.stroke();

            return new THREE.CanvasTexture(canvas);
        }

        /**
         * Construit le marteau de guerre en 3D fidèle à l'image
         */
        function buildHammer() {
            hammerGroup = new THREE.Group();

            // Matériaux PBR ultra-réalistes
            const metalTex = createMetalTexture();
            const leatherTex = createLeatherTexture();

            const darkSteelMat = new THREE.MeshStandardMaterial({
                color: 0x3b4048,
                metalness: 0.85,
                roughness: 0.38,
                bumpMap: metalTex,
                bumpScale: 0.035
            });

            const lightSteelMat = new THREE.MeshStandardMaterial({
                color: 0x5c6470,
                metalness: 0.9,
                roughness: 0.28,
                bumpMap: metalTex,
                bumpScale: 0.02
            });

            const bronzeGoldMat = new THREE.MeshStandardMaterial({
                color: 0xb68646,
                metalness: 0.88,
                roughness: 0.32,
                bumpMap: metalTex,
                bumpScale: 0.025
            });

            const leatherMat = new THREE.MeshStandardMaterial({
                color: 0x623b26,
                metalness: 0.08,
                roughness: 0.82,
                bumpMap: leatherTex,
                bumpScale: 0.04
            });

            const darkLeatherMat = new THREE.MeshStandardMaterial({
                color: 0x3d2214,
                metalness: 0.1,
                roughness: 0.85,
                bumpMap: leatherTex,
                bumpScale: 0.04
            });

            const orangeGlowMat = new THREE.MeshStandardMaterial({
                color: 0xffaa00,
                emissive: 0xff7700,
                emissiveIntensity: config.runeIntensity,
                transparent: true,
                depthWrite: false
            });
            orangeRuneMats.push(orangeGlowMat);

            const blueGlowMat = new THREE.MeshStandardMaterial({
                color: 0x38bdf8,
                emissive: 0x0ea5e9,
                emissiveIntensity: config.runeIntensity,
                transparent: true,
                depthWrite: false
            });
            blueRuneMats.push(blueGlowMat);

            // Helper pour enregistrer les maillages (pour le mode filaire)
            const addMesh = (mesh, parent = hammerGroup) => {
                mesh.castShadow = true;
                mesh.receiveShadow = true;
                allMeshes.push(mesh);
                parent.add(mesh);
                return mesh;
            };

            // ==========================================
            // 1. TÊTE DU MARTEAU (Centrée à y = 2.0)
            // ==========================================
            const headGroup = new THREE.Group();
            headGroup.position.y = 2.0;
            hammerGroup.add(headGroup);

            // Corps central octogonal/biseauté
            const coreGeo = new THREE.CylinderGeometry(1.18, 1.18, 2.3, 8);
            coreGeo.rotateZ(Math.PI / 2);
            coreGeo.rotateX(Math.PI / 8); // Faces plates alignées
            addMesh(new THREE.Mesh(coreGeo, darkSteelMat), headGroup);

            // Extrémités épaisses de la tête (gauche et droite)
            [-1.75, 1.75].forEach(sideX => {
                const capGeo = new THREE.CylinderGeometry(1.28, 1.15, 1.1, 8);
                capGeo.rotateZ(sideX > 0 ? -Math.PI / 2 : Math.PI / 2);
                capGeo.rotateX(Math.PI / 8);
                const cap = addMesh(new THREE.Mesh(capGeo, lightSteelMat), headGroup);
                cap.position.x = sideX;

                // Bande de bronze/or massive séparant le centre de l'extrémité
                const bandGeo = new THREE.CylinderGeometry(1.36, 1.36, 0.38, 8);
                bandGeo.rotateZ(Math.PI / 2);
                bandGeo.rotateX(Math.PI / 8);
                const band = addMesh(new THREE.Mesh(bandGeo, bronzeGoldMat), headGroup);
                band.position.x = sideX > 0 ? 1.15 : -1.15;

                // Rivets pyramidaux dorés sur la bande
                for (let i = 0; i < 8; i++) {
                    const angle = (i * Math.PI * 2) / 8 + Math.PI / 8;
                    const rivet = addMesh(new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.22, 4), bronzeGoldMat), headGroup);
                    rivet.position.set(
                        sideX > 0 ? 1.15 : -1.15,
                        Math.sin(angle) * 1.32,
                        Math.cos(angle) * 1.32
                    );
                    rivet.lookAt(sideX > 0 ? 1.15 : -1.15, Math.sin(angle) * 2, Math.cos(angle) * 2);
                    rivet.rotateX(Math.PI / 2);
                }

                // Pointes en acier sur les côtés (4 autour de chaque face de frappe)
                const spikeOffsets = [
                    [0.52, 0.45], [0.52, -0.45],
                    [-0.52, 0.45], [-0.52, -0.45]
                ];
                spikeOffsets.forEach(([sy, sz]) => {
                    const spike = addMesh(new THREE.Mesh(new THREE.ConeGeometry(0.15, 0.48, 4), lightSteelMat), headGroup);
                    spike.position.set(sideX > 0 ? 2.38 : -2.38, sy, sz);
                    spike.rotation.z = sideX > 0 ? -Math.PI / 2 : Math.PI / 2;
                });

                // Plaque octogonale bleue sur la face de frappe
                const plateGeo = new THREE.CylinderGeometry(0.75, 0.85, 0.16, 6);
                plateGeo.rotateZ(Math.PI / 2);
                const plate = addMesh(new THREE.Mesh(plateGeo, darkSteelMat), headGroup);
                plate.position.x = sideX > 0 ? 2.32 : -2.32;

                // Rune bleue lumineuse sur chaque face de frappe
                const blueRuneTex = createRuneTexture('side_blue', '#38bdf8');
                const bluePlaneMat = blueGlowMat.clone();
                bluePlaneMat.map = blueRuneTex;
                blueRuneMats.push(bluePlaneMat);

                const runePlane = new THREE.Mesh(new THREE.PlaneGeometry(1.1, 1.35), bluePlaneMat);
                runePlane.position.x = sideX > 0 ? 2.41 : -2.41;
                runePlane.rotation.y = sideX > 0 ? Math.PI / 2 : -Math.PI / 2;
                headGroup.add(runePlane);

                // Runes orange latérales sur les flancs du marteau (avant & arrière)
                [-1, 1].forEach(zDir => {
                    const bandRuneTex = createRuneTexture('band_1', '#ffaa00');
                    const bandRuneMat = orangeGlowMat.clone();
                    bandRuneMat.map = bandRuneTex;
                    orangeRuneMats.push(bandRuneMat);

                    const br = new THREE.Mesh(new THREE.PlaneGeometry(0.6, 0.9), bandRuneMat);
                    br.position.set(sideX > 0 ? 0.78 : -0.78, 0, zDir * 1.12);
                    br.rotation.y = zDir > 0 ? 0 : Math.PI;
                    headGroup.add(br);
                });
            });

            // Ornements centraux avant & arrière (Losange en or + Rune orange + Triangles bleus)
            [-1, 1].forEach(zDir => {
                // Losange doré
                const diamondFrame = addMesh(new THREE.Mesh(new THREE.BoxGeometry(0.95, 1.35, 0.22), bronzeGoldMat), headGroup);
                diamondFrame.position.set(0, 0, zDir * 1.12);
                diamondFrame.rotation.z = Math.PI / 4;
                diamondFrame.scale.set(0.85, 1.0, 1);

                const diamondInner = addMesh(new THREE.Mesh(new THREE.BoxGeometry(0.76, 1.1, 0.26), darkSteelMat), headGroup);
                diamondInner.position.set(0, 0, zDir * 1.13);
                diamondInner.rotation.z = Math.PI / 4;
                diamondInner.scale.set(0.85, 1.0, 1);

                // Rune centrale orange
                const cRuneTex = createRuneTexture('center', '#ffaa00');
                const cRuneMat = orangeGlowMat.clone();
                cRuneMat.map = cRuneTex;
                orangeRuneMats.push(cRuneMat);

                const cRune = new THREE.Mesh(new THREE.PlaneGeometry(0.75, 1.05), cRuneMat);
                cRune.position.set(0, 0, zDir * 1.27);
                cRune.rotation.y = zDir > 0 ? 0 : Math.PI;
                headGroup.add(cRune);

                // Petits triangles bleus de chaque côté du losange
                [-0.78, 0.78].forEach(tx => {
                    const triTex = createRuneTexture('triangle', '#38bdf8');
                    const triMat = blueGlowMat.clone();
                    triMat.map = triTex;
                    blueRuneMats.push(triMat);

                    const tri = new THREE.Mesh(new THREE.PlaneGeometry(0.45, 0.45), triMat);
                    tri.position.set(tx, -0.05, zDir * 1.14);
                    tri.rotation.y = zDir > 0 ? 0 : Math.PI;
                    tri.rotation.z = tx > 0 ? -Math.PI / 2 : Math.PI / 2;
                    headGroup.add(tri);
                });
            });

            // Sommet de la tête (collier supérieur en or)
            const topCap = addMesh(new THREE.Mesh(new THREE.CylinderGeometry(0.65, 0.78, 0.28, 8), bronzeGoldMat), headGroup);
            topCap.position.y = 1.18;

            // ==========================================
            // 2. MANCHE EN CUIR CROISÉ
            // ==========================================
            const handleCollarTop = addMesh(new THREE.Mesh(new THREE.CylinderGeometry(0.58, 0.48, 0.35, 8), bronzeGoldMat), hammerGroup);
            handleCollarTop.position.y = 0.85;

            const handleRingTop = addMesh(new THREE.Mesh(new THREE.CylinderGeometry(0.46, 0.42, 0.25, 16), lightSteelMat), hammerGroup);
            handleRingTop.position.y = 0.55;

            // Corps principal du manche
            const shaft = addMesh(new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.28, 3.6, 16), leatherMat), hammerGroup);
            shaft.position.y = -1.3;

            // Bandes de cuir croisées en relief (effet tressé fidèle à l'image)
            for (let i = 0; i < 10; i++) {
                const yPos = -2.8 + i * 0.33;
                const strap1 = addMesh(new THREE.Mesh(new THREE.TorusGeometry(0.31, 0.055, 8, 24), darkLeatherMat), hammerGroup);
                strap1.position.y = yPos;
                strap1.rotation.x = Math.PI / 2 + 0.35;

                const strap2 = addMesh(new THREE.Mesh(new THREE.TorusGeometry(0.31, 0.055, 8, 24), darkLeatherMat), hammerGroup);
                strap2.position.y = yPos + 0.16;
                strap2.rotation.x = Math.PI / 2 - 0.35;
            }

            const handleRingBottom = addMesh(new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.45, 0.3, 16), lightSteelMat), hammerGroup);
            handleRingBottom.position.y = -3.15;

            // ==========================================
            // 3. POMMEAU GRAVÉ ET POINTE INFÉRIEURE
            // ==========================================
            const pommelGroup = new THREE.Group();
            pommelGroup.position.y = -3.85;
            hammerGroup.add(pommelGroup);

            const pommelBlock = addMesh(new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.58, 0.95, 4), lightSteelMat), pommelGroup);
            pommelBlock.rotation.y = Math.PI / 4;

            // Gravures sur les 4 faces du pommeau
            const pommelTex = createRuneTexture('pommel', '#1a1d24');
            const pommelDecalMat = new THREE.MeshBasicMaterial({ map: pommelTex, transparent: true, opacity: 0.75 });
            for (let i = 0; i < 4; i++) {
                const decal = new THREE.Mesh(new THREE.PlaneGeometry(0.58, 0.65), pommelDecalMat);
                const angle = (i * Math.PI) / 2;
                decal.position.set(Math.sin(angle) * 0.44, 0, Math.cos(angle) * 0.44);
                decal.rotation.y = angle;
                pommelGroup.add(decal);
            }

            // Pointe inférieure en acier
            const pommelSpike = addMesh(new THREE.Mesh(new THREE.ConeGeometry(0.56, 1.15, 4), darkSteelMat), pommelGroup);
            pommelSpike.position.y = -1.04;
            pommelSpike.rotation.x = Math.PI;
            pommelSpike.rotation.y = Math.PI / 4;

            // Centrage global du marteau
            hammerGroup.position.y = 0.6;
            scene.add(hammerGroup);
        }

        /**
         * Initialise la scène Three.js, la caméra, les lumières et le rendu HD
         */
        function init() {
            const container = document.getElementById('canvas-container');

            // Scène
            scene = new THREE.Scene();
            scene.background = new THREE.Color(0x030305);
            scene.fog = new THREE.FogExp2(0x030305, 0.045);

            // Caméra
            camera = new THREE.PerspectiveCamera(40, window.innerWidth / window.innerHeight, 0.1, 100);
            camera.position.set(5.2, 2.4, 7.8);

            // Rendu Haute Définition (Full HD / Retina supporté)
            renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: "high-performance" });
            renderer.setSize(window.innerWidth, window.innerHeight);
            renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
            renderer.shadowMap.enabled = true;
            renderer.shadowMap.type = THREE.PCFSoftShadowMap;
            renderer.toneMapping = THREE.ACESFilmicToneMapping;
            renderer.toneMappingExposure = 1.2;
            container.appendChild(renderer.domElement);

            // Contrôles Orbit (fluides et tactiles)
            controls = new THREE.OrbitControls(camera, renderer.domElement);
            controls.enableDamping = true;
            controls.dampingFactor = 0.06;
            controls.minDistance = 3.5;
            controls.maxDistance = 18;
            controls.target.set(0, 0.4, 0);

            // Éclairage Studio dramatique
            ambientLight = new THREE.AmbientLight(0x8a9ab5, 0.45);
            scene.add(ambientLight);

            dirLight = new THREE.DirectionalLight(0xfff5e6, config.lightIntensity * 1.4);
            dirLight.position.set(6, 10, 8);
            dirLight.castShadow = true;
            dirLight.shadow.mapSize.width = 2048;
            dirLight.shadow.mapSize.height = 2048;
            scene.add(dirLight);

            rimLight = new THREE.DirectionalLight(0x5282c4, config.lightIntensity * 0.9);
            rimLight.position.set(-8, 4, -6);
            scene.add(rimLight);

            // Lumières d'ambiance émanant des runes
            orangeGlowLight = new THREE.PointLight(0xff7700, 1.5, 5);
            orangeGlowLight.position.set(0, 2.6, 2.2);
            scene.add(orangeGlowLight);

            blueGlowLight = new THREE.PointLight(0x0ea5e9, 2.0, 5);
            blueGlowLight.position.set(3.2, 2.6, 0);
            scene.add(blueGlowLight);

            // Construction du marteau
            buildHammer();

            // Gestion du redimensionnement
            window.addEventListener('resize', onWindowResize, false);

            // Liaison du Menu Dev
            setupDevMenu();
        }

        /**
         * Configure les écouteurs du menu développeur
         */
        function setupDevMenu() {
            const toggleBtn = document.getElementById('toggle-dev-btn');
            const panel = document.getElementById('dev-panel');
            const autoRotateEl = document.getElementById('auto-rotate');
            const wireframeEl = document.getElementById('wireframe-mode');
            const runeSlider = document.getElementById('rune-intensity');
            const lightSlider = document.getElementById('light-intensity');
            const speedSlider = document.getElementById('rotate-speed');
            const resetBtn = document.getElementById('reset-cam-btn');

            toggleBtn.addEventListener('click', () => {
                panel.classList.toggle('collapsed');
            });

            autoRotateEl.addEventListener('change', (e) => {
                config.autoRotate = e.target.checked;
            });

            wireframeEl.addEventListener('change', (e) => {
                config.wireframe = e.target.checked;
                allMeshes.forEach(m => {
                    if (m.material) m.material.wireframe = config.wireframe;
                });
            });

            runeSlider.addEventListener('input', (e) => {
                config.runeIntensity = parseFloat(e.target.value);
                document.getElementById('rune-val').innerText = config.runeIntensity.toFixed(1);
                orangeRuneMats.forEach(m => m.emissiveIntensity = config.runeIntensity);
                blueRuneMats.forEach(m => m.emissiveIntensity = config.runeIntensity);
                orangeGlowLight.intensity = config.runeIntensity * 0.7;
                blueGlowLight.intensity = config.runeIntensity * 0.9;
            });

            lightSlider.addEventListener('input', (e) => {
                config.lightIntensity = parseFloat(e.target.value);
                document.getElementById('light-val').innerText = config.lightIntensity.toFixed(1);
                dirLight.intensity = config.lightIntensity * 1.4;
                rimLight.intensity = config.lightIntensity * 0.9;
            });

            speedSlider.addEventListener('input', (e) => {
                config.rotateSpeed = parseFloat(e.target.value);
                document.getElementById('speed-val').innerText = config.rotateSpeed.toFixed(1);
            });

            resetBtn.addEventListener('click', () => {
                camera.position.set(5.2, 2.4, 7.8);
                controls.target.set(0, 0.4, 0);
                controls.update();
            });
        }

        function onWindowResize() {
            camera.aspect = window.innerWidth / window.innerHeight;
            camera.updateProjectionMatrix();
            renderer.setSize(window.innerWidth, window.innerHeight);
        }

        /**
         * Boucle d'animation principale
         */
        function animate() {
            requestAnimationFrame(animate);

            const elapsed = clock.getElapsedTime();

            // Rotation automatique douce et flottement léger
            if (hammerGroup) {
                if (config.autoRotate) {
                    hammerGroup.rotation.y += 0.008 * config.rotateSpeed;
                }
                hammerGroup.position.y = 0.6 + Math.sin(elapsed * 1.5) * 0.08;
            }

            // Respiration lumineuse subtile des runes
            const pulse = 1 + Math.sin(elapsed * 2.5) * 0.12;
            orangeGlowLight.intensity = config.runeIntensity * 0.7 * pulse;
            blueGlowLight.intensity = config.runeIntensity * 0.9 * pulse;

            controls.update();
            renderer.render(scene, camera);

            // Compteur FPS pour le menu Dev
            frameCount++;
            const now = performance.now();
            if (now - lastTime >= 1000) {
                const fpsEl = document.getElementById('fps-counter');
                if (fpsEl) fpsEl.innerText = `${frameCount} FPS`;
                frameCount = 0;
                lastTime = now;
            }
        }

        // Lancement au chargement de la fenêtre
        window.onload = function () {
            init();
            animate();
        };
    
scene=new THREE.Scene();buildHammer();return scene.children[scene.children.length-1];};
