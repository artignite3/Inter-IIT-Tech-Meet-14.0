"use client";
import React, { useState, useEffect, useRef } from "react";
import Card_ps from "./card_ps";

interface CarouselProps {
  cards: Array<{
    id: string;
    domain: string;
    name: string;
    companyLogo: string;
    pdf: string;
  }>;
}

const Carousel: React.FC<CarouselProps> = ({ cards }) => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [cardsPerView, setCardsPerView] = useState(2);
  const [isClient, setIsClient] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [startX, setStartX] = useState(0);
  const [currentX, setCurrentX] = useState(0);
  const [dragOffset, setDragOffset] = useState(0);
  const carouselRef = useRef<HTMLDivElement>(null);
  const animationRef = useRef<number | null>(null);

  const getCardsPerView = () => {
    if (typeof window !== "undefined") {
      if (window.innerWidth < 640) return 1;
      if (window.innerWidth < 1024) return 1;
      return 2;
    }
    return 2;
  };

  useEffect(() => {
    setIsClient(true);
    setCardsPerView(getCardsPerView());

    const handleResize = () => {
      setCardsPerView(getCardsPerView());
      const newMaxIndex = Math.max(0, cards.length - getCardsPerView());
      setCurrentIndex((prev) => Math.min(prev, newMaxIndex));
    };

    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, [cards.length]);

  const maxIndex = Math.max(0, cards.length - cardsPerView);
  
  const totalDots = maxIndex + 1; // Total number of possible positions
  const currentDot = currentIndex; // Current position

  const nextSlide = () => {
    if (currentIndex < maxIndex) {
      setCurrentIndex((prevIndex) => prevIndex + 1);
    }
  };

  const prevSlide = () => {
    if (currentIndex > 0) {
      setCurrentIndex((prevIndex) => prevIndex - 1);
    }
  };

  const goToSlide = (targetIndex: number) => {
    const newIndex = Math.min(targetIndex, maxIndex);
    setCurrentIndex(newIndex);
  };

  // Drag handlers with smooth momentum
  const handleMouseDown = (e: React.MouseEvent) => {
    if (animationRef.current) {
      cancelAnimationFrame(animationRef.current);
    }
    setIsDragging(true);
    setStartX(e.pageX);
    setCurrentX(e.pageX);
    setDragOffset(0);
  };

  const handleTouchStart = (e: React.TouchEvent) => {
    if (animationRef.current) {
      cancelAnimationFrame(animationRef.current);
    }
    setIsDragging(true);
    setStartX(e.touches[0].pageX);
    setCurrentX(e.touches[0].pageX);
    setDragOffset(0);
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!isDragging || !carouselRef.current) return;
    e.preventDefault();
    const x = e.pageX;
    setCurrentX(x);
    const diff = x - startX;
    const containerWidth = carouselRef.current.offsetWidth;
    const offset = (diff / containerWidth) * 100;
    setDragOffset(offset);
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    if (!isDragging || !carouselRef.current) return;
    const x = e.touches[0].pageX;
    setCurrentX(x);
    const diff = x - startX;
    const containerWidth = carouselRef.current.offsetWidth;
    const offset = (diff / containerWidth) * 100;
    setDragOffset(offset);
  };

  const handleDragEnd = () => {
    if (!isDragging || !carouselRef.current) return;
    setIsDragging(false);
    
    const containerWidth = carouselRef.current.offsetWidth;
    const dragDistance = currentX - startX;
    const threshold = containerWidth * 0.15; // 15% threshold for swipe
    
    let newIndex = currentIndex;
    
    if (Math.abs(dragDistance) > threshold) {
      if (dragDistance < 0) {
        // Dragged left - go to next
        newIndex = Math.min(currentIndex + 1, maxIndex);
      } else {
        // Dragged right - go to previous
        newIndex = Math.max(currentIndex - 1, 0);
      }
    }
    
    setCurrentIndex(newIndex);
    setDragOffset(0);
  };

  useEffect(() => {
    const handleMouseUp = () => {
      if (isDragging) {
        handleDragEnd();
      }
    };
    const handleTouchEnd = () => {
      if (isDragging) {
        handleDragEnd();
      }
    };
    
    document.addEventListener('mouseup', handleMouseUp);
    document.addEventListener('touchend', handleTouchEnd);
    
    return () => {
      document.removeEventListener('mouseup', handleMouseUp);
      document.removeEventListener('touchend', handleTouchEnd);
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
      }
    };
  }, [isDragging, currentX, startX, currentIndex, maxIndex]);

  if (!isClient) {
    return (
      <div className="relative w-full max-w-6xl mx-auto px-4 sm:px-6 lg:px-14">
        <div className="relative overflow-hidden rounded-2xl">
          <div className="flex">
            {cards.slice(0, 2).map((card) => (
              <div
                key={card.id}
                className="flex-shrink-0 px-2 sm:px-3 lg:px-4 w-1/2"
              >
                <Card_ps
                  domain={card.domain}
                  name={card.name}
                  companyLogo={card.companyLogo}
                  pdf={card.pdf}
                />
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }
  return (
    <div className="relative w-full max-w-6xl mx-auto px-4 sm:px-6 lg:px-14">
      <div 
        ref={carouselRef}
        className="relative overflow-hidden rounded-2xl"
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={handleDragEnd}
        onMouseLeave={handleDragEnd}
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleDragEnd}
        style={{ cursor: isDragging ? 'grabbing' : 'grab' }}
      >
        <div
          className={`flex ${!isDragging ? 'transition-transform duration-300 ease-out' : ''}`}
          style={{
            transform: `translateX(calc(-${(currentIndex * 100) / cardsPerView}% + ${dragOffset / cardsPerView}%))`,
            userSelect: 'none',
            WebkitUserSelect: 'none',
            touchAction: 'pan-y',
            willChange: 'transform',
          }}
        >
          {cards.map((card) => (
            <div
              key={card.id}
              className={`flex-shrink-0 px-2 sm:px-3 lg:px-4 ${
                cardsPerView === 1 ? "w-full" : "w-1/2"
              }`}
            >
              <Card_ps
                domain={card.domain}
                name={card.name}
                companyLogo={card.companyLogo}
                pdf={card.pdf}
              />
            </div>
          ))}
        </div>
      </div>

      {/* Navigation Buttons */}
      {cards.length > cardsPerView && (
        <>
          <button
            onClick={prevSlide}
            disabled={currentIndex === 0}
            className={`absolute -left-2 sm:left-0 lg:left-0 top-1/2 -translate-y-1/2 
                     backdrop-blur-sm border border-white/20 rounded-full 
                     p-2 sm:p-3 transition-all z-20 shadow-lg
                     hover:scale-110 active:scale-95 ${
                       currentIndex === 0
                         ? "bg-white/5 text-white/30 cursor-not-allowed"
                         : "bg-white/10 hover:bg-white/20 text-white"
                     }`}
          >
            <svg
              className="w-4 h-4 sm:w-5 sm:h-5 lg:w-6 lg:h-6"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M15 19l-7-7 7-7"
              />
            </svg>
          </button>

          <button
            onClick={nextSlide}
            disabled={currentIndex >= maxIndex}
            className={`absolute -right-2 sm:right-0 lg:right-0 top-1/2 -translate-y-1/2 
                     backdrop-blur-sm border border-white/20 rounded-full 
                     p-2 sm:p-3 transition-all z-20 shadow-lg
                     hover:scale-110 active:scale-95 ${
                       currentIndex >= maxIndex
                         ? "bg-white/5 text-white/30 cursor-not-allowed"
                         : "bg-white/10 hover:bg-white/20 text-white"
                     }`}
          >
            <svg
              className="w-4 h-4 sm:w-5 sm:h-5 lg:w-6 lg:h-6"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M9 5l7 7-7 7"
              />
            </svg>
          </button>
        </>
      )}

      {/* Dots */}
      {cards.length > cardsPerView && totalDots > 1 && (
        <div className="flex justify-center mt-4 sm:mt-6 space-x-1 sm:space-x-2">
          {Array.from({ length: totalDots }).map((_, dotIndex) => (
            <button
              key={dotIndex}
              onClick={() => goToSlide(dotIndex)}
              className={`w-2 h-2 sm:w-3 sm:h-3 rounded-full transition-all duration-300 ${
                currentDot === dotIndex
                  ? "bg-[#01DA39] shadow-[0_0_8px_rgba(1,218,57,0.6)] scale-110"
                  : "bg-white/30 hover:bg-white/50 hover:scale-105"
              }`}
              aria-label={`Go to slide ${dotIndex + 1}`}
            />
          ))}
        </div>
      )}
    </div>
  );
};

export default Carousel;
