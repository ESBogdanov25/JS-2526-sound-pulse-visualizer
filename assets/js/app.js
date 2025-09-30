const canvas = document.getElementById('canvas');
const ctx = canvas.getContext('2d');
const micBtn = document.getElementById('mic-btn');
const fileInput = document.getElementById('file-input');
const particleCountInput = document.getElementById('particle-count');
const ampScaleInput = document.getElementById('amp-scale');
const clearBtn = document.getElementById('clear-btn');

let audioCtx, analyser, source, dataArray, bufferLength;
let particles = [];
let particleCount = parseInt(particleCountInput.value);
let ampScale = parseFloat(ampScaleInput.value);

function resizeCanvas(){
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
}
window.addEventListener('resize', resizeCanvas);
resizeCanvas();

class Particle {
    constructor(){
        this.reset();
    }
    reset(){
        this.x = Math.random()*canvas.width;
        this.y = Math.random()*canvas.height;
        this.vx = 0;
        this.vy = 0;
        this.size = Math.random()*2+1;
        this.color = `hsl(${Math.random()*360}, 100%, 50%)`;
    }
    update(freq){
        this.vy = (freq - 128)/128 * ampScale;
        this.y -= this.vy;
        if(this.y < 0) this.reset();
    }
    draw(){
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.size, 0, Math.PI*2);
        ctx.fillStyle = this.color;
        ctx.fill();
    }
}

function initParticles(){
    particles = [];
    for(let i=0;i<particleCount;i++) particles.push(new Particle());
}
initParticles();

particleCountInput.addEventListener('input', ()=>{
    particleCount = parseInt(particleCountInput.value);
    initParticles();
});
ampScaleInput.addEventListener('input', ()=>{ ampScale = parseFloat(ampScaleInput.value); });

clearBtn.addEventListener('click', ()=>{ ctx.clearRect(0,0,canvas.width,canvas.height); });

function setupAudio(stream){
    audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    analyser = audioCtx.createAnalyser();
    analyser.fftSize = 256;
    bufferLength = analyser.frequencyBinCount;
    dataArray = new Uint8Array(bufferLength);

    if(stream instanceof MediaStream){
        source = audioCtx.createMediaStreamSource(stream);
    } else {
        source = audioCtx.createMediaElementSource(stream);
    }

    source.connect(analyser);
    analyser.connect(audioCtx.destination);
    animate();
}

micBtn.addEventListener('click', async ()=>{
    const stream = await navigator.mediaDevices.getUserMedia({audio:true});
    setupAudio(stream);
});

fileInput.addEventListener('change', (e)=>{
    const file = e.target.files[0];
    if(!file) return;
    const audio = new Audio(URL.createObjectURL(file));
    audio.loop = true;
    audio.play();
    setupAudio(audio);
});

function animate(){
    requestAnimationFrame(animate);
    analyser.getByteFrequencyData(dataArray);
    ctx.fillStyle = 'rgba(12,12,28,0.3)';
    ctx.fillRect(0,0,canvas.width,canvas.height);

    for(let i=0;i<particles.length;i++){
        const freq = dataArray[i%bufferLength];
        particles[i].update(freq);
        particles[i].draw();
    }
}