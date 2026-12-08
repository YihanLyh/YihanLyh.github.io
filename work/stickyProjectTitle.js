/* Sticky project section nav — builds a slim right-edge handle + a VERTICAL
   table of contents from .heading1 and every h3.secTitle. Hover reveals the
   panel (CSS); click toggles it (touch/keyboard). Reveals only after the hero
   title scrolls away. Shared asset — paired with stickyProjectTitle.css. */
(function () {
    var hero = document.querySelector('.heading1');
    var nav = document.querySelector('.stickyProjectTitle');
    if (!hero || !nav) return;

    // Only numbered section titles (00, 01, …) belong in the TOC. Intro blocks
    // such as 概述 / 关键部分 (Outcome lead / Featured Outputs) have no secNum
    // and are deliberately excluded.
    var headings = Array.prototype.slice.call(document.querySelectorAll('h3.secTitle'))
        .filter(function (h) { return !!h.querySelector('.secNum'); });
    if (!headings.length) return;

    var zh = document.documentElement.lang === 'zh';

    // 0) Inner unit (handle + panel) slides out together on hover/click.
    var inner = document.createElement('div');
    inner.className = 'sptInner';

    var handle = document.createElement('button');
    handle.type = 'button';
    handle.className = 'sptHandle';
    handle.textContent = zh ? '章节目录' : 'CONTENTS';
    handle.setAttribute('aria-label', zh ? '展开章节目录' : 'Toggle sections');
    handle.setAttribute('aria-expanded', 'false');

    var panel = document.createElement('div');
    panel.className = 'sptPanel';
    inner.appendChild(handle);
    inner.appendChild(panel);
    nav.appendChild(inner);

    function setOpen(open) {
        nav.classList.toggle('spt-open', open);
        handle.setAttribute('aria-expanded', open ? 'true' : 'false');
    }
    handle.addEventListener('click', function (e) {
        e.stopPropagation();
        setOpen(!nav.classList.contains('spt-open'));
    });
    // Mouse users: the panel is hover-driven; retract any click-lock on leave.
    nav.addEventListener('mouseleave', function () {
        if (nav.classList.contains('spt-open')) setOpen(false);
    });
    document.addEventListener('click', function (e) {
        if (!nav.contains(e.target)) setOpen(false);
    });

    // 1) Project title (strip emoji into its own accent span).
    var heroText = hero.textContent.trim();
    var titleEl = document.createElement('span');
    titleEl.className = 'sptTitle';
    var emojiMatch = heroText.match(/(\s*\p{Extended_Pictographic}.*)$/u);
    if (emojiMatch) {
        titleEl.appendChild(document.createTextNode(heroText.slice(0, emojiMatch.index)));
        var em = document.createElement('span');
        em.className = 'sptEmoji';
        em.textContent = emojiMatch[1];
        titleEl.appendChild(em);
    } else {
        titleEl.textContent = heroText;
    }
    panel.appendChild(titleEl);

    // 2) Vertical section links + anchor ids.
    var list = document.createElement('ul');
    list.className = 'sptList';
    var links = [];
    headings.forEach(function (h, i) {
        var numEl = h.querySelector('.secNum');
        var num = numEl ? numEl.textContent.trim() : String(i).padStart(2, '0');
        var label = h.textContent.replace(num, '').trim();

        if (!h.id) h.id = 'spt-sec-' + (num || i);
        h.style.scrollMarginTop = '28px';

        var li = document.createElement('li');
        var a = document.createElement('a');
        a.href = '#' + h.id;
        a.setAttribute('data-target', h.id);

        var numSpan = document.createElement('span');
        numSpan.className = 'sptNum';
        numSpan.textContent = num;
        var labelSpan = document.createElement('span');
        labelSpan.className = 'sptLabel';
        labelSpan.textContent = label;

        a.appendChild(numSpan);
        a.appendChild(labelSpan);
        li.appendChild(a);
        list.appendChild(li);
        links.push(a);
    });
    panel.appendChild(list);

    // 3) Smooth in-page jump (respects reduced-motion); close panel after click.
    var reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    links.forEach(function (a) {
        a.addEventListener('click', function (e) {
            var target = document.getElementById(a.getAttribute('data-target'));
            if (!target) return;
            e.preventDefault();
            var top = target.getBoundingClientRect().top + window.pageYOffset - 24;
            window.scrollTo({ top: top, behavior: reduceMotion ? 'auto' : 'smooth' });
            setOpen(false);
        });
    });

    // 4) Highlight the section currently in view.
    function updateActive() {
        var marker = window.innerHeight * 0.35;
        var current = -1;
        for (var i = 0; i < headings.length; i++) {
            if (headings[i].getBoundingClientRect().top <= marker) current = i;
        }
        links.forEach(function (a, i) { a.classList.toggle('active', i === current); });
    }

    // 5) Reveal the handle only after the hero title has scrolled past.
    function setShown(shown) {
        document.body.classList.toggle('spt-show', shown);
        if (shown) updateActive();
        else setOpen(false);
    }
    function onScroll() {
        setShown(hero.getBoundingClientRect().bottom < 0);
        updateActive();
    }

    if ('IntersectionObserver' in window) {
        var heroIo = new IntersectionObserver(function (entries) {
            var e = entries[0];
            setShown(!e.isIntersecting && e.boundingClientRect.bottom < 0);
        }, { threshold: 0 });
        heroIo.observe(hero);
    }
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
})();
