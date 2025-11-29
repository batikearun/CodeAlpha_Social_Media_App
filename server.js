const express = require('express');
const cors = require('cors');
const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// In-memory database (replace with MongoDB/PostgreSQL in production)
let db = {
  users: [
    { id: 1, username: 'alice', password: 'password123', name: 'Alice Johnson', bio: 'Love photography 📸', avatar: '👩' },
    { id: 2, username: 'bob', password: 'password123', name: 'Bob Smith', bio: 'Tech enthusiast 💻', avatar: '👨' },
    { id: 3, username: 'carol', password: 'password123', name: 'Carol White', bio: 'Artist & designer 🎨', avatar: '👩‍🎨' }
  ],
  posts: [
    { id: 1, userId: 1, content: 'Beautiful sunset today! 🌅', timestamp: Date.now() - 3600000, likes: [2, 3] },
    { id: 2, userId: 2, content: 'Just learned React hooks, they are amazing!', timestamp: Date.now() - 7200000, likes: [1] },
    { id: 3, userId: 3, content: 'Working on a new design project', timestamp: Date.now() - 10800000, likes: [1, 2] }
  ],
  comments: [
    { id: 1, postId: 1, userId: 2, content: 'Stunning colors!', timestamp: Date.now() - 3000000 },
    { id: 2, postId: 2, userId: 1, content: 'Welcome to the club!', timestamp: Date.now() - 6000000 }
  ],
  follows: [
    { followerId: 1, followingId: 2 },
    { followerId: 1, followingId: 3 },
    { followerId: 2, followingId: 1 },
    { followerId: 3, followingId: 1 }
  ]
};

let nextUserId = 4;
let nextPostId = 4;
let nextCommentId = 3;

// Auth Routes
app.post('/api/auth/login', (req, res) => {
  const { username, password } = req.body;
  const user = db.users.find(u => u.username === username && u.password === password);
  
  if (user) {
    const { password, ...userWithoutPassword } = user;
    res.json({ success: true, user: userWithoutPassword });
  } else {
    res.status(401).json({ success: false, message: 'Invalid credentials' });
  }
});

app.post('/api/auth/register', (req, res) => {
  const { username, password, name, bio } = req.body;
  
  if (db.users.find(u => u.username === username)) {
    return res.status(400).json({ success: false, message: 'Username already exists' });
  }
  
  const newUser = {
    id: nextUserId++,
    username,
    password,
    name,
    bio: bio || '',
    avatar: '👤'
  };
  
  db.users.push(newUser);
  const { password: pwd, ...userWithoutPassword } = newUser;
  res.json({ success: true, user: userWithoutPassword });
});

// User Routes
app.get('/api/users', (req, res) => {
  const users = db.users.map(({ password, ...user }) => user);
  res.json(users);
});

app.get('/api/users/:id', (req, res) => {
  const user = db.users.find(u => u.id === parseInt(req.params.id));
  if (user) {
    const { password, ...userWithoutPassword } = user;
    res.json(userWithoutPassword);
  } else {
    res.status(404).json({ message: 'User not found' });
  }
});

app.put('/api/users/:id', (req, res) => {
  const userId = parseInt(req.params.id);
  const { name, bio, avatar } = req.body;
  
  const userIndex = db.users.findIndex(u => u.id === userId);
  if (userIndex !== -1) {
    db.users[userIndex] = { ...db.users[userIndex], name, bio, avatar };
    const { password, ...userWithoutPassword } = db.users[userIndex];
    res.json(userWithoutPassword);
  } else {
    res.status(404).json({ message: 'User not found' });
  }
});

// Post Routes
app.get('/api/posts', (req, res) => {
  const posts = [...db.posts].sort((a, b) => b.timestamp - a.timestamp);
  res.json(posts);
});

app.get('/api/posts/user/:userId', (req, res) => {
  const posts = db.posts
    .filter(p => p.userId === parseInt(req.params.userId))
    .sort((a, b) => b.timestamp - a.timestamp);
  res.json(posts);
});

app.post('/api/posts', (req, res) => {
  const { userId, content } = req.body;
  
  const newPost = {
    id: nextPostId++,
    userId,
    content,
    timestamp: Date.now(),
    likes: []
  };
  
  db.posts.unshift(newPost);
  res.json(newPost);
});

app.delete('/api/posts/:id', (req, res) => {
  const postId = parseInt(req.params.id);
  db.posts = db.posts.filter(p => p.id !== postId);
  db.comments = db.comments.filter(c => c.postId !== postId);
  res.json({ success: true });
});

// Like Routes
app.post('/api/posts/:id/like', (req, res) => {
  const postId = parseInt(req.params.id);
  const { userId } = req.body;
  
  const post = db.posts.find(p => p.id === postId);
  if (post) {
    if (!post.likes.includes(userId)) {
      post.likes.push(userId);
    }
    res.json(post);
  } else {
    res.status(404).json({ message: 'Post not found' });
  }
});

app.post('/api/posts/:id/unlike', (req, res) => {
  const postId = parseInt(req.params.id);
  const { userId } = req.body;
  
  const post = db.posts.find(p => p.id === postId);
  if (post) {
    post.likes = post.likes.filter(id => id !== userId);
    res.json(post);
  } else {
    res.status(404).json({ message: 'Post not found' });
  }
});

// Comment Routes
app.get('/api/posts/:postId/comments', (req, res) => {
  const comments = db.comments
    .filter(c => c.postId === parseInt(req.params.postId))
    .sort((a, b) => a.timestamp - b.timestamp);
  res.json(comments);
});

app.post('/api/comments', (req, res) => {
  const { postId, userId, content } = req.body;
  
  const newComment = {
    id: nextCommentId++,
    postId,
    userId,
    content,
    timestamp: Date.now()
  };
  
  db.comments.push(newComment);
  res.json(newComment);
});

app.delete('/api/comments/:id', (req, res) => {
  const commentId = parseInt(req.params.id);
  db.comments = db.comments.filter(c => c.id !== commentId);
  res.json({ success: true });
});

// Follow Routes
app.get('/api/follows/followers/:userId', (req, res) => {
  const followers = db.follows.filter(f => f.followingId === parseInt(req.params.userId));
  res.json(followers);
});

app.get('/api/follows/following/:userId', (req, res) => {
  const following = db.follows.filter(f => f.followerId === parseInt(req.params.userId));
  res.json(following);
});

app.post('/api/follows', (req, res) => {
  const { followerId, followingId } = req.body;
  
  const exists = db.follows.find(f => f.followerId === followerId && f.followingId === followingId);
  if (!exists) {
    db.follows.push({ followerId, followingId });
  }
  
  res.json({ success: true });
});

app.delete('/api/follows', (req, res) => {
  const { followerId, followingId } = req.body;
  db.follows = db.follows.filter(f => !(f.followerId === followerId && f.followingId === followingId));
  res.json({ success: true });
});

// Start server
const PORT = process.env.PORT || 3001;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});