-- Create Database
CREATE DATABASE social_media;
USE social_media;

-- Users Table
CREATE TABLE users (
    id INT PRIMARY KEY AUTO_INCREMENT,
    username VARCHAR(50) UNIQUE NOT NULL,
    password VARCHAR(255) NOT NULL,
    name VARCHAR(100) NOT NULL,
    bio TEXT,
    avatar VARCHAR(10) DEFAULT '👤',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Posts Table
CREATE TABLE posts (
    id INT PRIMARY KEY AUTO_INCREMENT,
    user_id INT NOT NULL,
    content TEXT NOT NULL,
    timestamp BIGINT NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- Likes Table
CREATE TABLE likes (
    id INT PRIMARY KEY AUTO_INCREMENT,
    post_id INT NOT NULL,
    user_id INT NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (post_id) REFERENCES posts(id) ON DELETE CASCADE,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    UNIQUE KEY unique_like (post_id, user_id)
);

-- Comments Table
CREATE TABLE comments (
    id INT PRIMARY KEY AUTO_INCREMENT,
    post_id INT NOT NULL,
    user_id INT NOT NULL,
    content TEXT NOT NULL,
    timestamp BIGINT NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (post_id) REFERENCES posts(id) ON DELETE CASCADE,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- Follows Table
CREATE TABLE follows (
    id INT PRIMARY KEY AUTO_INCREMENT,
    follower_id INT NOT NULL,
    following_id INT NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (follower_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (following_id) REFERENCES users(id) ON DELETE CASCADE,
    UNIQUE KEY unique_follow (follower_id, following_id),
    CHECK (follower_id != following_id)
);

-- Insert Sample Data
INSERT INTO users (username, password, name, bio, avatar) VALUES
('alice', 'password123', 'Alice Johnson', 'Love photography 📸', '👩'),
('bob', 'password123', 'Bob Smith', 'Tech enthusiast 💻', '👨'),
('carol', 'password123', 'Carol White', 'Artist & designer 🎨', '👩‍🎨');

INSERT INTO posts (user_id, content, timestamp) VALUES
(1, 'Beautiful sunset today! 🌅', UNIX_TIMESTAMP(NOW() - INTERVAL 1 HOUR) * 1000),
(2, 'Just learned React hooks, they are amazing!', UNIX_TIMESTAMP(NOW() - INTERVAL 2 HOUR) * 1000),
(3, 'Working on a new design project', UNIX_TIMESTAMP(NOW() - INTERVAL 3 HOUR) * 1000);

INSERT INTO likes (post_id, user_id) VALUES
(1, 2), (1, 3), (2, 1), (3, 1), (3, 2);

INSERT INTO comments (post_id, user_id, content, timestamp) VALUES
(1, 2, 'Stunning colors!', UNIX_TIMESTAMP(NOW() - INTERVAL 50 MINUTE) * 1000),
(2, 1, 'Welcome to the club!', UNIX_TIMESTAMP(NOW() - INTERVAL 100 MINUTE) * 1000);

INSERT INTO follows (follower_id, following_id) VALUES
(1, 2), (1, 3), (2, 1), (3, 1);

-- Indexes for Performance
CREATE INDEX idx_posts_user_id ON posts(user_id);
CREATE INDEX idx_posts_timestamp ON posts(timestamp);
CREATE INDEX idx_comments_post_id ON comments(post_id);
CREATE INDEX idx_likes_post_id ON likes(post_id);
CREATE INDEX idx_follows_follower ON follows(follower_id);
CREATE INDEX idx_follows_following ON follows(following_id);