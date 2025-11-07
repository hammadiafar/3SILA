// --- 1. Initialisation dyal L-Game ---
const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');
canvas.width = 1000;
canvas.height = 500;

console.log("L-Game bda. Kan-load-i tssawer...");

// --- L-Asswat (Les Sons) ---
const lionsound = new Audio("lionsound.mp3");
const mielsound = new Audio("mielsound.mp3");
const hit_sound = new Audio("hit_sound.mp3");
const powerup_sound = new Audio("powerup_sound.mp3");
const qelbsound = new Audio("qelbsound.mp3");
const gameover_sound = new Audio("gameover_sound.mp3");

// N-tchekkaw l-erreurs
lionsound.onerror = () => { console.error("!!! ERREUR !!! Ma lqitch l-fichier: lionsound.mp3"); };
mielsound.onerror = () => { console.error("!!! ERREUR !!! Ma lqitch l-fichier: mielsound.mp3"); };
hit_sound.onerror = () => { console.error("!!! ERREUR !!! Ma lqitch l-fichier: hit_sound.mp3"); };
powerup_sound.onerror = () => { console.error("!!! ERREUR !!! Ma lqitch l-fichier: powerup_sound.mp3"); };
qelbsound.onerror = () => { console.error("!!! ERREUR !!! Ma lqitch l-fichier: qelbsound.mp3"); };
gameover_sound.onerror = () => { console.error("!!! ERREUR !!! Ma lqitch l-fichier: gameover_sound.mp3"); };


// --- Fonction dyal L-Priorité ---
function playSound(sound) {
    // L-Priorité: gameover > hit > powerup > qelb > miel > lion
    if (sound === gameover_sound) {
        hit_sound.pause(); hit_sound.currentTime = 0;
        powerup_sound.pause(); powerup_sound.currentTime = 0;
        qelbsound.pause(); qelbsound.currentTime = 0;
        mielsound.pause(); mielsound.currentTime = 0;
        lionsound.pause(); lionsound.currentTime = 0;
    }
    else if (sound === hit_sound) {
        if (!gameover_sound.paused) return;
        powerup_sound.pause(); powerup_sound.currentTime = 0;
        qelbsound.pause(); qelbsound.currentTime = 0;
        mielsound.pause(); mielsound.currentTime = 0;
        lionsound.pause(); lionsound.currentTime = 0;
    } 
    else if (sound === powerup_sound) {
        if (!gameover_sound.paused || !hit_sound.paused) return; 
        qelbsound.pause(); qelbsound.currentTime = 0;
        mielsound.pause(); mielsound.currentTime = 0;
        lionsound.pause(); lionsound.currentTime = 0;
    } 
    else if (sound === qelbsound) {
        if (!gameover_sound.paused || !hit_sound.paused || !powerup_sound.paused) return;
        mielsound.pause(); mielsound.currentTime = 0;
        lionsound.pause(); lionsound.currentTime = 0;
    } 
    else if (sound === mielsound) {
        if (!gameover_sound.paused || !hit_sound.paused || !powerup_sound.paused || !qelbsound.paused) return;
        lionsound.pause(); lionsound.currentTime = 0;
    } 
    else if (sound === lionsound) {
        if (!gameover_sound.paused || !hit_sound.paused || !powerup_sound.paused || !qelbsound.paused || !mielsound.paused) {
            return;
        }
    }
    sound.pause();
    sound.currentTime = 0;
    sound.play();
}
// --- Fin dyal L-Fonction ---

// --- 2. L-Alwan o L-Paramètres (Constants) ---
const GROUND_COLOR = '#505050';
const WHITE = '#FFFFFF';
const RED = '#C80000';
const GOLD = '#FFD700';

const gravity = 0.7;
const jump_power = -14;
const ground_height = canvas.height - 50;
const sbe3_size = 70;
const miel_size = 40;
const vautour_size = 60;
const cigar_size = 40;
const qelb_size = 35;
const STARTING_LIVES = 3;

// --- 3. TÉLCHARGER KOLCHI TSSAWER (JS Version) ---
let images = {};
let files_to_load = [
    "3sila.png", "lion.png", "miel.png", 
    "cigar.png", "vautour.png", "qelb.png"
];
let files_loaded = 0;

function loadImages() {
    files_to_load.forEach(filename => {
        let key = filename.split('.')[0];
        let img = new Image();
        img.src = filename;
        img.onload = () => {
            files_loaded++;
            console.log(`Lqit tsswira: ${filename}`);
            if (files_loaded === files_to_load.length) {
                console.log("Kolchi tssawer mojodin! L-game ghadi ybda.");
                resetGame();
                gameLoop();
            }
        };
        img.onerror = () => {
            console.error(`!!! ERREUR !!! Ma lqitch l-fichier: ${filename}`);
        };
        images[key] = img;
    });
}

// --- 4. Variables dyal L-Game ---
let sila = {};
let player_y_vitesse = 0;
let on_ground = true;
let game_over = false;
let score = 0;
let hi_score = 0;
let game_scroll_speed_initial = 4;
let game_scroll_speed = game_scroll_speed_initial;
let game_objects = [];
let last_mod_time = 0;
let mod_interval = 5000;
let mod_count = 0;
let is_invincible_power = false;
let invincible_power_end_time = 0;
let is_invincible_hit = false;
let invincible_hit_end_time = 0;
let sila_lives = STARTING_LIVES;
let next_cigar_score = 500;
let next_qelb_score = 1000;

// --- 5. L-Contrôles (Input - Mobile + PC) ---
function handleGameInput(e) {
    if(e) e.preventDefault(); 
    if (game_over) {
        if (score > hi_score) hi_score = Math.floor(score);
        resetGame();
    } else if (on_ground) {
        player_y_vitesse = jump_power;
        on_ground = false;
    }
}
canvas.addEventListener('touchstart', handleGameInput, { passive: false });
canvas.addEventListener('mousedown', handleGameInput, { passive: false });
document.addEventListener('keydown', (e) => {
    if (e.code === 'Space') {
        if (on_ground && !game_over) {
            player_y_vitesse = jump_power;
            on_ground = false;
        }
    }
    if (e.code === 'KeyR' && game_over) {
         if (score > hi_score) hi_score = Math.floor(score);
         resetGame();
    }
});

// --- 6. Initialisation dyal L-Game (Reset) ---
function resetGame() {
    sila = { x: 100, y: ground_height - 70, width: 70, height: 70 };
    player_y_vitesse = 0;
    on_ground = true;
    game_over = false;
    score = 0;
    game_objects = [];
    game_scroll_speed = game_scroll_speed_initial;
    last_mod_time = Date.now();
    mod_count = 0;
    is_invincible_power = false;
    invincible_power_end_time = 0;
    is_invincible_hit = false;
    invincible_hit_end_time = 0;
    sila_lives = STARTING_LIVES;
    game_objects.push(createObstacle('sbe3'));
    game_objects.push(createObstacle('miel'));
    next_cigar_score = 500;
    next_qelb_score = 1000;
    
    // Nwaqfo s-sot dyal Game Over ila 3awedna
    gameover_sound.pause();
    gameover_sound.currentTime = 0;
}

// --- 7. Fonction dyal L-Création ---
function createObstacle(type) {
    let x_pos = canvas.width + Math.floor(Math.random() * 150) + 50;
    
    if (type === "sbe3") {
        return { type: "sbe3", x: x_pos, y: ground_height - sbe3_size, width: sbe3_size, height: sbe3_size };
    } else if (type === "miel") {
        let y_pos = Math.random() < 0.5 ? ground_height - miel_size : ground_height - miel_size - 80;
        return { type: "miel", x: x_pos, y: y_pos, width: miel_size, height: miel_size };
    } else if (type === "vautour") {
        return { type: "vautour", x: x_pos, y: ground_height - 150, width: vautour_size, height: vautour_size };
    } else if (type === "cigar") {
        return { type: "cigar", x: x_pos, y: ground_height - cigar_size, width: cigar_size, height: cigar_size };
    } else if (type === "qelb") {
        return { type: "qelb", x: x_pos, y: ground_height - qelb_size, width: qelb_size, height: qelb_size };
    }
}

// --- 8. L-BOUCLE PRINCIPALE (Game Loop) ---
function gameLoop() {
    if (!game_over) {
        updateGame();
    }
    drawGame();
    requestAnimationFrame(gameLoop);
}

// --- 9. L-Logique dyal L-Game (Update) ---
function updateGame() {
    let now = Date.now();
    score += 0.02;
    
    if (is_invincible_power && now > invincible_power_end_time) is_invincible_power = false;
    if (is_invincible_hit && now > invincible_hit_end_time) is_invincible_hit = false;

    player_y_vitesse += gravity;
    sila.y += player_y_vitesse;

    if (sila.y + sila.height >= ground_height) {
        sila.y = ground_height - sila.height;
        player_y_vitesse = 0;
        on_ground = true;
    }
    
    for (let i = game_objects.length - 1; i >= 0; i--) {
        let obj = game_objects[i];
        obj.x -= game_scroll_speed;
        if (obj.x + obj.width < 0) {
            game_objects.splice(i, 1);
            if (obj.type === 'sbe3' || obj.type === 'vautour') score += 1;
        }
    }

    if (Math.random() < 0.01) {
        if (game_objects.length === 0 || game_objects[game_objects.length - 1].x < canvas.width - 200) {
            let obj_type = Math.random() < 0.6 ? "sbe3" : (Math.random() < 0.8 ? "miel" : "vautour");
            game_objects.push(createObstacle(obj_type));
        }
    }
    
    if (score >= next_cigar_score && !is_invincible_power) {
        game_objects.push(createObstacle("cigar"));
        next_cigar_score += 500;
    }
    
    if (score >= next_qelb_score && sila_lives < STARTING_LIVES) {
        game_objects.push(createObstacle("qelb"));
        next_qelb_score += 1000;
    }

    // L-Logique dyal L-Combat
    for (let i = game_objects.length - 1; i >= 0; i--) {
        let obj = game_objects[i];
        if (sila.x < obj.x + obj.width &&
            sila.x + sila.width > obj.x &&
            sila.y < obj.y + obj.height &&
            sila.y + sila.height > obj.y) {
            
            if (obj.type === 'miel') {
                game_objects.splice(i, 1); 
                score += 10;
                playSound(mielsound);
            } 
            else if (obj.type === 'cigar') {
                game_objects.splice(i, 1); 
                score += 5;
                is_invincible_power = true;
                invincible_power_end_time = now + 7000;
                playSound(powerup_sound);
            } 
            else if (obj.type === 'qelb') {
                game_objects.splice(i, 1);
                if (sila_lives < STARTING_LIVES) { sila_lives++; score += 20; }
                else { score += 100; }
                playSound(qelbsound);
            } 
            else if (obj.type === 'sbe3' || obj.type === 'vautour') {
                if (is_invincible_power) {
                    game_objects.splice(i, 1); 
                    score += 50;
                    if (obj.type === 'sbe3') {
                        playSound(lionsound);
                    }
                } 
                else if (obj.type === 'sbe3' && player_y_vitesse > 0 && sila.y + sila.height < obj.y + 20) {
                    game_objects.splice(i, 1); 
                    score += 50;
                    player_y_vitesse = -10;
                    playSound(lionsound);
                } 
                else if (!is_invincible_hit) {
                    sila_lives--;
                    is_invincible_hit = true;
                    invincible_hit_end_time = now + 2000;
                    
                    if (sila_lives <= 0) { 
                        game_over = true;
                        playSound(gameover_sound);
                    } else {
                        playSound(hit_sound);
                    }
                }
            }
        }
    }
    
    if (now - last_mod_time > mod_interval) {
        mod_count++;
        last_mod_time = now;
        game_scroll_speed += 0.3;
        console.log(`Modificateur #${mod_count}: L-vitesse tzad! Speed: ${game_scroll_speed}`);
    }
}

// --- 10. L-Dessin (Draw) ---
function drawGame() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = GROUND_COLOR;
    ctx.fillRect(0, ground_height, canvas.width, 50);
    
    for (let obj of game_objects) {
        if (obj.type === 'sbe3') {
            ctx.drawImage(images.lion, obj.x, obj.y, obj.width, obj.height);
        } else if (obj.type === 'miel') {
            ctx.drawImage(images.miel, obj.x, obj.y, obj.width, obj.height);
        } else if (obj.type === 'cigar') {
            ctx.drawImage(images.cigar, obj.x, obj.y, obj.width, obj.height);
        } else if (obj.type === 'vautour') {
            ctx.drawImage(images.vautour, obj.x, obj.y, obj.width, obj.height);
        } else if (obj.type === 'qelb') {
            ctx.drawImage(images.qelb, obj.x, obj.y, obj.width, obj.height);
        }
    }
    
    let show_sila = true;
    if (is_invincible_power || is_invincible_hit) {
        if (Math.floor(Date.now() / 100) % 2 === 0) {
            show_sila = false;
        }
    }
    if (show_sila) {
        // ★★★ HNA FIN KAN L-GHALAT (Ligne 359) ★★★
        // Sila_rect ma kaynach, L-variable l-s7i7 howa 'sila'
        ctx.drawImage(images['3sila'], sila.x, sila.y, sila.width, sila.height);
    }
    
    ctx.fillStyle = WHITE;
    ctx.font = 'bold 30px Tahoma';
    ctx.textAlign = 'left';
    
    ctx.fillText(`النتيجة: ${Math.floor(score)}`, 10, 35);
    ctx.textAlign = 'right';
    ctx.fillText(`أعلى نتيجة: ${hi_score}`, canvas.width - 10, 35);
    ctx.textAlign = 'left';
    
    for (let i = 0; i < sila_lives; i++) {
        ctx.drawImage(images.qelb, 10 + i * (qelb_size + 10), 50, qelb_size, qelb_size);
    }

    if (game_over) {
        ctx.fillStyle = 'rgba(0, 0, 0, 0.7)';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.fillStyle = RED;
        ctx.font = 'bold 60px Tahoma';
        ctx.textAlign = 'center';
        ctx.fillText("خسرتي!", canvas.width / 2, canvas.height / 2 - 30);
        ctx.fillStyle = WHITE;
        ctx.font = '30px Tahoma';
        ctx.fillText(`النتيجة النهائية: ${Math.floor(score)}`, canvas.width / 2, canvas.height / 2 + 30);
        ctx.fillText("اضغط [R] أو المس الشاشة للعب مجدداً", canvas.width / 2, canvas.height / 2 + 80);
        ctx.textAlign = 'left';
    }
}

// --- 11. Bda L-Game ---
loadImages();