document.addEventListener('DOMContentLoaded', () => {

    /* ==========================================================================
       1. CUSTOM CURSOR
       ========================================================================== */
    const cursorDot = document.getElementById('custom-cursor');
    const cursorGlow = document.getElementById('custom-cursor-glow');
    
    let mouseX = 0;
    let mouseY = 0;
    let glowX = 0;
    let glowY = 0;
    
    // Check if device is touch-based or has pointer pointer:fine
    const hasPointer = window.matchMedia('(pointer: fine)').matches;

    if (hasPointer && cursorDot && cursorGlow) {
        document.addEventListener('mousemove', (e) => {
            mouseX = e.clientX;
            mouseY = e.clientY;
            
            // Instantly position the small dot
            cursorDot.style.left = `${mouseX}px`;
            cursorDot.style.top = `${mouseY}px`;
            
            // Show the cursors once moved
            cursorDot.style.opacity = '1';
            cursorGlow.style.opacity = '1';
        });

        // Smooth easing for the trailing glow ring
        const animateCursor = () => {
            const ease = 0.15; // interpolation weight
            glowX += (mouseX - glowX) * ease;
            glowY += (mouseY - glowY) * ease;
            
            cursorGlow.style.left = `${glowX}px`;
            cursorGlow.style.top = `${glowY}px`;
            
            requestAnimationFrame(animateCursor);
        };
        requestAnimationFrame(animateCursor);

        // Hover effect listener for interactive elements
        const interactiveSelectors = 'a, button, input, textarea, select, .clickable-value, .copy-btn, .proj-link';
        document.querySelectorAll(interactiveSelectors).forEach(el => {
            el.addEventListener('mouseenter', () => {
                document.body.classList.add('cursor-hover');
            });
            el.addEventListener('mouseleave', () => {
                document.body.classList.remove('cursor-hover');
            });
        });
    } else {
        // Hide custom cursors on mobile/touch interfaces
        if (cursorDot) cursorDot.style.display = 'none';
        if (cursorGlow) cursorGlow.style.display = 'none';
    }


    /* ==========================================================================
       2. CANVAS PARTICLE BACKGROUND
       ========================================================================== */
    const canvas = document.getElementById('particle-canvas');
    if (canvas) {
        const ctx = canvas.getContext('2d');
        let particles = [];
        let connectionDistance = 120;
        let mouseParticle = { x: null, y: null, radius: 150 };

        // Handle canvas sizing
        const resizeCanvas = () => {
            canvas.width = window.innerWidth;
            canvas.height = window.innerHeight;
            
            // Adjust densities based on viewport widths
            let particleCount = 60;
            if (window.innerWidth < 768) {
                particleCount = 25;
                connectionDistance = 80;
            } else if (window.innerWidth > 1600) {
                particleCount = 90;
            }
            initParticles(particleCount);
        };

        class Particle {
            constructor() {
                this.x = Math.random() * canvas.width;
                this.y = Math.random() * canvas.height;
                this.vx = (Math.random() - 0.5) * 0.6;
                this.vy = (Math.random() - 0.5) * 0.6;
                this.radius = Math.random() * 2 + 1;
                // Color spectrum matching the portfolio accents
                const colors = ['#00f0ff', '#0088ff', '#bd00ff', '#7000ff'];
                this.color = colors[Math.floor(Math.random() * colors.length)];
            }

            draw() {
                ctx.beginPath();
                ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
                ctx.fillStyle = this.color;
                ctx.fill();
            }

            update() {
                // Keep inside screen bounds
                if (this.x < 0 || this.x > canvas.width) this.vx = -this.vx;
                if (this.y < 0 || this.y > canvas.height) this.vy = -this.vy;
                
                this.x += this.vx;
                this.y += this.vy;
            }
        }

        const initParticles = (count) => {
            particles = [];
            for (let i = 0; i < count; i++) {
                particles.push(new Particle());
            }
        };

        // Track mouse coords for interaction drawing
        if (hasPointer) {
            window.addEventListener('mousemove', (e) => {
                mouseParticle.x = e.clientX;
                mouseParticle.y = e.clientY;
            });

            window.addEventListener('mouseleave', () => {
                mouseParticle.x = null;
                mouseParticle.y = null;
            });
        }

        const animateParticles = () => {
            ctx.clearRect(0, 0, canvas.width, canvas.height);
            
            // Process and draw links
            for (let i = 0; i < particles.length; i++) {
                particles[i].update();
                particles[i].draw();
                
                // Connection checks between nodes
                for (let j = i + 1; j < particles.length; j++) {
                    const dist = Math.hypot(particles[i].x - particles[j].x, particles[i].y - particles[j].y);
                    if (dist < connectionDistance) {
                        const alpha = (1 - dist / connectionDistance) * 0.15;
                        ctx.strokeStyle = `rgba(0, 240, 255, ${alpha})`;
                        ctx.lineWidth = 0.5;
                        ctx.beginPath();
                        ctx.moveTo(particles[i].x, particles[i].y);
                        ctx.lineTo(particles[j].x, particles[j].y);
                        ctx.stroke();
                    }
                }

                // Connection check with mouse interaction
                if (mouseParticle.x !== null) {
                    const mDist = Math.hypot(particles[i].x - mouseParticle.x, particles[i].y - mouseParticle.y);
                    if (mDist < mouseParticle.radius) {
                        const mAlpha = (1 - mDist / mouseParticle.radius) * 0.25;
                        ctx.strokeStyle = `rgba(189, 0, 255, ${mAlpha})`;
                        ctx.lineWidth = 0.8;
                        ctx.beginPath();
                        ctx.moveTo(particles[i].x, particles[i].y);
                        ctx.lineTo(mouseParticle.x, mouseParticle.y);
                        ctx.stroke();
                    }
                }
            }
            
            requestAnimationFrame(animateParticles);
        };

        window.addEventListener('resize', resizeCanvas);
        resizeCanvas();
        animateParticles();
    }


    /* ==========================================================================
       3. TYPING CAROUSEL ANIMATION
       ========================================================================== */
    const typedTextSpan = document.getElementById('typed-text');
    const textArray = [
        "Full Stack Web Developer",
        "Building Modern MERN Stack Applications",
        "Information Technology Engineer",
        "Innovating Responsive Design Systems"
    ];
    const typingSpeed = 80;
    const erasingSpeed = 40;
    const newTextDelay = 2000; // delay between texts
    let textArrayIndex = 0;
    let charIndex = 0;

    const type = () => {
        if (!typedTextSpan) return;
        if (charIndex < textArray[textArrayIndex].length) {
            typedTextSpan.textContent += textArray[textArrayIndex].charAt(charIndex);
            charIndex++;
            setTimeout(type, typingSpeed);
        } else {
            setTimeout(erase, newTextDelay);
        }
    };

    const erase = () => {
        if (!typedTextSpan) return;
        if (charIndex > 0) {
            typedTextSpan.textContent = textArray[textArrayIndex].substring(0, charIndex - 1);
            charIndex--;
            setTimeout(erase, erasingSpeed);
        } else {
            textArrayIndex++;
            if (textArrayIndex >= textArray.length) textArrayIndex = 0;
            setTimeout(type, typingSpeed + 500);
        }
    };

    // Begin typing
    if (typedTextSpan) {
        setTimeout(type, 1000);
    }


    /* ==========================================================================
       4. SCROLL PROGRESS INDICATOR & HEADER SCROLL ACTIONS
       ========================================================================== */
    const scrollProgress = document.getElementById('scroll-progress');
    const mainHeader = document.getElementById('main-header');
    const backToTopBtn = document.getElementById('back-to-top');

    window.addEventListener('scroll', () => {
        // Calculate Scroll Percentage
        const winScroll = document.documentElement.scrollTop || document.body.scrollTop;
        const height = document.documentElement.scrollHeight - document.documentElement.clientHeight;
        const scrolled = (winScroll / height) * 100;
        
        if (scrollProgress) {
            scrollProgress.style.width = `${scrolled}%`;
        }

        // Header shrinking
        if (mainHeader) {
            if (winScroll > 50) {
                mainHeader.classList.add('scrolled');
            } else {
                mainHeader.classList.remove('scrolled');
            }
        }

        // Back to top appearance
        if (backToTopBtn) {
            if (winScroll > 500) {
                backToTopBtn.classList.add('visible');
            } else {
                backToTopBtn.classList.remove('visible');
            }
        }
    });

    if (backToTopBtn) {
        backToTopBtn.addEventListener('click', () => {
            window.scrollTo({
                top: 0,
                behavior: 'smooth'
            });
        });
    }


    /* ==========================================================================
       5. SCROLL REVEAL (INTERSECTION OBSERVER)
       ========================================================================== */
    const revealElements = document.querySelectorAll('[data-reveal]');
    
    if (revealElements.length > 0) {
        const revealObserver = new IntersectionObserver((entries, observer) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.classList.add('revealed');
                    // Stop observing once animated into viewport
                    observer.unobserve(entry.target);
                }
            });
        }, {
            threshold: 0.15,
            rootMargin: '0px 0px -50px 0px'
        });

        revealElements.forEach(el => revealObserver.observe(el));
    }


    /* ==========================================================================
       6. STATISTICS INCREMENT COUNTER
       ========================================================================== */
    const statsCards = document.querySelectorAll('.stat-card');
    
    if (statsCards.length > 0) {
        const animateStats = (card) => {
            const target = parseInt(card.getAttribute('data-stat-target'), 10);
            const numEl = card.querySelector('.stat-number');
            let count = 0;
            const duration = 1500; // total run duration in ms
            const stepTime = Math.max(Math.floor(duration / target), 10);
            
            const timer = setInterval(() => {
                // If it is a large count (like commits), step in larger chunks
                if (target > 100) {
                    count += Math.ceil(target / 50);
                } else {
                    count++;
                }

                if (count >= target) {
                    numEl.textContent = target + (target === 5 ? '+' : target === 3 ? '+' : target === 15 ? '+' : '+');
                    clearInterval(timer);
                } else {
                    numEl.textContent = count;
                }
            }, stepTime);
        };

        const statsObserver = new IntersectionObserver((entries, observer) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    animateStats(entry.target);
                    observer.unobserve(entry.target);
                }
            });
        }, { threshold: 0.5 });

        statsCards.forEach(card => statsObserver.observe(card));
    }


    /* ==========================================================================
       7. ACTIVE NAVIGATION HIGHLIGHTS
       ========================================================================== */
    const sections = document.querySelectorAll('section');
    const navLinks = document.querySelectorAll('.nav-link');

    const activeNavObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const id = entry.target.getAttribute('id');
                navLinks.forEach(link => {
                    link.classList.remove('active');
                    if (link.getAttribute('href') === `#${id}`) {
                        link.classList.add('active');
                    }
                });
            }
        });
    }, {
        threshold: 0.3,
        rootMargin: '-20% 0px -60% 0px'
    });

    sections.forEach(sec => activeNavObserver.observe(sec));


    /* ==========================================================================
       8. MOBILE NAV DRAWER TOGGLE
       ========================================================================== */
    const mobileToggle = document.getElementById('mobile-menu-toggle');
    const navMenu = document.getElementById('nav-menu');
    const menuIcon = document.getElementById('menu-icon');

    if (mobileToggle && navMenu && menuIcon) {
        mobileToggle.addEventListener('click', () => {
            navMenu.classList.toggle('active');
            
            // Switch icons on toggle
            if (navMenu.classList.contains('active')) {
                menuIcon.className = 'bx bx-x';
            } else {
                menuIcon.className = 'bx bx-menu-alt-right';
            }
        });

        // Close menu drawer upon nav item selection
        navLinks.forEach(link => {
            link.addEventListener('click', () => {
                navMenu.classList.remove('active');
                menuIcon.className = 'bx bx-menu-alt-right';
            });
        });
    }


    /* ==========================================================================
       9. CLIPBOARD COPY UTILITIES
       ========================================================================== */
    const copyButtons = document.querySelectorAll('.copy-btn');
    
    copyButtons.forEach(btn => {
        btn.addEventListener('click', () => {
            const targetSelector = btn.getAttribute('data-clipboard-target');
            const targetEl = document.querySelector(targetSelector);
            
            if (targetEl) {
                const textToCopy = targetEl.textContent.trim();
                navigator.clipboard.writeText(textToCopy).then(() => {
                    // Visual feedback change icon to checkmark
                    const origIcon = btn.innerHTML;
                    btn.innerHTML = "<i class='bx bx-check' style='color:#00f0ff;'></i>";
                    btn.setAttribute('aria-label', 'Copied!');
                    
                    setTimeout(() => {
                        btn.innerHTML = origIcon;
                        btn.setAttribute('aria-label', 'Copy to clipboard');
                    }, 2000);
                }).catch(err => {
                    console.error('Failed to copy text: ', err);
                });
            }
        });
    });


    /* ==========================================================================
       10. CONTACT FORM HANDLERS (VALIDATION & SUCCESS TRANSITION)
       ========================================================================== */
    const contactForm = document.getElementById('contact-form');
    const formOverlay = document.getElementById('form-overlay-status');
    const closeOverlayBtn = document.getElementById('close-overlay-btn');
    const statusLabel = document.querySelector('.transmission-status');

    // Simple Email Regex validation
    const validateEmail = (email) => {
        return String(email)
            .toLowerCase()
            .match(
                /^(([^<>()[\]\\.,;:\s@"]+(\.[^<>()[\]\\.,;:\s@"]+)*)|.(".+"))@((\[[0-35-9]\.[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\])|(([a-zA-Z\-0-9]+\.)+[a-zA-Z]{2,}))$/
            );
    };

    if (contactForm && formOverlay && closeOverlayBtn) {
        contactForm.addEventListener('submit', (e) => {
            e.preventDefault();
            
            let isFormValid = true;
            
            const nameInput = document.getElementById('form-name');
            const emailInput = document.getElementById('form-email');
            const msgInput = document.getElementById('form-message');
            
            // Check Name
            if (!nameInput.value.trim() || nameInput.value.trim().length < 2) {
                nameInput.closest('.form-group').classList.add('error');
                isFormValid = false;
            } else {
                nameInput.closest('.form-group').classList.remove('error');
            }

            // Check Email
            if (!validateEmail(emailInput.value.trim())) {
                emailInput.closest('.form-group').classList.add('error');
                isFormValid = false;
            } else {
                emailInput.closest('.form-group').classList.remove('error');
            }

            // Check Message
            if (!msgInput.value.trim() || msgInput.value.trim().length < 10) {
                msgInput.closest('.form-group').classList.add('error');
                isFormValid = false;
            } else {
                msgInput.closest('.form-group').classList.remove('error');
            }

            if (isFormValid) {
                // Visual transmission status updates
                if (statusLabel) {
                    statusLabel.textContent = "TRANSMITTING...";
                    statusLabel.style.color = "#bd00ff";
                    statusLabel.style.borderColor = "rgba(189, 0, 255, 0.4)";
                }

                // Simulate secure API network transmission delay
                setTimeout(() => {
                    formOverlay.classList.add('active');
                    if (statusLabel) {
                        statusLabel.textContent = "COMPLETE // SENT";
                        statusLabel.style.color = "#00f0ff";
                        statusLabel.style.borderColor = "rgba(0, 240, 255, 0.4)";
                    }
                    contactForm.reset();
                }, 1200);
            }
        });

        // Close transmission complete success popup overlay
        closeOverlayBtn.addEventListener('click', () => {
            formOverlay.classList.remove('active');
            if (statusLabel) {
                statusLabel.textContent = "STANDBY // READY";
            }
        });
    }

});
