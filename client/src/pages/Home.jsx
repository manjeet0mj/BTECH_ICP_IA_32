import { ArrowRight, ArrowUpRight, Boxes, Check, Code2, Download, FolderTree, Layers3, Zap } from "lucide-react";
import { Link } from "react-router-dom";

const features = [
  { icon: Boxes, title: "Smart module selection", text: "Choose only the capabilities your store needs." },
  { icon: Zap, title: "Dependency resolution", text: "See required modules and why they are included." },
  { icon: Code2, title: "MERN foundations", text: "Configure a project brief for a client and server app." },
  { icon: FolderTree, title: "Live project preview", text: "Review the resolved file tree and environment keys." },
];

export default function Home() {
  return (
    <main>
      <section className="hero section-wrap">
        <div className="hero-copy">
          <span className="hero-label"><span className="pulse-dot" /> AUTONOMOUS E-COMMERCE BUILDER</span>
          <h1>Build your store.<br />Skip the <span className="text-accent">boilerplate.</span></h1>
          <p className="hero-description">
            Select the features you need, configure your storefront, and review a MERN project
            tailored to your brief—before generation begins.
          </p>
          <div className="hero-actions">
            <Link className="button button-primary" to="/builder">Start building <ArrowRight size={16} /></Link>
            <a className="button button-outline" href="#features">Explore features <ArrowUpRight size={15} /></a>
          </div>
          <div className="hero-proof"><Check size={15} /><span>A guided five-step builder with a clear project preview</span></div>
        </div>
        <div className="hero-visual" aria-label="BuildFlow project preview">
          <div className="visual-glow" />
          <div className="preview-window">
            <div className="preview-topbar">
              <span className="window-dots"><i /><i /><i /></span>
              <span>PROJECT RESOLUTION</span>
              <span className="preview-live"><i /> PREVIEW</span>
            </div>
            <div className="landing-preview-body">
              <div className="preview-kicker">YOUR STORE CONFIGURATION</div>
              <div className="landing-preview-heading">Northstar<br /><em>Goods.</em></div>
              <div className="landing-preview-modules">
                <div><span className="module-preview-icon"><Boxes size={14} /></span><span><b>Products</b><small>Selected</small></span><Check size={14} /></div>
                <div><span className="module-preview-icon teal"><Layers3 size={14} /></span><span><b>Shopping Cart</b><small>Auto-added dependency</small></span><Check size={14} /></div>
              </div>
              <div className="landing-preview-tree"><FolderTree size={13} /><span>generated-store/</span><span className="tree-line">client · server · .env.example</span></div>
            </div>
            <div className="preview-footer"><span>REVIEW BEFORE GENERATING</span><Download size={13} /></div>
          </div>
          <div className="floating-tag"><span className="tag-check"><Check size={12} /></span><span>From configuration to project ZIP</span></div>
        </div>
      </section>

      <section className="how-section section-wrap" id="features">
        <div className="section-heading">
          <div><span className="eyebrow">BUILT FOR YOUR WORKFLOW</span><h2>Start with the pieces that matter.</h2></div>
          <p>Stay in control of your configuration from first choice to final review.</p>
        </div>
        <div className="feature-grid">
          {features.map(({ icon: Icon, title, text }) => (
            <article className="feature-card" key={title}>
              <span className="feature-icon"><Icon size={17} /></span>
              <h3>{title}</h3>
              <p>{text}</p>
            </article>
          ))}
        </div>
      </section>
      <section className="how-section section-wrap how-it-works" id="how-it-works">
        <div className="section-heading">
          <div><span className="eyebrow">HOW IT WORKS</span><h2>Five steps. One clear brief.</h2></div>
        </div>
        <div className="workflow-row">
          {["Configure your store", "Select modules", "Set options", "Review dependencies", "Generate & download"].map((item, index) => (
            <div className="workflow-step" key={item}><span>0{index + 1}</span><strong>{item}</strong></div>
          ))}
        </div>
      </section>
      <footer className="site-footer section-wrap">
        <span>BuildFlow<span className="footer-period">.</span></span>
        <span>Plan with purpose. Generate when you’re ready.</span>
      </footer>
    </main>
  );
}
