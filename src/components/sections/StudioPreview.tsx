import { useInView, useReducedMotion } from "framer-motion";
import { ArrowRight, Image, Layers3, MousePointer2, PenTool } from "lucide-react";
import { useRef } from "react";
import { cn } from "../../lib/utils";
import "./studio-preview.css";

/** An animated illustration around the desktop app's actual screenshot. */
export function StudioPreview({ image, active }: { image: string; active: boolean }) {
  const ref = useRef<HTMLDivElement>(null);
  const visible = useInView(ref, { amount: 0.15 });
  const reducedMotion = useReducedMotion();
  return (
    <div ref={ref} role="img" aria-label="Personal Design Studio desktop app preview with design tools" className={cn("studio-preview", visible && active && !reducedMotion && "studio-preview--animated")}>
      <div aria-hidden="true" className="studio-preview-art">
        <div className="studio-preview-grid" />
        <div className="studio-preview-glow" />
        <div className="studio-preview-sheet studio-preview-sheet-back" />
        <div className="studio-preview-sheet studio-preview-sheet-front" />
        <div className="studio-preview-window">
          <div className="studio-preview-bar"><span className="studio-preview-dots"><i /><i /><i /></span><span>Personal Design Studio</span><Layers3 /></div>
          <img src={image} alt="" loading="lazy" draggable={false} />
          <div className="studio-preview-sheen" />
        </div>
        <span className="studio-preview-tool studio-preview-pen"><PenTool /><span>Make it yours.</span></span>
        <span className="studio-preview-tool studio-preview-photo"><Image /><span>Photo Studio</span></span>
        <span className="studio-preview-cursor"><MousePointer2 fill="currentColor" /><span>Your next idea</span></span>
        <div className="studio-preview-workflow"><span>Design</span><ArrowRight /><span>Edit</span><ArrowRight /><span>Export</span><i />Desktop app</div>
      </div>
    </div>
  );
}
