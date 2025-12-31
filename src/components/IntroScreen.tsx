import { useState, useEffect } from 'react';
import { cn } from '@/lib/utils';

interface IntroScreenProps {
  onComplete: () => void;
}

export const IntroScreen = ({ onComplete }: IntroScreenProps) => {
  const [text, setText] = useState('');
  const [showSubline, setShowSubline] = useState(false);
  const [isFadingOut, setIsFadingOut] = useState(false);
  
  const fullText = "The market does not reward effort.\nIt rewards proof.";
  const sublineText = "Measure skill. Expose gaps. Guide growth.";

  useEffect(() => {
    let currentIndex = 0;
    let timeoutId: NodeJS.Timeout;

    const typeChar = () => {
      if (currentIndex < fullText.length) {
        setText(fullText.slice(0, currentIndex + 1));
        currentIndex++;
        // Randomize typing speed slightly for realism (40-60ms)
        const delay = Math.random() * 20 + 40;
        
        // Pause at newline
        if (fullText[currentIndex - 1] === '\n') {
          timeoutId = setTimeout(typeChar, 800);
        } else {
          timeoutId = setTimeout(typeChar, delay);
        }
      } else {
        // Typing complete
        setTimeout(() => {
          setShowSubline(true);
          // Wait for subline to be read, then fade out
          setTimeout(() => {
            setIsFadingOut(true);
            setTimeout(onComplete, 1000); // Wait for fade out animation
          }, 2500);
        }, 500);
      }
    };

    timeoutId = setTimeout(typeChar, 1000); // Initial delay

    return () => clearTimeout(timeoutId);
  }, [onComplete]);

  return (
    <div 
      className={cn(
        "fixed inset-0 z-[100] flex flex-col items-center justify-center bg-background text-foreground transition-opacity duration-1000",
        isFadingOut ? "opacity-0 pointer-events-none" : "opacity-100"
      )}
    >
      <div className="max-w-2xl w-full px-8 text-center">
        <h1 className="text-3xl md:text-5xl font-bold tracking-tight font-mono whitespace-pre-line leading-tight min-h-[120px]">
          {text}
          <span className="animate-pulse text-primary">▍</span>
        </h1>
        
        <div 
          className={cn(
            "mt-8 text-sm md:text-base text-muted-foreground font-medium tracking-widest uppercase transition-all duration-1000 transform",
            showSubline ? "opacity-100 translate-y-0" : "opacity-0 translate-y-4"
          )}
        >
          {sublineText}
        </div>
      </div>
    </div>
  );
};
