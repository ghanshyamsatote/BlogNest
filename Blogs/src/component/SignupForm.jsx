import React, { useState} from "react";
import { TextField, Button, Checkbox, FormControlLabel } from "@mui/material";
import { useForm, Controller } from "react-hook-form";
import IconButton from "@mui/material/IconButton";
import InputAdornment from "@mui/material/InputAdornment";
import { yupResolver } from "@hookform/resolvers/yup";
import { useNavigate } from "react-router-dom";
import { useLoader } from "./LoaderContext";
import { Alert } from "@mui/material";
import { AiOutlineEye, AiOutlineEyeInvisible } from "react-icons/ai";
import * as yup from "yup";
import axios from "axios";
import { auth } from "./firebase"; // <-- use your firebase.js
import { createUserWithEmailAndPassword, sendEmailVerification, updateProfile } from "firebase/auth";

// ------------------ Validation schema ------------------
const schema = yup.object().shape({
  name: yup.string().required("Full Name is required"),
  email: yup.string().email("Invalid email").required("Email is required"),
  password: yup.string()
    .required("Password is required")
    .min(8, "Password must be at least 8 characters")
    .matches(/[A-Z]/, "Password must contain an uppercase letter")
    .matches(/[0-9]/, "Password must contain a number")
    .matches(/[@$!%*?&]/, "Password must contain a special character"),
  cpassword: yup.string()
    .oneOf([yup.ref("password"), null], "Passwords must match"),
  remember: yup.boolean(),
});

function SignupForm() {
  const navigate = useNavigate();
   const { loading, setLoading } = useLoader();
    const [showPassword, setShowPassword] = useState(false);
const [showCPassword, setShowCPassword] = useState(false);
   const [error, setError] = useState("");
  const { handleSubmit, control, formState: { errors } } = useForm({
    resolver: yupResolver(schema),
    defaultValues: {
      name: "",
      email: "",
      password: "",
      cpassword: "",
      remember: false,
    },
  });
const getFriendlyError = (err) => {
  if (err.code && err.code.startsWith("auth/")) {
    switch (err.code) {
      case "auth/email-already-in-use":
        return "This email is already registered. Please login or use a different email.";
      case "auth/invalid-email":
        return "Please enter a valid email address.";
      case "auth/weak-password":
        return "Password is too weak. Must be at least 6 characters.";
      default:
        return "Something went wrong. Please try again.";
    }
  }

  if (err.response) {
    return err.response.data?.message || "Server error. Please try again.";
  }
  if (err.request) {
    return "No response from server. Check your internet connection.";
  }

  return err.message || "Unexpected error. Please try again.";
};

  // ------------------ Handle form submit ------------------
  const onSubmit = async (data) => {
    const { name, email, password } = data;
    try {
       setLoading(true);
      // 1️⃣ Create user in Firebase
      const userCredential = await createUserWithEmailAndPassword(auth, email, password);

      // 2️⃣ Update display name
      await updateProfile(userCredential.user, { displayName: name });

      // 3️⃣ Send verification email
      await sendEmailVerification(userCredential.user);

      alert(" Verification email sent! Please check your inbox.");

      // Redirect to confirm page
      // Pass email to confirm page
      window.location.href = `/confirm?email=${encodeURIComponent(email)}`;

    } catch (err) {
        console.error("Singup error:", err);
    setError(getFriendlyError(err));
    }finally {
      setLoading(false); // hide loader
    }
  };

  // ------------------ JSX Form ------------------
  return (
    <div className="d-flex justify-content-center align-items-center"
      style={{ minHeight: "100vh", background: "linear-gradient(135deg, #667eea, #764ba2)" }}>
      <div className="card p-4 shadow"
        style={{ maxWidth: "400px", width: "100%", borderRadius: "16px", background: "white" }}>
        <h3 className="text-center mb-2">Sign Up</h3>
        <p className="text-center text-muted mb-2">Create your account</p>
        {error && <Alert severity="error" className="mb-3">{error}</Alert>}
        <form onSubmit={handleSubmit(onSubmit)} className="d-flex flex-column gap-2">

          <Controller
            name="name"
            control={control}
            render={({ field }) =>
              <TextField {...field} label="Full Name" size="small" fullWidth
                error={!!errors.name} helperText={errors.name?.message} 
                 onChange={(e) => { field.onChange(e); setError(""); }}/>}
          />

          <Controller
            name="email"
            control={control}
            render={({ field }) =>
              <TextField {...field} label="Email" type="email" size="small" fullWidth
                error={!!errors.email} helperText={errors.email?.message} />}
          />

                    <Controller
            name="password"
            control={control}
            render={({ field }) => (
              <TextField
                {...field}
                label="Password"
                type={showPassword ? "text" : "password"}
                size="small"
                fullWidth
                error={!!errors.password}
                helperText={errors.password?.message}
                InputProps={{
                  endAdornment: (
                    <InputAdornment position="end">
                      <IconButton
                        onClick={() => setShowPassword((prev) => !prev)}
                        edge="end"
                        aria-label={showPassword ? "Hide password" : "Show password"}
                      >
                        {showPassword ? <AiOutlineEyeInvisible /> : <AiOutlineEye />}
                      </IconButton>
                    </InputAdornment>
                  ),
                }}
              />
            )}
          />

          <Controller
            name="cpassword"
            control={control}
            render={({ field }) => (
              <TextField
                {...field}
                label="Confirm Password"
                type={showCPassword ? "text" : "password"}
                size="small"
                fullWidth
                error={!!errors.cpassword}
                helperText={errors.cpassword?.message}
                InputProps={{
                  endAdornment: (
                    <InputAdornment position="end">
                      <IconButton
                        onClick={() => setShowCPassword((prev) => !prev)}
                        edge="end"
                        aria-label={showCPassword ? "Hide confirm password" : "Show confirm password"}
                      >
                        {showCPassword ? <AiOutlineEyeInvisible /> : <AiOutlineEye />}
                      </IconButton>
                    </InputAdornment>
                  ),
                }}
              />
            )}
          />


          <Controller
            name="remember"
            control={control}
            render={({ field }) =>
              <FormControlLabel control={<Checkbox {...field} />} label="Remember me" />}
          />

          <Button type="submit" variant="contained" size="small" fullWidth   disabled={loading}
            style={{
              background: "linear-gradient(90deg, #667eea, #764ba2)",
              color: "white",
              borderRadius: "12px",
              padding: "10px 0",
              fontWeight: 600,
            }}>
            {loading ? (
          <CircularProgress size={24} style={{ color: "white" }} />
        ) : (
          "Sign Up"
        )}
                </Button>

        </form>

        <p className="text-center mt-4">
          Already have an account? <a href="/login" className="text-decoration-none fw-bold">Login</a>
        </p>
      </div>
    </div>
  );
}

export default SignupForm;
