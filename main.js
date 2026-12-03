document.addEventListener('DOMContentLoaded', () => {
  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function typeText(el, text, speed, onDone) {
    if (!el) {
      if (onDone) onDone();
      return;
    }

    if (prefersReduced) {
      el.textContent = text;
      if (onDone) onDone();
      return;
    }

    el.textContent = '';
    let idx = 0;

    const tick = () => {
      if (idx < text.length) {
        el.textContent += text.charAt(idx);
        idx += 1;
        window.setTimeout(tick, speed);
      } else if (onDone) {
        onDone();
      }
    };

    tick();
  }

  // 1. Hero typewriter headline
  const heroTyped = document.querySelector('[data-typewriter]');
  if (heroTyped) {
    const text = heroTyped.getAttribute('data-typewriter') || '';
    window.setTimeout(() => typeText(heroTyped, text, 24), 120);
  }

  // 2. Sequential metric typewriter when telemetry enters viewport
  const telemetrySection = document.querySelector('[data-telemetry-type]');
  if (telemetrySection) {
    const metricEls = Array.from(telemetrySection.querySelectorAll('[data-metric-type]'));
    let started = false;

    const runMetricsSequence = () => {
      if (started) return;
      started = true;

      const runNext = (i) => {
        if (i >= metricEls.length) return;
        const current = metricEls[i];
        const value = current.getAttribute('data-metric-type') || '';

        current.classList.add('is-typing');
        typeText(current, value, 32, () => {
          current.classList.remove('is-typing');
          current.classList.add('is-typed');
          window.setTimeout(() => runNext(i + 1), 160);
        });
      };

      runNext(0);
    };

    if (prefersReduced || !('IntersectionObserver' in window)) {
      runMetricsSequence();
    } else {
      const observer = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              runMetricsSequence();
              observer.disconnect();
            }
          });
        },
        { threshold: 0.25 }
      );
      observer.observe(telemetrySection);
    }
  }

  // 3. Subtle magnetic pull on action buttons
  const finePointer = window.matchMedia('(pointer: fine)').matches;
  if (finePointer && !prefersReduced) {
    document.querySelectorAll('.magnetic').forEach((el) => {
      const strength = 0.24;

      el.addEventListener('mousemove', (e) => {
        const rect = el.getBoundingClientRect();
        const relX = e.clientX - (rect.left + rect.width / 2);
        const relY = e.clientY - (rect.top + rect.height / 2);
        el.style.transform = `translate3d(${(relX * strength).toFixed(1)}px, ${(relY * strength).toFixed(1)}px, 0)`;
      });

      el.addEventListener('mouseleave', () => {
        el.style.transform = 'translate3d(0, 0, 0)';
      });
    });
  }

  // 4. Mobile drawer menu
  const burger = document.querySelector('[data-burger]');
  const drawer = document.querySelector('[data-drawer]');

  if (burger && drawer) {
    const closeDrawer = () => {
      burger.classList.remove('is-open');
      drawer.classList.remove('is-open');
      burger.setAttribute('aria-expanded', 'false');
    };

    burger.addEventListener('click', () => {
      const isOpen = drawer.classList.toggle('is-open');
      burger.classList.toggle('is-open', isOpen);
      burger.setAttribute('aria-expanded', String(isOpen));
    });

    drawer.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', closeDrawer);
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') closeDrawer();
    });
  }

  // 5. Subtle live server ping indicator
  const pingEl = document.querySelector('[data-live-ping]');
  if (pingEl && !prefersReduced) {
    window.setInterval(() => {
      const jitter = Math.floor(Math.random() * 9) + 15;
      pingEl.textContent = `${jitter}ms`;
    }, 3400);
  }
});
