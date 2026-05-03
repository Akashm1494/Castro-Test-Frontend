import { useState, useEffect, useRef } from 'react';
import Loader from './Loader';
import '../styles/story.css';

function StoryViewer({ stories, initialIndex, onClose, onStoryViewed }) {
    const [currentIndex, setCurrentIndex] = useState(initialIndex);
    const [isLoading, setIsLoading] = useState(true);
    const [progress, setProgress] = useState(0);
    const [isPaused, setIsPaused] = useState(false);

    const startTimeRef = useRef(null);
    const pausedTimeRef = useRef(0);
    const pauseStartRef = useRef(null);
    const animationFrameRef = useRef(null);
    const viewedRef = useRef(new Set()); // Track which stories have been marked as viewed

    // Mark story as viewed when progress reaches 100%
    useEffect(() => {
        if (progress >= 99 && !isLoading && !viewedRef.current.has(currentIndex)) {
            viewedRef.current.add(currentIndex);
            onStoryViewed(currentIndex);
        }
    }, [progress, currentIndex, isLoading, onStoryViewed]);

    // Auto-advance to next story after 5 seconds
    useEffect(() => {
        if (isLoading || isPaused) return;

        const timer = setTimeout(() => {
            if (currentIndex < stories.length - 1) {
                // Mark as viewed before moving to next
                if (!viewedRef.current.has(currentIndex)) {
                    viewedRef.current.add(currentIndex);
                    onStoryViewed(currentIndex);
                }
                setCurrentIndex(currentIndex + 1);
                setIsLoading(true);
                setProgress(0);
                pausedTimeRef.current = 0;
                startTimeRef.current = null;
            } else {
                // Last story - mark as viewed and close
                if (!viewedRef.current.has(currentIndex)) {
                    viewedRef.current.add(currentIndex);
                    onStoryViewed(currentIndex);
                }
                onClose();
            }
        }, 5000);

        return () => clearTimeout(timer);
    }, [currentIndex, isLoading, isPaused, stories.length, onClose, onStoryViewed]);

    // Progress bar animation
    useEffect(() => {
        if (isLoading) {
            setProgress(0);
            pausedTimeRef.current = 0;
            startTimeRef.current = null;
            return;
        }

        if (isPaused) {
            if (animationFrameRef.current) {
                cancelAnimationFrame(animationFrameRef.current);
            }
            if (!pauseStartRef.current) {
                pauseStartRef.current = Date.now();
            }
            return;
        } else {
            if (pauseStartRef.current) {
                pausedTimeRef.current += Date.now() - pauseStartRef.current;
                pauseStartRef.current = null;
            }
        }

        if (!startTimeRef.current) {
            startTimeRef.current = Date.now();
        }

        const duration = 5000;

        const updateProgress = () => {
            const elapsed = Date.now() - startTimeRef.current - pausedTimeRef.current;
            const newProgress = Math.min((elapsed / duration) * 100, 100);
            setProgress(newProgress);

            if (newProgress < 100 && !isPaused) {
                animationFrameRef.current = requestAnimationFrame(updateProgress);
            }
        };

        animationFrameRef.current = requestAnimationFrame(updateProgress);

        return () => {
            if (animationFrameRef.current) {
                cancelAnimationFrame(animationFrameRef.current);
            }
        };
    }, [isLoading, isPaused, currentIndex]);

    // Handle manual navigation
    const handlePrevious = () => {
        if (currentIndex > 0) {
            setCurrentIndex(currentIndex - 1);
            setIsLoading(true);
            setProgress(0);
            startTimeRef.current = null;
            pausedTimeRef.current = 0;
            pauseStartRef.current = null;
        }
    };

    const handleNext = () => {
        if (currentIndex < stories.length - 1) {
            // Mark current story as viewed before moving to next
            if (!viewedRef.current.has(currentIndex)) {
                viewedRef.current.add(currentIndex);
                onStoryViewed(currentIndex);
            }
            setCurrentIndex(currentIndex + 1);
            setIsLoading(true);
            setProgress(0);
            startTimeRef.current = null;
            pausedTimeRef.current = 0;
            pauseStartRef.current = null;
        } else {
            // Last story - mark as viewed and close
            if (!viewedRef.current.has(currentIndex)) {
                viewedRef.current.add(currentIndex);
                onStoryViewed(currentIndex);
            }
            onClose();
        }
    };

    // Handle image load
    const handleImageLoad = () => {
        setIsLoading(false);
        startTimeRef.current = Date.now();
    };

    // Handle long press to pause
    const handleTouchStart = (e) => {
        if (e.target.closest('.nav-zone-left') || e.target.closest('.nav-zone-right')) {
            return;
        }
        setIsPaused(true);
    };

    const handleTouchEnd = () => {
        setIsPaused(false);
    };

    const handleMouseDown = (e) => {
        if (e.target.closest('.nav-zone-left') || e.target.closest('.nav-zone-right')) {
            return;
        }
        setIsPaused(true);
    };

    const handleMouseUp = () => {
        setIsPaused(false);
    };

    return (
        <div className="story-viewer">
            <div className="story-viewer-content">
                {/* Close button */}
                <button className="close-button" onClick={onClose}>
                    ✕
                </button>

                {/* User info */}
                <div className="story-user-info">
                    <div className="story-user-avatar">
                        <img src={stories[currentIndex].image} alt="User" />
                    </div>
                    <span className="story-username">Story {stories[currentIndex].id}</span>
                </div>

                {/* Progress bars */}
                <div className="progress-container">
                    {stories.map((_, index) => (
                        <div
                            key={index}
                            className={`progress-bar ${index < currentIndex ? 'completed' : ''}`}
                        >
                            <div
                                className="progress-fill"
                                style={{
                                    width: index === currentIndex ? `${progress}%` : index < currentIndex ? '100%' : '0%'
                                }}
                            ></div>
                        </div>
                    ))}
                </div>

                {/* Story image */}
                <div
                    className="story-image-container"
                    onTouchStart={handleTouchStart}
                    onTouchEnd={handleTouchEnd}
                    onMouseDown={handleMouseDown}
                    onMouseUp={handleMouseUp}
                    onMouseLeave={handleMouseUp}
                >
                    {isLoading && <Loader />}
                    <img
                        src={stories[currentIndex].image}
                        alt={`Story ${stories[currentIndex].id}`}
                        onLoad={handleImageLoad}
                        className={`story-image ${!isLoading ? 'fade-in' : ''}`}
                    />
                </div>

                {/* Navigation zones */}
                <div className="nav-zones">
                    <div className="nav-zone nav-zone-left" onClick={handlePrevious}></div>
                    <div className="nav-zone nav-zone-right" onClick={handleNext}></div>
                </div>
            </div>
        </div>
    );
}

export default StoryViewer;
