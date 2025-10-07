require("dotenv").config();
const { Pool } =require("pg");
const expres=require('express');
const app=expres();
const admin=require('firebase-admin');
const cookieParser = require("cookie-parser");
app.use(cookieParser());
const cors=require('cors');
app.use(cors({
  origin: "http://localhost:5173",
  credentials: true,
}));
const multer=require('multer');
const cloudinary=require("./Utils/Cloudinary");
const storage = multer.memoryStorage();
const upload = multer({ storage });
const streamifier = require("streamifier");

const PORT = process.env.PORT || 5000;
app.use(expres.json());
const pool = new Pool({
  user: process.env.PGUSER,
  host: process.env.PGHOST,
  database: process.env.PGDATABASE,
  password: process.env.PGPASSWORD,
  port: process.env.PGPORT,
});
pool.connect()
  .then(() => console.log("✅ Connected to PostgreSQL"))
  .catch(err => console.error("❌ Connection error", err.stack));

  const serviceAccount=require("./myblog-392ff-firebase-adminsdk-fbsvc-a6095bf68b.json");

admin.initializeApp({
  credential: admin.credential.cert(serviceAccount),
});

console.log("✅ Firebase Admin initialized");

app.post("/confirm", async (req, res) => {
  const { uid } = req.body;

  try {
    // 1️⃣ Get user from Firebase Admin
    const userRecord = await admin.auth().getUser(uid);

    if (!userRecord.emailVerified) {
      return res.status(400).json({ error: "Email not verified yet." });
    }

    // 2️⃣ Check if already in DB
    const existing = await pool.query("SELECT * FROM users WHERE firebase_uid=$1", [uid]);
    if (existing.rows.length > 0) {
      return res.json({ message: "User already confirmed." });
    }

    // 3️⃣ Insert into PostgreSQL
    const result = await pool.query(
      `INSERT INTO users (firebase_uid, name, email, profile_image, role, created_at, updated_at)
       VALUES ($1, $2, $3, $4, $5, NOW(), NOW())
       RETURNING *`,
      [
        userRecord.uid,
        userRecord.displayName,
        userRecord.email,
        userRecord.photoURL || null,
        "user"
      ]
    );

    res.json({ message: "User confirmed and stored in PostgreSQL", user: result.rows[0] });

  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
});
app.post("/login", async (req, res) => {
  const { idToken } = req.body;

  try {
    // Verify Firebase ID token
    const decodedToken = await admin.auth().verifyIdToken(idToken);

    // Create a secure cookie for session
    const expiresIn = 60 * 60 * 24 * 5 * 1000; // 5 days
    const sessionCookie = await admin.auth().createSessionCookie(idToken, { expiresIn });

    res.cookie("session", sessionCookie, {
      maxAge: expiresIn,
      httpOnly: true,
      secure: process.env.NODE_ENV === "production", // only HTTPS in prod
    });

    res.json({ message: "Login successful" });
    console.log("login ",res);
  } catch (error) {
    console.error(error);
    res.status(401).json({ error: "Unauthorized" });
  }
});


app.get("/me", async (req, res) => {
  try {
    const sessionCookie = req.cookies.session || "";

    if (!sessionCookie) {
      return res.status(401).json({ error: "Not authenticated" });
    }

    // Verify session cookie
    const decodedClaims = await admin.auth().verifySessionCookie(sessionCookie, true);

    // Fetch user from DB
    const result = await pool.query(
      "SELECT * FROM users WHERE firebase_uid=$1",
      [decodedClaims.uid]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: "User not found in DB" });
    }

    res.json(result.rows[0]);
  } catch (error) {
    console.error("❌ /me error:", error.message);
    res.status(401).json({ error: "Unauthorized" });
  }
});

app.post("/logout", (req, res) => {
  res.clearCookie("session");
  res.json({ message: "Logged out" });
});


app.post("/posts", upload.single("featuredImage"), async (req, res) => {
  try {
    const { title, intro, content, hashtags, authorName, authorEmail, authorId, authorImage, date } = req.body;

    let featuredImageUrl = null;

    if (req.file) {
      // wrap in Promise to await the upload
      featuredImageUrl = await new Promise((resolve, reject) => {
        const stream = cloudinary.uploader.upload_stream(
          { folder: "blog_posts" },
          (error, result) => {
            if (error) return reject(error);
            resolve(result.secure_url);
          }
        );
        streamifier.createReadStream(req.file.buffer).pipe(stream);
      });
    }

    const hashtagsArray = Array.isArray(hashtags) ? hashtags : JSON.parse(hashtags);

    const dbResult = await pool.query(
      `INSERT INTO posts
      (title, intro, content, featured_image, hashtags, author_name, author_email, author_id, author_image, date)
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)
      RETURNING *`,
      [
        title,
        intro,
        content,
        featuredImageUrl, // store Cloudinary URL
        hashtagsArray,
        authorName,
        authorEmail,
        authorId,
        authorImage,
        date
      ]
    );

    res.json({ success: true, post: dbResult.rows[0] });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, error: "Server error" });
  }
});


app.get('/posts', async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT *
       FROM posts
       ORDER BY date DESC` // latest posts first
    );
    res.json({ success: true, posts: result.rows });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, error: 'Server error' });
  }
});
app.get("/posts/:id", async (req, res) => {
  const { id } = req.params;

  try {
    const result = await pool.query("SELECT * FROM posts WHERE id = $1", [id]);
    if (result.rows.length === 0) return res.status(404).json({ error: "Post not found" });
    res.json({ post: result.rows[0] });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Server error" });
  }
});
//fethc spefici post for profile
app.get("/users/:userId/posts", async (req, res) => {
  try {
    const { userId } = req.params;

    const result = await pool.query(
      `SELECT *
       FROM posts
       WHERE author_id = $1
       ORDER BY date DESC`,
      [userId]
    );

    res.json({ success: true, posts: result.rows });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: "Server error" });
  }
});
//still not use or not working
app.delete("/posts/:id", async (req, res) => {
  try {
    const post = await Post.findById(req.params.id);
    if (!post) return res.status(404).send("Post not found");

    // Delete image from Cloudinary
    if (post.featuredImagePublicId) {
      await cloudinary.uploader.destroy(post.featuredImagePublicId);
    }

    // Delete post from DB
    await Post.findByIdAndDelete(req.params.id);

    res.json({ success: true });
  } catch (err) {
    console.error(err);
    res.status(500).send("Server error");
  }
});

// Count likes
app.get("/api/posts/:id/likes", async (req, res) => {
  const { id } = req.params;
  const result = await pool.query("SELECT COUNT(*) FROM likes WHERE post_id = $1", [id]);
  res.json({ likes: parseInt(result.rows[0].count) });
});

// Check if liked
app.get("/api/posts/:id/liked", async (req, res) => {
  const { userId } = req.query;
  const { id } = req.params;
  const result = await pool.query("SELECT 1 FROM likes WHERE user_id = $1 AND post_id = $2", [userId, id]);
  res.json({ liked: result.rows.length > 0 });
});

// Like post
app.post("/api/posts/:id/like", async (req, res) => {
  const { userId } = req.body; // the user who liked the post
  const { id } = req.params;   // post id
  const postId = id;
  const likerId = userId;

  try {
    // Insert into likes table
    await pool.query(
      "INSERT INTO likes (user_id, post_id) VALUES ($1, $2) ON CONFLICT DO NOTHING",
      [likerId, postId]
    );

    // Get the post owner
    const postRes = await pool.query("SELECT author_id FROM posts WHERE id = $1", [postId]);
    if (postRes.rows.length === 0) return res.status(404).json({ error: "Post not found" });

    const postOwnerId = postRes.rows[0].author_id;

    // Insert notification
    if (postOwnerId !== likerId) { // don't notify yourself
      await pool.query(
        `INSERT INTO notifications (user_id, actor_id, type, reference_id)
         VALUES ($1, $2, 'like', $3)`,
        [postOwnerId, likerId, postId]
      );
    }

    res.json({ success: true });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
});


// Unlike post
app.post("/api/posts/:id/unlike", async (req, res) => {
  const { userId } = req.body;
  const { id } = req.params;
  await pool.query("DELETE FROM likes WHERE user_id = $1 AND post_id = $2", [userId, id]);
  res.json({ success: true });
});
// fetch comments with replies
// fetch comments with user info and replies
app.get("/api/posts/:id/comments", async (req, res) => {
  const postId = req.params.id;
  const userId = req.query.userId; // pass current user ID from frontend if logged in

  try {
    // Top-level comments with user info + likes
    const topComments = await pool.query(
      `SELECT c.*, u.name AS user_name, u.profile_image AS user_image,
              (SELECT COUNT(*) FROM comment_likes cl WHERE cl.comment_id = c.id) AS likes_count,
              (SELECT EXISTS(SELECT 1 FROM comment_likes cl WHERE cl.comment_id = c.id AND cl.user_id = $2)) AS liked_by_user
       FROM comments c
       JOIN users u ON c.user_id = u.id
       WHERE c.post_id=$1 AND c.parent_id IS NULL
       ORDER BY c.created_at DESC`,
      [postId, userId || 0] // if user not logged in, pass 0
    );

    // Replies with user info + likes
    const commentsWithReplies = await Promise.all(
      topComments.rows.map(async (comment) => {
        const replies = await pool.query(
          `SELECT r.*, u.name AS user_name, u.profile_image AS user_image,
                  (SELECT COUNT(*) FROM comment_likes cl WHERE cl.comment_id = r.id) AS likes_count,
                  (SELECT EXISTS(SELECT 1 FROM comment_likes cl WHERE cl.comment_id = r.id AND cl.user_id = $2)) AS liked_by_user
           FROM comments r
           JOIN users u ON r.user_id = u.id
           WHERE r.parent_id=$1
           ORDER BY r.created_at ASC`,
          [comment.id, userId || 0]
        );

        return { ...comment, replies: replies.rows };
      })
    );

    res.json({ success: true, comments: commentsWithReplies });
  } catch (err) {
    console.error("Error fetching comments:", err);
    res.status(500).json({ success: false, message: "Server error" });
  }
});




// add new comments
app.post("/api/posts/:id/comments", async (req, res) => {
  const postId = req.params.id;
  const { userId, content } = req.body;

  if (!content) return res.status(400).json({ success: false, message: "Comment cannot be empty" });

  try {
    // Insert the comment
    const newComment = await pool.query(
      "INSERT INTO comments (post_id, user_id, content, created_at) VALUES ($1, $2, $3, NOW()) RETURNING *",
      [postId, userId, content]
    );

    // Get post owner
    const postRes = await pool.query("SELECT author_id FROM posts WHERE id = $1", [postId]);
    if (postRes.rows.length === 0) return res.status(404).json({ error: "Post not found" });

    const postOwnerId = postRes.rows[0].author_id;

    // Insert notification if commenter is not the post owner
    if (postOwnerId !== userId) {
      await pool.query(
        `INSERT INTO notifications (user_id, actor_id, type, reference_id)
         VALUES ($1, $2, 'comment', $3)`,
        [postOwnerId, userId, postId]
      );
    }

    res.json({ success: true, comment: newComment.rows[0] });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
});



// Add a reply to a comment
app.post("/api/posts/:postId/comments/:commentId/replies", async (req, res) => {
  const postId = req.params.postId;
  const parentId = req.params.commentId; // the comment being replied to
  const { userId, content } = req.body;

  if (!content) {
    return res.status(400).json({ success: false, message: "Reply cannot be empty" });
  }

  const newReply = await pool.query(
    "INSERT INTO comments (post_id, user_id, content, parent_id, created_at) VALUES ($1, $2, $3, $4, NOW()) RETURNING *",
    [postId, userId, content, parentId]
  );

  res.json({ success: true, reply: newReply.rows[0] });
});

// GET /api/posts/:postId/comments/count
app.get("/api/posts/:postId/comments/count", async (req, res) => {
  const { postId } = req.params;
  try {
    // For PostgreSQL
    const result = await pool.query(
      "SELECT COUNT(*) AS count FROM comments WHERE post_id = $1",
      [postId]
    );
    res.json({ success: true, count: parseInt(result.rows[0].count) });

    // For MongoDB
    // const count = await Comment.countDocuments({ postId });
    // res.json({ success: true, count });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: "Server error" });
  }
});
// likes for comments
app.post("/api/comments/:id/like", async (req, res) => {
  const commentId = req.params.id;
  const { userId } = req.body;

  try {
    await pool.query(
      `INSERT INTO comment_likes (comment_id, user_id) 
       VALUES ($1, $2) ON CONFLICT DO NOTHING`,
      [commentId, userId]
    );

    // Get updated like count
    const countRes = await pool.query(
      "SELECT COUNT(*) FROM comment_likes WHERE comment_id=$1",
      [commentId]
    );

    res.json({ success: true, likes: parseInt(countRes.rows[0].count) });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: "Server error" });
  }
});
//follow user
app.post("/api/follow", async (req, res) => {
  try {
    const { followerId, followingId } = req.body;

    if (followerId === followingId) {
      return res.status(400).json({ error: "You cannot follow yourself" });
    }

    await pool.query(
      "INSERT INTO followers (follower_id, following_id) VALUES ($1, $2) ON CONFLICT DO NOTHING",
      [followerId, followingId]
    );
    // for nitification
    await pool.query(
      `INSERT INTO notifications (user_id, actor_id, type)
      VALUES ($1, $2, 'follow')`,
      [followingId, followerId]  // Ghanshyam gets notification, actor is Manager
    );

    res.json({ success: true, message: "Followed successfully" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});
//unfollow
app.post("/api/unfollow", async (req, res) => {
  try {
    const { followerId, followingId } = req.body;

    await pool.query(
      "DELETE FROM followers WHERE follower_id=$1 AND following_id=$2",
      [followerId, followingId]
    );

    res.json({ success: true, message: "Unfollowed successfully" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});
// get follower of usser
app.get("/api/:userId/followers", async (req, res) => {
  try {
    const { userId } = req.params;
    const result = await pool.query(
      `SELECT u.id, u.name, u.profile_image
       FROM followers f
       JOIN users u ON f.follower_id = u.id
       WHERE f.following_id = $1`,
      [userId]
    );
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// get following of user
app.get("/api/:userId/following", async (req, res) => {
  try {
    const { userId } = req.params;
    const result = await pool.query(
      `SELECT u.id, u.name, u.profile_image
       FROM followers f
       JOIN users u ON f.following_id = u.id
       WHERE f.follower_id = $1`,
      [userId]
    );
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});
// see other user's profile
app.get('/api/profile/:id', async (req, res) => {
  try {
    const { id } = req.params; // keep it as string, safe for pg parameterized query

    const userQ = await pool.query(
      `SELECT id, name, profile_image, role, created_at
       FROM users
       WHERE id = $1`,
      [id] // pg automatically casts to integer
    );

    if (userQ.rows.length === 0) {
      return res.status(404).json({ message: 'User not found' });
    }

    const postsQ = await pool.query(
  `SELECT id, title, content, featured_image, created_at
   FROM posts
   WHERE author_id = $1
   ORDER BY created_at DESC
   LIMIT 20`,
  [id]
);


    res.json({ user: userQ.rows[0], posts: postsQ.rows });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
});
//for notification
// Get notifications for a user, including follow-back status
app.get("/api/notifications/:userId", async (req, res) => {
  const { userId } = req.params;
  try {
    const result = await pool.query(`
      SELECT 
        n.*, 
        u.name AS actor_name, 
        u.profile_image,
        -- Check if logged-in user already follows this actor
        EXISTS(
          SELECT 1 
          FROM followers f
          WHERE f.follower_id = $1 AND f.following_id = n.actor_id
        ) AS followed_back
      FROM notifications n
      JOIN users u ON n.actor_id = u.id
      WHERE n.user_id = $1
      ORDER BY n.created_at DESC
    `, [userId]);

    res.json(result.rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Server error" });
  }
});



// mark notification as read
app.post("/api/notifications/:id/read", async (req, res) => {
  try {
    const { id } = req.params;
    await pool.query(`UPDATE notifications SET read = TRUE WHERE id = $1`, [id]);
    res.json({ message: "Notification marked as read" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});
//edit the user info
app.put("/api/users/:id", upload.single("profileImage"), async (req, res) => {
  const { id } = req.params;
const { name, email, bio } = req.body;

  let profileImageUrl = null;

  if (req.file) {
    try {
      // Stream buffer to Cloudinary
      const result = await new Promise((resolve, reject) => {
        const stream = cloudinary.uploader.upload_stream(
          { folder: "profiles" },
          (error, result) => {
            if (result) resolve(result);
            else reject(error);
          }
        );
        streamifier.createReadStream(req.file.buffer).pipe(stream);
      });

      profileImageUrl = result.secure_url; // Cloudinary gives hosted URL
    } catch (err) {
      console.error("❌ Cloudinary upload error:", err);
      return res.status(500).json({ error: "Image upload failed" });
    }
  }

  try {
   await pool.query(
  "UPDATE users SET name=$1, email=$2, profile_image=$3, bio=$4, updated_at=NOW() WHERE id=$5",
  [name, email, profileImageUrl, bio, id]
);

    res.json({ message: "Profile updated!", profileImage: profileImageUrl });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Database update failed" });
  }
});

app.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`);
});