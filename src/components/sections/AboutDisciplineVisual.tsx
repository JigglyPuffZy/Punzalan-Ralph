import { ArrowUpRight, Braces, Check, CheckCheck, Database, GitBranch, Layers3, MousePointer2, Play, SlidersHorizontal } from "lucide-react";
import type { ModeId } from "../../data/about";
import "./about-disciplines.css";

/** Editorial illustrations of each discipline; all artwork is decorative. */
export function AboutDisciplineVisual({ mode }: { mode: ModeId }) {
  return (
    <div className={`discipline-art discipline-art-${mode}`} aria-hidden="true">
      <div className="discipline-art-grid" />
      {mode === "build" && <>
        <div className="discipline-editor">
          <div className="discipline-editor-tabs"><span><Braces size={12} /> app.tsx</span><span>api.ts</span><span>●</span></div>
          <div className="discipline-code">
            <div><i>01</i><span className="code-purple">export default</span> <span className="code-blue">function</span></div>
            <div><i>02</i><span className="code-lime">YourNextIdea</span>() {"{"}</div>
            <div><i>03</i>&nbsp; <span className="code-purple">return</span> (</div>
            <div><i>04</i>&nbsp; &nbsp; &lt;<span className="code-lime">Experience</span></div>
            <div><i>05</i>&nbsp; &nbsp; &nbsp; <span className="code-blue">builtWith</span>=<span className="code-cream">"care"</span></div>
            <div><i>06</i>&nbsp; &nbsp; /&gt;</div>
            <div><i>07</i>&nbsp; );</div>
            <div><i>08</i>{"}"}<span className="discipline-code-caret" /></div>
          </div>
          <div className="discipline-editor-status"><span><GitBranch size={9} /> main</span><span><CheckCheck size={10} /> Ready to ship</span></div>
        </div>
        <div className="discipline-server"><Database size={15} /><div><strong>API + Database</strong><span>Everything connected.</span></div><span className="discipline-status-dot" /></div>
        <span className="discipline-caption"><span className="discipline-status-dot" /> FROM LOGIC TO LAUNCH</span>
      </>}
      {mode === "design" && <>
        <div className="discipline-design-sheet">
          <div className="discipline-sheet-top"><span><Layers3 size={11} /> Visual language</span><span>01 — 03</span></div>
          <div className="discipline-type"><span>Aa<span className="discipline-type-dot">.</span></span><div><strong>Form meets<br />function.</strong><small>INTENT IN EVERY DETAIL</small></div></div>
          <div className="discipline-design-bottom"><div className="discipline-palette"><i /><i /><i /><i /></div><span className="discipline-design-button">Let's explore <ArrowUpRight size={10} /></span></div>
          <div className="discipline-selection"><i /><i /><i /><i /></div>
        </div>
        <span className="discipline-design-cursor"><MousePointer2 size={22} fill="currentColor" /><span>Designed by Ralph</span></span>
        <span className="discipline-caption"><span className="discipline-caption-icon"><Check size={10} /></span> LESS FRICTION. MORE FEELING.</span>
      </>}
      {mode === "edit" && <>
        <div className="discipline-film">
          <div className="discipline-film-top"><span><span className="discipline-rec-dot" /> SEQUENCE 01</span><span>4K / 24 FPS</span></div>
          <div className="discipline-film-orbit"><i /><i /><i /></div>
          <strong>Every frame.<br /><span>A feeling.</span></strong>
          <span className="discipline-film-play"><Play size={16} fill="currentColor" /></span>
          <div className="discipline-film-bottom"><span>00:00:12:08</span><SlidersHorizontal size={11} /></div>
        </div>
        <div className="discipline-waveform"><span>STORY / SOUND / MOTION</span><div>{Array.from({length: 36}, (_, i) => <i key={i} style={{height: `${18 + (i * 29) % 75}%`}} />)}</div><i className="discipline-wave-playhead" /></div>
        <span className="discipline-caption"><span className="discipline-status-dot" /> THE ART OF KEEPING ATTENTION</span>
      </>}
    </div>
  );
}
