import React, { useState, useEffect } from "react";
import Post from "./Post";
import { fetchFilteredPosts } from "../../api/posts";
import { swipePost } from "../../api/swipes";
import { leftSwipePost } from "../../api/leftSwipes";
import { useAuth } from "../../AuthContext";
import { useAppContext } from "../../AppContext";
import "./Feed.css";

const Feed = ({ onRightSwipe, onLeftSwipe }) => {
  const [posts, setPosts] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [direction, setDirection] = useState(null);
  const { user } = useAuth();
  const { addRightSwipedPost } = useAppContext();

  useEffect(() => {
    const fetchPostsData = async () => {
      if (!user || !user.id) return;
      try {
        const fetchedPosts = await fetchFilteredPosts(user.id);
        console.log('Fetched posts:', fetchedPosts); // Debug log
        setPosts(fetchedPosts);
      } catch (err) {
        console.error("Failed to fetch posts:", err);
        setPosts([]);
      }
    };
    fetchPostsData();
  }, [user]);

  const handleSwipe = async (dir) => {
    if (!posts[currentIndex]) return;

    const currentPost = posts[currentIndex];
    setDirection(dir);

    try {
      if (dir === "right") {
        const swipeTime = new Date().toISOString();
        addRightSwipedPost({ ...currentPost, swipedAt: swipeTime });
        await swipePost({
          postId: currentPost.id,
          userId: user.id,
          direction: "RIGHT",
          swipedAt: swipeTime,
        });
        if (onRightSwipe) onRightSwipe(currentPost, user);
      } else {
        await leftSwipePost({
          postId: currentPost.id,
          userId: user.id,
          timestamp: new Date().toISOString(),
        });
        if (onLeftSwipe) onLeftSwipe(currentPost, user);
      }
    } catch (err) {
      console.error(`Failed to save ${dir} swipe:`, err);
    }

    setTimeout(() => {
      setCurrentIndex((prev) => {
        if (dir === "right") return prev + 1;
        if (dir === "left") return Math.max(prev - 1, 0);
        return prev;
      });
      setDirection(null);
    }, 600); // matches CSS animation
  };

  const currentPost = posts[currentIndex];
  const nextPost =
    direction === "right"
      ? posts[currentIndex + 1]
      : direction === "left"
      ? posts[currentIndex - 1]
      : null;

  return (
    <div
      className="feed-wrapper"
      style={{
        background:
          "linear-gradient(to bottom right, #07031c, rgb(71, 85, 105), black)",
      }}
    >
      <div className="feed-center">
        <div className="card-container">
          {currentPost && (
            <div
              key={currentPost.id}
              className={`card ${
                direction === "right"
                  ? "exit-right"
                  : direction === "left"
                  ? "exit-left"
                  : "active"
              }`}
            >
              <div className="card-header">
                <div className="user-avatar">
                  {(currentPost.username || "U")[0].toUpperCase()}
                </div>
                <span>{currentPost.username || "User"}</span>
              </div>
              <div className="card-image">
                <img 
                  src={currentPost.pimage ? (currentPost.pimage.startsWith('http') ? currentPost.pimage : `http://localhost:8060${currentPost.pimage}`) : ''} 
                  alt="post"
                  onError={(e) => { e.target.style.display = 'none'; }}
                />
              </div>
              {currentPost.caption && (
                <div className="card-caption">{currentPost.caption}</div>
              )}
            </div>
          )}

          {nextPost && (
            <div
              key={nextPost.id}
              className={`card ${
                direction === "right" ? "enter-from-left" : "enter-from-right"
              }`}
            >
              <div className="card-header">
                <div className="user-avatar">
                  {(nextPost.username || "U")[0].toUpperCase()}
                </div>
                <span>{nextPost.username || "User"}</span>
              </div>
              <div className="card-image">
                <img 
                  src={nextPost.pimage ? (nextPost.pimage.startsWith('http') ? nextPost.pimage : `http://localhost:8060${nextPost.pimage}`) : ''} 
                  alt="post"
                  onError={(e) => { e.target.style.display = 'none'; }}
                />
              </div>
              {nextPost.caption && (
                <div className="card-caption">{nextPost.caption}</div>
              )}
            </div>
          )}
        </div>

        <div className="buttons-container">
          <button
            onClick={() => handleSwipe("left")}
            className="swipe-btn shadow-lg"
            disabled={currentIndex === 0}
          >
            ⬅
          </button>
          <button
            onClick={() => handleSwipe("right")}
            className="swipe-btn shadow-lg"
            disabled={currentIndex >= posts.length - 1}
          >
            ➡
          </button>
        </div>
      </div>
    </div>
  );
};

export default Feed;
