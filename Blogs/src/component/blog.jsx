import React, { useState, forwardRef, useImperativeHandle } from "react";
import ReactQuill from "react-quill";
import "react-quill/dist/quill.snow.css";
import { useOutletContext,useNavigate } from "react-router-dom";
import { useLoader } from "./LoaderContext";
import axios from "axios";
import Swal from "sweetalert2";
import ConfirmModal from "./ConfirmModal";
const Blog = forwardRef((props, ref) => {
 const { setLoading } = useLoader();
  const [title, setTitle] = useState("");
  const [intro, setIntro] = useState("");
  const [introError, setIntroError] = useState("");
  const [formError, setFormError] = useState(""); // Add this at the top

  const [content, setContent] = useState("");
  const [contentError, setContentError] = useState("");
  const [showConfirm, setShowConfirm] = useState(false);
  const [featuredImage, setFeaturedImage] = useState(null);
  const [currentTag, setCurrentTag] = useState("");
  const [hashtags, setHashtags] = useState([]);
  const [hashtagError, setHashtagError] = useState("");
    const [titleError, setTitleError] = useState("");

   
  const date = new Date().toLocaleDateString();
const navigate = useNavigate();
 const { blogRef, user } = useOutletContext();
 console.log(user,"profile");;
const maxTitleChars = 60; 
const handleTitleChange = (e) => {
  const value = e.target.value;
  if (value.length <= maxTitleChars) {
    setTitle(value);
    setTitleError("");
  } else {
    setTitleError(`Maximum ${maxTitleChars} characters allowed`);
  }
};
const maxIntroWords = 60;
const maxIntroLines = 5;

const handleIntroChange = (e) => {
  const value = e.target.value;
  const lines = value.split("\n");
  const words = value.trim().split(/\s+/);

  if (lines.length > maxIntroLines) {
    setIntroError(`Maximum ${maxIntroLines} lines allowed`);
  } else if (words.length > maxIntroWords) {
    setIntroError(`Maximum ${maxIntroWords} words allowed`);
  } else {
    setIntroError("");
    setIntro(value);
  }
};
const maxContentChars = 1000;   // max characters
const maxContentLines = 50;
const handleContentChange = (value) => {
  // Remove HTML tags to get plain text
  const plainText = value.replace(/<[^>]+>/g, "");

  // Count lines
  const lines = plainText.split(/\r\n|\r|\n/).length;

  if (plainText.length > maxContentChars) {
    setContentError(`Warning: Maximum ${maxContentChars} characters allowed`);
  } else if (lines > maxContentLines) {
    setContentError(`Warning: Maximum ${maxContentLines} lines allowed`);
  } else {
    setContentError("");
  }

  setContent(value);
};

  const handleTagKeyDown = (e) => {
    if (e.key === "Enter" && currentTag.trim() !== "") {
      e.preventDefault();

      if (hashtags.length >= 5) {
        setHashtagError("You can add up to 5 hashtags only");
        return;
      }

      const newTag = `#${currentTag.replace(/^#/, "").trim()}`;
      if (!hashtags.includes(newTag)) {
        setHashtags([...hashtags, newTag]);
        setCurrentTag("");
        setHashtagError("");
      }
    }
  };

  const removeTag = (tag) => {
    setHashtags(hashtags.filter(t => t !== tag));
  };

const handlePublishClick = () => {
  // Field-level validations
  if (!featuredImage) {
    setFormError("📸 Please upload a featured image!");
    return;
  }
  if (!intro.trim()) {
    setFormError("✍️ Please add a short intro!");
    return;
  }
  if (!content.trim()) {
    setFormError("📝 Content cannot be empty!");
    return;
  }
  if (hashtags.length < 1) {
    setFormError("🔖 Add at least one hashtag!");
    return;
  }

  // All good → show confirmation modal
  setFormError("");
  setShowConfirm(true);
};
const handleSubmit = async () => {

  if (hashtags.length < 1) return setHashtagError("Add at least 1 hashtag");
  setShowConfirm(false); // hide modal
  setLoading(true);

  // 2️⃣ Prepare form data
  const formData = new FormData();
  formData.append("title", title);
  formData.append("intro", intro);
  formData.append("content", content);
  if (featuredImage) formData.append("featuredImage", featuredImage);
  formData.append("hashtags", JSON.stringify(hashtags));
  formData.append("authorName", user.name);
  formData.append("authorEmail", user.email);
  formData.append("authorId",user.id);
  formData.append("authorImage", user.profile_image || "");
  formData.append("date", date);

  

  try {
    // 3️⃣ Show loader
    console.log(formData);
    setLoading(true);
    const res = await axios.post("http://localhost:5000/posts", formData, {
      withCredentials: true,
      headers: { "Content-Type": "multipart/form-data" },
    });
     setLoading(false);
    if (res.data.success) {
      // 4️⃣ Success popup
    

      // 5️⃣ Clear the form
      setTitle("");
      setIntro("");
      setContent("");
      setFeaturedImage(null);
      setHashtags([]);
      setTitleError("");
setIntroError("");
setContentError("");
setHashtagError("");


      // 6️⃣ Redirect to homepage
      navigate("/");
    }
  } catch (err) {
      setLoading(false);
    console.error(err);
    
  } 
};


useImperativeHandle(ref, () => ({
  publishBlog: handlePublishClick
}));


  return (
    <div style={{ maxWidth: "800px", margin: "50px auto", padding: "0 20px" }}>
              {formError && (
  <div style={{
    backgroundColor: formError.includes("✅") ? "#d4edda" : "#fff3cd",
    color: formError.includes("✅") ? "#155724" : "#856404",
    padding: "10px 15px",
    borderRadius: "5px",
    marginBottom: "15px",
    border: formError.includes("✅") ? "1px solid #c3e6cb" : "1px solid #ffeeba",
  }}>
    {formError}
  </div>
)}
      {/* Title */}
      <input
        type="text"
        placeholder="Title your blog post..."
        value={title}
        onChange={handleTitleChange}
        style={{
          width: "100%",
          fontSize: "2.5rem",
          fontWeight: "700",
          border: "none",
          outline: "none",
          marginBottom: "15px",
          textAlign: "center",
          fontFamily: "'Merriweather', serif",
        }}
      />
        {titleError && <small style={{ color: "red" }}>{titleError}</small>}

      {/* Featured Image */}
      <div style={{ display: "flex", justifyContent: "center", alignItems: "center", marginBottom: "30px", gap: "20px" }}>
        <div
          style={{
            width: "300px",
            height: "200px",
            border: "2px dashed #ccc",
            borderRadius: "10px",
            display: "flex",
            justifyContent: "center",
            alignItems: "center",
            overflow: "hidden",
            backgroundColor: "#f8f8f8",
          }}
        >
          {featuredImage ? (
            <img
              src={URL.createObjectURL(featuredImage)}
              alt="Featured"
              style={{ width: "100%", height: "100%", objectFit: "cover" }}
            />
          ) : (
            <span style={{ color: "#aaa" }}>No image selected</span>
          )}
        </div>

        <div>
          <input
            type="file"
            id="upload"
            style={{ display: "none" }}
            onChange={e => setFeaturedImage(e.target.files[0])}
          />
          <label
            htmlFor="upload"
            style={{
              padding: "10px 20px",
              backgroundColor: "#0d6efd",
              color: "#fff",
              borderRadius: "5px",
              cursor: "pointer",
              fontWeight: "bold",
            }}
          >
            Upload Image
          </label>
        </div>
      </div>

      {/* Author Info */}
      <div className="d-flex align-items-center mb-3">
  {user?.profile_image ? (
    <img
      src={user.profile_image}
      alt="author"
      className="rounded-circle me-2"
      style={{ width: "40px", height: "40px", objectFit: "cover" }}
    />
  ) : (
    <div
      className="rounded-circle bg-primary text-white d-flex justify-content-center align-items-center me-2"
      style={{ width: "40px", height: "40px", fontWeight: "bold" }}
    >
      {user?.name ? user.name[0].toUpperCase() : "?"}
    </div>
  )}
  <small className="text-muted">
    {user?.name || "Anonymous"} • {new Date(date).toLocaleDateString()}
  </small>
</div>


      {/* Intro */}
      <textarea
        placeholder="Write a short intro..."
        value={intro}
        onChange={handleIntroChange}
        style={{
          width: "100%",
          fontSize: "1.2rem",
          padding: "10px",
          borderRadius: "8px",
          border: "1px solid #ccc",
          marginBottom: "20px",
          resize: "vertical",
           height: "150px"
        }}
      />
      {introError && <small style={{ color: "red" }}>{introError}</small>}


      {/* Hashtags Input */}
      <div style={{ marginBottom: "20px" }}>
        <input
          type="text"
          placeholder="Type a tag and press Enter (max 5)"
          value={currentTag}
          onChange={(e) => setCurrentTag(e.target.value)}
          onKeyDown={handleTagKeyDown}
          style={{
            width: "100%",
            padding: "8px 10px",
            borderRadius: "8px",
            border: "1px solid #ccc",
          }}
        />
        {hashtagError && <small style={{ color: "red" }}>{hashtagError}</small>}
        <div
          style={{
            marginTop: "10px",
            display: "flex",
            gap: "10px",
            flexWrap: "wrap",
          }}
        >
          {hashtags.map((tag) => (
            <span
              key={tag}
              style={{
                backgroundColor: "#0d6efd",
                color: "#fff",
                padding: "5px 10px",
                borderRadius: "20px",
                cursor: "pointer",
              }}
              onClick={() => removeTag(tag)}
            >
              {tag} &times;
            </span>
          ))}
        </div>
      </div>

      {/* Content Editor */}
      <ReactQuill
        theme="snow"
        value={content}
         onChange={handleContentChange}
        placeholder="Start writing your blog..."
        style={{
          minHeight: "400px",
          fontSize: "1.1rem",
          fontFamily: "'Roboto', sans-serif",
          lineHeight: "1.8",
          padding: "20px",
          borderRadius: "8px",
          boxShadow: "0 4px 12px rgba(0,0,0,0.05)",
          marginBottom: "20px",
        }}
      />
      {contentError && <small style={{ color: "red" }}>{contentError}</small>}


<ConfirmModal
  show={showConfirm}
  message="Do you want to publish this post?"
  onClose={() => setShowConfirm(false)}
  onConfirm={handleSubmit}
/>

    </div>
    
  );
})

export default Blog;
