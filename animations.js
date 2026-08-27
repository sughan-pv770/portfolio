/*
 * SUGHAN PV — Global Animations Layer
 * Adds rich, premium motion to every section of the portfolio.
 * Runs after GSAP + ScrollTrigger are loaded.
 */

(function () {
    'use strict';

    /* ─────────────────────────────────────────────────────────
     *  1. AMBIENT FLOATING ORB CANVAS — behind every section
     * ───────────────────────────────────────────────────────── */
    function createOrbCanvas() {
        var c = document.createElement('canvas');
        c.id = 'orbCanvas';
        c.style.cssText = [
            'position:fixed', 'top:0', 'left:0', 'width:100%', 'height:100%',
            'pointer-events:none', 'z-index:0', 'opacity:0.35'
        ].join(';');
        document.body.insertBefore(c, document.body.firstChild);

        var ctx = c.getContext('2d');
        var orbs = [];
        var W, H;

        function resize() {
            W = c.width = window.innerWidth;
            H = c.height = window.innerHeight;
        }
        resize();
        window.addEventListener('resize', resize);

        /* create a handful of large soft orbs */
        var ORB_DATA = [
            { x: 0.15, y: 0.2, r: 0.22, color: '201,148,62', speed: 0.00008, angle: 0 },
            { x: 0.80, y: 0.15, r: 0.18, color: '255,220,140', speed: 0.00012, angle: 1.2 },
            { x: 0.55, y: 0.6, r: 0.28, color: '201,148,62', speed: 0.00006, angle: 2.5 },
            { x: 0.10, y: 0.75, r: 0.16, color: '150,110,40', speed: 0.00014, angle: 3.8 },
            { x: 0.85, y: 0.80, r: 0.20, color: '201,148,62', speed: 0.00009, angle: 0.7 }
        ];

        function loop(now) {
            requestAnimationFrame(loop);
            ctx.clearRect(0, 0, W, H);

            ORB_DATA.forEach(function (o) {
                o.angle += o.speed * now * 0.01;
                var cx = (o.x + Math.sin(o.angle) * 0.06) * W;
                var cy = (o.y + Math.cos(o.angle * 0.7) * 0.04) * H;
                var r = o.r * Math.min(W, H);

                var g = ctx.createRadialGradient(cx, cy, 0, cx, cy, r);
                g.addColorStop(0, 'rgba(' + o.color + ',0.08)');
                g.addColorStop(0.5, 'rgba(' + o.color + ',0.03)');
                g.addColorStop(1, 'rgba(' + o.color + ',0)');
                ctx.fillStyle = g;
                ctx.beginPath();
                ctx.arc(cx, cy, r, 0, Math.PI * 2);
                ctx.fill();
            });
        }
        requestAnimationFrame(loop);
    }

    /* ─────────────────────────────────────────────────────────
     *  2. TECH MARQUEE STRIP — scrolling ticker before Skills
     * ───────────────────────────────────────────────────────── */
    function createMarquee() {
        var skillsSection = document.getElementById('skills');
        if (!skillsSection) return;

        var TECHS = [
            'Python', '⟡', 'Machine Learning', '⟡', 'React.js', '⟡',
            'TensorFlow', '⟡', 'Node.js', '⟡', 'MongoDB', '⟡',
            'Scikit-learn', '⟡', 'OpenCV', '⟡', 'Flask', '⟡',
            'NumPy', '⟡', 'Pandas', '⟡', 'Git', '⟡',
            'JavaScript', '⟡', 'Deep Learning', '⟡', 'SQL', '⟡'
        ];
        var content = TECHS.join('  ');

        var wrap = document.createElement('div');
        wrap.className = 'marquee-wrap';
        wrap.innerHTML =
            '<div class="marquee-track">' +
            '<span class="marquee-content">' + content + '</span>' +
            '<span class="marquee-content" aria-hidden="true">' + content + '</span>' +
            '</div>';

        skillsSection.insertBefore(wrap, skillsSection.firstChild);
    }

    /* ─────────────────────────────────────────────────────────
     *  3. TIMELINE LINE DRAW — animated growing line
     * ───────────────────────────────────────────────────────── */
    function animateTimelineLine() {
        if (typeof gsap === 'undefined' || typeof ScrollTrigger === 'undefined') return;
        var timelineEl = document.querySelector('.timeline');
        if (!timelineEl) return;

        /* inject a secondary animated line on top */
        var line = document.createElement('div');
        line.className = 'timeline-line-anim';
        timelineEl.appendChild(line);

        gsap.fromTo(line,
            { scaleY: 0, transformOrigin: 'top center' },
            {
                scaleY: 1,
                ease: 'none',
                scrollTrigger: {
                    trigger: timelineEl,
                    start: 'top 75%',
                    end: 'bottom 60%',
                    scrub: 1.2
                }
            }
        );

        /* pulse each dot on scroll */
        document.querySelectorAll('.timeline-dot').forEach(function (dot) {
            gsap.fromTo(dot,
                { scale: 0, opacity: 0 },
                {
                    scale: 1, opacity: 1, duration: 0.5, ease: 'back.out(2)',
                    scrollTrigger: { trigger: dot, start: 'top 82%', toggleActions: 'play none none none' }
                }
            );
        });
    }

    /* ─────────────────────────────────────────────────────────
     *  4. ACHIEVEMENT CARD SHIMMER — on scroll entrance
     * ───────────────────────────────────────────────────────── */
    function animateAchievements() {
        if (typeof gsap === 'undefined') return;

        document.querySelectorAll('.achievement-card').forEach(function (card) {
            /* shimmer sweep overlay */
            var shimmer = document.createElement('div');
            shimmer.className = 'card-shimmer';
            card.appendChild(shimmer);

            /* entrance: scale + fade */
            gsap.fromTo(card,
                { scale: 0.88, opacity: 0, y: 40 },
                {
                    scale: 1, opacity: 1, y: 0,
                    duration: 0.8, ease: 'power4.out',
                    scrollTrigger: {
                        trigger: card,
                        start: 'top 85%',
                        toggleActions: 'play none none none'
                    },
                    onComplete: function () {
                        /* trigger shimmer sweep after entrance */
                        shimmer.classList.add('shimmer-sweep');
                    }
                }
            );

            /* icon pulse on hover */
            var icon = card.querySelector('.ach-icon');
            if (icon) {
                card.addEventListener('mouseenter', function () {
                    gsap.to(icon, { scale: 1.18, rotate: 8, duration: 0.35, ease: 'back.out(2)' });
                });
                card.addEventListener('mouseleave', function () {
                    gsap.to(icon, { scale: 1, rotate: 0, duration: 0.3, ease: 'power2.out' });
                });
            }
        });
    }

    /* ─────────────────────────────────────────────────────────
     *  5. SKILL CARD WAVE + TAG HOVER POP
     * ───────────────────────────────────────────────────────── */
    function animateSkills() {
        if (typeof gsap === 'undefined') return;

        /* wave entrance for each card with stagger */
        var skillCards = document.querySelectorAll('.skill-card');
        skillCards.forEach(function (card, i) {
            gsap.fromTo(card,
                { y: 60, opacity: 0, rotateX: 18 },
                {
                    y: 0, opacity: 1, rotateX: 0,
                    duration: 0.9, ease: 'power4.out',
                    delay: i * 0.08,
                    scrollTrigger: {
                        trigger: card,
                        start: 'top 88%',
                        toggleActions: 'play none none none'
                    }
                }
            );

            /* floating glow border on hover */
            card.addEventListener('mouseenter', function () {
                gsap.to(card, { boxShadow: '0 0 0 1.5px rgba(201,148,62,0.6), 0 12px 40px rgba(201,148,62,0.15)', duration: 0.3 });
            });
            card.addEventListener('mouseleave', function () {
                gsap.to(card, { boxShadow: '0 0 0 0px rgba(201,148,62,0)', duration: 0.4 });
            });
        });

        /* individual tag pop on hover */
        document.querySelectorAll('.skill-tags span').forEach(function (tag) {
            tag.addEventListener('mouseenter', function () {
                gsap.to(tag, { scale: 1.12, y: -3, duration: 0.22, ease: 'back.out(2)' });
            });
            tag.addEventListener('mouseleave', function () {
                gsap.to(tag, { scale: 1, y: 0, duration: 0.25, ease: 'power2.out' });
            });
        });
    }

    /* ─────────────────────────────────────────────────────────
     *  6. PROJECT CARD SCAN-LINE ON HOVER
     * ───────────────────────────────────────────────────────── */
    function animateProjects() {
        document.querySelectorAll('.project-card').forEach(function (card) {
            var scanLine = document.createElement('div');
            scanLine.className = 'project-scan-line';
            card.appendChild(scanLine);

            card.addEventListener('mouseenter', function () {
                scanLine.classList.add('scan-active');
            });
            card.addEventListener('mouseleave', function () {
                scanLine.classList.remove('scan-active');
            });

            /* project number count-up on view */
            var numEl = card.querySelector('.project-num');
            if (numEl && typeof gsap !== 'undefined') {
                gsap.fromTo(numEl,
                    { opacity: 0, x: -20 },
                    {
                        opacity: 1, x: 0, duration: 0.6, ease: 'power3.out',
                        scrollTrigger: {
                            trigger: card, start: 'top 82%', toggleActions: 'play none none none'
                        }
                    }
                );
            }
        });
    }

    /* ─────────────────────────────────────────────────────────
     *  7. CONTACT SECTION — glow pulse + letter split reveal
     * ───────────────────────────────────────────────────────── */
    function animateContact() {
        if (typeof gsap === 'undefined') return;

        /* pulsing gold glow on primary button */
        var primaryBtn = document.querySelector('.contact-btn.primary');
        if (primaryBtn) {
            gsap.to(primaryBtn, {
                boxShadow: '0 0 28px rgba(201,148,62,0.55)',
                repeat: -1,
                yoyo: true,
                duration: 1.8,
                ease: 'sine.inOut'
            });
        }

        /* contact info cards: stagger slide */
        gsap.fromTo('.contact-info-card',
            { y: 40, opacity: 0 },
            {
                y: 0, opacity: 1, stagger: 0.15, duration: 0.8, ease: 'power3.out',
                scrollTrigger: { trigger: '.contact-info-grid', start: 'top 85%', toggleActions: 'play none none none' }
            }
        );

        /* social links: bounce in one by one */
        gsap.fromTo('.social-link',
            { scale: 0.6, opacity: 0 },
            {
                scale: 1, opacity: 1, stagger: 0.1, duration: 0.6, ease: 'back.out(2)',
                scrollTrigger: { trigger: '.social-row', start: 'top 88%', toggleActions: 'play none none none' }
            }
        );

        /* hover: each contact-info-card glows */
        document.querySelectorAll('.contact-info-card').forEach(function (c) {
            c.addEventListener('mouseenter', function () {
                gsap.to(c, { borderColor: 'rgba(201,148,62,0.6)', y: -6, duration: 0.3 });
            });
            c.addEventListener('mouseleave', function () {
                gsap.to(c, { borderColor: 'rgba(255,255,255,0.08)', y: 0, duration: 0.4 });
            });
        });
    }

    /* ─────────────────────────────────────────────────────────
     *  8. SECTION HEADING CHARACTER SPLIT REVEAL
     * ───────────────────────────────────────────────────────── */
    function splitHeadings() {
        if (typeof gsap === 'undefined') return;

        document.querySelectorAll('.section-heading').forEach(function (h) {
            /* wrap each word in a span for reveal */
            var html = h.innerHTML;
            /* only split plain text nodes, leave <br> and <em> intact */
            h.innerHTML = html.replace(/(>|^)([^<]+)(<|$)/g, function (_, pre, text, post) {
                var wrapped = text.split(' ').map(function (word) {
                    return word ? '<span class="word-wrap"><span class="word">' + word + '</span></span>' : '';
                }).join(' ');
                return pre + wrapped + post;
            });

            gsap.fromTo(h.querySelectorAll('.word'),
                { y: '110%', opacity: 0 },
                {
                    y: '0%', opacity: 1,
                    stagger: 0.06,
                    duration: 0.8,
                    ease: 'power4.out',
                    scrollTrigger: {
                        trigger: h,
                        start: 'top 88%',
                        toggleActions: 'play none none none'
                    }
                }
            );
        });
    }

    /* ─────────────────────────────────────────────────────────
     *  9. EXPERIENCE SECTION — card blink dots + depth hover
     * ───────────────────────────────────────────────────────── */
    function animateExperience() {
        if (typeof gsap === 'undefined') return;

        document.querySelectorAll('.timeline-card').forEach(function (card) {
            /* depth hover */
            card.addEventListener('mouseenter', function () {
                gsap.to(card, {
                    x: 10,
                    boxShadow: '0 12px 40px rgba(201,148,62,0.18)',
                    borderColor: 'rgba(201,148,62,0.5)',
                    duration: 0.3
                });
            });
            card.addEventListener('mouseleave', function () {
                gsap.to(card, {
                    x: 0,
                    boxShadow: 'none',
                    borderColor: 'rgba(255,255,255,0.08)',
                    duration: 0.4
                });
            });
        });

        /* stat-card about section also gets a tilt */
        document.querySelectorAll('.stat-card').forEach(function (card) {
            card.addEventListener('mousemove', function (e) {
                var r = card.getBoundingClientRect();
                var rx = ((e.clientY - r.top) / r.height - 0.5) * -8;
                var ry = ((e.clientX - r.left) / r.width - 0.5) * 8;
                gsap.to(card, { rotateX: rx, rotateY: ry, duration: 0.3, ease: 'power1.out', transformPerspective: 800 });
            });
            card.addEventListener('mouseleave', function () {
                gsap.to(card, { rotateX: 0, rotateY: 0, duration: 0.5, ease: 'power2.out' });
            });
        });
    }

    /* ─────────────────────────────────────────────────────────
     *  10. FLOATING GOLD PARTICLES — section dividers
     * ───────────────────────────────────────────────────────── */
    function createSectionParticles() {
        document.querySelectorAll('.section-divider').forEach(function (div) {
            for (var i = 0; i < 4; i++) {
                var dot = document.createElement('span');
                dot.className = 'divider-particle';
                dot.style.animationDelay = (i * 0.4) + 's';
                dot.style.left = (15 + i * 20) + 'px';
                div.appendChild(dot);
            }
        });
    }

    /* ─────────────────────────────────────────────────────────
     *  11. HERO SUBTITLE WORD-BY-WORD TYPING EFFECT
     * ───────────────────────────────────────────────────────── */
    function animateHeroDesc() {
        if (typeof gsap === 'undefined') return;
        var desc = document.querySelector('.hero-desc');
        if (!desc) return;

        /* add gold highlight to key words */
        desc.innerHTML = desc.innerHTML
            .replace('smart,', '<mark class="gold-highlight">smart,</mark>')
            .replace('scalable,', '<mark class="gold-highlight">scalable,</mark>')
            .replace('user-centric', '<mark class="gold-highlight">user-centric</mark>');
    }

    /* ─────────────────────────────────────────────────────────
     *  12. SCROLLING PROGRESS LINE (top of page)
     * ───────────────────────────────────────────────────────── */
    function createScrollProgress() {
        var bar = document.createElement('div');
        bar.id = 'scrollProgress';
        document.body.appendChild(bar);

        window.addEventListener('scroll', function () {
            var pct = window.scrollY / (document.documentElement.scrollHeight - window.innerHeight);
            bar.style.width = Math.min(pct * 100, 100) + '%';
        }, { passive: true });
    }

    /* ─────────────────────────────────────────────────────────
     *  13. SECTION LABEL LINE GROW
     * ───────────────────────────────────────────────────────── */
    function animateSectionLabels() {
        if (typeof gsap === 'undefined') return;

        document.querySelectorAll('.line-accent').forEach(function (line) {
            gsap.fromTo(line,
                { scaleX: 0, transformOrigin: 'left center' },
                {
                    scaleX: 1, duration: 0.7, ease: 'power3.out',
                    scrollTrigger: { trigger: line, start: 'top 88%', toggleActions: 'play none none none' }
                }
            );
        });
    }

    /* ─────────────────────────────────────────────────────────
     *  14. ABOUT TEXT — staggered paragraph reveal
     * ───────────────────────────────────────────────────────── */
    function animateAboutText() {
        if (typeof gsap === 'undefined') return;

        gsap.fromTo('.about-text p',
            { y: 30, opacity: 0 },
            {
                y: 0, opacity: 1,
                stagger: 0.18,
                duration: 0.9,
                ease: 'power3.out',
                scrollTrigger: {
                    trigger: '.about-text',
                    start: 'top 82%',
                    toggleActions: 'play none none none'
                }
            }
        );
    }

    /* ─────────────────────────────────────────────────────────
     *  15. FOOTER — fade-up on scroll
     * ───────────────────────────────────────────────────────── */
    function animateFooter() {
        if (typeof gsap === 'undefined') return;
        gsap.fromTo('.footer',
            { opacity: 0, y: 20 },
            {
                opacity: 1, y: 0, duration: 0.8, ease: 'power3.out',
                scrollTrigger: { trigger: '.footer', start: 'top 95%', toggleActions: 'play none none none' }
            }
        );
    }

    /* ─────────────────────────────────────────────────────────
     *  INIT — fire everything when DOM is ready
     * ───────────────────────────────────────────────────────── */
    function init() {
        createOrbCanvas();
        createScrollProgress();
        createMarquee();
        createSectionParticles();
        animateHeroDesc();

        /* GSAP-dependent — wait a tick so GSAP plugins register */
        setTimeout(function () {
            if (typeof gsap !== 'undefined' && typeof ScrollTrigger !== 'undefined') {
                gsap.registerPlugin(ScrollTrigger);
            }
            splitHeadings();
            animateSectionLabels();
            animateTimelineLine();
            animateAchievements();
            animateSkills();
            animateProjects();
            animateContact();
            animateExperience();
            animateAboutText();
            animateFooter();
        }, 200);
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }

}());
