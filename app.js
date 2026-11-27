(function () {
  const api = window.theBase;

  const state = {
    currentUser: null,
    users: [],
    posts: [],
    activeTab: 'feed',
    authMode: 'signin',
    feedMode: 'foryou',
    activeHashtag: '',
    searchQuery: '',
    activityFilter: 'all',
    pendingPostImage: ''
  };

  const $ = (sel) => document.querySelector(sel);
  const $$ = (sel) => Array.from(document.querySelectorAll(sel));

  function showToast(msg) {
    const el = $('#toast');
    el.textContent = msg;
    el.classList.remove('hidden');
    clearTimeout(el._timer);
    el._timer = setTimeout(() => el.classList.add('hidden'), 2600);
  }

  function escapeHtml(str = '') {
    return str.replace(/[&<>"']/g, (m) => ({
      '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
    }[m]));
  }

  function formatCaption(text) {
    const tokens = text.split(/(#[a-zA-Z0-9_]+)/g); return tokens.map(t => /^#[a-zA-Z0-9_]+$/.test(t) ? `<span class="hashtag-inline">${escapeHtml(t)}</span>` : escapeHtml(t)).join("");
  }

  function timeAgo(ts) {
    const diff = Math.max(1, Math.floor((Date.now() - ts) / 60000));
    if (diff < 60) return `${diff}m ago`;
    const hrs = Math.floor(diff / 60);
    if (hrs < 24) return `${hrs}h ago`;
    return `${Math.floor(hrs / 24)}d ago`;
  }

  function renderAvatar(user, sizeClass = 'avatar-circle') {
    const initial = (user?.name || '?').trim().charAt(0).toUpperCase();
    if (user?.avatar) {
      return `<div class="${sizeClass}"><img src="${escapeHtml(user.avatar)}" alt="${escapeHtml(user.name)}" /></div>`;
    }
    return `<div class="${sizeClass}">${initial}</div>`;
  }

  function fileToDataUrl(file) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result);
      reader.onerror = reject;
      reader.readAsDataURL(file);
    });
  }

  function showScreen(screenId) {
    $$('.screen').forEach((s) => s.classList.remove('active'));
    $('#app-main').classList.add('hidden');
    if (screenId === 'main') {
      $('#app-main').classList.remove('hidden');
    } else {
      $(`#screen-${screenId}`).classList.add('active');
    }
  }

  function switchTab(tabName) {
    state.activeTab = tabName;
    $('.tab-view').forEach((v) => v.classList.remove('active'));
    $(`#tab-${tabName}`).classList.add('active');
    $('.nav-item').forEach((btn) => btn.classList.toggle('active', btn.dataset.tab === tabName));
renderAll();
  }

  async function refreshData() {
    const [me, users, posts] = await Promise.all([api.getCurrentUser(), api.getAllUsers(), api.getPosts()]);
    state.currentUser = me;
    state.users = users;
    state.posts = posts;
  }

  function renderFeed() {
    const me = state.currentUser;
    const userMap = Object.fromEntries(state.users.map((u) => [u.id, u]));

    const tags = new Set();
    state.posts.forEach((p) => {
      (p.caption.match(/#[a-zA-Z0-9_]+/g) || []).forEach((t) => tags.add(t.toLowerCase()));
    });

    const hashBar = $('#hashtag-bar');
    const allChip = `<button type="button" class="hash-chip ${state.activeHashtag === '' ? 'active' : ''}" data-tag="">All topics</button>`;
    const tagChips = Array.from(tags)
      .map((t) => `<button type="button" class="hash-chip ${state.activeHashtag === t ? 'active' : ''}" data-tag="${t}">${t}</button>`)
      .join('');
    hashBar.innerHTML = allChip + tagChips;

    const q = state.searchQuery.trim().toLowerCase();
    const filtered = state.posts.filter((post) => {
      const author = userMap[post.authorId];
      if (state.feedMode === 'following') {
        const isAllowed = post.authorId === me.id || (me.following || []).includes(post.authorId);
        if (!isAllowed) return false;
      }
      if (state.activeHashtag && !post.caption.toLowerCase().includes(state.activeHashtag)) return false;
      if (q) {
        const haystack = `${post.caption} ${author?.name || ''} ${author?.country || ''}`.toLowerCase();
        if (!haystack.includes(q)) return false;
      }
      return true;
    });

    const feedList = $('#feed-list');
    if (!filtered.length) {
      feedList.innerHTML = `
        <div class="card" style="text-align:center; padding: 28px 18px;">
          <h3>No matching posts yet</h3>
          <p class="muted-sm" style="margin-top:6px;">Try clearing your filter or share a new discovery with the community.</p>
        </div>`;
      return;
    }

    feedList.innerHTML = filtered.map((post) => {
      const author = userMap[post.authorId] || { name: 'Xcroll Member' };
      const isLiked = post.likes.includes(me.id);
      const commentsHtml = post.comments.map((c) => {
        const cUser = userMap[c.userId] || { name: 'Member' };
        return `
          <div class="comment-item">
            <strong>${escapeHtml(cUser.name)} · ${timeAgo(c.createdAt)}</strong>
            <span>${escapeHtml(c.text)}</span>
          </div>`;
      }).join('');

      return `
        <article class="card post-card" data-post-id="${post.id}">
          <div class="post-header">
            <div class="post-author-info">
              ${renderAvatar(author)}
              <div>
                <strong>${escapeHtml(author.name)}</strong>
                <p class="muted-sm">${escapeHtml(author.country || 'Global')} · ${timeAgo(post.createdAt)}</p>
              </div>
            </div>
          </div>
          <p class="post-caption">${formatCaption(post.caption)}</p>
          ${post.image ? `<img class="post-image" src="${escapeHtml(post.image)}" alt="Post attachment" />` : ''}
          <div class="post-actions">
            <button type="button" class="action-pill ${isLiked ? 'liked' : ''}" data-action="like">
              <span>${isLiked ? '♥' : '♡'}</span>
              <span>${post.likes.length}</span>
            </button>
            <button type="button" class="action-pill" data-action="toggle-comments">
              <span>💬</span>
              <span>${post.comments.length}</span>
            </button>
          </div>
          <div class="comments-drawer">
            ${commentsHtml}
            <form class="comment-form" data-action="add-comment">
              <input type="text" name="commentText" placeholder="Write a thoughtful comment..." required />
              <button type="submit" class="btn-primary compact">Post</button>
            </form>
          </div>
        </article>`;
    }).join('');
  }

  function renderPeople() {
    const me = state.currentUser;
    $('#people-list').innerHTML = state.users.map((user) => {
      const isMe = user.id === me.id;
      const isFollowing = (me.following || []).includes(user.id);
      return `
        <div class="card">
          <div class="person-card-top">
            <div class="post-author-info">
              ${renderAvatar(user)}
              <div>
                <strong>${escapeHtml(user.name)}</strong>
                <p class="muted-sm">${escapeHtml(user.email)}</p>
              </div>
            </div>
            ${
              isMe
                ? '<span class="you-badge">YOU</span>'
                : `<button type="button" class="btn-outline-pill ${isFollowing ? 'following' : ''}" data-follow-user="${user.id}">
                    ${isFollowing ? 'Following' : '+ Follow'}
                  </button>`
            }
          </div>
          ${user.bio ? `<p class="muted-sm" style="margin-top:12px;">${escapeHtml(user.bio)}</p>` : ''}
          <div class="person-meta-tags">
            <span class="meta-chip">🌍 ${escapeHtml(user.country || 'Global citizen')}</span>
            <span class="meta-chip">✦ ${escapeHtml(user.interests || 'Curious mind')}</span>
          </div>
        </div>`;
    }).join('');
  }

  function renderCreate() {
    const me = state.currentUser;
    const avatarWrap = $('#composer-avatar');
    const initial = (me.name || 'J').charAt(0).toUpperCase();
    avatarWrap.innerHTML = me.avatar ? `<img src="${escapeHtml(me.avatar)}" alt="${escapeHtml(me.name)}" />` : initial;
  }

  function renderActivity() {
    const me = state.currentUser;
    const userMap = Object.fromEntries(state.users.map((u) => [u.id, u]));
    $('#activity-greeting').textContent = `Good to see you, ${me.name}`;

    let totalLikes = 0;
    let totalComments = 0;
    const items = [];

    state.posts.forEach((post) => {
      totalLikes += post.likes.length;
      totalComments += post.comments.length;

      post.comments.forEach((c) => {
        const commenter = userMap[c.userId]?.name || 'Member';
        items.push({
          type: 'comments',
          ts: c.createdAt,
          icon: '💬',
          title: 'New comment',
          subtitle: `${commenter}: ${c.text}`,
          badge: ''
        });
      });

      if (post.likes.length > 0) {
        items.push({
          type: 'likes',
          ts: post.createdAt,
          icon: '♥',
          title: 'Post reactions',
          subtitle: post.caption,
          badge: `${post.likes.length} ${post.likes.length === 1 ? 'like' : 'likes'}`
        });
      }
    });

    $('#stat-likes-count').textContent = totalLikes;
    $('#stat-comments-count').textContent = totalComments;

    const filtered = items
      .filter((i) => state.activityFilter === 'all' || i.type === state.activityFilter)
      .sort((a, b) => b.ts - a.ts);

    const listEl = $('#activity-list');
    if (!filtered.length) {
      listEl.innerHTML = `<div class="card"><p class="muted-sm">No activity in this filter yet.</p></div>`;
      return;
    }

    listEl.innerHTML = filtered.map((item) => `
      <div class="card activity-item">
        <div class="activity-left">
          <div class="icon-pill round">${item.icon}</div>
          <div>
            <strong>${escapeHtml(item.title)}</strong>
            <p class="muted-sm">${escapeHtml(item.subtitle)}</p>
          </div>
        </div>
        ${item.badge ? `<span class="count-chip">${escapeHtml(item.badge)}</span>` : ''}
      </div>
    `).join('');
  }

  function renderProfile() {
    const me = state.currentUser;
    const myPosts = state.posts.filter((p) => p.authorId === me.id);
    const followersCount = state.users.filter((u) => (u.following || []).includes(me.id)).length;

    $('#profile-name').textContent = me.name;
    $('#profile-email').textContent = me.email;
    $('#profile-bio').textContent = me.bio || 'A bio is not available on this account yet.';
    $('#profile-country').textContent = me.country || 'Not added';
    $('#profile-interests').textContent = me.interests || 'Not available';
    $('#count-following').textContent = (me.following || []).length;
    $('#count-followers').textContent = followersCount;
    $('#count-posts').textContent = myPosts.length;

    const avatarEl = $('#profile-avatar-display');
    const initial = (me.name || 'J').charAt(0).toUpperCase();
    avatarEl.innerHTML = me.avatar ? `<img src="${escapeHtml(me.avatar)}" alt="${escapeHtml(me.name)}" />` : initial;

    const listEl = $('#profile-posts-list');
    if (!myPosts.length) {
      listEl.innerHTML = `<div class="card"><p class="muted-sm">You haven't shared any posts yet. Tap the + tab below to publish your first post.</p></div>`;
      return;
    }

    listEl.innerHTML = myPosts.map((post) => `
      <div class="card post-card">
        <p class="post-caption">${formatCaption(post.caption)}</p>
        ${post.image ? `<img class="post-image" src="${escapeHtml(post.image)}" alt="Post image" />` : ''}
        <p class="muted-sm">${timeAgo(post.createdAt)} · ${post.likes.length} likes · ${post.comments.length} comments</p>
      </div>
    `).join('');
  }

  function renderAll() {
    if (!state.currentUser) return;
    renderFeed();
    renderPeople();
    renderCreate();
    renderActivity();
    renderProfile();
  }

  function bindEvents() {
    $('#btn-enter-auth').addEventListener('click', () => showScreen('auth'));

    $('#toggle-password-btn').addEventListener('click', () => {
      const pwdInput = $('#auth-password');
      const isHidden = pwdInput.type === 'password';
      pwdInput.type = isHidden ? 'text' : 'password';
      $('#icon-eye-open').classList.toggle('hidden', isHidden);
      $('#icon-eye-closed').classList.toggle('hidden', !isHidden);
      $('#toggle-password-btn').setAttribute('aria-label', isHidden ? 'Hide password' : 'Show password');
    });
$$('[data-auth-mode]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.authMode = btn.dataset.authMode;
        $$('[data-auth-mode]').forEach((b) => b.classList.toggle('active', b === btn));
        const isSignup = state.authMode === 'signup';
        $('#auth-name-group').classList.toggle('hidden', !isSignup);
        $('#auth-country-group').classList.toggle('hidden', !isSignup);
        $('#auth-submit-btn').textContent = isSignup ? 'Create Xcroll Account' : 'Sign In';
        $('#auth-error').classList.add('hidden');
      });
    });

    $('#auth-form').addEventListener('submit', async (e) => {
      e.preventDefault();
      const errEl = $('#auth-error');
      errEl.classList.add('hidden');
      try {
        const email = $('#auth-email').value;
        const password = $('#auth-password').value;
        if (state.authMode === 'signup') {
          const name = $('#auth-name').value;
          const country = $('#auth-country').value;
          if (!name.trim()) throw new Error('Please enter your name.');
          await api.signUp({ name, email, password, country });
        } else {
          await api.signIn({ email, password });
        }
        await refreshData();
        showScreen('main');
        switchTab('feed');
        showToast(`Welcome back, ${state.currentUser.name}`);
      } catch (err) {
        errEl.textContent = err.message;
        errEl.classList.remove('hidden');
      }
    });

    $$('.nav-item').forEach((btn) => btn.addEventListener('click', () => switchTab(btn.dataset.tab)));

    $$('[data-feed-mode]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.feedMode = btn.dataset.feedMode;
        $$('[data-feed-mode]').forEach((b) => b.classList.toggle('active', b === btn));
        renderFeed();
      });
    });

    $('#feed-search').addEventListener('input', (e) => {
      state.searchQuery = e.target.value;
      renderFeed();
    });

    $('#hashtag-bar').addEventListener('click', (e) => {
      const chip = e.target.closest('[data-tag]');
      if (!chip) return;
      state.activeHashtag = chip.dataset.tag;
      renderFeed();
    });

    $('#feed-list').addEventListener('click', async (e) => {
      const likeBtn = e.target.closest('[data-action="like"]');
      if (!likeBtn) return;
      const postId = likeBtn.closest('[data-post-id]').dataset.postId;
      await api.toggleLike(postId, state.currentUser.id);
      await refreshData();
      renderAll();
    });

    $('#feed-list').addEventListener('submit', async (e) => {
      const form = e.target.closest('[data-action="add-comment"]');
      if (!form) return;
      e.preventDefault();
      const postId = form.closest('[data-post-id]').dataset.postId;
      const input = form.querySelector('input[name="commentText"]');
      if (!input.value.trim()) return;
      await api.addComment(postId, state.currentUser.id, input.value);
      await refreshData();
      renderAll();
      showToast('Comment added');
    });

    $('#people-list').addEventListener('click', async (e) => {
      const btn = e.target.closest('[data-follow-user]');
      if (!btn) return;
      await api.toggleFollow(state.currentUser.id, btn.dataset.followUser);
      await refreshData();
      renderAll();
    });

    $('#trigger-photo-btn').addEventListener('click', () => $('#post-photo-input').click());

    $('#post-photo-input').addEventListener('change', async (e) => {
      const file = e.target.files?.[0];
      if (!file) return;
      state.pendingPostImage = await fileToDataUrl(file);
      $('#post-photo-preview').src = state.pendingPostImage;
      $('#photo-placeholder').classList.add('hidden');
      $('#photo-preview-wrap').classList.remove('hidden');
    });

    $('#remove-photo-btn').addEventListener('click', (e) => {
      e.preventDefault();
      e.stopPropagation();
      state.pendingPostImage = '';
      $('#post-photo-input').value = '';
      $('#photo-preview-wrap').classList.add('hidden');
      $('#photo-placeholder').classList.remove('hidden');
    });

    $('#create-post-form').addEventListener('submit', async (e) => {
      e.preventDefault();
      const caption = $('#post-caption').value;
      if (!caption.trim()) return;
      await api.createPost({ authorId: state.currentUser.id, caption, image: state.pendingPostImage });
      $('#post-caption').value = '';
      state.pendingPostImage = '';
      $('#post-photo-input').value = '';
      $('#photo-preview-wrap').classList.add('hidden');
      $('#photo-placeholder').classList.remove('hidden');
      await refreshData();
      switchTab('feed');
      showToast('Published to Xcroll');
    });

    $('#activity-filters').addEventListener('click', (e) => {
      const pill = e.target.closest('[data-activity-filter]');
      if (!pill) return;
      state.activityFilter = pill.dataset.activityFilter;
      $$('#activity-filters .pill-btn').forEach((p) => p.classList.toggle('active', p === pill));
      renderActivity();
    });

    $('#profile-avatar-input').addEventListener('change', async (e) => {
      const file = e.target.files?.[0];
      if (!file) return;
      const dataUrl = await fileToDataUrl(file);
      await api.updateProfile(state.currentUser.id, { avatar: dataUrl });
      await refreshData();
      renderAll();
      showToast('Profile photo updated');
    });

    const openEditModal = () => {
      const me = state.currentUser;
      $('#edit-name').value = me.name || '';
      $('#edit-bio').value = me.bio || '';
      $('#edit-country').value = me.country || '';
      $('#edit-interests').value = me.interests || '';
      $('#edit-profile-modal').classList.remove('hidden');
    };

    $('#btn-edit-profile').addEventListener('click', openEditModal);
    $$('[data-open-edit]').forEach((card) => card.addEventListener('click', openEditModal));
    $('#close-edit-modal').addEventListener('click', () => $('#edit-profile-modal').classList.add('hidden'));

    $('#edit-profile-form').addEventListener('submit', async (e) => {
      e.preventDefault();
      await api.updateProfile(state.currentUser.id, {
        name: $('#edit-name').value.trim(),
        bio: $('#edit-bio').value.trim(),
        country: $('#edit-country').value.trim(),
        interests: $('#edit-interests').value.trim()
      });
      $('#edit-profile-modal').classList.add('hidden');
      await refreshData();
      renderAll();
      showToast('Profile saved');
    });

    $('#btn-signout').addEventListener('click', () => {
      api.signOut();
      state.currentUser = null;
      showScreen('auth');
      showToast('Signed out');
    });
  }

  async function init() {
    bindEvents();
    const existingUser = await api.getCurrentUser();
    if (existingUser) {
      await refreshData();
      showScreen('main');
      renderAll();
} else {
      showScreen('splash');
    }
  }

  init();
})();

/* ROCK_SOLID_NAV_HANDLER */
document.addEventListener('click', (event) => {
  const navBtn = event.target.closest('.floating-nav .nav-item[data-tab]');
  if (!navBtn) return;
  const tabName = navBtn.dataset.tab;
  if (!tabName) return;

  document.querySelectorAll('.tab-view').forEach((view) => {
    view.classList.toggle('active', view.id === 'tab-' + tabName);
  });

  document.querySelectorAll('.floating-nav .nav-item[data-tab]').forEach((btn) => {
    btn.classList.toggle('active', btn.dataset.tab === tabName);
  });

  window.scrollTo({ top: 0, behavior: 'instant' });
});



/* XCROLL_SIGNATURE_V3 */
(function initXcrollSignature() {
  const fileInput = document.getElementById('post-photo-input');
  const removeBtn = document.getElementById('remove-photo-btn');
  const previewWrap = document.getElementById('photo-preview-wrap');
  const placeholder = document.getElementById('photo-placeholder');
  const previewImg = document.getElementById('post-photo-preview');
  const previewVideo = document.getElementById('post-video-preview');
  const form = document.getElementById('create-post-form');
  const captionInput = document.getElementById('post-caption');
  const feedList = document.getElementById('feed-list');
  const filterBar = document.getElementById('media-filter-pills');

  let selectedMediaDataUrl = '';
  let selectedMediaType = '';
  let activeMediaFilter = 'all';

  function resetPreview() {
    selectedMediaDataUrl = '';
    selectedMediaType = '';
    if (fileInput) fileInput.value = '';
    if (previewImg) {
      previewImg.src = '';
      previewImg.classList.add('hidden');
    }
    if (previewVideo) {
      previewVideo.pause();
      previewVideo.removeAttribute('src');
      previewVideo.classList.add('hidden');
    }
    if (previewWrap) previewWrap.classList.add('hidden');
    if (placeholder) placeholder.classList.remove('hidden');
  }

  if (fileInput) {
    fileInput.addEventListener('change', (e) => {
      const file = e.target.files && e.target.files[0];
      if (!file) return;
      selectedMediaType = file.type || '';
      const isVideo = selectedMediaType.startsWith('video/');
      const reader = new FileReader();
      reader.onload = () => {
        selectedMediaDataUrl = String(reader.result || '');
        if (placeholder) placeholder.classList.add('hidden');
        if (previewWrap) previewWrap.classList.remove('hidden');
        if (isVideo) {
          if (previewImg) previewImg.classList.add('hidden');
          if (previewVideo) {
            previewVideo.src = selectedMediaDataUrl;
            previewVideo.classList.remove('hidden');
          }
        } else {
          if (previewVideo) previewVideo.classList.add('hidden');
          if (previewImg) {
            previewImg.src = selectedMediaDataUrl;
            previewImg.classList.remove('hidden');
          }
        }
      };
      reader.readAsDataURL(file);
    });
  }

  if (removeBtn) {
    removeBtn.addEventListener('click', (e) => {
      e.preventDefault();
      e.stopPropagation();
      resetPreview();
    });
  }

  function isVideoPost(post) {
    if (!post) return false;
    if (post.mediaType && post.mediaType.startsWith('video/')) return true;
    return typeof post.photo === 'string' && post.photo.startsWith('data:video/');
  }

  function renderMediaStage(post) {
    const mediaSrc = post.photo || '';
    if (!mediaSrc) return '';
    if (isVideoPost(post)) {
      return `<div class="video-stage">
        <span class="video-badge">Video</span>
        <video src="${mediaSrc}" controls playsinline loop preload="metadata"></video>
      </div>`;
    }
    return `<div class="video-stage">
      <span class="video-badge">Photo</span>
      <img src="${mediaSrc}" alt="Community photo" />
    </div>`;
  }

  function applyMediaFilterToCards() {
    if (!feedList) return;
    const posts = Array.isArray(window.state && window.state.posts) ? window.state.posts : null;
    const cards = Array.from(feedList.querySelectorAll('.post-card'));
    cards.forEach((card, idx) => {
      const post = posts ? posts[idx] : null;
      if (post && !card.querySelector('.video-stage')) {
        const existingImg = card.querySelector('img.post-image');
        const stageHtml = renderMediaStage(post);
        if (stageHtml) {
          if (existingImg) existingImg.remove();
          const actions = card.querySelector('.post-actions');
          if (actions) actions.insertAdjacentHTML('beforebegin', stageHtml);
        }
      }

      if (!post || activeMediaFilter === 'all') {
        card.classList.remove('hidden');
        return;
      }
      const hasVideo = isVideoPost(post);
      const hasPhoto = Boolean(post.photo) && !hasVideo;
      if (activeMediaFilter === 'video') {
        card.classList.toggle('hidden', !hasVideo);
      } else if (activeMediaFilter === 'photo') {
        card.classList.toggle('hidden', !hasPhoto);
      }
    });
  }

  if (filterBar) {
    filterBar.addEventListener('click', (e) => {
      const pill = e.target.closest('.media-pill[data-media-filter]');
      if (!pill) return;
      activeMediaFilter = pill.dataset.mediaFilter;
      filterBar.querySelectorAll('.media-pill').forEach((btn) => {
        btn.classList.toggle('active', btn === pill);
      });
      applyMediaFilterToCards();
    });
  }

  if (form) {
    form.addEventListener('submit', () => {
      const capVal = captionInput ? captionInput.value.trim() : '';
      if (!capVal && !selectedMediaDataUrl) return;
      if (window.state && Array.isArray(window.state.posts)) {
        setTimeout(() => {
          if (window.state.posts[0] && selectedMediaDataUrl) {
            window.state.posts[0].photo = selectedMediaDataUrl;
            window.state.posts[0].mediaType = selectedMediaType;
          }
          applyMediaFilterToCards();
          resetPreview();
        }, 50);
      }
    }, true);
  }

  const observer = new MutationObserver(() => applyMediaFilterToCards());
  if (feedList) {
    observer.observe(feedList, { childList: true, subtree: true });
  }
  setTimeout(applyMediaFilterToCards, 150);
})();
