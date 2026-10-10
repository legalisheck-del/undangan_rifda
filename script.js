/* =============================================
   WEDDING INVITATION - Kirana & Yoga
   Main JavaScript
   ============================================= */

// ======================== CONFIGURATION ========================
const CONFIG = {
  // Wedding Date for countdown (Akad Nikah)
  weddingDate: new Date('2037-06-02T18:00:00+08:00'),
  
  // Navigation sections with icons and labels
  // The nav dynamically shows 5 items centered around current section
  allSections: [
    { id: 'opening', label: 'Opening', icon: 'bx-home' },
    { id: 'salam', label: 'Salam', icon: 'bx-book-open' },
    { id: 'quotes', label: 'Quotes', icon: 'bx-book-content' },
    { id: 'mempelai', label: 'Mempelai', icon: 'bx-heart' },
    { id: 'acara', label: 'Acara', icon: 'bx-calendar' },
    { id: 'maps', label: 'Maps', icon: 'bx-map' },
    { id: 'gallery', label: 'Gallery', icon: 'bx-image' },
    { id: 'rsvp', label: 'RSVP', icon: 'bx-chat' },
    { id: 'gift', label: 'Gift', icon: 'bx-gift' },
    { id: 'closing', label: 'Closing', icon: 'bx-heart' },
  ],
  
  // Number of visible nav items
  visibleNavItems: 5,
  
  // Gallery placeholder colors
  galleryColors: [
    'linear-gradient(135deg, #b8cdd8, #d4b878)',
    'linear-gradient(135deg, #e8ddd0, #8faab8)',
    'linear-gradient(135deg, #c4a265, #b8cdd8)',
    'linear-gradient(135deg, #f0ebe3, #c4a265)',
    'linear-gradient(135deg, #8faab8, #e8ddd0)',
  ],
  
  // Auto scroll speed (ms per pixel)
  autoScrollSpeed: 30,
};

// ======================== STATE ========================
let state = {
  isOpen: false,
  isMusicPlaying: false,
  isAutoScrolling: false,
  autoScrollInterval: null,
  currentSectionIndex: 0,
  wishes: [],
};

// ======================== INITIALIZATION ========================
document.addEventListener('DOMContentLoaded', () => {
  initGallery();
  initCountdown();
  initScrollReveal();
  loadWishes();
  parseGuestFromURL();
});

// ======================== COVER FUNCTIONS ========================
function openInvitation() {
  const coverScreen = document.getElementById('coverScreen');
  coverScreen.classList.add('hidden');
  
  state.isOpen = true;
  
  // Show navigation and floating actions
  document.getElementById('bottomNav').classList.remove('hidden');
  document.getElementById('floatingActions').style.display = 'flex';
  
  // Build initial navigation
  updateNavigation('opening');
  
  // Try to play music
  playMusic();
  
  // Enable scroll on app container
  document.body.style.overflow = 'auto';
  
  // Trigger reveal animations after a short delay
  setTimeout(() => {
    triggerVisibleReveals();
  }, 400);
}

function closeCover() {
  const coverScreen = document.getElementById('coverScreen');
  coverScreen.classList.remove('hidden');
  
  state.isOpen = false;
  
  document.getElementById('bottomNav').classList.add('hidden');
  document.getElementById('floatingActions').style.display = 'none';
  
  // Stop music
  stopMusic();
  
  // Scroll to top
  window.scrollTo({ top: 0, behavior: 'instant' });
}

// ======================== NAVIGATION ========================
function updateNavigation(activeId) {
  const nav = document.getElementById('bottomNav');
  const sections = CONFIG.allSections;
  const activeIndex = sections.findIndex(s => s.id === activeId);
  
  if (activeIndex === -1) return;
  
  state.currentSectionIndex = activeIndex;
  
  // Calculate visible range (center on active, show 5 items)
  const half = Math.floor(CONFIG.visibleNavItems / 2);
  let start = activeIndex - half;
  let end = start + CONFIG.visibleNavItems;
  
  if (start < 0) {
    start = 0;
    end = Math.min(CONFIG.visibleNavItems, sections.length);
  }
  if (end > sections.length) {
    end = sections.length;
    start = Math.max(0, end - CONFIG.visibleNavItems);
  }
  
  const visibleSections = sections.slice(start, end);
  
  // Build nav HTML
  nav.innerHTML = visibleSections.map(section => `
    <button class="nav-item ${section.id === activeId ? 'active' : ''}" 
            onclick="navigateTo('${section.id}')"
            aria-label="${section.label}">
      <i class='bx ${section.icon}'></i>
      <span>${section.label}</span>
    </button>
  `).join('');
}

function navigateTo(sectionId) {
  const section = document.getElementById(sectionId);
  if (!section) return;
  
  section.scrollIntoView({ behavior: 'smooth' });
  updateNavigation(sectionId);
}

// Scroll spy - update active nav on scroll
let scrollTimeout;
window.addEventListener('scroll', () => {
  if (!state.isOpen) return;
  
  clearTimeout(scrollTimeout);
  scrollTimeout = setTimeout(() => {
    const sections = document.querySelectorAll('.section[data-nav]');
    let currentId = 'opening';
    
    sections.forEach(section => {
      const rect = section.getBoundingClientRect();
      if (rect.top <= window.innerHeight * 0.5 && rect.bottom > 0) {
        currentId = section.dataset.nav;
      }
    });
    
    updateNavigation(currentId);
    triggerVisibleReveals();
  }, 50);
});

// ======================== COUNTDOWN ========================
function initCountdown() {
  updateCountdown();
  setInterval(updateCountdown, 1000);
}

function updateCountdown() {
  const now = new Date();
  const diff = CONFIG.weddingDate - now;
  
  if (diff <= 0) {
    document.getElementById('countDays').textContent = '0';
    document.getElementById('countHours').textContent = '0';
    document.getElementById('countMinutes').textContent = '0';
    document.getElementById('countSeconds').textContent = '0';
    return;
  }
  
  const days = Math.floor(diff / (1000 * 60 * 60 * 24));
  const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
  const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
  const seconds = Math.floor((diff % (1000 * 60)) / 1000);
  
  document.getElementById('countDays').textContent = days;
  document.getElementById('countHours').textContent = hours;
  document.getElementById('countMinutes').textContent = minutes;
  document.getElementById('countSeconds').textContent = seconds;
}

// ======================== MUSIC ========================
function playMusic() {
  const audio = document.getElementById('bgMusic');
  const playPromise = audio.play();
  
  if (playPromise !== undefined) {
    playPromise.then(() => {
      state.isMusicPlaying = true;
      updateMusicButton();
    }).catch(() => {
      state.isMusicPlaying = false;
      updateMusicButton();
    });
  }
}

function stopMusic() {
  const audio = document.getElementById('bgMusic');
  audio.pause();
  audio.currentTime = 0;
  state.isMusicPlaying = false;
  updateMusicButton();
}

function toggleMusic() {
  const audio = document.getElementById('bgMusic');
  
  if (state.isMusicPlaying) {
    audio.pause();
    state.isMusicPlaying = false;
  } else {
    audio.play().then(() => {
      state.isMusicPlaying = true;
    }).catch(() => {
      state.isMusicPlaying = false;
    });
  }
  
  updateMusicButton();
}

function updateMusicButton() {
  const btn = document.getElementById('fabMusic');
  if (!btn) return;
  
  if (state.isMusicPlaying) {
    btn.innerHTML = '<i class="bx bx-volume-full"></i>';
    btn.title = 'Pause Musik';
  } else {
    btn.innerHTML = '<i class="bx bx-volume-mute"></i>';
    btn.title = 'Play Musik';
  }
}

// ======================== AUTO SCROLL ========================
function toggleAutoScroll() {
  const btn = document.getElementById('fabAutoScroll');
  
  if (state.isAutoScrolling) {
    stopAutoScroll();
    btn.innerHTML = '<i class="bx bx-play"></i>';
    btn.title = 'Auto Scroll';
  } else {
    startAutoScroll();
    btn.innerHTML = '<i class="bx bx-pause"></i>';
    btn.title = 'Stop Auto Scroll';
  }
}

function startAutoScroll() {
  state.isAutoScrolling = true;
  
  state.autoScrollInterval = setInterval(() => {
    window.scrollBy({ top: 1, behavior: 'instant' });
    
    // Stop at bottom
    if ((window.innerHeight + window.scrollY) >= document.body.scrollHeight) {
      stopAutoScroll();
      const btn = document.getElementById('fabAutoScroll');
      if (btn) btn.innerHTML = '<i class="bx bx-play"></i>';
    }
  }, CONFIG.autoScrollSpeed);
}

function stopAutoScroll() {
  state.isAutoScrolling = false;
  if (state.autoScrollInterval) {
    clearInterval(state.autoScrollInterval);
    state.autoScrollInterval = null;
  }
}

// Stop auto scroll on user interaction
window.addEventListener('wheel', () => {
  if (state.isAutoScrolling) {
    stopAutoScroll();
    const btn = document.getElementById('fabAutoScroll');
    if (btn) btn.innerHTML = '<i class="bx bx-play"></i>';
  }
});

window.addEventListener('touchstart', () => {
  if (state.isAutoScrolling) {
    stopAutoScroll();
    const btn = document.getElementById('fabAutoScroll');
    if (btn) btn.innerHTML = '<i class="bx bx-play"></i>';
  }
});

// ======================== GALLERY ========================
function initGallery() {
  const grid = document.getElementById('galleryGrid');
  if (!grid) return;
  
  const galleryHTML = CONFIG.galleryColors.map((gradient, index) => `
    <div class="gallery-item" onclick="openLightbox(${index})" style="background: ${gradient};">
      <div style="width:100%;height:100%;display:flex;align-items:center;justify-content:center;color:rgba(255,255,255,0.7);font-family:var(--font-serif);font-size:0.9rem;font-style:italic;">
        Photo ${index + 1}
      </div>
    </div>
  `).join('');
  
  grid.innerHTML = galleryHTML;
}

function openLightbox(index) {
  // For now, with placeholder images, show nothing special
  // When real images are added, this will display them in fullscreen
}

function closeLightbox() {
  document.getElementById('lightboxOverlay').classList.remove('active');
}

// ======================== RSVP ========================
function submitRSVP(e) {
  e.preventDefault();
  
  const name = document.getElementById('rsvpName').value.trim();
  const attend = document.getElementById('rsvpAttend').value;
  const guests = document.getElementById('rsvpGuests').value;
  const message = document.getElementById('rsvpMessage').value.trim();
  
  if (!name || !attend) return;
  
  const wish = {
    name,
    attend,
    guests,
    message,
    timestamp: new Date().toISOString(),
  };
  
  state.wishes.unshift(wish);
  saveWishes();
  renderWishes();
  
  // Reset form
  document.getElementById('rsvpForm').reset();
  
  // Show success feedback
  showToast('Terima kasih atas ucapan & doa Anda! 💕');
}

function renderWishes() {
  const container = document.getElementById('wishesList');
  if (!container) return;
  
  const attendLabels = {
    'hadir': '✅ Hadir',
    'tidak': '❌ Tidak Hadir',
    'ragu': '🤔 Masih Ragu',
  };
  
  container.innerHTML = state.wishes.map(wish => `
    <div class="wish-item">
      <p class="wish-name">${escapeHTML(wish.name)}</p>
      <p class="wish-attendance">${attendLabels[wish.attend] || wish.attend}</p>
      ${wish.message ? `<p class="wish-message">${escapeHTML(wish.message)}</p>` : ''}
    </div>
  `).join('');
}

function saveWishes() {
  try {
    localStorage.setItem('wedding_wishes_ky', JSON.stringify(state.wishes));
  } catch (e) {
    // Silent fail
  }
}

function loadWishes() {
  try {
    const stored = localStorage.getItem('wedding_wishes_ky');
    if (stored) {
      state.wishes = JSON.parse(stored);
      renderWishes();
    }
  } catch (e) {
    // Silent fail
  }
}

// ======================== GIFT / COPY ========================
function copyToClipboard(text, btn) {
  navigator.clipboard.writeText(text).then(() => {
    const originalText = btn.innerHTML;
    btn.innerHTML = '<i class="bx bx-check"></i> Tersalin!';
    btn.style.background = 'var(--color-gold)';
    btn.style.color = 'var(--color-white)';
    
    setTimeout(() => {
      btn.innerHTML = originalText;
      btn.style.background = 'transparent';
      btn.style.color = 'var(--color-gold)';
    }, 2000);
  }).catch(() => {
    // Fallback
    const textarea = document.createElement('textarea');
    textarea.value = text;
    document.body.appendChild(textarea);
    textarea.select();
    document.execCommand('copy');
    document.body.removeChild(textarea);
    
    showToast('Nomor rekening telah disalin!');
  });
}

// ======================== QR CODE ========================
function toggleQR() {
  showToast('Fitur QR Code akan segera hadir!');
}

// ======================== SCROLL REVEAL ========================
function initScrollReveal() {
  triggerVisibleReveals();
  
  // Use Intersection Observer for better performance
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('active');
      }
    });
  }, {
    threshold: 0.15,
    rootMargin: '0px 0px -50px 0px',
  });
  
  document.querySelectorAll('.reveal, .reveal-left, .reveal-right, .reveal-scale').forEach(el => {
    observer.observe(el);
  });
}

function triggerVisibleReveals() {
  const reveals = document.querySelectorAll('.reveal, .reveal-left, .reveal-right, .reveal-scale');
  
  reveals.forEach(el => {
    const rect = el.getBoundingClientRect();
    if (rect.top < window.innerHeight * 0.9 && rect.bottom > 0) {
      el.classList.add('active');
    }
  });
}

// ======================== GUEST NAME FROM URL ========================
function parseGuestFromURL() {
  const params = new URLSearchParams(window.location.search);
  const guest = params.get('to') || params.get('guest') || params.get('nama');
  
  if (guest) {
    const guestNameEl = document.getElementById('guestName');
    if (guestNameEl) {
      guestNameEl.textContent = decodeURIComponent(guest);
    }
  }
}

// ======================== TOAST NOTIFICATION ========================
function showToast(message) {
  // Remove existing toast
  const existing = document.querySelector('.toast-notification');
  if (existing) existing.remove();
  
  const toast = document.createElement('div');
  toast.className = 'toast-notification';
  toast.innerHTML = message;
  toast.style.cssText = `
    position: fixed;
    bottom: 90px;
    left: 50%;
    transform: translateX(-50%);
    background: rgba(74, 74, 74, 0.9);
    color: white;
    padding: 12px 24px;
    border-radius: 25px;
    font-family: var(--font-sans);
    font-size: 0.8rem;
    z-index: 3000;
    animation: fadeInUp 0.3s ease;
    max-width: 300px;
    text-align: center;
    backdrop-filter: blur(10px);
  `;
  
  document.body.appendChild(toast);
  
  setTimeout(() => {
    toast.style.opacity = '0';
    toast.style.transition = 'opacity 0.3s ease';
    setTimeout(() => toast.remove(), 300);
  }, 2500);
}

// ======================== UTILITY ========================
function escapeHTML(str) {
  const div = document.createElement('div');
  div.textContent = str;
  return div.innerHTML;
}
