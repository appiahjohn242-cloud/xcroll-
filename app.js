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


/* XCROLL_MONETIZED_COMMUNITY_V1 */
(function initXcrollApp() {
  const splashEl = document.getElementById('screen-splash');
  const authEl = document.getElementById('screen-auth');
  const mainEl = document.getElementById('app-main');
  const authForm = document.getElementById('auth-form');
  const emailInput = document.getElementById('auth-email');
  const passwordInput = document.getElementById('auth-password');
  const nameInput = document.getElementById('auth-name');
  const countryInput = document.getElementById('auth-country');
  const errorEl = document.getElementById('auth-error');

  if (emailInput) emailInput.value = '';
  if (passwordInput) passwordInput.value = '';

  const DEMO_POSTS = [
    {
      id: 'p1',
      author: 'Amara Okafor',
      handle: 'amara',
      country: 'Nigeria',
      timeAgo: '24m ago',
      caption: 'Golden hour street rhythm in Lagos — why slow mornings still win. #community #travel',
      mediaUrl: '',
      mediaType: '',
      monetized: true,
      views: 142,
      likes: 19,
      comments: []
    },
    {
      id: 'p2',
      author: 'Kenji Takahashi',
      handle: 'kenji',
      country: 'Japan',
      timeAgo: '1h ago',
      caption: 'Quiet rain outside a small neighborhood studio. Sharing the calm before editing. #minimal #creator',
      mediaUrl: '',
      mediaType: '',
      monetized: true,
      views: 96,
      likes: 14,
      comments: []
    }
  ];

  const appState = {
    currentUser: null,
    posts: DEMO_POSTS.slice(),
    activeFeedTab: 'for-you',
    activeMediaFilter: 'all',
    activeHashtag: 'all',
    searchQuery: '',
    followingHandles: new Set()
  };

  window.xcrollState = appState;

  function deriveNameFromEmail(email) {
    const local = String(email || '').split('@')[0] || 'Creator';
    const cleaned = local.replace(/[._-]+/g, ' ').trim();
    if (!cleaned) return 'Creator';
    return cleaned.replace(/w/g, (c) => c.toUpperCase());
  }

  function showToast(msg) {
    const toast = document.getElementById('toast');
    if (!toast) return;
    toast.textContent = msg;
    toast.classList.remove('hidden');
    clearTimeout(window.__xcrollToastTimer);
    window.__xcrollToastTimer = setTimeout(() => toast.classList.add('hidden'), 2400);
  }

  function showAuthScreen() {
    if (splashEl) splashEl.classList.remove('active');
    if (mainEl) mainEl.classList.add('hidden');
    if (authEl) authEl.classList.add('active');
  }

  function syncProfileUI() {
    const user = appState.currentUser;
    if (!user) return;

    const pName = document.getElementById('profile-name');
    const pEmail = document.getElementById('profile-email');
    const pCountry = document.getElementById('profile-country');
    const pAvatar = document.getElementById('profile-avatar-display');
    const cAvatar = document.getElementById('composer-avatar');
    const statFollowing = document.getElementById('stat-following');
    const statPosts = document.getElementById('stat-posts');

    if (pName) pName.textContent = user.name;
    if (pEmail) pEmail.textContent = user.email;
    if (pCountry) pCountry.textContent = user.country || 'Not added';
    if (pAvatar && !pAvatar.querySelector('img')) {
      pAvatar.textContent = user.name.charAt(0).toUpperCase();
    }
    if (cAvatar && !cAvatar.querySelector('img')) {
      cAvatar.textContent = user.name.charAt(0).toUpperCase();
    }
    if (statFollowing) statFollowing.textContent = String(appState.followingHandles.size);

    const myPosts = appState.posts.filter((p) => p.handle === user.handle);
    if (statPosts) statPosts.textContent = String(myPosts.length);

    renderCreatorEarningsCard(myPosts);
    renderProfilePosts(myPosts);
  }

  function renderCreatorEarningsCard(myPosts) {
    const profileTab = document.getElementById('tab-profile');
    if (!profileTab) return;

    const monetizedCount = myPosts.filter((p) => p.monetized).length;
    const totalViews = myPosts.reduce((sum, p) => sum + (Number(p.views) || 0), 0);
    // Conservative illustrative creator estimate ($0.40 per 1,000 views after 50/50 split)
    const estEarnings = ((totalViews / 1000) * 0.4).toFixed(2);

    let card = document.getElementById('creator-earnings-card');
    if (!card) {
      card = document.createElement('div');
      card.id = 'creator-earnings-card';
      card.className = 'card creator-earn-card';
      const postsSection = document.getElementById('profile-posts-list');
      if (postsSection && postsSection.parentElement) {
        postsSection.parentElement.insertBefore(card, postsSection);
      } else {
        profileTab.appendChild(card);
      }
    }

    card.innerHTML = `
      <div class="creator-earn-top">
        <div>
          <strong>Creator Studio (50/50 Split)</strong>
          <p class="muted-sm">Monetize posts from Day 1 &amp; track view performance.</p>
        </div>
        <button type="button" id="open-earn-course-btn" class="btn-outline-pill">Earn Guide</button>
      </div>
      <div class="creator-earn-metrics">
        <div class="earn-metric-box">
          <strong>${monetizedCount}</strong>
          <span>Monetized</span>
        </div>
        <div class="earn-metric-box">
          <strong>${totalViews}</strong>
          <span>Post Views</span>
        </div>
        <div class="earn-metric-box">
          <strong>$${estEarnings}</strong>
          <span>Est. Share</span>
        </div>
      </div>
    `;
  }

  function renderProfilePosts(myPosts) {
    const container = document.getElementById('profile-posts-list');
    if (!container) return;
    if (!myPosts.length) {
      container.innerHTML = '<div class="card empty-card"><p class="muted-sm">No posts shared yet. Create a photo or clip and toggle Monetize to start.</p></div>';
      return;
    }
    container.innerHTML = myPosts.map((post) => {
      const mediaHtml = post.mediaUrl
        ? (post.mediaType && post.mediaType.startsWith('video/')
            ? `<div class="post-media-box"><video src="${post.mediaUrl}" controls playsinline loop preload="metadata"></video></div>`
            : `<div class="post-media-box"><img src="${post.mediaUrl}" alt="Post media" /></div>`)
        : '';
      return `
        <article class="card post-card">
          <p class="post-caption">${escapeHtml(post.caption)}</p>
          ${mediaHtml}
          <div class="post-meta-row muted-sm">
            <span>${post.timeAgo}</span>
            <span>·</span>
            <span>${post.views} views</span>
            ${post.monetized ? '<span>·</span><span class="badge-pill">Monetized 50/50</span>' : ''}
          </div>
        </article>
      `;
    }).join('');
  }

  function escapeHtml(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;');
  }

  function renderHashtagChips() {
    const bar = document.getElementById('hashtag-bar');
    if (!bar) return;
    const tags = ['all', 'community', 'travel', 'minimal', 'creator'];
    bar.innerHTML = tags.map((t) => `
      <button type="button" class="chip ${appState.activeHashtag === t ? 'active' : ''}" data-hashtag="${t}">
        ${t === 'all' ? 'All topics' : '#' + t}
      </button>
    `).join('');
  }

  function renderFeed() {
    const list = document.getElementById('feed-list');
    if (!list) return;

    const filtered = appState.posts.filter((post) => {
      if (appState.activeFeedTab === 'following' && !appState.followingHandles.has(post.handle)) {
        return false;
      }
      if (appState.activeMediaFilter === 'video') {
        if (!post.mediaType || !post.mediaType.startsWith('video/')) return false;
      } else if (appState.activeMediaFilter === 'photo') {
        if (!post.mediaUrl || (post.mediaType && post.mediaType.startsWith('video/'))) return false;
      }
      if (appState.activeHashtag !== 'all') {
        const tagText = '#' + appState.activeHashtag.toLowerCase();
        if (!post.caption.toLowerCase().includes(tagText)) return false;
      }
      if (appState.searchQuery) {
        const q = appState.searchQuery.toLowerCase();
        const hit = post.caption.toLowerCase().includes(q) || post.author.toLowerCase().includes(q);
        if (!hit) return false;
      }
      return true;
    });

    if (!filtered.length) {
      list.innerHTML = '<div class="card empty-card"><p class="muted-sm">No matching posts yet. Switch filters or publish a new post.</p></div>';
      return;
    }

    list.innerHTML = filtered.map((post) => {
      const isFollowing = appState.followingHandles.has(post.handle);
      const mediaHtml = post.mediaUrl
        ? (post.mediaType && post.mediaType.startsWith('video/')
            ? `<div class="post-media-box"><video src="${post.mediaUrl}" controls playsinline loop preload="metadata"></video></div>`
            : `<div class="post-media-box"><img src="${post.mediaUrl}" alt="Post media" /></div>`)
        : '';

      const adSlotHtml = post.monetized
        ? `<div class="xcroll-320x50-slot" data-ad-post="${post.id}">
            <span class="xcroll-320x50-badge">AD · 320×50</span>
            <span>Creator Monetized Slot (50/50 Share)</span>
          </div>`
        : '';

      return `
        <article class="card post-card" data-post-id="${post.id}">
          <div class="post-head">
            <div class="post-author-wrap">
              <div class="avatar-circle sm">${escapeHtml(post.author.charAt(0).toUpperCase())}</div>
              <div>
                <strong>${escapeHtml(post.author)}</strong>
                <div class="muted-sm">${escapeHtml(post.country || 'Global')} · ${escapeHtml(post.timeAgo)} · ${post.views} views</div>
              </div>
            </div>
            ${appState.currentUser && post.handle !== appState.currentUser.handle
              ? `<button type="button" class="btn-outline-pill ${isFollowing ? 'active' : ''}" data-follow-handle="${post.handle}">${isFollowing ? 'Following' : '+ Follow'}</button>`
              : (post.monetized ? '<span class="badge-pill">Monetized</span>' : '')}
          </div>
          <p class="post-caption">${escapeHtml(post.caption)}</p>
          ${mediaHtml}
          ${adSlotHtml}
          <div class="post-actions">
            <button type="button" class="action-btn" data-like-post="${post.id}">♥ <span>${post.likes}</span></button>
            <button type="button" class="action-btn" data-share-post="${post.id}">Share</button>
          </div>
        </article>
      `;
    }).join('');
  }

  function enterMainApp(userObj) {
    appState.currentUser = userObj;
    if (splashEl) splashEl.classList.remove('active');
    if (authEl) authEl.classList.remove('active');
    if (mainEl) mainEl.classList.remove('hidden');

    document.querySelectorAll('.tab-view').forEach((v) => v.classList.toggle('active', v.id === 'tab-explore'));
    document.querySelectorAll('.floating-nav .nav-item[data-tab]').forEach((b) => b.classList.toggle('active', b.dataset.tab === 'explore'));

    renderHashtagChips();
    renderFeed();
    syncProfileUI();
  }

  // Auto-advance splash screen without requiring a button tap
  if (splashEl && splashEl.classList.contains('active')) {
    setTimeout(() => {
      if (splashEl.classList.contains('active')) {
        showAuthScreen();
      }
    }, 1000);
  }

  // Auth Sign In / Sign Up
  if (authForm) {
    authForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const email = emailInput ? emailInput.value.trim().toLowerCase() : '';
      const password = passwordInput ? passwordInput.value : '';
      const activeSeg = document.querySelector('#screen-auth .seg-btn.active');
      const isSignup = activeSeg && activeSeg.dataset.authMode === 'signup';
      const customName = nameInput ? nameInput.value.trim() : '';
      const country = countryInput ? countryInput.value.trim() : '';

      if (!email || !password) {
        if (errorEl) {
          errorEl.textContent = 'Please enter your email and password.';
          errorEl.classList.remove('hidden');
        }
        return;
      }

      if (errorEl) errorEl.classList.add('hidden');
      const finalName = customName || deriveNameFromEmail(email);
      const handle = finalName.toLowerCase().replace(/[^a-z0-9]/g, '') || 'member';

      enterMainApp({
        name: finalName,
        handle,
        email,
        country: country || 'Ghana'
      });
      showToast(isSignup ? 'Welcome to Xcroll! Start posting & earning.' : 'Signed in to Xcroll.');
    });
  }

  // Segmented toggle on Auth screen
  document.addEventListener('click', (e) => {
    const segBtn = e.target.closest('#screen-auth .seg-btn');
    if (segBtn) {
      document.querySelectorAll('#screen-auth .seg-btn').forEach((b) => b.classList.toggle('active', b === segBtn));
      const isSignup = segBtn.dataset.authMode === 'signup';
      const nameGroup = document.getElementById('auth-name-group');
      const countryGroup = document.getElementById('auth-country-group');
      const submitBtn = document.getElementById('auth-submit-btn');
      if (nameGroup) nameGroup.classList.toggle('hidden', !isSignup);
      if (countryGroup) countryGroup.classList.toggle('hidden', !isSignup);
      if (submitBtn) submitBtn.textContent = isSignup ? 'Create Account' : 'Sign In';
      return;
    }

    // Feed For You / Following toggle
    const feedTabBtn = e.target.closest('.feed-tab-btn[data-feed-tab]');
    if (feedTabBtn) {
      appState.activeFeedTab = feedTabBtn.dataset.feedTab;
      document.querySelectorAll('.feed-tab-btn').forEach((b) => b.classList.toggle('active', b === feedTabBtn));
      renderFeed();
      return;
    }

    // Media filter pills
    const mediaPill = e.target.closest('.media-pill[data-media-filter]');
    if (mediaPill) {
      appState.activeMediaFilter = mediaPill.dataset.mediaFilter;
      document.querySelectorAll('.media-pill').forEach((b) => b.classList.toggle('active', b === mediaPill));
      renderFeed();
      return;
    }

    // Hashtag chips
    const chipBtn = e.target.closest('#hashtag-bar .chip[data-hashtag]');
    if (chipBtn) {
      appState.activeHashtag = chipBtn.dataset.hashtag;
      renderHashtagChips();
      renderFeed();
      return;
    }

    // Follow button
    const followBtn = e.target.closest('[data-follow-handle]');
    if (followBtn) {
      const h = followBtn.dataset.followHandle;
      if (appState.followingHandles.has(h)) {
        appState.followingHandles.delete(h);
      } else {
        appState.followingHandles.add(h);
      }
      renderFeed();
      syncProfileUI();
      return;
    }

    // Like button
    const likeBtn = e.target.closest('[data-like-post]');
    if (likeBtn) {
      const id = likeBtn.dataset.likePost;
      const post = appState.posts.find((p) => p.id === id);
      if (post) {
        post.likes += 1;
        renderFeed();
      }
      return;
    }

    // Share button (increments view count as a simulated share/visit)
    const shareBtn = e.target.closest('[data-share-post]');
    if (shareBtn) {
      const id = shareBtn.dataset.sharePost;
      const post = appState.posts.find((p) => p.id === id);
      if (post) {
        post.views += 1;
        renderFeed();
        syncProfileUI();
        showToast('Post link ready to share — views count toward creator share.');
      }
      return;
    }

    // Open Earn Guide modal
    if (e.target.closest('#open-earn-course-btn')) {
      const modal = document.getElementById('earn-course-modal');
      if (modal) modal.classList.remove('hidden');
      return;
    }

    // Close Earn Guide modal
    if (e.target.id === 'close-earn-course' || e.target.id === 'earn-course-modal') {
      const modal = document.getElementById('earn-course-modal');
      if (modal) modal.classList.add('hidden');
      return;
    }

    // Bottom navigation switching
    const navBtn = e.target.closest('.floating-nav .nav-item[data-tab]');
    if (navBtn) {
      const tabName = navBtn.dataset.tab;
      document.querySelectorAll('.tab-view').forEach((view) => view.classList.toggle('active', view.id === 'tab-' + tabName));
      document.querySelectorAll('.floating-nav .nav-item[data-tab]').forEach((btn) => btn.classList.toggle('active', btn === navBtn));
      window.scrollTo({ top: 0, behavior: 'instant' });
      syncProfileUI();
    }
  });

  // Search input
  const searchInput = document.getElementById('feed-search-input');
  if (searchInput) {
    searchInput.addEventListener('input', (e) => {
      appState.searchQuery = e.target.value.trim();
      renderFeed();
    });
  }

  // Composer media picker & post publish
  const fileInput = document.getElementById('post-photo-input');
  const triggerPhotoBtn = document.getElementById('trigger-photo-btn');
  const previewWrap = document.getElementById('photo-preview-wrap');
  const placeholder = document.getElementById('photo-placeholder');
  const previewImg = document.getElementById('post-photo-preview');
  const previewVideo = document.getElementById('post-video-preview');
  const removeMediaBtn = document.getElementById('remove-photo-btn');
  const createForm = document.getElementById('create-post-form');

  let pickedMediaUrl = '';
  let pickedMediaType = '';

  function clearComposerMedia() {
    pickedMediaUrl = '';
    pickedMediaType = '';
    if (fileInput) fileInput.value = '';
    if (previewImg) { previewImg.src = ''; previewImg.classList.add('hidden'); }
    if (previewVideo) { previewVideo.pause(); previewVideo.removeAttribute('src'); previewVideo.classList.add('hidden'); }
    if (previewWrap) previewWrap.classList.add('hidden');
    if (placeholder) placeholder.classList.remove('hidden');
  }

  if (triggerPhotoBtn && fileInput) {
    triggerPhotoBtn.addEventListener('click', () => fileInput.click());
  }

  if (fileInput) {
    fileInput.addEventListener('change', (e) => {
      const file = e.target.files && e.target.files[0];
      if (!file) return;
      pickedMediaType = file.type || '';
      const reader = new FileReader();
      reader.onload = () => {
        pickedMediaUrl = String(reader.result || '');
        if (placeholder) placeholder.classList.add('hidden');
        if (previewWrap) previewWrap.classList.remove('hidden');
        if (pickedMediaType.startsWith('video/')) {
          if (previewImg) previewImg.classList.add('hidden');
          if (previewVideo) { previewVideo.src = pickedMediaUrl; previewVideo.classList.remove('hidden'); }
        } else {
          if (previewVideo) previewVideo.classList.add('hidden');
          if (previewImg) { previewImg.src = pickedMediaUrl; previewImg.classList.remove('hidden'); }
        }
      };
      reader.readAsDataURL(file);
    });
  }

  if (removeMediaBtn) {
    removeMediaBtn.addEventListener('click', (e) => {
      e.preventDefault();
      e.stopPropagation();
      clearComposerMedia();
    });
  }

  if (createForm) {
    createForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const captionEl = document.getElementById('post-caption');
      const monetizeEl = document.getElementById('post-monetize-toggle');
      const caption = captionEl ? captionEl.value.trim() : '';
      if (!caption && !pickedMediaUrl) return;

      const user = appState.currentUser || {
        name: 'Creator',
        handle: 'creator',
        country: 'Ghana'
      };

      appState.posts.unshift({
        id: 'p_' + Date.now(),
        author: user.name,
        handle: user.handle,
        country: user.country,
        timeAgo: 'Just now',
        caption: caption || 'Shared a new moment on Xcroll.',
        mediaUrl: pickedMediaUrl,
        mediaType: pickedMediaType,
        monetized: Boolean(monetizeEl && monetizeEl.checked),
        views: 1,
        likes: 0,
        comments: []
      });

      if (captionEl) captionEl.value = '';
      if (monetizeEl) monetizeEl.checked = false;
      clearComposerMedia();

      document.querySelectorAll('.tab-view').forEach((v) => v.classList.toggle('active', v.id === 'tab-explore'));
      document.querySelectorAll('.floating-nav .nav-item[data-tab]').forEach((b) => b.classList.toggle('active', b.dataset.tab === 'explore'));

      renderFeed();
      syncProfileUI();
      showToast('Published to Xcroll!');
    });
  }
})();
