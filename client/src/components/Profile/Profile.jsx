import axios from "axios";
import { useEffect, useState } from "react";
import "./Profile.css";

const Profile = () => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  const handleLogOut = () => {
    window.location.href = "http://localhost:3000/logout";
  };

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const response = await axios.get("http://localhost:3000/profile", {
          withCredentials: true,
        });
        await new Promise((resolve) => setTimeout(resolve, 2000));
        console.log(response.data);
        setUser(response.data);
      } catch (error) {
        setUser(null);
      } finally {
        setLoading(false);
      }
    };
    fetchProfile();
  }, []);

  if (loading) {
    return (
      <div className="profile">
        <div
          style={{
            width: 200,
            height: 24,
            backgroundColor: "#ddd",
            marginBottom: 8,
          }}
        />
        <div
          style={{
            width: 150,
            height: 16,
            backgroundColor: "#ddd",
            marginBottom: 8,
          }}
        />
        <div
          style={{
            width: 80,
            height: 80,
            borderRadius: "50%",
            backgroundColor: "#ddd",
          }}
        />
        <div
          style={{
            width: 80,
            height: 36,
            backgroundColor: "#ddd",
            margin: "1em",
            borderRadius: "5px",
          }}
        />
      </div>
    );
  }

  if (!user) return <p>Not logged in.</p>;
  return (
    <div className="profile">
      <h2>Hello {user.given_name || user.name}</h2>
      {user.email && <p>{user.email}</p>}
      {user.picture && (
        <img
          src={user.picture}
          alt={user.name}
          style={{ width: 80, borderRadius: "50%" }}
        />
      )}
      <button type="button" onClick={handleLogOut}>
        Log Out
      </button>
    </div>
  );
};

export default Profile;
