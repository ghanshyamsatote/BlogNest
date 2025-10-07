import React, { useState, useEffect } from "react";
import axios from "axios";
import Hero from "./Hero";
import BlogCard from "./BlogCard";
import Sidebar from "./Sidebar";
import { useLoader } from "./LoaderContext";
import { motion, AnimatePresence } from "framer-motion";

function Home() {
  const { setLoading } = useLoader();
  const [posts, setPosts] = useState([]);
  const [visibleCount, setVisibleCount] = useState(6);
  const [loadingMore, setLoadingMore] = useState(false);
  const [likes, setLikes] = useState({});
  const [commentCounts, setCommentCounts] = useState({});
  const [featuredPost, setFeaturedPost] = useState(null);

  useEffect(() => {
    const fetchPosts = async () => {
      setLoading(true);
      try {
        const res = await axios.get("http://localhost:5000/posts", { withCredentials: true });
        if (res.data.success) {
          setPosts(res.data.posts);

          // Pick featured post (latest or special)
          setFeaturedPost(res.data.posts[0] || null);

          const likesData = {};
          const commentsData = {};

          await Promise.all(
            res.data.posts.map(async (post) => {
              const [likeRes, commentRes] = await Promise.all([
                axios.get(`http://localhost:5000/api/posts/${post.id}/likes`),
                axios.get(`http://localhost:5000/api/posts/${post.id}/comments/count`),
              ]);
              likesData[post.id] = likeRes.data.likes;
              commentsData[post.id] = commentRes.data.count;
            })
          );

          setLikes(likesData);
          setCommentCounts(commentsData);
        }
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchPosts();
  }, []);

  const handleLoadMore = () => {
    setLoadingMore(true);
    setTimeout(() => {
      setVisibleCount((prev) => prev + 3);
      setLoadingMore(false);
    }, 500);
  };

  return (
    <div className="container-fluid px-4">
     <Hero latestPost={posts[0]} /> {/* Pass the latest post dynamically */}


      <div className="row gx-4 gy-4 mt-4">
        {/* Blog Posts Grid */}
        <div className="col-lg-8">
  <h2 className="mb-4 fw-bold">Latest Posts</h2>
  <AnimatePresence>
    {posts.slice(0, visibleCount).map((post) => (
      <motion.div
        key={post.id}
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.4 }}
        className="mb-4"
      >
        <BlogCard
          id={post.id}
          title={post.title}
          intro={post.intro}
          image={post.featured_image}
          author={post.author_name}
          authorImage={post.author_image}
          authorId={post.author_id}
          date={post.date}
          hashtags={post.hashtags}
          likes={likes[post.id] || 0}
          commentCount={commentCounts[post.id] || 0}
          layout="list" // pass prop for list layout
        />
      </motion.div>
    ))}
  </AnimatePresence>

  {visibleCount < posts.length && (
    <div className="text-center mt-4">
      <button
        className="btn btn-outline-primary rounded-pill fw-bold px-4 py-2 shadow-sm"
        onClick={handleLoadMore}
        disabled={loadingMore}
      >
        {loadingMore ? "Loading..." : "Load More"}
      </button>
    </div>
  )}
</div>


        {/* Sidebar */}
        <div className="col-lg-4">
          <Sidebar /> {/* Sidebar can include popular posts, tags, newsletter */}
        </div>
      </div>
    </div>
  );
}

export default Home;
