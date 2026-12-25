// Two extras. Without JavaScript the page shows the finished drawings and a screenshot of the OS.

// 1. Draw the results and the crack when they come into view
const waiting = document.querySelectorAll('[data-draw]');
if ('IntersectionObserver' in window) {
  document.documentElement.classList.add('js');
  const watch = new IntersectionObserver((entries) => {
    for (const { isIntersecting, target } of entries) {
      if (!isIntersecting) continue;
      target.classList.add('seen');
      watch.unobserve(target);
    }
  }, { threshold: 0.6 });
  waiting.forEach((el) => watch.observe(el));
}

// 2. The Arshan OS desktop, drawn as kernel.c and gui_text.c draw it: a 320 x 200 screen, VGA colours,
//    the same window, font and pointer. Here the whole window can be dragged, not just its title bar.
const GREY = '#AAAAAA', BLUE = '#5555FF', BLACK = '#000', WHITE = '#FFF';
const FONT = {
  D: [0x78, 0x6C, 0x66, 0x66, 0x66, 0x6C, 0x78, 0x00],
  R: [0x7C, 0x66, 0x66, 0x7C, 0x6C, 0x66, 0x66, 0x00],
  A: [0x18, 0x3C, 0x66, 0x66, 0x7E, 0x66, 0x66, 0x00],
  G: [0x3C, 0x66, 0x60, 0x6E, 0x66, 0x66, 0x3C, 0x00],
  M: [0x63, 0x77, 0x7F, 0x6B, 0x63, 0x63, 0x63, 0x00],
  E: [0x7E, 0x60, 0x60, 0x78, 0x60, 0x60, 0x7E, 0x00],
  '!': [0x18, 0x3C, 0x3C, 0x18, 0x18, 0x00, 0x18, 0x00],
};
const POINTER = [ // 1 is black, 2 is white
  '11', '121', '1221', '12221', '122221', '1222221', '12222221', '122222221',
  '1222222221', '1222222111', '12211221', '12101221', '110001221', '000001221', '00000011',
];

const screen = document.querySelector('.screen');
const canvas = document.createElement('canvas');
const ctx = canvas.getContext('2d');
const win = { x: 50, y: 50, w: 160, h: 80 };
const mouse = { x: 156, y: 57 };
let grip = null;

function draw() {
  const box = (x, y, w, h, colour) => { ctx.fillStyle = colour; ctx.fillRect(x, y, w, h); };
  box(0, 0, 320, 200, BLUE);
  box(win.x, win.y, win.w, win.h, GREY);
  box(win.x, win.y, win.w, 12, BLACK);
  [...'DRAG ME!'].forEach((letter, i) => (FONT[letter] || []).forEach((bits, row) => {
    for (let col = 0; col < 8; col++) if (bits & (0x80 >> col)) box(win.x + 4 + i * 8 + col, win.y + 2 + row, 1, 1, WHITE);
  }));
  POINTER.forEach((line, row) => [...line].forEach((dot, col) => {
    if (dot !== '0') box(mouse.x + col, mouse.y + row, 1, 1, dot === '1' ? BLACK : WHITE);
  }));
}

function place(event) {
  const r = canvas.getBoundingClientRect();
  mouse.x = Math.round((event.clientX - r.left) * 320 / r.width);
  mouse.y = Math.round((event.clientY - r.top) * 200 / r.height);
}
const onWindow = () => mouse.x >= win.x && mouse.x <= win.x + win.w && mouse.y >= win.y && mouse.y <= win.y + win.h;

canvas.addEventListener('pointerdown', (event) => {
  place(event);
  if (onWindow()) {
    grip = { x: mouse.x - win.x, y: mouse.y - win.y };
    canvas.setPointerCapture(event.pointerId);
  }
  draw();
});
canvas.addEventListener('pointermove', (event) => {
  place(event);
  if (grip) {
    win.x = Math.max(24 - win.w, Math.min(296, mouse.x - grip.x));
    win.y = Math.max(0, Math.min(188, mouse.y - grip.y));
  }
  draw();
});
for (const end of ['pointerup', 'pointercancel']) canvas.addEventListener(end, () => { grip = null; });
// A finger on the window drags it; a finger anywhere else still scrolls the page
canvas.addEventListener('touchstart', (event) => { if (grip) event.preventDefault(); }, { passive: false });

if (screen && ctx) {
  canvas.width = 320;
  canvas.height = 200;
  canvas.setAttribute('role', 'img');
  canvas.setAttribute('aria-label', screen.querySelector('img').alt);
  screen.replaceChildren(canvas);
  document.querySelector('.os figcaption').textContent = 'Its desktop, redrawn in your browser from the OS code. Go on, drag the window.';
  draw();
}
