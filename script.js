/**
 * ============================================================
 * PORTFOLIO SCRIPT — script.js
 * ============================================================
 * Dependencies: jQuery 3.x (loaded in index.html)
 *
 * SECTIONS:
 *  1. Loading Screen
 *  2. Custom Cursor + Star Particles
 *  3. Navbar (scroll, hamburger, mobile nav)
 *  4. Smooth scroll / active link tracking
 *  5. Scroll reveal animations
 *  6. Typing animation (hero intro)
 *  7. Skill bar animation
 *  8. Projects — AJAX load from /data/projects.json
 *  9. Project filter tabs
 * 10. Skills category tabs
 * 11. Contact form AJAX submit
 * 12. Back-to-top button
 * 13. Dark / Light theme toggle
 * ============================================================
 */

$(function () {
  'use strict';

  /* ─────────────────────────────────────────────────────────
     1. LOADING SCREEN
     Hide after 1.7s (matches CSS animation timing)
  ───────────────────────────────────────────────────────── */
  setTimeout(function () {
    $('#loading-screen').addClass('hidden');
    $('body').css('overflow', 'auto');
  }, 1700);

  /* ─────────────────────────────────────────────────────────
     2. CUSTOM CURSOR + STAR PARTICLES
  ───────────────────────────────────────────────────────── */
  const $cursor = $('#cursor');
  const $cursorRing = $('#cursor-ring');

  let mouseX = 0, mouseY = 0;
  let ringX = 0, ringY = 0;
  let animId;

  $(document).on('mousemove', function (e) {
    mouseX = e.clientX;
    mouseY = e.clientY;
    $cursor.css({ left: mouseX, top: mouseY });
    spawnStarParticle(mouseX, mouseY);
  });

  // Smooth ring follow
  function animateCursor() {
    ringX += (mouseX - ringX) * 0.15;
    ringY += (mouseY - ringY) * 0.15;
    $cursorRing.css({ left: ringX, top: ringY });
    animId = requestAnimationFrame(animateCursor);
  }
  animateCursor();

  // Hover effect on interactive elements
  $('body').on('mouseenter', 'a, button, .btn, .project-card, .tool-card', function () {
    $('body').addClass('cursor-hover');
  }).on('mouseleave', 'a, button, .btn, .project-card, .tool-card', function () {
    $('body').removeClass('cursor-hover');
  });

  // Hide cursor outside viewport
  $(document).on('mouseleave', function () {
    $cursor.css('opacity', 0);
    $cursorRing.css('opacity', 0);
  }).on('mouseenter', function () {
    $cursor.css('opacity', 1);
    $cursorRing.css('opacity', 1);
  });

  // ── Star Particle Spawner ───────────────────────────────
  let particleThrottle = 0;
  const COLORS = ['#38bdf8', '#818cf8', '#34d399', '#f472b6', '#fbbf24'];

  function spawnStarParticle(x, y) {
    const now = Date.now();
    if (now - particleThrottle < 40) return; // throttle: max 25/sec
    particleThrottle = now;

    const size = Math.random() * 5 + 2;
    const color = COLORS[Math.floor(Math.random() * COLORS.length)];
    const tx = (Math.random() - 0.5) * 60 + 'px';
    const ty = (Math.random() - 0.5) * 60 + 'px';
    const shapes = ['★', '✦', '·', '◆', '✧'];
    const shape = shapes[Math.floor(Math.random() * shapes.length)];

    const $star = $('<span></span>').addClass('star-particle').css({
      left: x + 'px',
      top: y + 'px',
      width: size + 'px',
      height: size + 'px',
      fontSize: size * 2.5 + 'px',
      color: color,
      '--tx': tx,
      '--ty': ty,
      lineHeight: 1,
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      background: 'none',
    }).text(shape);

    $('body').append($star);
    setTimeout(() => $star.remove(), 800);
  }

  /* ─────────────────────────────────────────────────────────
     3. NAVBAR
  ───────────────────────────────────────────────────────── */
  // Scroll state
  $(window).on('scroll.navbar', function () {
    if ($(this).scrollTop() > 60) {
      $('#navbar').addClass('scrolled');
    } else {
      $('#navbar').removeClass('scrolled');
    }
  });

  // Mobile hamburger
  $('#hamburger-btn').on('click', function () {
    $('#mobile-nav').addClass('open');
    $('#mobile-overlay').fadeIn(200);
  });

  function closeMobileNav() {
    $('#mobile-nav').removeClass('open');
    $('#mobile-overlay').fadeOut(200);
  }

  $('#mobile-overlay, .mobile-nav-links a').on('click', closeMobileNav);

  /* ─────────────────────────────────────────────────────────
     4. SMOOTH SCROLL + ACTIVE NAV LINK
  ───────────────────────────────────────────────────────── */
  $('a[href^="#"]').on('click', function (e) {
    const target = $(this.getAttribute('href'));
    if (!target.length) return;
    e.preventDefault();
    $('html, body').animate({
      scrollTop: target.offset().top - 70
    }, 700, 'swing');
  });

  // Highlight active nav link on scroll
  const $sections = $('section[id]');
  $(window).on('scroll.activeLink', function () {
    const scrollPos = $(this).scrollTop() + 100;
    $sections.each(function () {
      const id = $(this).attr('id');
      const top = $(this).offset().top;
      const bot = top + $(this).outerHeight();
      if (scrollPos >= top && scrollPos < bot) {
        $('.nav-links a, .mobile-nav-links a').removeClass('active');
        $(`.nav-links a[href="#${id}"], .mobile-nav-links a[href="#${id}"]`).addClass('active');
      }
    });
  });

  /* ─────────────────────────────────────────────────────────
     5. SCROLL REVEAL ANIMATIONS (IntersectionObserver)
  ───────────────────────────────────────────────────────── */
  const revealObserver = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (entry.isIntersecting) {
        $(entry.target).addClass('visible');
        // Animate skill bars when skills section visible
        if ($(entry.target).hasClass('skill-bar-fill')) {
          animateSkillBar($(entry.target));
        }
      }
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -60px 0px' });

  $('.reveal, .reveal-left, .reveal-right').each(function () {
    revealObserver.observe(this);
  });

  // Stagger children
  $('[data-stagger]').each(function () {
    $(this).children().each(function (i) {
      $(this).css('transition-delay', (i * 80) + 'ms');
    });
  });

  /* ─────────────────────────────────────────────────────────
     6. TYPING ANIMATION
     EDITABLE: Add/remove roles from the 'roles' array below
  ───────────────────────────────────────────────────────── */
  const roles = [
    'Full-Stack Developer',
    'UI/UX Designer',
    'Problem Solver',
    'Open Source Contributor',
    'Engineering Student'
  ];

  let roleIdx = 0;
  let charIdx = 0;
  let deleting = false;
  let typingTimer;

  function typeRole() {
    const current = roles[roleIdx];

    if (!deleting) {
      $('#typed-text').text(current.slice(0, charIdx + 1));
      charIdx++;
      if (charIdx === current.length) {
        deleting = true;
        typingTimer = setTimeout(typeRole, 1800); // pause at end
        return;
      }
    } else {
      $('#typed-text').text(current.slice(0, charIdx - 1));
      charIdx--;
      if (charIdx === 0) {
        deleting = false;
        roleIdx = (roleIdx + 1) % roles.length;
      }
    }

    typingTimer = setTimeout(typeRole, deleting ? 55 : 90);
  }

  typeRole();

  /* ─────────────────────────────────────────────────────────
     7. SKILL BAR ANIMATION
     (triggered by IntersectionObserver on each bar)
  ───────────────────────────────────────────────────────── */
  const skillBarObserver = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (entry.isIntersecting) {
        animateSkillBar($(entry.target));
        skillBarObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.3 });

  $('.skill-bar-fill').each(function () {
    skillBarObserver.observe(this);
  });

  function animateSkillBar($bar) {
    const target = $bar.data('width') || $bar.attr('data-width') || '0%';
    setTimeout(function () {
      $bar.css('width', target);
    }, 200);
  }

  /* ─────────────────────────────────────────────────────────
     8. PROJECTS — AJAX LOAD from /data/projects.json
     EDITABLE: Edit /data/projects.json to add/remove projects
  ───────────────────────────────────────────────────────── */
  let allProjects = [];

  function renderProjects(projects) {
    const $grid = $('#projects-grid');
    $grid.empty();

    if (!projects.length) {
      $grid.html('<p style="color:var(--color-text-muted); text-align:center; padding:3rem; grid-column:1/-1">No projects found.</p>');
      return;
    }

    projects.forEach(function (p, i) {
      const techHTML = (p.tech || []).map(t =>
        `<span class="tech-tag">${t}</span>`
      ).join('');

      const featuredBadge = p.featured
        ? `<span class="project-featured-badge">★ Featured</span>` : '';

      const imgSrc = p.image || 'assets/project-placeholder.jpg';

      const card = `
        <div class="project-card reveal" style="transition-delay:${i * 80}ms" data-tech='${JSON.stringify(p.tech || [])}'>
          <div class="project-card-image">
            <img src="${imgSrc}" alt="${p.title}" loading="lazy">
            <div class="project-card-overlay"></div>
            ${featuredBadge}
            <div class="project-card-links">
              <a href="${p.live || '#'}" class="project-link-btn" title="Live Demo" target="_blank" rel="noopener">
                <i class="fa-solid fa-arrow-up-right-from-square"></i>
              </a>
              <a href="${p.github || '#'}" class="project-link-btn" title="GitHub" target="_blank" rel="noopener">
                <i class="fa-brands fa-github"></i>
              </a>
            </div>
          </div>
          <div class="project-card-body">
            <h3 class="project-card-title">${p.title}</h3>
            <p class="project-card-desc">${p.description}</p>
            <div class="project-tech-tags">${techHTML}</div>
          </div>
        </div>`;
      $grid.append(card);
    });

    // Re-observe new cards
    $grid.find('.reveal').each(function () {
      revealObserver.observe(this);
    });
  }

  function showSkeletons(count) {
    const $grid = $('#projects-grid');
    $grid.empty();
    for (let i = 0; i < count; i++) {
      $grid.append(`
        <div class="project-card">
          <div class="skeleton" style="height:200px;border-radius:0;"></div>
          <div class="project-card-body">
            <div class="skeleton" style="height:22px;width:55%;margin-bottom:12px;"></div>
            <div class="skeleton" style="height:14px;margin-bottom:6px;"></div>
            <div class="skeleton" style="height:14px;width:80%;margin-bottom:6px;"></div>
            <div class="skeleton" style="height:14px;width:65%;margin-bottom:20px;"></div>
            <div style="display:flex;gap:6px;">
              <div class="skeleton" style="height:24px;width:60px;border-radius:6px;"></div>
              <div class="skeleton" style="height:24px;width:70px;border-radius:6px;"></div>
            </div>
          </div>
        </div>`);
    }
  }

  // Fetch projects via AJAX (Fetch API)
  showSkeletons(6);

  fetch("./data/projects.json")
    .then(function (res) {
      if (!res.ok) throw new Error('HTTP ' + res.status);
      return res.json();
    })
    .then(function (data) {
      allProjects = data;
      renderProjects(data);
    })
    .catch(function (err) {
      console.warn('Projects load failed:', err);
      // Fallback: show a friendly error
      $('#projects-grid').html(`
        <div style="grid-column:1/-1;text-align:center;padding:3rem;color:var(--color-text-muted)">
          <p style="font-size:2rem;margin-bottom:1rem;">⚠️</p>
          <p>Could not load projects. Make sure <code>data/projects.json</code> exists.</p>
        </div>`);
    });

  /* ─────────────────────────────────────────────────────────
     9. PROJECT FILTER TABS
  ───────────────────────────────────────────────────────── */
  $('.filter-tab').on('click', function () {
    const filter = $(this).data('filter');
    $('.filter-tab').removeClass('active');
    $(this).addClass('active');

    if (!allProjects.length) return;

    let filtered;
    if (filter === 'all') {
      filtered = allProjects;
    } else if (filter === 'featured') {
      filtered = allProjects.filter(p => p.featured);
    } else {
      filtered = allProjects.filter(p =>
        (p.tech || []).some(t => t.toLowerCase().includes(filter.toLowerCase()))
      );
    }

    renderProjects(filtered);
  });

  /* ─────────────────────────────────────────────────────────
     10. SKILLS CATEGORY TABS
  ───────────────────────────────────────────────────────── */
  $('.skills-tab').on('click', function () {
    const panel = $(this).data('panel');
    $('.skills-tab').removeClass('active');
    $(this).addClass('active');
    $('.skills-panel').removeClass('active');
    $(`#skills-${panel}`).addClass('active');

    // Re-animate bars in revealed panel
    $(`#skills-${panel} .skill-bar-fill`).each(function () {
      animateSkillBar($(this));
    });
  });

  /* ─────────────────────────────────────────────────────────
     11. CONTACT FORM — AJAX SUBMIT
     EDITABLE: Replace the fetch URL with your actual endpoint
     e.g. a Netlify form, Formspree, EmailJS, etc.
  ───────────────────────────────────────────────────────── */
  $('#contact-form').on('submit', function (e) {
    e.preventDefault();

    const $form = $(this);
    const $btn = $form.find('[type="submit"]');
    const $status = $('#form-status');

    // Basic validation
    const name = $form.find('#cf-name').val().trim();
    const email = $form.find('#cf-email').val().trim();
    const message = $form.find('#cf-message').val().trim();

    if (!name || !email || !message) {
      showFormStatus('error', '⚠️ Please fill in all fields.');
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      showFormStatus('error', '⚠️ Please enter a valid email address.');
      return;
    }

    // Loading state
    $btn.prop('disabled', true).html('<i class="fa-solid fa-spinner fa-spin"></i> Sending…');
    $status.hide().removeClass('success error');

    // ── AJAX submit (using Fetch API) ───────────────────
    // EDITABLE: Replace '#' with your endpoint URL.
    // For Formspree: https://formspree.io/f/YOUR_ID
    // For Netlify forms: action="/" with data-netlify="true"
    const formData = { name, email, message };

    // Simulated success for demo — replace with real endpoint:
    setTimeout(function () {
      // Simulated response
      const success = true; // Change to real fetch response

      if (success) {
        showFormStatus('success', '✅ Message sent! I\'ll get back to you soon.');
        $form[0].reset();
      } else {
        showFormStatus('error', '❌ Oops! Something went wrong. Please try again.');
      }

      $btn.prop('disabled', false).html('<i class="fa-solid fa-paper-plane"></i> Send Message');
    }, 1500);

    /* UNCOMMENT for real Formspree integration:
    fetch('https://formspree.io/f/YOUR_FORM_ID', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
      body: JSON.stringify(formData)
    })
    .then(res => res.json())
    .then(data => {
      if (data.ok) {
        showFormStatus('success', '✅ Message sent! I\'ll get back to you soon.');
        $form[0].reset();
      } else {
        showFormStatus('error', '❌ Something went wrong. Please try again.');
      }
    })
    .catch(() => showFormStatus('error', '❌ Network error. Please try again.'))
    .finally(() => $btn.prop('disabled', false).html('<i class="fa-solid fa-paper-plane"></i> Send Message'));
    */
  });

  function showFormStatus(type, msg) {
    $('#form-status')
      .removeClass('success error')
      .addClass(type)
      .html(msg)
      .show();
    setTimeout(() => $('#form-status').fadeOut(400), 5000);
  }

  /* ─────────────────────────────────────────────────────────
     12. BACK TO TOP
  ───────────────────────────────────────────────────────── */
  $(window).on('scroll.btt', function () {
    if ($(this).scrollTop() > 400) {
      $('#back-to-top').addClass('visible');
    } else {
      $('#back-to-top').removeClass('visible');
    }
  });

  $('#back-to-top').on('click', function () {
    $('html, body').animate({ scrollTop: 0 }, 600, 'swing');
  });

  /* ─────────────────────────────────────────────────────────
     13. DARK / LIGHT THEME TOGGLE
  ───────────────────────────────────────────────────────── */
  const savedTheme = localStorage.getItem('portfolio-theme') || 'dark';
  if (savedTheme === 'light') applyTheme('light');

  $('#theme-toggle').on('click', function () {
    const isLight = $('body').hasClass('light-mode');
    applyTheme(isLight ? 'dark' : 'light');
  });

  function applyTheme(mode) {
    if (mode === 'light') {
      $('body').addClass('light-mode');
      $('#theme-toggle').html('<i class="fa-solid fa-moon"></i>');
      localStorage.setItem('portfolio-theme', 'light');
    } else {
      $('body').removeClass('light-mode');
      $('#theme-toggle').html('<i class="fa-solid fa-sun"></i>');
      localStorage.setItem('portfolio-theme', 'dark');
    }
  }

  /* ─────────────────────────────────────────────────────────
     EXTRAS: Ripple click effect on buttons
  ───────────────────────────────────────────────────────── */
  $(document).on('click', '.btn', function (e) {
    const $btn = $(this);
    const pos = $btn.offset();
    const x = e.pageX - pos.left;
    const y = e.pageY - pos.top;

    const $ripple = $('<span>')
      .css({
        position: 'absolute', borderRadius: '50%',
        width: '10px', height: '10px',
        left: x - 5, top: y - 5,
        background: 'rgba(255,255,255,0.4)',
        pointerEvents: 'none',
        transform: 'scale(0)',
        transition: 'transform 0.5s ease, opacity 0.5s ease',
        opacity: 1
      });

    $btn.css('position', 'relative').append($ripple);
    setTimeout(() => $ripple.css({ transform: 'scale(20)', opacity: 0 }), 10);
    setTimeout(() => $ripple.remove(), 510);
  });
});
