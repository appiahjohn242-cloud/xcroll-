class TheBaseClient {
  constructor(config) {
    this.baseUrl = config.backend.baseUrl.replace(/\/$/, '');
    this.apiKey = config.backend.apiKey;
    this.useLive = config.backend.useLiveBackend;
    this.keys = config.storageKeys;
    this._ensureSeedData();
  }

  _headers(extra = {}) {
    const session = this.getSession();
    const headers = { 'Content-Type': 'application/json', ...extra };
    if (this.apiKey) headers['x-api-key'] = this.apiKey;
    if (session?.token) headers['Authorization'] = `Bearer ${session.token}`;
    return headers;
  }

  async _request(path, options = {}) {
    const res = await fetch(`${this.baseUrl}${path}`, {
      ...options,
      headers: this._headers(options.headers || {})
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(data.error || data.message || `Request failed (${res.status})`);
    return data;
  }

  _ensureSeedData() {
    if (localStorage.getItem(this.keys.db)) return;
    const seed = {
      users: [
        {
          id: 'u_john',
          name: 'John Appiah',
          email: 'appiahjohn242@gmail.com',
          avatar: '',
          bio: 'Building Xcroll & TheBase. Exploring systems, design, and global communities.',
          country: 'Ghana',
          interests: 'Systems, Product Design, Travel',
          following: ['u_amara', 'u_kenji']
        },
        {
          id: 'u_amara',
          name: 'Amara Okafor',
          email: 'amara@xcroll.io',
          avatar: 'https://images.unsplash.com/photo-1531123897727-8f129e1688ce?auto=format&fit=crop&w=240&q=80',
          bio: 'Visual storyteller documenting West African architecture and street culture.',
          country: 'Nigeria',
          interests: 'Architecture, Photography, Film',
          following: ['u_john']
        },
        {
          id: 'u_kenji',
          name: 'Kenji Takahashi',
          email: 'kenji@xcroll.io',
          avatar: 'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&w=240&q=80',
          bio: 'Sound designer and late-night coffee enthusiast in Kyoto.',
          country: 'Japan',
          interests: 'Audio, Minimalism, Coffee',
          following: []
        },
        {
          id: 'u_sofia',
          name: 'Sofia Lindqvist',
          email: 'sofia@xcroll.io',
          avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=240&q=80',
          bio: 'Climate tech researcher & Nordic trail runner.',
          country: 'Sweden',
          interests: 'Sustainability, Outdoors, Books',
          following: ['u_amara']
        }
      ],
      posts: [
        {
          id: 'p_1',
          authorId: 'u_john',
          caption: "I'm the first person on xcroll 😎 Building a calmer, sharper corner of the internet. #xcroll #launch #community",
          image: '',
          createdAt: Date.now() - 1000 * 60 * 140,
          likes: ['u_john', 'u_amara', 'u_kenji'],
          comments: [
            { id: 'c_1', userId: 'u_amara', text: 'Am the first person to comment 😊', createdAt: Date.now() - 1000 * 60 * 120 },
            { id: 'c_2', userId: 'u_kenji', text: 'First to comment 😊 Excited to see this grow!', createdAt: Date.now() - 1000 * 60 * 95 }
          ]
        },
        {
          id: 'p_2',
          authorId: 'u_amara',
          caption: 'Golden hour shadows cutting across brutalist concrete in Accra and Lagos. #architecture #design #africa',
          image: 'https://images.unsplash.com/photo-1513694203232-719a280e022f?auto=format&fit=crop&w=900&q=80',
          createdAt: Date.now() - 1000 * 60 * 65,
          likes: ['u_john', 'u_sofia'],
          comments: [
            { id: 'c_3', userId: 'u_john', text: 'The geometry and lighting here are unreal.', createdAt: Date.now() - 1000 * 60 * 40 }
          ]
        },
        {
          id: 'p_3',
          authorId: 'u_kenji',
          caption: 'Morning pour-over ritual before testing a new modular synth patch. #coffee #music #minimal',
          image: 'https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?auto=format&fit=crop&w=900&q=80',
          createdAt: Date.now() - 1000 * 60 * 25,
          likes: ['u_sofia'],
          comments: []
        }
      ]
    };
    localStorage.setItem(this.keys.db, JSON.stringify(seed));
  }

  _readDb() { return JSON.parse(localStorage.getItem(this.keys.db)); }
  _writeDb(db) { localStorage.setItem(this.keys.db, JSON.stringify(db)); }

  getSession() {
    try { return JSON.parse(localStorage.getItem(this.keys.session)); } catch { return null; }
  }

  async signIn({ email, password }) {
    if (this.useLive) {
      const res = await this._request('/auth/login', { method: 'POST', body: JSON.stringify({ email, password }) });
      localStorage.setItem(this.keys.session, JSON.stringify(res));
      return res.user;
    }
    const db = this._readDb();
    const user = db.users.find(u => u.email.toLowerCase() === email.trim().toLowerCase());
    if (!user) throw new Error('No account found with that email. Switch to Sign Up to create one.');
    localStorage.setItem(this.keys.session, JSON.stringify({ token: 'local_dev_token', userId: user.id }));
    return user;
  }

  async signUp({ name, email, password, country }) {
    if (this.useLive) {
      const res = await this._request('/auth/register', { method: 'POST', body: JSON.stringify({ name, email, password, country }) });
      localStorage.setItem(this.keys.session, JSON.stringify(res));
      return res.user;
    }
    const db = this._readDb();
    if (db.users.some(u => u.email.toLowerCase() === email.trim().toLowerCase())) {
      throw new Error('An account with this email already exists.');
    }
    const newUser = {
      id: 'u_' + Date.now(),
      name: name.trim(),
      email: email.trim().toLowerCase(),
      avatar: '',
      bio: '',
      country: country?.trim() || '',
      interests: '',
      following: ['u_john']
    };
    db.users.push(newUser);
    this._writeDb(db);
    localStorage.setItem(this.keys.session, JSON.stringify({ token: 'local_dev_token', userId: newUser.id }));
    return newUser;
  }

  signOut() { localStorage.removeItem(this.keys.session); }

  async getCurrentUser() {
    const session = this.getSession();
    if (!session) return null;
    if (this.useLive) return this._request('/users/me');
    return this._readDb().users.find(u => u.id === session.userId) || null;
  }

  async getAllUsers() {
    if (this.useLive) return this._request('/users');
    return this._readDb().users;
  }

  async updateProfile(userId, updates) {
    if (this.useLive) {
      return this._request(`/users/${userId}`, { method: 'PATCH', body: JSON.stringify(updates) });
    }
    const db = this._readDb();
    const idx = db.users.findIndex(u => u.id === userId);
    if (idx === -1) throw new Error('User not found');
    db.users[idx] = { ...db.users[idx], ...updates };
    this._writeDb(db);
    return db.users[idx];
  }

  async toggleFollow(currentUserId, targetUserId) {
    if (this.useLive) {
      return this._request(`/users/${targetUserId}/follow`, { method: 'POST' });
    }
    const db = this._readDb();
    const me = db.users.find(u => u.id === currentUserId);
    if (!me) return;
    const exists = me.following.includes(targetUserId);
    me.following = exists ? me.following.filter(id => id !== targetUserId) : [...me.following, targetUserId];
    this._writeDb(db);
    return me;
  }

  async getPosts() {
    if (this.useLive) return this._request('/posts');
    return [...this._readDb().posts].sort((a, b) => b.createdAt - a.createdAt);
  }

  async createPost({ authorId, caption, image }) {
    if (this.useLive) {
      return this._request('/posts', { method: 'POST', body: JSON.stringify({ authorId, caption, image }) });
    }
    const db = this._readDb();
    const post = { id: 'p_' + Date.now(), authorId, caption: caption.trim(), image: image || '', createdAt: Date.now(), likes: [], comments: [] };
    db.posts.unshift(post);
    this._writeDb(db);
    return post;
  }

  async toggleLike(postId, userId) {
    if (this.useLive) return this._request(`/posts/${postId}/like`, { method: 'POST' });
    const db = this._readDb();
    const post = db.posts.find(p => p.id === postId);
    if (!post) return;
    const liked = post.likes.includes(userId);
    post.likes = liked ? post.likes.filter(id => id !== userId) : [...post.likes, userId];
    this._writeDb(db);
    return post;
  }

  async addComment(postId, userId, text) {
    if (this.useLive) return this._request(`/posts/${postId}/comments`, { method: 'POST', body: JSON.stringify({ text }) });
    const db = this._readDb();
    const post = db.posts.find(p => p.id === postId);
    if (!post) return;
    post.comments.push({ id: 'c_' + Date.now(), userId, text: text.trim(), createdAt: Date.now() });
    this._writeDb(db);
    return post;
  }
}

window.theBase = new TheBaseClient(window.XCROLL_CONFIG);
