// Sticky Navbar
const navbar = document.querySelector('.navbar');

window.addEventListener('scroll', () => {
    if (window.scrollY > 50) {
        navbar.classList.add('scrolled');
    } else {
        navbar.classList.remove('scrolled');
    }
});

// Hero Slider
const slides = document.querySelectorAll('.slide');
const dots = document.querySelectorAll('.dot');
const prevBtn = document.querySelector('.prev-slide');
const nextBtn = document.querySelector('.next-slide');

let currentSlide = 0;
let slideInterval;

function initSlider() {
    if(slides.length === 0) return;
    showSlide(currentSlide);
    startSlideShow();
}

function showSlide(index) {
    // Reset all slides and dots
    slides.forEach(slide => slide.classList.remove('active'));
    dots.forEach(dot => dot.classList.remove('active'));
    
    // Handle wrap around
    if (index >= slides.length) {
        currentSlide = 0;
    } else if (index < 0) {
        currentSlide = slides.length - 1;
    } else {
        currentSlide = index;
    }
    
    // Set active
    slides[currentSlide].classList.add('active');
    dots[currentSlide].classList.add('active');
}

function nextSlide() {
    showSlide(currentSlide + 1);
}

function prevSlide() {
    showSlide(currentSlide - 1);
}

function startSlideShow() {
    slideInterval = setInterval(nextSlide, 6000); // Change slide every 6 seconds
}

function resetSlideShow() {
    clearInterval(slideInterval);
    startSlideShow();
}

// Event Listeners for Slider
if (nextBtn) {
    nextBtn.addEventListener('click', () => {
        nextSlide();
        resetSlideShow();
    });
}

if (prevBtn) {
    prevBtn.addEventListener('click', () => {
        prevSlide();
        resetSlideShow();
    });
}

dots.forEach(dot => {
    dot.addEventListener('click', (e) => {
        const index = parseInt(e.target.dataset.index);
        showSlide(index);
        resetSlideShow();
    });
});

// Scroll Reveal Observer
const revealElements = document.querySelectorAll('.about-card, .about-cta-card, .capability-card');
const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

if (!prefersReducedMotion && revealElements.length > 0) {
    const revealOptions = {
        threshold: 0.1,
        rootMargin: "0px 0px -50px 0px"
    };

    const revealOnScroll = new IntersectionObserver(function(entries, observer) {
        let delayCounter = 0;
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                // Add staggered delay for items entering simultaneously
                if (delayCounter > 0) {
                    entry.target.style.animationDelay = `${delayCounter * 0.15}s`;
                }
                
                entry.target.classList.add('is-visible');
                
                // Cleanup after animation finishes so hover states aren't blocked
                entry.target.addEventListener('animationend', () => {
                    entry.target.style.opacity = 1;
                    entry.target.classList.remove('reveal-up', 'is-visible');
                    entry.target.style.animationDelay = '';
                }, { once: true });

                observer.unobserve(entry.target);
                delayCounter++;
            }
        });
    }, revealOptions);

    revealElements.forEach(el => {
        el.classList.add('reveal-up');
        revealOnScroll.observe(el);
    });
}

// Mobile menu toggle
const mobileToggle = document.querySelector('.mobile-menu-toggle');
const navLinks = document.querySelector('.nav-links');

if (mobileToggle && navLinks) {
    mobileToggle.addEventListener('click', () => {
        mobileToggle.classList.toggle('active');
        navLinks.classList.toggle('active');
    });

    // Close menu when clicking a link
    const links = navLinks.querySelectorAll('a');
    links.forEach(link => {
        link.addEventListener('click', () => {
            mobileToggle.classList.remove('active');
            navLinks.classList.remove('active');
        });
    });
}

// Initialize
document.addEventListener('DOMContentLoaded', initSlider);

// Modal Logic
const modal = document.getElementById('get-started-modal');
const closeBtn = document.querySelector('.modal-close');
const getStartedBtns = document.querySelectorAll('a[href="#contact"]');

if (modal && closeBtn) {
    // Open Modal
    getStartedBtns.forEach(btn => {
        btn.addEventListener('click', (e) => {
            e.preventDefault();
            modal.classList.add('active');
        });
    });

    // Close Modal
    function closeModal() {
        modal.classList.remove('active');
    }

    closeBtn.addEventListener('click', closeModal);

    // Close when clicking outside of modal content
    modal.addEventListener('click', (e) => {
        if (e.target === modal) {
            closeModal();
        }
    });

    // Close on Escape key
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && modal.classList.contains('active')) {
            closeModal();
        }
    });
}
