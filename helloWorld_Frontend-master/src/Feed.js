import React, { useState, useEffect } from "react";
import { CSSTransition, TransitionGroup } from "react-transition-group";
import Post from "./Components/Feed/Post";
import { fetchPosts } from "./api/posts";
import { swipePost } from "./api/swipes";
import { leftSwipePost } from "./api/leftSwipes";
import { useAuth } from "./AuthContext";
import { useAppContext } from "./AppContext";
import "./Feed.css";

const Feed = ({ onRightSwipe, onLeftSwipe }) => {
  const [posts, setPosts] = useState([]);
  const [index, setIndex] = useState(0);
  const [leftSwiped, setLeftSwiped] = useState([]);
  const [direction, setDirection] = useState(null);
  const { user } = useAuth();
  const { addRightSwipedPost } = useAppContext();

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

  const handleRightSwipe = async () => {
    const post = posts[index];
    if (!post) return;

    const swipeTime = new Date().toISOString();
    setDirection('right');
  
    try {
      // Add to right-swiped posts
      addRightSwipedPost({ ...post, swipedAt: swipeTime });
      
      // Call backend
      await swipePost({
        postId: post.id,
        userId: user.id,
        direction: "RIGHT",
        swipedAt: swipeTime
      });
      
      if (onRightSwipe) onRightSwipe(post, user);

      // Wait for animation then update state
      setTimeout(() => {
        setPosts(prev => prev.filter((p, i) => i !== index));
        setDirection(null);
        
        if (posts.length <= 1) {
          setIndex(0);
        } else if (index >= posts.length - 1) {
          setIndex(0);
        }
      }, 600);
      
    } catch (err) {
      console.error("Failed to save right swipe:", err);
      setDirection(null);
    }
  };

  const handleLeftSwipe = async () => {
    const post = posts[index];
    if (!post) return;

    setDirection('left');
    setLeftSwiped(prev => [...prev, post.id]);
    
    try {
      await leftSwipePost({
        postId: post.id,
        userId: user.id,
        timestamp: new Date().toISOString(),
      });
      
      if (onLeftSwipe) onLeftSwipe(post, user);
      
      // Wait for animation then update state
      setTimeout(() => {
        setDirection(null);
        if (index < posts.length - 1) {
          setIndex(index + 1);
        } else {
          setIndex(0);
        }
      }, 600);
      
    } catch (err) {
      console.error("Failed to save left swipe:", err);
      setDirection(null);
    }
  };

  // Only show posts not left-swiped in current session
  const visiblePosts = posts.filter((p) => !leftSwiped.includes(p.id));
  const currentPost = visiblePosts[index] || null;

  function goToNext() {
    if (index < visiblePosts.length - 1) setIndex(index + 1);
    else if (visiblePosts.length > 0) setIndex(visiblePosts.length - 1);
  }

  function goToPrev() {
    if (index > 0) setIndex(index - 1);
  }

  return (
    <div className="flex flex-col h-full min-h-screen bg-gray-50">
      <div className="flex-1 flex items-center justify-center p-4 w-full">
        <div className="card-container">
          <TransitionGroup component={null}>
            {currentPost && (
              <CSSTransition
                key={currentPost.id}
                timeout={600}
                classNames={direction ? `slide-${direction}` : ''}
                unmountOnExit
              >
                <div className="card">
                  <Post 
                    post={currentPost} 
                    onRightSwipe={handleRightSwipe}
                    onLeftSwipe={handleLeftSwipe}
                  />
                </div>
              </CSSTransition>
            )}
          </TransitionGroup>
        </div>
      </div>
      
      <div className="navigation-buttons">
        <button 
          className="nav-button"
          onClick={handleLeftSwipe}
          disabled={!currentPost}
        >
          ← Previous
        </button>
        <button 
          className="nav-button"
          onClick={handleRightSwipe}
          disabled={!currentPost}
        >
          Next →
        </button>
      </div>
      {!currentPost && (
        <div className="text-center text-gray-500 text-xl py-20">
          No more posts to show.
        </div>
      )}
    </div>
  );
};

export default Feed;