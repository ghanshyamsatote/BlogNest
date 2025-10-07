import React, {useEffect, useState} from "react";
import axios from "axios";
import { useUser } from "./UserContext";
import { useLoader } from "./LoaderContext";
function Notifications() {
      const { user } = useUser(); // Logged-in user
  const { setLoading } = useLoader();
  const userId = user?.id;
    console.log(userId)
  const [notifications, setNotifications] = useState([]);

useEffect(() => {
  if (!userId) return;

  const fetchNotifications = async () => {
    setLoading(true);
    try {
      const res = await axios.get(`http://localhost:5000/api/notifications/${userId}`);
      setNotifications(res.data);
        console.log(res.data);
      // Mark all as read
      await axios.post(`http://localhost:5000/api/notifications/${userId}/read`);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  fetchNotifications();
}, [userId, setLoading]);


   return (
    <div style={{ width: "100%", maxWidth: "350px", padding: "10px" }}>
  <h5 style={{ fontWeight: "600", marginBottom: "12px", fontSize: "1.1rem", color: "#333" }}>
    Notifications
  </h5>
  <ul style={{ listStyle: "none", padding: 0, margin: 0 }}>
    {notifications.map(n => (
      <li
        key={n.id}
        style={{
          display: "flex",
          alignItems: "center",
          gap: "12px",
          padding: "8px 10px",
          marginBottom: "8px",
          borderRadius: "10px",
          backgroundColor: n.read ? "#f9f9f9" : "#e6f0ff",
          boxShadow: "0 2px 6px rgba(0,0,0,0.05)",
          transition: "all 0.2s",
          cursor: "pointer"
        }}
        onMouseEnter={e => (e.currentTarget.style.backgroundColor = "#dceeff")}
        onMouseLeave={e =>
          (e.currentTarget.style.backgroundColor = n.read ? "#f9f9f9" : "#e6f0ff")
        }
      >
        {/* Avatar */}
        {n.profile_image ? (
          <img
            src={n.profile_image}
            width={40}
            height={40}
            alt={n.actor_name}
            style={{ borderRadius: "50%", objectFit: "cover" }}
          />
        ) : (
          <div
            style={{
              width: 40,
              height: 40,
              borderRadius: "50%",
              backgroundColor: "#4a90e2",
              color: "#fff",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: "0.9rem",
              fontWeight: "600"
            }}
          >
            {n.actor_name
              .split(" ")
              .map(name => name[0])
              .slice(0, 2)
              .join("")}
          </div>
        )}

        {/* Notification Text */}
       <div style={{ flex: 1, display: "flex", flexDirection: "column", gap: "4px" }}>
  <span style={{ fontWeight: n.read ? "400" : "600", color: "#333", fontSize: "0.95rem" }}>
    {n.actor_name}{" "}
    {n.type === "follow"
      ? "followed you"
      : n.type === "like"
      ? "liked your post"
      : n.type === "comment"
      ? "commented on your post"
      : ""}
  </span>

  <span style={{ fontSize: "0.75rem", color: "#888" }}>
    {new Date(n.created_at).toLocaleString()}
  </span>

  {/* Conditional Action Button */}
  {n.type === "follow" && (
  <button
    onClick={async () => {
      try {
        await axios.post(
          `http://localhost:5000/api/follow`,
          {
            followerId: user.id,      // logged-in user (you)
            followingId: n.actor_id,  // the person who followed you
          }
        );
        // update the notification locally so button disappears or changes
        setNotifications(prev =>
          prev.map(item =>
            item.id === n.id ? { ...item, followedBack: true } : item
          )
        );
      } catch (err) {
        console.error(err);
      }
    }}
    style={{
      marginTop: "4px",
      padding: "4px 8px",
      fontSize: "0.75rem",
      color: "#fff",
      backgroundColor: "#4a90e2",
      border: "none",
      borderRadius: "6px",
      cursor: "pointer"
    }}
    disabled={n.followedBack} // optional
  >
    {n.followedBack ? "Following" : "Follow Back"}
  </button>
)}

</div>

      </li>
    ))}
  </ul>
</div>

  );
}
export default Notifications;