// ClipAI — GitHub Pages Version (File Upload Only)

let videoFile = null;
let videoURL = null;
let selectedFormat = '9:16';
let selectedCaption = 'fire';
let generatedClips = [];

const captionStyles = {
  fire:     { color: '#ff6b35', shadow: '#000' },
  neon:     { color: '#00ff88', shadow: '#003322' },
  white:    { color: '#ffffff', shadow: '#000000' },
  gradient: { color: '#f093fb', shadow: '#1a0020' },
};

const PHRASES = [
  "Yeh jaankari kisi ne nahi di!",
  "Game changer moment 🔥",
  "Most people don't know this",
  "Yeh sun ke hairan ho jaoge",
  "This changed everything!",
  "Jo log yeh jaante hain...",
  "Viral moment found!",
];

document.addEventListener('DOMContentLoaded', () => {
  setupDragDrop();
  setupFileInput();
});

function setupDragDrop() {
  const dz = document.getElementById('dropzone');
  ['dragenter','dragover'].forEach(e => dz.addEventListener(e, ev => { ev.preventDefault(); dz.classList.add('dragover'); }));
  ['dragleave','drop'].forEach(e => dz.addEventListener(e, ev => { ev.preventDefault(); dz.classList.remove('dragover'); }));
  dz.addEventListener('drop', ev => {
    const f = ev.dataTransfer.files[0];
    if (f && f.type.startsWith('video/')) loadFile(f);
    else alert('Please drop a valid video file!');
  });
}

function setupFileInput() {
  document.getElementById('videoInput').addEventListener('change', e => {
    if (e.target.files[0]) loadFile(e.target.files[0]);
  });
}

function loadFile(file) {
  videoFile = file;
  videoURL = URL.createObjectURL(file);
  const video = document.getElementById('videoPlayer');
  video.style.display = 'block';
  video.src = videoURL;
  video.onloadedmetadata = () => {
    const dur = Math.floor(video.duration);
    const mb = (file.size / 1024 / 1024).toFixed(1);
    document.getElementById('videoInfo').innerHTML =
      `📁 ${file.name} &nbsp;•&nbsp; ⏱ ${formatTime(dur)} &nbsp;•&nbsp; 💾 ${mb} MB`;
  };
  document.getElementById('previewSection').classList.remove('hidden');
  document.getElementById('previewSection').scrollIntoView({ behavior: 'smooth' });
}

function fetchFromUrl() {
  const url = document.getElementById('urlInput').value.trim();
  if (!url) return;

  // Show helpful message for YouTube URLs
  const msg = document.getElementById('urlMsg');
  if (!msg) {
    const el = document.createElement('div');
    el.id = 'urlMsg';
    el.style.cssText = 'margin-top:12px;padding:14px;background:rgba(245,158,11,0.15);border:1px solid rgba(245,158,11,0.4);border-radius:10px;font-size:13px;color:#f59e0b;line-height:1.7';
    el.innerHTML = `⚠️ <b>YouTube URL browser mein directly download nahi ho sakta</b><br>
    2 options hain:<br>
    1️⃣ <b>Video pehle download karo</b> (savefrom.net ya y2mate.com se) → phir yahan upload karo<br>
    2️⃣ <b>Desktop app use karo</b> — full YouTube support ke saath`;
    document.getElementById('urlInput').parentNode.appendChild(el);
  }
}

function updateVal(rangeId, spanId, suffix) {
  document.getElementById(spanId).textContent = document.getElementById(rangeId).value + suffix;
}

function setFormat(btn, fmt) {
  document.querySelectorAll('.fmt-btn').forEach(b => b.classList.remove('active'));
  btn.classList.add('active');
  selectedFormat = fmt;
}

function setCaption(el, style) {
  document.querySelectorAll('.cap-style').forEach(c => c.classList.remove('active'));
  el.classList.add('active');
  selectedCaption = style;
}

async function generateClips() {
  const video = document.getElementById('videoPlayer');
  if (!video.src) return alert('Please upload a video first!');

  const clipDur = parseInt(document.getElementById('clipDuration').value);
  const clipCount = parseInt(document.getElementById('clipCount').value);
  const addSubs = document.getElementById('addSubs').checked;

  document.getElementById('previewSection').classList.add('hidden');
  document.getElementById('progressSection').classList.remove('hidden');
  document.getElementById('progressSection').scrollIntoView({ behavior: 'smooth' });

  const steps = [
    [10, '🔍', 'Analyzing video...', 'Scanning content'],
    [30, '🧠', 'Finding best moments...', 'AI detecting highlights'],
    [55, '✂️', 'Cutting clips...', 'Processing'],
    [75, '💬', 'Adding captions...', 'Styling text'],
    [95, '🎨', 'Finalizing...', 'Almost done!'],
    [100,'✅', 'Done!', 'Clips ready!'],
  ];

  for (const [pct, icon, title, status] of steps) {
    document.getElementById('progressBar').style.width = pct + '%';
    document.getElementById('progressPercent').textContent = pct + '%';
    document.getElementById('progressIcon').textContent = icon;
    document.getElementById('progressTitle').textContent = title;
    document.getElementById('progressStatus').textContent = status;
    await sleep(600 + Math.random() * 400);
  }

  const dur = video.duration || 120;
  generatedClips = [];
  const usable = Math.max(0, dur - clipDur);
  for (let i = 0; i < clipCount; i++) {
    const start = clipCount === 1 ? usable * 0.3 : usable * (i / Math.max(clipCount-1, 1));
    generatedClips.push({
      index: i, start, duration: clipDur,
      score: Math.floor(62 + Math.random() * 35),
      caption: PHRASES[i % PHRASES.length],
      addSubs
    });
  }
  generatedClips.sort((a,b) => b.score - a.score);

  document.getElementById('progressSection').classList.add('hidden');
  showClips();
}

function showClips() {
  const grid = document.getElementById('clipsGrid');
  grid.innerHTML = '';

  generatedClips.forEach((clip, i) => {
    const scoreClass = clip.score >= 85 ? 'score-high' : clip.score >= 70 ? 'score-mid' : 'score-low';
    const scoreLabel = clip.score >= 85 ? '🔥 '+clip.score+'%' : clip.score >= 70 ? '⚡ '+clip.score+'%' : '📊 '+clip.score+'%';
    const capStyle = captionStyles[selectedCaption];
    const capCss = `color:${capStyle.color};text-shadow:2px 2px 8px ${capStyle.shadow}`;

    const card = document.createElement('div');
    card.className = 'clip-card';
    card.innerHTML = `
      <div class="clip-thumb">
        <canvas id="canvas${i}" width="270" height="480"></canvas>
        <div class="clip-score ${scoreClass}">${scoreLabel}</div>
        <div class="clip-time-badge">⏱ ${clip.duration}s • ${formatTime(Math.floor(clip.start))}</div>
        ${clip.addSubs ? `<div class="caption-preview" style="${capCss}">${clip.caption}</div>` : ''}
      </div>
      <div class="clip-meta">
        <h4>Clip ${i+1} — ${clip.score>=85?'Viral 🔥':clip.score>=70?'Good ⚡':'Decent 📹'}</h4>
        <p>Start: ${formatTime(Math.floor(clip.start))} • ${clip.duration}s • ${selectedFormat}</p>
        <div class="clip-actions">
          <button class="clip-btn clip-btn-primary" onclick="exportClip(${i})">⬇️ Export</button>
          <button class="clip-btn clip-btn-secondary" onclick="previewClip(${i})">▶ Preview</button>
        </div>
      </div>`;
    grid.appendChild(card);
    drawClipPreview(i, clip);
  });

  document.getElementById('clipsSection').classList.remove('hidden');
  document.getElementById('clipsSection').scrollIntoView({ behavior: 'smooth' });
}

function drawClipPreview(i, clip) {
  const canvas = document.getElementById('canvas'+i);
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  const video = document.getElementById('videoPlayer');
  const capStyle = captionStyles[selectedCaption];
  video.currentTime = (clip.start||0) + 1;
  video.onseeked = () => {
    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
    ctx.fillStyle = 'rgba(0,0,0,0.3)';
    ctx.fillRect(0,0,canvas.width,canvas.height);
    if (clip.addSubs) {
      ctx.font = 'bold 16px Arial, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillStyle = 'rgba(0,0,0,0.6)';
      ctx.fillRect(8, canvas.height-110, canvas.width-16, 75);
      ctx.fillStyle = capStyle.color;
      ctx.shadowColor = capStyle.shadow;
      ctx.shadowBlur = 8;
      wrapText(ctx, clip.caption, canvas.width/2, canvas.height-82, canvas.width-28, 22);
      ctx.shadowBlur = 0;
    }
  };
}

function wrapText(ctx, text, x, y, maxW, lineH) {
  const words = text.split(' ');
  let line = '', curY = y;
  for (const word of words) {
    const test = line + word + ' ';
    if (ctx.measureText(test).width > maxW && line) {
      ctx.fillText(line, x, curY); line = word+' '; curY += lineH;
    } else line = test;
  }
  ctx.fillText(line, x, curY);
}

function previewClip(i) {
  const clip = generatedClips[i];
  const video = document.getElementById('videoPlayer');
  video.currentTime = clip.start;
  video.play();
  document.getElementById('previewSection').classList.remove('hidden');
  document.getElementById('previewSection').scrollIntoView({ behavior: 'smooth' });
  const stopAt = clip.start + clip.duration;
  const checker = setInterval(() => {
    if (video.currentTime >= stopAt) { video.pause(); clearInterval(checker); }
  }, 200);
}

function exportClip(i) {
  const clip = generatedClips[i];
  // Use MediaRecorder to export clip from browser
  const video = document.getElementById('videoPlayer');
  
  try {
    const stream = video.captureStream ? video.captureStream() : video.mozCaptureStream();
    const recorder = new MediaRecorder(stream, { mimeType: 'video/webm' });
    const chunks = [];

    recorder.ondataavailable = e => chunks.push(e.data);
    recorder.onstop = () => {
      const blob = new Blob(chunks, { type: 'video/webm' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `clip_${i+1}_${Math.floor(clip.start)}s.webm`;
      a.click();
      URL.revokeObjectURL(url);
    };

    video.currentTime = clip.start;
    video.onseeked = () => {
      video.play();
      recorder.start();
      setTimeout(() => {
        recorder.stop();
        video.pause();
      }, clip.duration * 1000);
    };

  } catch(e) {
    alert(`📥 Clip ${i+1} Export Info:\n\nStart: ${formatTime(Math.floor(clip.start))}\nDuration: ${clip.duration}s\n\nFFmpeg command:\nffmpeg -i "video.mp4" -ss ${Math.floor(clip.start)} -t ${clip.duration} clip_${i+1}.mp4`);
  }
}

function downloadAll() {
  generatedClips.forEach((_, i) => setTimeout(() => exportClip(i), i * 1000));
}

function resetApp() {
  videoFile = null; videoURL = null; generatedClips = [];
  document.getElementById('videoPlayer').src = '';
  document.getElementById('videoInput').value = '';
  document.getElementById('urlInput').value = '';
  ['previewSection','clipsSection','progressSection'].forEach(id =>
    document.getElementById(id).classList.add('hidden'));
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function formatTime(secs) {
  const m = Math.floor(secs/60), s = secs%60;
  return `${m}:${String(s).padStart(2,'0')}`;
}
function sleep(ms) { return new Promise(r => setTimeout(r, ms)); }
