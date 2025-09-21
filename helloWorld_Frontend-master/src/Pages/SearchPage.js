import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import "./SearchPage.css"; // Styles for search page

const UserProfilePopup = ({ profile, onClose, onMessage }) => {
  if (!profile) return null;

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" onClick={(e) => e.stopPropagation()}>
        {/* Close button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-gray-400 hover:text-white text-2xl font-bold"
          style={{ position: 'absolute', top: '16px', right: '16px' }}
        >
          ×
        </button>

        {/* Profile Image */}
        <div className="flex flex-col items-center">
          <div className="w-32 h-32 rounded-full bg-gradient-to-r from-green-500 to-blue-500 flex items-center justify-center text-white text-lg shadow-lg mb-6">
            {profile.profilePic ? (
              <img 
                src={profile.profilePic.startsWith('http') ? profile.profilePic : `http://localhost:8060${profile.profilePic}`} 
                alt={profile.name || profile.username} 
                className="w-full h-full object-cover rounded-full" 
              />
            ) : (
              <span className="text-3xl font-bold">{(profile.name || profile.username)[0]}</span>
            )}
          </div>

          {/* User Details */}
          <h2 className="text-3xl font-bold text-white mb-2">{profile.name || profile.username}</h2>
          {profile.designation && (
            <p className="text-green-400 font-medium mb-3 text-lg">{profile.designation}</p>
          )}
          {profile.bio && (
            <p className="text-gray-300 text-center mb-4 leading-relaxed">{profile.bio}</p>
          )}
          {profile.email && (
            <p className="text-gray-400 text-sm mb-2">📧 {profile.email}</p>
          )}
          {profile.location && (
            <p className="text-gray-400 text-sm mb-4">📍 {profile.location}</p>
          )}

          {/* Action Buttons */}
          <div className="flex space-x-4 mt-6">
            <button
              onClick={() => onMessage(profile)}
              className="bg-green-600 hover:bg-green-700 text-white px-8 py-3 rounded-lg font-medium transition-colors duration-200 flex items-center"
            >
              💬 Message
            </button>
            <button
              onClick={onClose}
              className="bg-gray-700 hover:bg-gray-600 text-white px-8 py-3 rounded-lg font-medium transition-colors duration-200"
            >
              Close
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

const ProfileCard = ({ profile, onClick }) => (
  <div className="profile-card" onClick={() => onClick(profile)}>
    <div className="thumbnail-container">
      {profile.profilePic ? (
        <img 
          src={profile.profilePic.startsWith('http') ? profile.profilePic : `http://localhost:8060${profile.profilePic}`} 
          alt={profile.name || profile.username} 
          className="thumbnail-image" 
        />
      ) : (
        <div className="thumbnail-placeholder">
          <span className="placeholder-text">{(profile.name || profile.username)[0]}</span>
        </div>
      )}
    </div>
    <div className="card-details">
      <div className="profile-info">
        <div className="avatar-container">
          {profile.profilePic ? (
            <img 
              src={profile.profilePic.startsWith('http') ? profile.profilePic : `http://localhost:8060${profile.profilePic}`} 
              alt={profile.name || profile.username} 
              className="avatar-image" 
            />
          ) : (
            <span className="avatar-placeholder">{(profile.name || profile.username)[0]}</span>
          )}
        </div>
        <div className="text-content">
          <h3 className="profile-name">{profile.name || profile.username}</h3>
          {profile.designation && (
            <p className="profile-designation">{profile.designation}</p>
          )}
        </div>
      </div>
    </div>
  </div>
);

const SearchPage = () => {
  const [query, setQuery] = useState("");
  const [profiles, setProfiles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedProfile, setSelectedProfile] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchUsers = async () => {
      try {
        const res = await fetch("http://localhost:8060/api/users");
        const data = await res.json();
        setProfiles(data);
      } catch {
        setProfiles([]);
      } finally {
        setLoading(false);
      }
    };
    fetchUsers();
  }, []);

  const filtered = profiles.filter((p) =>
    (p.name || p.username || "").toLowerCase().includes(query.toLowerCase()) ||
    (p.designation || "").toLowerCase().includes(query.toLowerCase())
  );

  const handleProfileClick = (profile) => {
    setSelectedProfile(profile);
  };

  const handleClosePopup = () => {
    setSelectedProfile(null);
  };

  const handleMessageUser = (profile) => {
    const username = profile.username || profile.name;
    setSelectedProfile(null); // Close the popup
    navigate(`/chat?user=${encodeURIComponent(username)}`);
  };

  return (
    <div className="search-container">
      <div className="search-input-container">
        <input
          type="text"
          placeholder="Search users by name or designation..."
          className="search-input"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
      </div>
      <div className="cards-container">
        {loading ? (
          <div className="no-results">Loading...</div>
        ) : filtered.length === 0 ? (
          <div className="no-results">No profiles found.</div>
        ) : (
          filtered.map((profile) => (
            <ProfileCard 
              key={profile.id || profile.username} 
              profile={profile} 
              onClick={handleProfileClick}
            />
          ))
        )}
      </div>

      {/* User Profile Popup */}
      {selectedProfile && (
        <UserProfilePopup
          profile={selectedProfile}
          onClose={handleClosePopup}
          onMessage={handleMessageUser}
        />
      )}
    </div>
  );
};

export default SearchPage;
