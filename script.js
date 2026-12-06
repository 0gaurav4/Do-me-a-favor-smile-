
var radius = 240; // how big of the radius
var autoRotate = true; // auto rotate or not
var rotateSpeed = -60; // unit: seconds/360 degrees
var imgWidth = 120; // maximum width of carousel cards (unit: px)
var imgHeight = 170; // maximum height of carousel cards (unit: px)

// Link of background music - set 'null' if you dont want to play background music
var bgMusicURL = 'https://api.soundcloud.com/tracks/143041228/stream?client_id=587aa2d384f7333a886010d5f52f302a';
var bgMusicControls = true; // Show UI music control



// ===================== start =======================
// animation start after 1000 miliseconds
setTimeout(init, 1000);

var odrag = document.getElementById('drag-container');
var ospin = document.getElementById('spin-container');
var aImg = ospin.getElementsByTagName('img');
var aVid = ospin.getElementsByTagName('video');
var aEle = [...aImg, ...aVid, ...ospin.getElementsByClassName('carousel-placeholder')]; // combine 2 arrays

// Keep enough room between cards and fit the carousel to the viewport.
var minCardGap = 20;
var halfStepSine = Math.sin(Math.PI / aEle.length);
var maxCardWidth = (document.documentElement.clientWidth * halfStepSine - minCardGap) / (1 + halfStepSine);
imgWidth = Math.min(imgWidth, Math.max(48, Math.floor(maxCardWidth)));
imgHeight = Math.round(imgWidth * 170 / 120);
radius = Math.max(radius, (imgWidth + minCardGap) / (2 * halfStepSine));

// Size of images
ospin.style.width = imgWidth + "px";
ospin.style.height = imgHeight + "px";

// Size of ground - depend on radius
var ground = document.getElementById('ground');
ground.style.width = radius * 3 + "px";
ground.style.height = radius * 3 + "px";

function init(delayTime) {
  for (var i = 0; i < aEle.length; i++) {
    aEle[i].style.transform = "rotateY(" + (i * (360 / aEle.length)) + "deg) translateZ(" + radius + "px)";
    aEle[i].style.transition = "transform 1s";
    aEle[i].style.transitionDelay = delayTime || (aEle.length - i) / 4 + "s";
  }
}

function applyTranform(obj) {
  // Constrain the angle of camera (between 0 and 180)
  if(tY > 180) tY = 180;
  if(tY < 0) tY = 0;

  // Apply the angle
  obj.style.transform = "rotateX(" + (-tY) + "deg) rotateY(" + (tX) + "deg)";
}

function playSpin(yes) {
  ospin.style.animationPlayState = (yes?'running':'paused');
}

var sX, sY, nX, nY, desX = 0,
    desY = 0,
    tX = 0,
    tY = 10;

var imageViewer = document.getElementById('image-viewer');
var enlargedImage = imageViewer.querySelector('.image-viewer-photo');
var zoomScale = 1;
var panX = 0;
var panY = 0;
var pinchStartDistance = 0;
var pinchStartScale = 1;
var panStartX = 0;
var panStartY = 0;
var panStartOffsetX = 0;
var panStartOffsetY = 0;
var isPinching = false;
var isPanning = false;
var pinchCandidateImage = null;

// auto spin
if (autoRotate) {
  var animationName = (rotateSpeed > 0 ? 'spin' : 'spinRevert');
  ospin.style.animation = `${animationName} ${Math.abs(rotateSpeed)}s infinite linear`;
}

// add background music
if (bgMusicURL) {
  document.getElementById('music-container').innerHTML += `
<audio src="${bgMusicURL}" ${bgMusicControls? 'controls': ''} autoplay loop>    
<p>If you are reading this, it is because your browser does not support the audio element.</p>
</audio>
`;
}

// setup events
document.onpointerdown = function (e) {
  if (e.target.closest && e.target.closest('#image-viewer')) return true;
  clearInterval(odrag.timer);
  e = e || window.event;
  var sX = e.clientX,
      sY = e.clientY;

  this.onpointermove = function (e) {
    if (!imageViewer.hidden) return;
    e = e || window.event;
    var nX = e.clientX,
        nY = e.clientY;
    desX = nX - sX;
    desY = nY - sY;
    tX += desX * 0.1;
    tY += desY * 0.1;
    applyTranform(odrag);
    sX = nX;
    sY = nY;
  };

  this.onpointerup = function (e) {
    if (!imageViewer.hidden) {
      clearInterval(odrag.timer);
      this.onpointermove = this.onpointerup = null;
      return;
    }
    odrag.timer = setInterval(function () {
      desX *= 0.95;
      desY *= 0.95;
      tX += desX * 0.1;
      tY += desY * 0.1;
      applyTranform(odrag);
      playSpin(false);
      if (Math.abs(desX) < 0.5 && Math.abs(desY) < 0.5) {
        clearInterval(odrag.timer);
        playSpin(true);
      }
    }, 17);
    this.onpointermove = this.onpointerup = null;
  };

  return false;
};

function touchDistance(touches) {
  var deltaX = touches[0].clientX - touches[1].clientX;
  var deltaY = touches[0].clientY - touches[1].clientY;
  return Math.sqrt(deltaX * deltaX + deltaY * deltaY);
}

function updateEnlargedImageTransform() {
  var maxPanX = enlargedImage.clientWidth * (zoomScale - 1) / 2;
  var maxPanY = enlargedImage.clientHeight * (zoomScale - 1) / 2;
  panX = Math.max(-maxPanX, Math.min(maxPanX, panX));
  panY = Math.max(-maxPanY, Math.min(maxPanY, panY));
  enlargedImage.style.transform = 'translate(' + panX + 'px, ' + panY + 'px) scale(' + zoomScale + ')';
}

function openImageViewer(image) {
  enlargedImage.src = image.currentSrc || image.src;
  enlargedImage.alt = image.alt || 'Enlarged photo';
  zoomScale = 1;
  panX = 0;
  panY = 0;
  updateEnlargedImageTransform();
  imageViewer.hidden = false;
  imageViewer.querySelector('.image-viewer-close').focus();
}

odrag.addEventListener('click', function (e) {
  var image = e.target.closest('img');
  if (!image) return;

  e.preventDefault();
  openImageViewer(image);
});

function closeImageViewer() {
  imageViewer.hidden = true;
  enlargedImage.removeAttribute('src');
  enlargedImage.style.transform = '';
  zoomScale = 1;
  panX = 0;
  panY = 0;
  isPinching = false;
  isPanning = false;
}

document.addEventListener('touchstart', function (e) {
  var image = e.target.closest && e.target.closest('#drag-container img');
  if (image) pinchCandidateImage = image;

  if (e.touches.length === 2) {
    image = image || pinchCandidateImage;
    if (imageViewer.hidden && image) openImageViewer(image);

    if (!imageViewer.hidden) {
      e.preventDefault();
      isPinching = true;
      isPanning = false;
      pinchStartDistance = Math.max(1, touchDistance(e.touches));
      pinchStartScale = zoomScale;
    }
    return;
  }

  if (!imageViewer.hidden && e.touches.length === 1 && zoomScale > 1) {
    isPanning = true;
    panStartX = e.touches[0].clientX;
    panStartY = e.touches[0].clientY;
    panStartOffsetX = panX;
    panStartOffsetY = panY;
  }
}, { passive: false });

document.addEventListener('touchmove', function (e) {
  if (imageViewer.hidden) return;

  if (isPinching && e.touches.length === 2) {
    e.preventDefault();
    zoomScale = Math.max(1, Math.min(6, pinchStartScale * touchDistance(e.touches) / pinchStartDistance));
    updateEnlargedImageTransform();
  } else if (isPanning && e.touches.length === 1 && zoomScale > 1) {
    e.preventDefault();
    panX = panStartOffsetX + e.touches[0].clientX - panStartX;
    panY = panStartOffsetY + e.touches[0].clientY - panStartY;
    updateEnlargedImageTransform();
  }
}, { passive: false });

document.addEventListener('touchend', function (e) {
  if (e.touches.length < 2) isPinching = false;
  if (e.touches.length === 0) pinchCandidateImage = null;
  if (e.touches.length === 0 || zoomScale <= 1) isPanning = false;
  if (!imageViewer.hidden && e.touches.length === 1 && zoomScale > 1) {
    isPanning = true;
    panStartX = e.touches[0].clientX;
    panStartY = e.touches[0].clientY;
    panStartOffsetX = panX;
    panStartOffsetY = panY;
  }
});

document.addEventListener('touchcancel', function () {
  isPinching = false;
  isPanning = false;
});

imageViewer.addEventListener('click', function (e) {
  if (e.target === imageViewer || e.target.closest('.image-viewer-close')) {
    closeImageViewer();
  }
});

document.addEventListener('keydown', function (e) {
  if (e.key === 'Escape' && !imageViewer.hidden) closeImageViewer();
});

document.onmousewheel = function(e) {
  e = e || window.event;
  var d = e.wheelDelta / 20 || -e.detail;
  radius += d;
  init(1);
};
