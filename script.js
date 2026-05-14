const canvas = document.getElementById('scroll-canvas');
const context = canvas.getContext('2d');
const loader = document.getElementById('loader');
const progressFill = document.getElementById('progress');
const html = document.documentElement;

const frameCount = 240;
const images = [];
const animationState = { frame: 0 };

const currentFrame = (index) => (
  `./public/frames/ezgif-frame-${index.toString().padStart(3, '0')}.jpg`
);

// Render Frame (Defined before use)
function render() {
    const img = images[animationState.frame];
    if (!img) return;

    const canvasRatio = canvas.width / canvas.height;
    const imgRatio = img.width / img.height;
    let drawWidth, drawHeight, drawX, drawY;

    if (canvasRatio > imgRatio) {
        drawWidth = canvas.width;
        drawHeight = canvas.width / imgRatio;
        drawX = 0;
        drawY = (canvas.height - drawHeight) / 2;
    } else {
        drawWidth = canvas.height * imgRatio;
        drawHeight = canvas.height;
        drawX = (canvas.width - drawWidth) / 2;
        drawY = 0;
    }

    context.clearRect(0, 0, canvas.width, canvas.height);
    context.drawImage(img, drawX, drawY, drawWidth, drawHeight);
}

// Handle Canvas Sizing
function resizeCanvas() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
    render();
}


// Preload images
function preloadImages() {
    let loadedCount = 0;
    for (let i = 1; i <= frameCount; i++) {
        const img = new Image();
        const src = currentFrame(i);
        img.src = src;
        img.onload = () => {
            loadedCount++;
            const progress = (loadedCount / frameCount) * 100;
            progressFill.style.width = `${progress}%`;
            
            if (loadedCount === frameCount) {
                setTimeout(() => {
                    loader.style.opacity = '0';
                    loader.style.visibility = 'hidden';
                    render();
                }, 500);
            }
        };
        img.onerror = () => {
            console.error(`Failed to load image: ${src}`);
            loadedCount++; 
            if (loadedCount === frameCount) {
                loader.style.opacity = '0';
                loader.style.visibility = 'hidden';
            }
        };
        images.push(img);
    }
}

// Event Listeners
window.addEventListener('resize', resizeCanvas);

const animationTrigger = document.querySelector('.animation-trigger');

window.addEventListener('scroll', () => {
    const triggerRect = animationTrigger.getBoundingClientRect();
    const triggerHeight = animationTrigger.offsetHeight;
    const windowHeight = window.innerHeight;
    
    // Calculate how much of the trigger has been scrolled past the top of the viewport
    // The sticky element stays for (triggerHeight - windowHeight) pixels
    const scrollDistance = -triggerRect.top;
    const maxScroll = triggerHeight - windowHeight;
    
    // Clamp the fraction between 0 and 1
    const scrollFraction = Math.max(0, Math.min(1, scrollDistance / maxScroll));
    
    const frameIndex = Math.min(
        frameCount - 1,
        Math.floor(scrollFraction * frameCount)
    );

    if (animationState.frame !== frameIndex) {
        animationState.frame = frameIndex;
        requestAnimationFrame(render);
    }
});

// Initialization
resizeCanvas();
preloadImages();

// Smooth Scroll for Navigation Links
document.querySelectorAll('nav a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
        e.preventDefault();
        const targetId = this.getAttribute('href');
        const targetElement = document.querySelector(targetId);
        if (targetElement) {
            targetElement.scrollIntoView({
                behavior: 'smooth'
            });
        }
    });
});
