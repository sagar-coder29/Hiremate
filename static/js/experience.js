/* ============================================================
   HireMate — shared experience helpers
   Ambient video playback, reduced-motion handling and the demo
   login shortcuts.
   ============================================================ */

(function () {
    'use strict';

    var prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var ambientVideos = Array.prototype.slice.call(
        document.querySelectorAll('video[data-ambient]')
    );

    if (ambientVideos.length) {
        if (prefersReduced) {
            ambientVideos.forEach(function (video) {
                video.removeAttribute('autoplay');
                video.pause();
            });
        } else if ('IntersectionObserver' in window) {
            var observer = new IntersectionObserver(function (entries) {
                entries.forEach(function (entry) {
                    var video = entry.target;
                    if (entry.isIntersecting) {
                        var promise = video.play();
                        if (promise && promise.catch) promise.catch(function () {});
                    } else if (!video.paused) {
                        video.pause();
                    }
                });
            }, { threshold: 0.15 });

            ambientVideos.forEach(function (video) {
                observer.observe(video);
            });
        }
    }

    // Mobile filter drawer on the worker list.
    document.querySelectorAll('[data-filter-toggle]').forEach(function (button) {
        var targetId = button.getAttribute('aria-controls');
        var target = targetId ? document.getElementById(targetId) : null;
        if (!target) return;

        button.addEventListener('click', function () {
            var open = target.classList.toggle('is-open');
            button.classList.toggle('is-open', open);
            button.setAttribute('aria-expanded', open ? 'true' : 'false');

            if (open) {
                target.scrollIntoView({
                    behavior: prefersReduced ? 'auto' : 'smooth',
                    block: 'nearest'
                });
            }
        });
    });

    // One-tap demo login for pitches and judges.
    document.querySelectorAll('[data-demo-user]').forEach(function (button) {
        button.addEventListener('click', function () {
            var username = document.getElementById('id_username');
            var password = document.getElementById('id_password');

            if (username) {
                username.value = button.getAttribute('data-demo-user');
                username.dispatchEvent(new Event('input', { bubbles: true }));
            }
            if (password) {
                password.value = button.getAttribute('data-demo-pass') || 'demo1234';
                password.dispatchEvent(new Event('input', { bubbles: true }));
            }

            var label = button.querySelector('span');
            var original = label ? label.textContent : '';
            if (label) label.textContent = 'Filled — press Login';
            window.setTimeout(function () {
                if (label) label.textContent = original;
            }, 2600);

            if (username) username.focus();
        });
    });
})();
