// ==========================================================================
// DOM Elements & Global Variables
// ==========================================================================

const body = document.body;
const themeToggle = document.querySelector('.theme-toggle');
const themeIcon = document.querySelector('.theme-icon');
const mobileMenuToggle = document.querySelector('.mobile-menu-toggle');
const navList = document.querySelector('.nav-list');
const navLinks = document.querySelectorAll('.nav-link');
const currentYearSpan = document.getElementById('current-year');
const typingText = document.querySelector('.typing-text');
const cursor = document.querySelector('.cursor');

// ==========================================================================
// Utility Functions
// ==========================================================================

/**
 * Debounce function to limit the rate of execution
 * @param {Function} func - Function to debounce
 * @param {number} wait - Wait time in milliseconds
 * @returns {Function} Debounced function
 */
function debounce(func, wait) {
    let timeout;
    return function executedFunction(...args) {
        const later = () => {
            clearTimeout(timeout);
            func(...args);
        };
        clearTimeout(timeout);
        timeout = setTimeout(later, wait);
    };
}

/**
 * Check if element is in viewport
 * @param {Element} element - DOM element to check
 * @returns {boolean} True if element is in viewport
 */
function isInViewport(element) {
    const rect = element.getBoundingClientRect();
    return (
        rect.top <= (window.innerHeight || document.documentElement.clientHeight) * 0.8 &&
        rect.bottom >= 0
    );
}

/**
 * Get current theme preference
 * @returns {string} 'dark' or 'light'
 */
function getThemePreference() {
    // Check localStorage first
    const storedTheme = localStorage.getItem('theme');
    if (storedTheme) {
        return storedTheme;
    }
    
    // Check system preference
    return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}

/**
 * Set theme on document
 * @param {string} theme - 'dark' or 'light'
 */
function setTheme(theme) {
    body.setAttribute('data-theme', theme);
    localStorage.setItem('theme', theme);
    
    // Update theme icon
    if (themeIcon) {
        themeIcon.textContent = theme === 'dark' ? '☀️' : '🌙';
    }
}

// ==========================================================================
// Theme Management
// ==========================================================================

function initTheme() {
    const currentTheme = getThemePreference();
    setTheme(currentTheme);
    
    // Add event listener to theme toggle
    if (themeToggle) {
        themeToggle.addEventListener('click', () => {
            const newTheme = body.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
            setTheme(newTheme);
            
            // Add click animation
            themeToggle.style.transform = 'scale(0.9)';
            setTimeout(() => {
                themeToggle.style.transform = 'scale(1)';
            }, 150);
        });
    }
}

// ==========================================================================
// Mobile Navigation
// ==========================================================================

function initMobileMenu() {
    if (!mobileMenuToggle || !navList) return;
    
    mobileMenuToggle.addEventListener('click', () => {
        const isExpanded = mobileMenuToggle.getAttribute('aria-expanded') === 'true';
        
        // Toggle menu state
        mobileMenuToggle.setAttribute('aria-expanded', !isExpanded);
        navList.style.display = isExpanded ? 'none' : 'flex';
        
        // Animate menu
        if (!isExpanded) {
            navList.style.opacity = '0';
            navList.style.transform = 'translateY(-10px)';
            navList.style.display = 'flex';
            
            requestAnimationFrame(() => {
                navList.style.transition = 'opacity 0.3s ease, transform 0.3s ease';
                navList.style.opacity = '1';
                navList.style.transform = 'translateY(0)';
            });
        } else {
            navList.style.opacity = '0';
            navList.style.transform = 'translateY(-10px)';
            
            setTimeout(() => {
                navList.style.display = 'none';
            }, 300);
        }
    });
    
    // Close menu when clicking a link
    navLinks.forEach(link => {
        link.addEventListener('click', () => {
            if (window.innerWidth < 768) {
                mobileMenuToggle.setAttribute('aria-expanded', 'false');
                navList.style.display = 'none';
            }
        });
    });
    
    // Close menu on window resize (if resizing to desktop)
    window.addEventListener('resize', debounce(() => {
        if (window.innerWidth >= 768) {
            navList.style.display = 'flex';
            mobileMenuToggle.setAttribute('aria-expanded', 'false');
        } else {
            navList.style.display = 'none';
        }
    }, 250));
}

// ==========================================================================
// Smooth Scroll Navigation
// ==========================================================================

function initSmoothScroll() {
    // Smooth scroll for anchor links
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function(e) {
            e.preventDefault();
            
            const targetId = this.getAttribute('href');
            if (targetId === '#') return;
            
            const targetElement = document.querySelector(targetId);
            if (!targetElement) return;
            
            // Calculate header offset
            const headerHeight = document.querySelector('.header').offsetHeight;
            const targetPosition = targetElement.offsetTop - headerHeight;
            
            // Smooth scroll
            window.scrollTo({
                top: targetPosition,
                behavior: 'smooth'
            });
            
            // Update active nav link
            updateActiveNavLink(targetId);
        });
    });
    
    // Update active nav link on scroll
    window.addEventListener('scroll', debounce(() => {
        const sections = document.querySelectorAll('section[id]');
        const scrollPosition = window.scrollY + 100;
        
        sections.forEach(section => {
            const sectionTop = section.offsetTop;
            const sectionHeight = section.offsetHeight;
            const sectionId = section.getAttribute('id');
            
            if (scrollPosition >= sectionTop && scrollPosition < sectionTop + sectionHeight) {
                updateActiveNavLink(`#${sectionId}`);
            }
        });
    }, 100));
}

/**
 * Update active navigation link
 * @param {string} targetId - ID of the active section
 */
function updateActiveNavLink(targetId) {
    navLinks.forEach(link => {
        link.classList.remove('active');
        if (link.getAttribute('href') === targetId) {
            link.classList.add('active');
        }
    });
}

// ==========================================================================
// Scroll Reveal Animations
// ==========================================================================

function initScrollReveal() {
    const revealElements = document.querySelectorAll('.reveal');
    
    // Create IntersectionObserver
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('active');
                
                // Optional: Unobserve after revealing
                observer.unobserve(entry.target);
            }
        });
    }, {
        threshold: 0.1,
        rootMargin: '0px 0px -50px 0px'
    });
    
    // Observe all reveal elements
    revealElements.forEach(element => {
        observer.observe(element);
    });
    
    // Initial check for elements already in viewport
    checkElementsInView();
}

/**
 * Check and reveal elements already in viewport on load
 */
function checkElementsInView() {
    const revealElements = document.querySelectorAll('.reveal:not(.active)');
    revealElements.forEach(element => {
        if (isInViewport(element)) {
            element.classList.add('active');
        }
    });
}

// ==========================================================================
// Typing Animation
// ==========================================================================

function initTypingAnimation() {
    if (!typingText) return;
    
    const roles = [
        'Software Engineering Student',
        'Full-Stack Developer',
        'AI/ML Enthusiast',
        'Problem Solver'
    ];
    
    let roleIndex = 0;
    let charIndex = 0;
    let isDeleting = false;
    let isPaused = false;
    
    function type() {
        if (isPaused) return;
        
        const currentRole = roles[roleIndex];
        
        if (!isDeleting && charIndex <= currentRole.length) {
            // Typing
            typingText.textContent = currentRole.substring(0, charIndex);
            charIndex++;
            
            if (charIndex === currentRole.length + 1) {
                // Pause at end
                isPaused = true;
                setTimeout(() => {
                    isPaused = false;
                    isDeleting = true;
                    type();
                }, 2000);
                return;
            }
        } else if (isDeleting && charIndex >= 0) {
            // Deleting
            typingText.textContent = currentRole.substring(0, charIndex);
            charIndex--;
            
            if (charIndex === -1) {
                isDeleting = false;
                roleIndex = (roleIndex + 1) % roles.length;
            }
        }
        
        // Random speed variation for natural feel
        const speed = isDeleting ? 50 : 100;
        const randomSpeed = speed + Math.random() * 50;
        
        setTimeout(type, randomSpeed);
    }
    
    // Start typing animation after a delay
    setTimeout(type, 1000);
}

// ==========================================================================
// Current Year Update
// ==========================================================================

function updateCurrentYear() {
    if (currentYearSpan) {
        currentYearSpan.textContent = new Date().getFullYear();
    }
}

// ==========================================================================
// Code Snippet Hover Effect
// ==========================================================================

function initCodeSnippetEffects() {
    const codeSnippet = document.querySelector('.code-snippet');
    if (!codeSnippet) return;
    
    codeSnippet.addEventListener('mouseenter', () => {
        codeSnippet.style.transform = 'scale(1.02)';
        codeSnippet.style.transition = 'transform 0.3s ease';
    });
    
    codeSnippet.addEventListener('mouseleave', () => {
        codeSnippet.style.transform = 'scale(1)';
    });
}

// ==========================================================================
// Project Card Effects
// ==========================================================================

function initProjectCardEffects() {
    const projectCards = document.querySelectorAll('.project-card');
    
    projectCards.forEach(card => {
        card.addEventListener('mouseenter', () => {
            const link = card.querySelector('.project-link');
            if (link) {
                link.style.gap = '1rem';
            }
        });
        
        card.addEventListener('mouseleave', () => {
            const link = card.querySelector('.project-link');
            if (link) {
                link.style.gap = '0.5rem';
            }
        });
    });
}

// ==========================================================================
// Form Handling (Future Enhancement)
// ==========================================================================

function initFormHandling() {
    // This is a placeholder for future form submission handling
    // Currently using mailto links for contact
    console.log('Form handling ready for future implementation');
}

// ==========================================================================
// Performance Optimization
// ==========================================================================

function initPerformanceOptimizations() {
    // Lazy load images if added in future
    if ('loading' in HTMLImageElement.prototype) {
        const images = document.querySelectorAll('img[loading="lazy"]');
        images.forEach(img => {
            img.src = img.dataset.src;
        });
    }
    
    // RequestAnimationFrame for smooth animations
    let scrollTimeout;
    window.addEventListener('scroll', () => {
        if (!scrollTimeout) {
            scrollTimeout = setTimeout(() => {
                scrollTimeout = null;
                
                // Throttled scroll actions here
                updateActiveNavLinkOnScroll();
            }, 100);
        }
    }, { passive: true });
}

function updateActiveNavLinkOnScroll() {
    // This function is throttled by requestAnimationFrame
    const sections = document.querySelectorAll('section[id]');
    const scrollPosition = window.scrollY + 100;
    
    let currentSectionId = '';
    sections.forEach(section => {
        const sectionTop = section.offsetTop;
        const sectionHeight = section.offsetHeight;
        
        if (scrollPosition >= sectionTop && scrollPosition < sectionTop + sectionHeight) {
            currentSectionId = `#${section.getAttribute('id')}`;
        }
    });
    
    if (currentSectionId) {
        updateActiveNavLink(currentSectionId);
    }
}

// ==========================================================================
// Error Handling & Fallbacks
// ==========================================================================

function initErrorHandling() {
    // Handle IntersectionObserver fallback
    if (!('IntersectionObserver' in window)) {
        console.warn('IntersectionObserver not supported - showing all content');
        const revealElements = document.querySelectorAll('.reveal');
        revealElements.forEach(el => el.classList.add('active'));
    }
    
    // Handle localStorage errors
    try {
        localStorage.setItem('test', 'test');
        localStorage.removeItem('test');
    } catch (e) {
        console.warn('localStorage not available - theme preference will not persist');
    }
    
    // Handle resize observer if needed
    window.addEventListener('error', (e) => {
        console.error('JavaScript Error:', e.error);
    });
}

// ==========================================================================
// Initialize Everything
// ==========================================================================

document.addEventListener('DOMContentLoaded', () => {
    console.log('🚀 Portfolio initialized');
    
    // Initialize all modules
    initTheme();
    initMobileMenu();
    initSmoothScroll();
    initTypingAnimation();
    initCodeSnippetEffects();
    initProjectCardEffects();
    updateCurrentYear();
    initFormHandling();
    initPerformanceOptimizations();
    initErrorHandling();
    
    // Add reveal class to elements and then initialize scroll reveal
    setTimeout(() => {
        const elementsToReveal = document.querySelectorAll(
            '.hero-content, .about-content, .skill-category, .project-card, .profile-card, .contact-content'
        );
        elementsToReveal.forEach(element => {
            element.classList.add('reveal');
        });
        
        // Now that elements have the .reveal class, initialize the observer
        initScrollReveal();
    }, 100);
    
    // Keyboard shortcuts
    document.addEventListener('keydown', (e) => {
        // Ctrl/Cmd + K to toggle theme
        if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
            e.preventDefault();
            themeToggle?.click();
        }
        
        // Escape to close mobile menu
        if (e.key === 'Escape' && window.innerWidth < 768) {
            mobileMenuToggle?.setAttribute('aria-expanded', 'false');
            navList.style.display = 'none';
        }
    });
});

// ==========================================================================
// Service Worker Registration (Future PWA)
// ==========================================================================

if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
        // This is a placeholder for future PWA implementation
        console.log('Service Worker support detected - ready for PWA implementation');
    });
}

// ==========================================================================
// Export for testing (if needed)
// ==========================================================================

if (typeof module !== 'undefined' && module.exports) {
    module.exports = {
        debounce,
        isInViewport,
        getThemePreference,
        setTheme
    };
}