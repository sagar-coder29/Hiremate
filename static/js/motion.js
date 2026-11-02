/* ============================================================
   HireMate — Motion
   Shared behaviour for every page:
   reveals, stagger, nav state, scroll progress, hero exit,
   card spotlight/tilt, stat counters.
   ============================================================ */

(function () {
    'use strict';

    var root = document.documentElement;
    var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

    /* --------------------------------------------------------
       1. Mark reveal targets
       -------------------------------------------------------- */

    var GROUPS = [
        ['.services-grid', '.service-card'],
        ['.steps-grid', '.step-card'],
        ['.trust-grid', '.trust-card'],
        ['.stats-grid', '.stats-card-horizontal'],
        ['.charts-grid', '.chart-card'],
        ['.worker-grid', '.worker-card'],
        ['.bookings-list, .booking-list', '.booking-card'],
        ['.dashboard-grid', '.stat-card'],
        ['.action-grid', '.action-card'],
        ['.footer-grid', '.footer-col']
    ];

    var SINGLES = [
        '.section-title',
        '.section-subtitle',
        '.page-header',
        '.cta-content',
        '.form-card',
        '.glass-card',
        '.detail-card',
        '.auth-section',
        '.empty-state',
        '.filter-sidebar',
        '.chart-header',
        '.stats-content'
    ].join(',');

    function markReveals() {
        GROUPS.forEach(function (pair) {
            var containers = document.querySelectorAll(pair[0]);
            containers.forEach(function (container) {
                var items = container.querySelectorAll(pair[1]);
                items.forEach(function (el, i) {
                    if (el.hasAttribute('data-reveal') || el.classList.contains('fade-in')) return;
                    if (el.closest('[data-reveal]')) return;
                    el.setAttribute('data-reveal', 'up');
                    el.style.setProperty('--d', Math.min(i * 60, 420) + 'ms');
                });
            });
        });

        document.querySelectorAll(SINGLES).forEach(function (el) {
            if (el.hasAttribute('data-reveal') || el.classList.contains('fade-in')) return;
            if (el.closest('[data-reveal]')) return;
            el.setAttribute('data-reveal', 'up');
        });
    }

    function initReveals() {
        document.querySelectorAll('.fade-in').forEach(function (el) {
            var match = el.className.match(/fade-in-delay-(\d)/);
            if (match) {
                el.style.setProperty('--d', (parseInt(match[1], 10) * 70) + 'ms');
            }
        });

        var targets = document.querySelectorAll('[data-reveal], .fade-in');
        if (!targets.length) return;

        if (reduceMotion || !('IntersectionObserver' in window)) {
            targets.forEach(function (el) { el.classList.add('is-in'); });
            return;
        }

        var observer = new IntersectionObserver(function (entries) {
            entries.forEach(function (entry) {
                if (!entry.isIntersecting) return;
                entry.target.classList.add('is-in');
                observer.unobserve(entry.target);
            });
        }, { rootMargin: '0px 0px -6% 0px', threshold: 0.06 });

        targets.forEach(function (el) { observer.observe(el); });
    }

    /* --------------------------------------------------------
       2. Nav, scroll progress, hero exit
       -------------------------------------------------------- */

    var navbar = document.querySelector('.navbar');
    var progressBar = document.querySelector('.scroll-progress span');
    var hero = document.querySelector('.hero');
    var heroHeight = hero ? hero.offsetHeight : 0;
    var lastScrolled = null;
    var lastExit = -1;
    var ticking = false;

    function readScroll() {
        var y = window.scrollY || window.pageYOffset;

        if (navbar) {
            var scrolled = y > 8;
            if (scrolled !== lastScrolled) {
                navbar.classList.toggle('is-scrolled', scrolled);
                lastScrolled = scrolled;
            }
        }

        if (progressBar) {
            var max = document.documentElement.scrollHeight - window.innerHeight;
            var ratio = max > 0 ? Math.min(y / max, 1) : 0;
            progressBar.style.transform = 'scaleX(' + ratio.toFixed(4) + ')';
        }

        if (hero && heroHeight > 0) {
            var exit = Math.min(Math.max(y / (heroHeight * 0.9), 0), 1);
            if (Math.abs(exit - lastExit) > 0.004) {
                hero.style.setProperty('--hero-exit', exit.toFixed(3));
                lastExit = exit;
            }
        }

        ticking = false;
    }

    function onScroll() {
        if (ticking) return;
        ticking = true;
        window.requestAnimationFrame(readScroll);
    }

    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', function () {
        heroHeight = hero ? hero.offsetHeight : 0;
        onScroll();
    }, { passive: true });

    /* --------------------------------------------------------
       3. Pointer spotlight on cards
       -------------------------------------------------------- */

    function initSpotlight() {
        if (!finePointer || reduceMotion) return;

        document.querySelectorAll('[data-spotlight]').forEach(function (el) {
            var frame = 0;
            var x = 0;
            var y = 0;

            el.addEventListener('pointermove', function (event) {
                if (event.pointerType !== 'mouse') return;
                var rect = el.getBoundingClientRect();
                x = event.clientX - rect.left;
                y = event.clientY - rect.top;

                if (frame) return;
                frame = window.requestAnimationFrame(function () {
                    frame = 0;
                    el.style.setProperty('--mx', x.toFixed(1) + 'px');
                    el.style.setProperty('--my', y.toFixed(1) + 'px');
                });
            }, { passive: true });
        });
    }

    /* --------------------------------------------------------
       4. Tilt with spring-like settling
       -------------------------------------------------------- */

    function initTilt() {
        if (!finePointer || reduceMotion) return;

        document.querySelectorAll('[data-tilt]').forEach(function (el) {
            var max = parseFloat(el.getAttribute('data-tilt')) || 5;
            var targetX = 0;
            var targetY = 0;
            var currentX = 0;
            var currentY = 0;
            var frame = 0;

            function settle() {
                currentX += (targetX - currentX) * 0.14;
                currentY += (targetY - currentY) * 0.14;

                var settled = Math.abs(targetX - currentX) < 0.02 && Math.abs(targetY - currentY) < 0.02;

                if (settled) {
                    frame = 0;
                    if (targetX === 0 && targetY === 0) {
                        el.style.transform = '';
                        el.classList.remove('is-tilting');
                    }
                    return;
                }

                el.style.transform =
                    'perspective(900px) rotateX(' + currentX.toFixed(2) + 'deg) ' +
                    'rotateY(' + currentY.toFixed(2) + 'deg) scale3d(1.012, 1.012, 1.012)';

                frame = window.requestAnimationFrame(settle);
            }

            el.addEventListener('pointermove', function (event) {
                if (event.pointerType !== 'mouse') return;
                var rect = el.getBoundingClientRect();
                var px = (event.clientX - rect.left) / rect.width - 0.5;
                var py = (event.clientY - rect.top) / rect.height - 0.5;

                targetY = px * max * 2;
                targetX = -py * max * 2;
                el.classList.add('is-tilting');

                if (!frame) frame = window.requestAnimationFrame(settle);
            }, { passive: true });

            el.addEventListener('pointerleave', function () {
                targetX = 0;
                targetY = 0;
                if (!frame) frame = window.requestAnimationFrame(settle);
            });
        });
    }

    /* --------------------------------------------------------
       5. Counters (dashboard + stats section)
       -------------------------------------------------------- */

    function initCounters() {
        var counters = document.querySelectorAll('.stats-value[data-count], .stat-value[data-count]');
        if (!counters.length) return;

        function format(value) {
            return value.toLocaleString('en-IN');
        }

        function run(el) {
            var target = parseInt(el.getAttribute('data-count'), 10);
            if (isNaN(target)) return;

            if (reduceMotion) {
                el.textContent = format(target);
                return;
            }

            var duration = 1500;
            var start = performance.now();

            function tick(now) {
                var progress = Math.min((now - start) / duration, 1);
                var eased = 1 - Math.pow(1 - progress, 3);
                el.textContent = format(Math.round(target * eased));
                if (progress < 1) window.requestAnimationFrame(tick);
            }

            window.requestAnimationFrame(tick);
        }

        if (!('IntersectionObserver' in window)) {
            counters.forEach(run);
            return;
        }

        var observer = new IntersectionObserver(function (entries) {
            entries.forEach(function (entry) {
                if (!entry.isIntersecting) return;
                run(entry.target);
                observer.unobserve(entry.target);
            });
        }, { threshold: 0.4 });

        counters.forEach(function (el) { observer.observe(el); });
    }

    /* --------------------------------------------------------
       6. Small niceties
       -------------------------------------------------------- */

    function initNavEscape() {
        var navToggle = document.getElementById('navToggle');
        var navLinks = document.getElementById('navLinks');
        if (!navToggle || !navLinks) return;

        document.addEventListener('keydown', function (event) {
            if (event.key !== 'Escape') return;
            navLinks.classList.remove('active');
            navToggle.setAttribute('aria-expanded', 'false');
        });
    }

    function init() {
        markReveals();
        initReveals();

        // Cards that respond to the pointer
        document.querySelectorAll('.service-card, .worker-card, .trust-card, .step-card, .chart-card')
            .forEach(function (el) { el.setAttribute('data-spotlight', ''); });

        document.querySelectorAll('.service-card').forEach(function (el) {
            el.setAttribute('data-tilt', '5');
        });

        initSpotlight();
        initTilt();
        initCounters();
        initNavEscape();
        readScroll();
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }

    // Re-scan after bfcache restore so reveals never stay hidden
    window.addEventListener('pageshow', function (event) {
        if (!event.persisted) return;
        document.querySelectorAll('[data-reveal], .fade-in').forEach(function (el) {
            el.classList.add('is-in');
        });
    });

    root.classList.add('motion-ready');
})();
