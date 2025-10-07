import React, { useState } from "react";
import { TextField, Button, Checkbox, FormControlLabel } from "@mui/material";
import { signInWithEmailAndPassword } from "firebase/auth";
import IconButton from "@mui/material/IconButton";
import InputAdornment from "@mui/material/InputAdornment";
import { CircularProgress } from "@mui/material";

import { AiOutlineEye, AiOutlineEyeInvisible } from "react-icons/ai";
import { Alert } from "@mui/material";
import { auth } from "./firebase";
import { useLoader } from "./LoaderContext";
import { useUser } from "./UserContext";
import axios from "axios";
import { useNavigate } from "react-router-dom";
function LoginForm() {
  const { setUser } = useUser();
   const [show, setShow] = useState(false);
   const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const { loading, setLoading } = useLoader();

  const [error, setError] = useState("");
  const navigate = useNavigate();
const getFriendlyError = (err) => {
  // 🔹 Handle Firebase Auth errors
  if (err.code && err.code.startsWith("auth/")) {
    switch (err.code) {
      case "auth/invalid-email":
        return "Please enter a valid email address.";
      case "auth/user-not-found":
        return "No account found with this email.";
      case "auth/wrong-password":
        return "Incorrect password. Please try again.";
      case "auth/too-many-requests":
        return "Too many attempts. Please try again later.";
      default:
        return "Authentication failed. Please try again.";
    }
  }

  // 🔹 Handle Axios errors (backend)
  if (err.response) {
    return err.response.data?.message || "Server error. Please try again.";
  }
  if (err.request) {
    return "No response from server. Check your internet connection.";
  }

  // 🔹 Fallback
  return err.message || "Unexpected error. Please try again.";
};



  const handleLogin = async (e) => {
  e.preventDefault(); // ⬅️ stops page refresh
  setLoading(true);
  setError("");
  try {
    // 1️⃣ Firebase login
    const userCredential = await signInWithEmailAndPassword(auth, email, password);

    // 2️⃣ Get ID token
    const idToken = await userCredential.user.getIdToken();

    // 3️⃣ Send to backend to create session cookie
    let res = await axios.post(
      "http://localhost:5000/login",
      { idToken },
      { withCredentials: true } // important for cookie
    );
      if (res.data.user) {
        setUser(res.data.user);
      } else {
        // ✅ Option 2: If login API does NOT return user info, fetch /me
        const userRes = await axios.get("http://localhost:5000/me", { withCredentials: true });
        setUser(userRes.data);
      }
    

    // 4️⃣ Redirect to protected page
    navigate("/");
  } catch (err) {
    console.error("❌ Login error:", err);
    setError(getFriendlyError(err));
  } finally {
    setLoading(false);
  }
};

  return (
    <div className="d-flex justify-content-center align-items-center" style={{ minHeight: "100vh", background: "linear-gradient(135deg, #667eea, #764ba2)" }}>
      <div className="card p-5 shadow" style={{ maxWidth: "400px", width: "100%", borderRadius: "16px", background: "white" }}>
        <h3 className="text-center mb-3">Welcome Back!</h3>
        <p className="text-center text-muted mb-4">Login to your account</p>
        {error && <Alert severity="error" className="mb-3">{error}</Alert>}
        <form onSubmit={handleLogin} className="d-flex flex-column gap-3">
          <TextField 
            label="Email" 
            size="small"
            variant="outlined" 
            type="email" 
            fullWidth 
            value={email} 
            onChange={(e) => setEmail(e.target.value)} 
          />
           <TextField
      type={show ? "text" : "password"}
      label="Password"
      size="small"
      variant="outlined"
      fullWidth
      value={password}
      onChange={(e) => setPassword(e.target.value)}
      InputProps={{
        endAdornment: (
          <InputAdornment position="end">
            <IconButton
              onClick={() => setShow((s) => !s)}
              edge="end"
              aria-label={show ? "Hide password" : "Show password"}
            >
              {show ? <AiOutlineEyeInvisible /> : <AiOutlineEye />}
            </IconButton>
          </InputAdornment>
        ),
      }}
    />
          

          <div className="d-flex justify-content-between align-items-center">
            <FormControlLabel control={<Checkbox />} label="Remember me" />
            <a href="#" className="text-decoration-none">Forgot password?</a>
          </div>

          <Button 
            type="submit" 
            variant="contained" 
            fullWidth 
             disabled={loading} 
            style={{ background: "linear-gradient(90deg, #667eea, #764ba2)", color: "white", borderRadius: "12px", padding: "10px 0", fontWeight: 600 }}
          >
            {loading ? (
            <CircularProgress size={24} style={{ color: "white" }} />
          ) : (
            "Login"
          )}
          </Button>
        </form>

     

        <p className="text-center mt-4">
            Don't have an account? <a href="/signup" className="text-decoration-none fw-bold">Sign Up</a>
            </p>
      </div>
    </div>
  );
}

export default LoginForm;
