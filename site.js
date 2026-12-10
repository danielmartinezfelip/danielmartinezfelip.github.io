/* site.js — shared behaviour for every page
   ---------------------------------------------------------
   Keep it here so a fix lands once instead of on every page.

     · Footer "last updated" stamp
     · Theme toggle (with an animated transition)
     · Document modal (CV, thesis summary, …)
     · Abstract toggles (animated)          research.html
     · BibTeX cite buttons                  research.html
     · Scroll-to-top button and reading progress bar
     · Mobile hamburger menu
     · Reveal-on-scroll animations
     · Typewriter tagline                   index.html
     · Network background                   index.html

   Every animation is skipped for visitors whose system asks for
   reduced motion.
   --------------------------------------------------------- */
(function () {
    'use strict';

    /* Single source of truth for the footer date — edit this one line. */
    var SITE_UPDATED = 'December 2026';

    /* Fallback document shown by triggers that don't name their own. */
    var CV_SRC = 'https://drive.google.com/file/d/1kkBXlPWw7fP7WqRtiiAlXHvcyDDM0kmU/preview';
    var CV_TITLE = 'Curriculum Vitae';

    var root = document.documentElement;
    var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    /* ── Footer "last updated" stamp ───────────────────────── */
    document.querySelectorAll('.footer-updated').forEach(function (el) {
        el.textContent = 'Updated ' + SITE_UPDATED;
    });

    /* ── Theme toggle ──────────────────────────────────────── */
    var themeToggle = document.getElementById('theme-toggle');

    function isDarkTheme() {
        return root.getAttribute('data-theme') === 'dark'
            || (!root.hasAttribute('data-theme') && window.matchMedia('(prefers-color-scheme: dark)').matches);
    }

    if (themeToggle) {
        themeToggle.addEventListener('click', function () {
            var next = isDarkTheme() ? 'light' : 'dark';
            var apply = function () {
                root.setAttribute('data-theme', next);
                localStorage.setItem('theme', next);
            };

            if (reduceMotion) {
                apply();
                return;
            }

            /* Where supported, the new theme spreads out in a circle from
               the toggle button. */
            if (document.startViewTransition) {
                var rect = themeToggle.getBoundingClientRect();
                var x = rect.left + rect.width / 2;
                var y = rect.top + rect.height / 2;
                var radius = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));

                root.setAttribute('data-vt', 'theme');
                var transition = document.startViewTransition(apply);
                transition.ready.then(function () {
                    root.animate({
                        clipPath: ['circle(0px at ' + x + 'px ' + y + 'px)',
                                   'circle(' + radius + 'px at ' + x + 'px ' + y + 'px)']
                    }, {
                        duration: 500,
                        easing: 'ease-in-out',
                        pseudoElement: '::view-transition-new(root)'
                    });
                }).catch(function () {});
                transition.finished.finally(function () {
                    root.removeAttribute('data-vt');
                });
                return;
            }

            /* Otherwise, fade the colours. */
            root.classList.add('theme-fading');
            apply();
            setTimeout(function () { root.classList.remove('theme-fading'); }, 400);
        });
    }

    /* ── Document modal ────────────────────────────────────── */
    /* Triggers: [data-cv-trigger] opens the CV; [data-modal-trigger]
       opens whatever data-modal-src / data-modal-title name. */
    var modalTriggers = document.querySelectorAll('[data-cv-trigger], [data-modal-trigger]');

    if (modalTriggers.length) {
        var backdrop = document.createElement('div');
        backdrop.className = 'cv-backdrop';
        backdrop.setAttribute('data-cv-close', '');

        var modal = document.createElement('div');
        modal.className = 'cv-modal';
        modal.setAttribute('role', 'dialog');
        modal.setAttribute('aria-modal', 'true');
        modal.setAttribute('aria-labelledby', 'cv-modal-title');
        modal.setAttribute('aria-hidden', 'true');
        modal.innerHTML =
            '<div class="cv-modal-header">'
            + '<h2 class="cv-modal-title" id="cv-modal-title"></h2>'
            + '<button class="cv-close" type="button" data-cv-close>Close</button>'
            + '</div>'
            + '<div class="cv-modal-body"><iframe allowfullscreen loading="lazy"></iframe></div>';

        document.body.appendChild(backdrop);
        document.body.appendChild(modal);

        var modalTitle = modal.querySelector('.cv-modal-title');
        var modalFrame = modal.querySelector('iframe');
        var closeBtn = modal.querySelector('.cv-close');
        var lastFocused = null;

        var openModal = function (trigger) {
            var src = trigger.getAttribute('data-modal-src') || CV_SRC;
            var title = trigger.getAttribute('data-modal-title') || CV_TITLE;

            /* Only reload the iframe when the document actually changes. */
            if (modalFrame.getAttribute('src') !== src) {
                modalFrame.setAttribute('src', src);
            }
            modalFrame.title = title;
            modalTitle.textContent = title;

            lastFocused = document.activeElement;
            document.body.classList.add('cv-modal-open');
            modal.setAttribute('aria-hidden', 'false');
            closeBtn.focus();
        };

        var closeModal = function () {
            document.body.classList.remove('cv-modal-open');
            modal.setAttribute('aria-hidden', 'true');
            if (lastFocused && typeof lastFocused.focus === 'function') {
                lastFocused.focus();
            }
            lastFocused = null;
        };

        modalTriggers.forEach(function (trigger) {
            trigger.addEventListener('click', function (event) {
                event.preventDefault();
                openModal(trigger);
            });
        });

        document.querySelectorAll('[data-cv-close]').forEach(function (el) {
            el.addEventListener('click', closeModal);
        });

        document.addEventListener('keydown', function (event) {
            if (event.key === 'Escape' && document.body.classList.contains('cv-modal-open')) {
                closeModal();
            }
        });
    }

    /* ── Abstract toggles ──────────────────────────────────── */
    /* Opening and closing slide the abstract's height, padding and
       opacity between zero and its natural size. */
    function slide(body, opening) {
        if (body._slide) body._slide.cancel();

        body.classList.add('open');
        if (reduceMotion || !body.animate) {
            body.classList.toggle('open', opening);
            return;
        }

        var cs = getComputedStyle(body);
        var shown = {
            height: body.offsetHeight - parseFloat(cs.borderTopWidth) - parseFloat(cs.borderBottomWidth)
                - parseFloat(cs.paddingTop) - parseFloat(cs.paddingBottom) + 'px',
            paddingTop: cs.paddingTop,
            paddingBottom: cs.paddingBottom,
            marginTop: cs.marginTop,
            opacity: 1
        };
        var hidden = { height: '0px', paddingTop: '0px', paddingBottom: '0px', marginTop: '0px', opacity: 0 };

        body.style.overflow = 'hidden';
        body._slide = body.animate(opening ? [hidden, shown] : [shown, hidden], {
            duration: 280,
            easing: 'cubic-bezier(0.22, 1, 0.36, 1)'
        });
        body._slide.onfinish = function () {
            body._slide = null;
            body.style.overflow = '';
            body.classList.toggle('open', opening);
        };
    }

    document.querySelectorAll('[data-abstract-toggle]').forEach(function (btn) {
        var body = document.getElementById(btn.getAttribute('data-abstract-toggle'));
        if (!body) return;

        /* Set the initial state here rather than on first click, so screen
           readers don't start out being told the abstract is expanded. */
        btn.setAttribute('aria-expanded', 'false');
        btn.setAttribute('aria-controls', body.id);

        btn.addEventListener('click', function () {
            var isOpen = btn.getAttribute('aria-expanded') !== 'true';
            btn.classList.toggle('open', isOpen);
            btn.setAttribute('aria-expanded', String(isOpen));
            slide(body, isOpen);
        });
    });

    /* ── BibTeX cite buttons ───────────────────────────────── */
    function flashCopied(btn) {
        btn.textContent = 'Copied!';
        btn.classList.add('copied');
        setTimeout(function () {
            btn.textContent = 'Cite';
            btn.classList.remove('copied');
        }, 2000);
    }

    function copyFallback(text, done) {
        var ta = document.createElement('textarea');
        ta.value = text;
        ta.setAttribute('readonly', '');
        ta.style.cssText = 'position:fixed;opacity:0;top:0;left:0';
        document.body.appendChild(ta);
        ta.select();
        try {
            document.execCommand('copy');
            done();
        } catch (e) { /* clipboard unavailable — leave the button alone */ }
        document.body.removeChild(ta);
    }

    document.querySelectorAll('.cite-btn').forEach(function (btn) {
        btn.addEventListener('click', function () {
            var bib = btn.getAttribute('data-bib') || '';
            var done = function () { flashCopied(btn); };

            if (navigator.clipboard && navigator.clipboard.writeText) {
                navigator.clipboard.writeText(bib).then(done, function () {
                    copyFallback(bib, done);
                });
            } else {
                copyFallback(bib, done);
            }
        });
    });

    /* ── Scroll-to-top button and reading progress bar ─────── */
    var scrollBtn = document.createElement('button');
    scrollBtn.className = 'scroll-top-btn';
    scrollBtn.setAttribute('aria-label', 'Scroll to top');
    scrollBtn.setAttribute('title', 'Scroll to top');
    scrollBtn.textContent = '↑';
    document.body.appendChild(scrollBtn);

    scrollBtn.addEventListener('click', function () {
        window.scrollTo({ top: 0, behavior: reduceMotion ? 'auto' : 'smooth' });
    });

    /* Pages opt in to the progress bar with <body data-reading-progress>. */
    var progressBar = null;
    if (document.body.hasAttribute('data-reading-progress')) {
        progressBar = document.createElement('div');
        progressBar.className = 'reading-progress';
        progressBar.setAttribute('aria-hidden', 'true');
        document.body.appendChild(progressBar);
    }

    var scrollQueued = false;
    function onScroll() {
        scrollQueued = false;
        scrollBtn.classList.toggle('visible', window.scrollY > 400);
        if (progressBar) {
            var max = document.documentElement.scrollHeight - window.innerHeight;
            var ratio = max > 0 ? Math.min(1, window.scrollY / max) : 0;
            progressBar.style.transform = 'scaleX(' + ratio + ')';
        }
    }
    window.addEventListener('scroll', function () {
        if (!scrollQueued) {
            scrollQueued = true;
            requestAnimationFrame(onScroll);
        }
    }, { passive: true });
    window.addEventListener('resize', onScroll);
    onScroll();

    /* ── Mobile hamburger menu ─────────────────────────────── */
    var header = document.querySelector('header');
    var nav = header ? header.querySelector('nav') : null;

    if (header && nav) {
        nav.classList.add('nav-collapsible');
        nav.id = nav.id || 'site-nav';

        var hamburger = document.createElement('button');
        hamburger.className = 'hamburger';
        hamburger.setAttribute('aria-label', 'Toggle navigation');
        hamburger.setAttribute('aria-expanded', 'false');
        hamburger.setAttribute('aria-controls', nav.id);
        hamburger.innerHTML =
            '<span class="hamburger-line"></span>' +
            '<span class="hamburger-line"></span>' +
            '<span class="hamburger-line"></span>';
        header.insertBefore(hamburger, nav);

        hamburger.addEventListener('click', function () {
            var isOpen = nav.classList.toggle('open');
            hamburger.classList.toggle('open', isOpen);
            hamburger.setAttribute('aria-expanded', String(isOpen));
        });

        /* Close when a nav link is tapped on mobile */
        nav.querySelectorAll('a').forEach(function (link) {
            link.addEventListener('click', function () {
                nav.classList.remove('open');
                hamburger.classList.remove('open');
                hamburger.setAttribute('aria-expanded', 'false');
            });
        });
    }

    /* ── Reveal on scroll ──────────────────────────────────── */
    /* Content below the fold fades and slides up as it comes into view.
       Content already on screen is left alone (the page transition covers
       it), except the conference timeline, whose entries always appear one
       after another. Elements that appear together are staggered. */
    var REVEAL = '.section-heading, .year-label, .paper-entry, .teaching-entry, '
        + '.tl-entry, .profile-main > *';
    var ALWAYS_ANIMATE = '.tl-entry';

    if (!reduceMotion && 'IntersectionObserver' in window) {
        var revealObserver = new IntersectionObserver(function (entries) {
            var shown = 0;
            entries.forEach(function (entry) {
                if (!entry.isIntersecting) return;
                entry.target.style.setProperty('--reveal-delay', Math.min(shown, 8) * 80 + 'ms');
                entry.target.classList.add('is-visible');
                revealObserver.unobserve(entry.target);
                shown += 1;
            });
        }, { rootMargin: '0px 0px -8% 0px' });

        var toReveal = Array.prototype.filter.call(document.querySelectorAll(REVEAL), function (el) {
            return el.matches(ALWAYS_ANIMATE) || el.getBoundingClientRect().top >= window.innerHeight;
        });

        /* Hide them instantly (no fade-out), then fade them in when seen. */
        toReveal.forEach(function (el) {
            el.style.transition = 'none';
            el.classList.add('reveal');
        });
        void document.body.offsetHeight;
        toReveal.forEach(function (el) {
            el.style.transition = '';
            revealObserver.observe(el);
        });
    }

    /* ── Typewriter tagline (index.html) ───────────────────── */
    /* <p data-typewriter="A|B|C">A</p> types and deletes each phrase in
       turn. Screen readers get the full list once, not the animation. */
    var typewriter = document.querySelector('[data-typewriter]');
    if (typewriter && !reduceMotion) {
        var phrases = typewriter.getAttribute('data-typewriter').split('|');
        typewriter.setAttribute('aria-label', phrases.join(', '));
        typewriter.textContent = '';

        var typed = document.createElement('span');
        typed.setAttribute('aria-hidden', 'true');
        typed.textContent = phrases[0];
        var caret = document.createElement('span');
        caret.className = 'typewriter-caret';
        caret.setAttribute('aria-hidden', 'true');
        typewriter.appendChild(typed);
        typewriter.appendChild(caret);

        var phrase = 0;
        var chars = phrases[0].length;
        var deleting = true;

        var tick = function () {
            var text = phrases[phrase];
            var delay;
            if (deleting) {
                chars -= 1;
                delay = 35;
                if (chars === 0) {
                    deleting = false;
                    phrase = (phrase + 1) % phrases.length;
                    delay = 350;
                }
            } else {
                chars += 1;
                delay = 70;
                if (chars === text.length) {
                    deleting = true;
                    delay = 2200;
                }
            }
            typed.textContent = phrases[phrase].slice(0, chars);
            setTimeout(tick, delay);
        };
        setTimeout(tick, 2600);
    }

    /* ── Network background (index.html) ───────────────────── */
    /* Faint dots drift and link up when close, behind the page.
       Opt in with <body data-network-background>. */
    if (document.body.hasAttribute('data-network-background') && !reduceMotion) {
        var canvas = document.createElement('canvas');
        canvas.className = 'network-bg';
        canvas.setAttribute('aria-hidden', 'true');
        document.body.insertBefore(canvas, document.body.firstChild);

        var ctx = canvas.getContext('2d');
        var LINK = 140;
        var nodes = [];
        var width = 0;
        var height = 0;
        var colour = '37, 99, 235';
        var frame = null;

        var readColour = function () {
            colour = isDarkTheme() ? '96, 165, 250' : '37, 99, 235';
        };

        var resize = function () {
            var dpr = Math.min(window.devicePixelRatio || 1, 2);
            width = window.innerWidth;
            height = window.innerHeight;
            canvas.width = width * dpr;
            canvas.height = height * dpr;
            ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

            var count = Math.round(Math.min(90, (width * height) / 16000));
            while (nodes.length < count) {
                nodes.push({
                    x: Math.random() * width,
                    y: Math.random() * height,
                    vx: (Math.random() - 0.5) * 0.25,
                    vy: (Math.random() - 0.5) * 0.25
                });
            }
            nodes.length = count;
        };

        var draw = function () {
            ctx.clearRect(0, 0, width, height);
            for (var i = 0; i < nodes.length; i++) {
                var a = nodes[i];
                a.x += a.vx;
                a.y += a.vy;
                if (a.x < 0 || a.x > width) a.vx *= -1;
                if (a.y < 0 || a.y > height) a.vy *= -1;

                for (var j = i + 1; j < nodes.length; j++) {
                    var b = nodes[j];
                    var d = Math.hypot(a.x - b.x, a.y - b.y);
                    if (d < LINK) {
                        ctx.strokeStyle = 'rgba(' + colour + ',' + (0.16 * (1 - d / LINK)) + ')';
                        ctx.lineWidth = 1;
                        ctx.beginPath();
                        ctx.moveTo(a.x, a.y);
                        ctx.lineTo(b.x, b.y);
                        ctx.stroke();
                    }
                }
                ctx.fillStyle = 'rgba(' + colour + ', 0.28)';
                ctx.beginPath();
                ctx.arc(a.x, a.y, 1.8, 0, Math.PI * 2);
                ctx.fill();
            }
            frame = requestAnimationFrame(draw);
        };

        readColour();
        resize();
        draw();

        window.addEventListener('resize', resize);
        new MutationObserver(readColour).observe(root, { attributes: true, attributeFilter: ['data-theme'] });
        window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', readColour);

        /* Stop drawing while the tab is hidden. */
        document.addEventListener('visibilitychange', function () {
            if (document.hidden) {
                cancelAnimationFrame(frame);
                frame = null;
            } else if (!frame) {
                draw();
            }
        });
    }

})();
