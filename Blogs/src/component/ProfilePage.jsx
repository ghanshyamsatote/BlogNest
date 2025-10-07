import React, { useState, useEffect } from "react";
import { useParams } from "react-router-dom";
import axios from "axios";
import BlogCard from "./BlogCard";
import Sidebar from "./Sidebar";
import { useLoader } from "./LoaderContext";
import { useUser } from "./UserContext";
import { motion, AnimatePresence } from "framer-motion";
import { Drawer, Box, Typography, IconButton, TextField, List, ListItem, Button, Avatar } from "@mui/material";
import EditIcon from "@mui/icons-material/Edit";
import CloseIcon from "@mui/icons-material/Close";
function ProfilePage() {
  const { id } = useParams(); // Profile being viewed
  const { user } = useUser(); // Logged-in user
  const { setLoading } = useLoader();
  const userId = user?.id;
  console.log(user);
  const [profile, setProfile] = useState(null);
  const [posts, setPosts] = useState([]);
  const [likes, setLikes] = useState({});
  const [showFollowersModal, setShowFollowersModal] = useState(false);
const [showFollowingModal, setShowFollowingModal] = useState(false);
  const [name, setName] = useState("");
const [email, setEmail] = useState("");
const [profileImage, setProfileImage] = useState("");
const [preview, setPreview] = useState("");
const [bio, setBio] = useState( ""); // userBio comes from your loaded user data

const [role, setRole] = useState("");
   const [currentPage, setCurrentPage] = useState(1);
  const postsPerPage = 5; // adjust as needed

  const totalPages = Math.ceil(posts.length / postsPerPage);

  // Get posts for current page
  const indexOfLastPost = currentPage * postsPerPage;
  const indexOfFirstPost = indexOfLastPost - postsPerPage;
  const currentPosts = posts.slice(indexOfFirstPost, indexOfLastPost);

  const handlePageChange = (page) => {
    if (page < 1 || page > totalPages) return;
    setCurrentPage(page);
  };
useEffect(() => {
  if (user) {
    setName(user.name || "");
    setEmail(user.email || "");
    setProfileImage(user.profile_image || "");
    setPreview(user.profile_image || "");
    setRole(user.role || "user");
    setBio(user.bio || "")

  }
}, [user]);
  const [searchTerm, setSearchTerm] = useState("");


  const [commentCounts, setCommentCounts] = useState({});
  const [isFollowing, setIsFollowing] = useState(false);
  const [followers, setFollowers] = useState([]);
  const [following, setFollowing] = useState([]);
  const { setUser } = useUser();
  const [showEditModal, setShowEditModal] = useState(false);
  const filteredFollowers = followers.filter((f) =>
    f.name.toLowerCase().includes(searchTerm.toLowerCase())
  );
  const [showFollowersDrawer, setShowFollowersDrawer] = useState(false);

  // Toggle follow/unfollow
  const handleFollowToggle = async () => {
    try {
      if (isFollowing) {
        await axios.post("http://localhost:5000/api/unfollow", {
          followerId: userId,
          followingId: id,
        });
      } else {
        await axios.post("http://localhost:5000/api/follow", {
          followerId: userId,
          followingId: id,
        });
      }
      // Refresh both followers and following after action
      fetchFollowers();
    } catch (err) {
      console.error(err);
    }
  };
const handleSave = async () => {
  const formData = new FormData();
  formData.append("name", name);
  formData.append("email", email);
  formData.append("bio", bio);
  if (profileImage instanceof File) {
    formData.append("profileImage", profileImage); // actual file
  }

 try {
  let res = await axios.put(`http://localhost:5000/api/users/${userId}`, formData, {
    headers: { "Content-Type": "multipart/form-data" },
  });
  
  // update state with new profile info
  setUser(prev => ({ ...prev, name, email, bio, profileImage: res.data.profileImage || prev.profileImage }));
    console.log(profile,"new one")
  setShowEditModal(false); // close modal
}  catch (err) {
    console.error(err);
    alert("Error updating profile");
  }
};


  // Fetch followers of the profile being viewed
  const fetchFollowers = async () => {
    try {
      const res = await axios.get(`http://localhost:5000/api/${id}/followers`);
      setFollowers(res.data);

      // Check if logged-in user is following this profile
      setIsFollowing(res.data.some(f => f.id === userId));
    } catch (err) {
      console.error(err);
    }
  };

  // Fetch following of the profile being viewed
  const fetchFollowing = async () => {
    try {
      const res = await axios.get(`http://localhost:5000/api/${id}/following`);
      setFollowing(res.data);
    } catch (err) {
      console.error(err);
    }
  };

useEffect(() => {
  if (!userId || !id) return; // wait until both IDs are ready
  fetchFollowers();
  fetchFollowing();
}, [id, userId]);


  // Fetch profile and posts
  useEffect(() => {
    if (!id) return;

    const fetchProfile = async () => {
      setLoading(true);
      try {
        const res = await axios.get(`http://localhost:5000/api/profile/${id}`);
        console.log(res,"profile");
        setProfile(res.data.user);

        // Posts
        const postsRes = await axios.get(`http://localhost:5000/users/${id}/posts`);
        const userPosts = postsRes.data.posts || [];
        
        setPosts(userPosts);

        // Likes & comments
        const likesData = {};
        const commentsData = {};
        await Promise.all(
          userPosts.map(async post => {
            const [likeRes, commentRes] = await Promise.all([
              axios.get(`http://localhost:5000/api/posts/${post.id}/likes`),
              axios.get(`http://localhost:5000/api/posts/${post.id}/comments/count`)
            ]);
            likesData[post.id] = likeRes.data.likes ?? 0;
            commentsData[post.id] = commentRes.data.count ?? 0;
          })
        );
        setLikes(likesData);
        setCommentCounts(commentsData);

      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    fetchProfile();
  }, [id, setLoading]);

  if (!profile) return null;

  return (
    <>
<div className="container-sm mt-5 border-2 px-2 justify-content-center">
  <div className="d-flex justify-content-center mt-5">
  <div className="col-12 col-md-10 col-lg-8 p-4 rounded-4 shadow-sm bg-white">
    {/* Row 1: Avatar + Name + Role + Buttons */}
    <div className="row align-items-center mb-4 justify-content-center">
      <div className="col-md-3 text-center mb-3 mb-md-0">
        {profile.profile_image ? (
          <img
            src={profile.profile_image}
            alt={profile.name}
            className="rounded-circle border border-4 shadow"
            width="130"
            height="130"
            style={{ objectFit: "cover" }}
          />
        ) : (
          <div
            className="rounded-circle bg-primary text-white d-flex align-items-center justify-content-center border border-4 shadow"
            style={{ width: "130px", height: "130px", fontSize: "42px" }}
          >
            {profile.name?.[0]?.toUpperCase() || "U"}
          </div>
        )}
      </div>

      <div className="col-md-9 text-center text-md-start">
        <h2 className="fw-bold">{profile.name}</h2>
        <p className="text-muted">{profile.role || "Member"}</p>

        {user && (
          <div className="mt-2">
            {profile.id === user.id ? (
              <Button
  variant="contained"
  color="primary"
  startIcon={<EditIcon />}
  onClick={() => setShowEditModal(true)}
  sx={{
    borderRadius: "20px",
    textTransform: "none",
    fontWeight: 600,
    px: 3,
    py: 1,
    boxShadow: "0 3px 6px rgba(0,0,0,0.1)",
    "&:hover": {
      boxShadow: "0 5px 12px rgba(0,0,0,0.15)",
    },
  }}
>
  Edit Profile
</Button>
            ) : (
              <button
                className={`btn ${
                  isFollowing ? "btn-secondary" : "btn-outline-primary"
                }`}
                onClick={handleFollowToggle}
              >
                {isFollowing ? "Following" : "Follow"}
              </button>
            )}
          </div>
        )}
      </div>
    </div>

    {/* Row 2: Stats + Bio */}
    <div className="d-flex flex-wrap justify-content-center gap-3 mb-4">
      {[
        { label: "Posts", value: posts.length },
        {
          label: "Followers",
          value: followers.length,
          onClick: () => setShowFollowersDrawer(true),
        },
        {
          label: "Following",
          value: following.length,
          onClick: () => setShowFollowingModal(true),
        },
      ].map((stat, idx) => (
        <div
          key={idx}
          role={stat.onClick ? "button" : "presentation"}
          onClick={stat.onClick}
          className="d-flex flex-column align-items-center justify-content-center p-3 rounded-4 shadow-sm bg-white text-center"
          style={{
            minWidth: "110px",
            transition: "transform 0.2s, box-shadow 0.2s",
            cursor: stat.onClick ? "pointer" : "default",
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.transform = "translateY(-4px)";
            e.currentTarget.style.boxShadow = "0 8px 20px rgba(0,0,0,0.15)";
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.transform = "translateY(0)";
            e.currentTarget.style.boxShadow = "0 4px 12px rgba(0,0,0,0.1)";
          }}
        >
          <h5 className="fw-bold mb-1">{stat.value}</h5>
          <small className="text-muted">{stat.label}</small>
        </div>
      ))}
    </div>

    <div className="col-12 col-md-10 mx-auto">
      <div className="p-4 rounded-4 shadow-sm bg-white text-center">
        <h5 className="fw-semibold mb-2">About</h5>
        <p className="mb-0 text-muted">
          {user?.bio || "This user has not added a bio yet."}
        </p>
      </div>
    </div>
    {/* Row 3: Latest Posts */}
     <div className="mt-4">
      <div className="d-flex justify-content-between align-items-center mb-4 border-bottom pb-2">
  <h4 className="fw-bold text-primary">
    <i className="bi bi-journal-text me-2"></i>Latest Posts
  </h4>
  <span className="badge bg-secondary fs-6">
    {posts.length} {posts.length === 1 ? "Post" : "Posts"}
  </span>
</div>


      {posts.length === 0 ? (
        <p className="text-muted text-center">No posts yet.</p>
      ) : (
        <>
          <AnimatePresence>
            {currentPosts.map((post) => (
              <motion.div
                key={post.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.3 }}
                className="mb-4 d-flex justify-content-center"
              >
                <div style={{ width: "800px" }}>
                  <BlogCard
                    id={post.id}
                    title={post.title}
                    intro={post.intro}
                    image={post.featured_image}
                    author={post.author_name}
                    authorId={post.author_id}
                    authorImage={post.author_image}
                    date={post.date}
                    hashtags={post.hashtags}
                    likes={likes[post.id] ?? 0}
                    commentCount={commentCounts[post.id] ?? 0}
                  />
                </div>
              </motion.div>
            ))}
          </AnimatePresence>

          {/* Pagination Controls */}
          <div className="d-flex justify-content-center gap-2 mt-4">
            <button
              className="btn btn-outline-primary btn-sm"
              onClick={() => handlePageChange(currentPage - 1)}
              disabled={currentPage === 1}
            >
              Previous
            </button>

            {[...Array(totalPages)].map((_, i) => (
              <button
                key={i}
                className={`btn btn-sm ${
                  currentPage === i + 1 ? "btn-primary" : "btn-outline-primary"
                }`}
                onClick={() => handlePageChange(i + 1)}
              >
                {i + 1}
              </button>
            ))}

            <button
              className="btn btn-outline-primary btn-sm"
              onClick={() => handlePageChange(currentPage + 1)}
              disabled={currentPage === totalPages}
            >
              Next
            </button>
          </div>
        </>
      )}
    </div>
  </div>
</div>

</div>






{showEditModal && (
  <div
    className="modal show d-block"
    style={{ backgroundColor: "rgba(0,0,0,0.5)" }}
    tabIndex="-1"
    onClick={() => setShowEditModal(false)} // click outside to close
  >
    <div
      className="modal-dialog modal-dialog-centered modal-lg"
      onClick={(e) => e.stopPropagation()} // prevent closing when clicking inside
    >
      <div className="modal-content rounded-4 shadow-lg border-0">
        {/* Header */}
        <div className="modal-header border-0 pb-0">
          <h4 className="modal-title fw-bold">Edit Profile</h4>
          <button
            type="button"
            className="btn-close"
            onClick={() => setShowEditModal(false)}
          ></button>
        </div>

        {/* Body */}
        <div className="modal-body p-4">
          {/* Profile Image with upload overlay */}
          <div className="text-center mb-4 position-relative d-inline-block">
            {preview ? (
              <img
                src={preview}
                alt="Profile"
                className="rounded-circle border border-3"
                width="120"
                height="120"
                style={{ objectFit: "cover", display: "block" }}
              />
            ) : (
              <div
                className="rounded-circle d-flex align-items-center justify-content-center border border-3"
                style={{
                  width: 120,
                  height: 120,
                  backgroundColor: "#4a90e2",
                  color: "#fff",
                  fontSize: "2rem",
                  fontWeight: "600",
                  display: "block",
                }}
              >
                {name
                  ?.split(" ")
                  .map((n) => n[0])
                  .slice(0, 2)
                  .join("")}
              </div>
            )}

            {/* Camera overlay button */}
            <input
              type="file"
              accept="image/*"
              id="profileFileInput"
              style={{ display: "none" }}
              onChange={(e) => {
                const file = e.target.files[0];
                if (file) {
                  setProfileImage(file);
                  setPreview(URL.createObjectURL(file));
                }
              }}
            />
            <button
              className="btn btn-primary rounded-circle p-2 position-absolute"
              style={{
                bottom: 0,
                right: -10,
                transform: "translate(25%, 15%)",
                boxShadow: "0 2px 6px rgba(0,0,0,0.3)",
              }}
              onClick={() =>
                document.getElementById("profileFileInput").click()
              }
              title="Change Profile Picture"
            >
              <i className="bi bi-camera-fill"></i>
            </button>

            {/* Remove button */}
            {preview && (
              <div className="mt-2">
                <button
                  type="button"
                  className="btn btn-outline-danger btn-sm rounded-pill px-3"
                  onClick={() => {
                    setProfileImage(null);
                    setPreview("");
                  }}
                >
                  Remove
                </button>
              </div>
            )}
          </div>

          {/* Name */}
          <div className="mb-3">
            <label htmlFor="editName" className="form-label fw-semibold">
              Full Name
            </label>
            <input
              type="text"
              className="form-control form-control-lg rounded-pill"
              id="editName"
              placeholder="Enter your name"
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
          </div>

          {/* Email */}
          <div className="mb-3">
            <label htmlFor="editEmail" className="form-label fw-semibold">
              Email Address
            </label>
            <input
              type="email"
              className="form-control form-control-lg rounded-pill"
              id="editEmail"
              placeholder="Enter your email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>
            {/* Bio */}
          <div className="mb-3">
            <label htmlFor="editBio" className="form-label fw-semibold">
              Bio
            </label>
            <textarea
              id="editBio"
              className="form-control form-control-lg rounded-3"
              rows={4}
              placeholder="Write a short bio about yourself..."
              value={bio}
              onChange={(e) => setBio(e.target.value)}
            />
          </div>

          {/* Role */}
          <div className="mb-3">
            <label htmlFor="editRole" className="form-label fw-semibold">
              Role
            </label>
            <input
              type="text"
              className="form-control form-control-lg rounded-pill bg-light"
              id="editRole"
              value={role}
              readOnly
            />
          </div>
        </div>

        {/* Footer */}
        <div className="modal-footer border-0">
          <button
            type="button"
            className="btn btn-light rounded-pill px-4"
            onClick={() => setShowEditModal(false)}
          >
            Cancel
          </button>
          <button
            type="button"
            className="btn btn-primary rounded-pill px-4"
            onClick={() => {
              handleSave();
              setShowEditModal(false);
            }}
          >
            <i className="bi bi-check-lg me-2"></i> Save Changes
          </button>
        </div>
      </div>
    </div>
  </div>
)}



 





 <Drawer
  anchor="right"
  open={showFollowersDrawer}
  onClose={() => setShowFollowersDrawer(false)}
  PaperProps={{ sx: { width: 350 } }}
>
  <Box sx={{ p: 2, borderBottom: "1px solid #ddd", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
    <Typography variant="h6">Followers</Typography>
    <IconButton onClick={() => setShowFollowersDrawer(false)}>
      <CloseIcon />
    </IconButton>
  </Box>

  {/* Search */}
  <Box sx={{ p: 2 }}>
    <TextField
      fullWidth
      size="small"
      placeholder="Search followers..."
      value={searchTerm}
      onChange={(e) => setSearchTerm(e.target.value)}
    />
  </Box>

  {/* Followers List */}
  <List sx={{ overflowY: "auto", maxHeight: "70vh" }}>
    {filteredFollowers.map((f) => {
      const isFollowingUser = following.some((u) => u.id === f.id);
      return (
        <ListItem key={f.id} sx={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <Box sx={{ display: "flex", alignItems: "center" }}>
            {f.profile_image ? (
              <Avatar src={f.profile_image} alt={f.name} sx={{ mr: 2 }} />
            ) : (
              <Avatar sx={{ mr: 2, bgcolor: "#4a90e2" }}>
                {f.name
                  .split(" ")
                  .map((n) => n[0])
                  .slice(0, 2)
                  .join("")}
              </Avatar>
            )}
            <Typography>{f.name}</Typography>
          </Box>

          {user && user.id !== f.id && (
            <Button
              variant={isFollowingUser ? "contained" : "outlined"}
              size="small"
              onClick={async () => {
                try {
                  if (isFollowingUser) {
                    await axios.post("http://localhost:5000/api/unfollow", {
                      followerId: user.id,
                      followingId: f.id,
                    });
                    setFollowing((prev) => prev.filter((u) => u.id !== f.id));
                  } else {
                    await axios.post("http://localhost:5000/api/follow", {
                      followerId: user.id,
                      followingId: f.id,
                    });
                    setFollowing((prev) => [...prev, f]);
                  }
                } catch (err) {
                  console.error(err);
                }
              }}
            >
              {isFollowingUser ? "Following" : "Follow"}
            </Button>
          )}
        </ListItem>
      );
    })}
  </List>
</Drawer>



{/* Following Modal */}
<Drawer
  anchor="right"
  open={showFollowingModal}
  onClose={() => setShowFollowingModal(false)}
  PaperProps={{ sx: { width: 350 } }}
>
  {/* Header */}
  <Box
    sx={{
      p: 2,
      borderBottom: "1px solid #ddd",
      display: "flex",
      justifyContent: "space-between",
      alignItems: "center",
    }}
  >
    <Typography variant="h6">Following</Typography>
    <IconButton onClick={() => setShowFollowingModal(false)}>
      <CloseIcon />
    </IconButton>
  </Box>

  {/* Search Box (optional) */}
  <Box sx={{ p: 2 }}>
    <TextField
      fullWidth
      size="small"
      placeholder="Search following..."
      value={searchTerm} // you can reuse searchTerm or create a new one for following
      onChange={(e) => setSearchTerm(e.target.value)}
    />
  </Box>

  {/* Following List */}
  <List sx={{ overflowY: "auto", maxHeight: "70vh" }}>
    {following
      .filter((f) =>
        f.name.toLowerCase().includes(searchTerm.toLowerCase())
      )
      .map((f) => {
        const isFollowingUser = following.some((u) => u.id === f.id);
        return (
          <ListItem
            key={f.id}
            sx={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
            }}
          >
            <Box sx={{ display: "flex", alignItems: "center" }}>
              {f.profile_image ? (
                <Avatar src={f.profile_image} alt={f.name} sx={{ mr: 2 }} />
              ) : (
                <Avatar sx={{ mr: 2, bgcolor: "#4a90e2" }}>
                  {f.name
                    .split(" ")
                    .map((n) => n[0])
                    .slice(0, 2)
                    .join("")}
                </Avatar>
              )}
              <Typography>{f.name}</Typography>
            </Box>

            {user && user.id !== f.id && (
              <Button
                variant={isFollowingUser ? "contained" : "outlined"}
                size="small"
                onClick={async () => {
                  try {
                    if (isFollowingUser) {
                      await axios.post(
                        "http://localhost:5000/api/unfollow",
                        {
                          followerId: user.id,
                          followingId: f.id,
                        }
                      );
                      setFollowing((prev) =>
                        prev.filter((u) => u.id !== f.id)
                      );
                    } else {
                      await axios.post(
                        "http://localhost:5000/api/follow",
                        {
                          followerId: user.id,
                          followingId: f.id,
                        }
                      );
                      setFollowing((prev) => [...prev, f]);
                    }
                  } catch (err) {
                    console.error(err);
                  }
                }}
              >
                {isFollowingUser ? "Following" : "Follow"}
              </Button>
            )}
          </ListItem>
        );
      })}
  </List>
</Drawer>
   
 

     
    </>
  );
}

export default ProfilePage;
