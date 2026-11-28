(function initXcrollStep1() {
  const SESSION_KEY = 'xcroll_session_v1';
  try { localStorage.removeItem(SESSION_KEY); } catch (_) {}

  const splash = document.getElementById('screen-splash');
  const auth = document.getElementById('screen-auth');
  const main = document.getElementById('app-main');
  const form = document.getElementById('auth-form');
  const emailEl = document.getElementById('auth-email');
  const passEl = document.getElementById('auth-password');
  const nameEl = document.getElementById('auth-name');
  const countryEl = document.getElementById('auth-country');
  const nameGroup = document.getElementById('auth-name-group');
  const countryGroup = document.getElementById('auth-country-group');
  const submitBtn = document.getElementById('auth-submit-btn');
  const errEl = document.getElementById('auth-error');

  if (emailEl) emailEl.value = '';
  if (passEl) passEl.value = '';

  function deriveName(email) {
    const part = String(email || '').split('@')[0] || 'Member';
    const clean = part.replace(/[._-]+/g, ' ').trim();
    return clean ? clean.replace(/\b\w/g, (m) => m.toUpperCase()) : 'Member';
  }

  function showError(msg) {
    if (!errEl) return;
    errEl.textContent = msg;
    errEl.classList.remove('hidden');
  }

  function clearError() {
    if (!errEl) return;
    errEl.textContent = '';
    errEl.classList.add('hidden');
  }

  function setAuthMode(mode) {
    const isSignup = mode === 'signup';
    document.querySelectorAll('#screen-auth .seg-btn').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.authMode === mode);
    });
    if (nameGroup) nameGroup.classList.toggle('hidden', !isSignup);
    if (countryGroup) countryGroup.classList.toggle('hidden', !isSignup);
    if (submitBtn) submitBtn.textContent = isSignup ? 'Create Account' : 'Sign In';
    clearError();
  }

  function applyProfile(user) {
    const pName = document.getElementById('profile-name');
    const pEmail = document.getElementById('profile-email');
    const pCountry = document.getElementById('profile-country');
    const pAvatar = document.getElementById('profile-avatar-display');
    const cAvatar = document.getElementById('composer-avatar');

    if (pName) pName.textContent = user.name;
    if (pEmail) pEmail.textContent = user.email;
    if (pCountry) pCountry.textContent = user.country || 'Not added';
    if (pAvatar && !pAvatar.querySelector('img')) {
      pAvatar.textContent = user.name.charAt(0).toUpperCase();
    }
    if (cAvatar && !cAvatar.querySelector('img')) {
      cAvatar.textContent = user.name.charAt(0).toUpperCase();
    }
  }

  function showAuth() {
    if (splash) splash.classList.remove('active');
    if (main) main.classList.add('hidden');
    if (auth) auth.classList.add('active');
  }

  function enterApp(user) {
    if (splash) splash.classList.remove('active');
    if (auth) auth.classList.remove('active');
    if (main) main.classList.remove('hidden');

    const tabs = Array.from(document.querySelectorAll('.tab-view'));
    if (tabs.length && !tabs.some((t) => t.classList.contains('active'))) {
      tabs[0].classList.add('active');
    }

    const navItems = Array.from(document.querySelectorAll('.floating-nav .nav-item[data-tab]'));
    if (navItems.length && !navItems.some((n) => n.classList.contains('active'))) {
      navItems[0].classList.add('active');
    }

    applyProfile(user);
  }

  // Always show splash screen first (2.6s), then transition to Sign In / Sign Up
  if (splash) {
    splash.classList.add('active');
    if (auth) auth.classList.remove('active');
    if (main) main.classList.add('hidden');
    setTimeout(() => {
      if (splash.classList.contains('active')) showAuth();
    }, 2600);
  } else {
    showAuth();
  }

  document.addEventListener('click', (e) => {
    const eyeBtn = e.target.closest('[data-password-toggle="true"], #toggle-password, .toggle-password-btn, button[aria-label*="password" i], button[aria-label*="Password" i]');
    if (eyeBtn && passEl) {
      e.preventDefault();
      e.stopPropagation();
      const nextType = passEl.type === 'password' ? 'text' : 'password';
      passEl.type = nextType;
      eyeBtn.classList.toggle('active', nextType === 'text');
      return;
    }

    const seg = e.target.closest('#screen-auth .seg-btn[data-auth-mode]');
    if (seg) {
      e.preventDefault();
      setAuthMode(seg.dataset.authMode);
      return;
    }

    const logoutBtn = e.target.closest('#logout-btn, [data-action="logout"]');
    if (logoutBtn) {
      e.preventDefault();
      if (emailEl) emailEl.value = '';
      if (passEl) {
        passEl.value = '';
        passEl.type = 'password';
      }
      showAuth();
    }
  }, true);

  if (form) {
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      e.stopPropagation();

      const email = emailEl ? emailEl.value.trim().toLowerCase() : '';
      const pass = passEl ? passEl.value : '';
      const activeSeg = document.querySelector('#screen-auth .seg-btn.active');
      const isSignup = activeSeg && activeSeg.dataset.authMode === 'signup';
      const customName = nameEl ? nameEl.value.trim() : '';
      const country = countryEl ? countryEl.value.trim() : '';

      if (!email || !email.includes('@')) {
        showError('Please enter a valid email address.');
        return;
      }
      if (!pass || pass.length < 4) {
        showError('Please enter a password (at least 4 characters).');
        return;
      }
      if (isSignup && !customName) {
        showError('Please enter your full name to sign up.');
        return;
      }

      clearError();
      enterApp({
        email,
        name: isSignup ? customName : (customName || deriveName(email)),
        country: country || 'Ghana',
        mode: isSignup ? 'signup' : 'signin'
      });
    });
  }
})();

/* STEP2_CORE_APP */
(function initXcrollStep2Core() {
  const SAMPLE_PEOPLE = [
    { name: 'Amara Okafor', handle: 'amara', country: 'Nigeria', bio: 'Visual storyteller documenting West African architecture and street culture.', interests: ['Architecture', 'Culture', 'Photography'] },
    { name: 'Kenji Takahashi', handle: 'kenji', country: 'Japan', bio: 'Minimalist filmmaker and sound designer capturing quiet city moments.', interests: ['Film', 'Design', 'Travel'] },
    { name: 'Sofia Alvarez', handle: 'sofia', country: 'Colombia', bio: 'Coffee roaster, community builder, and weekend trail runner.', interests: ['Community', 'Wellness', 'Travel'] }
  ];

  const SAMPLE_POSTS = [
    {
      id: 'post_1',
      author: 'Amara Okafor',
      handle: 'amara',
      country: 'Nigeria',
      timeAgo: '25m ago',
      caption: 'Golden hour street rhythm in Lagos — why slow mornings still win. #community #travel',
      mediaUrl: '',
      mediaType: '',
      likes: 18,
      liked: false
    },
    {
      id: 'post_2',
      author: 'Kenji Takahashi',
      handle: 'kenji',
      country: 'Japan',
      timeAgo: '1h ago',
      caption: 'Quiet rain outside a small neighborhood studio. Sharing the calm before editing. #minimal #creator',
      mediaUrl: '',
      mediaType: '',
      likes: 12,
      liked: false
    }
  ];

  const coreState = {
    posts: SAMPLE_POSTS.slice(),
    following: new Set(['amara']),
    activeFeedTab: 'for-you',
    searchQuery: '',
    bio: '',
    interests: []
  };

  function esc(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;');
  }

  function getCurrentUser() {
    const pName = document.getElementById('profile-name');
    const pEmail = document.getElementById('profile-email');
    const pCountry = document.getElementById('profile-country');
    const name = (pName && pName.textContent.trim()) || 'Creator';
    const email = (pEmail && pEmail.textContent.trim()) || '';
    const country = (pCountry && pCountry.textContent.trim()) || 'Ghana';
    const handle = name.toLowerCase().replace(/[^a-z0-9]/g, '') || 'creator';
    return { name, email, country, handle };
  }

  function showToast(msg) {
    const toast = document.getElementById('toast');
    if (!toast) return;
    toast.textContent = msg;
    toast.classList.remove('hidden');
    clearTimeout(window.__xcrollToastTimer);
    window.__xcrollToastTimer = setTimeout(() => toast.classList.add('hidden'), 2200);
  }

  function switchTab(tabName) {
    document.querySelectorAll('.tab-view').forEach((view) => {
      view.classList.toggle('active', view.id === 'tab-' + tabName);
    });
    document.querySelectorAll('.floating-nav .nav-item[data-tab]').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.tab === tabName);
    });
    window.scrollTo({ top: 0, behavior: 'instant' });
    if (tabName === 'profile') renderProfile();
    if (tabName === 'people') renderPeople();
    if (tabName === 'explore') renderFeed();
  }

  function renderFeed() {
    const feedEl = document.getElementById('feed-list');
    if (!feedEl) return;
    const user = getCurrentUser();

    const visible = coreState.posts.filter((p) => {
      if (coreState.activeFeedTab === 'following' && !coreState.following.has(p.handle) && p.handle !== user.handle) {
        return false;
      }
      if (coreState.searchQuery) {
        const q = coreState.searchQuery.toLowerCase();
        if (!p.caption.toLowerCase().includes(q) && !p.author.toLowerCase().includes(q)) return false;
      }
      return true;
    });

    if (!visible.length) {
      feedEl.innerHTML = '<div class="card empty-card"><p class="muted-sm">No posts here yet. Share a moment in Create or switch to For You.</p></div>';
      return;
    }

    feedEl.innerHTML = visible.map((post) => {
      const isFollowing = coreState.following.has(post.handle);
      const mediaBlock = post.mediaUrl
        ? (post.mediaType && post.mediaType.startsWith('video/')
            ? `<div style="margin:10px 0;border-radius:14px;overflow:hidden;"><video src="${post.mediaUrl}" controls playsinline loop style="width:100%;max-height:360px;display:block;"></video></div>`
            : `<div style="margin:10px 0;border-radius:14px;overflow:hidden;"><img src="${post.mediaUrl}" alt="Post" style="width:100%;max-height:360px;object-fit:cover;display:block;" /></div>`)
        : '';

      return `
        <article class="card post-card">
          <div class="post-head">
            <div class="post-author-wrap">
              <div class="avatar-circle sm">${esc(post.author.charAt(0).toUpperCase())}</div>
              <div>
                <strong>${esc(post.author)}</strong>
                <div class="muted-sm">${esc(post.country)} · ${esc(post.timeAgo)}</div>
              </div>
            </div>
            ${post.handle !== user.handle
              ? `<button type="button" class="btn-outline-pill ${isFollowing ? 'active' : ''}" data-toggle-follow="${post.handle}">${isFollowing ? 'Following' : '+ Follow'}</button>`
              : '<span class="badge-pill">You</span>'}
          </div>
          <p class="post-caption">${esc(post.caption)}</p>
          ${mediaBlock}
          <div class="post-actions">
            <button type="button" class="action-btn" data-toggle-like="${post.id}">${post.liked ? '♥' : '♡'} <span>${post.likes}</span></button>
          </div>
        </article>
      `;
    }).join('');
  }

  function renderPeople() {
    const listEl = document.getElementById('people-list');
    if (!listEl) return;
    listEl.innerHTML = SAMPLE_PEOPLE.map((person) => {
      const isFollowing = coreState.following.has(person.handle);
      return `
        <article class="card person-card">
          <div class="person-top">
            <div class="person-id">
              <div class="avatar-circle">${esc(person.name.charAt(0))}</div>
              <div>
                <strong>${esc(person.name)}</strong>
                <div class="muted-sm">@${esc(person.handle)} · ${esc(person.country)}</div>
              </div>
            </div>
            <button type="button" class="btn-outline-pill ${isFollowing ? 'active' : ''}" data-toggle-follow="${person.handle}">
              ${isFollowing ? 'Following' : '+ Follow'}
            </button>
          </div>
          <p class="muted-sm" style="margin-top:8px;">${esc(person.bio)}</p>
        </article>
      `;
    }).join('');
  }

  function renderProfile() {
    const user = getCurrentUser();
    const myPosts = coreState.posts.filter((p) => p.handle === user.handle);

    const statFollowing = document.getElementById('stat-following');
    const statPosts = document.getElementById('stat-posts');
    const bioEl = document.getElementById('profile-bio');
    const interestsEl = document.getElementById('profile-interests');
    const postsList = document.getElementById('profile-posts-list');

    if (statFollowing) statFollowing.textContent = String(coreState.following.size);
    if (statPosts) statPosts.textContent = String(myPosts.length);
    if (bioEl) bioEl.textContent = coreState.bio || 'A bio is not available on this account yet.';
    if (interestsEl) interestsEl.textContent = coreState.interests.length ? coreState.interests.join(', ') : 'Not available';

    if (postsList) {
      if (!myPosts.length) {
        postsList.innerHTML = '<div class="card empty-card"><p class="muted-sm">No posts shared yet.</p></div>';
      } else {
        postsList.innerHTML = myPosts.map((post) => `
          <article class="card post-card">
            <p class="post-caption">${esc(post.caption)}</p>
            ${post.mediaUrl ? `<img src="${post.mediaUrl}" alt="Post" style="width:100%;max-height:320px;object-fit:cover;border-radius:12px;margin-top:8px;" />` : ''}
            <div class="muted-sm" style="margin-top:6px;">${esc(post.timeAgo)} · ${post.likes} likes</div>
          </article>
        `).join('');
      }
    }
  }

  // Global click delegation for navigation, follow, like, and Edit Profile
  document.addEventListener('click', (e) => {
    const navBtn = e.target.closest('.floating-nav .nav-item[data-tab]');
    if (navBtn) {
      e.preventDefault();
      switchTab(navBtn.dataset.tab);
      return;
    }

    const feedTab = e.target.closest('.feed-tab-btn[data-feed-tab]');
    if (feedTab) {
      coreState.activeFeedTab = feedTab.dataset.feedTab;
      document.querySelectorAll('.feed-tab-btn').forEach((b) => b.classList.toggle('active', b === feedTab));
      renderFeed();
      return;
    }

    const followBtn = e.target.closest('[data-toggle-follow]');
    if (followBtn) {
      const h = followBtn.dataset.toggleFollow;
      if (coreState.following.has(h)) coreState.following.delete(h);
      else coreState.following.add(h);
      renderFeed();
      renderPeople();
      renderProfile();
      return;
    }

    const likeBtn = e.target.closest('[data-toggle-like]');
    if (likeBtn) {
      const p = coreState.posts.find((item) => item.id === likeBtn.dataset.toggleLike);
      if (p) {
        p.liked = !p.liked;
        p.likes += p.liked ? 1 : -1;
        renderFeed();
      }
      return;
    }

    if (e.target.closest('#edit-profile-btn')) {
      const modal = document.getElementById('edit-profile-modal');
      const user = getCurrentUser();
      const nameInput = document.getElementById('edit-name');
      const bioInput = document.getElementById('edit-bio');
      const countryInput = document.getElementById('edit-country');
      const interestsInput = document.getElementById('edit-interests');
      if (nameInput) nameInput.value = user.name;
      if (bioInput) bioInput.value = coreState.bio;
      if (countryInput) countryInput.value = user.country === 'Not added' ? '' : user.country;
      if (interestsInput) interestsInput.value = coreState.interests.join(', ');
      if (modal) modal.classList.remove('hidden');
      return;
    }

    if (e.target.id === 'close-edit-modal' || e.target.id === 'edit-profile-modal') {
      const modal = document.getElementById('edit-profile-modal');
      if (modal) modal.classList.add('hidden');
    }
  });

  // Search input in Explore
  const searchEl = document.getElementById('feed-search-input');
  if (searchEl) {
    searchEl.addEventListener('input', (e) => {
      coreState.searchQuery = e.target.value.trim();
      renderFeed();
    });
  }

  // Save Edit Profile form
  const editForm = document.getElementById('edit-profile-form');
  if (editForm) {
    editForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const nameVal = (document.getElementById('edit-name')?.value || '').trim();
      const bioVal = (document.getElementById('edit-bio')?.value || '').trim();
      const countryVal = (document.getElementById('edit-country')?.value || '').trim();
      const interestsVal = (document.getElementById('edit-interests')?.value || '').trim();

      if (nameVal) {
        const pName = document.getElementById('profile-name');
        const pAvatar = document.getElementById('profile-avatar-display');
        const cAvatar = document.getElementById('composer-avatar');
        if (pName) pName.textContent = nameVal;
        if (pAvatar && !pAvatar.querySelector('img')) pAvatar.textContent = nameVal.charAt(0).toUpperCase();
        if (cAvatar && !cAvatar.querySelector('img')) cAvatar.textContent = nameVal.charAt(0).toUpperCase();
      }
      if (countryVal) {
        const pCountry = document.getElementById('profile-country');
        if (pCountry) pCountry.textContent = countryVal;
      }
      coreState.bio = bioVal;
      coreState.interests = interestsVal ? interestsVal.split(',').map((s) => s.trim()).filter(Boolean) : [];

      const modal = document.getElementById('edit-profile-modal');
      if (modal) modal.classList.add('hidden');
      renderProfile();
      showToast('Profile updated');
    });
  }

  // Create Post composer
  const fileInput = document.getElementById('post-photo-input');
  const triggerBtn = document.getElementById('trigger-photo-btn');
  const previewWrap = document.getElementById('photo-preview-wrap');
  const placeholder = document.getElementById('photo-placeholder');
  const previewImg = document.getElementById('post-photo-preview');
  const removeBtn = document.getElementById('remove-photo-btn');
  const createForm = document.getElementById('create-post-form');

  let pickedUrl = '';
  let pickedType = '';

  if (triggerBtn && fileInput) {
    triggerBtn.addEventListener('click', () => fileInput.click());
  }

  if (fileInput) {
    fileInput.addEventListener('change', (e) => {
      const file = e.target.files && e.target.files[0];
      if (!file) return;
      pickedType = file.type || '';
      const reader = new FileReader();
      reader.onload = () => {
        pickedUrl = String(reader.result || '');
        if (placeholder) placeholder.classList.add('hidden');
        if (previewWrap) previewWrap.classList.remove('hidden');
        if (previewImg) {
          previewImg.src = pickedUrl;
          previewImg.classList.remove('hidden');
        }
      };
      reader.readAsDataURL(file);
    });
  }

  if (removeBtn) {
    removeBtn.addEventListener('click', (e) => {
      e.preventDefault();
      pickedUrl = '';
      pickedType = '';
      if (fileInput) fileInput.value = '';
      if (previewImg) previewImg.src = '';
      if (previewWrap) previewWrap.classList.add('hidden');
      if (placeholder) placeholder.classList.remove('hidden');
    });
  }

  if (createForm) {
    createForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const captionEl = document.getElementById('post-caption');
      const caption = captionEl ? captionEl.value.trim() : '';
      if (!caption && !pickedUrl) return;

      const user = getCurrentUser();
      coreState.posts.unshift({
        id: 'post_' + Date.now(),
        author: user.name,
        handle: user.handle,
        country: user.country,
        timeAgo: 'Just now',
        caption: caption || 'Shared a new moment on Xcroll.',
        mediaUrl: pickedUrl,
        mediaType: pickedType,
        likes: 0,
        liked: false
      });

      if (captionEl) captionEl.value = '';
      pickedUrl = '';
      pickedType = '';
      if (fileInput) fileInput.value = '';
      if (previewImg) previewImg.src = '';
      if (previewWrap) previewWrap.classList.add('hidden');
      if (placeholder) placeholder.classList.remove('hidden');

      switchTab('explore');
      showToast('Post published');
    });
  }

  // Initial render
  renderFeed();
  renderPeople();
  renderProfile();
})();

/* STEP3_TOP_PROFILE_AND_MESSAGES */
(function initXcrollStep3TopProfileAndMessages() {
  const CHAT_STORE_KEY = 'xcroll_chat_threads_v1';

  const DEFAULT_THREADS = {
    amara: {
      handle: 'amara',
      name: 'Amara Okafor',
      country: 'Nigeria',
      messages: [
        { sender: 'them', text: 'Hey! Welcome to Xcroll — excited to see what you share.', time: '2m ago' }
      ]
    },
    kenji: {
      handle: 'kenji',
      name: 'Kenji Takahashi',
      country: 'Japan',
      messages: [
        { sender: 'them', text: 'Great connecting with you on the community feed!', time: '1h ago' }
      ]
    },
    sofia: {
      handle: 'sofia',
      name: 'Sofia Alvarez',
      country: 'Colombia',
      messages: []
    }
  };

  function loadThreads() {
    try {
      const raw = localStorage.getItem(CHAT_STORE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && typeof parsed === 'object') return Object.assign({}, DEFAULT_THREADS, parsed);
      }
    } catch (_) {}
    return JSON.parse(JSON.stringify(DEFAULT_THREADS));
  }

  function saveThreads(threads) {
    try {
      localStorage.setItem(CHAT_STORE_KEY, JSON.stringify(threads));
    } catch (_) {}
  }

  let threads = loadThreads();
  let activeHandle = null;

  function esc(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;');
  }

  function syncTopAvatarPill() {
    const pName = document.getElementById('profile-name');
    const name = (pName && pName.textContent.trim()) || 'Profile';
    const initialEl = document.getElementById('top-avatar-initial');
    const labelEl = document.getElementById('top-avatar-label');
    if (initialEl) initialEl.textContent = name.charAt(0).toUpperCase();
    if (labelEl) labelEl.textContent = name.split(' ')[0];
  }

  function setActiveView(tabName) {
    document.querySelectorAll('.tab-view').forEach((v) => {
      v.classList.toggle('active', v.id === 'tab-' + tabName);
    });
    document.querySelectorAll('.floating-nav .nav-item[data-tab]').forEach((b) => {
      b.classList.toggle('active', b.dataset.tab === tabName);
    });
    const topBtn = document.getElementById('top-profile-trigger');
    if (topBtn) topBtn.classList.toggle('active', tabName === 'profile');
    window.scrollTo({ top: 0, behavior: 'instant' });
  }

  function enhancePeopleCardsWithChat() {
    const peopleList = document.getElementById('people-list');
    if (!peopleList) return;
    peopleList.querySelectorAll('.person-card').forEach((card) => {
      if (card.querySelector('[data-open-thread]')) return;
      const followBtn = card.querySelector('[data-toggle-follow]');
      if (!followBtn) return;
      const handle = followBtn.dataset.toggleFollow;
      const nameEl = card.querySelector('strong');
      const name = nameEl ? nameEl.textContent.trim() : handle;

      const wrap = document.createElement('div');
      wrap.className = 'person-actions-row';
      followBtn.parentNode.insertBefore(wrap, followBtn);
      wrap.appendChild(followBtn);

      const chatBtn = document.createElement('button');
      chatBtn.type = 'button';
      chatBtn.className = 'btn-chat-icon';
      chatBtn.dataset.openThread = handle;
      chatBtn.dataset.peerName = name;
      chatBtn.title = 'Message ' + name;
      chatBtn.innerHTML = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"></path></svg>';
      wrap.appendChild(chatBtn);
    });
  }

  function renderInbox() {
    const inboxView = document.getElementById('messages-inbox-view');
    const threadView = document.getElementById('messages-thread-view');
    const listEl = document.getElementById('chat-threads-list');
    if (!listEl) return;

    if (inboxView) inboxView.classList.remove('hidden');
    if (threadView) threadView.classList.add('hidden');
    activeHandle = null;

    const allThreads = Object.values(threads);
    listEl.innerHTML = allThreads.map((t) => {
      const last = t.messages && t.messages.length ? t.messages[t.messages.length - 1] : null;
      const preview = last ? (last.sender === 'me' ? 'You: ' + last.text : last.text) : 'Tap to start a conversation';
      const time = last ? last.time : 'New';
      return `
        <article class="card thread-row-card" data-open-thread="${esc(t.handle)}" data-peer-name="${esc(t.name)}">
          <div class="thread-row-left">
            <div class="avatar-circle">${esc(t.name.charAt(0).toUpperCase())}</div>
            <div>
              <strong>${esc(t.name)}</strong>
              <div class="muted-sm thread-preview-text">${esc(preview)}</div>
            </div>
          </div>
          <span class="muted-sm">${esc(time)}</span>
        </article>
      `;
    }).join('');
  }

  function openThread(handle, peerName) {
    if (!threads[handle]) {
      threads[handle] = {
        handle,
        name: peerName || handle,
        country: 'Global',
        messages: []
      };
      saveThreads(threads);
    }

    activeHandle = handle;
    setActiveView('messages');

    const inboxView = document.getElementById('messages-inbox-view');
    const threadView = document.getElementById('messages-thread-view');
    const nameEl = document.getElementById('chat-active-name');
    const subEl = document.getElementById('chat-active-sub');
    const boxEl = document.getElementById('chat-messages-box');

    if (inboxView) inboxView.classList.add('hidden');
    if (threadView) threadView.classList.remove('hidden');
    if (nameEl) nameEl.textContent = threads[handle].name;
    if (subEl) subEl.textContent = '@' + handle + ' · ' + (threads[handle].country || 'Community');

    if (boxEl) {
      const msgs = threads[handle].messages || [];
      if (!msgs.length) {
        boxEl.innerHTML = '<p class="muted-sm" style="text-align:center;margin:auto 0;">Say hello to ' + esc(threads[handle].name) + '!</p>';
      } else {
        boxEl.innerHTML = msgs.map((m) => `
          <div class="chat-bubble ${m.sender === 'me' ? 'outgoing' : 'incoming'}">
            <div>${esc(m.text)}</div>
            <small>${esc(m.time || 'Just now')}</small>
          </div>
        `).join('');
        boxEl.scrollTop = boxEl.scrollHeight;
      }
    }
  }

  document.addEventListener('click', (e) => {
    if (e.target.closest('#top-profile-trigger')) {
      e.preventDefault();
      syncTopAvatarPill();
      setActiveView('profile');
      return;
    }

    const msgNav = e.target.closest('.floating-nav .nav-item[data-tab="messages"]');
    if (msgNav) {
      e.preventDefault();
      setActiveView('messages');
      renderInbox();
      return;
    }

    const threadTrigger = e.target.closest('[data-open-thread]');
    if (threadTrigger) {
      e.preventDefault();
      openThread(threadTrigger.dataset.openThread, threadTrigger.dataset.peerName);
      return;
    }

    if (e.target.closest('#chat-back-btn')) {
      e.preventDefault();
      renderInbox();
    }
  }, true);

  const chatForm = document.getElementById('chat-send-form');
  if (chatForm) {
    chatForm.addEventListener('submit', (e) => {
      e.preventDefault();
      if (!activeHandle) return;
      const input = document.getElementById('chat-message-input');
      const text = input ? input.value.trim() : '';
      if (!text) return;

      threads[activeHandle].messages.push({
        sender: 'me',
        text,
        time: 'Just now'
      });
      saveThreads(threads);
      if (input) input.value = '';
      openThread(activeHandle, threads[activeHandle].name);
    });
  }

  const peopleList = document.getElementById('people-list');
  if (peopleList) {
    const obs = new MutationObserver(() => enhancePeopleCardsWithChat());
    obs.observe(peopleList, { childList: true });
  }

  setInterval(syncTopAvatarPill, 800);
  setTimeout(() => {
    syncTopAvatarPill();
    enhancePeopleCardsWithChat();
    renderInbox();
  }, 150);
})();


/* GUARANTEED_SNAP_TOP_LEFT_AVATAR */
(function mountSnapAvatar() {
  function ensureAvatar() {
    const main = document.getElementById('app-main');
    if (!main) return;
    let bar = main.querySelector('.xcroll-top-bar');
    if (!bar) {
      bar = document.createElement('div');
      bar.className = 'xcroll-top-bar';
      main.insertBefore(bar, main.firstChild);
    }
    if (!document.getElementById('top-profile-trigger')) {
      const pName = document.getElementById('profile-name');
      const initial = ((pName && pName.textContent.trim()) || 'V').charAt(0).toUpperCase();
      bar.innerHTML = '<button type="button" id="top-profile-trigger" class="top-avatar-circle" aria-label="Open Profile">' + initial + '</button>';
    }
    const btn = document.getElementById('top-profile-trigger');
    const pName = document.getElementById('profile-name');
    if (btn && pName && pName.textContent.trim()) {
      btn.textContent = pName.textContent.trim().charAt(0).toUpperCase();
    }
  }
  ensureAvatar();
  setInterval(ensureAvatar, 600);
})();



/* XCROLL_ROUND_STORIES_JS */
(function initWhatsAppCreatorStatuses() {
  const CREATOR_STATUSES = [
    {
      handle: 'amara',
      name: 'Amara Okafor',
      country: 'Nigeria',
      timeAgo: '18m ago',
      mediaType: 'image',
      mediaUrl: 'https://images.unsplash.com/photo-1513635269975-59663e0ac1ad?auto=format&fit=crop&w=800&q=80',
      caption: 'Evening lights and street rhythm — sharing today’s photo status.'
    },
    {
      handle: 'kenji',
      name: 'Kenji Takahashi',
      country: 'Japan',
      timeAgo: '42m ago',
      mediaType: 'video',
      mediaUrl: 'https://interactive-examples.mdn.mozilla.net/media/cc0-videos/flower.mp4',
      caption: 'Short clip status from today’s outdoor walk.'
    },
    {
      handle: 'sofia',
      name: 'Sofia Alvarez',
      country: 'Colombia',
      timeAgo: '1h ago',
      mediaType: 'image',
      mediaUrl: 'https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?auto=format&fit=crop&w=800&q=80',
      caption: 'Morning pour-over & community notes before the day kicks off.'
    },
    {
      handle: 'kwame',
      name: 'Kwame Mensah',
      country: 'Ghana',
      timeAgo: '2h ago',
      mediaType: 'image',
      mediaUrl: 'https://images.unsplash.com/photo-1504674900247-0877df9cc836?auto=format&fit=crop&w=800&q=80',
      caption: 'Fresh table spread & weekend creator meetup updates.'
    },
    {
      handle: 'nadia',
      name: 'Nadia Benali',
      country: 'Morocco',
      timeAgo: '3h ago',
      mediaType: 'image',
      mediaUrl: 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=800&q=80',
      caption: 'Coastal breeze and color framing for this week’s visual log.'
    }
  ];

  let currentIndex = 0;

  function escS(str) {
    return String(str || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  }

  function ensureActiveTabHasContent() {
    const main = document.getElementById('app-main');
    if (!main || main.classList.contains('hidden')) return;
    const tabs = Array.from(main.querySelectorAll('.tab-view'));
    if (!tabs.length) return;
    let active = tabs.find((t) => t.classList.contains('active'));
    if (!active) {
      active = tabs[0];
      active.classList.add('active');
    }
    if (active.id === 'tab-explore') {
      const feed = document.getElementById('feed-list');
      if (feed && !feed.children.length && typeof window.renderFeed === 'function') {
        window.renderFeed();
      }
    }
  }

  function renderAllStoryStrips() {
    document.querySelectorAll('.round-stories-strip').forEach((strip) => {
      strip.innerHTML = CREATOR_STATUSES.map((item, idx) => `
        <button type="button" class="round-story-item" data-wa-story-idx="${idx}">
          <span class="round-story-ring">
            <span class="round-story-inner">${escS(item.name.charAt(0).toUpperCase())}</span>
          </span>
          <span class="round-story-name">${escS(item.name.split(' ')[0])}</span>
        </button>
      `).join('');
    });
  }

  function openStatusAt(idx) {
    currentIndex = ((idx % CREATOR_STATUSES.length) + CREATOR_STATUSES.length) % CREATOR_STATUSES.length;
    const item = CREATOR_STATUSES[currentIndex];
    const viewer = document.getElementById('wa-status-viewer');
    const av = document.getElementById('wa-status-avatar');
    const nm = document.getElementById('wa-status-name');
    const tm = document.getElementById('wa-status-time');
    const box = document.getElementById('wa-status-media-box');
    const cap = document.getElementById('wa-status-caption');

    if (av) av.textContent = item.name.charAt(0).toUpperCase();
    if (nm) nm.textContent = item.name;
    if (tm) tm.textContent = '@' + item.handle + ' · ' + item.country + ' · ' + item.timeAgo;
    if (cap) cap.textContent = item.caption;

    if (box) {
      if (item.mediaType === 'video') {
        box.innerHTML = `<video src="${escS(item.mediaUrl)}" controls autoplay playsinline loop></video>`;
      } else {
        box.innerHTML = `<img src="${escS(item.mediaUrl)}" alt="${escS(item.name)} status" />`;
      }
    }

    if (viewer) viewer.classList.remove('hidden');
  }

  function closeStatusViewer() {
    const viewer = document.getElementById('wa-status-viewer');
    const box = document.getElementById('wa-status-media-box');
    if (box) box.innerHTML = '';
    if (viewer) viewer.classList.add('hidden');
  }

  document.addEventListener('click', (e) => {
    const storyBtn = e.target.closest('.round-story-item[data-wa-story-idx]');
    if (storyBtn) {
      e.preventDefault();
      openStatusAt(Number(storyBtn.dataset.waStoryIdx));
      return;
    }

    if (e.target.id === 'wa-status-close' || e.target.id === 'wa-status-viewer') {
      closeStatusViewer();
      return;
    }

    if (e.target.id === 'wa-status-next') {
      openStatusAt(currentIndex + 1);
      return;
    }

    if (e.target.id === 'wa-status-follow') {
      const item = CREATOR_STATUSES[currentIndex];
      const followBtn = document.querySelector('[data-toggle-follow="' + item.handle + '"]');
      if (followBtn) followBtn.click();
      return;
    }

    if (e.target.id === 'wa-status-reply') {
      const item = CREATOR_STATUSES[currentIndex];
      closeStatusViewer();
      const chatBtn = document.querySelector('[data-open-thread="' + item.handle + '"]');
      if (chatBtn) {
        chatBtn.click();
      } else {
        const msgTab = document.querySelector('.floating-nav .nav-item[data-tab="messages"]');
        if (msgTab) msgTab.click();
      }
      return;
    }

    if (e.target.closest('.floating-nav .nav-item[data-tab]') || e.target.closest('#top-profile-trigger')) {
      setTimeout(ensureActiveTabHasContent, 50);
    }
  });

  renderAllStoryStrips();
  setInterval(() => {
    renderAllStoryStrips();
    ensureActiveTabHasContent();
  }, 500);
})();

/* XCROLL_MODERN_PROFILE_JS */
(function initModernProfileControls() {
  function setProfileSubtab(mode) {
    document.querySelectorAll('#tab-profile .profile-subtab').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.profileTab === mode);
    });
    const glance = document.getElementById('profile-glance-panel');
    const posts = document.getElementById('profile-posts-panel');

    if (mode === 'all') {
      if (glance) glance.classList.remove('hidden');
      if (posts) posts.classList.remove('hidden');
    } else if (mode === 'posts') {
      if (glance) glance.classList.add('hidden');
      if (posts) posts.classList.remove('hidden');
    } else if (mode === 'about') {
      if (glance) glance.classList.remove('hidden');
      if (posts) posts.classList.add('hidden');
    }
  }

  document.addEventListener('click', (e) => {
    const subtab = e.target.closest('#tab-profile .profile-subtab[data-profile-tab]');
    if (subtab) {
      setProfileSubtab(subtab.dataset.profileTab);
      return;
    }

    if (e.target.id === 'profile-cover-trigger' || e.target.id === 'glance-edit-link') {
      const editBtn = document.getElementById('edit-profile-btn');
      if (editBtn) editBtn.click();
      return;
    }

    if (e.target.id === 'profile-new-post-btn') {
      const createNav = document.querySelector('.floating-nav .nav-item[data-tab="create"]');
      if (createNav) createNav.click();
    }
  });
})();

/* XCROLL_PROFILE_MEDIA_JS */
(function initProfileMediaUploads() {
  const BANNER_KEY = 'xcroll_profile_banner_dataurl';
  const AVATAR_KEY = 'xcroll_profile_avatar_dataurl';

  function applyMediaState() {
    const bannerUrl = localStorage.getItem(BANNER_KEY) || '';
    const avatarUrl = localStorage.getItem(AVATAR_KEY) || '';

    const coverImg = document.getElementById('profile-cover-img');
    const sheetBannerImg = document.getElementById('sheet-banner-img');
    [coverImg, sheetBannerImg].forEach((img) => {
      if (!img) return;
      if (bannerUrl) {
        img.src = bannerUrl;
        img.classList.remove('hidden');
      } else {
        img.removeAttribute('src');
        img.classList.add('hidden');
      }
    });

    const avatarImg = document.getElementById('profile-avatar-img');
    const avatarLetter = document.getElementById('profile-avatar-display');
    const sheetAvatarImg = document.getElementById('sheet-avatar-img');
    const sheetAvatarLetter = document.getElementById('sheet-avatar-letter');
    const topTrigger = document.getElementById('top-profile-trigger');

    const nameEl = document.getElementById('profile-name');
    const initial = ((nameEl && nameEl.textContent && nameEl.textContent.trim().charAt(0)) || 'V').toUpperCase();

    if (avatarLetter) avatarLetter.textContent = initial;
    if (sheetAvatarLetter) sheetAvatarLetter.textContent = initial;

    if (avatarUrl) {
      if (avatarImg) {
        avatarImg.src = avatarUrl;
        avatarImg.classList.remove('hidden');
      }
      if (avatarLetter) avatarLetter.classList.add('hidden');
      if (sheetAvatarImg) {
        sheetAvatarImg.src = avatarUrl;
        sheetAvatarImg.classList.remove('hidden');
      }
      if (sheetAvatarLetter) sheetAvatarLetter.classList.add('hidden');
      if (topTrigger) {
        topTrigger.innerHTML = '<img src="' + avatarUrl + '" alt="Profile" style="width:100%;height:100%;object-fit:cover;border-radius:50%;display:block;" />';
      }
    } else {
      if (avatarImg) {
        avatarImg.removeAttribute('src');
        avatarImg.classList.add('hidden');
      }
      if (avatarLetter) avatarLetter.classList.remove('hidden');
      if (sheetAvatarImg) {
        sheetAvatarImg.removeAttribute('src');
        sheetAvatarImg.classList.add('hidden');
      }
      if (sheetAvatarLetter) sheetAvatarLetter.classList.remove('hidden');
      if (topTrigger && !topTrigger.querySelector('img')) {
        topTrigger.textContent = initial;
      }
    }
  }

  function readImageFile(file, storageKey) {
    if (!file || !file.type.startsWith('image/')) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        try {
          localStorage.setItem(storageKey, reader.result);
        } catch (_) {}
        applyMediaState();
      }
    };
    reader.readAsDataURL(file);
  }

  document.addEventListener('click', (e) => {
    if (e.target.id === 'profile-banner-upload-btn' || e.target.id === 'sheet-banner-btn') {
      const inp = document.getElementById('profile-banner-input');
      if (inp) inp.click();
      return;
    }

    if (e.target.id === 'profile-avatar-upload-btn' || e.target.id === 'sheet-avatar-btn') {
      const inp = document.getElementById('profile-avatar-input');
      if (inp) inp.click();
      return;
    }

    if (e.target.id === 'edit-profile-btn' || e.target.id === 'glance-edit-link' || e.target.id === 'profile-cover-trigger') {
      setTimeout(applyMediaState, 30);
    }
  });

  document.addEventListener('change', (e) => {
    if (e.target.id === 'profile-banner-input' && e.target.files && e.target.files[0]) {
      readImageFile(e.target.files[0], BANNER_KEY);
      e.target.value = '';
    }
    if (e.target.id === 'profile-avatar-input' && e.target.files && e.target.files[0]) {
      readImageFile(e.target.files[0], AVATAR_KEY);
      e.target.value = '';
    }
  });

  applyMediaState();
  setInterval(applyMediaState, 600);
})();

/* XCROLL_MENU_DASHBOARD_JS */
(function initProfileMenuAndDashboard() {
  function syncTopRightMenuVisibility() {
    const profileTab = document.getElementById('tab-profile');
    const menuBtn = document.getElementById('top-menu-trigger');
    if (!menuBtn || !profileTab) return;
    if (profileTab.classList.contains('active')) {
      menuBtn.classList.remove('hidden');
    } else {
      menuBtn.classList.add('hidden');
    }
  }

  function syncMenuAndDashboardData() {
    const nameEl = document.getElementById('profile-name');
    const menuName = document.getElementById('menu-profile-name');
    const menuAvatar = document.getElementById('menu-avatar-display');
    const avatarUrl = localStorage.getItem('xcroll_profile_avatar_dataurl') || '';
    const displayName = (nameEl && nameEl.textContent.trim()) || 'Member';

    if (menuName) menuName.textContent = displayName;
    if (menuAvatar) {
      if (avatarUrl) {
        menuAvatar.innerHTML = '<img src="' + avatarUrl + '" alt="Avatar" style="width:100%;height:100%;object-fit:cover;border-radius:50%;display:block;" />';
      } else {
        menuAvatar.textContent = displayName.charAt(0).toUpperCase();
      }
    }

    const followers = (document.getElementById('stat-followers') || {}).textContent || '0';
    const posts = (document.getElementById('stat-posts') || {}).textContent || '0';
    const dashFollowers = document.getElementById('dash-followers');
    const dashPosts = document.getElementById('dash-posts');
    if (dashFollowers) dashFollowers.textContent = followers;
    if (dashPosts) dashPosts.textContent = posts;
  }

  function openModal(id) {
    syncMenuAndDashboardData();
    const el = document.getElementById(id);
    if (el) el.classList.remove('hidden');
  }

  function closeModal(id) {
    const el = document.getElementById(id);
    if (el) el.classList.add('hidden');
  }

  function showToastMsg(msg) {
    const t = document.getElementById('toast');
    if (!t) return;
    t.textContent = msg;
    t.classList.remove('hidden');
    setTimeout(() => t.classList.add('hidden'), 2400);
  }

  document.addEventListener('click', (e) => {
    // Open top-right Menu on Profile
    if (e.target.closest('#top-menu-trigger')) {
      openModal('xcroll-menu-modal');
      return;
    }

    if (e.target.id === 'close-menu-modal' || e.target.id === 'xcroll-menu-modal') {
      closeModal('xcroll-menu-modal');
      return;
    }

    // Open Creator Dashboard from Profile button
    if (e.target.id === 'profile-dashboard-btn') {
      openModal('creator-dashboard-modal');
      return;
    }

    if (e.target.id === 'close-dashboard-modal' || e.target.id === 'creator-dashboard-modal') {
      closeModal('creator-dashboard-modal');
      return;
    }

    if (e.target.id === 'dash-create-post-btn') {
      closeModal('creator-dashboard-modal');
      const createNav = document.querySelector('.floating-nav .nav-item[data-tab="create"]');
      if (createNav) createNav.click();
      return;
    }

    // Menu actions
    if (e.target.closest('#menu-view-profile-row')) {
      closeModal('xcroll-menu-modal');
      return;
    }

    if (e.target.closest('#menu-switch-account-btn')) {
      closeModal('xcroll-menu-modal');
      const logoutBtn = document.getElementById('logout-btn');
      if (logoutBtn) logoutBtn.click();
      return;
    }

    if (e.target.closest('#menu-settings-quick')) {
      closeModal('xcroll-menu-modal');
      const editBtn = document.getElementById('edit-profile-btn');
      if (editBtn) editBtn.click();
      return;
    }

    const tile = e.target.closest('.menu-tile[data-menu-action]');
    if (tile) {
      const action = tile.dataset.menuAction;
      closeModal('xcroll-menu-modal');
      if (action === 'dashboard') {
        openModal('creator-dashboard-modal');
      } else if (action === 'messages') {
        const nav = document.querySelector('.floating-nav .nav-item[data-tab="messages"]');
        if (nav) nav.click();
      } else if (action === 'people') {
        const nav = document.querySelector('.floating-nav .nav-item[data-tab="people"]');
        if (nav) nav.click();
      } else if (action === 'edit-profile' || action === 'settings') {
        const editBtn = document.getElementById('edit-profile-btn');
        if (editBtn) editBtn.click();
      } else if (action === 'saved') {
        showToastMsg('Saved posts will appear here as you bookmark items.');
      }
      return;
    }

    setTimeout(syncTopRightMenuVisibility, 30);
  });

  syncTopRightMenuVisibility();
  setInterval(syncTopRightMenuVisibility, 350);
})();

/* XCROLL_PAYMENTS_AND_STUDIO_JS */
(function initPaymentsAndStudioControls() {
  const DEFAULT_MON_KEY = 'xcroll_default_post_monetization';

  function syncDefaultMonetizeToggle() {
    const sw = document.getElementById('default-monetize-switch');
    const postToggle = document.getElementById('post-monetize-toggle');
    const saved = localStorage.getItem(DEFAULT_MON_KEY);
    const enabled = saved === null ? true : saved === 'true';
    if (sw && document.activeElement !== sw) sw.checked = enabled;
    if (postToggle && postToggle.dataset.userTouched !== 'true') {
      postToggle.checked = enabled;
    }
  }

  function hydratePaymentsAndStudio() {
    const realEarnings =
      window.__XCROLL_EARNINGS__ ||
      (window.XCROLL_STATE && window.XCROLL_STATE.earnings) ||
      null;

    const availText =
      realEarnings && typeof realEarnings.available !== 'undefined'
        ? String(realEarnings.available)
        : '—';
    const lifeText =
      realEarnings && typeof realEarnings.lifetime !== 'undefined'
        ? String(realEarnings.lifetime)
        : '—';

    ['studio-earnings-available', 'payments-available-balance'].forEach((id) => {
      const el = document.getElementById(id);
      if (el) el.textContent = availText;
    });
    ['studio-earnings-lifetime', 'payments-lifetime-balance'].forEach((id) => {
      const el = document.getElementById(id);
      if (el) el.textContent = lifeText;
    });

    const methodEl = document.getElementById('payments-method-summary');
    if (methodEl) {
      const method = realEarnings && realEarnings.payoutMethod;
      methodEl.textContent = method ? String(method) : 'No payout method configured yet.';
    }

    const txEl = document.getElementById('payments-transactions-list');
    if (txEl) {
      const txList = realEarnings && Array.isArray(realEarnings.transactions) ? realEarnings.transactions : [];
      if (txList.length > 0) {
        txEl.innerHTML = txList
          .map((t) => '<div style="padding:6px 0;border-bottom:1px solid rgba(255,255,255,0.06);">' + String(t.label || t) + '</div>')
          .join('');
      } else {
        txEl.textContent = 'No transactions recorded yet.';
      }
    }

    // Mark monetized posts where enabled
    document.querySelectorAll('#feed-list .card, #profile-posts-list .card').forEach((card) => {
      if (card.querySelector('.post-monetized-pill')) return;
      const postToggle = document.getElementById('post-monetize-toggle');
      const isMonetized = card.dataset.monetized === 'true' || (!card.dataset.monetized && postToggle && postToggle.checked);
      if (isMonetized) {
        const head = card.querySelector('.post-head');
        if (head) {
          const pill = document.createElement('span');
          pill.className = 'post-monetized-pill';
          pill.textContent = 'Monetized';
          head.appendChild(pill);
        }
      }
    });
  }

  document.addEventListener('change', (e) => {
    if (e.target.id === 'post-monetize-toggle') {
      e.target.dataset.userTouched = 'true';
    }
    if (e.target.id === 'default-monetize-switch') {
      localStorage.setItem(DEFAULT_MON_KEY, String(e.target.checked));
      const postToggle = document.getElementById('post-monetize-toggle');
      if (postToggle && postToggle.dataset.userTouched !== 'true') {
        postToggle.checked = e.target.checked;
      }
    }
  });

  document.addEventListener('click', (e) => {
    if (e.target.id === 'open-earnings-payments-btn' || e.target.id === 'studio-open-payments-btn') {
      const dash = document.getElementById('creator-dashboard-modal');
      if (dash) dash.classList.add('hidden');
      const pay = document.getElementById('earnings-payments-modal');
      if (pay) {
        hydratePaymentsAndStudio();
        pay.classList.remove('hidden');
      }
      return;
    }

    if (e.target.id === 'close-payments-modal' || e.target.id === 'earnings-payments-modal') {
      const pay = document.getElementById('earnings-payments-modal');
      if (pay) pay.classList.add('hidden');
      return;
    }

    const tile = e.target.closest('.menu-tile[data-menu-action="earnings"]');
    if (tile) {
      const menuModal = document.getElementById('xcroll-menu-modal');
      if (menuModal) menuModal.classList.add('hidden');
      const pay = document.getElementById('earnings-payments-modal');
      if (pay) {
        hydratePaymentsAndStudio();
        pay.classList.remove('hidden');
      }
    }
  });

  document.addEventListener('submit', (e) => {
    if (e.target.id === 'withdrawal-request-form') {
      e.preventDefault();
      const input = document.getElementById('withdrawal-amount-input');
      const amt = input ? input.value.trim() : '';
      const toast = document.getElementById('toast');
      if (toast) {
        toast.textContent = amt
          ? 'Withdrawal request for ' + amt + ' requires backend payout verification.'
          : 'Enter a valid withdrawal amount first.';
        toast.classList.remove('hidden');
        setTimeout(() => toast.classList.add('hidden'), 2600);
      }
    }
  });

  syncDefaultMonetizeToggle();
  hydratePaymentsAndStudio();
  setInterval(() => {
    syncDefaultMonetizeToggle();
    hydratePaymentsAndStudio();
  }, 800);
})();

/* XCROLL_STUDIO_ISOLATION_JS */
(function initAuthorizedCreatorStudio() {
  function getAuthenticatedOwnerId() {
    const state = window.XCROLL_STATE || {};
    const user = state.currentUser || window.__XCROLL_CURRENT_USER__ || null;
    if (user && (user.id || user.uid || user.email)) {
      return String(user.id || user.uid || user.email);
    }
    const emailEl = document.getElementById('profile-email');
    const txt = (emailEl && emailEl.textContent) ? emailEl.textContent.trim() : '';
    return txt && txt !== 'you@example.com' ? txt : '';
  }

  function isAuthorizedForOwnStudio() {
    const ownerId = getAuthenticatedOwnerId();
    if (!ownerId) return false;
    const params = new URLSearchParams(window.location.search);
    const requestedOwner = params.get('creatorId') || params.get('userId') || params.get('u');
    if (requestedOwner) {
      const nameEl = document.getElementById('profile-name');
      const handle = ((nameEl && nameEl.textContent) || '').trim().toLowerCase().replace(/[^a-z0-9_]/g, '');
      if (requestedOwner !== ownerId && requestedOwner.toLowerCase() !== handle) {
        return false;
      }
    }
    return true;
  }

  function formatAmt(val, currency) {
    if (typeof val === 'number' && Number.isFinite(val)) {
      return (currency ? currency + ' ' : '') + val.toFixed(2);
    }
    if (typeof val === 'string' && val.trim()) {
      return val.trim();
    }
    return '—';
  }

  function hydrateStudioFromOwnerRecords() {
    const ownerId = getAuthenticatedOwnerId();
    const studioData =
      ownerId && window.__XCROLL_CREATOR_STUDIO__ && window.__XCROLL_CREATOR_STUDIO__[ownerId]
        ? window.__XCROLL_CREATOR_STUDIO__[ownerId]
        : (ownerId && window.XCROLL_STATE && window.XCROLL_STATE.earnings) || null;

    const curr = (studioData && studioData.currency) || '';
    const availEl = document.getElementById('studio-avail-balance');
    const lifeEl = document.getElementById('studio-lifetime-earnings');
    const dailyEl = document.getElementById('studio-daily-earnings');
    const periodEl = document.getElementById('studio-period-earnings');
    const periodLabelEl = document.getElementById('studio-period-label');
    const methodEl = document.getElementById('studio-payout-method-text');
    const contentListEl = document.getElementById('studio-content-earnings-list');
    const historyListEl = document.getElementById('studio-payment-history-list');

    if (availEl) availEl.textContent = formatAmt(studioData && studioData.available, curr);
    if (lifeEl) lifeEl.textContent = formatAmt(studioData && studioData.lifetime, curr);
    if (dailyEl) dailyEl.textContent = formatAmt(studioData && studioData.today, curr);

    if (periodEl) {
      const wk = studioData && studioData.weekly;
      const mo = studioData && studioData.monthly;
      if (typeof wk !== 'undefined' || typeof mo !== 'undefined') {
        periodEl.textContent = formatAmt(wk, curr) + ' / ' + formatAmt(mo, curr);
        if (periodLabelEl) periodLabelEl.textContent = 'Weekly / Monthly';
      } else {
        periodEl.textContent = '—';
      }
    }

    const savedMethod = ownerId ? localStorage.getItem('xcroll_payout_method_' + ownerId) : '';
    if (methodEl) {
      methodEl.textContent = savedMethod || (studioData && studioData.payoutMethod) || 'No payout method linked on this account.';
    }

    if (contentListEl) {
      const items = studioData && Array.isArray(studioData.contentPerformance) ? studioData.contentPerformance : [];
      contentListEl.innerHTML = items.length
        ? items.map((row) => '<div>' + String(row.title || row) + '</div>').join('')
        : 'No monetized post or reel earnings records yet.';
    }

    if (historyListEl) {
      const tx = studioData && Array.isArray(studioData.transactions) ? studioData.transactions : [];
      historyListEl.innerHTML = tx.length
        ? tx.map((row) => '<div>' + String(row.label || row) + '</div>').join('')
        : 'No payment or payout records yet.';
    }

    // Keep public profile handle synced in About tab
    const nameEl = document.getElementById('profile-name');
    const aboutHandle = document.getElementById('profile-about-handle');
    if (aboutHandle && nameEl) {
      const h = (nameEl.textContent || 'member').trim().toLowerCase().replace(/[^a-z0-9_]/g, '') || 'member';
      aboutHandle.textContent = '@' + h;
    }
  }

  function openCreatorStudioSafely() {
    const toast = document.getElementById('toast');
    if (!isAuthorizedForOwnStudio()) {
      if (toast) {
        toast.textContent = 'Creator Studio is restricted to the authenticated account owner.';
        toast.classList.remove('hidden');
        setTimeout(() => toast.classList.add('hidden'), 2600);
      }
      return;
    }
    hydrateStudioFromOwnerRecords();
    const modal = document.getElementById('creator-dashboard-modal');
    if (modal) modal.classList.remove('hidden');
  }

  document.addEventListener('click', (e) => {
    if (e.target.id === 'profile-dashboard-btn') {
      openCreatorStudioSafely();
      return;
    }

    const tile = e.target.closest('.menu-tile[data-menu-action="studio"], .menu-tile[data-menu-action="earnings"]');
    if (tile) {
      const menuModal = document.getElementById('xcroll-menu-modal');
      if (menuModal) menuModal.classList.add('hidden');
      openCreatorStudioSafely();
    }
  });

  document.addEventListener('submit', (e) => {
    if (e.target.id === 'studio-payout-method-form') {
      e.preventDefault();
      if (!isAuthorizedForOwnStudio()) return;
      const ownerId = getAuthenticatedOwnerId();
      const inp = document.getElementById('studio-payout-input');
      const val = inp ? inp.value.trim() : '';
      if (val && ownerId) {
        try {
          localStorage.setItem('xcroll_payout_method_' + ownerId, val);
        } catch (_) {}
        if (inp) inp.value = '';
        hydrateStudioFromOwnerRecords();
      }
    }
  });

  hydrateStudioFromOwnerRecords();
  setInterval(hydrateStudioFromOwnerRecords, 1000);
})();

/* XCROLL_SLIDEUP_MENU_ONLY_JS */
(function initRedesignedSlideUpMenu() {
  const ACCOUNTS_STORAGE_KEY = 'xcroll_saved_accounts_v1';

  function getMenuModal() {
    return document.getElementById('xcroll-menu-modal');
  }

  function getMenuSheet() {
    return document.getElementById('xmenu-sheet');
  }

  function syncMenuIdentityAndAccounts() {
    const nameEl = document.getElementById('profile-name');
    const emailEl = document.getElementById('profile-email');
    const menuNameEl = document.getElementById('menu-profile-name');
    const menuHandleEl = document.getElementById('menu-profile-handle');
    const menuAvatarEl = document.getElementById('menu-avatar-display');
    const avatarUrl = localStorage.getItem('xcroll_profile_avatar_dataurl') || '';

    const displayName = ((nameEl && nameEl.textContent) || 'Member').trim();
    const handle = '@' + (displayName.toLowerCase().replace(/[^a-z0-9_]/g, '') || 'member');
    const email = ((emailEl && emailEl.textContent) || '').trim();

    if (menuNameEl) menuNameEl.textContent = displayName;
    if (menuHandleEl) menuHandleEl.textContent = handle;
    if (menuAvatarEl) {
      if (avatarUrl) {
        menuAvatarEl.innerHTML = '<img src="' + avatarUrl + '" alt="' + displayName + '" style="width:100%;height:100%;object-fit:cover;display:block;" />';
      } else {
        menuAvatarEl.textContent = displayName.charAt(0).toUpperCase();
      }
    }

    // Track real signed-in accounts in localStorage for instant switching
    if (email && email !== 'you@example.com') {
      try {
        const list = JSON.parse(localStorage.getItem(ACCOUNTS_STORAGE_KEY) || '[]');
        const filtered = Array.isArray(list) ? list.filter((a) => a && a.email !== email) : [];
        filtered.unshift({ name: displayName, handle, email });
        localStorage.setItem(ACCOUNTS_STORAGE_KEY, JSON.stringify(filtered.slice(0, 4)));
      } catch (_) {}
    }

    const savedContainer = document.getElementById('xmenu-saved-accounts-list');
    if (savedContainer) {
      let accounts = [];
      try {
        accounts = JSON.parse(localStorage.getItem(ACCOUNTS_STORAGE_KEY) || '[]');
      } catch (_) {}
      const others = Array.isArray(accounts) ? accounts.filter((a) => a && a.email !== email) : [];
      savedContainer.innerHTML = others
        .map(
          (acc) =>
            '<button type="button" class="xmenu-saved-acct-row" data-switch-email="' +
            String(acc.email).replace(/"/g, '&quot;') +
            '"><span>' +
            String(acc.name || acc.email) +
            ' <small style="color:var(--text-muted);">(' +
            String(acc.handle || '') +
            ')</small></span><span style="color:var(--lavender);font-size:0.75rem;">Switch</span></button>'
        )
        .join('');
    }
  }

  function openSlideUpMenu() {
    const modal = getMenuModal();
    const sheet = getMenuSheet();
    if (!modal || !sheet) return;
    syncMenuIdentityAndAccounts();
    const confirmBox = document.getElementById('xmenu-logout-confirm');
    const logoutTrigger = document.getElementById('xmenu-logout-trigger');
    if (confirmBox) confirmBox.classList.add('hidden');
    if (logoutTrigger) logoutTrigger.classList.remove('hidden');

    sheet.style.transform = '';
    modal.classList.remove('hidden');
    document.body.classList.add('xmenu-scroll-locked');
    requestAnimationFrame(() => {
      modal.classList.add('is-open');
    });
  }

  function closeSlideUpMenu() {
    const modal = getMenuModal();
    const sheet = getMenuSheet();
    if (!modal) return;
    modal.classList.remove('is-open');
    document.body.classList.remove('xmenu-scroll-locked');
    setTimeout(() => {
      if (!modal.classList.contains('is-open')) {
        modal.classList.add('hidden');
        if (sheet) sheet.style.transform = '';
      }
    }, 260);
  }

  // Swipe-down dismissal on the menu sheet
  let touchStartY = 0;
  let touchDeltaY = 0;
  let draggingSheet = false;

  document.addEventListener(
    'touchstart',
    (e) => {
      const modal = getMenuModal();
      const sheet = getMenuSheet();
      const scrollBody = document.querySelector('#xcroll-menu-modal .xmenu-scroll-body');
      if (!modal || modal.classList.contains('hidden') || !sheet) return;
      if (!sheet.contains(e.target)) return;
      if (scrollBody && scrollBody.scrollTop > 0 && !e.target.closest('#xmenu-drag-zone')) return;

      touchStartY = e.touches[0].clientY;
      touchDeltaY = 0;
      draggingSheet = true;
      sheet.style.transition = 'none';
    },
    { passive: true }
  );

  document.addEventListener(
    'touchmove',
    (e) => {
      if (!draggingSheet) return;
      const sheet = getMenuSheet();
      if (!sheet) return;
      touchDeltaY = e.touches[0].clientY - touchStartY;
      if (touchDeltaY > 0) {
        sheet.style.transform = 'translateY(' + touchDeltaY + 'px)';
      }
    },
    { passive: true }
  );

  document.addEventListener('touchend', () => {
    if (!draggingSheet) return;
    draggingSheet = false;
    const sheet = getMenuSheet();
    if (!sheet) return;
    sheet.style.transition = '';
    if (touchDeltaY > 95) {
      closeSlideUpMenu();
    } else {
      sheet.style.transform = '';
    }
  });

  // Intercept open/close & menu actions cleanly
  document.addEventListener(
    'click',
    (e) => {
      if (e.target.closest('#top-menu-trigger')) {
        e.preventDefault();
        e.stopImmediatePropagation();
        openSlideUpMenu();
        return;
      }

      if (e.target.closest('#close-menu-modal') || e.target.id === 'xcroll-menu-modal') {
        e.preventDefault();
        e.stopImmediatePropagation();
        closeSlideUpMenu();
        return;
      }

      if (e.target.closest('#xmenu-switcher-toggle')) {
        const drawer = document.getElementById('xmenu-switcher-drawer');
        const btn = document.getElementById('xmenu-switcher-toggle');
        if (drawer) {
          const isHidden = drawer.classList.toggle('hidden');
          if (btn) btn.setAttribute('aria-expanded', String(!isHidden));
        }
        return;
      }

      const switchAcctRow = e.target.closest('.xmenu-saved-acct-row[data-switch-email]');
      if (switchAcctRow) {
        const targetEmail = switchAcctRow.dataset.switchEmail;
        closeSlideUpMenu();
        const logoutBtn = document.getElementById('logout-btn');
        if (logoutBtn) logoutBtn.click();
        setTimeout(() => {
          const loginEmail = document.querySelector('#screen-auth input[type="email"]');
          if (loginEmail && targetEmail) loginEmail.value = targetEmail;
        }, 120);
        return;
      }

      if (e.target.closest('#menu-switch-account-btn')) {
        closeSlideUpMenu();
        const logoutBtn = document.getElementById('logout-btn');
        if (logoutBtn) logoutBtn.click();
        return;
      }

      if (e.target.closest('#menu-view-profile-row')) {
        closeSlideUpMenu();
        const topProfile = document.getElementById('top-profile-trigger');
        if (topProfile) topProfile.click();
        return;
      }

      if (e.target.closest('#xmenu-logout-trigger')) {
        const confirmBox = document.getElementById('xmenu-logout-confirm');
        const trigger = document.getElementById('xmenu-logout-trigger');
        if (trigger) trigger.classList.add('hidden');
        if (confirmBox) confirmBox.classList.remove('hidden');
        return;
      }

      if (e.target.closest('#xmenu-logout-cancel')) {
        const confirmBox = document.getElementById('xmenu-logout-confirm');
        const trigger = document.getElementById('xmenu-logout-trigger');
        if (confirmBox) confirmBox.classList.add('hidden');
        if (trigger) trigger.classList.remove('hidden');
        return;
      }

      const tile = e.target.closest('#xcroll-menu-modal .menu-tile[data-menu-action]');
      if (tile && tile.dataset.menuAction === 'guidelines') {
        closeSlideUpMenu();
        const toast = document.getElementById('toast');
        if (toast) {
          toast.textContent = 'Community Guidelines: Share original, respectful content to stay eligible for open monetization.';
          toast.classList.remove('hidden');
          setTimeout(() => toast.classList.add('hidden'), 3000);
        }
        return;
      }

      if (tile) {
        closeSlideUpMenu();
      }
    },
    true
  );

  syncMenuIdentityAndAccounts();
})();

/* XCROLL_FULLSCREEN_EDIT_PROFILE_JS */
(function initFullScreenEditProfile() {
  const INTEREST_OPTIONS = [
    'Technology',
    'Football',
    'Music',
    'Fashion',
    'Business',
    'Gaming',
    'Design',
    'Travel',
    'Photography',
    'Science',
    'Sports',
    'Entertainment',
  ];

  const COUNTRIES = [
    'Ghana', 'Nigeria', 'Kenya', 'South Africa', 'United States', 'United Kingdom',
    'Canada', 'Germany', 'France', 'Netherlands', 'Brazil', 'India', 'Japan',
    'South Korea', 'Australia', 'United Arab Emirates', 'Egypt', 'Morocco',
    'Ethiopia', 'Uganda', 'Tanzania', 'Rwanda', 'Senegal', 'Côte d’Ivoire',
    'Cameroon', 'Spain', 'Italy', 'Sweden', 'Norway', 'Mexico', 'Argentina',
    'Colombia', 'Chile', 'Singapore', 'Malaysia', 'Indonesia', 'Philippines',
  ];

  const SOCIAL_PLATFORMS = [
    { key: 'instagram', label: 'Instagram', placeholder: 'https://instagram.com/username' },
    { key: 'facebook', label: 'Facebook', placeholder: 'https://facebook.com/username' },
    { key: 'x', label: 'X (Twitter)', placeholder: 'https://x.com/username' },
    { key: 'tiktok', label: 'TikTok', placeholder: 'https://tiktok.com/@username' },
    { key: 'youtube', label: 'YouTube', placeholder: 'https://youtube.com/@channel' },
    { key: 'website', label: 'Personal Website', placeholder: 'https://yourportfolio.com' },
  ];

  let baselineSnapshot = '';
  let draftCoverDataUrl = '';
  let draftAvatarDataUrl = '';
  let selectedInterests = [];
  let socialState = {};
  let usernameValid = true;
  let previewMode = false;

  // Cropper state
  let cropTarget = 'avatar';
  let cropImg = null;
  let cropZoom = 1;
  let cropOffsetX = 0;
  let cropOffsetY = 0;
  let cropDragging = false;
  let cropStartX = 0;
  let cropStartY = 0;

  function getEditor() {
    return document.getElementById('edit-profile-modal');
  }

  function getSavedProfileExtras() {
    try {
      return JSON.parse(localStorage.getItem('xcroll_profile_extras_v1') || '{}') || {};
    } catch (_) {
      return {};
    }
  }

  function isValidOptionalUrl(raw) {
    const val = (raw || '').trim();
    if (!val) return true;
    try {
      const u = new URL(val);
      return u.protocol === 'https:' || u.protocol === 'http:';
    } catch (_) {
      return false;
    }
  }

  function renderSocialRows() {
    const container = document.getElementById('xedit-social-rows');
    if (!container) return;
    container.innerHTML = SOCIAL_PLATFORMS.map((p) => {
      const entry = socialState[p.key] || { url: '', visible: true };
      return (
        '<div class="xedit-social-item">' +
        '<div class="xedit-social-top">' +
        '<strong>' + p.label + '</strong>' +
        '<label class="xedit-vis-label">' +
        '<input type="checkbox" data-social-vis="' + p.key + '"' + (entry.visible !== false ? ' checked' : '') + ' />' +
        '<span>Public</span>' +
        '</label>' +
        '</div>' +
        '<input type="url" data-social-url="' + p.key + '" value="' + String(entry.url || '').replace(/"/g, '&quot;') + '" placeholder="' + p.placeholder + '" />' +
        '<small class="xedit-error hidden" data-social-err="' + p.key + '">Enter a valid http:// or https:// URL.</small>' +
        '</div>'
      );
    }).join('');
  }

  function renderInterestUI(filterText) {
    const selectedWrap = document.getElementById('xedit-selected-interests');
    const poolWrap = document.getElementById('xedit-interest-pool');
    const countEl = document.getElementById('xedit-interest-count');
    const hiddenEl = document.getElementById('edit-interests');

    if (countEl) countEl.textContent = selectedInterests.length + ' selected';
    if (hiddenEl) hiddenEl.value = selectedInterests.join(', ');

    if (selectedWrap) {
      selectedWrap.innerHTML = selectedInterests
        .map(
          (item) =>
            '<button type="button" class="xedit-chip selected" data-remove-interest="' +
            item +
            '"><span>' +
            item +
            '</span><span>✕</span></button>'
        )
        .join('');
    }

    if (poolWrap) {
      const q = (filterText || '').trim().toLowerCase();
      const filtered = INTEREST_OPTIONS.filter(
        (opt) => !selectedInterests.includes(opt) && (!q || opt.toLowerCase().includes(q))
      );
      poolWrap.innerHTML = filtered
        .map(
          (item) =>
            '<button type="button" class="xedit-chip" data-add-interest="' +
            item +
            '">+ ' +
            item +
            '</button>'
        )
        .join('');
    }
  }

  function renderCountryDropdown(query) {
    const dd = document.getElementById('xedit-country-dropdown');
    if (!dd) return;
    const q = (query || '').trim().toLowerCase();
    const matches = COUNTRIES.filter((c) => !q || c.toLowerCase().includes(q));
    if (!matches.length) {
      dd.classList.add('hidden');
      return;
    }
    dd.innerHTML = matches
      .map(
        (c) =>
          '<button type="button" class="xedit-country-opt" data-pick-country="' +
          c +
          '">' +
          c +
          '</button>'
      )
      .join('');
    dd.classList.remove('hidden');
  }

  function refreshMediaPreviews() {
    const coverImg = document.getElementById('xedit-cover-preview');
    const coverCropBtn = document.getElementById('xedit-cover-crop-btn');
    const coverRemoveBtn = document.getElementById('xedit-cover-remove-btn');
    if (coverImg) {
      if (draftCoverDataUrl) {
        coverImg.src = draftCoverDataUrl;
        coverImg.classList.remove('hidden');
        if (coverCropBtn) coverCropBtn.classList.remove('hidden');
        if (coverRemoveBtn) coverRemoveBtn.classList.remove('hidden');
      } else {
        coverImg.removeAttribute('src');
        coverImg.classList.add('hidden');
        if (coverCropBtn) coverCropBtn.classList.add('hidden');
        if (coverRemoveBtn) coverRemoveBtn.classList.add('hidden');
      }
    }

    const avImg = document.getElementById('xedit-avatar-preview');
    const avFallback = document.getElementById('xedit-avatar-fallback');
    const avCropBtn = document.getElementById('xedit-avatar-crop-btn');
    const avRemoveBtn = document.getElementById('xedit-avatar-remove-btn');
    const nameInput = document.getElementById('edit-display-name');
    if (avFallback && nameInput) {
      avFallback.textContent = ((nameInput.value || 'V').trim().charAt(0) || 'V').toUpperCase();
    }
    if (avImg) {
      if (draftAvatarDataUrl) {
        avImg.src = draftAvatarDataUrl;
        avImg.classList.remove('hidden');
        if (avFallback) avFallback.classList.add('hidden');
        if (avCropBtn) avCropBtn.classList.remove('hidden');
        if (avRemoveBtn) avRemoveBtn.classList.remove('hidden');
      } else {
        avImg.removeAttribute('src');
        avImg.classList.add('hidden');
        if (avFallback) avFallback.classList.remove('hidden');
        if (avCropBtn) avCropBtn.classList.add('hidden');
        if (avRemoveBtn) avRemoveBtn.classList.add('hidden');
      }
    }
  }

  function currentFormSnapshot() {
    const name = ((document.getElementById('edit-display-name') || {}).value || '').trim();
    const username = ((document.getElementById('edit-username') || {}).value || '').trim();
    const bio = ((document.getElementById('edit-bio') || {}).value || '').trim();
    const website = ((document.getElementById('edit-website') || {}).value || '').trim();
    const country = ((document.getElementById('edit-country') || {}).value || '').trim();
    return JSON.stringify({
      name,
      username,
      bio,
      website,
      country,
      interests: selectedInterests,
      socials: socialState,
      cover: draftCoverDataUrl,
      avatar: draftAvatarDataUrl,
    });
  }

  function checkUsernameAvailability(rawUsername) {
    const statusEl = document.getElementById('xedit-username-status');
    const clean = (rawUsername || '').trim().toLowerCase();
    if (!statusEl) return true;

    if (!clean) {
      statusEl.textContent = 'Username is required.';
      statusEl.className = 'xedit-hint bad';
      usernameValid = false;
      return false;
    }
    if (!/^[a-z0-9_]{3,30}$/.test(clean)) {
      statusEl.textContent = 'Use 3–30 lowercase letters, numbers, or underscores.';
      statusEl.className = 'xedit-hint bad';
      usernameValid = false;
      return false;
    }

    // Check against known directory/posts in state without fabricating users
    const currentEmail = ((document.getElementById('profile-email') || {}).textContent || '').trim();
    const state = window.XCROLL_STATE || {};
    const users = Array.isArray(state.users) ? state.users : [];
    const taken = users.some((u) => {
      if (!u) return false;
      if (currentEmail && u.email === currentEmail) return false;
      const uHandle = String(u.username || u.handle || '').replace(/^@/, '').toLowerCase();
      return uHandle === clean;
    });

    if (taken) {
      statusEl.textContent = '@' + clean + ' is already taken.';
      statusEl.className = 'xedit-hint bad';
      usernameValid = false;
      return false;
    }

    statusEl.textContent = '@' + clean + ' is available.';
    statusEl.className = 'xedit-hint ok';
    usernameValid = true;
    return true;
  }

  function validateFormAndDirtyState() {
    const nameInput = document.getElementById('edit-display-name');
    const usernameInput = document.getElementById('edit-username');
    const bioInput = document.getElementById('edit-bio');
    const websiteInput = document.getElementById('edit-website');
    const errName = document.getElementById('xedit-err-name');
    const errWebsite = document.getElementById('xedit-err-website');
    const bioCounter = document.getElementById('xedit-bio-counter');

    let valid = true;
    const nameVal = (nameInput && nameInput.value ? nameInput.value : '').trim();
    if (!nameVal) {
      valid = false;
      if (errName) {
        errName.textContent = 'Display name is required.';
        errName.classList.remove('hidden');
      }
    } else if (errName) {
      errName.classList.add('hidden');
    }

    if (usernameInput && !checkUsernameAvailability(usernameInput.value)) {
      valid = false;
    }

    if (bioInput && bioCounter) {
      bioCounter.textContent = bioInput.value.length + ' / 160';
    }

    if (websiteInput) {
      const okUrl = isValidOptionalUrl(websiteInput.value);
      if (!okUrl) {
        valid = false;
        if (errWebsite) {
          errWebsite.textContent = 'Enter a valid URL starting with https:// or http://';
          errWebsite.classList.remove('hidden');
        }
      } else if (errWebsite) {
        errWebsite.classList.add('hidden');
      }
    }

    SOCIAL_PLATFORMS.forEach((p) => {
      const row = socialState[p.key] || { url: '', visible: true };
      const errEl = document.querySelector('[data-social-err="' + p.key + '"]');
      const ok = isValidOptionalUrl(row.url);
      if (!ok) {
        valid = false;
        if (errEl) errEl.classList.remove('hidden');
      } else if (errEl) {
        errEl.classList.add('hidden');
      }
    });

    const isDirty = currentFormSnapshot() !== baselineSnapshot;
    const unsavedPill = document.getElementById('xedit-unsaved-pill');
    if (unsavedPill) unsavedPill.classList.toggle('hidden', !isDirty);

    const canSave = valid && isDirty;
    const topSave = document.getElementById('xedit-header-save-btn');
    const botSave = document.getElementById('xedit-footer-save-btn');
    if (topSave) topSave.disabled = !canSave;
    if (botSave) botSave.disabled = !canSave;

    return valid;
  }

  function syncPreviewPane() {
    const name = ((document.getElementById('edit-display-name') || {}).value || 'Member').trim();
    const uname = ((document.getElementById('edit-username') || {}).value || 'member').trim().toLowerCase();
    const bio = ((document.getElementById('edit-bio') || {}).value || '').trim();
    const country = ((document.getElementById('edit-country') || {}).value || '').trim();
    const website = ((document.getElementById('edit-website') || {}).value || '').trim();

    const prevCover = document.getElementById('xedit-prev-cover-img');
    if (prevCover) {
      if (draftCoverDataUrl) {
        prevCover.src = draftCoverDataUrl;
        prevCover.classList.remove('hidden');
      } else {
        prevCover.classList.add('hidden');
      }
    }

    const prevAvImg = document.getElementById('xedit-prev-avatar-img');
    const prevAvInit = document.getElementById('xedit-prev-avatar-initial');
    if (prevAvInit) prevAvInit.textContent = (name.charAt(0) || 'V').toUpperCase();
    if (prevAvImg) {
      if (draftAvatarDataUrl) {
        prevAvImg.src = draftAvatarDataUrl;
        prevAvImg.classList.remove('hidden');
        if (prevAvInit) prevAvInit.classList.add('hidden');
      } else {
        prevAvImg.classList.add('hidden');
        if (prevAvInit) prevAvInit.classList.remove('hidden');
      }
    }

    const prevName = document.getElementById('xedit-prev-name');
    const prevHandle = document.getElementById('xedit-prev-handle');
    const prevBio = document.getElementById('xedit-prev-bio');
    if (prevName) prevName.textContent = name || 'Member';
    if (prevHandle) prevHandle.textContent = '@' + (uname || 'member');
    if (prevBio) prevBio.textContent = bio || 'No bio added yet.';

    const metaEl = document.getElementById('xedit-prev-meta');
    if (metaEl) {
      const parts = [];
      if (country) parts.push('<span>📍 ' + country + '</span>');
      if (website) parts.push('<span>🔗 ' + website + '</span>');
      metaEl.innerHTML = parts.join('');
    }

    const prevInt = document.getElementById('xedit-prev-interests');
    if (prevInt) {
      prevInt.innerHTML = selectedInterests
        .map((i) => '<span class="xedit-chip selected">' + i + '</span>')
        .join('');
    }

    const prevSoc = document.getElementById('xedit-prev-socials');
    if (prevSoc) {
      prevSoc.innerHTML = SOCIAL_PLATFORMS.filter((p) => {
        const s = socialState[p.key];
        return s && s.visible !== false && (s.url || '').trim();
      })
        .map((p) => '<span class="xedit-chip">' + p.label + '</span>')
        .join('');
    }
  }

  function togglePreviewMode(forceVal) {
    previewMode = typeof forceVal === 'boolean' ? forceVal : !previewMode;
    const formEl = document.getElementById('edit-profile-form');
    const prevEl = document.getElementById('xedit-preview-pane');
    const topBtn = document.getElementById('xedit-preview-toggle');
    const botBtn = document.getElementById('xedit-footer-preview-btn');

    if (previewMode) syncPreviewPane();
    if (formEl) formEl.classList.toggle('hidden', previewMode);
    if (prevEl) prevEl.classList.toggle('hidden', !previewMode);
    if (topBtn) topBtn.textContent = previewMode ? 'Edit' : 'Preview';
    if (botBtn) botBtn.textContent = previewMode ? 'Back to Editor' : 'Preview Profile';
  }

  function hydrateEditorFromCurrentProfile() {
    const extras = getSavedProfileExtras();
    const profName = ((document.getElementById('profile-name') || {}).textContent || 'Member').trim();
    const profBioText = ((document.getElementById('profile-bio') || {}).textContent || '').trim();
    const profCountryText = ((document.getElementById('profile-country') || {}).textContent || '').trim();
    const profInterestsText = ((document.getElementById('profile-interests') || {}).textContent || '').trim();
    const profHandleText = ((document.getElementById('profile-handle-display') || {}).textContent || '').replace(/^@/, '').trim();

    const nameEl = document.getElementById('edit-display-name');
    const userEl = document.getElementById('edit-username');
    const bioEl = document.getElementById('edit-bio');
    const webEl = document.getElementById('edit-website');
    const countrySearchEl = document.getElementById('edit-country-search');
    const countryValEl = document.getElementById('edit-country');

    if (nameEl) nameEl.value = profName;
    if (userEl) {
      const derived = extras.username || (profHandleText && profHandleText !== 'member' ? profHandleText : profName.toLowerCase().replace(/[^a-z0-9_]/g, ''));
      userEl.value = derived || 'member';
    }
    if (bioEl) {
      const isDefaultBio = profBioText === 'A bio is not available on this account yet.' || profBioText === 'Creating content on Xcroll.';
      bioEl.value = isDefaultBio ? '' : profBioText;
    }
    if (webEl) webEl.value = extras.website || '';

    const activeCountry = profCountryText && profCountryText !== 'Not set' ? profCountryText : (extras.country || '');
    if (countrySearchEl) countrySearchEl.value = activeCountry;
    if (countryValEl) countryValEl.value = activeCountry;

    const rawInts = profInterestsText && profInterestsText !== 'Not set' ? profInterestsText : (extras.interests || '');
    selectedInterests = rawInts
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);

    socialState = Object.assign({}, extras.socials || {});
    draftCoverDataUrl = localStorage.getItem('xcroll_profile_banner_dataurl') || '';
    draftAvatarDataUrl = localStorage.getItem('xcroll_profile_avatar_dataurl') || '';

    renderSocialRows();
    renderInterestUI('');
    refreshMediaPreviews();
    togglePreviewMode(false);
    baselineSnapshot = currentFormSnapshot();
    validateFormAndDirtyState();
  }

  function openFullScreenEditProfile() {
    const modal = getEditor();
    if (!modal) return;
    hydrateEditorFromCurrentProfile();
    modal.classList.remove('hidden');
    document.body.classList.add('xedit-scroll-locked');
    requestAnimationFrame(() => {
      modal.classList.add('is-open');
    });
  }

  function closeFullScreenEditProfile(forceDiscard) {
    const modal = getEditor();
    if (!modal) return;
    const isDirty = currentFormSnapshot() !== baselineSnapshot;
    if (!forceDiscard && isDirty) {
      const ok = window.confirm('You have unsaved profile changes. Discard changes?');
      if (!ok) return;
    }
    modal.classList.remove('is-open');
    document.body.classList.remove('xedit-scroll-locked');
    setTimeout(() => {
      if (!modal.classList.contains('is-open')) modal.classList.add('hidden');
    }, 240);
  }

  // DEDICATED IMAGE CROPPER
  function drawCropCanvas() {
    const canvas = document.getElementById('xedit-crop-canvas');
    if (!canvas || !cropImg) return;
    const rect = canvas.getBoundingClientRect();
    canvas.width = Math.max(300, Math.round(rect.width * 2));
    canvas.height = Math.max(240, Math.round(rect.height * 2));
    const ctx = canvas.getContext('2d');
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    const baseScale = Math.max(canvas.width / cropImg.width, canvas.height / cropImg.height) * 0.85;
    const scale = baseScale * cropZoom;
    const drawW = cropImg.width * scale;
    const drawH = cropImg.height * scale;
    const x = (canvas.width - drawW) / 2 + cropOffsetX * 2;
    const y = (canvas.height - drawH) / 2 + cropOffsetY * 2;
    ctx.drawImage(cropImg, x, y, drawW, drawH);
  }

  function openCropperWithDataUrl(target, dataUrl) {
    if (!dataUrl) return;
    const img = new Image();
    img.onload = () => {
      cropTarget = target;
      cropImg = img;
      cropZoom = 1;
      cropOffsetX = 0;
      cropOffsetY = 0;

      const overlay = document.getElementById('xedit-cropper-overlay');
      const title = document.getElementById('xedit-crop-title');
      const frame = document.getElementById('xedit-crop-frame');
      const zoomSlider = document.getElementById('xedit-crop-zoom');
      const zoomVal = document.getElementById('xedit-crop-zoom-val');

      if (title) title.textContent = target === 'cover' ? 'Crop Cover Photo' : 'Crop Profile Picture';
      if (frame) {
        frame.classList.toggle('banner', target === 'cover');
        frame.classList.toggle('circle', target !== 'cover');
      }
      if (zoomSlider) zoomSlider.value = '1';
      if (zoomVal) zoomVal.textContent = '1.0x';
      if (overlay) overlay.classList.remove('hidden');
      requestAnimationFrame(drawCropCanvas);
    };
    img.src = dataUrl;
  }

  function applyCroppedResult() {
    const canvas = document.getElementById('xedit-crop-canvas');
    const frame = document.getElementById('xedit-crop-frame');
    if (!canvas || !frame || !cropImg) return;

    const cRect = canvas.getBoundingClientRect();
    const fRect = frame.getBoundingClientRect();
    const sx = ((fRect.left - cRect.left) / cRect.width) * canvas.width;
    const sy = ((fRect.top - cRect.top) / cRect.height) * canvas.height;
    const sw = (fRect.width / cRect.width) * canvas.width;
    const sh = (fRect.height / cRect.height) * canvas.height;

    const out = document.createElement('canvas');
    if (cropTarget === 'cover') {
      out.width = 1200;
      out.height = 400;
    } else {
      out.width = 512;
      out.height = 512;
    }
    const octx = out.getContext('2d');
    octx.drawImage(canvas, sx, sy, sw, sh, 0, 0, out.width, out.height);
    const optimized = out.toDataURL('image/jpeg', 0.86);

    if (cropTarget === 'cover') {
      draftCoverDataUrl = optimized;
    } else {
      draftAvatarDataUrl = optimized;
    }

    const overlay = document.getElementById('xedit-cropper-overlay');
    if (overlay) overlay.classList.add('hidden');
    refreshMediaPreviews();
    validateFormAndDirtyState();
  }

  function handleFileChosen(target, file) {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        openCropperWithDataUrl(target, reader.result);
      }
    };
    reader.readAsDataURL(file);
  }

  async function saveEditedProfile() {
    if (!validateFormAndDirtyState()) return;

    const topSave = document.getElementById('xedit-header-save-btn');
    const botSave = document.getElementById('xedit-footer-save-btn');
    if (topSave) {
      topSave.disabled = true;
      topSave.textContent = 'Saving...';
    }
    if (botSave) {
      botSave.disabled = true;
      botSave.textContent = 'Saving Changes...';
    }

    const name = document.getElementById('edit-display-name').value.trim();
    const username = document.getElementById('edit-username').value.trim().toLowerCase();
    const bio = document.getElementById('edit-bio').value.trim();
    const website = document.getElementById('edit-website').value.trim();
    const country = document.getElementById('edit-country').value.trim();
    const interestsStr = selectedInterests.join(', ');

    try {
      if (draftCoverDataUrl) {
        localStorage.setItem('xcroll_profile_banner_dataurl', draftCoverDataUrl);
      } else {
        localStorage.removeItem('xcroll_profile_banner_dataurl');
      }

      if (draftAvatarDataUrl) {
        localStorage.setItem('xcroll_profile_avatar_dataurl', draftAvatarDataUrl);
      } else {
        localStorage.removeItem('xcroll_profile_avatar_dataurl');
      }

      localStorage.setItem(
        'xcroll_profile_extras_v1',
        JSON.stringify({
          username,
          website,
          country,
          interests: interestsStr,
          socials: socialState,
        })
      );

      // Update live profile DOM immediately
      const profName = document.getElementById('profile-name');
      const profHandle = document.getElementById('profile-handle-display');
      const profBio = document.getElementById('profile-bio');
      const profCountry = document.getElementById('profile-country');
      const profInterests = document.getElementById('profile-interests');
      if (profName) profName.textContent = name;
      if (profHandle) profHandle.textContent = '@' + username;
      if (profBio) profBio.textContent = bio || 'A bio is not available on this account yet.';
      if (profCountry) profCountry.textContent = country || 'Not set';
      if (profInterests) profInterests.textContent = interestsStr || 'Not set';

      // Call existing backend profile update endpoint if configured on app
      if (typeof window.saveProfileToBackend === 'function') {
        await window.saveProfileToBackend({
          displayName: name,
          username,
          bio,
          website,
          country,
          interests: selectedInterests,
          socials: socialState,
          avatarUrl: draftAvatarDataUrl,
          coverUrl: draftCoverDataUrl,
        });
      }

      baselineSnapshot = currentFormSnapshot();
      const toast = document.getElementById('toast');
      if (toast) {
        toast.textContent = 'Profile updated successfully.';
        toast.classList.remove('hidden');
        setTimeout(() => toast.classList.add('hidden'), 2600);
      }
      closeFullScreenEditProfile(true);
    } finally {
      if (topSave) topSave.textContent = 'Save';
      if (botSave) botSave.textContent = 'Save Changes';
      validateFormAndDirtyState();
    }
  }

  // Event delegation
  document.addEventListener(
    'click',
    (e) => {
      if (e.target.closest('#edit-profile-btn') || e.target.closest('#glance-edit-link')) {
        e.preventDefault();
        e.stopImmediatePropagation();
        openFullScreenEditProfile();
        return;
      }

      if (e.target.closest('#close-edit-modal')) {
        e.preventDefault();
        e.stopImmediatePropagation();
        closeFullScreenEditProfile(false);
        return;
      }

      if (e.target.closest('#xedit-preview-toggle') || e.target.closest('#xedit-footer-preview-btn') || e.target.closest('#xedit-exit-preview-btn')) {
        togglePreviewMode();
        return;
      }

      if (e.target.closest('#xedit-header-save-btn')) {
        saveEditedProfile();
        return;
      }

      if (e.target.closest('#xedit-cover-upload-btn')) {
        const inp = document.getElementById('xedit-cover-file');
        if (inp) inp.click();
        return;
      }
      if (e.target.closest('#xedit-cover-crop-btn')) {
        openCropperWithDataUrl('cover', draftCoverDataUrl);
        return;
      }
      if (e.target.closest('#xedit-cover-remove-btn')) {
        draftCoverDataUrl = '';
        refreshMediaPreviews();
        validateFormAndDirtyState();
        return;
      }

      if (e.target.closest('#xedit-avatar-upload-btn')) {
        const inp = document.getElementById('xedit-avatar-file');
        if (inp) inp.click();
        return;
      }
      if (e.target.closest('#xedit-avatar-crop-btn')) {
        openCropperWithDataUrl('avatar', draftAvatarDataUrl);
        return;
      }
      if (e.target.closest('#xedit-avatar-remove-btn')) {
        draftAvatarDataUrl = '';
        refreshMediaPreviews();
        validateFormAndDirtyState();
        return;
      }

      if (e.target.closest('#xedit-crop-cancel')) {
        const overlay = document.getElementById('xedit-cropper-overlay');
        if (overlay) overlay.classList.add('hidden');
        return;
      }
      if (e.target.closest('#xedit-crop-apply')) {
        applyCroppedResult();
        return;
      }

      const pickCountry = e.target.closest('[data-pick-country]');
      if (pickCountry) {
        const c = pickCountry.dataset.pickCountry;
        const cs = document.getElementById('edit-country-search');
        const cv = document.getElementById('edit-country');
        const dd = document.getElementById('xedit-country-dropdown');
        if (cs) cs.value = c;
        if (cv) cv.value = c;
        if (dd) dd.classList.add('hidden');
        validateFormAndDirtyState();
        return;
      }

      const addInt = e.target.closest('[data-add-interest]');
      if (addInt) {
        const val = addInt.dataset.addInterest;
        if (val && !selectedInterests.includes(val)) {
          selectedInterests.push(val);
          const filter = (document.getElementById('xedit-interest-search') || {}).value || '';
          renderInterestUI(filter);
          validateFormAndDirtyState();
        }
        return;
      }

      const remInt = e.target.closest('[data-remove-interest]');
      if (remInt) {
        const val = remInt.dataset.removeInterest;
        selectedInterests = selectedInterests.filter((i) => i !== val);
        const filter = (document.getElementById('xedit-interest-search') || {}).value || '';
        renderInterestUI(filter);
        validateFormAndDirtyState();
        return;
      }

      if (!e.target.closest('.xedit-country-box')) {
        const dd = document.getElementById('xedit-country-dropdown');
        if (dd) dd.classList.add('hidden');
      }
    },
    true
  );

  document.addEventListener('input', (e) => {
    if (e.target.id === 'xedit-crop-zoom') {
      cropZoom = parseFloat(e.target.value) || 1;
      const zv = document.getElementById('xedit-crop-zoom-val');
      if (zv) zv.textContent = cropZoom.toFixed(1) + 'x';
      drawCropCanvas();
      return;
    }

    if (e.target.id === 'edit-country-search') {
      const cv = document.getElementById('edit-country');
      if (cv) cv.value = e.target.value.trim();
      renderCountryDropdown(e.target.value);
      validateFormAndDirtyState();
      return;
    }

    if (e.target.id === 'xedit-interest-search') {
      renderInterestUI(e.target.value);
      return;
    }

    if (e.target.dataset && e.target.dataset.socialUrl) {
      const k = e.target.dataset.socialUrl;
      socialState[k] = Object.assign({ visible: true }, socialState[k], { url: e.target.value });
      validateFormAndDirtyState();
      return;
    }

    if (e.target.closest('#edit-profile-form')) {
      refreshMediaPreviews();
      validateFormAndDirtyState();
    }
  });

  document.addEventListener('focusin', (e) => {
    if (e.target.id === 'edit-country-search') {
      renderCountryDropdown(e.target.value);
    }
  });

  document.addEventListener('change', (e) => {
    if (e.target.id === 'xedit-cover-file' && e.target.files && e.target.files[0]) {
      handleFileChosen('cover', e.target.files[0]);
      e.target.value = '';
      return;
    }
    if (e.target.id === 'xedit-avatar-file' && e.target.files && e.target.files[0]) {
      handleFileChosen('avatar', e.target.files[0]);
      e.target.value = '';
      return;
    }
    if (e.target.dataset && e.target.dataset.socialVis) {
      const k = e.target.dataset.socialVis;
      socialState[k] = Object.assign({ url: '' }, socialState[k], { visible: e.target.checked });
      validateFormAndDirtyState();
    }
  });

  document.addEventListener(
    'submit',
    (e) => {
      if (e.target.id === 'edit-profile-form') {
        e.preventDefault();
        e.stopImmediatePropagation();
        saveEditedProfile();
      }
    },
    true
  );

  // Pointer drag inside cropper viewport
  document.addEventListener('pointerdown', (e) => {
    const vp = e.target.closest('#xedit-crop-viewport');
    if (!vp) return;
    cropDragging = true;
    cropStartX = e.clientX - cropOffsetX;
    cropStartY = e.clientY - cropOffsetY;
  });

  document.addEventListener('pointermove', (e) => {
    if (!cropDragging) return;
    cropOffsetX = e.clientX - cropStartX;
    cropOffsetY = e.clientY - cropStartY;
    drawCropCanvas();
  });

  document.addEventListener('pointerup', () => {
    cropDragging = false;
  });
})();
