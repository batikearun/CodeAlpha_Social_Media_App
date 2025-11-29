const API_URL = 'http://localhost:3001/api';
let currentUser = null;
let allUsers = [];
let allPosts = [];

// Utility Functions
const formatTime = (timestamp) => {
    const diff = Date.now() - timestamp;
    const mins = Math.floor(diff / 60000);
    const hours = Math.floor(diff / 3600000);
    if (mins < 60) return `${mins}m ago`;
    if (hours < 24) return `${hours}h ago`;
    return `${Math.floor(hours / 24)}d ago`;
};

const getUserById = (id) => allUsers.find(u => u.id === id);

// API Functions
const api = {
    login: async (username, password) => {
        const res = await fetch(`${API_URL}/auth/login`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ username, password })
        });
        return res.json();
    },
    
    getUsers: async () => {
        const res = await fetch(`${API_URL}/users`);
        return res.json();
    },
    
    getUser: async (id) => {
        const res = await fetch(`${API_URL}/users/${id}`);
        return res.json();
    },
    
    getPosts: async () => {
        const res = await fetch(`${API_URL}/posts`);
        return res.json();
    },
    
    getUserPosts: async (userId) => {
        const res = await fetch(`${API_URL}/posts/user/${userId}`);
        return res.json();
    },
    
    createPost: async (userId, content) => {
        const res = await fetch(`${API_URL}/posts`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ userId, content })
        });
        return res.json();
    },
    
    likePost: async (postId, userId) => {
        const res = await fetch(`${API_URL}/posts/${postId}/like`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ userId })
        });
        return res.json();
    },
    
    unlikePost: async (postId, userId) => {
        const res = await fetch(`${API_URL}/posts/${postId}/unlike`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ userId })
        });
        return res.json();
    },
    
    getComments: async (postId) => {
        const res = await fetch(`${API_URL}/posts/${postId}/comments`);
        return res.json();
    },
    
    createComment: async (postId, userId, content) => {
        const res = await fetch(`${API_URL}/comments`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ postId, userId, content })
        });
        return res.json();
    },
    
    getFollowers: async (userId) => {
        const res = await fetch(`${API_URL}/follows/followers/${userId}`);
        return res.json();
    },
    
    getFollowing: async (userId) => {
        const res = await fetch(`${API_URL}/follows/following/${userId}`);
        return res.json();
    },
    
    follow: async (followerId, followingId) => {
        const res = await fetch(`${API_URL}/follows`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ followerId, followingId })
        });
        return res.json();
    },
    
    unfollow: async (followerId, followingId) => {
        const res = await fetch(`${API_URL}/follows`, {
            method: 'DELETE',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ followerId, followingId })
        });
        return res.json();
    }
};

// Login Handler
document.getElementById('loginForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    const username = document.getElementById('loginUsername').value;
    const password = document.getElementById('loginPassword').value;
    const errorDiv = document.getElementById('loginError');
    
    try {
        const result = await api.login(username, password);
        if (result.success) {
            currentUser = result.user;
            document.getElementById('loginScreen').style.display = 'none';
            document.getElementById('mainApp').style.display = 'block';
            initApp();
        } else {
            errorDiv.textContent = result.message;
        }
    } catch (error) {
        errorDiv.textContent = 'Login failed. Please check if the server is running.';
    }
});

// Initialize App
async function initApp() {
    document.getElementById('headerUsername').textContent = currentUser.name;
    document.getElementById('headerAvatar').textContent = currentUser.avatar;
    
    allUsers = await api.getUsers();
    await loadFeed();
    
    // Navigation
    document.querySelectorAll('.nav-btn').forEach(btn => {
        btn.addEventListener('click', async () => {
            document.querySelectorAll('.nav-btn').forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            
            document.querySelectorAll('.view').forEach(v => v.classList.remove('active'));
            const view = btn.dataset.view;
            document.getElementById(`${view}View`).classList.add('active');
            
            if (view === 'feed') await loadFeed();
            if (view === 'profile') await loadProfile(currentUser.id);
            if (view === 'explore') await loadExplore();
        });
    });
    
    // Create Post
    document.getElementById('createPostBtn').addEventListener('click', async () => {
        const content = document.getElementById('newPostContent').value.trim();
        if (content) {
            await api.createPost(currentUser.id, content);
            document.getElementById('newPostContent').value = '';
            await loadFeed();
        }
    });
    
    // Logout
    document.getElementById('logoutBtn').addEventListener('click', () => {
        location.reload();
    });
}

// Load Feed
async function loadFeed() {
    allPosts = await api.getPosts();
    const container = document.getElementById('feedPosts');
    container.innerHTML = '';
    
    for (const post of allPosts) {
        container.appendChild(await createPostElement(post));
    }
}

// Create Post Element
async function createPostElement(post) {
    const author = getUserById(post.userId);
    const comments = await api.getComments(post.id);
    const isLiked = post.likes.includes(currentUser.id);
    
    const postDiv = document.createElement('div');
    postDiv.className = 'post';
    
    postDiv.innerHTML = `
        <div class="post-header">
            <span class="post-avatar" onclick="viewProfile(${author.id})">${author.avatar}</span>
            <div class="post-user">
                <div class="post-name" onclick="viewProfile(${author.id})">${author.name}</div>
                <div class="post-username">@${author.username} · ${formatTime(post.timestamp)}</div>
            </div>
        </div>
        <div class="post-content">${post.content}</div>
        <div class="post-actions">
            <button class="post-action ${isLiked ? 'liked' : ''}" onclick="toggleLike(${post.id})">
                ❤️ ${post.likes.length}
            </button>
            <button class="post-action" onclick="toggleComments(${post.id})">
                💬 ${comments.length}
            </button>
        </div>
        <div class="comments-section" id="comments-${post.id}" style="display: none;">
            <div id="comments-list-${post.id}"></div>
            <div class="comment-form">
                <input type="text" id="comment-input-${post.id}" placeholder="Write a comment...">
                <button class="btn-primary" onclick="addComment(${post.id})">Post</button>
            </div>
        </div>
    `;
    
    const commentsList = postDiv.querySelector(`#comments-list-${post.id}`);
    for (const comment of comments) {
        const commenter = getUserById(comment.userId);
        const commentDiv = document.createElement('div');
        commentDiv.className = 'comment';
        commentDiv.innerHTML = `
            <span class="comment-avatar">${commenter.avatar}</span>
            <div class="comment-content">
                <div class="comment-name">${commenter.name}</div>
                <div class="comment-text">${comment.content}</div>
            </div>
        `;
        commentsList.appendChild(commentDiv);
    }
    
    return postDiv;
}

// Toggle Like
window.toggleLike = async (postId) => {
    const post = allPosts.find(p => p.id === postId);
    const isLiked = post.likes.includes(currentUser.id);
    
    if (isLiked) {
        await api.unlikePost(postId, currentUser.id);
    } else {
        await api.likePost(postId, currentUser.id);
    }
    
    await loadFeed();
};

// Toggle Comments
window.toggleComments = (postId) => {
    const commentsDiv = document.getElementById(`comments-${postId}`);
    commentsDiv.style.display = commentsDiv.style.display === 'none' ? 'block' : 'none';
};

// Add Comment
window.addComment = async (postId) => {
    const input = document.getElementById(`comment-input-${postId}`);
    const content = input.value.trim();
    
    if (content) {
        await api.createComment(postId, currentUser.id, content);
        input.value = '';
        await loadFeed();
    }
};

// Load Profile
window.viewProfile = async (userId) => {
    document.querySelectorAll('.nav-btn').forEach(b => b.classList.remove('active'));
    document.querySelectorAll('.view').forEach(v => v.classList.remove('active'));
    document.getElementById('profileView').classList.add('active');
    await loadProfile(userId);
};

async function loadProfile(userId) {
    const user = await api.getUser(userId);
    const posts = await api.getUserPosts(userId);
    const followers = await api.getFollowers(userId);
    const following = await api.getFollowing(userId);
    
    document.getElementById('profileAvatar').textContent = user.avatar;
    document.getElementById('profileName').textContent = user.name;
    document.getElementById('profileUsername').textContent = `@${user.username}`;
    document.getElementById('profileBio').textContent = user.bio;
    document.getElementById('postsCount').textContent = posts.length;
    document.getElementById('followersCount').textContent = followers.length;
    document.getElementById('followingCount').textContent = following.length;
    
    const followBtn = document.getElementById('followBtn');
    if (userId === currentUser.id) {
        followBtn.style.display = 'none';
    } else {
        followBtn.style.display = 'block';
        const isFollowing = following.some(f => f.followerId === currentUser.id);
        followBtn.textContent = isFollowing ? 'Following' : 'Follow';
        followBtn.onclick = async () => {
            if (isFollowing) {
                await api.unfollow(currentUser.id, userId);
            } else {
                await api.follow(currentUser.id, userId);
            }
            await loadProfile(userId);
        };
    }
    
    const container = document.getElementById('profilePosts');
    container.innerHTML = '';
    for (const post of posts) {
        container.appendChild(await createPostElement(post));
    }
}

// Load Explore
async function loadExplore() {
    const users = allUsers.filter(u => u.id !== currentUser.id);
    const container = document.getElementById('usersList');
    container.innerHTML = '';
    
    for (const user of users) {
        const following = await api.getFollowing(currentUser.id);
        const isFollowing = following.some(f => f.followingId === user.id);
        
        const userDiv = document.createElement('div');
        userDiv.className = 'user-card';
        userDiv.innerHTML = `
            <div class="user-info-card">
                <span class="user-avatar" onclick="viewProfile(${user.id})">${user.avatar}</span>
                <div class="user-details">
                    <h3 onclick="viewProfile(${user.id})">${user.name}</h3>
                    <p>@${user.username}</p>
                    <p>${user.bio}</p>
                </div>
            </div>
            <button class="btn-primary" onclick="toggleFollowExplore(${user.id}, this)">
                ${isFollowing ? 'Following' : 'Follow'}
            </button>
        `;
        container.appendChild(userDiv);
    }
}

window.toggleFollowExplore = async (userId, btn) => {
    const isFollowing = btn.textContent === 'Following';
    
    if (isFollowing) {
        await api.unfollow(currentUser.id, userId);
        btn.textContent = 'Follow';
    } else {
        await api.follow(currentUser.id, userId);
        btn.textContent = 'Following';
    }
};