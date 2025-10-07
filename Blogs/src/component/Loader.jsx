// Loader.jsx
import React from "react";
import Lottie from "lottie-react";
import animationData from "../Cb7IP9TTC1 (1).json";

export default function Loader() {
  return (
    <div
      style={{
        position: "fixed",
        top: 0,
        left: 0,
        width: "100vw",
        height: "100vh",
        background: "rgba(255,255,255,0.7)",
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        zIndex: 9999,
      }}
    >
      <Lottie animationData={animationData} loop={true} style={{ width: 200, height: 200 }} />
    </div>
  );
}
