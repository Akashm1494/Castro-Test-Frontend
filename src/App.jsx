import { useState } from 'react';
import StoriesList from './components/StoriesList';
import StoryViewer from './components/StoryViewer';
import storiesData from './data/stories.json';
import './App.css';

function App() {
  const [isViewerOpen, setIsViewerOpen] = useState(false);
  const [selectedStoryIndex, setSelectedStoryIndex] = useState(0);
  const [viewedStories, setViewedStories] = useState(new Set());

  const handleStoryClick = (index) => {
    setSelectedStoryIndex(index);
    setIsViewerOpen(true);
  };

  const handleCloseViewer = () => {
    setIsViewerOpen(false);
  };

  const handleStoryViewed = (index) => {
    setViewedStories(prev => {
      if (prev.has(index)) {
        return prev; // Already viewed, don't update
      }
      return new Set([...prev, index]);
    });
  };

  return (
    <div className="app">
      <StoriesList
        stories={storiesData}
        onStoryClick={handleStoryClick}
        viewedStories={viewedStories}
      />

      {isViewerOpen && (
        <StoryViewer
          stories={storiesData}
          initialIndex={selectedStoryIndex}
          onClose={handleCloseViewer}
          onStoryViewed={handleStoryViewed}
        />
      )}
    </div>
  );
}

export default App;

