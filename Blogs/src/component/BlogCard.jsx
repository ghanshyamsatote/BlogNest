import React, { useState, useRef, useEffect } from "react";
import { Link } from "react-router-dom";
import { BiLike, BiComment, BiShare } from "react-icons/bi";
import { motion, AnimatePresence } from "framer-motion";
import { createPortal } from "react-dom";
function BlogCard({ id, title, intro, image, author, authorId, likes, date, hashtags, commentCount, authorImage }) {
  const [showAuthorPopup, setShowAuthorPopup] = useState(false);
  const authorRef = useRef(null);
  const [popupPos, setPopupPos] = useState({ top: 0, left: 0 });
  let hoverTimeout;
const [tooltipPos, setTooltipPos] = useState({ top: 0, left: 0, placement: "top" });
  // useEffect(() => {
  //   if (showAuthorPopup && authorRef.current) {
  //     const rect = authorRef.current.getBoundingClientRect();
  //     const left = rect.left + window.scrollX;
  //     const top = rect.bottom + window.scrollY + 5;
  //     setPopupPos({ top, left });
  //   }
  // }, [showAuthorPopup]);
useEffect(() => {
  if (showAuthorPopup && authorRef.current) {
    const rect = authorRef.current.getBoundingClientRect();
    const placement = rect.top > 250 ? "top" : "bottom"; // enough space
    const top = placement === "top" ? rect.top - 220 : rect.bottom + 10;
    setTooltipPos({ top: top + window.scrollY, left: rect.left + window.scrollX, placement });
  }
}, [showAuthorPopup]);

  return (
  <div
  className="card mb-4 shadow-sm border rounded-4 overflow-hidden"
  style={{
    transition: "transform 0.2s",
    cursor: "pointer",
    height: "250px",
    padding: "10px",
    borderColor: "#dee2e6" // optional: light gray border
  }}
  onMouseEnter={(e) => (e.currentTarget.style.transform = "translateY(-3px)")}
  onMouseLeave={(e) => (e.currentTarget.style.transform = "translateY(0)")}
>
  <div className="row g-2 h-100">
        {/* Image */}
        <div className="col-md-4 h-100">
            <Link to={`/post/${id}`}>
              <img
                src={image}
                className="img-fluid h-100 w-100 rounded"
                style={{ objectFit: "cover" }}
                alt={title}
              />
            </Link>
          </div>


        {/* Card Body */}
          <div className="col-md-8 h-100 d-flex flex-column">
          <div className="card-body d-flex flex-column h-100">
            {/* Hashtags */}
            <div className="mb-1" style={{ minHeight: "22px" }}>
              {hashtags?.map((tag, index) => (
                <span key={index} className="badge bg-primary me-1">
                  {tag}
                </span>
              ))}
            </div>

            {/* Title */}
            <Link to={`/post/${id}`} className="text-decoration-none text-dark">
              <h5
                className="card-title fw-bold mb-1"
                style={{
                  fontFamily: 'Merriweather, serif',
                  overflow: "hidden",
                  textOverflow: "ellipsis",
                  whiteSpace: "nowrap",
                }}
              >
                {title}
              </h5>
            </Link>

            {/* Intro */}
            <p
              className="card-text text-muted mb-2 flex-grow-1"
              style={{
                display: "-webkit-box",
                WebkitLineClamp: 3,
                WebkitBoxOrient: "vertical",
                overflow: "hidden",
                fontSize: "0.875rem"
              }}
            >
              {intro}
            </p>

            {/* Metrics */}
            <div className="d-flex gap-3 text-muted small mb-2" style={{ fontSize: "0.75rem" }}>
              <span className="d-flex align-items-center gap-1"><BiLike /> {likes}</span>
              <span className="d-flex align-items-center gap-1"><BiComment /> {commentCount}</span>
              <span className="d-flex align-items-center gap-1"><BiShare /></span>
            </div>

            {/* Author Section */}
            <div className="d-flex align-items-center justify-content-between mt-auto position-relative">
  <div
    ref={authorRef}
    className="d-flex align-items-center position-relative"
    onMouseEnter={() => {
      hoverTimeout = setTimeout(() => setShowAuthorPopup(true), 300);
    }}
    onMouseLeave={() => {
      clearTimeout(hoverTimeout);
      setShowAuthorPopup(false);
    }}
  >
    {/* Author Avatar */}
    <Link
      to={`/profile/${authorId}`}
      className="rounded-circle d-flex justify-content-center align-items-center overflow-hidden"
      style={{
        width: "40px",
        height: "40px",
        backgroundColor: authorImage ? "transparent" : "var(--bs-primary)",
        fontWeight: "bold",
        fontSize: "0.9rem",
        color: "white",
      }}
    >
      {authorImage ? (
        <img
          src={authorImage}
          alt={author}
          style={{ width: "100%", height: "100%", objectFit: "cover" }}
        />
      ) : (
        author?.[0]
      )}
    </Link>

    <div className="ms-2">
      <Link
        to={`/profile/${authorId}`}
        className="fw-bold text-dark"
        style={{
          fontSize: "0.9rem",
          textDecoration: showAuthorPopup ? "underline" : "none",
          transition: "text-decoration 0.2s",
        }}
      >
        {author}
      </Link>
      <div className="text-muted" style={{ fontSize: "0.75rem" }}>
        {date ? new Date(date).toLocaleDateString() : ""}
      </div>
    </div>
  </div>

  {/* Read More */}
  <Link
    to={`/post/${id}`}
    className="btn btn-sm btn-outline-primary rounded-pill"
    style={{ fontSize: "0.75rem" }}
  >
    Read More
  </Link>

  {/* Tooltip */}
  {typeof document !== "undefined" &&
    createPortal(
      <AnimatePresence>
        {showAuthorPopup && (
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: tooltipPos.placement === "top" ? 10 : -10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: tooltipPos.placement === "top" ? 10 : -10 }}
            transition={{ duration: 0.2 }}
            style={{
              position: "absolute",
              top: tooltipPos.top,
              left: tooltipPos.left,
              zIndex: 9999,
              width: "240px",
              backgroundColor: "#1a1a1a", // dark theme
              color: "#fff",
              borderRadius: "12px",
              boxShadow: "0 8px 20px rgba(0,0,0,0.5)",
              padding: "15px",
            }}
          >
            <div className="d-flex flex-column align-items-center">
              <div
                className="rounded-circle bg-primary text-white d-flex justify-content-center align-items-center mb-3"
                style={{ width: "60px", height: "60px", fontWeight: "bold", fontSize: "1.25rem" }}
              >
                {authorImage ? (
                  <img
                    src={authorImage}
                    alt={author}
                    style={{ width: "100%", height: "100%", objectFit: "cover" }}
                  />
                ) : (
                  author?.[0]
                )}
              </div>
              <h6 className="mb-1 fw-bold">{author}</h6>
              <p
                className="text-center mb-3"
                style={{ fontSize: "0.75rem", lineHeight: "1.2rem" }}
              >
                Author bio or extra details here. Keep it short and engaging.
              </p>
              <button className="btn btn-primary btn-sm w-100">Follow</button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>,
      document.body
    )}
</div>

          </div>
        </div>
      </div>
    </div>
  );
}

export default BlogCard;
