const pages = [...document.querySelectorAll('.page')];
let current = 0;

function goTo(i) {
  pages[current].classList.remove('active');
  current = i;
  pages[current].classList.add('active');
}
document.querySelectorAll('.next').forEach(b =>
  b.addEventListener('click', () => goTo(current + 1)));

// Friendly slot shown until a photo is added
document.querySelectorAll('img').forEach(img => {
  const fail = () => {
    const slot = document.createElement('div');
    slot.className = 'missing';
    slot.textContent = img.alt;
    img.replaceWith(slot);
  };
  img.addEventListener('error', fail);
  if (img.complete && !img.naturalWidth) fail();
});

// Decorations: [symbols, how many, animation, colour]
const themes = [
  [['✦', '★'], 14, 'twinkle', '#fff'],
  [['♥', '✧'], 16, '', '#fff'],
  [['✿', '❀', '❁'], 16, '', '#f59ac0'],
  [['✦', '●', '▪', '★'], 24, 'twinkle', '#b79cf0'],
  [['❄', '❅', '•'], 26, 'fall', '#fff'],
  [['•'], 6, '', '#fff'],
  [['♥', '✦', '★', '•'], 30, 'twinkle', '#fff']
];
const rand = (a, b) => a + Math.random() * (b - a);

function add(parent, cls, text, styles) {
  const el = document.createElement('span');
  el.className = cls;
  el.textContent = text;
  Object.assign(el.style, styles);
  parent.append(el);
}

pages.forEach((page, p) => {
  const [symbols, count, anim, color] = themes[p];
  const box = page.querySelector('.decor');
  for (let i = 0; i < count; i++) {
    add(box, anim, symbols[i % symbols.length], {
      left: rand(2, 95) + '%',
      top: anim === 'fall' ? '-8%' : rand(3, 93) + '%',
      fontSize: rand(12, 28) + 'px',
      color,
      animationDelay: -rand(0, 10) + 's'
    });
  }
  // Clouds on page 1 (dreamy) and page 6 (gloomy)
  if (p === 0 || p === 5) {
    [[4, 12], [68, 8], [8, 78], [70, 84]].forEach(([x, y]) =>
      add(box, 'cloud', '', { left: x + '%', top: y + '%', opacity: p ? .45 : .9 }));
  }
  // Ornaments on the Christmas page
  if (p === 4) {
    [[8, 8], [85, 12], [12, 82], [86, 78]].forEach(([x, y]) =>
      add(box, '', '🎄', { left: x + '%', top: y + '%', fontSize: '28px' }));
  }
});

// The Bye button: exactly two dodges, then page 7
const bye = document.getElementById('bye');
const byePage = bye.closest('.page');
let dodges = 0;
let lastDodge = 0;

function dodge(e) {
  e.preventDefault();
  // Cooldown stops one tap (enter + down + click) counting twice
  if (dodges >= 2 || Date.now() - lastDodge < 500) return;
  lastDodge = Date.now();
  dodges++;

  const area = byePage.getBoundingClientRect();
  const old = bye.getBoundingClientRect();
  if (!bye.classList.contains('loose')) {
    Object.assign(bye.style, { left: old.left + 'px', top: old.top + 'px' });
    byePage.append(bye);
    bye.classList.add('loose');
    bye.offsetWidth; // apply the start position before moving
  }
  const margin = 24;
  const maxX = area.width - old.width - margin;
  const maxY = area.height - old.height - margin;
  // Pick the random safe spot farthest from where the button was
  let best, bestDist = -1;
  for (let i = 0; i < 12; i++) {
    const x = rand(margin, maxX), y = rand(margin, maxY);
    const d = Math.hypot(x - old.left, y - old.top);
    if (d > bestDist) { best = [x, y]; bestDist = d; }
  }
  bye.style.left = best[0] + 'px';
  bye.style.top = best[1] + 'px';

  if (dodges === 2) setTimeout(() => goTo(6), 900);
}
['pointerenter', 'pointerdown', 'click'].forEach(type => bye.addEventListener(type, dodge));
