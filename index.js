/**
 * Swiss Brutalist Portfolio Interactions
 * Kavindra E M
 */

document.addEventListener('DOMContentLoaded', () => {
    initScrollProgress();
    initCustomCursor();
    initMobileMenu();
    initProjectAccordion();
    initAccessibility();
});

/**
 * Update the 1px scroll progress bar at the top of the viewport
 */
function initScrollProgress() {
    const progressBar = document.getElementById('scroll-progress');
    if (!progressBar) return;

    const updateProgress = () => {
        const docHeight = document.documentElement.scrollHeight - window.innerHeight;
        if (docHeight <= 0) {
            progressBar.style.width = '0%';
            return;
        }
        const scrollPercent = (window.scrollY / docHeight) * 100;
        progressBar.style.width = `${scrollPercent}%`;
    };

    window.addEventListener('scroll', updateProgress, { passive: true });
    window.addEventListener('resize', updateProgress, { passive: true });
    updateProgress();
}

/**
 * Implements a custom 12x12px square cursor that follows the mouse with a slight lerp lag
 * and fills solid on link hover.
 */
function initCustomCursor() {
    const cursor = document.getElementById('custom-cursor');
    if (!cursor) return;

    let mouseX = -100;
    let mouseY = -100;
    let cursorX = -100;
    let cursorY = -100;
    const lerpFactor = 0.35; // Increased from 0.15 to make it quicker and snappier
    let hasMoved = false;

    // Track real mouse coordinates
    window.addEventListener('mousemove', (e) => {
        mouseX = e.clientX;
        mouseY = e.clientY;
        if (!hasMoved) {
            // Instantly place cursor at first position to avoid jumping
            cursorX = mouseX;
            cursorY = mouseY;
            hasMoved = true;
            cursor.style.opacity = '1';
        }
    }, { passive: true });

    // Hide default cursor initially, show only when mouse enters viewport
    cursor.style.opacity = '0';

    // Animation tick loop
    const tick = () => {
        if (hasMoved) {
            // Apply linear interpolation formula
            cursorX += (mouseX - cursorX) * lerpFactor;
            cursorY += (mouseY - cursorY) * lerpFactor;
            
            // Apply 3D translate for performance/subpixel smoothness
            cursor.style.transform = `translate3d(${cursorX}px, ${cursorY}px, 0) translate(-50%, -50%)`;
        }
        requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);

    // Hide custom cursor when mouse leaves the document window
    document.addEventListener('mouseleave', () => {
        cursor.style.opacity = '0';
    });
    document.addEventListener('mouseenter', () => {
        if (hasMoved) cursor.style.opacity = '1';
    });

    // Detect link hover and dark sections to modify cursor style
    document.addEventListener('mouseover', (e) => {
        const target = e.target;
        if (!target) return;

        // Check if cursor is over a link, button, or clickable element
        const isHoverable = target.closest('a, button, .project-row, [role="button"]');
        if (isHoverable) {
            cursor.classList.add('hovered');
            
            // Dynamic Cursor Color based on target properties
            const colorTarget = target.closest('[data-cursor-color]');
            if (colorTarget) {
                const accentColor = colorTarget.getAttribute('data-cursor-color');
                cursor.style.backgroundColor = accentColor;
                cursor.style.borderColor = accentColor;
            }
        }

        // Check if cursor is over an inverted dark section (like hovered project-row)
        // Since hovered project-rows turn near-black, the dark cursor needs to invert color to remain visible
        const isProjectRow = target.closest('.project-row');
        if (isProjectRow) {
            cursor.classList.add('inverted');
        }
    });

    document.addEventListener('mouseout', (e) => {
        const target = e.target;
        if (!target) return;

        const isHoverable = target.closest('a, button, .project-row, [role="button"]');
        if (!isHoverable) {
            cursor.classList.remove('hovered');
            // Reset custom colors
            cursor.style.backgroundColor = '';
            cursor.style.borderColor = '';
        }

        const isProjectRow = target.closest('.project-row');
        if (!isProjectRow) {
            cursor.classList.remove('inverted');
        }
    });
}

/**
 * Handle mobile menu toggle and responsive state
 */
function initMobileMenu() {
    const toggleBtn = document.getElementById('menu-toggle-btn');
    const overlay = document.getElementById('mobile-menu-overlay');
    if (!toggleBtn || !overlay) return;

    let isOpen = false;

    const toggleMenu = (forceState) => {
        isOpen = forceState !== undefined ? forceState : !isOpen;
        
        toggleBtn.textContent = isOpen ? 'CLOSE' : 'MENU';
        toggleBtn.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
        
        if (isOpen) {
            overlay.classList.add('active');
            overlay.setAttribute('aria-hidden', 'false');
            document.body.style.overflow = 'hidden'; // prevent bg scroll
        } else {
            overlay.classList.remove('active');
            overlay.setAttribute('aria-hidden', 'true');
            document.body.style.overflow = '';
        }
    };

    toggleBtn.addEventListener('click', () => toggleMenu());

    // Close mobile menu when nav link is clicked
    overlay.querySelectorAll('.mobile-nav-link').forEach(link => {
        link.addEventListener('click', () => {
            toggleMenu(false);
        });
    });

    // Reset overflow and menu state if window is resized above mobile breakpoint
    window.addEventListener('resize', () => {
        if (window.innerWidth > 768 && isOpen) {
            toggleMenu(false);
        }
    }, { passive: true });
}

/**
 * Handles project list toggling on tap / click for mobile and keyboards
 */
function initProjectAccordion() {
    const projectRows = document.querySelectorAll('.project-row');

    projectRows.forEach(row => {
        // Handle click / tap expansion
        row.addEventListener('click', (e) => {
            // For desktop, it expands on hover CSS, but on mobile/tablets we want click toggle
            const isMobile = window.innerWidth <= 768;
            
            // If the click is inside project row but not triggering links
            if (isMobile && !e.target.closest('.project-tech span, a')) {
                const wasExpanded = row.classList.contains('expanded');
                
                // Close all other projects
                projectRows.forEach(r => {
                    r.classList.remove('expanded');
                    r.setAttribute('aria-expanded', 'false');
                });
                
                if (!wasExpanded) {
                    row.classList.add('expanded');
                    row.setAttribute('aria-expanded', 'true');
                }
            }
        });

        // Keyboards / Screen readers toggle
        row.addEventListener('keydown', (e) => {
            if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                const wasExpanded = row.classList.contains('expanded');
                
                projectRows.forEach(r => {
                    r.classList.remove('expanded');
                    r.setAttribute('aria-expanded', 'false');
                });
                
                if (!wasExpanded) {
                    row.classList.add('expanded');
                    row.setAttribute('aria-expanded', 'true');
                }
            }
        });
    });
}

/**
 * Basic accessibility keyboard navigation refinements
 */
function initAccessibility() {
    // Add active focus rings to elements if tab is used
    let isTabbing = false;
    
    window.addEventListener('keydown', (e) => {
        if (e.key === 'Tab') {
            isTabbing = true;
            document.body.classList.add('user-is-tabbing');
        }
    });

    window.addEventListener('mousedown', () => {
        isTabbing = false;
        document.body.classList.remove('user-is-tabbing');
    });
}
