import React from "react";
import sampleImage from "../assets/premium_photo-1758367454070-731d3cc11774.avif";
import { FaTwitter, FaLinkedin, FaInstagram } from "react-icons/fa";

function Sidebar() {
  return (
    <div
  style={{
    position: "sticky",
    top: "100px",
    maxHeight: "calc(100vh - 100px)",
    overflowY: "auto",
    paddingRight: "5px",
  }}
>
  {/* Search Bar */}
  <div className="card mb-4 shadow-sm">
    <div className="card-body">
      <input
        type="text"
        placeholder="Search posts..."
        className="form-control"
      />
    </div>
  </div>

  {/* Author Info */}
  <div className="card mb-4 shadow-sm text-center border-0 rounded-4 overflow-hidden">
  <div style={{ height: "60px", background: "linear-gradient(90deg, #4a90e2, #50e3c2)" }}></div>
  <div className="card-body position-relative">
    <img
      src="{sampleImage}"
      alt="Author"
      style={{
        width: "80px",
        height: "80px",
        borderRadius: "50%",
        objectFit: "cover",
        marginTop: "-40px",
        border: "3px solid #fff",
      }}
    />
    <h5 className="mt-2 mb-0">Sonu Satote</h5>
    <p className="text-muted small mb-2">
      Hi! I write about technology, lifestyle, and personal growth.
    </p>

    {/* Stats */}
    <div className="d-flex justify-content-center text-muted small mb-2">
      <div className="mx-2"><strong>42</strong> Posts</div>
      <div className="mx-2"><strong>1.2K</strong> Followers</div>
      <div className="mx-2"><strong>310</strong> Likes</div>
    </div>

    {/* Follow Button */}
    <button className="btn btn-sm btn-outline-primary rounded-pill px-3">Follow</button>

    {/* Social Links */}
    <div className="d-flex justify-content-center gap-3 mt-3">
      <a href="#"><FaTwitter size={18} color="#1DA1F2" /></a>
      <a href="#"><FaLinkedin size={18} color="#0077B5" /></a>
      <a href="#"><FaInstagram size={18} color="#E4405F" /></a>
    </div>

    {/* Profile Link */}
    <a href="/profile" className="d-block mt-3 small text-primary text-decoration-none">
      View Full Profile →
    </a>
  </div>
</div>


  {/* Categories */}
  <div className="card mb-4 shadow-sm">
    <div className="card-body">
      <h6>Categories</h6>
      <div style={{ display: "flex", gap: "5px", flexWrap: "wrap" }}>
        <span className="badge bg-light text-dark">Technology</span>
        <span className="badge bg-light text-dark">Lifestyle</span>
        <span className="badge bg-light text-dark">Travel</span>
        <span className="badge bg-light text-dark">Productivity</span>
        <span className="badge bg-light text-dark">Health</span>
      </div>
    </div>
  </div>

  {/* Recommended Posts */}
  <div className="card mb-4 shadow-sm">
    <div className="card-body">
      <h6>Recommended Posts</h6>
      <ul style={{ listStyle: "none", padding: 0, margin: 0 }}>
        <li style={{ display: "flex", gap: "8px", marginBottom: "10px", alignItems: "center" }}>
          <img src={sampleImage} alt="post" style={{ width: "50px", height: "50px", objectFit: "cover", borderRadius: "6px" }} />
          <a href="#" style={{ fontSize: "0.9rem", color: "#333", textDecoration: "none" }}>How to Write Professional Blog Posts</a>
        </li>
        <li style={{ display: "flex", gap: "8px", marginBottom: "10px", alignItems: "center" }}>
          <img src={sampleImage} alt="post" style={{ width: "50px", height: "50px", objectFit: "cover", borderRadius: "6px" }} />
          <a href="#" style={{ fontSize: "0.9rem", color: "#333", textDecoration: "none" }}>Top 10 Productivity Tools</a>
        </li>
        <li style={{ display: "flex", gap: "8px", marginBottom: "10px", alignItems: "center" }}>
          <img src={sampleImage} alt="post" style={{ width: "50px", height: "50px", objectFit: "cover", borderRadius: "6px" }} />
          <a href="#" style={{ fontSize: "0.9rem", color: "#333", textDecoration: "none" }}>Mastering JavaScript in 2025</a>
        </li>
      </ul>
    </div>
  </div>

  {/* Newsletter Signup */}
  <div className="card mb-4 shadow-sm text-center p-3" style={{ backgroundColor: "#f7f7f7" }}>
    <h6>Subscribe to Newsletter</h6>
    <p style={{ fontSize: "0.85rem", color: "#555" }}>Get the latest posts straight to your inbox.</p>
    <div style={{ display: "flex", gap: "5px" }}>
      <input type="email" className="form-control" placeholder="Your email" />
      <button className="btn btn-primary">Subscribe</button>
    </div>
  </div>

  {/* Popular Tags */}
  <div className="card mb-4 shadow-sm">
    <div className="card-body">
      <h6>Popular Tags</h6>
      <div style={{ display: "flex", flexWrap: "wrap", gap: "5px" }}>
        <span className="badge bg-secondary">Tech</span>
        <span className="badge bg-secondary">Lifestyle</span>
        <span className="badge bg-secondary">Travel</span>
        <span className="badge bg-secondary">Productivity</span>
        <span className="badge bg-secondary">Health</span>
        <span className="badge bg-secondary">Education</span>
      </div>
    </div>
  </div>
</div>

  );
}

export default Sidebar;
