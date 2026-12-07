(() => {
  // 1. Dealt scroll moment: progressive word-highlight statement
  const statementEl = document.getElementById('wordHighlight');
  if (statementEl) {
    const tokens = [];
    statementEl.childNodes.forEach((node) => {
      const isAccent = node.nodeType === 1 && node.classList.contains('accent-word');
      const raw = node.textContent || '';
      raw.split(/(\s+)/).forEach((part) => {
        if (!part) return;
        if (/^\s+$/.test(part)) {
          tokens.push(document.createTextNode(part));
        } else {
          const span = document.createElement('span');
          span.className = isAccent ? 'wh-word is-accent' : 'wh-word';
          span.textContent = part;
          tokens.push(span);
        }
      });
    });

    statementEl.innerHTML = '';
    tokens.forEach((t) => statementEl.appendChild(t));

    const words = Array.from(statementEl.querySelectorAll('.wh-word'));
    const updateHighlight = () => {
      const rect = statementEl.getBoundingClientRect();
      const vh = window.innerHeight || 800;
      const start = vh * 0.82;
      const end = vh * 0.28;
      const progress = Math.min(1, Math.max(0, (start - rect.top) / (start - end)));
      const litCount = Math.round(progress * words.length);
      words.forEach((w, idx) => {
        w.classList.toggle('is-lit', idx < litCount);
      });
    };

    updateHighlight();
    window.addEventListener('scroll', updateHighlight, { passive: true });
    window.addEventListener('resize', updateHighlight, { passive: true });
  }

  // 2. Screening room buyer-lane filters
  const filterBtns = Array.from(document.querySelectorAll('.filter-btn'));
  const filmCards = Array.from(document.querySelectorAll('.film-card'));

  filterBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const target = btn.dataset.filter;
      filterBtns.forEach((b) => {
        const active = b === btn;
        b.classList.toggle('is-active', active);
        b.setAttribute('aria-selected', active ? 'true' : 'false');
      });

      filmCards.forEach((card) => {
        const cats = (card.dataset.cats || '').split(/\s+/);
        const show = target === 'all' || cats.includes(target);
        card.classList.toggle('is-hidden', !show);
        if (!show) {
          const v = card.querySelector('video');
          if (v && !v.paused) v.pause();
        }
      });
    });
  });

  // 3. Single active audio player at a time
  const videos = Array.from(document.querySelectorAll('video'));
  videos.forEach((video) => {
    video.addEventListener('play', () => {
      videos.forEach((other) => {
        if (other !== video && !other.paused) {
          other.pause();
        }
      });
    });
  });

  // 4. Pre-fill brief builder from any film card or pricing button
  const pkgSelect = document.getElementById('pkgSelect');
  const styleSelect = document.getElementById('styleSelect');
  const briefSection = document.getElementById('brief');
  const urlInput = document.getElementById('productUrl');
  const goalInput = document.getElementById('goalNote');
  const statusEl = document.getElementById('formStatus');

  document.querySelectorAll('.pick-style-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      if (styleSelect) styleSelect.value = btn.dataset.style || 'Open to your recommendation';
      if (briefSection) briefSection.scrollIntoView({ behavior: 'smooth' });
      if (urlInput) urlInput.focus({ preventScroll: true });
    });
  });

  document.querySelectorAll('.select-pkg').forEach((btn) => {
    btn.addEventListener('click', () => {
      if (pkgSelect) pkgSelect.value = btn.dataset.pkg || pkgSelect.value;
      if (briefSection) briefSection.scrollIntoView({ behavior: 'smooth' });
      if (urlInput) urlInput.focus({ preventScroll: true });
    });
  });

  const buildBriefText = () => {
    const pkg = pkgSelect ? pkgSelect.value : '';
    const style = styleSelect ? styleSelect.value : '';
    const url = urlInput ? urlInput.value.trim() : '';
    const goal = goalInput ? goalInput.value.trim() : '';
    return [
      `Engagement: ${pkg}`,
      `Reference style: ${style}`,
      `Product / agency URL: ${url || '(not provided yet)'}`,
      `Goal & target date: ${goal || '(not provided yet)'}`,
    ].join('\n');
  };

  const form = document.getElementById('briefForm');
  if (form) {
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const pkg = pkgSelect ? pkgSelect.value : 'Video project';
      const subject = encodeURIComponent(`Video brief: ${pkg}`);
      const body = encodeURIComponent(`Hi Alex,\n\nHere is a quick brief for a video project:\n\n${buildBriefText()}\n`);
      window.location.href = `mailto:alex@westchesterai.com?subject=${subject}&body=${body}`;
      if (statusEl) {
        statusEl.textContent = 'Opened your email draft to alex@westchesterai.com. You can also copy the brief below.';
      }
    });
  }

  const copyBtn = document.getElementById('copyBriefBtn');
  if (copyBtn) {
    copyBtn.addEventListener('click', async () => {
      const text = buildBriefText();
      try {
        await navigator.clipboard.writeText(text);
        if (statusEl) statusEl.textContent = 'Brief copied. Paste it into an email, LinkedIn message, or X DM.';
      } catch {
        if (statusEl) statusEl.textContent = 'Copy unavailable in this browser. Use the pre-filled email button instead.';
      }
    });
  }
})();
