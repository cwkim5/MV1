const canvas = document.getElementById('canvas');
const ctx = canvas.getContext('2d');
const audio = document.getElementById('audio');
const playBtn = document.getElementById('playBtn');
const timer = document.getElementById('timer');

// ==========================================
// [템포 & 박자 설정]
// ==========================================
const BPM = 160;
const BEAT_SEC = 60 / BPM;     // 1박자 길이 (0.375초)
const BEATS_PER_BAR = 4;       // 4분의 4박자
// ==========================================

function resize() {
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
}
window.addEventListener('resize', resize);
resize();

let isPlaying = false;
let startTime = 0;
let savedTime = 0;

playBtn.addEventListener('click', () => {
  if (!isPlaying) {
    if (audio.getAttribute('src')) audio.play();
    else startTime = performance.now() - savedTime * 1000;
    isPlaying = true;
  } else {
    if (audio.getAttribute('src')) audio.pause();
    else savedTime = (performance.now() - startTime) / 1000;
    isPlaying = false;
  }
});

function getTime() {
  if (audio.getAttribute('src')) return audio.currentTime;
  if (isPlaying) savedTime = (performance.now() - startTime) / 1000;
  return savedTime;
}

function draw() {
  const t = getTime();
  timer.textContent = t.toFixed(2);

  // 1. 배경 지우기
  ctx.fillStyle = '#000000';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // 2. 4/4박자 메트로놈 계산
  const totalBeats = t / BEAT_SEC;                        // 누적 박자 수
  const beatInBar = Math.floor(totalBeats) % BEATS_PER_BAR; // 현재 마디 내 박자 (0, 1, 2, 3)
  const beatProgress = totalBeats % 1;                    // 한 박자 내 진행도 (0.0 ~ 0.99)

  // 박자 시작 순간 1.0 -> 빠르게 0.0으로 줄어드는 타격감(감쇠) 곡선
  const impulse = isPlaying ? Math.pow(1 - beatProgress, 4) : 0;

  // 첫 박(0번 = 1박째)은 강박이라 1.6배 강하게, 나머지는 1.0배
  const accent = beatInBar === 0 ? 1.6 : 1.0;
  const power = impulse * accent;

  // 3. 떨림(진동) & 펄스 수치 계산
  const shakeX = (Math.random() * 2 - 1) * 14 * power;    // 좌우 랜덤 진동
  const shakeY = (Math.random() * 2 - 1) * 14 * power;    // 상하 랜덤 진동
  const scale = 1 + 0.15 * power;                         // 타격 순간 살짝 커짐

  // 4. 가운데 메인 마름모 그리기
  const cx = canvas.width / 2;
  const cy = canvas.height / 2;
  const size = 100;

  ctx.save();
  ctx.translate(cx + shakeX, cy + shakeY);
  ctx.scale(scale, scale);

  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.moveTo(0, -size);
  ctx.lineTo(size, 0);
  ctx.lineTo(0, size);
  ctx.lineTo(-size, 0);
  ctx.closePath();
  ctx.fill();
  ctx.restore();

  // (참고용) 현재 몇 박째인지 상단에 점 4개로 표시
  for (let i = 0; i < BEATS_PER_BAR; i++) {
    ctx.fillStyle = (isPlaying && i === beatInBar) ? '#ffffff' : '#333333';
    ctx.fillRect(cx - 45 + i * 30, 60, 12, 12);
  }

  requestAnimationFrame(draw);
}

draw();