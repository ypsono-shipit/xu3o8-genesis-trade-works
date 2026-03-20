import { useEffect, useRef, useState } from 'react';
import { Volume2, VolumeX } from 'lucide-react';

export default function GeigerCounter() {
  const [isMuted, setIsMuted] = useState(true);
  const audioCtxRef = useRef<AudioContext | null>(null);

  useEffect(() => {
    if (!isMuted && !audioCtxRef.current) {
      audioCtxRef.current = new (window.AudioContext || (window as any).webkitAudioContext)();
    }

    let timeoutId: NodeJS.Timeout;

    const playClick = () => {
      if (isMuted || !audioCtxRef.current) return;

      const ctx = audioCtxRef.current;
      const osc = ctx.createOscillator();
      const gainNode = ctx.createGain();

      osc.type = 'square';
      osc.frequency.setValueAtTime(150, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(40, ctx.currentTime + 0.02);

      gainNode.gain.setValueAtTime(0.1, ctx.currentTime);
      gainNode.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.02);

      osc.connect(gainNode);
      gainNode.connect(ctx.destination);

      osc.start();
      osc.stop(ctx.currentTime + 0.02);

      // Randomize next click (more frequent = higher radiation/volatility)
      const nextClickIn = Math.random() * 800 + 200;
      timeoutId = setTimeout(playClick, nextClickIn);
    };

    if (!isMuted) {
      playClick();
    }

    return () => {
      clearTimeout(timeoutId);
    };
  }, [isMuted]);

  return (
    <button
      onClick={() => setIsMuted(!isMuted)}
      className="fixed bottom-[4.5rem] md:bottom-14 right-4 md:right-6 z-50 bg-[#141414] border border-[#222222] p-2 rounded-full text-gray-400 hover:text-[#00ff9d] hover:border-[#00ff9d] transition-all shadow-lg"
      title={isMuted ? "Unmute Geiger Counter" : "Mute Geiger Counter"}
    >
      {isMuted ? <VolumeX className="w-5 h-5" /> : <Volume2 className="w-5 h-5" />}
    </button>
  );
}
