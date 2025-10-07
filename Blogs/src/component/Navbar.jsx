import React, {useEffect, useState, useRef} from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { FaPen, FaUserCircle } from "react-icons/fa";
import { FaBell } from "react-icons/fa";
import Notifications from "./Notification";
import axios from "axios";
import { useUser } from "./UserContext";

function Navbar({ onPublish }) {
  const location = useLocation();
  const navigate = useNavigate();
  const { user, setUser } = useUser(); // ✅ use context
    const [showNotifications, setShowNotifications] = useState(false);
   const notificationsRef = useRef(null);
  const toggleNotifications = () => {
    setShowNotifications(!showNotifications);
  };
   useEffect(() => {
    const handleClickOutside = (event) => {
      if (
        notificationsRef.current &&
        !notificationsRef.current.contains(event.target)
      ) {
        setShowNotifications(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);
  console.log(user);
  const handleLogout = async () => {
    try {
      await axios.post("http://localhost:5000/logout", {}, { withCredentials: true });
      setUser(null); // update context on logout
      navigate("/login");
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <nav className="navbar navbar-expand-lg navbar-light bg-white shadow-lg sticky-top">
      <div className="container">
        {/* Logo */}
        <Link className="navbar-brand fw-bold fs-3 text-primary" to="/">
          MyBlog
        </Link>

        {/* Hamburger */}
        <button
          className="navbar-toggler border-0"
          type="button"
          data-bs-toggle="collapse"
          data-bs-target="#navbarNav"
        >
          <span className="navbar-toggler-icon"></span>
        </button>

        {/* Navbar Links */}
        <div className="collapse navbar-collapse" id="navbarNav">
          <ul className="navbar-nav ms-auto align-items-lg-center">
            {/* Home & About */}
            <li className="nav-item">
              <Link
                className={`nav-link ${location.pathname === "/" ? "fw-bold active" : ""}`}
                to="/"
              >
                Home
              </Link>
            </li>
            <li className="nav-item">
              <Link
                className={`nav-link ${location.pathname === "/about" ? "fw-bold active" : ""}`}
                to="/about"
              >
                About
              </Link>
            </li>
             {user && (
    <li className="nav-item ms-3 position-relative">
      <FaBell
        className="cursor-pointer text-primary"
        size={24}
        onClick={toggleNotifications}
        style={{ transition: "transform 0.2s" }}
        onMouseEnter={e => (e.currentTarget.style.transform = "scale(1.2)")}
        onMouseLeave={e => (e.currentTarget.style.transform = "scale(1)")}
      />
      {showNotifications && (
        <div
          ref={notificationsRef}
          style={{
            position: "absolute",
            top: "35px",
            right: 0,
            width: "320px",
            maxHeight: "400px",
            overflowY: "auto",
            backgroundColor: "#fff",
            boxShadow: "0 4px 16px rgba(0,0,0,0.2)",
            borderRadius: "12px",
            zIndex: 2000,
          }}
        >
          <Notifications />
        </div>
      )}
    </li>
  )}
            {/* Write Button */}
            {user && location.pathname !== "/blog" && (
              <li className="nav-item ms-lg-3">
                <Link
                  className="btn d-flex align-items-center fw-bold"
                  to="/blog"
                  style={{
                    borderRadius: "30px",
                    padding: "5px 15px",
                    background: "linear-gradient(90deg, #4a90e2, #357ab7)",
                    color: "#fff",
                    fontSize: "0.9rem",
                    transition: "all 0.2s ease",
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.background = "#fff";
                    e.currentTarget.style.color = "#357ab7";
                    e.currentTarget.style.boxShadow = "0 4px 12px rgba(0,0,0,0.2)";
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.background = "linear-gradient(90deg, #4a90e2, #357ab7)";
                    e.currentTarget.style.color = "#fff";
                    e.currentTarget.style.boxShadow = "none";
                  }}
                >
                  <FaPen style={{ marginRight: "5px", fontSize: "0.9rem" }} /> Write
                </Link>
              </li>
            )}

            {/* Posts Button */}
            {user && location.pathname === "/blog" && (
              <li className="nav-item ms-lg-3">
                <button
                  className="btn fw-bold"
                  onClick={onPublish}
                  style={{
                    borderRadius: "30px",
                    padding: "5px 15px",
                    background: "linear-gradient(90deg, #28a745, #218838)",
                    color: "#fff",
                    fontSize: "0.9rem",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    transition: "all 0.3s ease",
                    border: "none",
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.background = "#fff";
                    e.currentTarget.style.color = "#28a745";
                    e.currentTarget.style.boxShadow = "0 4px 12px rgba(0,0,0,0.2)";
                    e.currentTarget.style.transform = "scale(1.05)";
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.background = "linear-gradient(90deg, #28a745, #218838)";
                    e.currentTarget.style.color = "#fff";
                    e.currentTarget.style.boxShadow = "none";
                    e.currentTarget.style.transform = "scale(1)";
                  }}
                >
                  Publish
                </button>
              </li>
            )}

            {/* Profile / Login */}
            {user ? (
              <div>

              
              <li className="nav-item ms-3 dropdown position-static">
                {/* Profile Icon */}
                <a
                  className="nav-link d-flex align-items-center p-0"
                  href="#!"
                  id="profileDropdown"
                  role="button"
                  data-bs-toggle="dropdown"
                  aria-expanded="false"
                  style={{ transition: "transform 0.2s" }}
                  onMouseEnter={(e) => (e.currentTarget.style.transform = "scale(1.05)")}
                  onMouseLeave={(e) => (e.currentTarget.style.transform = "scale(1)")}
                >
                  {user.profile_image ? (
                    <img
                      src={user.profile_image}
                      alt="profile"
                      className="rounded-circle"
                      width="36"
                      height="36"
                      style={{ objectFit: "cover" }}
                    />
                  ) : (
                    <FaUserCircle size={36} className="text-secondary" />
                  )}
                </a>

                {/* Dropdown menu */}
                <ul
                  className="dropdown-menu dropdown-menu-end p-0"
                  aria-labelledby="profileDropdown"
                  style={{
                    minWidth: "260px",
                    borderRadius: "16px",
                    boxShadow: "0 12px 28px rgba(0,0,0,0.12)",
                    fontFamily: "'Inter', sans-serif",
                    overflow: "hidden",
                    backgroundColor: "#fff",
                    zIndex: 1050,
                  }}
                >
                  {/* User Info Header */}
                  <li
                    className="px-3 py-3 d-flex align-items-center"
                    style={{
                      gap: "12px",
                      backgroundColor: "#f0f4ff",
                      borderBottom: "1px solid #e0e0e0",
                    }}
                  >
                    {user.profile_image ? (
                      <img
                        src={user.profile_image}
                        alt="profile"
                        className="rounded-circle"
                        width="44"
                        height="44"
                        style={{ objectFit: "cover", border: "2px solid #4a90e2" }}
                      />
                    ) : (
                      <FaUserCircle size={44} className="text-primary" />
                    )}
                    <div className="text-truncate">
                      <div className="fw-bold text-dark" style={{ fontSize: "0.95rem" }}>
                        {user.name}
                      </div>
                      <div
                        className="text-muted"
                        style={{
                          fontSize: "0.8rem",
                          whiteSpace: "nowrap",
                          overflow: "hidden",
                          textOverflow: "ellipsis",
                        }}
                      >
                        {user.email}
                      </div>
                    </div>
                  </li>

                  {/* Menu Items */}
                  <li className="list-unstyled">
                    <Link
                      className="dropdown-item d-flex align-items-center py-2 px-3"
                      to={`/profile/${user.id}`}
                      style={{
                        fontSize: "0.9rem",
                        color: "#333",
                        borderRadius: "8px",
                        gap: "8px",
                        margin: "4px 8px",
                        transition: "all 0.2s",
                      }}
                      onMouseEnter={(e) => {
                        e.currentTarget.style.background =
                          "linear-gradient(90deg, #4a90e2, #357ab7)";
                        e.currentTarget.style.color = "#fff";
                      }}
                      onMouseLeave={(e) => {
                        e.currentTarget.style.background = "transparent";
                        e.currentTarget.style.color = "#333";
                      }}
                    >
                      <FaUserCircle /> My Profile
                    </Link>

                    <Link
                      className="dropdown-item d-flex align-items-center py-2 px-3"
                      to="/settings"
                      style={{
                        fontSize: "0.9rem",
                        color: "#333",
                        borderRadius: "8px",
                        gap: "8px",
                        margin: "4px 8px",
                        transition: "all 0.2s",
                      }}
                      onMouseEnter={(e) => {
                        e.currentTarget.style.background =
                          "linear-gradient(90deg, #4a90e2, #357ab7)";
                        e.currentTarget.style.color = "#fff";
                      }}
                      onMouseLeave={(e) => {
                        e.currentTarget.style.background = "transparent";
                        e.currentTarget.style.color = "#333";
                      }}
                    >
                      <FaPen /> Settings
                    </Link>
                  </li>

                  <li>
                    <hr
                      className="dropdown-divider m-0"
                      style={{ borderColor: "#e0e0e0", margin: "4px 0" }}
                    />
                  </li>

                  {/* Logout Button */}
                  <li className="list-unstyled">
                    <button
                      className="dropdown-item d-flex align-items-center py-2 px-3 text-danger"
                      style={{
                        fontSize: "0.9rem",
                        borderRadius: "8px",
                        gap: "8px",
                        margin: "4px 8px",
                        transition: "all 0.2s",
                      }}
                      onMouseEnter={(e) => {
                        e.currentTarget.style.backgroundColor = "#ffe6e6";
                      }}
                      onMouseLeave={(e) => {
                        e.currentTarget.style.backgroundColor = "transparent";
                      }}
                      onClick={handleLogout}
                    >
                      <FaUserCircle /> Logout
                    </button>
                  </li>
                </ul>
              </li>
            
              </div>
            ) : (
              <li className="nav-item ms-3">
                <Link className="btn btn-outline-primary rounded-pill px-4 py-1" to="/login">
                  Login
                </Link>
              </li>
            )}
          </ul>
        </div>
      </div>
    </nav>
  );
}

export default Navbar;
