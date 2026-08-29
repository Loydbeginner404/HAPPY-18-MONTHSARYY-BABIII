/* =====================================
   SETUP
===================================== */

const canvas =
    document.getElementById("fireworks");

const ctx =
    canvas.getContext("2d");

const music =
    document.getElementById("bgMusic");

const startScreen =
    document.getElementById("startScreen");

const openButton =
    document.getElementById("openButton");

const mainContent =
    document.getElementById("mainContent");

const musicButton =
    document.getElementById("musicButton");

const mainMessage =
    document.getElementById("mainMessage");


let fireworks = [];

let particles = [];

let lastLaunch = 0;

let audioContext;


/* =====================================
   CANVAS
===================================== */

function resizeCanvas() {

    canvas.width =
        window.innerWidth;

    canvas.height =
        window.innerHeight;
}

resizeCanvas();

window.addEventListener(
    "resize",
    resizeCanvas
);


/* =====================================
   FIREWORK SOUND
===================================== */

function setupAudio() {

    if (!audioContext) {

        audioContext =
            new (
                window.AudioContext ||
                window.webkitAudioContext
            )();
    }

    if (
        audioContext.state ===
        "suspended"
    ) {

        audioContext.resume();
    }
}


function fireworkSound() {

    if (!audioContext) return;

    const now =
        audioContext.currentTime;


    const duration = .45;

    const buffer =
        audioContext.createBuffer(
            1,
            audioContext.sampleRate *
                duration,
            audioContext.sampleRate
        );


    const data =
        buffer.getChannelData(0);


    for (
        let i = 0;
        i < data.length;
        i++
    ) {

        const decay =
            Math.pow(
                1 - i / data.length,
                2.5
            );

        data[i] =
            (Math.random() * 2 - 1)
            * decay;
    }


    const source =
        audioContext
            .createBufferSource();

    source.buffer = buffer;


    const filter =
        audioContext
            .createBiquadFilter();

    filter.type = "lowpass";

    filter.frequency.setValueAtTime(
        1800,
        now
    );

    filter.frequency
        .exponentialRampToValueAtTime(
            350,
            now + duration
        );


    const gain =
        audioContext.createGain();

    gain.gain.setValueAtTime(
        .0001,
        now
    );

    gain.gain
        .exponentialRampToValueAtTime(
            .6,
            now + .02
        );

    gain.gain
        .exponentialRampToValueAtTime(
            .0001,
            now + duration
        );


    source.connect(filter);

    filter.connect(gain);

    gain.connect(
        audioContext.destination
    );


    source.start(now);

    source.stop(
        now + duration
    );
}


/* =====================================
   FIREWORK CLASS
===================================== */

class Firework {

    constructor() {

        this.x =
            Math.random() *
            canvas.width;

        this.y =
            canvas.height + 10;

        this.targetY =
            Math.random() *
            canvas.height * .42
            + 60;

        this.speed =
            Math.random() * 4 + 7;

        this.trail = [];
    }


    update() {

        this.trail.push({
            x: this.x,
            y: this.y
        });


        if (
            this.trail.length > 10
        ) {

            this.trail.shift();
        }


        this.y -= this.speed;


        if (
            this.y <= this.targetY
        ) {

            this.explode();

            return true;
        }


        return false;
    }


    draw() {

        ctx.beginPath();

        ctx.moveTo(
            this.x,
            this.y
        );


        for (
            let i =
                this.trail.length - 1;
            i >= 0;
            i--
        ) {

            ctx.lineTo(
                this.trail[i].x,
                this.trail[i].y
            );
        }


        ctx.strokeStyle =
            "rgba(255,255,255,.7)";

        ctx.lineWidth = 1.5;

        ctx.stroke();
    }


    explode() {

        /* SOUND */
        fireworkSound();


        const colors = [
            "#ffffff",
            "#ffd6e7",
            "#ff9ac5",
            "#e8c8ff"
        ];


        const color =
            colors[
                Math.floor(
                    Math.random() *
                    colors.length
                )
            ];


        for (
            let i = 0;
            i < 70;
            i++
        ) {

            const angle =
                Math.random() *
                Math.PI * 2;


            const speed =
                Math.random() * 5
                + 1.5;


            particles.push(
                new Particle(
                    this.x,
                    this.y,
                    Math.cos(angle) * speed,
                    Math.sin(angle) * speed,
                    color
                )
            );
        }
    }
}


/* =====================================
   PARTICLE
===================================== */

class Particle {

    constructor(
        x,
        y,
        vx,
        vy,
        color
    ) {

        this.x = x;

        this.y = y;

        this.vx = vx;

        this.vy = vy;

        this.color = color;

        this.life = 1;

        this.gravity = .045;

        this.friction = .985;

        this.size =
            Math.random() * 2 + .5;
    }


    update() {

        this.vx *=
            this.friction;

        this.vy *=
            this.friction;

        this.vy +=
            this.gravity;

        this.x +=
            this.vx;

        this.y +=
            this.vy;

        this.life -= .012;


        return this.life > 0;
    }


    draw() {

        ctx.save();

        ctx.globalAlpha =
            Math.max(
                this.life,
                0
            );


        ctx.beginPath();

        ctx.arc(
            this.x,
            this.y,
            this.size,
            0,
            Math.PI * 2
        );


        ctx.fillStyle =
            this.color;

        ctx.shadowBlur = 12;

        ctx.shadowColor =
            this.color;

        ctx.fill();

        ctx.restore();
    }
}


/* =====================================
   ANIMATION
===================================== */

function animate(time) {

    ctx.fillStyle =
        "rgba(3,3,5,.18)";


    ctx.fillRect(
        0,
        0,
        canvas.width,
        canvas.height
    );


    /* Automatic fireworks */

    if (
        time - lastLaunch > 800
    ) {

        fireworks.push(
            new Firework()
        );

        lastLaunch = time;
    }


    fireworks =
        fireworks.filter(
            firework => {

                const finished =
                    firework.update();

                firework.draw();

                return !finished;
            }
        );


    particles =
        particles.filter(
            particle => {

                const alive =
                    particle.update();

                particle.draw();

                return alive;
            }
        );


    requestAnimationFrame(
        animate
    );
}


requestAnimationFrame(
    animate
);


/* =====================================
   MAIN MESSAGE
===================================== */

const messages = [

    "18 months with you, Babiii, and I'm still grateful for every moment. 🤍",

    "Happy 18th Monthsary, Babiii. Here's to more memories together. 🤍",

    "Thank you for being part of my happiest memories. ♡",

    "18 months down, and many more memories to come. 🤍"

];


let messageIndex = 0;


function typeMessage(text) {

    mainMessage.textContent = "";

    let i = 0;


    const typing =
        setInterval(() => {

            mainMessage.textContent +=
                text[i];

            i++;


            if (
                i >= text.length
            ) {

                clearInterval(
                    typing
                );
            }

        }, 35);
}


function changeMessage() {

    typeMessage(
        messages[messageIndex]
    );


    messageIndex++;

    if (
        messageIndex >=
        messages.length
    ) {

        messageIndex = 0;
    }
}


/* =====================================
   START EXPERIENCE
===================================== */

function startExperience() {

    setupAudio();


    /* BG MUSIC */

    music.volume = .65;

    music.play()
        .then(() => {

            musicButton
                .classList
                .add("playing");

        })
        .catch(() => {

            console.log(
                "Music will start after interaction."
            );
        });


    startScreen
        .classList
        .add("hide");


    setTimeout(() => {

        mainContent
            .classList
            .add("show");

        musicButton.style.display =
            "block";

        changeMessage();

    }, 350);


    /* Opening fireworks */

    for (
        let i = 0;
        i < 6;
        i++
    ) {

        setTimeout(() => {

            fireworks.push(
                new Firework()
            );

        }, i * 400);
    }
}


/* =====================================
   OPEN BUTTON
===================================== */

openButton.addEventListener(
    "click",
    startExperience
);


/* =====================================
   MUSIC BUTTON
===================================== */

musicButton.addEventListener(
    "click",
    () => {

        setupAudio();


        if (
            music.paused
        ) {

            music.play();

            musicButton
                .classList
                .add("playing");

        } else {

            music.pause();

            musicButton
                .classList
                .remove("playing");
        }
    }
);


/* =====================================
   AUTO MESSAGE CHANGE
===================================== */

setInterval(() => {

    if (
        mainContent
            .classList
            .contains("show")
    ) {

        changeMessage();
    }

}, 6500);