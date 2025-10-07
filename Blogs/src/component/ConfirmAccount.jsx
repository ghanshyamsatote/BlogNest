import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { auth } from "./firebase";
import axios from "axios";
function ConfirmAccount() {
  const navigate = useNavigate();
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  const checkVerification = async () => {
    setLoading(true);
    try {
      const user = auth.currentUser;
      if (!user) {
        setMessage("Please login with the same email first.");
        setLoading(false);
        return;
      }

      // Reload user to get latest emailVerified status
      await user.reload();

      if (!user.emailVerified) {
        setMessage("Email not verified yet. Please check your inbox.");
        setLoading(false);
        return;
      }

      // Call backend to store in PostgreSQL
      await axios.post("http://localhost:5000/confirm", {
        uid: user.uid,
        name: user.displayName,
        email: user.email,
        photoURL: user.photoURL || null,
      });

      setMessage("✅ Email verified! Redirecting to login...");
      setTimeout(() => navigate("/login"), 2000);
    } catch (err) {
      console.error(err);
      setMessage("Something went wrong.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="d-flex justify-content-center align-items-center"
      style={{ minHeight: "100vh", background: "linear-gradient(135deg, #667eea, #764ba2)" }}
    >
      <div
        className="card p-4 shadow"
        style={{ maxWidth: "400px", width: "100%", borderRadius: "16px", background: "white" }}
      >
        <h3 className="text-center mb-2">Confirm Your Account</h3>
        <p className="text-center text-muted mb-2">
          Click the button below after verifying your email
        </p>

        <button
          onClick={checkVerification}
          className="btn"
          style={{
            background: "linear-gradient(90deg, #667eea, #764ba2)",
            color: "white",
            borderRadius: "12px",
            padding: "10px 0",
            fontWeight: 600,
            width: "100%",
          }}
          disabled={loading}
        >
          {loading ? "Confirming..." : "Confirm Account"}
        </button>

        {message && (
          <p className="text-center mt-3" style={{ color: message.includes("not verified") ? "red" : "green" }}>
            {message}
          </p>
        )}

        <p className="text-center mt-4">
          Already verified? <a href="/login" className="text-decoration-none fw-bold">Login</a>
        </p>
      </div>
    </div>
  );
}

export default ConfirmAccount;
