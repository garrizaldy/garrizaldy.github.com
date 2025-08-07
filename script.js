// Minimal, modern JavaScript for enhanced UX
'use strict';

// Smooth scroll with offset for fixed header
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
  anchor.addEventListener('click', function (e) {
    const target = document.querySelector(this.getAttribute('href'));
    if (target) {
      e.preventDefault();
      const headerOffset = 100;
      const elementPosition = target.getBoundingClientRect().top;
      const offsetPosition = elementPosition + window.pageYOffset - headerOffset;

      window.scrollTo({
        top: offsetPosition,
        behavior: 'smooth'
      });
    }
  });
});

// Add subtle scroll effects
let lastScrollY = window.scrollY;
const header = document.querySelector('header');

window.addEventListener('scroll', () => {
  const currentScrollY = window.scrollY;
  
  // Add/remove backdrop blur based on scroll position
  if (currentScrollY > 50) {
    header.style.background = 'rgba(250, 250, 250, 0.9)';
  } else {
    header.style.background = 'rgba(250, 250, 250, 0.8)';
  }
  
  lastScrollY = currentScrollY;
}, { passive: true });

// Intersection Observer for subtle fade-in animations
const observerOptions = {
  threshold: 0.1,
  rootMargin: '0px 0px -50px 0px'
};

const observer = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.style.opacity = '1';
      entry.target.style.transform = 'translateY(0)';
    }
  });
}, observerOptions);

// Observe sections for fade-in effect
document.querySelectorAll('section').forEach(section => {
  section.style.opacity = '0';
  section.style.transform = 'translateY(20px)';
  section.style.transition = 'opacity 0.6s ease, transform 0.6s ease';
  observer.observe(section);
});

// Prefers reduced motion support
if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
  document.querySelectorAll('section').forEach(section => {
    section.style.opacity = '1';
    section.style.transform = 'none';
    section.style.transition = 'none';
  });
}

// Basic error handling for external links
document.querySelectorAll('a[target="_blank"]').forEach(link => {
  link.addEventListener('click', function(e) {
    try {
      // Add basic analytics tracking if needed
      console.log(`External link clicked: ${this.href}`);
    } catch (error) {
      console.warn('Link tracking failed:', error);
    }
  });
});

// Simple keyboard navigation enhancement
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') {
    // Close any open menus or modals (future-proofing)
    document.activeElement.blur();
  }
});