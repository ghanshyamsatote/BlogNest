import React from "react";
import { motion } from "framer-motion";

function Hero() {
  return (
    <header
      style={{
        height: "70vh",
        position: "relative",
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        textAlign: "center",
        overflow: "hidden",
        background: "linear-gradient(135deg, #0d0d0d, #1a1a1a)",
        color: "#fff",
      }}
    >
      {/* Floating shapes */}
      <motion.div
        animate={{ y: [0, 15, 0] }}
        transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
        style={{
          position: "absolute",
          width: 180,
          height: 180,
          backgroundColor: "rgba(255,255,255,0.05)",
          borderRadius: "50%",
          top: "10%",
          left: "10%",
        }}
      />
      <motion.div
        animate={{ y: [0, -15, 0] }}
        transition={{ duration: 8, repeat: Infinity, ease: "easeInOut" }}
        style={{
          position: "absolute",
          width: 120,
          height: 120,
          backgroundColor: "rgba(255,255,255,0.08)",
          borderRadius: "50%",
          bottom: "15%",
          right: "15%",
        }}
      />

      {/* Hero Content */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 1 }}
        style={{ position: "relative", zIndex: 2, maxWidth: 700 }}
      >
        <h1 style={{ fontSize: "3rem", fontWeight: 700, color: "#fff" }}>
          Welcome to <span style={{ color: "#00ffff" }}>MyBlog</span>
        </h1>
        <p style={{ fontSize: "1.25rem", color: "#ccc", margin: "1rem 0 2rem" }}>
          Discover insightful articles on <strong>Technology</strong>, <strong>Lifestyle</strong>, and <strong>Travel</strong>.
        </p>
        <button
          style={{
            padding: "0.75rem 2rem",
            borderRadius: "50px",
            border: "none",
            backgroundColor: "#00ffff",
            color: "#000",
            fontWeight: 600,
            cursor: "pointer",
            boxShadow: "0 4px 15px rgba(0,255,255,0.3)",
            transition: "all 0.3s",
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.backgroundColor = "#00d4d4";
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.backgroundColor = "#00ffff";
          }}
        >
          Explore Articles
        </button>
      </motion.div>
    </header>
  );
}

export default Hero;
