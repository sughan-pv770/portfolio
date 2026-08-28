/*
 * SUGHAN PV — Unique Premium Particle Morph Reel
 * High-end cinematic particle assembly animation.
 * The portrait slowly fades, and thousands of elegant gold particles 
 * organically swarm and assemble into the typography. 
 *
 * Designed for maximum visual impact and smooth performance.
 */

(function () {
    'use strict';

    var GOLD = '#c9943e';
    var DARK = '#0a0a0a';

    function easeInOutCubic(t) { return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; }
    function clamp(v, lo, hi) { return v < lo ? lo : v > hi ? hi : v; }
    function norm(t, start, end) { return clamp((t - start) / (end - start), 0, 1); }
    function lerp(a, b, t) { return a + (b - a) * t; }

    function initPortraitAnim(canvas, imgSrc) {
        var ctx = canvas.getContext('2d');
        var img = new Image();
        var loaded = false;
        var start = null;
        var raf = null;

        var TOTAL_TIME = 15;

        // Particles
        var particles = [];
        var textPoints = [];
        var particlesInitialized = false;
        var pCount = 0;

        // Physics constants
        var MAX_PARTICLES = 3500; // Performance sweet spot

        // High DPI support
        var dpr = window.devicePixelRatio || 1;
        var cssW, cssH, w, h;

        function resize() {
            var p = canvas.parentElement;
            if (!p) return;
            cssW = p.offsetWidth || window.innerWidth;
            cssH = p.offsetHeight || window.innerHeight;
            w = cssW * dpr;
            h = cssH * dpr;
            canvas.width = w;
            canvas.height = h;
            canvas.style.width = cssW + 'px';
            canvas.style.height = cssH + 'px';

            // Re-init particles on resize to fit new dimensions
            if (loaded) {
                initParticles();
            }
        }

        // Extract text shape to target points
        function initParticles() {
            var offCanvas = document.createElement('canvas');
            var offCtx = offCanvas.getContext('2d');
            offCanvas.width = w;
            offCanvas.height = h;

            // Setup text for sampling
            // "SUGHAN" needs to fit unconditionally, scaling down the fontSize to ~11% of width
            var fontSize = Math.min(h * 0.12, w * 0.11);
            var text = 'SUGHAN';
            offCtx.font = '800 ' + fontSize + 'px "Inter", "Helvetica Neue", sans-serif';
            offCtx.textAlign = 'center';
            offCtx.textBaseline = 'middle';
            offCtx.fillStyle = '#ffffff';
            // Adjusted letter spacing so the width stays safe
            offCtx.letterSpacing = (fontSize * 0.25) + 'px';
            offCtx.fillText(text, w / 2, h / 2);

            // Grab pixels
            var imgData = offCtx.getImageData(0, 0, w, h).data;
            textPoints = [];

            // Sample rate directly controls particle count. We sample until we hit MAX_PARTICLES.
            var step = 3;
            for (var y = 0; y < h; y += step) {
                for (var x = 0; x < w; x += step) {
                    var idx = (y * w + x) * 4;
                    if (imgData[idx + 3] > 128) { // If pixel is highly opaque
                        textPoints.push({ x: x, y: y });
                    }
                }
            }

            // Shuffle points to make assembly look organic
            for (var i = textPoints.length - 1; i > 0; i--) {
                var j = Math.floor(Math.random() * (i + 1));
                var temp = textPoints[i];
                textPoints[i] = textPoints[j];
                textPoints[j] = temp;
            }

            // Limit points
            if (textPoints.length > MAX_PARTICLES) {
                textPoints = textPoints.slice(0, MAX_PARTICLES);
            }
            pCount = textPoints.length;

            // Initialize particle objects
            particles = [];
            for (var k = 0; k < pCount; k++) {
                var tp = textPoints[k];
                particles.push({
                    x: (Math.random() * w),
                    y: (Math.random() * h),
                    vx: 0,
                    vy: 0,
                    tx: tp.x,
                    ty: tp.y,
                    size: Math.random() * 2.5 * dpr + 0.5 * dpr,
                    // Unique offset for organic motion
                    offset: Math.random() * 1000
                });
            }
            particlesInitialized = true;
        }

        function drawCover(cW, cH, scale, alpha) {
            ctx.save();
            ctx.globalAlpha = alpha;
            var iAR = img.naturalWidth / img.naturalHeight;
            var cAR = cW / cH;
            var dw, dh;
            if (iAR > cAR) {
                dh = cH * scale;
                dw = dh * iAR;
            } else {
                dw = cW * scale;
                dh = dw / iAR;
            }
            var dx = (cW - dw) / 2;
            var dy = (cH - dh) / 2;
            ctx.drawImage(img, dx, dy, dw, dh);
            ctx.restore();
        }

        function frame(now) {
            raf = requestAnimationFrame(frame);
            if (!loaded || !particlesInitialized) return;
            if (!start) start = now;

            var t = ((now - start) / 1000) % TOTAL_TIME;

            ctx.fillStyle = DARK;
            ctx.fillRect(0, 0, w, h);

            // ─── TIMELINE DESIGN ───
            // 0 - 3.5s : Portrait visible
            // 3.5 - 5s : Portrait fades to dark
            // 4 - 8s   : Particles swarm chaoticly
            // 8 - 12s  : Particles lock into text
            // 12.5 - 14.5s: Particles explode outwards
            // 14.5 - 15s : Reset loop

            var imageAlpha = 1.0;
            if (t > 3.5 && t < 14.0) { // Fade out image
                imageAlpha = 1.0 - norm(t, 3.5, 4.5);
            } else if (t >= 14.0) { // Fade in fast at end
                imageAlpha = norm(t, 14.0, 15.0);
            }

            // Draw portrait
            if (imageAlpha > 0.01) {
                var pScale = lerp(1.02, 1.15, t / TOTAL_TIME);
                drawCover(w, h, pScale, imageAlpha);

                // Add soft dark vignette over portrait
                var vig = ctx.createRadialGradient(w / 2, h / 2, h * 0.2, w / 2, h / 2, h * 0.9);
                vig.addColorStop(0, 'rgba(10,10,10,0)');
                vig.addColorStop(1, 'rgba(10,10,10,0.85)');
                ctx.fillStyle = vig;
                ctx.globalAlpha = imageAlpha;
                ctx.fillRect(0, 0, w, h);
                ctx.globalAlpha = 1.0;
            }

            // ─── PARTICLES LOGIC ───
            // Determine active phase
            var phase = 0; // Hidden 
            var assembleForce = 0;
            var scatterForce = 0;
            var particleAlpha = 0;

            if (t > 2.5 && t < 5.0) {
                // Intro swarm fading in
                phase = 1;
                particleAlpha = norm(t, 2.5, 4.0);
                scatterForce = 1.0;
            } else if (t >= 5.0 && t <= 12.0) {
                // Assemble to text
                phase = 2;
                particleAlpha = 1.0;
                assembleForce = easeInOutCubic(norm(t, 5.0, 7.5)); // smoothly transitions from scatter to assemble
                scatterForce = 1.0 - assembleForce;
            } else if (t > 12.0 && t < 15.0) {
                // Explode & fade out
                phase = 3;
                scatterForce = easeInOutCubic(norm(t, 12.0, 12.8)) * 3.0; // Explosion burst
                particleAlpha = 1.0 - norm(t, 12.0, 14.0);
            }

            if (particleAlpha > 0.01) {
                ctx.fillStyle = GOLD;
                ctx.globalAlpha = particleAlpha;
                ctx.beginPath();

                for (var i = 0; i < pCount; i++) {
                    var p = particles[i];

                    if (phase === 1 && t < 2.6) {
                        // Reset positions nicely for new loop
                        p.x = w / 2 + (Math.random() - 0.5) * w;
                        p.y = h / 2 + (Math.random() - 0.5) * h;
                        p.vx = 0; p.vy = 0;
                    }

                    var targetX, targetY;

                    if (assembleForce < 0.99) {
                        // Swirl/Flow field motion using simple trig
                        var angle = (p.y * 0.002) + (now * 0.001) + (p.offset * 0.01);
                        var forceX = Math.cos(angle) * w * 0.002;
                        var forceY = Math.sin(angle) * h * 0.002;

                        targetX = p.x + forceX;
                        targetY = p.y + forceY - (h * 0.001); // Slowly drift upwards
                    } else {
                        targetX = p.x;
                        targetY = p.y;
                    }

                    // Blend between swarming and target text position
                    var goalX = lerp(targetX, p.tx, assembleForce);
                    var goalY = lerp(targetY, p.ty, assembleForce);

                    // Explosion force overrides
                    if (scatterForce > 0.1 && phase === 3) {
                        var dx = p.x - w / 2;
                        var dy = p.y - h / 2;
                        var dist = Math.sqrt(dx * dx + dy * dy) || 1;
                        goalX = p.x + (dx / dist) * w * scatterForce * 0.2;
                        goalY = p.y + (dy / dist) * h * scatterForce * 0.2;
                    }

                    // Spring physics
                    var ax = (goalX - p.x) * 0.08;
                    var ay = (goalY - p.y) * 0.08;

                    // Friction
                    p.vx = (p.vx + ax) * 0.85;
                    p.vy = (p.vy + ay) * 0.85;

                    p.x += p.vx;
                    p.y += p.vy;

                    // Add subtle wave to perfectly settled text so it feels alive
                    if (assembleForce > 0.9) {
                        p.x += Math.sin(now * 0.002 + p.offset) * 0.5 * dpr;
                        p.y += Math.cos(now * 0.002 + p.offset) * 0.5 * dpr;
                    }

                    // Draw particle (using fast rect)
                    ctx.rect(p.x, p.y, p.size, p.size);
                }

                // Blast all rects at once
                ctx.fill();

                // Add subtext purely synthetically when text is assembled
                if (assembleForce > 0.5 && phase === 2) {
                    var subA = norm(t, 8.0, 9.0) * (1.0 - norm(t, 11.5, 12.0));
                    if (subA > 0.01) {
                        ctx.globalAlpha = subA * particleAlpha * 0.7;
                        ctx.fillStyle = GOLD;
                        var subSize = Math.min(h * 0.035, w * 0.035);
                        ctx.font = '300 ' + subSize + 'px "Inter", sans-serif';
                        ctx.textAlign = 'center';
                        ctx.letterSpacing = (subSize * 0.5) + 'px';
                        ctx.shadowColor = GOLD;
                        ctx.shadowBlur = 4;
                        ctx.fillText('AI ENGINEERING', w / 2, h / 2 + (h * 0.12));
                        ctx.shadowBlur = 0;
                    }
                }

                ctx.globalAlpha = 1.0;
            }
        }

        img.onload = function () {
            loaded = true;
            resize();
            raf = requestAnimationFrame(frame);
        };

        img.src = imgSrc;
        window.addEventListener('resize', resize);
    }

    // Expose init
    window.initPortraitAnim = initPortraitAnim;

    function boot() {
        var canvas = document.getElementById('portraitCanvas');
        if (canvas) {
            initPortraitAnim(canvas, 'assets/images/headshot.jpeg');
        }
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', boot);
    } else {
        boot();
    }

}());
