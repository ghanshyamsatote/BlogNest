function ConfirmModal({ show, onClose, onConfirm, message }) {
  if (!show) return null;
  return (
    <div style={{
      position: "fixed", top: 0, left: 0, width: "100%", height: "100%",
      backgroundColor: "rgba(0,0,0,0.5)", display: "flex", justifyContent: "center", alignItems: "center",
      zIndex: 1000
    }}>
      <div style={{
        backgroundColor: "#fff", padding: "30px", borderRadius: "10px",
        width: "400px", textAlign: "center"
      }}>
        <p style={{ marginBottom: "20px" }}>{message}</p>
        <button
          onClick={onConfirm}
          style={{ marginRight: "10px", padding: "10px 20px", backgroundColor: "#0d6efd", color: "#fff", border: "none", borderRadius: "5px" }}
        >
          Yes
        </button>
        <button
          onClick={onClose}
          style={{ padding: "10px 20px", borderRadius: "5px", border: "1px solid #ccc" }}
        >
          Cancel
        </button>
      </div>
    </div>
  );
}
export default ConfirmModal;