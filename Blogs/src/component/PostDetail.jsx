import React, { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import axios from "axios";
import { BiLike, BiComment, BiShare } from "react-icons/bi";
import { useLoader } from "./LoaderContext";
import CommentsSection from "./CommentSection";

function PostDetail() {
  const { id } = useParams();
  const [post, setPost] = useState(null);
  const { setLoading } = useLoader();
  const [likes, setLikes] = useState(0);
const [liked, setLiked] = useState(false);
const [user, setUser] = useState(null);
  const [commentCount, setCommentCount] = useState(0);
// Fetch user (optional)
useEffect(() => {
  const fetchUser = async () => {
    try {
      const res = await axios.get("http://localhost:5000/me", { withCredentials: true });
      setUser(res.data);
    } catch {
      setUser(null);
    }
  };
  fetchUser();
}, []);

// Fetch post (everyone can see)
useEffect(() => {
  const fetchPost = async () => {
    setLoading(true);
    try {
      const res = await axios.get(`http://localhost:5000/posts/${id}`);
      setPost(res.data.post);

      // fetch likes count
      const likeRes = await axios.get(`http://localhost:5000/api/posts/${id}/likes`);
      setLikes(likeRes.data.likes);

   

      // only check if user liked if logged in
      if (user) {
        const check = await axios.get(`http://localhost:5000/api/posts/${id}/liked`, {
          params: { userId: user.id },
        });
        setLiked(check.data.liked);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };
  fetchPost();
}, [id, user, setLoading]);



const handleLikeToggle = async () => {
  if (!user) {
    alert("Please login to like this post!");
    return;
  }

  try {
    if (liked) {
      await axios.post(`http://localhost:5000/api/posts/${id}/unlike`, { userId: user.id });
      setLiked(false);
      setLikes((prev) => prev - 1);
    } else {
      await axios.post(`http://localhost:5000/api/posts/${id}/like`, { userId: user.id });
      setLiked(true);
      setLikes((prev) => prev + 1);
    }
  } catch (err) {
    console.error(err);
  }
};

  if (!post) return <div className="text-center my-5">Loading...</div>;


  return (
     <div className="container my-5">
      <div className="row justify-content-center">
        <div className="col-lg-8 col-md-10">

          {/* Post Title */}
        <h1 style={{
        fontFamily: "'Palatino Linotype', 'Book Antiqua', 'serif'",
        fontWeight: 700,
        fontSize: "2.8rem",
        lineHeight: 1.2,
        marginBottom: "0.5rem"
      }}>
        {post.title}
      </h1>

      {/* Metrics (Likes, Comments, Share) - subtle blog style */}
{/* Interactive Metrics (Like / Comment / Share) */}
<div style={{
  display: "flex",
  gap: "30px",
  marginBottom: "40px",
  fontFamily: "'Georgia', 'Times New Roman', serif",
  fontSize: "0.95rem",
  color: "#555",
}}>
  {/* Like Button */}
  <button 
    style={{
      display: "flex",
      alignItems: "center",
      gap: "6px",
      padding: "6px 12px",
      border: "1px solid #ddd",
      borderRadius: "20px",
      background: liked ? "#ffeded" : "transparent",
      cursor: "pointer",
      transition: "all 0.2s",
      color: liked ? "#e63946" : "#555",
      fontWeight: 500
    }}
    onMouseOver={e => e.currentTarget.style.backgroundColor = liked ? "#ffeded" : "#f5f5f5"}
onMouseOut={e => e.currentTarget.style.backgroundColor = liked ? "#ffeded" : "transparent"}

    onClick={handleLikeToggle}
  >
     <BiLike size={16} /> <span>{likes} Likes</span>
  </button>

  {/* Comment Button */}
  <button 
    style={{
      display: "flex",
      alignItems: "center",
      gap: "6px",
      padding: "6px 12px",
      border: "1px solid #ddd",
      borderRadius: "20px",
      background: "transparent",
      cursor: "pointer",
      transition: "all 0.2s",
      color: "#555",
      fontWeight: 500
    }}
    onMouseOver={e => e.currentTarget.style.backgroundColor = "#f5f5f5"}
    onMouseOut={e => e.currentTarget.style.backgroundColor = "transparent"}
  >
    <BiComment size={16} /> <span>{commentCount} Comments</span>
  </button>

  {/* Share Button */}
  <button 
    style={{
      display: "flex",
      alignItems: "center",
      gap: "6px",
      padding: "6px 12px",
      border: "1px solid #ddd",
      borderRadius: "20px",
      background: "transparent",
      cursor: "pointer",
      transition: "all 0.2s",
      color: "#555",
      fontWeight: 500
    }}
    onMouseOver={e => e.currentTarget.style.backgroundColor = "#f5f5f5"}
    onMouseOut={e => e.currentTarget.style.backgroundColor = "transparent"}
  >
    <BiShare size={16} /> <span>Share</span>
  </button>
</div>



      {/* Author Info - inline with avatar */}
      <div style={{
        display: "flex",
        alignItems: "center",
        gap: "10px",
        marginBottom: "1.5rem",
        fontSize: "0.9rem",
        color: "#555"
      }}>
        {/* Avatar */}
        {post.author_image ? (
          <img
            src={post.author_image}
            alt={post.author_name}
            style={{
              width: "35px",
              height: "35px",
              borderRadius: "50%",
              objectFit: "cover"
            }}
          />
        ) : (
          <div style={{
            width: "35px",
            height: "35px",
            borderRadius: "50%",
            backgroundColor: "#ddd",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            fontSize: "0.85rem",
            color: "#555",
            fontWeight: "500"
          }}>
            {post.author_name?.[0]}
          </div>
        )}

        {/* Name and Date */}
        <div>
          <span style={{ fontWeight: 500 }}>{post.author_name}</span> • {new Date(post.date).toLocaleDateString()}
        </div>
      </div>

      {/* Intro / Lead paragraph */}
      {post.intro && (
        <p style={{
          fontFamily: "'Georgia', 'Times New Roman', serif",
          fontSize: "1.25rem",
          fontWeight: 500,
          lineHeight: 1.9,      // slightly taller for lead paragraph
          color: "#555",
          marginBottom: "25px",
          fontStyle: "italic"
        }}>
          {post.intro}
        </p>
      )}

          {/* Hashtags */}
          <div className="mb-4">
            {post.hashtags.map((tag, i) => (
              <span
                key={i}
                className="badge bg-primary me-1 text-uppercase"
                style={{
                  fontSize: "0.75rem",
                  fontWeight: 600,
                  padding: "0.3rem 0.6rem"
                }}
              >
                {tag.replace("#", "")}
              </span>
            ))}
          </div>

          {/* Featured Image */}
         {post.featured_image && (
  <div className="text-center mb-4">
    <img
      src={post.featured_image}
      alt={post.title}
      style={{
        width: "600px",       // fixed width
        height: "400px",      // fixed height
        borderRadius: "10px",
        objectFit: "cover",   // crop to fit without distortion
        boxShadow: "0 6px 18px rgba(0,0,0,0.1)"
      }}
    />
  </div>
)}


          {/* Post Content */}
          <div style={{
            fontFamily: "'Georgia', 'Times New Roman', serif",
            fontSize: "1.15rem",
            lineHeight: 1.8,
            color: "#333",
            fontWeight: 400,
            marginBottom: "30px",
          }}>
            <div dangerouslySetInnerHTML={{ __html: post.content }} />
          </div>

 
         
          {/* Footer */}
          <div style={{
            fontSize: "0.85rem",
            color: "#777",
            borderTop: "1px solid #eee",
            paddingTop: "15px",
            marginBottom: "30px"
          }}>
            Written by <strong>{post.author_name}</strong> | Published on {new Date(post.date).toLocaleDateString()}
          </div>

          {/* Comments Section */}
          <CommentsSection postId={post.id} user={user}  onCommentCountChange={setCommentCount}/>


        </div>
      </div>
    </div>
  );
}

export default PostDetail;
