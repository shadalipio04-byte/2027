const canvas = document.getElementById('canvas');
const ctx = canvas.getContext('2d');
let particles = [];
let bgStars = [];
let fireworksActive = false;
let viewWidth = window.innerWidth;
let viewHeight = window.innerHeight;

function resize() {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  viewWidth = window.innerWidth;
  viewHeight = window.innerHeight;
  canvas.width = viewWidth * dpr;
  canvas.height = viewHeight * dpr;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
}

window.addEventListener('resize', resize);
window.addEventListener('orientationchange', resize);
resize();


for (let i = 0; i < 90; i++) {
  bgStars.push({
    x: Math.random() * viewWidth,
    y: Math.random() * viewHeight,
    size: Math.random() * 1.8 + 0.3,
    alpha: Math.random(),
    speed: Math.random() * 0.015 + 0.005
  });
}

const palette = [
  '#ff2a5f', '#ff6b8b', '#ffd79a', '#ffb347', '#fff0f3', '#ff85a2'
];

class Particle {
  constructor(x, y, vx, vy, color, size, isHeart = false) {
    this.x = x;
    this.y = y;
    this.vx = vx;
    this.vy = vy;
    this.color = color;
    this.size = size;
    this.alpha = 1;
    this.decay = Math.random() * 0.012 + 0.008;
    this.gravity = 0.04;
    this.friction = 0.985;
    this.isHeart = isHeart;
  }

  update() {
    this.vx *= this.friction;
    this.vy *= this.friction;
    this.vy += this.gravity;
    this.x += this.vx;
    this.y += this.vy;
    this.alpha -= this.decay;
  }

  draw() {
    ctx.save();
    ctx.globalAlpha = Math.max(0, this.alpha);
    ctx.fillStyle = this.color;
    ctx.shadowBlur = 12;
    ctx.shadowColor = this.color;

    if (this.isHeart) {
      ctx.translate(this.x, this.y);
      const s = this.size * 0.6;
      ctx.beginPath();
      ctx.moveTo(0, s);
      ctx.bezierCurveTo(-s * 1.5, -s * 0.5, -s * 2.5, s * 1.5, 0, s * 3);
      ctx.bezierCurveTo(s * 2.5, s * 1.5, s * 1.5, -s * 0.5, 0, s);
      ctx.fill();
    } else {
      ctx.beginPath();
      ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }
}

function launchHeartFirework(cx, cy, baseScale = 12) {
  const responsiveFactor = Math.max(0.55, Math.min(1.1, viewWidth / 900));
  const scale = baseScale * responsiveFactor;
  const count = 110;
  const color = palette[Math.floor(Math.random() * palette.length)];

  for (let i = 0; i < count; i++) {
    const t = (Math.PI * 2 * i) / count;
    const hx = 16 * Math.pow(Math.sin(t), 3);
    const hy = -(13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t));
    const speed = (Math.random() * 0.15 + 0.85) * (scale / 22);
    const pColor = Math.random() > 0.35 ? color : '#ffd79a';
    particles.push(new Particle(cx, cy, hx * speed, hy * speed, pColor, Math.random() * 2.5 + 1.5, Math.random() > 0.7));
  }

 
  for (let i = 0; i < 40; i++) {
    const angle = Math.random() * Math.PI * 2;
    const speed = (Math.random() * 6 + 1) * responsiveFactor;
    particles.push(new Particle(cx, cy, Math.cos(angle) * speed, Math.sin(angle) * speed, '#fff0f3', Math.random() * 2 + 1, false));
  }
}

function animate() {
  ctx.fillStyle = 'rgba(9, 6, 14, 0.2)';
  ctx.fillRect(0, 0, viewWidth, viewHeight);

 
  bgStars.forEach(star => {
    star.alpha += star.speed;
    const opacity = (Math.sin(star.alpha) + 1) / 2 * 0.7;
    ctx.fillStyle = `rgba(255, 240, 220, ${opacity})`;
    ctx.beginPath();
    ctx.arc(star.x, star.y, star.size, 0, Math.PI * 2);
    ctx.fill();
  });

  
  for (let i = particles.length - 1; i >= 0; i--) {
    particles[i].update();
    particles[i].draw();
    if (particles[i].alpha <= 0) particles.splice(i, 1);
  }

 
  if (fireworksActive && Math.random() < 0.025) {
    launchHeartFirework(
      Math.random() * viewWidth * 0.8 + viewWidth * 0.1,
      Math.random() * viewHeight * 0.45 + viewHeight * 0.1,
      Math.random() * 6 + 6
    );
  }

  requestAnimationFrame(animate);
}
animate();

function startCelebration() {
  const heartScene = document.getElementById('heart-scene');
  const letterContainer = document.getElementById('letter-container');
  const rect = heartScene.getBoundingClientRect();
  const cx = rect.left + rect.width / 2;
  const cy = rect.top + rect.height / 2;
  const spreadX = Math.min(180, viewWidth * 0.25);

  heartScene.classList.add('hide');

  
  launchHeartFirework(cx, cy, 18);
  setTimeout(() => launchHeartFirework(cx - spreadX, cy - 80, 12), 250);
  setTimeout(() => launchHeartFirework(cx + spreadX, cy - 80, 12), 450);
  setTimeout(() => launchHeartFirework(cx, cy - 120, 15), 750);

  fireworksActive = true;

  
  setTimeout(() => {
    heartScene.style.display = 'none';
    letterContainer.style.display = 'block';
    void letterContainer.offsetWidth; // Force reflow for smooth fade-in
    letterContainer.classList.add('show');
  }, 1100);
}

function closeLetter() {
  const heartScene = document.getElementById('heart-scene');
  const letterContainer = document.getElementById('letter-container');

  letterContainer.classList.remove('show');
  fireworksActive = false;

  setTimeout(() => {
    letterContainer.style.display = 'none';
    heartScene.style.display = 'flex';
    void heartScene.offsetWidth; // Force reflow for smooth fade-in
    heartScene.classList.remove('hide');
  }, 600);
}