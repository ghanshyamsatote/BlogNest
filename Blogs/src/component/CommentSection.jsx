import React, { useState, useEffect } from "react";
import { BiLike, BiComment, BiShare } from "react-icons/bi";
import axios from "axios";
function CommentsSection({ postId, user, onCommentCountChange }) {
    const [comments, setComments] = useState([]);
  const [newComment, setNewComment] = useState("");
  const [commentCount, setCommentCount] = useState(0);
    const [replyingTo, setReplyingTo] = useState(null); // track which comment is being replied to
  const [replyText, setReplyText] = useState("");
  const [showReplyInputId, setShowReplyInputId] = useState(null);
  const [visibleCount, setVisibleCount] = useState(5); // initial comments
  const [loadingMore, setLoadingMore] = useState(false);

  const handleLoadMore = () => {
    setLoadingMore(true);
    setTimeout(() => {
      setVisibleCount((prev) => prev + 5); // load 5 more each click
      setLoadingMore(false);
    }, 300); // simulate loading delay
  };

  const visibleComments = comments?.slice(0, visibleCount);


  const fetchComments = async () => {
    try {
      const res = await axios.get(
        `http://localhost:5000/api/posts/${postId}/comments`
      );
      if (res.data.success) setComments(res.data.comments);

      const countRes = await axios.get(
        `http://localhost:5000/api/posts/${postId}/comments/count`
      );
      if (countRes.data.success) {
        setCommentCount(countRes.data.count);
        if (onCommentCountChange) onCommentCountChange(countRes.data.count);
      }
    } catch (err) {
      console.error("Error fetching comments:", err);
    }
  };

  useEffect(() => {
    fetchComments();
  }, [postId, onCommentCountChange]);

// Add reply
const handleAddReply = async (commentId) => {
  if (!replyText) return;
  if (!user) return alert("Please login to reply");

  try {
    const res = await axios.post(
  `http://localhost:5000/api/posts/${postId}/comments/${commentId}/replies`,
  { userId: user.id, content: replyText }
);

    if (res.data.success) {
      fetchComments(); // now this works
      setReplyText("");
      setShowReplyInputId(null);
    }
  } catch (err) {
    console.error("Error adding reply:", err);
  }
};

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!newComment.trim()) return;

    try {
      const res = await axios.post(`http://localhost:5000/api/posts/${postId}/comments`, {
        userId: user?.id,
        content: newComment,
      });
      if (res.data.success) {
        setComments([res.data.comment, ...comments]);
        setNewComment("");
        setCommentCount((prev) => prev + 1);
        if (onCommentCountChange) onCommentCountChange(commentCount + 1);
      }
    } catch (err) {
      console.error(err);
    }
  };
  
  return (
      <div className="mt-5">
      <h5 style={{ marginBottom: "1rem", fontWeight: 600 }}>Comments ( {commentCount} ) </h5>

      {/* Add Comment Box */}
      {user ? (
        <div style={{ display: "flex", gap: "10px", marginBottom: "1.5rem" }}>
          {/* Avatar */}
          {user.profile_image ? (
            <img
              src={user.profile_image}
              alt={user.name}
              style={{ width: "40px", height: "40px", borderRadius: "50%", objectFit: "cover" }}
            />
          ) : (
            <div
              style={{
                width: "40px",
                height: "40px",
                borderRadius: "50%",
                backgroundColor: "#ddd",
                display: "flex",
                justifyContent: "center",
                alignItems: "center",
                fontWeight: "bold",
                color: "#555",
              }}
            >
              {user.name?.[0] || "A"}
            </div>
          )}

          <div style={{ flexGrow: 1 }}>
            <textarea
              style={{
                width: "100%",
                borderRadius: "12px",
                border: "1px solid #ccc",
                padding: "8px 12px",
                resize: "none",
                fontFamily: "'Georgia', serif",
                fontSize: "0.95rem",
                outline: "none",
              }}
              rows={2}
              placeholder="Write a comment..."
              value={newComment}
              onChange={(e) => setNewComment(e.target.value)}
            />
            <div style={{ textAlign: "right", marginTop: "6px" }}>
              <button
                onClick={handleSubmit}
                style={{
                  padding: "6px 14px",
                  borderRadius: "20px",
                  border: "none",
                  backgroundColor: "#000000ff",
                  color: "#fff",
                  fontWeight: 500,
                  cursor: "pointer",
                  transition: "all 0.2s",
                }}
                onMouseOver={(e) => (e.currentTarget.style.opacity = 0.85)}
                onMouseOut={(e) => (e.currentTarget.style.opacity = 1)}
              >
                Comment
              </button>
            </div>
          </div>
        </div>
      ) : (
        <p>Please login to comment.</p>
      )}

      {/* Comments List */}
      <div style={{ display: "flex", flexDirection: "column", gap: "20px" }}>
      {visibleComments.map((c) => (
        
        <div
          key={c.id}
          style={{
            display: "flex",
            gap: "12px",
            borderBottom: "1px solid #eee",
            paddingBottom: "12px",
          }}
        >
          {/* Avatar */}
          {c.user_image ? (
            <img
              src={c.user_image}
              alt={c.user_name}
              style={{
                width: "35px",
                height: "35px",
                borderRadius: "50%",
                objectFit: "cover",
              }}
            />
          ) : (
            <div
              style={{
                width: "35px",
                height: "35px",
                borderRadius: "50%",
                backgroundColor: "#ccc",
                display: "flex",
                justifyContent: "center",
                alignItems: "center",
                fontWeight: "bold",
                color: "#555",
              }}
            >
              {c.user_name?.[0] || "A"}
            </div>
          )}

          {/* Comment Content */}
          <div style={{ flexGrow: 1 }}>
            <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
              <span style={{ fontWeight: 600 }}>{c.user_name}</span>
              <span style={{ fontSize: "0.75rem", color: "#777" }}>
                {new Date(c.created_at).toLocaleString()}
              </span>
            </div>
            <p
              style={{
                margin: "4px 0 0",
                fontSize: "0.95rem",
                lineHeight: 1.5,
              }}
            >
              {c.content}
            </p>

            {/* Like + Reply Buttons */}
            <div style={{ display: "flex", gap: "16px", marginTop: "6px", color: "#555" }}>
    <button
    onMouseOver={(e) => (e.currentTarget.style.color = "#007bff")}
    onMouseOut={(e) => (e.currentTarget.style.color = "#555")}
    onClick={async () => {
      if (!user) return alert("Please login to like this comment");
      const res = await axios.post(
        `http://localhost:5000/api/comments/${c.id}/like`,
        { userId: user.id }
      );
      if (res.data.success) {
        // Update likes in state
        fetchComments();
      }
    }}
    style={{ border: "none", background: "none", cursor: "pointer", display: "flex", alignItems: "center", gap: "4px" }}
  >
    <BiLike size={18}color={c.liked_by_user ? "#007bff" : "#555"} />
    <span>{c.likes_count || 0}</span>
  </button>

  <button
    style={{
      display: "flex",
      alignItems: "center",
      gap: "4px",
      border: "none",
      background: "none",
      cursor: "pointer",
      fontSize: "0.9rem",
      color: "#555",
      transition: "color 0.2s",
    }}
    onClick={() => setReplyingTo(replyingTo === c.id ? null : c.id)}
    onMouseOver={(e) => (e.currentTarget.style.color = "#007bff")}
    onMouseOut={(e) => (e.currentTarget.style.color = "#555")}
  >
    <BiComment size={18} /> reply
  </button>
</div>


            {/* Reply Input Box */}
            {replyingTo === c.id && (
              <div style={{ marginTop: "8px" }}>
            
                <input
                  type="text"
                  value={replyText}
                  onChange={(e) => setReplyText(e.target.value)}
                  placeholder="Write a reply..."
                  style={{
                     width: "100%",
                borderRadius: "12px",
                border: "1px solid #ccc",
                padding: "8px 12px",
                resize: "none",
                fontFamily: "'Georgia', serif",
                fontSize: "0.95rem",
                outline: "none",
                  }}
                />

                <div style={{ marginTop: "6px", display: "flex", gap: "8px" }}>
                  
                  <div style={{ marginTop: "6px", display: "flex", gap: "6px" }}>
                  
                  <button
                    onClick={() => handleAddReply(c.id)}
                    style={{
                      padding: "3px 12px",
                      fontSize: "0.8rem",
                      backgroundColor: "#000000ff",
                      color: "#fff",
                      border: "none",
                      borderRadius: "999px", // pill shape
                      cursor: "pointer",
                      boxShadow: "0 1px 2px rgba(0,0,0,0.1)",
                      transition: "background 0.2s",
                    }}
                    onMouseOver={(e) => (e.currentTarget.style.opacity = 0.85)}
                onMouseOut={(e) => (e.currentTarget.style.opacity = 1)}
                  >
                    Reply
                  </button>

                  <button
                    onClick={() => {
                      setReplyText("");
                      setReplyingTo(null);
                    }}
                    style={{
                      padding: "3px 12px",
                      fontSize: "0.8rem",
                      backgroundColor: "#e9ecef",
                      color: "#333",
                      border: "none",
                      borderRadius: "999px", // pill shape
                      cursor: "pointer",
                      boxShadow: "0 1px 2px rgba(0,0,0,0.05)",
                      transition: "background 0.2s",
                    }}
                    onMouseOver={(e) => (e.currentTarget.style.backgroundColor = "#d6d6d6")}
                    onMouseOut={(e) => (e.currentTarget.style.backgroundColor = "#e9ecef")}
                  >
                    Cancel
                  </button>
                </div>

                </div>
              </div>
            )}
                   {/* Nested Replies */}
        {c.replies?.map((reply) => (
          <div
            key={reply.id}
            style={{
              display: "flex",
              gap: "8px",
              marginTop: "12px",
              marginLeft: "40px", // nested indentation
              padding: "8px 12px",
              backgroundColor: "#f5f5f5",
              borderRadius: "12px",
              boxShadow: "0 1px 2px rgba(0,0,0,0.05)",
            }}
          >
            {/* Reply Avatar */}
            {reply.user_image ? (
              <img
             
                src={reply.user_image}
                alt={reply.user_name}
                style={{ width: "32px", height: "32px", borderRadius: "50%", objectFit: "cover" }}
              />
            ) : (
              <div
                style={{
                  width: "32px",
                  height: "32px",
                  borderRadius: "50%",
                  backgroundColor: "#ccc",
                  display: "flex",
                  justifyContent: "center",
                  alignItems: "center",
                  fontWeight: "bold",
                  color: "#555",
                  fontSize: "0.8rem",
                }}
              >
                {reply.user_name?.[0] || "A"}
              </div>
            )}

            {/* Reply Content */}
            <div>
              <div style={{ fontWeight: 600, fontSize: "0.85rem" }}>{reply.user_name}</div>
              <div style={{ fontSize: "0.7rem", color: "#777" }}>
                {new Date(reply.created_at).toLocaleString()}
              </div>
              <div style={{ fontSize: "0.9rem", color: "#555", marginTop: "2px" }}>
                {reply.content}
              </div>
            </div>
          </div>
        ))}



          </div>
        </div>
      ))}
       {visibleCount < comments.length && (
        <div style={{ textAlign: "center", marginTop: "12px" }}>
          <button
            onClick={handleLoadMore}
            disabled={loadingMore}
            style={{
              padding: "6px 16px",
              borderRadius: "999px",
              border: "1px solid #000000ff",
              backgroundColor: "#fff",
              color: "#000000ff",
              cursor: "pointer",
              fontWeight: 600,
              boxShadow: "0 1px 4px rgba(0,0,0,0.1)",
              transition: "all 0.2s",
            }}
            onMouseOver={(e) => (e.currentTarget.style.backgroundColor = "#000000ff", e.currentTarget.style.color = "#fff")}
            onMouseOut={(e) => (e.currentTarget.style.backgroundColor = "#fff", e.currentTarget.style.color = "#000000ff")}
          >
            {loadingMore ? "Loading..." : "Load More Comments"}
          </button>
        </div>
      )}
    </div>

    </div>
  );
}

export default CommentsSection;
