/*
 * SUGHAN PV — Portrait Motion Reel v2
 * Premium 15-second looping canvas animation
 *
 * Fixed: removed crossOrigin (breaks local files), simplified
 * pixel ops, made all phases bulletproof.
 *
 * Timeline:
 *  0.0–1.5s   → Still portrait
 *  1.5–3.0s   → Subtle cinematic push-in
 *  3.0–5.5s   → Warm-gold line sweep (brushstroke)
 *  5.5–8.0s   → Glass lens distortion
 *  8.0–10.5s  → Fragment slide-apart
 * 10.5–15.0s  → "SUGHAN" kinetic typography
 */

(function () {
    'use strict';

    /* ─── TIMING ────────────────────────────────────────── */
    var TOTAL = 15;
    var T_HOLD = 1.5;
    var T_PUSH = 3.0;
    var T_LINE = 5.5;
    var T_GLASS = 8.0;
    var T_FRAG = 10.5;
    var T_TYPE = 15.0;

    /* ─── PALETTE ────────────────────────────────────────── */
    var GOLD = '#c9943e';
    var GOLD_RGBA = 'rgba(201,148,62,';
    var DARK = '#0a0a0a';

    /* ─── EASING ────────────────────────────────────────── */
    function easeInOut3(t) {
        return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
    }
    function easeOut4(t) {
        return 1 - Math.pow(1 - t, 4);
    }
    function easeOutBack(t) {
        var c1 = 1.70158, c3 = c1 + 1;
        return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2);
    }
    function clamp(v, lo, hi) { return v < lo ? lo : v > hi ? hi : v; }
    function lerp(a, b, t) { return a + (b - a) * t; }
    function norm(t, s, e) { return clamp((t - s) / (e - s), 0, 1); }

    /* ─── FRAGMENT LAYOUT ───────────────────────────────── */
    var FRAG_WEIGHTS = [0.13, 0.20, 0.22, 0.17, 0.15, 0.13];
    var NUM_FRAGS = FRAG_WEIGHTS.length;
    var LETTERS = ['S', 'U', 'G', 'H', 'A', 'N'];

    function getFrags(cw) {
        var total = FRAG_WEIGHTS.reduce(function (a, b) { return a + b; }, 0);
        var frags = [];
        var x = 0;
        var mid = Math.floor(NUM_FRAGS / 2);
        var spread = cw * 0.11;
        for (var i = 0; i < NUM_FRAGS; i++) {
            var fw = (FRAG_WEIGHTS[i] / total) * cw;
            frags.push({
                x: x, w: fw,
                dest: (i - mid + 0.5) * spread
            });
            x += fw;
        }
        return frags;
    }

    /* ─── MAIN INIT ─────────────────────────────────────── */
    function initPortraitAnim(canvas, imgSrc) {
        var ctx = canvas.getContext('2d');

        /* off-screen buffer */
        var buf = document.createElement('canvas');
        var bufCtx = buf.getContext('2d');

        var img = new Image();
        var loaded = false;
        var start = null;
        var raf = null;

        /* resize canvas to match parent */
        function resize() {
            var p = canvas.parentElement;
            if (!p) return;
            var w = p.offsetWidth || 400;
            var h = p.offsetHeight || 600;
            canvas.width = w;
            canvas.height = h;
            buf.width = w;
            buf.height = h;
        }

        /* draw image cover-fit into (c, w, h) with scale+offset */
        function drawCover(c, w, h, scale, ox, oy) {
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
            var dx = (w - dw) / 2 + ox;
            var dy = (h - dh) / 2 + oy;
            c.drawImage(img, dx, dy, dw, dh);
        }

        /* vignette */
        function vignette(c, w, h, str) {
            var g = c.createRadialGradient(w / 2, h / 2, h * 0.18, w / 2, h / 2, h * 0.9);
            g.addColorStop(0, 'rgba(0,0,0,0)');
            g.addColorStop(1, 'rgba(0,0,0,' + str + ')');
            c.save();
            c.fillStyle = g;
            c.fillRect(0, 0, w, h);
            c.restore();
        }

        /* ─── MAIN RENDER LOOP ──────────────────────────────── */
        function frame(now) {
            raf = requestAnimationFrame(frame);
            if (!loaded) return;
            if (!start) start = now;

            var w = canvas.width;
            var h = canvas.height;
            var t = ((now - start) / 1000) % TOTAL;

            /* clear */
            ctx.fillStyle = DARK;
            ctx.fillRect(0, 0, w, h);

            /* ============================================
             *  PHASE 1+2: STILL + PUSH-IN  (0 – 3.0s)
             * ============================================ */
            if (t < T_PUSH) {
                var p = norm(t, T_HOLD, T_PUSH);
                var scale = 1 + easeInOut3(p) * 0.055;
                var ox = -easeInOut3(p) * w * 0.012;
                drawCover(ctx, w, h, scale, ox, 0);
                vignette(ctx, w, h, 0.45);
                return;
            }

            /* ============================================
             *  PHASE 3: GOLD LINE  (3.0 – 5.5s)
             * ============================================ */
            if (t < T_LINE) {
                var lp = norm(t, T_PUSH, T_LINE);
                var lineX = easeInOut3(lp) * w;

                /* portrait at push-in endpoint */
                drawCover(ctx, w, h, 1.055, -w * 0.012, 0);

                /* gold glowing line */
                var grd = ctx.createLinearGradient(lineX - 12, 0, lineX + 12, 0);
                grd.addColorStop(0, GOLD_RGBA + '0)');
                grd.addColorStop(0.3, GOLD_RGBA + '0.55)');
                grd.addColorStop(0.5, GOLD_RGBA + '1)');
                grd.addColorStop(0.7, GOLD_RGBA + '0.55)');
                grd.addColorStop(1, GOLD_RGBA + '0)');
                ctx.save();
                ctx.shadowColor = GOLD;
                ctx.shadowBlur = 14;
                ctx.strokeStyle = grd;
                ctx.lineWidth = 1.5;
                ctx.beginPath();
                ctx.moveTo(lineX, 0);
                ctx.lineTo(lineX, h);
                ctx.stroke();
                ctx.restore();

                vignette(ctx, w, h, 0.45);
                return;
            }

            /* ============================================
             *  PHASE 4: GLASS DISTORTION  (5.5 – 8.0s)
             * ============================================ */
            if (t < T_GLASS) {
                var gp = norm(t, T_LINE, T_GLASS);

                /* We simulate "liquid glass" using canvas skew + multiple
                   offset layers at low opacity — no getImageData needed */

                /* base image */
                drawCover(ctx, w, h, 1.055, -w * 0.012, 0);

                /* distortion wave: horizontally offset copies */
                var maxShift = easeInOut3(gp) * w * 0.04;
                var waveCentre = easeInOut3(gp);  /* 0→1 across width */

                /* We draw the image shifted left/right for R,G,B channels
                   using globalCompositeOperation color channels trick */
                ctx.save();
                ctx.globalAlpha = 0.55;
                /* Red channel shift */
                ctx.globalCompositeOperation = 'screen';
                ctx.save();
                ctx.globalAlpha = 0.18;
                ctx.translate(-maxShift * 0.8, 0);
                drawCover(ctx, w, h, 1.055, -w * 0.012, 0);
                ctx.restore();

                /* Blue channel shift (opposite) */
                ctx.save();
                ctx.globalAlpha = 0.12;
                ctx.translate(maxShift * 0.5, 0);
                drawCover(ctx, w, h, 1.055, -w * 0.012, 0);
                ctx.restore();
                ctx.restore();

                /* Horizontal stretch / warp using vertical slices */
                var slices = 40;
                var sw = w / slices;
                for (var s = 0; s < slices; s++) {
                    var nx = (s + 0.5) / slices;
                    var dist = Math.exp(-Math.pow((nx - waveCentre) * 4.5, 2));
                    var shift = dist * maxShift * (nx < waveCentre ? -1 : 1) * 0.6;

                    ctx.save();
                    /* clip to this vertical slice */
                    ctx.beginPath();
                    ctx.rect(s * sw, 0, sw + 1, h);
                    ctx.clip();
                    ctx.translate(shift, 0);
                    drawCover(ctx, w, h, 1.055, -w * 0.012, 0);
                    ctx.restore();
                }

                vignette(ctx, w, h, 0.50);
                return;
            }

            /* ============================================
             *  PHASE 5: FRAGMENT SEPARATION  (8.0 – 10.5s)
             * ============================================ */
            if (t < T_FRAG) {
                var fp = norm(t, T_GLASS, T_FRAG);
                var frags = getFrags(w);

                for (var i = 0; i < NUM_FRAGS; i++) {
                    var fr = frags[i];
                    var off = easeInOut3(fp) * fr.dest;

                    ctx.save();
                    ctx.beginPath();
                    ctx.rect(fr.x + off, 0, fr.w + 1, h);
                    ctx.clip();
                    /* draw the full portrait — clip constrains it */
                    ctx.translate(off, 0);
                    drawCover(ctx, w, h, 1.055, -w * 0.012, 0);

                    /* thin gold edge */
                    var edgeA = clamp(fp * 4, 0, 0.8);
                    ctx.globalAlpha = edgeA;
                    ctx.strokeStyle = GOLD;
                    ctx.lineWidth = 0.8;
                    ctx.shadowColor = GOLD;
                    ctx.shadowBlur = 6;
                    ctx.beginPath();
                    ctx.moveTo(fr.w, 0);
                    ctx.lineTo(fr.w, h);
                    ctx.stroke();

                    ctx.restore();
                }

                /* dark gap fill between frags */
                ctx.fillStyle = DARK;
                var gapFrgs = getFrags(w);
                for (var j = 0; j < NUM_FRAGS - 1; j++) {
                    var fa = gapFrgs[j];
                    var fb = gapFrgs[j + 1];
                    var faR = fa.x + easeInOut3(fp) * fa.dest + fa.w;
                    var fbL = fb.x + easeInOut3(fp) * fb.dest;
                    if (fbL > faR) {
                        ctx.fillRect(faR, 0, fbL - faR, h);
                    }
                }

                vignette(ctx, w, h, 0.55 + fp * 0.15);
                return;
            }

            /* ============================================
             *  PHASE 6: KINETIC TYPOGRAPHY  (10.5 – 15.0s)
             * ============================================ */
            {
                var tp = norm(t, T_FRAG, T_TYPE);
                var frags = getFrags(w);

                /* faded portrait fragments fade out first */
                var fragOut = 1 - clamp(tp * 3, 0, 1);
                if (fragOut > 0.01) {
                    ctx.save();
                    ctx.globalAlpha = fragOut * 0.6;
                    for (var i = 0; i < NUM_FRAGS; i++) {
                        var fr = frags[i];
                        var off = fr.dest; /* fully spread */
                        ctx.save();
                        ctx.beginPath();
                        ctx.rect(fr.x + off, 0, fr.w + 1, h);
                        ctx.clip();
                        ctx.translate(off, 0);
                        drawCover(ctx, w, h, 1.055, -w * 0.012, 0);
                        ctx.restore();
                    }
                    ctx.restore();
                }

                /* ── LETTERS ── */
                var spacing = w / (LETTERS.length + 1);
                var fontSize = Math.min(h * 0.44, (w * 0.80) / LETTERS.length * 1.35);

                for (var i = 0; i < LETTERS.length; i++) {
                    /* per-letter stagger */
                    var stagger = (i / LETTERS.length) * 0.28;
                    var lp = clamp(norm(tp, stagger, 0.65 + stagger * 0.4), 0, 1);
                    var settled = easeOutBack(lp > 0.9999 ? 0.9999 : lp);

                    /* start = from its fragment's centre */
                    var fi = Math.round(i * (NUM_FRAGS - 1) / (LETTERS.length - 1));
                    var fr = frags[fi];
                    var startX = fr.x + fr.dest + fr.w / 2;
                    var destX = spacing * (i + 1);

                    var startY = h * (i % 2 === 0 ? 0.35 : 0.65);
                    var destY = h / 2;

                    var lx = lerp(startX, destX, settled);
                    var ly = lerp(startY, destY, easeOut4(lp));

                    /* scale: inflate then settle */
                    var inflate = 1 + Math.sin(lp * Math.PI) * 0.35;
                    var scX = lerp(1.6, 1, easeOut4(lp)) * inflate;
                    var scY = lerp(0.3, 1, easeOut4(lp));

                    /* rotation */
                    var rot = lerp(
                        (i % 2 === 0 ? 0.18 : -0.18),
                        0,
                        easeOut4(lp)
                    );

                    var alpha = easeOut4(clamp(lp * 2.5, 0, 1));

                    ctx.save();
                    ctx.globalAlpha = alpha;
                    ctx.translate(lx, ly);
                    ctx.rotate(rot);
                    ctx.scale(scX, scY);

                    ctx.font = '800 ' + fontSize + 'px "Inter","Helvetica Neue",Arial,sans-serif';
                    ctx.textAlign = 'center';
                    ctx.textBaseline = 'middle';

                    /* soft glow underlay */
                    ctx.save();
                    ctx.globalAlpha = 0.35 * alpha;
                    ctx.shadowColor = GOLD;
                    ctx.shadowBlur = 32;
                    ctx.fillStyle = GOLD;
                    ctx.fillText(LETTERS[i], 0, 0);
                    ctx.restore();

                    /* main fill: warm off-white */
                    ctx.shadowColor = 'rgba(0,0,0,0.6)';
                    ctx.shadowBlur = 8;
                    ctx.fillStyle = '#f0e0c0';
                    ctx.fillText(LETTERS[i], 0, 0);

                    /* gold highlight shimmer when settled */
                    if (lp > 0.72) {
                        var shimA = (lp - 0.72) / 0.28;
                        ctx.globalAlpha = shimA * 0.3 * alpha;
                        ctx.fillStyle = GOLD;
                        ctx.shadowBlur = 0;
                        ctx.fillText(LETTERS[i], 0, 0);
                    }

                    ctx.restore();
                }

                /* subtitle "AI ENGINEERING" fades in near end */
                var subA = clamp((tp - 0.78) / 0.22, 0, 1) * 0.65;
                if (subA > 0.01) {
                    var subSz = fontSize * 0.115;
                    ctx.save();
                    ctx.globalAlpha = subA;
                    ctx.font = '300 ' + subSz + 'px "Inter","Helvetica Neue",Arial,sans-serif';
                    ctx.textAlign = 'center';
                    ctx.textBaseline = 'middle';
                    ctx.fillStyle = GOLD;
                    ctx.letterSpacing = (subSz * 0.55) + 'px';
                    ctx.fillText('AI  ENGINEERING', w / 2, h / 2 + fontSize * 0.62);
                    ctx.restore();
                }

                vignette(ctx, w, h, 0.45 + tp * 0.22);
            }
        }

        /* ─── BOOT ───────────────────────────────────────────── */
        img.onload = function () {
            loaded = true;
            resize();
            if (raf) cancelAnimationFrame(raf);
            raf = requestAnimationFrame(frame);
        };

        img.onerror = function () {
            console.warn('[PortraitAnim] Failed to load image:', imgSrc);
        };

        /* IMPORTANT: no crossOrigin – breaks local file:// access */
        img.src = imgSrc;

        /* handle resize */
        window.addEventListener('resize', function () {
            resize();
        });

        /* kick off loop even before image (shows dark bg) */
        raf = requestAnimationFrame(frame);
    }

    window.initPortraitAnim = initPortraitAnim;

    /* ─── AUTO-BOOT ──────────────────────────────────────────
     * Self-initialize when DOM is ready.
     * Works even if script.js does not call initPortraitAnim.
     * ──────────────────────────────────────────────────────── */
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
