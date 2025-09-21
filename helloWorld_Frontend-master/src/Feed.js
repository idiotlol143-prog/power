import React, { useState, useEffect, useRef } from 'react';
import Post from "./Components/Feed/Post";
import { fetchPosts } from "./api/posts";
import { swipePost } from "./api/swipes";
import { leftSwipePost } from "./api/leftSwipes";
import { useAuth } from "./AuthContext";
import { useAppContext } from "./AppContext";
import "../Feed.css";
import "../Feed.css";

const Feed = ({ onRightSwipe, onLeftSwipe }) => {
  const [posts, setPosts] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [leftSwiped, setLeftSwiped] = useState([]);
  const [isAnimating, setIsAnimating] = useState(false);
  const { user } = useAuth();
  const { addRightSwipedPost } = useAppContext();

  // Refs for card elements
  const cardRefs = useRef([]);
  const timeoutRef = useRef();

  useEffect(() => {
    const fetchPosts = async () => {
      if (!user || !user.id) return;
      
      try {
        const fetchedPosts = await fetchPosts();
        setPosts(fetchedPosts);
      } catch (err) {
        console.error("Failed to fetch posts:", err);
        setPosts([]);
      }
    };
    
    fetchPosts();
  }, [user]);

  const [slideDirection, setSlideDirection] = useState(null);
  const [nextIndex, setNextIndex] = useState(null);

  const showCard = (nextIdx, direction) => {
    if (isAnimating) return;

    setIsAnimating(true);
    setSlideDirection(direction);
    setNextIndex(nextIdx);

    // Clear animation after transition completes
    timeoutRef.current = setTimeout(() => {
      setCurrentIndex(nextIdx);
      setSlideDirection(null);
      setNextIndex(null);
      setIsAnimating(false);
    }, 800);
  };

  const handleSwipe = async (direction) => {
    if (isAnimating || !posts.length) return;
    
    const post = posts[currentIndex];
    if (!post) return;

    // Calculate next index
    const nextIndex = direction === 'right'
      ? (currentIndex + 1) % posts.length
      : (currentIndex - 1 + posts.length) % posts.length;

    try {
      if (direction === 'right') {
        const swipeTime = new Date().toISOString();
        addRightSwipedPost({ ...post, swipedAt: swipeTime });
        await swipePost({
          postId: post.id,
          userId: user.id,
          direction: "RIGHT",
          swipedAt: swipeTime
        });
        if (onRightSwipe) onRightSwipe(post, user);
      } else {
        setLeftSwiped(prev => [...prev, post.id]);
        await leftSwipePost({
          postId: post.id,
          userId: user.id,
          timestamp: new Date().toISOString()
        });
        if (onLeftSwipe) onLeftSwipe(post, user);
      }

      // Trigger the animation
      showCard(nextIndex, direction);
    } catch (err) {
      console.error(`Failed to save ${direction} swipe:`, err);
      setIsAnimating(false);
    }
  };

  const handleRightSwipe = () => handleSwipe('right');
  const handleLeftSwipe = () => handleSwipe('left');

  // Cleanup timeout on unmount
  useEffect(() => {
    return () => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
    };
  }, []);

  // Only show posts not left-swiped in current session
  const visiblePosts = posts.filter((p) => !leftSwiped.includes(p.id));
  const currentPost = visiblePosts[currentIndex] || null;

  // Effect to initialize card positions
  useEffect(() => {
    const fetchPosts = async () => {
      if (!user || !user.id) return;
      
      try {
        const fetchedPosts = await fetchPosts();
        setPosts(fetchedPosts);
      } catch (err) {
        console.error("Failed to fetch posts:", err);
        setPosts([]);
      }
    };
    
    fetchPosts();
  }, [user]);

  return (
    <div 
      className="flex flex-col items-center min-h-screen" 
      style={{
        background: 'linear-gradient(to bottom right, #07031c, rgb(71, 85, 105), black) !important',
      }}>
      <div className="flex-1 flex items-center justify-center w-full max-w-2xl mx-auto">
        <div className="card-container">
          {visiblePosts.map((post, index) => (
            <div
              key={post.id}
              className={`card ${
                index === currentIndex ? 'active' : ''
              } ${
                index === currentIndex && slideDirection === 'right' ? 'sliding-right' : ''
              } ${
                index === currentIndex && slideDirection === 'left' ? 'sliding-left' : ''
              } ${
                index === nextIndex ? 'sliding-center' : ''
              }`}
            >
              <Post post={post} />
            </div>
          ))}
        </div>
      </div>

      <div className="navigation-buttons mb-8">
        <button 
          className="nav-button"
          onClick={handleLeftSwipe}
          disabled={!visiblePosts.length || isAnimating || currentIndex === 0}
        >
          ← Previous
        </button>
        <button 
          className="nav-button"
          onClick={handleRightSwipe}
          disabled={!visiblePosts.length || isAnimating || currentIndex === visiblePosts.length - 1}
        >
          Next →
        </button>
      </div>
      {!visiblePosts.length && (
        <div className="text-center text-gray-500 text-xl mb-8">
          No more posts to show.
        </div>
      )}
    </div>
  );
};

export default Feed;