// UserContext.js
import { createContext, useContext, useState, useEffect } from "react";
import axios from "axios";

const UserContext = createContext();

export function UserProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loadingUser, setLoadingUser] = useState(true);

  useEffect(() => {
    const fetchUser = async () => {
      try {
        const res = await axios.get("http://localhost:5000/me", { withCredentials: true });
        console.log(res,"UserContext");
        setUser(res.data); // set user data if logged in
      } catch (err) {
        if (err.response && err.response.status === 401) {
          // No logged-in user
          setUser(null);  // clear user state
        } else {
          console.error("Error fetching user:", err);
        }
      } finally {
        setLoadingUser(false); // stop loading
      }
    };
    fetchUser();
  }, []);

  return (
    <UserContext.Provider value={{ user, setUser, loadingUser }}>
      {children}
    </UserContext.Provider>
  );
}

// Custom hook for easy access
export function useUser() {
  return useContext(UserContext);
}
