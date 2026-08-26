/* ============================================
   SUGHAN PV — Portfolio Scripts
   Custom cursor, scroll animations, particles,
   smooth nav, video modal, live clock
   ============================================ */

document.addEventListener('DOMContentLoaded', () => {
    // ========== LOADER ==========
    const loader = document.getElementById('loader');
    window.addEventListener('load', () => {
        setTimeout(() => loader.classList.add('hidden'), 1200);
    });

    // ========== CUSTOM CURSOR ==========
    const dot = document.getElementById('cursorDot');
    const outline = document.getElementById('cursorOutline');
    let mouseX = 0, mouseY = 0, outX = 0, outY = 0;

    document.addEventListener('mousemove', (e) => {
        mouseX = e.clientX;
        mouseY = e.clientY;
        dot.style.left = mouseX + 'px';
        dot.style.top = mouseY + 'px';
    });

    function animateCursor() {
        outX += (mouseX - outX) * 0.12;
        outY += (mouseY - outY) * 0.12;
        outline.style.left = outX + 'px';
        outline.style.top = outY + 'px';
        requestAnimationFrame(animateCursor);
    }
    animateCursor();

    // Hover effects on interactive elements
    const hoverEls = document.querySelectorAll('a, button, .project-card, .skill-card, .achievement-card, .stat-card, .contact-btn, .timeline-card');
    hoverEls.forEach(el => {
        el.addEventListener('mouseenter', () => { dot.classList.add('hover'); outline.classList.add('hover'); });
        el.addEventListener('mouseleave', () => { dot.classList.remove('hover'); outline.classList.remove('hover'); });
    });

    // ========== NAVIGATION ==========
    const navbar = document.getElementById('navbar');
    const hamburger = document.getElementById('hamburger');
    const mobileMenu = document.getElementById('mobileMenu');
    let lastScroll = 0;

    window.addEventListener('scroll', () => {
        const currentScroll = window.scrollY;
        if (currentScroll > lastScroll && currentScroll > 120) {
            navbar.classList.add('hidden');
        } else {
            navbar.classList.remove('hidden');
        }
        lastScroll = currentScroll;
        updateActiveSection();
    }, { passive: true });

    hamburger.addEventListener('click', () => {
        hamburger.classList.toggle('active');
        mobileMenu.classList.toggle('active');
        document.body.style.overflow = mobileMenu.classList.contains('active') ? 'hidden' : '';
    });

    // Close mobile menu on link click
    document.querySelectorAll('.mobile-link').forEach(link => {
        link.addEventListener('click', () => {
            hamburger.classList.remove('active');
            mobileMenu.classList.remove('active');
            document.body.style.overflow = '';
        });
    });

    // ========== ACTIVE SECTION TRACKING ==========
    const sections = document.querySelectorAll('section');
    const navLinks = document.querySelectorAll('.nav-link');
    const sectionDots = document.querySelectorAll('.section-dot');

    function updateActiveSection() {
        let current = '';
        sections.forEach(section => {
            const top = section.offsetTop - 200;
            if (window.scrollY >= top) current = section.getAttribute('id');
        });
        navLinks.forEach(link => {
            link.classList.toggle('active', link.dataset.section === current);
        });
        sectionDots.forEach(dot => {
            const href = dot.getAttribute('href').substring(1);
            dot.classList.toggle('active', href === current);
        });
    }

    // ========== LIVE CLOCK ==========
    const navTime = document.getElementById('navTime');
    function updateClock() {
        const now = new Date();
        navTime.textContent = now.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: true, timeZone: 'Asia/Kolkata' });
    }
    updateClock();
    setInterval(updateClock, 1000);

    // ========== DESIGNER GSAP SCROLL ANIMATIONS ==========
    if (typeof gsap !== 'undefined' && typeof ScrollTrigger !== 'undefined') {
        gsap.registerPlugin(ScrollTrigger);

        // Safe defaults: toggleActions ensures elements become visible even if scroll is skipped
        const defaultTrigger = { start: 'top 88%', toggleActions: 'play none none none' };

        // 1. Hero Section Cinematic Entrance
        const heroTl = gsap.timeline({ delay: 1.4 }); // after loader
        heroTl
            .fromTo('.hero-tagline', { y: 30, opacity: 0 }, { y: 0, opacity: 1, duration: 0.8, ease: 'power3.out' })
            .fromTo('.hero-title', { y: 60, opacity: 0 }, { y: 0, opacity: 1, duration: 1, ease: 'power4.out' }, '-=0.4')
            .fromTo('.hero-desc', { y: 30, opacity: 0 }, { y: 0, opacity: 1, duration: 0.8, ease: 'power3.out' }, '-=0.5')
            .fromTo('.hero-stats', { y: 30, opacity: 0 }, { y: 0, opacity: 1, duration: 0.8, ease: 'power2.out' }, '-=0.4')
            .fromTo('.hero-actions', { y: 30, opacity: 0 }, { y: 0, opacity: 1, duration: 0.8, ease: 'power3.out' }, '-=0.3');

        // 2. About Section — image scales up, text slides in
        gsap.fromTo('.about-img-wrapper',
            { scale: 0.9, opacity: 0, y: 40 },
            { scale: 1, opacity: 1, y: 0, duration: 1.2, ease: 'power4.out', scrollTrigger: { trigger: '.about-grid', ...defaultTrigger } }
        );
        gsap.fromTo('.about-text',
            { x: 60, opacity: 0 },
            { x: 0, opacity: 1, duration: 1, ease: 'power3.out', scrollTrigger: { trigger: '.about-text', ...defaultTrigger } }
        );

        // 3. Section Labels & Headings — elegant fade + slide
        gsap.utils.toArray('.section-label').forEach(el => {
            gsap.fromTo(el, { x: -30, opacity: 0 }, { x: 0, opacity: 1, duration: 0.7, ease: 'power3.out', scrollTrigger: { trigger: el, ...defaultTrigger } });
        });
        gsap.utils.toArray('.section-heading').forEach(el => {
            gsap.fromTo(el, { y: 40, opacity: 0 }, { y: 0, opacity: 1, duration: 1, ease: 'power4.out', scrollTrigger: { trigger: el, ...defaultTrigger } });
        });

        // 4. Staggered Grid Cards — skills, achievements, stats bounce in
        gsap.utils.toArray('.skills-grid, .achievement-grid, .stats-row').forEach(grid => {
            gsap.fromTo(grid.children,
                { y: 50, opacity: 0 },
                { y: 0, opacity: 1, duration: 0.7, stagger: 0.12, ease: 'back.out(1.4)', scrollTrigger: { trigger: grid, ...defaultTrigger } }
            );
        });

        // 5. Timeline Items — slide in from left
        gsap.utils.toArray('.timeline-item').forEach(item => {
            gsap.fromTo(item,
                { x: -50, opacity: 0 },
                { x: 0, opacity: 1, duration: 0.8, ease: 'power3.out', scrollTrigger: { trigger: item, ...defaultTrigger } }
            );
        });

        // 6. Project Cards — fade up with subtle scale
        gsap.utils.toArray('.project-card').forEach(card => {
            gsap.fromTo(card,
                { y: 60, opacity: 0, scale: 0.97 },
                { y: 0, opacity: 1, scale: 1, duration: 1, ease: 'power4.out', scrollTrigger: { trigger: card, ...defaultTrigger } }
            );
            // Inner image parallax scrub
            const img = card.querySelector('.project-image img');
            if (img) {
                gsap.fromTo(img, { yPercent: -10 }, {
                    yPercent: 10, ease: 'none',
                    scrollTrigger: { trigger: card, start: 'top bottom', end: 'bottom top', scrub: true }
                });
            }
        });

        // 7. Contact Section
        gsap.fromTo('.contact-container',
            { y: 50, opacity: 0 },
            { y: 0, opacity: 1, duration: 1, ease: 'power3.out', scrollTrigger: { trigger: '.contact', ...defaultTrigger } }
        );

        // 8. Quotes
        gsap.utils.toArray('.exp-quote').forEach(q => {
            gsap.fromTo(q, { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: 0.8, ease: 'power2.out', scrollTrigger: { trigger: q, ...defaultTrigger } });
        });

    } else {
        // Fallback: if GSAP fails to load, make sure everything is visible
        document.querySelectorAll('.reveal-left, .reveal-right, .reveal-up, .anim-slide-up').forEach(el => {
            el.style.opacity = '1';
            el.style.transform = 'none';
        });
    }

    // ========== INLINE VIDEO PLAYBACK ==========
    const videoPlayBtn = document.getElementById('videoPlayBtn');
    const inlineVideo = document.getElementById('inlineVideo');
    const aboutImgWrapper = document.querySelector('.about-img-wrapper');

    if (videoPlayBtn && inlineVideo) {
        videoPlayBtn.addEventListener('click', () => {
            aboutImgWrapper.classList.add('playing');
            inlineVideo.classList.add('playing');
            inlineVideo.play();
        });

        // Return to normal when video ends
        inlineVideo.addEventListener('ended', () => {
            aboutImgWrapper.classList.remove('playing');
            inlineVideo.classList.remove('playing');
        });
    }

    // ========== SMOOTH SCROLL ==========
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', (e) => {
            e.preventDefault();
            const target = document.querySelector(anchor.getAttribute('href'));
            if (target) {
                target.scrollIntoView({ behavior: 'smooth', block: 'start' });
            }
        });
    });

    // ========== PARTICLE CANVAS ==========
    const canvas = document.getElementById('particleCanvas');
    if (canvas) {
        const ctx = canvas.getContext('2d');
        let particles = [];
        const particleCount = 60;

        function resizeCanvas() {
            canvas.width = canvas.parentElement.offsetWidth;
            canvas.height = canvas.parentElement.offsetHeight;
        }
        resizeCanvas();
        window.addEventListener('resize', resizeCanvas);

        class Particle {
            constructor() { this.reset(); }
            reset() {
                this.x = Math.random() * canvas.width;
                this.y = Math.random() * canvas.height;
                this.size = Math.random() * 2 + 0.5;
                this.speedX = (Math.random() - 0.5) * 0.4;
                this.speedY = (Math.random() - 0.5) * 0.4;
                this.opacity = Math.random() * 0.3 + 0.1;
            }
            update() {
                this.x += this.speedX;
                this.y += this.speedY;
                if (this.x < 0 || this.x > canvas.width) this.speedX *= -1;
                if (this.y < 0 || this.y > canvas.height) this.speedY *= -1;
            }
            draw() {
                ctx.beginPath();
                ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
                ctx.fillStyle = `rgba(201, 148, 62, ${this.opacity})`;
                ctx.fill();
            }
        }

        for (let i = 0; i < particleCount; i++) particles.push(new Particle());

        function animateParticles() {
            ctx.clearRect(0, 0, canvas.width, canvas.height);
            particles.forEach(p => { p.update(); p.draw(); });

            // Draw connections
            for (let i = 0; i < particles.length; i++) {
                for (let j = i + 1; j < particles.length; j++) {
                    const dx = particles[i].x - particles[j].x;
                    const dy = particles[i].y - particles[j].y;
                    const dist = Math.sqrt(dx * dx + dy * dy);
                    if (dist < 120) {
                        ctx.beginPath();
                        ctx.moveTo(particles[i].x, particles[i].y);
                        ctx.lineTo(particles[j].x, particles[j].y);
                        ctx.strokeStyle = `rgba(201, 148, 62, ${0.06 * (1 - dist / 120)})`;
                        ctx.lineWidth = 0.5;
                        ctx.stroke();
                    }
                }
            }
            requestAnimationFrame(animateParticles);
        }
        animateParticles();
    }

    // ========== PARALLAX SETTING REMOVED TO PREVENT SLIDING EDGE ==========

    // ========== TILT EFFECT ON PROJECT CARDS ==========
    document.querySelectorAll('.project-card').forEach(card => {
        card.addEventListener('mousemove', (e) => {
            const rect = card.getBoundingClientRect();
            const x = e.clientX - rect.left;
            const y = e.clientY - rect.top;
            const centerX = rect.width / 2;
            const centerY = rect.height / 2;
            const rotateX = (y - centerY) / centerY * -3;
            const rotateY = (x - centerX) / centerX * 3;
            card.style.transform = `perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) translateY(-4px)`;
        });
        card.addEventListener('mouseleave', () => {
            card.style.transform = 'perspective(1000px) rotateX(0) rotateY(0) translateY(0)';
        });
    });

    // ========== COUNTER ANIMATION ==========
    const statNums = document.querySelectorAll('.hero-stats .stat-num');
    let countersAnimated = false;

    function animateCounters() {
        if (countersAnimated) return;
        countersAnimated = true;
        statNums.forEach(el => {
            const text = el.textContent;
            const match = text.match(/(\d+)/);
            if (match) {
                const target = parseInt(match[1]);
                const suffix = text.replace(match[1], '');
                let count = 0;
                const increment = Math.ceil(target / 40);
                const timer = setInterval(() => {
                    count += increment;
                    if (count >= target) { count = target; clearInterval(timer); }
                    el.textContent = count + suffix;
                }, 40);
            }
        });
    }

    // Trigger counters when hero is visible
    const heroObserver = new IntersectionObserver((entries) => {
        if (entries[0].isIntersecting) animateCounters();
    }, { threshold: 0.5 });
    const heroSection = document.getElementById('home');
    if (heroSection) heroObserver.observe(heroSection);

    // ========== MAGNETIC BUTTON EFFECT ==========
    document.querySelectorAll('.contact-btn, .project-btn').forEach(btn => {
        btn.addEventListener('mousemove', (e) => {
            const rect = btn.getBoundingClientRect();
            const x = e.clientX - rect.left - rect.width / 2;
            const y = e.clientY - rect.top - rect.height / 2;
            btn.style.transform = `translate(${x * 0.15}px, ${y * 0.15}px)`;
        });
        btn.addEventListener('mouseleave', () => {
            btn.style.transform = 'translate(0, 0)';
        });
    });

    // ========== TEXT SCRAMBLE EFFECT ON HOVER ==========
    document.querySelectorAll('.nav-link, .mobile-link').forEach(link => {
        const originalText = link.textContent;
        const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
        let interval;

        link.addEventListener('mouseenter', () => {
            let iteration = 0;
            clearInterval(interval);
            interval = setInterval(() => {
                link.textContent = originalText.split('').map((char, idx) => {
                    if (idx < iteration) return originalText[idx];
                    return chars[Math.floor(Math.random() * 26)];
                }).join('');
                if (iteration >= originalText.length) clearInterval(interval);
                iteration += 1 / 2;
            }, 30);
        });

        link.addEventListener('mouseleave', () => {
            clearInterval(interval);
            link.textContent = originalText;
        });
    });
});
