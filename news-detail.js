// ========================================
// 📰 NEWS DETAIL PAGE - JavaScript
// ========================================
document.addEventListener('DOMContentLoaded', () => {
    initHeaderScroll();
    initMobileMenu();
    initReadingProgress();
    initTOC();
    initFontControls();
    initTTS();
    initPrint();
    initLikeButtons();
    initBookmarkButtons();
    initShareModal();
    initFAQ();
    initCommentForm();
    initCommentInteractions();
    initBackToTop();
    initNewsletter();
});

// ===== Header Scroll =====
function initHeaderScroll() {
    const header = document.getElementById('site-header');
    if (!header) return;
    window.addEventListener('scroll', () => {
        header.classList.toggle('scrolled', window.scrollY > 50);
    });
}

// ===== Mobile Menu =====
function initMobileMenu() {
    const menuBtn = document.querySelector('.mobile-menu');
    const mobileNav = document.querySelector('.mobile-nav');
    const overlay = document.querySelector('.mobile-overlay');
    if (!menuBtn) return;
    menuBtn.addEventListener('click', () => {
        menuBtn.classList.toggle('active');
        mobileNav.classList.toggle('active');
        overlay.classList.toggle('active');
        document.body.style.overflow = mobileNav.classList.contains('active') ? 'hidden' : '';
    });
    overlay?.addEventListener('click', () => {
        menuBtn.classList.remove('active');
        mobileNav.classList.remove('active');
        overlay.classList.remove('active');
        document.body.style.overflow = '';
    });
}

// ===== Reading Progress Bar =====
function initReadingProgress() {
    const bar = document.getElementById('readingProgressBar');
    const article = document.querySelector('.article-content');
    if (!bar || !article) return;
    window.addEventListener('scroll', () => {
        const rect = article.getBoundingClientRect();
        const total = article.offsetHeight - window.innerHeight;
        const scrolled = -rect.top;
        const percent = Math.min(100, Math.max(0, (scrolled / total) * 100));
        bar.style.width = percent + '%';
    });
}

// ===== TOC Active State =====
function initTOC() {
    const tocLinks = document.querySelectorAll('.toc-link');
    const headings = document.querySelectorAll('.article-content h2, .article-content h3');
    if (!tocLinks.length || !headings.length) return;

    const observer = new IntersectionObserver(entries => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const id = entry.target.id;
                tocLinks.forEach(link => {
                    link.classList.toggle('active', link.getAttribute('href') === '#' + id);
                });
            }
        });
    }, { rootMargin: '-100px 0px -70% 0px' });

    headings.forEach(h => observer.observe(h));

    // Smooth scroll
    tocLinks.forEach(link => {
        link.addEventListener('click', e => {
            e.preventDefault();
            const target = document.querySelector(link.getAttribute('href'));
            if (target) {
                window.scrollTo({
                    top: target.offsetTop - 100,
                    behavior: 'smooth'
                });
            }
        });
    });
}

// ===== Font Size Controls =====
function initFontControls() {
    const content = document.getElementById('articleContent');
    const incBtn = document.getElementById('fontIncrease');
    const decBtn = document.getElementById('fontDecrease');
    const label = document.getElementById('fontSizeLabel');
    if (!content || !incBtn || !decBtn) return;

    let scale = 100;
    const baseSize = 17;

    const update = () => {
        content.style.fontSize = (baseSize * scale / 100) + 'px';
        label.textContent = toPersianNum(scale) + '٪';
        localStorage.setItem('articleFontSize', scale);
    };

    const saved = localStorage.getItem('articleFontSize');
    if (saved) { scale = parseInt(saved); update(); }

    incBtn.addEventListener('click', () => {
        if (scale < 140) { scale += 10; update(); }
    });
    decBtn.addEventListener('click', () => {
        if (scale > 80) { scale -= 10; update(); }
    });
}

function toPersianNum(num) {
    return num.toString().replace(/\d/g, d => '۰۱۲۳۴۵۶۷۸۹'[d]);
}

// ===== Text-to-Speech (AI Reading) =====
function initTTS() {
    const btn = document.getElementById('ttsBtn');
    if (!btn) return;
    let utterance = null;
    let isPlaying = false;

    btn.addEventListener('click', () => {
        if (!('speechSynthesis' in window)) {
            showNotification('مرورگر شما از خواندن صوتی پشتیبانی نمی‌کند');
            return;
        }
        if (isPlaying) {
            speechSynthesis.cancel();
            btn.classList.remove('active');
            btn.innerHTML = '<i class="fas fa-volume-up"></i>';
            isPlaying = false;
            return;
        }
        const text = document.getElementById('articleContent').innerText;
        utterance = new SpeechSynthesisUtterance(text);
        utterance.lang = 'fa-IR';
        utterance.rate = 0.95;
        utterance.onend = () => {
            btn.classList.remove('active');
            btn.innerHTML = '<i class="fas fa-volume-up"></i>';
            isPlaying = false;
        };
        speechSynthesis.speak(utterance);
        btn.classList.add('active');
        btn.innerHTML = '<i class="fas fa-stop"></i>';
        isPlaying = true;
        showNotification('🔊 در حال خواندن مقاله...');
    });
}

// ===== Print =====
function initPrint() {
    const btn = document.getElementById('printBtn');
    if (!btn) return;
    btn.addEventListener('click', () => window.print());
}

// ===== Like Buttons =====
function initLikeButtons() {
    const buttons = document.querySelectorAll('.like-btn');
    buttons.forEach(btn => {
        // Restore state
        const articleId = btn.dataset.article;
        const liked = JSON.parse(localStorage.getItem('likedArticles') || '{}');
        if (liked[articleId]) {
            btn.classList.add('active');
            const icon = btn.querySelector('i');
            if (icon) { icon.classList.remove('far'); icon.classList.add('fas'); }
        }

        btn.addEventListener('click', e => {
            e.preventDefault();
            const icon = btn.querySelector('i');
            const count = btn.querySelector('span, b');
            const isActive = btn.classList.toggle('active');
            if (icon) {
                icon.classList.toggle('far');
                icon.classList.toggle('fas');
            }
            if (count) {
                let num = parseInt(count.textContent.replace(/[۰-۹]/g, d => '۰۱۲۳۴۵۶۷۸۹'.indexOf(d))) || 0;
                num = isActive ? num + 1 : num - 1;
                count.textContent = toPersianNum(num);
            }
            const liked = JSON.parse(localStorage.getItem('likedArticles') || '{}');
            if (isActive) liked[articleId] = true;
            else delete liked[articleId];
            localStorage.setItem('likedArticles', JSON.stringify(liked));
            showNotification(isActive ? '❤️ مقاله پسندیده شد' : 'از لیست علاقه‌مندی‌ها حذف شد');
        });
    });
}

// ===== Bookmark =====
function initBookmarkButtons() {
    const buttons = document.querySelectorAll('.bookmark-btn');
    buttons.forEach(btn => {
        const articleId = btn.dataset.article;
        const saved = JSON.parse(localStorage.getItem('savedArticles') || '{}');
        if (saved[articleId]) {
            btn.classList.add('active');
            const icon = btn.querySelector('i');
            if (icon) { icon.classList.remove('far'); icon.classList.add('fas'); }
        }
        btn.addEventListener('click', e => {
            e.preventDefault();
            const icon = btn.querySelector('i');
            const isActive = btn.classList.toggle('active');
            if (icon) {
                icon.classList.toggle('far');
                icon.classList.toggle('fas');
            }
            const saved = JSON.parse(localStorage.getItem('savedArticles') || '{}');
            if (isActive) saved[articleId] = true;
            else delete saved[articleId];
            localStorage.setItem('savedArticles', JSON.stringify(saved));
            showNotification(isActive ? '🔖 مقاله ذخیره شد' : 'از لیست ذخیره‌ها حذف شد');
        });
    });
}

// ===== Share Modal =====
function initShareModal() {
    const shareButtons = document.querySelectorAll('.share-btn');
    const modal = document.getElementById('shareModal');
    if (!modal) return;

    const url = encodeURIComponent(window.location.href);
    const title = encodeURIComponent(document.title);

    shareButtons.forEach(btn => {
        btn.addEventListener('click', e => {
            e.preventDefault();
            modal.classList.add('active');
            const input = document.getElementById('copyLinkInput');
            if (input) input.value = window.location.href;
        });
    });

    modal.querySelector('.share-modal-close')?.addEventListener('click', () => modal.classList.remove('active'));
    modal.querySelector('.share-modal-overlay')?.addEventListener('click', () => modal.classList.remove('active'));

    const setHref = (sel, href) => {
        const el = modal.querySelector(sel);
        if (el) el.setAttribute('href', href);
    };
    setHref('.share-option.telegram', `https://t.me/share/url?url=${url}&text=${title}`);
    setHref('.share-option.whatsapp', `https://wa.me/?text=${title}%20${url}`);
    setHref('.share-option.twitter', `https://twitter.com/intent/tweet?text=${title}&url=${url}`);
    setHref('.share-option.linkedin', `https://www.linkedin.com/sharing/share-offsite/?url=${url}`);

    document.getElementById('copyLinkBtn')?.addEventListener('click', async () => {
        try {
            await navigator.clipboard.writeText(window.location.href);
            showNotification('✅ لینک کپی شد!');
        } catch {
            showNotification('❌ خطا در کپی لینک');
        }
    });
}

// ===== FAQ Accordion =====
function initFAQ() {
    document.querySelectorAll('.faq-question').forEach(q => {
        q.addEventListener('click', () => {
            const item = q.parentElement;
            const wasActive = item.classList.contains('active');
            document.querySelectorAll('.faq-item').forEach(i => i.classList.remove('active'));
            if (!wasActive) item.classList.add('active');
        });
    });
}

// ===== Comment Form =====
function initCommentForm() {
    const form = document.getElementById('commentForm');
    const list = document.getElementById('commentsList');
    const countEl = document.getElementById('commentsCount');
    if (!form || !list) return;

    form.addEventListener('submit', e => {
        e.preventDefault();
        const name = document.getElementById('commentName').value.trim();
        const text = document.getElementById('commentText').value.trim();
        if (!name || !text) return;

        const comment = document.createElement('div');
        comment.className = 'comment-item';
        comment.style.animation = 'fadeIn 0.4s ease';
        comment.innerHTML = `
            <div class="comment-avatar">
                <img src="https://i.pravatar.cc/80?u=${encodeURIComponent(name)}" alt="${name}" loading="lazy">
            </div>
            <div class="comment-body">
                <div class="comment-header">
                    <strong>${name}</strong>
                    <span class="comment-date">همین الان</span>
                </div>
                <p>${text}</p>
                <div class="comment-actions">
                    <button class="comment-like"><i class="far fa-thumbs-up"></i> <span>۰</span></button>
                    <button class="comment-reply"><i class="fas fa-reply"></i> پاسخ</button>
                </div>
            </div>
        `;
        list.insertBefore(comment, list.firstChild);
        form.reset();

        // Update count
        if (countEl) {
            let c = parseInt(countEl.textContent.replace(/[۰-۹]/g, d => '۰۱۲۳۴۵۶۷۸۹'.indexOf(d))) || 0;
            countEl.textContent = toPersianNum(c + 1);
        }
        showNotification('✅ نظر شما ثبت شد و پس از تایید منتشر می‌شود');
    });
}

// ===== Comment Interactions =====
function initCommentInteractions() {
    document.addEventListener('click', e => {
        const likeBtn = e.target.closest('.comment-like');
        if (likeBtn) {
            const span = likeBtn.querySelector('span');
            const icon = likeBtn.querySelector('i');
            const isActive = likeBtn.classList.toggle('liked');
            icon.classList.toggle('far');
            icon.classList.toggle('fas');
            let num = parseInt(span.textContent.replace(/[۰-۹]/g, d => '۰۱۲۳۴۵۶۷۸۹'.indexOf(d))) || 0;
            span.textContent = toPersianNum(isActive ? num + 1 : num - 1);
        }
    });
}

// ===== Back to Top =====
function initBackToTop() {
    const btn = document.getElementById('backToTop');
    if (!btn) return;
    window.addEventListener('scroll', () => {
        btn.classList.toggle('visible', window.scrollY > 500);
    });
    btn.addEventListener('click', () => {
        window.scrollTo({ top: 0, behavior: 'smooth' });
    });
}

// ===== Newsletter =====
function initNewsletter() {
    document.querySelectorAll('.newsletter-form').forEach(form => {
        form.addEventListener('submit', e => {
            e.preventDefault();
            showNotification('✅ عضویت شما با موفقیت ثبت شد!');
            form.reset();
        });
    });
}

// ===== Notification Helper =====
function showNotification(message) {
    const existing = document.querySelector('.news-notification');
    if (existing) existing.remove();
    const notif = document.createElement('div');
    notif.className = 'news-notification';
    notif.innerHTML = `<i class="fas fa-check-circle"></i> ${message}`;
    document.body.appendChild(notif);
    setTimeout(() => {
        notif.style.animation = 'fadeOut 0.3s ease forwards';
        setTimeout(() => notif.remove(), 300);
    }, 3000);
}
const style = document.createElement('style');
style.textContent = `@keyframes fadeIn { from { opacity: 0; transform: translateY(10px); } to { opacity: 1; transform: translateY(0); } } @keyframes fadeOut { to { opacity: 0; transform: translate(-50%, 30px); } }`;
document.head.appendChild(style);