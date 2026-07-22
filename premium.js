/* ==========================================================================
   AANGAN ADVANCED REDESIGN — PREMIUM JS (GSAP & LENIS SYNCHRONIZED)
   Inertial Scrolling, Section-Specific Reveals, Magnetic Physics, Cursors
   ========================================================================= */

(function () {
  'use strict';

  // Helper shortcuts
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return (c || document).querySelectorAll(s); };

  // Detect mobile / touch devices
  var isTouch = 'ontouchstart' in window || navigator.maxTouchPoints > 0;

  // Global references
  var lenisInstance;

  // Initialize all advanced components when DOM is interactive
  function init() {
    initScrollProgressBar();
    initPreloader();
    initCursor();
    initLightingSpotlight();
    initMagneticButtons();
    initSplitTextReveal();
    initImageTransitions();
    initScrollAnimations();
    
    // 1. Initialize smooth scrolling via Lenis FIRST
    if (!isTouch && typeof Lenis !== 'undefined') {
      initSmoothScroll();
    }
    
    // 2. Initialize stuck navbar tracker AFTER Lenis is set up (Navbar stays always visible)
    initSmartHeader();
  }

  // Execute initialization safely
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }

  /* ============================================
     1. Scroll Progress Bar
     ============================================ */
  function initScrollProgressBar() {
    var progressBar = document.createElement('div');
    progressBar.className = 'scroll-progress-bar';
    document.body.appendChild(progressBar);

    window.addEventListener('scroll', function () {
      var scrollPercent = (window.scrollY / (document.documentElement.scrollHeight - window.innerHeight)) * 100;
      progressBar.style.width = scrollPercent + '%';
    }, { passive: true });
  }

  /* ============================================
     2. Luxury Preloader exit animation
     ============================================ */
  function initPreloader() {
    var preloader = $('#preloader');
    if (!preloader) return;

    window.addEventListener('load', function () {
      setTimeout(function () {
        // Slide preloader out of view
        preloader.classList.add('loaded');
        
        // Trigger load reveals for hero content via GSAP
        if (typeof gsap !== 'undefined') {
          var heroTimeline = gsap.timeline();
          
          // Animate hero text letters
          heroTimeline.to('.hero h1 .split-char', {
            y: 0,
            duration: 1.2,
            stagger: 0.02,
            ease: 'power4.out'
          });

          // Reveal hero background image
          heroTimeline.to('.reveal-hero img', {
            scale: 1.04,
            y: 0,
            duration: 2.2,
            ease: 'power3.out'
          }, '-=1.0');

          // Reveal sub-headers and CTAs
          heroTimeline.from('.hero__sub, .hero__badge, .hero__actions, .topbar, .header', {
            opacity: 0,
            y: 20,
            duration: 1.0,
            stagger: 0.15,
            ease: 'power3.out'
          }, '-=1.2');
        }
      }, 800); // Small delay to let users see the branding
    });

    // Fallback: If page load hangs, remove preloader after 3.5 seconds
    setTimeout(function () {
      if (!preloader.classList.contains('loaded')) {
        preloader.classList.add('loaded');
      }
    }, 3500);
  }

  /* ============================================
     3. Lenis Smooth Scrolling Synchronizer
     ============================================ */
  function initSmoothScroll() {
    // Add lenis class to root HTML node
    document.documentElement.classList.add('lenis');

    lenisInstance = new Lenis({
      duration: 1.2,
      easing: function (t) { return Math.min(1, 1.001 - Math.pow(2, -10 * t)); }, // easeOutExpo
      direction: 'vertical',
      gestureDirection: 'vertical',
      smooth: true,
      mouseMultiplier: 0.95,
      smoothTouch: false
    });

    // Sync Lenis scroll with GSAP ScrollTrigger
    if (typeof ScrollTrigger !== 'undefined') {
      lenisInstance.on('scroll', ScrollTrigger.update);
      
      // Update Lenis strictly inside GSAP's requestAnimationFrame loop (preventing double raf stutter)
      gsap.ticker.add(function (time) {
        lenisInstance.raf(time * 1000);
      });
      gsap.ticker.lagSmoothing(0);
    } else {
      // Fallback: update lenis inside raw animation frame if GSAP is not present
      var raf = function (time) {
        lenisInstance.raf(time);
        requestAnimationFrame(raf);
      };
      requestAnimationFrame(raf);
    }
  }

  /* ============================================
     4. Custom Interactive GSAP Cursor Follower
     ============================================ */
  function initCursor() {
    if (isTouch) return;
    if ($('.custom-cursor')) return;

    var cursor = document.createElement('div');
    cursor.className = 'custom-cursor';
    var follower = document.createElement('div');
    follower.className = 'custom-cursor-follower';
    
    document.body.appendChild(cursor);
    document.body.appendChild(follower);

    var mouseX = 0, mouseY = 0;

    window.addEventListener('mousemove', function (e) {
      mouseX = e.clientX;
      mouseY = e.clientY;
      
      // Core dot tracks immediately
      gsap.set(cursor, { x: mouseX, y: mouseY });
      
      // Follower tracks with elastic lag using GSAP
      gsap.to(follower, {
        x: mouseX,
        y: mouseY,
        duration: 0.35,
        ease: 'power2.out',
        overwrite: 'auto'
      });
    }, { passive: true });

    // Cursor States
    var hoverClasses = {
      'a': 'cursor-hovering-link',
      'button': 'cursor-hovering-btn',
      '.btn': 'cursor-hovering-btn',
      '.tab': 'cursor-hovering-btn',
      '.socials a': 'cursor-hovering-btn',
      '.grid-gallery button': 'cursor-viewing',
      '.dish': 'cursor-viewing',
      '.special': 'cursor-viewing',
      '.scroller': 'cursor-drag'
    };

    Object.keys(hoverClasses).forEach(function (selector) {
      $$(selector).forEach(function (el) {
        var cls = hoverClasses[selector];
        
        el.addEventListener('mouseenter', function () {
          document.body.className = document.body.className.replace(/\bcursor-hovering-\S+\b/g, '');
          document.body.classList.add(cls);
        });
        
        el.addEventListener('mouseleave', function () {
          document.body.classList.remove(cls);
          document.body.classList.remove('cursor-viewing');
          document.body.classList.remove('cursor-drag');
        });
      });
    });

    $$('.section--dark, .hero, .teaser, .footer').forEach(function (sec) {
      sec.addEventListener('mouseenter', function () {
        document.body.classList.add('cursor-hovering-dark');
      });
      sec.addEventListener('mouseleave', function () {
        document.body.classList.remove('cursor-hovering-dark');
      });
    });
  }

  /* ============================================
     5. Modern Interactive Spotlight Lighting
     ============================================ */
  function initLightingSpotlight() {
    var root = document.documentElement;
    var ticking = false;

    window.addEventListener('mousemove', function (e) {
      if (!ticking) {
        window.requestAnimationFrame(function () {
          root.style.setProperty('--mouse-x', e.clientX + 'px');
          root.style.setProperty('--mouse-y', e.clientY + 'px');
          ticking = false;
        });
        ticking = true;
      }
    }, { passive: true });

    // Inject spotlight into dark layers
    $$('.hero, .teaser, .section--dark').forEach(function (section) {
      if (section.querySelector('.ambient-spotlight-layer')) return;
      var spotlight = document.createElement('div');
      spotlight.className = 'ambient-spotlight-layer';
      section.insertBefore(spotlight, section.firstChild);
    });
  }

  /* ============================================
     6. GSAP Physics Magnetic buttons
     ============================================ */
  function initMagneticButtons() {
    if (isTouch || typeof gsap === 'undefined') return;

    var magnetics = $$('.btn, .socials a, .brand, .nav__cta .burger');
    
    magnetics.forEach(function (btn) {
      btn.addEventListener('mousemove', function (e) {
        var bound = btn.getBoundingClientRect();
        var x = e.clientX - bound.left - bound.width / 2;
        var y = e.clientY - bound.top - bound.height / 2;
        
        // Fluid pull using GSAP
        gsap.to(btn, {
          x: x * 0.32,
          y: y * 0.32,
          duration: 0.3,
          ease: 'power2.out',
          overwrite: 'auto'
        });
      });
      
      btn.addEventListener('mouseleave', function () {
        // Return smoothly
        gsap.to(btn, {
          x: 0,
          y: 0,
          duration: 0.5,
          ease: 'elastic.out(1, 0.4)',
          overwrite: 'auto'
        });
      });
    });
  }

  /* ============================================
     7. Dynamic Split Text reveals
     ============================================ */
  function initSplitTextReveal() {
    var displays = $$('.hero h1, .section h2, .teaser h2, .banner h1');
    
    displays.forEach(function (header) {
      if (header.classList.contains('split-done')) return;
      header.classList.add('split-done');
      
      splitNode(header);
    });
  }

  function splitNode(node) {
    var childNodes = Array.from(node.childNodes);
    childNodes.forEach(function (child) {
      if (child.nodeType === 3) { // Text node
        var text = child.textContent;
        var words = text.split(/(\s+)/);
        var frag = document.createDocumentFragment();
        
        words.forEach(function (word) {
          if (word.length === 0) return;
          
          if (/^\s+$/.test(word)) {
            frag.appendChild(document.createTextNode(word));
          } else {
            var wordSpan = document.createElement('span');
            wordSpan.style.display = 'inline-block';
            wordSpan.style.whiteSpace = 'nowrap';
            
            for (var i = 0; i < word.length; i++) {
              var charWrap = document.createElement('span');
              charWrap.className = 'split-char-wrapper';
              
              var charEl = document.createElement('span');
              charEl.className = 'split-char';
              charEl.textContent = word[i];
              
              charWrap.appendChild(charEl);
              wordSpan.appendChild(charWrap);
            }
            frag.appendChild(wordSpan);
          }
        });
        
        node.replaceChild(frag, child);
      } else if (child.nodeType === 1) { // Element node
        splitNode(child);
      }
    });
  }

  /* ============================================
     8. Different Image transitions per section
     ============================================ */
  function initImageTransitions() {
    if (typeof gsap === 'undefined' || typeof ScrollTrigger === 'undefined') return;

    // A. About Section: Staggered Multi-Directional Wipes
    var aboutContainer = $('.about__figs');
    if (aboutContainer && typeof gsap !== 'undefined') {
      var figs = $$('figure', aboutContainer);
      
      figs.forEach(function (fig, idx) {
        fig.classList.add('reveal-about-fig');
        if (idx === 0) {
          fig.style.clipPath = 'polygon(0 100%, 100% 100%, 100% 100%, 0 100%)'; // Wipe up
        } else if (idx === 1) {
          fig.style.clipPath = 'polygon(0 0, 0 0, 0 100%, 0 100%)'; // Wipe right
        } else {
          fig.style.clipPath = 'polygon(100% 0, 100% 0, 100% 100%, 100% 100%)'; // Wipe left
        }
        var img = $('img', fig);
        if (img) img.style.transform = 'scale(1.15)';
      });

      gsap.timeline({
        scrollTrigger: {
          trigger: aboutContainer,
          start: 'top 80%',
          toggleActions: 'play none none reverse'
        }
      })
      .to(figs[0], {
        clipPath: 'polygon(0 0, 100% 0, 100% 100%, 0 100%)',
        duration: 1.4,
        ease: 'power3.inOut'
      })
      .to($('img', figs[0]), {
        scale: 1,
        duration: 1.6,
        ease: 'power2.out'
      }, '-=1.4')
      
      .to(figs[1], {
        clipPath: 'polygon(0 0, 100% 0, 100% 100%, 0 100%)',
        duration: 1.2,
        ease: 'power3.inOut'
      }, '-=1.15')
      .to($('img', figs[1]), {
        scale: 1,
        duration: 1.4,
        ease: 'power2.out'
      }, '-=1.2')
      
      .to(figs[2], {
        clipPath: 'polygon(0 0, 100% 0, 100% 100%, 0 100%)',
        duration: 1.2,
        ease: 'power3.inOut'
      }, '-=0.95')
      .to($('img', figs[2]), {
        scale: 1,
        duration: 1.4,
        ease: 'power2.out'
      }, '-=1.2');
    }

    // B. Specials Section: Horizontal Wipe Reveal (from left to right)
    $$('.special__media').forEach(function (media) {
      media.classList.add('reveal-curtain-x');
      var img = $('img', media);
      
      gsap.timeline({
        scrollTrigger: {
          trigger: media,
          start: 'top 85%',
          toggleActions: 'play none none reverse'
        }
      })
      .to(media, {
        clipPath: 'polygon(0 0, 100% 0, 100% 100%, 0 100%)',
        duration: 1.3,
        ease: 'power3.inOut'
      })
      .to(img, {
        scale: 1,
        duration: 1.5,
        ease: 'power2.out'
      }, '-=1.3');
    });

    // C. Chef Section Portrait: Circular Lens Reveal
    var chefPortrait = $('.chef__portrait');
    if (chefPortrait) {
      chefPortrait.classList.add('reveal-lens');
      var chefImg = $('img', chefPortrait);
      
      gsap.timeline({
        scrollTrigger: {
          trigger: chefPortrait,
          start: 'top 78%',
          onEnter: function () { chefPortrait.classList.add('is-revealed'); },
          onLeaveBack: function () { chefPortrait.classList.remove('is-revealed'); },
          toggleActions: 'play none none reverse'
        }
      })
      .to(chefPortrait, {
        clipPath: 'circle(75% at 50% 50%)',
        duration: 1.6,
        ease: 'power3.inOut'
      });
    }

    // D. Gallery Elements: 3D Interactive Hover-Panning Tilt Cards
    if (!isTouch) {
      $$('.grid-gallery button, .scroller figure').forEach(function (card) {
        card.classList.add('reveal-tilt');
        var img = $('img', card);

        card.addEventListener('mousemove', function (e) {
          var rect = card.getBoundingClientRect();
          var x = e.clientX - rect.left;
          var y = e.clientY - rect.top;
          
          var moveX = ((x / rect.width) - 0.5) * -16;
          var moveY = ((y / rect.height) - 0.5) * -16;
          
          gsap.to(img, {
            x: moveX,
            y: moveY,
            scale: 1.12,
            duration: 0.4,
            ease: 'power2.out',
            overwrite: 'auto'
          });
        });

        card.addEventListener('mouseleave', function () {
          gsap.to(img, {
            x: 0,
            y: 0,
            scale: 1.08,
            duration: 0.6,
            ease: 'power2.out',
            overwrite: 'auto'
          });
        });
      });
    }

    // E. Parallax backgrounds for Hero, Teaser, and Banners
    $$('.hero__media img, .teaser__bg img, .banner__media img').forEach(function (img) {
      img.classList.add('parallax-img');
      var container = img.parentNode;
      container.classList.add('parallax-container');
      
      gsap.to(img, {
        scrollTrigger: {
          trigger: container,
          start: 'top bottom',
          end: 'bottom top',
          scrub: true
        },
        yPercent: 15,
        ease: 'none'
      });
    });
  }

  /* ============================================
     9. Staggered 3D Grids Scroll Triggers
     ============================================ */
  function initScrollAnimations() {
    if (typeof gsap === 'undefined' || typeof ScrollTrigger === 'undefined') return;

    // Apply 3D staggered cards on grid wrappers
    var staggerWrappers = [
      '.dishes',
      '.specials__grid',
      '.team',
      '.features',
      '.reviews',
      '.spaces'
    ];

    $$(staggerWrappers.join(',')).forEach(function (grid) {
      grid.classList.add('stagger-3d-container');
      
      // Select child elements to animate
      var cards = $$('.dish, .special, .team li, .features li, .review, .space', grid);
      cards.forEach(function (card) {
        card.classList.add('stagger-3d-card');
      });

      // Animate entry with 3D rotate
      gsap.to(cards, {
        scrollTrigger: {
          trigger: grid,
          start: 'top 85%',
          toggleActions: 'play none none none' // Play once to prevent scroll-up lag and thrashing
        },
        opacity: 1,
        rotateX: 0,
        y: 0,
        duration: 1.0,
        stagger: 0.12,
        ease: 'power3.out',
        onComplete: function () {
          // GPU Optimization: Clear will-change and transform to free layer memory after anim finishes
          gsap.set(cards, { clearProps: 'willChange,transform' });
        }
      });
    });

    // Sub-headings split text scrolls
    $$('.section h2, .teaser h2, .banner h1').forEach(function (header) {
      var chars = $$('.split-char', header);
      if (chars.length === 0) return;

      gsap.to(chars, {
        scrollTrigger: {
          trigger: header,
          start: 'top 85%',
          toggleActions: 'play none none none' // Play once
        },
        y: 0,
        duration: 1.0,
        stagger: 0.015,
        ease: 'power4.out'
      });
    });

    // Reveal general blocks (booking panels, maps)
    $$('.booking, .location, .newsletter').forEach(function (el) {
      gsap.from(el, {
        scrollTrigger: {
          trigger: el,
          start: 'top 85%',
          toggleActions: 'play none none none' // Play once
        },
        opacity: 0,
        y: 40,
        duration: 1.2,
        ease: 'power3.out'
      });
    });

    // Automatically recalculate ScrollTrigger positions on any tab click after DOM layout adjusts
    document.addEventListener('click', function (e) {
      var target = e.target;
      if (target && (target.classList.contains('tab') || target.getAttribute('role') === 'tab' || target.closest('.tab') || target.closest('[role="tab"]'))) {
        setTimeout(function () {
          ScrollTrigger.refresh();
        }, 120); // 120ms buffer to ensure browser layout engine settles
      }
    });
  }

  /* ============================================
     10. Smart Sticky Header Tracker (Always Visible)
     ============================================ */
  function initSmartHeader() {
    var header = $('.header');
    if (!header) return;

    var handleScroll = function (currentScrollY) {
      // Toggle glass border/background effect when scrolled beyond 120px
      if (currentScrollY > 120) {
        header.classList.add('is-stuck');
      } else {
        header.classList.remove('is-stuck');
      }
    };

    // Use Lenis scroll tick, fallback to window event
    if (lenisInstance) {
      lenisInstance.on('scroll', function (e) {
        handleScroll(e.scroll);
      });
    } else {
      window.addEventListener('scroll', function () {
        handleScroll(window.scrollY);
      }, { passive: true });
    }
  }

})();
