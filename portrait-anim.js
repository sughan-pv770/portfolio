/*
 * SUGHAN PV — Portrait Motion Reel (Premium Redesign)
 * High-end cinematic portrait transition.
 * No slices, no shutters. Just elegant focus, light, and typography.
 */

(function () {
    'use strict';

    var TOTAL_TIME = 15;
    var GOLD = '#c9943e';
    var DARK = '#0a0a0a';

    // Easing functions
    function easeInOutQuad(t) { return t < 0.5 ? 2 * t * t : -1 + (4 - 2 * t) * t; }
    function easeOutCubic(t) { return (--t) * t * t + 1; }
    function easeInOutSine(t) { return -(Math.cos(Math.PI * t) - 1) / 2; }
    function clamp(v, lo, hi) { return v < lo ? lo : v > hi ? hi : v; }
    function norm(t, start, end) { return clamp((t - start) / (end - start), 0, 1); }
    function lerp(a, b, t) { return a + (b - a) * t; }

    function initPortraitAnim(canvas, imgSrc) {
        var ctx = canvas.getContext('2d');
        var img = new Image();
        var loaded = false;
        var start = null;
        var raf = null;

        function resize() {
            var p = canvas.parentElement;
            if (!p) return;
            var w = p.offsetWidth || window.innerWidth;
            var h = p.offsetHeight || window.innerHeight;
            // High DPI support for crisper text and images
            var dpr = window.devicePixelRatio || 1;
            canvas.width = w * dpr;
            canvas.height = h * dpr;
            canvas.style.width = w + 'px';
            canvas.style.height = h + 'px';
            ctx.scale(dpr, dpr);
        }

        function drawCover(w, h, scale, yOffset) {
            if (!loaded) return;
            var iAR = img.naturalWidth / img.naturalHeight;
            var cAR = w / h;
            var dw, dh;
            if (iAR > cAR) {
                dh = h * scale;
                dw = dh * iAR;
            } else {
                dw = w * scale;
                dh = dw / iAR;
            }
            var dx = (w - dw) / 2;
            var dy = (h - dh) / 2 + yOffset;
            ctx.drawImage(img, dx, dy, dw, dh);
        }

        function frame(now) {
            raf = requestAnimationFrame(frame);
            if (!loaded) return;
            if (!start) start = now;

            var cssW = canvas.width / (window.devicePixelRatio || 1);
            var cssH = canvas.height / (window.devicePixelRatio || 1);
            var t = ((now - start) / 1000) % TOTAL_TIME;

            // ─── TIMETABLE ─────────────────────────────────────
            // 0.0 - 1.0  : Fade in from black
            // 0.0 - 5.0  : Clear pushing-in portrait
            // 5.0 - 7.5  : Cinematic defocus (blur + fade to dark)
            // 6.5 - 13.5 : Typography elegantly fades in and spreads
            // 13.5 - 15.0: Fade out to black to reset

            // Render Math
            var fadeIn = norm(t, 0, 1.0);
            var fadeOut = 1.0 - norm(t, 13.5, 15.0);
            var globalFade = fadeIn * fadeOut;

            var defocusP = easeInOutSine(norm(t, 5.0, 7.5));
            var typoP = norm(t, 6.5, 9.0);
            var typoSpreadP = easeOutCubic(norm(t, 6.5, 14.0));

            var goldFlare = Math.sin(norm(t, 4.5, 8.5) * Math.PI); // Peaks around 6.5s

            ctx.clearRect(0, 0, cssW, cssH);

            // Base background
            ctx.fillStyle = DARK;
            ctx.fillRect(0, 0, cssW, cssH);

            ctx.globalAlpha = globalFade;

            // ─── 1. DRAW PORTRAIT ────────────────────────────────
            ctx.save();
            // Continuous very slow push-in scale (from 1.02 to 1.1)
            var pScale = lerp(1.02, 1.1, t / TOTAL_TIME);
            var pYOffset = lerp(0, cssH * 0.02, t / TOTAL_TIME);

            // Apply cinematic blur as it defocuses
            if (defocusP > 0) {
                ctx.filter = 'blur(' + (defocusP * 24) + 'px)';
            }
            // Portrait fades out slightly into darkness
            ctx.globalAlpha = globalFade * (1.0 - (defocusP * 0.85));
            drawCover(cssW, cssH, pScale, pYOffset);
            ctx.restore();

            // ─── 2. GOLD CINEMATIC FLARE ─────────────────────────
            if (goldFlare > 0.01) {
                ctx.save();
                ctx.globalAlpha = globalFade * goldFlare * 0.25;
                ctx.globalCompositeOperation = 'screen';
                var grad = ctx.createRadialGradient(
                    cssW * 0.5, cssH * 0.3, 0,
                    cssW * 0.5, cssH * 0.3, cssH * 0.8
                );
                grad.addColorStop(0, GOLD);
                grad.addColorStop(1, 'transparent');
                ctx.fillStyle = grad;
                ctx.fillRect(0, 0, cssW, cssH);
                ctx.restore();
            }

            // ─── 3. KINETIC TYPOGRAPHY ───────────────────────────
            var typoAlpha = easeInOutQuad(typoP);
            if (typoAlpha > 0.01) {
                ctx.save();
                ctx.globalAlpha = globalFade * typoAlpha;

                var letters = ['S', 'U', 'G', 'H', 'A', 'N'];
                // Target font size: responsive but commanding
                var fontSize = Math.min(cssH * 0.12, cssW * 0.15);

                ctx.font = '300 ' + fontSize + 'px "Inter", "Helvetica Neue", sans-serif';
                ctx.textBaseline = 'middle';
                ctx.textAlign = 'center';

                // Exquisitely wide tracking that gently expands
                var startSpacing = fontSize * 1.0;
                var endSpacing = fontSize * 1.5;
                var currentSpacing = lerp(startSpacing, endSpacing, typoSpreadP);

                var totalWidth = (letters.length - 1) * currentSpacing;
                var startX = (cssW - totalWidth) / 2;
                var yPos = cssH * 0.45;

                // Subtle lift effect as words appear
                var liftOffset = lerp(20, 0, easeOutCubic(typoP));

                for (var i = 0; i < letters.length; i++) {
                    var lx = startX + (i * currentSpacing);
                    var ly = yPos + liftOffset;

                    // Draw Letter
                    ctx.shadowColor = 'rgba(0,0,0,0.8)';
                    ctx.shadowBlur = 12;
                    ctx.fillStyle = '#ffffff';
                    ctx.fillText(letters[i], lx, ly);

                    // Super subtle gold rim light on letters
                    ctx.shadowColor = GOLD;
                    ctx.shadowBlur = 4;
                    ctx.fillStyle = 'rgba(201,148,62,0.3)';
                    ctx.fillText(letters[i], lx, ly);
                }

                // Draw Subtitle "AI ENGINEERING"
                var subAlpha = norm(t, 8.0, 10.0);
                if (subAlpha > 0.01) {
                    ctx.globalAlpha = globalFade * easeInOutQuad(subAlpha) * 0.7;
                    var subSize = fontSize * 0.22;
                    ctx.font = '500 ' + subSize + 'px "Inter", sans-serif';
                    // We can use a simpler approach for the subtitle since it scales as a whole
                    var subSpacing = lerp(subSize * 3, subSize * 5, typoSpreadP); // expansive
                    ctx.letterSpacing = subSpacing + 'px'; // works in modern browsers
                    ctx.shadowBlur = 0;
                    ctx.fillStyle = GOLD;
                    ctx.fillText('AI ENGINEERING', cssW / 2, yPos + fontSize * 0.8 + liftOffset);
                }
                ctx.restore();
            }

            // ─── 4. STATIC VIGNETTE ──────────────────────────────
            ctx.save();
            ctx.globalAlpha = globalFade;
            var vig = ctx.createRadialGradient(
                cssW * 0.5, cssH * 0.5, cssH * 0.3,
                cssW * 0.5, cssH * 0.5, cssH * 0.95
            );
            vig.addColorStop(0, 'transparent');
            vig.addColorStop(1, 'rgba(0,0,0,0.8)');
            ctx.fillStyle = vig;
            ctx.fillRect(0, 0, cssW, cssH);
            ctx.restore();
        }

        img.onload = function () {
            loaded = true;
            resize();
            raf = requestAnimationFrame(frame);
        };

        img.onerror = function () {
            console.warn('[PortraitAnim] Premium version failed to load image:', imgSrc);
        };

        img.src = imgSrc;
        window.addEventListener('resize', resize);
    }

    // Expose init
    window.initPortraitAnim = initPortraitAnim;

    // Auto-Boot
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
