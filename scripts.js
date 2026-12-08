(function () {

    /* Adds and removes the hover state from interactive elements. */

    function highlight(selector, highlightClass) {

        const targets =
            document.querySelectorAll(selector);

        targets.forEach((element) => {

            element.addEventListener('mouseenter', () => {
                element.classList.add(highlightClass);
            });

            element.addEventListener('mouseleave', () => {
                element.classList.remove(highlightClass);
            });

        });
    }


    /* Adds the sticky navigation class after the page is scrolled. */

    function stickyNav(
        selector,
        className,
        threshold = 100
    ) {

        const navbar =
            document.querySelector(selector);

        if (!navbar) return;

        const handleScroll = () => {

            navbar.classList.toggle(
                className,
                window.scrollY > threshold
            );

        };

        handleScroll();

        window.addEventListener(
            'scroll',
            handleScroll,
            { passive: true }
        );
    }


    /* Controls the small-screen menu and fixed quote bar. */

    function mobileNavigation() {

        const hamburger =
            document.querySelector('#hamburger-button');

        const mobileMenu =
            document.querySelector('#mobile-menu');

        const menuLinks =
            document.querySelectorAll(
                '.mobile-menu-link'
            );

        const mobileQuoteBar =
            document.querySelector(
                '.mobile-quote-bar'
            );


        /* -----------------------------------------------
           HAMBURGER MENU
           ----------------------------------------------- */

<<<<<<< Updated upstream
        if (hamburger && mobileMenu && !mobileMenu.hidden) {
=======
        /* Menu behavior is owned by the shared controller below. Keep this
           function's quote-bar behavior without registering a second toggle. */
        if (false && hamburger && mobileMenu && !mobileMenu.hidden) {
>>>>>>> Stashed changes

            hamburger.addEventListener(
                'click',
                function (event) {

                    event.stopPropagation();

                    const isOpen =
                        mobileMenu.classList.toggle(
                            'open'
                        );

                    hamburger.classList.toggle(
                        'active',
                        isOpen
                    );

                    hamburger.setAttribute(
                        'aria-expanded',
                        isOpen
                            ? 'true'
                            : 'false'
                    );

                    hamburger.setAttribute(
                        'aria-label',
                        isOpen
                            ? 'Close navigation menu'
                            : 'Open navigation menu'
                    );

                }
            );


            menuLinks.forEach((link) => {

                link.addEventListener(
                    'click',
                    function () {

                        mobileMenu.classList.remove(
                            'open'
                        );

                        hamburger.classList.remove(
                            'active'
                        );

                        hamburger.setAttribute(
                            'aria-expanded',
                            'false'
                        );

                        hamburger.setAttribute(
                            'aria-label',
                            'Open navigation menu'
                        );

                    }
                );

            });


            document.addEventListener(
                'click',
                function (event) {

                    const clickedMenu =
                        mobileMenu.contains(
                            event.target
                        );

                    const clickedHamburger =
                        hamburger.contains(
                            event.target
                        );

                    if (
                        !clickedMenu &&
                        !clickedHamburger &&
                        mobileMenu.classList.contains(
                            'open'
                        )
                    ) {

                        mobileMenu.classList.remove(
                            'open'
                        );

                        hamburger.classList.remove(
                            'active'
                        );

                        hamburger.setAttribute(
                            'aria-expanded',
                            'false'
                        );

                        hamburger.setAttribute(
                            'aria-label',
                            'Open navigation menu'
                        );

                    }

                }
            );

        }


        if (mobileQuoteBar) {

            function updateMobileQuoteBar() {

                if (window.innerWidth <= 767) {

                    mobileQuoteBar.classList.add(
                        'mobile-sticky-active'
                    );

                } else {

                    mobileQuoteBar.classList.remove(
                        'mobile-sticky-active'
                    );

                }

            }

            updateMobileQuoteBar();

            window.addEventListener(
                'resize',
                updateMobileQuoteBar
            );

        }

    }


    /* Moves the gallery track and resets its automatic slide timer. */

    function sideScrollGallery(
        selector,
        waitTime = 4000
    ) {

        const gallery =
            document.querySelector(selector);

        if (!gallery) return;

        const track =
            gallery.querySelector(
                '.gallery-track'
            );

        const slides =
            track
                ? track.querySelectorAll('.slide')
                : [];

        const nextButton =
            gallery.querySelector(
                '.gallery-next'
            );

        const prevButton =
            gallery.querySelector(
                '.gallery-prev'
            );

        if (
            !track ||
            slides.length === 0 ||
            !nextButton ||
            !prevButton
        ) {
            return;
        }

        let current = 0;
        let timer;


        function showImage(index) {

            if (index >= slides.length) {

                current = 0;

            } else if (index < 0) {

                current =
                    slides.length - 1;

            } else {

                current = index;

            }

            track.style.transform =
                `translateX(-${current * 100}vw)`;

        }


        function resetTimer() {

            clearTimeout(timer);

            timer = setTimeout(() => {

                showImage(current + 1);

                resetTimer();

            }, waitTime);

        }


        function nextImage() {

            showImage(current + 1);

            resetTimer();

        }


        function previousImage() {

            showImage(current - 1);

            resetTimer();

        }


        nextButton.addEventListener(
            'click',
            nextImage
        );

        prevButton.addEventListener(
            'click',
            previousImage
        );


        showImage(0);

        resetTimer();

    }


    /* Fades the large hero logo out on scroll. */

    function updateHeroLogoFade() {

        const fadeDistance = 400;

        const progress =
            Math.min(
                window.scrollY / fadeDistance,
                1
            );

        const largeLogo =
            document.querySelector('.logo-img');

        if (!largeLogo) {
            return;
        }


        largeLogo.style.opacity =
            1 - progress;

    }


    /* Rotates the featured product title and its matching summary. */

    function cycleProductPreview(
        selector,
        interval = 3500
    ) {

        const headings =
            document.querySelectorAll(
                `${selector} .quick-product-heading`
            );

        const summary =
            document.querySelector(
                `${selector} .quick-product-summary`
            );

        if (
            headings.length < 2 ||
            !summary
        ) {
            return;
        }

        let activeIndex = 0;
        let timer;


        function showProduct(index) {

            headings[
                activeIndex
            ].classList.remove(
                'is-active'
            );

            activeIndex = index;

            headings[
                activeIndex
            ].classList.add(
                'is-active'
            );

            summary.textContent =
                headings[
                    activeIndex
                ].dataset.summary;

        }


        function resetTimer() {

            clearTimeout(timer);

            timer = setTimeout(() => {

                showProduct(
                    (activeIndex + 1) %
                    headings.length
                );

                resetTimer();

            }, interval);

        }


        headings.forEach(
            (heading, index) => {

                heading.addEventListener(
                    'click',
                    () => {

                        showProduct(index);

                        resetTimer();

                    }
                );

            }
        );


        resetTimer();

    }


    /* Initialize shared interactions used by the home page. */

    stickyNav(
        '.Nav',
        'stickyNav'
    );

    sideScrollGallery(
        '.gallery',
        10000
    );

    cycleProductPreview(
        '.product-preview'
    );

    mobileNavigation();

    updateHeroLogoFade();


    window.addEventListener(
        'scroll',
        updateHeroLogoFade,
        { passive: true }
    );


    highlight(
        '#productbtn',
        'highlight'
    );

})();


/* Reveals cards when they enter the viewport. */

function scrollReveal(selector) {

    const elements =
        document.querySelectorAll(selector);

    if (!elements.length) return;

    const observer =
        new IntersectionObserver(
            (entries, observer) => {

                entries.forEach((entry) => {

                    if (entry.isIntersecting) {

                        entry.target.classList.add('show');

                        observer.unobserve(
                            entry.target
                        );

                    }

                });

            },
            {
                threshold: 0.15
            }
        );

    elements.forEach((element) => {
        observer.observe(element);
    });
}


scrollReveal('.prod-box');

scrollReveal('.capabilities-content');

scrollReveal('.slide');

scrollReveal('.location-card');
<<<<<<< Updated upstream
=======

/* Shared navigation enhancements live here so every page gets one controller. */
(() => {
    const toggle = document.getElementById('hamburger-button');
    const menu = document.getElementById('mobile-menu');
    if (!toggle || !menu) return;

    const links = [...menu.querySelectorAll('.mobile-menu-link')];
    const syncMenu = () => {
        const isOpen = menu.classList.contains('open');
        menu.inert = !isOpen;
        toggle.setAttribute('aria-expanded', String(isOpen));
        toggle.setAttribute('aria-label', isOpen ? 'Close navigation menu' : 'Open navigation menu');
    };
    const closeMenu = (returnFocus = false) => {
        menu.classList.remove('open');
        toggle.classList.remove('active');
        syncMenu();
        if (returnFocus) toggle.focus();
    };
    const openMenu = () => {
        menu.classList.add('open');
        toggle.classList.add('active');
        syncMenu();
    };

    toggle.addEventListener('click', () => {
        menu.classList.contains('open') ? closeMenu() : openMenu();
    });
    links.forEach(link => link.addEventListener('click', () => closeMenu()));
    document.addEventListener('click', event => {
        if (menu.classList.contains('open') && !menu.contains(event.target) && !toggle.contains(event.target)) closeMenu();
    });
    document.addEventListener('keydown', event => {
        if (event.key === 'Escape' && menu.classList.contains('open')) closeMenu(true);
    });
    window.matchMedia('(min-width: 1051px)').addEventListener('change', event => {
        if (event.matches) closeMenu();
    });
    syncMenu();

    const currentPage = window.location.pathname.split('/').pop() || 'index.html';
    document.querySelectorAll('.desktop-nav-link, .mobile-menu-link').forEach(link => {
        const destination = new URL(link.href, window.location.href).pathname.split('/').pop();
        if (destination === currentPage) {
            link.setAttribute('aria-current', 'page');
            link.classList.add('is-current');
        }
    });
})();
>>>>>>> Stashed changes
