/* ============================================================
   HireMate — "In the field" showcase
   Auto-plays a short film for each service, switches the page
   tone with it, and pauses whenever the visitor takes over.
   ============================================================ */

(function () {
    'use strict';

    var section = document.querySelector('.showcase');
    if (!section) return;

    var videos = Array.prototype.slice.call(section.querySelectorAll('.showcase__video'));
    var panels = Array.prototype.slice.call(section.querySelectorAll('.showcase__panel'));
    var tabs = Array.prototype.slice.call(section.querySelectorAll('.showcase__tab'));
    var bars = tabs.map(function (tab) {
        return tab.querySelector('.showcase__bar i');
    });

    if (!videos.length || videos.length !== tabs.length) return;

    var prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var DURATION = 7000;
    var index = 0;
    var elapsed = 0;
    var lastFrame = 0;
    var isVisible = false;
    var isPaused = false;
    var userPaused = false;
    var playButton = section.querySelector('[data-showcase-play]');

    function updateBar() {
        bars.forEach(function (bar, i) {
            if (!bar) return;
            if (i < index) {
                bar.style.width = '100%';
            } else if (i === index) {
                bar.style.width = Math.min((elapsed / DURATION) * 100, 100).toFixed(2) + '%';
            } else {
                bar.style.width = '0%';
            }
        });
    }

    function goTo(next) {
        index = (next + tabs.length) % tabs.length;
        elapsed = 0;

        var tone = tabs[index].getAttribute('data-tone') || 'amber';
        section.setAttribute('data-tone', tone);

        tabs.forEach(function (tab, i) {
            var active = i === index;
            tab.classList.toggle('is-active', active);
            tab.setAttribute('aria-selected', active ? 'true' : 'false');
            tab.tabIndex = active ? 0 : -1;
        });

        panels.forEach(function (panel, i) {
            panel.classList.toggle('is-active', i === index);
        });

        videos.forEach(function (video, i) {
            var active = i === index;
            video.classList.toggle('is-active', active);

            if (active) {
                video.preload = isVisible ? 'auto' : 'metadata';
                if (isVisible) playActive();
            } else if (!video.paused) {
                video.pause();
            }
        });

        updateBar();
    }

    function step(dir) {
        goTo(index + dir);
    }

    function playActive() {
        if (prefersReduced || !isVisible || document.hidden || userPaused) return;
        var video = videos[index];
        if (!video) return;
        var promise = video.play();
        if (promise && promise.catch) promise.catch(function () {});
    }

    tabs.forEach(function (tab, i) {
        tab.addEventListener('click', function () {
            goTo(i);
        });

        tab.addEventListener('keydown', function (event) {
            if (event.key !== 'ArrowRight' && event.key !== 'ArrowLeft') return;
            event.preventDefault();
            var next = event.key === 'ArrowRight' ? i + 1 : i - 1;
            tabs[(next + tabs.length) % tabs.length].focus();
            goTo(next);
        });
    });

    section.querySelectorAll('[data-showcase-dir]').forEach(function (button) {
        button.addEventListener('click', function () {
            step(parseInt(button.getAttribute('data-showcase-dir'), 10));
        });
    });

    if (playButton) {
        playButton.addEventListener('click', function () {
            userPaused = !userPaused;
            playButton.setAttribute('aria-pressed', userPaused ? 'true' : 'false');
            playButton.setAttribute('aria-label', userPaused ? 'Play the film' : 'Pause the film');

            var icon = playButton.querySelector('i');
            if (icon) {
                icon.classList.toggle('fa-pause', !userPaused);
                icon.classList.toggle('fa-play', userPaused);
            }

            if (userPaused) {
                if (videos[index] && !videos[index].paused) videos[index].pause();
            } else {
                playActive();
            }

            lastFrame = 0;
        });
    }

    var grid = section.querySelector('.showcase__grid');
    if (grid) {
        grid.addEventListener('pointerenter', function () {
            isPaused = true;
        });
        grid.addEventListener('pointerleave', function () {
            isPaused = false;
        });
        grid.addEventListener('focusin', function () {
            isPaused = true;
        });
        grid.addEventListener('focusout', function () {
            isPaused = false;
        });
    }

    if ('IntersectionObserver' in window) {
        var observer = new IntersectionObserver(function (entries) {
            entries.forEach(function (entry) {
                isVisible = entry.isIntersecting;

                if (isVisible) {
                    lastFrame = 0;
                    if (videos[index]) videos[index].preload = 'auto';
                    playActive();
                } else if (videos[index] && !videos[index].paused) {
                    videos[index].pause();
                }
            });
        }, { threshold: 0.25 });
        observer.observe(section);
    } else {
        isVisible = true;
    }

    function frame(now) {
        if (!lastFrame) lastFrame = now;
        var delta = now - lastFrame;
        lastFrame = now;

        if (!prefersReduced && isVisible && !isPaused && !userPaused && !document.hidden) {
            elapsed += delta;
            if (elapsed >= DURATION) {
                goTo(index + 1);
            }
        }

        updateBar();
        window.requestAnimationFrame(frame);
    }

    goTo(0);

    document.addEventListener('visibilitychange', function () {
        if (document.hidden) {
            if (videos[index] && !videos[index].paused) videos[index].pause();
        } else {
            playActive();
        }
    });

    if (!prefersReduced) {
        window.requestAnimationFrame(frame);
    }
})();
