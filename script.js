(function() {
            // ─── LOADER ───
            const loader = document.getElementById('loader');
            const pctEl = document.getElementById('loaderPct');
            const MIN_MS = 1800;
            const startTime = Date.now();
            let pct = 0;
            const pctTimer = setInterval(() => {
                pct = Math.min(99, pct + Math.random() * 14);
                if (pctEl) pctEl.textContent = Math.round(pct) + '%';
            }, 140);

            const welcome = document.getElementById('welcomePopup');

            function openWelcome() {
                welcome.classList.add('open');
                document.body.style.overflow = 'hidden';
            }

            function finish() {
                clearInterval(pctTimer);
                if (pctEl) pctEl.textContent = '100%';
                const elapsed = Date.now() - startTime;
                const wait = Math.max(0, MIN_MS - elapsed);
                setTimeout(() => {
                    loader.classList.add('hide');
                    // show the discount popup right after the logo loader finishes
                    setTimeout(openWelcome, 450);
                }, wait + 250);
            }
            if (document.readyState === 'complete') { finish(); } else { window.addEventListener('load', finish); }
            setTimeout(finish, 4000);

            // ─── WELCOME / DISCOUNT POPUP ───
            const welcomeClose = document.getElementById('welcomeClose');
            const welcomeEnter = document.getElementById('welcomeEnter');

            function closeWelcome() {
                welcome.classList.remove('open');
                document.body.style.overflow = '';
                window.dispatchEvent(new Event('obsidianWelcomeClosed'));
            }
            welcomeClose.addEventListener('click', closeWelcome);
            welcomeEnter.addEventListener('click', (e) => {
                e.preventDefault();
                closeWelcome();
                setTimeout(() => { window.location.href = welcomeEnter.getAttribute('href'); }, 300);
            });
            document.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeWelcome(); });
            welcome.addEventListener('click', (e) => { if (e.target === welcome) closeWelcome(); });

            // ─── COUNTDOWN TIMERS (shared 15-minute deal clock, persists across popup + bottom bar) ───
            const DEAL_KEY = 'obsidianDealDeadline';
            let deadline = parseInt(sessionStorage.getItem(DEAL_KEY) || '0', 10);
            if (!deadline || deadline < Date.now()) {
                deadline = Date.now() + 15 * 60 * 1000;
                sessionStorage.setItem(DEAL_KEY, String(deadline));
            }

            function pad(n) { return String(n).padStart(2, '0'); }

            function tickCountdown() {
                const remaining = Math.max(0, deadline - Date.now());
                const h = Math.floor(remaining / 3600000);
                const m = Math.floor((remaining % 3600000) / 60000);
                const s = Math.floor((remaining % 60000) / 1000);
                ['wHrs', 'cHrs'].forEach(id => { const el = document.getElementById(id); if (el) el.textContent = pad(h); });
                ['wMin', 'cMin'].forEach(id => { const el = document.getElementById(id); if (el) el.textContent = pad(m); });
                ['wSec', 'cSec'].forEach(id => { const el = document.getElementById(id); if (el) el.textContent = pad(s); });
            }
            tickCountdown();
            setInterval(tickCountdown, 1000);

            // ─── GLOW ───
            const glow = document.getElementById('glow');
            window.addEventListener('mousemove', (e) => {
                glow.style.setProperty('--mx', (e.clientX / window.innerWidth * 100) + '%');
                glow.style.setProperty('--my', (e.clientY / window.innerHeight * 100) + '%');
            });

            // ─── HERO AUTO-ROTATING WORD (replaces image slider) ───
            const wordRotator = document.getElementById('wordRotator');
            if (wordRotator) {
                const words = Array.from(wordRotator.querySelectorAll('.word-rotator-item'));
                let wCurrent = 0;
                if (words.length > 1) {
                    setInterval(() => {
                        const outgoing = words[wCurrent];
                        const nextIndex = (wCurrent + 1) % words.length;
                        const incoming = words[nextIndex];
                        outgoing.classList.remove('is-current');
                        outgoing.classList.add('is-leaving');
                        setTimeout(() => { outgoing.classList.remove('is-leaving'); }, 500);
                        incoming.classList.add('is-current');
                        wCurrent = nextIndex;
                    }, 2200);
                }
            }

            // ─── TESTIMONIALS SWIPE CAROUSEL ───
            const testTrack = document.getElementById('testTrack');
            const testPrev = document.getElementById('testPrev');
            const testNext = document.getElementById('testNext');
            if (testTrack) {
                testTrack.classList.add('manual');
                const scrollByCard = (dir) => {
                    const card = testTrack.querySelector('.test-card');
                    const gap = 24;
                    const amount = card ? (card.offsetWidth + gap) * dir : 340 * dir;
                    testTrack.scrollBy({ left: amount, behavior: 'smooth' });
                };
                if (testNext) testNext.addEventListener('click', () => scrollByCard(1));
                if (testPrev) testPrev.addEventListener('click', () => scrollByCard(-1));
            }

            // ─── BACK TO TOP ───
            const btt = document.getElementById('backToTop');
            window.addEventListener('scroll', () => { btt.classList.toggle('show', window.scrollY > 600); });
            btt.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));

            // ─── CLAIM DEAL BOTTOM BAR ───
            const claimBar = document.getElementById('claimBar');
            const claimClose = document.getElementById('claimClose');
            let claimDismissed = sessionStorage.getItem('obsidianClaimDismissed') === '1';
            function maybeShowClaimBar() {
                if (claimDismissed) return;
                if (window.scrollY > 500) {
                    claimBar.classList.add('show');
                    document.body.classList.add('claim-open');
                }
            }
            window.addEventListener('scroll', maybeShowClaimBar);
            claimClose.addEventListener('click', () => {
                claimBar.classList.remove('show');
                document.body.classList.remove('claim-open');
                claimDismissed = true;
                sessionStorage.setItem('obsidianClaimDismissed', '1');
            });

            // ─── BURGER / MOBILE NAV ───
            const burger = document.getElementById('burger');
            const navLinks = document.querySelector('.nav-links');

            function closeMobileNav() {
                navLinks.classList.remove('mobile-open');
                burger.classList.remove('active');
            }
            function openMobileNav() {
                navLinks.classList.add('mobile-open');
                burger.classList.add('active');
            }

            burger.addEventListener('click', (e) => {
                e.stopPropagation();
                if (navLinks.classList.contains('mobile-open')) closeMobileNav();
                else openMobileNav();
            });

            // close the menu once a link inside it is tapped
            navLinks.querySelectorAll('a').forEach((link) => {
                link.addEventListener('click', closeMobileNav);
            });

            // close the menu when tapping anywhere outside it
            document.addEventListener('click', (e) => {
                if (navLinks.classList.contains('mobile-open') &&
                    !navLinks.contains(e.target) && e.target !== burger) {
                    closeMobileNav();
                }
            });

            // close the menu if the viewport grows back past the mobile breakpoint
            window.addEventListener('resize', () => {
                if (window.innerWidth > 768) closeMobileNav();
            });

            // ─── REVEAL ───
            const revealEls = document.querySelectorAll('.reveal, .reveal-left, .reveal-right');
            const io = new IntersectionObserver((entries) => {
                entries.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in');
                        io.unobserve(e.target); } });
            }, { threshold: 0.15 });
            revealEls.forEach(el => io.observe(el));

            const staggerParents = document.querySelectorAll('.stagger-parent');
            const staggerIO = new IntersectionObserver((entries) => {
                entries.forEach(e => { if (e.isIntersecting) e.target.classList.add('in'); });
            }, { threshold: 0.15 });
            staggerParents.forEach(el => staggerIO.observe(el));

            // ─── COUNT UP ───
            const counters = document.querySelectorAll('.count-up');
            const cio = new IntersectionObserver((entries) => {
                entries.forEach(entry => {
                    if (!entry.isIntersecting) return;
                    const el = entry.target;
                    cio.unobserve(el);
                    const target = parseFloat(el.dataset.target);
                    const decimals = parseInt(el.dataset.decimal || '0');
                    const suffix = el.dataset.suffix || '';
                    const duration = 1400;
                    const start = performance.now();

                    function tick(now) {
                        const p = Math.min((now - start) / duration, 1);
                        const eased = 1 - Math.pow(1 - p, 3);
                        const val = target * eased;
                        el.textContent = (decimals ? val.toFixed(decimals) : Math.round(val)) + suffix;
                        if (p < 1) requestAnimationFrame(tick);
                    }
                    requestAnimationFrame(tick);
                });
            }, { threshold: 0.4 });
            counters.forEach(c => cio.observe(c));

            // ─── MAIN BANNER (single big auto-slider, uses your artwork) ───
            (function() {
                const mbData = [
                    { tag: 'Limited Time', title: 'Up to 30% Off — Grow Your Business', desc: 'Grab our biggest discount on Website, Design & Marketing packages.', href: 'https://wa.me/923341243793?text=Hi%2C%20I%27d%20like%20to%20claim%20my%2030%25%20discount%20(code%20OBSIDIAN30).', label: 'Claim 30% Off →', external: true },
                    { tag: 'Azaadi Sale', title: 'Grow Your Business This Azaadi', desc: 'Celebrate with special pricing on brand identity, web builds and growth campaigns.', href: '#pricing', label: 'See Packages →', external: false }
                ];
                const mbTrack = document.getElementById('mbTrack');
                if (!mbTrack) return;
                const mbDotsWrap = document.getElementById('mbDots');
                const mbTag = document.getElementById('mbTag');
                const mbTitle = document.getElementById('mbTitle');
                const mbDesc = document.getElementById('mbDesc');
                const mbBtn = document.getElementById('mbBtn');
                let mIdx = 0;

                function renderMbCaption(i) {
                    const d = mbData[i];
                    mbTag.textContent = d.tag;
                    mbTitle.textContent = d.title;
                    mbDesc.textContent = d.desc;
                    mbBtn.textContent = d.label;
                    mbBtn.setAttribute('href', d.href);
                    if (d.external) { mbBtn.setAttribute('target', '_blank'); }
                    else { mbBtn.removeAttribute('target'); }
                }
                function goToMb(i) {
                    mIdx = (i + mbData.length) % mbData.length;
                    mbTrack.style.transform = 'translateX(-' + (mIdx * 100) + '%)';
                    [...mbDotsWrap.children].forEach((d, di) => d.classList.toggle('active', di === mIdx));
                    renderMbCaption(mIdx);
                }
                mbDotsWrap.querySelectorAll('button').forEach((d, i) => d.addEventListener('click', () => { goToMb(i); resetMbTimer(); }));
                document.getElementById('mbPrev').addEventListener('click', () => { goToMb(mIdx - 1); resetMbTimer(); });
                document.getElementById('mbNext').addEventListener('click', () => { goToMb(mIdx + 1); resetMbTimer(); });

                let mbTimer = setInterval(() => goToMb(mIdx + 1), 4500);
                function resetMbTimer() { clearInterval(mbTimer); mbTimer = setInterval(() => goToMb(mIdx + 1), 4500); }
                const mainBannerEl = document.getElementById('mainBanner');
                mainBannerEl.addEventListener('mouseenter', () => clearInterval(mbTimer));
                mainBannerEl.addEventListener('mouseleave', resetMbTimer);
                renderMbCaption(0);
            })();

            // ─── AZAADI SALE POPUP (big modal, opens right after the welcome popup is dismissed) ───
            (function() {
                const azPopup = document.getElementById('azaadiPopup');
                if (!azPopup) return;
                const azClose = document.getElementById('azaadiPopupClose');
                const azEnter = document.getElementById('azaadiPopupEnter');
                let azDismissed = sessionStorage.getItem('obsidianAzaadiDismissed') === '1';

                function showAzaadiPopup() {
                    if (azDismissed) return;
                    azPopup.classList.add('show');
                    document.body.style.overflow = 'hidden';
                }
                function hideAzaadiPopup() {
                    azPopup.classList.remove('show');
                    document.body.style.overflow = '';
                    azDismissed = true;
                    sessionStorage.setItem('obsidianAzaadiDismissed', '1');
                }
                if (azClose) azClose.addEventListener('click', hideAzaadiPopup);
                if (azEnter) azEnter.addEventListener('click', (e) => { e.preventDefault(); hideAzaadiPopup(); setTimeout(() => { window.location.href = azEnter.getAttribute('href'); }, 300); });
                azPopup.addEventListener('click', (e) => { if (e.target === azPopup) hideAzaadiPopup(); });
                document.addEventListener('keydown', (e) => { if (e.key === 'Escape') hideAzaadiPopup(); });

                // fires shortly after the welcome/discount popup closes, so the two never overlap
                window.addEventListener('obsidianWelcomeClosed', () => setTimeout(showAzaadiPopup, 900));
                // fallback in case the welcome popup never fires for some reason
                setTimeout(showAzaadiPopup, 12000);
            })();

            // ─── PROMO BANNER ───
            const pSlides = document.querySelectorAll('.promo-slide');
            const pDots = document.querySelectorAll('.promo-dots button');
            let pIdx = 0;

            function showPromo(i) {
                pSlides.forEach(s => s.classList.remove('active'));
                pDots.forEach(d => d.classList.remove('active'));
                pIdx = (i + pSlides.length) % pSlides.length;
                pSlides[pIdx].classList.add('active');
                pDots[pIdx].classList.add('active');
            }
            let pTimer = setInterval(() => showPromo(pIdx + 1), 4500);
            pDots.forEach((d, i) => d.addEventListener('click', () => { showPromo(i);
                    clearInterval(pTimer);
                    pTimer = setInterval(() => showPromo(pIdx + 1), 4500); }));

            // ─── WORK SLIDER ───
            const slidesEl = document.getElementById('slides');
            const slideItems = slidesEl.children;
            const dotsWrap = document.getElementById('sliderDots');
            let idx = 0;
            for (let i = 0; i < slideItems.length; i++) {
                const d = document.createElement('button');
                d.className = 'dot' + (i === 0 ? ' active' : '');
                d.addEventListener('click', () => goToSlide(i));
                dotsWrap.appendChild(d);
            }

            function updateSlide() {
                slidesEl.style.transform = 'translateX(-' + (idx * 100) + '%)';
                [...dotsWrap.children].forEach((d, i) => d.classList.toggle('active', i === idx));
            }

            function goToSlide(i) { idx = (i + slideItems.length) % slideItems.length;
                updateSlide();
                resetSlideTimer(); }
            document.getElementById('nextSlide').addEventListener('click', () => goToSlide(idx + 1));
            document.getElementById('prevSlide').addEventListener('click', () => goToSlide(idx - 1));
            let slideTimer = setInterval(() => goToSlide(idx + 1), 4500);

            function resetSlideTimer() { clearInterval(slideTimer);
                slideTimer = setInterval(() => goToSlide(idx + 1), 4500); }
            updateSlide();

            // ─── ESTIMATE ───
            const checks = document.querySelectorAll('.est-check input[type="checkbox"]');
            const totalEl = document.getElementById('estTotal');
            const waLink = document.getElementById('estWhatsapp');
            if (checks.length) {
                const WA_NUM = '923341243793';

                function recalc() {
                    let total = 0;
                    const chosen = [];
                    checks.forEach(c => { if (c.checked) { total += parseInt(c.dataset.price, 10);
                            chosen.push(c.dataset.label); } });
                    totalEl.textContent = total.toLocaleString('en-IN');
                    const msg = chosen.length ?
                        'Hi, I built an estimate for: ' + chosen.join(', ') + ' — approx PKR ' + total.toLocaleString(
                        'en-IN') + '. Can I get an exact quote?' :
                        'Hi, I\'d like help figuring out a package and quote.';
                    waLink.href = 'https://wa.me/' + WA_NUM + '?text=' + encodeURIComponent(msg);
                }
                checks.forEach(c => c.addEventListener('change', recalc));
                recalc();
            }

            // ─── GALLERY TABS ───
            document.querySelectorAll('.gtab').forEach(tab => {
                tab.addEventListener('click', () => {
                    document.querySelectorAll('.gtab').forEach(t => t.classList.remove('active'));
                    tab.classList.add('active');
                    document.querySelectorAll('[data-gpanel]').forEach(p => p.classList.remove('active'));
                    document.getElementById(tab.dataset.gtab).classList.add('active');
                });
            });

            // ─── PRICING TABS ───
            document.querySelectorAll('.ptab').forEach(tab => {
                tab.addEventListener('click', () => {
                    document.querySelectorAll('.ptab').forEach(t => t.classList.remove('active'));
                    tab.classList.add('active');
                    document.querySelectorAll('[data-panel]').forEach(p => p.classList.remove('active'));
                    document.getElementById(tab.dataset.tab).classList.add('active');
                });
            });

            // ─── FAQ ───
            document.querySelectorAll('.faq-item').forEach(item => {
                item.querySelector('.faq-q').addEventListener('click', () => {
                    const wasOpen = item.classList.contains('open');
                    document.querySelectorAll('.faq-item').forEach(i => i.classList.remove('open'));
                    if (!wasOpen) item.classList.add('open');
                });
            });

            // ─── CONTACT FORM ───
            document.getElementById('contactForm').addEventListener('submit', function(e) {
                e.preventDefault();
                document.getElementById('formNote').classList.add('show');
                this.reset();
            });

            // ─── WHATSAPP CHATBOT ───
            const toggle = document.getElementById('waToggle');
            const popup = document.getElementById('waPopup');
            const closeBtn = document.getElementById('waClose');
            const startBtn = document.getElementById('waStart');
            const chatLog = document.getElementById('waChatLog');
            const optionsBox = document.getElementById('waOptions');
            const waStatus = document.getElementById('waStatus');
            const typeForm = document.getElementById('waTypeForm');
            const typeInput = document.getElementById('waTypeInput');

            if (toggle && popup && chatLog && optionsBox) {
                const WA_NUM = '923341243793';

                function setLink(msg) {
                    startBtn.href = 'https://wa.me/' + WA_NUM + (msg ? '?text=' + encodeURIComponent(msg) : '');
                }

                // Several possible openers — a different one is picked each time the chat opens
                const openers = [
                    "👋 Hey! I'm the Obsidian bot. What are you looking to forge today?",
                    "✦ Hi there! Tell me what you need and I'll point you the right way — website, brand or growth?",
                    "👋 Welcome to Obsidian Solution. What can I help you plan today?",
                    "✦ Hey! Quick question first — what are you here to build?"
                ];

                const chatTree = {
                    start: {
                        options: [
                            { label: '🌐 A Website', next: 'website_pages' },
                            { label: '🎨 Branding / Logo', next: 'brand_need' },
                            { label: '🚀 Marketing / Growth', next: 'marketing_scope' },
                            { label: '💎 A Full Package', next: 'bundle_budget' }
                        ]
                    },
                    website_pages: {
                        msg: 'Got it 🌐 — roughly how many pages do you need?',
                        options: [
                            { label: '1–5 pages', next: 'result', data: { tag: 'Website · Starter', title: 'Starter Website', price: 'PKR 35,000', desc: 'A sharp 1–5 page site, mobile responsive with WhatsApp integration, live in about 7 days.' } },
                            { label: '6–10 pages, custom design', next: 'result', data: { tag: 'Website · Growth', title: 'Growth Website', price: 'PKR 75,000', desc: 'Custom UI/UX, easy CMS editing and advanced SEO, delivered in about 14 days.' } },
                            { label: 'E‑commerce / 10+ pages', next: 'result', data: { tag: 'Website · Enterprise', title: 'Enterprise Website', price: 'PKR 150,000+', desc: 'Full e-commerce or web-app build with payment gateway and a dedicated project manager.' } }
                        ]
                    },
                    brand_need: {
                        msg: 'Nice 🎨 — what level of branding are you after?',
                        options: [
                            { label: 'Just a logo & basics', next: 'result', data: { tag: 'Design · Essentials', title: 'Essentials', price: 'PKR 15,000', desc: '3 logo concepts, a colour palette, typography and business card design.' } },
                            { label: 'Full brand identity', next: 'result', data: { tag: 'Design · Brand System', title: 'Brand System', price: 'PKR 40,000', desc: 'Full logo suite, brand guide, social templates and packaging design.' } },
                            { label: 'Ongoing monthly design', next: 'result', data: { tag: 'Design · Studio Plan', title: 'Studio Plan', price: 'PKR 90,000+/mo', desc: 'A dedicated designer on retainer for monthly creative deliverables.' } }
                        ]
                    },
                    marketing_scope: {
                        msg: "Let's grow something 🚀 — how many platforms do you want us running?",
                        options: [
                            { label: '1–2 platforms', next: 'result', data: { tag: 'Marketing · Launch', title: 'Launch', price: 'PKR 25,000/mo', desc: '12 posts a month across 2 platforms plus a monthly performance report.' } },
                            { label: 'Full-funnel ads + content', next: 'result', data: { tag: 'Marketing · Accelerate', title: 'Accelerate', price: 'PKR 60,000/mo', desc: 'Meta & Google ad management, 20 posts/month + reels, SEO and bi-weekly calls.' } },
                            { label: 'Everything, dedicated team', next: 'result', data: { tag: 'Marketing · Domination', title: 'Domination', price: 'PKR 120,000/mo', desc: 'A full growth team running every channel with weekly reporting.' } }
                        ]
                    },
                    bundle_budget: {
                        msg: 'A full package it is 💎 — what budget range fits best?',
                        options: [
                            { label: 'PKR 30K – 40K', next: 'result', data: { tag: 'Package · Ignite', title: 'IGNITE', price: 'PKR 30,000 – 40,000', desc: '3-page website, 3 logo concepts, 10 social posts and 2 reels.' } },
                            { label: 'PKR 55K – 70K', next: 'result', data: { tag: 'Package · Magma', title: 'MAGMA', price: 'PKR 55,000 – 70,000', desc: '7-page website, 5 logos, full social management, Meta ads, video and content writing.' } },
                            { label: 'PKR 95K – 120K', next: 'result', data: { tag: 'Package · Obsidian', title: 'OBSIDIAN', price: 'PKR 95,000 – 120,000', desc: '10-page website, complete SMM, SEO, Google & Meta ads and 5 months of content.' } }
                        ]
                    }
                };

                // Keyword routing so free-typed questions still get a useful answer instead of a dead end
                const keywordRoutes = [
                    { keys: ['website', 'site', 'page', 'pages', 'web'], next: 'website_pages' },
                    { keys: ['logo', 'brand', 'branding', 'design', 'identity'], next: 'brand_need' },
                    { keys: ['market', 'marketing', 'ads', 'ad', 'social', 'growth', 'seo', 'campaign'], next: 'marketing_scope' },
                    { keys: ['package', 'bundle', 'deal', 'discount', 'price', 'pricing', 'budget', 'cost', 'ignite', 'magma', 'obsidian'], next: 'bundle_budget' }
                ];

                function addBotBubble(text) {
                    const el = document.createElement('div');
                    el.className = 'wa-msg-bot';
                    el.textContent = text;
                    chatLog.appendChild(el);
                    chatLog.scrollTop = chatLog.scrollHeight;
                }

                function addUserBubble(text) {
                    const el = document.createElement('div');
                    el.className = 'wa-msg-user';
                    el.textContent = text;
                    chatLog.appendChild(el);
                    chatLog.scrollTop = chatLog.scrollHeight;
                }

                function addTyping(callback) {
                    const el = document.createElement('div');
                    el.className = 'wa-typing';
                    el.innerHTML = '<span></span><span></span><span></span>';
                    chatLog.appendChild(el);
                    chatLog.scrollTop = chatLog.scrollHeight;
                    if (waStatus) waStatus.textContent = 'Typing…';
                    setTimeout(() => {
                        el.remove();
                        if (waStatus) waStatus.textContent = 'Online now';
                        callback();
                    }, 550);
                }

                function addResultBubble(data) {
                    const el = document.createElement('div');
                    el.className = 'wa-msg-result';
                    el.innerHTML = '<span class="wa-result-tag">Recommended</span>' +
                        '<div class="wa-result-title">' + data.title + '</div>' +
                        '<div class="wa-result-price">' + data.price + '</div>' +
                        '<p>' + data.desc + '</p>';
                    chatLog.appendChild(el);
                    chatLog.scrollTop = chatLog.scrollHeight;
                    setLink('Hi, I\'m interested in ' + data.title + ' (' + data.tag + '). The bot recommended: ' + data.desc);
                }

                function goToNode(key) {
                    const nextNode = chatTree[key];
                    addBotBubble(nextNode.msg);
                    renderOptions(nextNode);
                }

                function renderOptions(node) {
                    optionsBox.innerHTML = '';
                    node.options.forEach(opt => {
                        const btn = document.createElement('button');
                        btn.textContent = opt.label;
                        btn.addEventListener('click', (e) => {
                            e.stopPropagation();
                            addUserBubble(opt.label);
                            optionsBox.innerHTML = '';
                            addTyping(() => {
                                if (opt.next === 'result') {
                                    addResultBubble(opt.data);
                                    renderRestart();
                                } else {
                                    goToNode(opt.next);
                                }
                            });
                        });
                        optionsBox.appendChild(btn);
                    });
                }

                function renderRestart() {
                    optionsBox.innerHTML = '';
                    const btn = document.createElement('button');
                    btn.className = 'wa-restart';
                    btn.textContent = '🔁 Ask about something else';
                    btn.addEventListener('click', (e) => { e.stopPropagation(); startChat(); });
                    optionsBox.appendChild(btn);
                }

                function handleFreeText(raw) {
                    const text = raw.trim();
                    if (!text) return;
                    addUserBubble(text);
                    optionsBox.innerHTML = '';
                    const lower = text.toLowerCase();
                    const match = keywordRoutes.find(r => r.keys.some(k => lower.includes(k)));
                    addTyping(() => {
                        if (match) {
                            goToNode(match.next);
                        } else {
                            // No answer matches exactly — keep the conversation open instead of closing it
                            addBotBubble("That's a good question — I don't have an exact answer for that one here, but our team can help directly on WhatsApp. In the meantime, want to explore one of these?");
                            renderOptions(chatTree.start);
                        }
                    });
                }

                function startChat() {
                    chatLog.innerHTML = '';
                    optionsBox.innerHTML = '';
                    setLink('');
                    const opener = openers[Math.floor(Math.random() * openers.length)];
                    addBotBubble(opener);
                    renderOptions(chatTree.start);
                }

                let started = false;
                toggle.addEventListener('click', (e) => {
                    e.stopPropagation();
                    popup.classList.toggle('open');
                    if (popup.classList.contains('open') && !started) {
                        started = true;
                        startChat();
                    }
                });
                closeBtn.addEventListener('click', (e) => { e.stopPropagation(); popup.classList.remove('open'); });
                popup.addEventListener('click', (e) => e.stopPropagation());
                document.addEventListener('click', (e) => {
                    // Use composedPath (not .contains) because option buttons remove themselves
                    // from the DOM inside their own click handler, before this listener runs —
                    // by then e.target is detached and .contains() would wrongly report "outside".
                    const path = typeof e.composedPath === 'function' ? e.composedPath() : [e.target];
                    if (popup.classList.contains('open') && !path.includes(popup) && !path.includes(toggle)) {
                        popup.classList.remove('open');
                    }
                });
                if (typeForm && typeInput) {
                    typeForm.addEventListener('submit', (e) => {
                        e.preventDefault();
                        e.stopPropagation();
                        handleFreeText(typeInput.value);
                        typeInput.value = '';
                    });
                }
            }

            // ─── SCROLL PROGRESS ───
            const bar = document.createElement('div');
            bar.id = 'scrollProgress';
            document.body.appendChild(bar);
            window.addEventListener('scroll', () => {
                const h = document.documentElement;
                const pct = (h.scrollTop / (h.scrollHeight - h.clientHeight)) * 100;
                bar.style.width = pct + '%';
            });

            // ─── ELECTRIC PURPLE GRID REVEAL ───
            const purpleGrid = document.querySelector('.purple-grid-overlay');
            if (purpleGrid) {
                window.addEventListener('scroll', () => {
                    purpleGrid.classList.toggle('grid-visible', window.scrollY > 80);
                });
            }

            // ─── FIXED HEADER STAYS SOLID ON SCROLL (never hides) ───
            const siteHeader = document.querySelector('header');
            if (siteHeader) {
                const setHeaderState = () => siteHeader.classList.toggle('nav-scrolled', window.scrollY > 20);
                setHeaderState();
                window.addEventListener('scroll', setHeaderState);
            }
        })();
