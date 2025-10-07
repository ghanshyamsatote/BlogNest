import React, { useRef, useEffect, useState } from "react";
import { Outlet, useLocation } from "react-router-dom";
import Navbar from "./Navbar";
import Footer from "./Footer";
import Loader from "./Loader";
import axios from "axios"; // ✅ Add this
import { useLoader, LoaderProvider } from "./LoaderContext";
function LayoutContent() {
  const location = useLocation();
  const hideNavbar = location.pathname === "/login" || location.pathname === "/signup";

  const blogRef = useRef();
  const [user, setUser] = useState(null);
  const { loading } = useLoader(); 
  // Fetch logged-in user from backend session
  useEffect(() => {
    const fetchUser = async () => {
      try {
        const res = await axios.get("http://localhost:5000/me", {
          withCredentials: true,
        });
        setUser(res.data); // { name, email, profile_image }
      } catch (err) {
    if (err.response && err.response.status === 401) {
      // No logged-in user
      setUser(null);  // clear user state
    } else {
      console.error("Error fetching user:", err);
    }
  }
    };
    fetchUser();
  }, []);

  // Only show Post button if on /blog page
  const showPostButton = location.pathname === "/blog";

  return (
    <div>
      {!hideNavbar && (
        <Navbar
          user={user}
          onPublish={showPostButton ? () => blogRef.current?.publishBlog() : undefined}
        />
      )}
      <main>
        <Outlet context={{ blogRef, user }} />
      </main>
      {!hideNavbar && <Footer />}
      {loading && <Loader />} 
    </div>
  );
}
export default function Layout() {
  return (
    <LoaderProvider>
      <LayoutContent />
    </LoaderProvider>
  );
}