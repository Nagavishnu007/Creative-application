import React, { useState, useEffect, useRef } from 'react';

interface LazyImageProps {
  src: string;
  alt: string;
  className?: string;
}

export const LazyImage: React.FC<LazyImageProps> = ({ src, alt, className = '' }) => {
  const [isLoaded, setIsLoaded] = useState<boolean>(false);
  const [shouldLoad, setShouldLoad] = useState<boolean>(false);
  const imageRef = useRef<HTMLImageElement>(null);

  // Set up IntersectionObserver to trigger loading when the image enters the viewport.
  // This helps optimize performance for slower connections and implements the lazy loading requirement.
  useEffect(() => {
    let observer: IntersectionObserver;

    if (imageRef.current && !shouldLoad) {
      observer = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              setShouldLoad(true);
              if (observer && imageRef.current) {
                observer.unobserve(imageRef.current);
              }
            }
          });
        },
        {
          rootMargin: '100px', // Start loading 100px before the image enters viewport
          threshold: 0.01,
        }
      );

      observer.observe(imageRef.current);
    }

    return () => {
      if (observer && imageRef.current) {
        observer.unobserve(imageRef.current);
      }
    };
  }, [shouldLoad]);

  return (
    <div
      ref={imageRef}
      className={`relative overflow-hidden bg-slate-100 dark:bg-slate-800 ${className}`}
    >
      {/* Premium blur-skeleton screen that fades out once the actual image is fully loaded */}
      {!isLoaded && (
        <div className="absolute inset-0 z-10 flex items-center justify-center bg-gradient-to-r from-slate-200 via-slate-100 to-slate-200 dark:from-slate-800 dark:via-slate-700 dark:to-slate-800 animate-pulse-subtle">
          <div className="w-8 h-8 rounded-full border-2 border-brand-500 border-t-transparent animate-spin" />
        </div>
      )}

      {shouldLoad && (
        <img
          src={src}
          alt={alt}
          onLoad={() => setIsLoaded(true)}
          className={`w-full h-full object-cover transition-opacity duration-700 ease-out ${
            isLoaded ? 'opacity-100' : 'opacity-0'
          }`}
          loading="lazy"
        />
      )}
    </div>
  );
};
export default LazyImage;
