const formats = [
  { name: "CSV", detail: "Comma-separated values", className: "format-blue" },
  { name: "JSON", detail: "Structured data", className: "format-mint" },
  { name: "JSONL", detail: "Line-delimited records", className: "format-amber" },
  { name: "TSV", detail: "Tab-separated values", className: "format-coral" },
  { name: "TXT", detail: "Delimited text", className: "format-slate" },
  { name: "XLSX", detail: "Excel workbook", className: "format-violet" },
  { name: "XLS", detail: "Legacy spreadsheet", className: "format-blue" },
  { name: "PARQUET", detail: "Columnar analytics", className: "format-mint" },
  { name: "FEATHER", detail: "Arrow table", className: "format-amber" },
  { name: "ARROW", detail: "IPC data", className: "format-coral" },
  { name: "YAML", detail: "Human-readable config", className: "format-violet" },
  { name: "XML", detail: "Extensible markup", className: "format-slate" },
];

const steps = [
  {
    number: "01",
    title: "Upload",
    text: "Drop in a dataset or browse your device. No account or setup required.",
  },
  {
    number: "02",
    title: "Choose",
    text: "Pick a compatible output format and review the options that matter.",
  },
  {
    number: "03",
    title: "Download",
    text: "Convert locally, then download a clean file ready for your next step.",
  },
];

function Logo() {
  return (
    <span className="brand-mark" aria-hidden="true">
      <span className="brand-mark-line brand-mark-line-top" />
      <span className="brand-mark-line brand-mark-line-bottom" />
    </span>
  );
}

export default function Home() {
  const coffeeUrl = process.env.NEXT_PUBLIC_COFFEE_URL;

  return (
    <div className="site-shell">
      <header className="site-header">
        <a className="brand" href="#top" aria-label="Convatformat home">
          <Logo />
          <span>Convatformat</span>
        </a>
        <nav className="desktop-nav" aria-label="Main navigation">
          <a href="#formats">Formats</a>
          <a href="#how-it-works">How it works</a>
          <a href="#privacy">Privacy</a>
        </nav>
        <div className="header-actions">
          {coffeeUrl ? (
            <a className="coffee-cta" href={coffeeUrl} target="_blank" rel="noreferrer">
              <span aria-hidden="true">&#9749;</span> Buy me a coffee
            </a>
          ) : null}
          <a className="header-cta" href="/app">
            Open app <span aria-hidden="true">-&gt;</span>
          </a>
        </div>
      </header>

      <main id="top">
        <section className="hero section-wrap">
          <div className="hero-copy">
            <p className="eyebrow"><span className="eyebrow-dot" /> The private data workspace</p>
            <h1>Your data.<br /><em>Any format.</em><br />One simple workspace.</h1>
            <p className="hero-lede">
              Convert, inspect, and prepare the files you use every day - instantly,
              privately, and entirely in your browser.
            </p>
            <div className="hero-actions">
              <a className="button button-primary" href="/app">Start converting <span aria-hidden="true">-&gt;</span></a>
              <a className="text-link" href="#how-it-works">See how it works <span aria-hidden="true">&#8595;</span></a>
            </div>
            <p className="trust-line"><span aria-hidden="true">&#10003;</span> No account required <span className="trust-separator">|</span> <span aria-hidden="true">&#10003;</span> Files stay on your device</p>
          </div>

          <div className="hero-visual" aria-label="A visual showing data moving between formats">
            <div className="visual-grid" />
            <div className="flow-line flow-line-one" />
            <div className="flow-line flow-line-two" />
            <div className="flow-line flow-line-three" />
            <div className="flow-card flow-json">
              <span className="flow-card-label">input</span>
              <strong><span className="file-symbol">{`{ }`}</span> JSON</strong>
              <span className="flow-card-meta">12.4 KB</span>
            </div>
            <div className="flow-card flow-csv">
              <span className="flow-card-label">output</span>
              <strong><span className="file-symbol">&#9638;</span> CSV</strong>
              <span className="flow-card-meta">ready to use</span>
            </div>
            <div className="flow-card flow-parquet">
              <span className="flow-card-label">output</span>
              <strong><span className="file-symbol">&#9670;</span> PARQUET</strong>
              <span className="flow-card-meta">columnar data</span>
            </div>
            <div className="engine-orb">
              <div className="engine-icon"><span /><span /><span /></div>
              <strong>convert</strong>
              <small>locally</small>
            </div>
            <span className="visual-caption">one file in</span>
            <span className="visual-caption visual-caption-right">many ways out</span>
          </div>
        </section>

        <section className="format-section section-wrap" id="formats">
          <div className="section-heading">
            <div>
              <p className="eyebrow">Built for real-world data</p>
              <h2>One workspace.<br /><span>Every format you need.</span></h2>
            </div>
            <p>From quick CSV cleanups to analytical files, keep your workflow moving without sending your data anywhere.</p>
          </div>
          <div className="format-grid">
            {formats.map((format) => (
              <div className={`format-tile ${format.className}`} key={format.name}>
                <span className="format-glyph" aria-hidden="true" />
                <strong>{format.name}</strong>
                <span>{format.detail}</span>
              </div>
            ))}
          </div>
        </section>

        <section className="capability-section section-wrap">
          <div className="capability-intro">
            <p className="eyebrow">More than a converter</p>
            <h2>A clearer path from file to insight.</h2>
            <p>Convatformat keeps the technical complexity under the hood, so you can focus on what your data needs next.</p>
          </div>
          <div className="capability-list">
            <article className="capability-item capability-item-active">
              <span className="capability-number">01</span>
              <div><h3>Convert</h3><p>Move between the formats your analysis already depends on.</p></div>
              <span className="capability-arrow" aria-hidden="true">-&gt;</span>
            </article>
            <article className="capability-item">
              <span className="capability-number">02</span>
              <div><h3>Inspect</h3><p>Preview supported files and understand what is inside before you export.</p></div>
              <span className="capability-arrow" aria-hidden="true">-&gt;</span>
            </article>
            <article className="capability-item capability-item-muted">
              <span className="capability-number">03</span>
              <div><h3>Prepare <small>coming soon</small></h3><p>A foundation for cleaner, more useful data workflows.</p></div>
              <span className="capability-arrow" aria-hidden="true">-&gt;</span>
            </article>
          </div>
        </section>

        <section className="steps-section" id="how-it-works">
          <div className="section-wrap">
            <div className="steps-header">
              <p className="eyebrow">No learning curve</p>
              <h2>Upload. Choose. <span>Download.</span></h2>
            </div>
            <div className="steps-grid">
              {steps.map((step) => (
                <article className="step" key={step.number}>
                  <span className="step-number">{step.number}</span>
                  <h3>{step.title}</h3>
                  <p>{step.text}</p>
                </article>
              ))}
            </div>
            <div className="steps-cta"><a className="button button-light" href="/app">Open the converter <span aria-hidden="true">-&gt;</span></a></div>
          </div>
        </section>

        <section className="privacy-section section-wrap" id="privacy">
          <div className="privacy-mark" aria-hidden="true"><span className="privacy-ring" /><span className="privacy-shield">&#10003;</span></div>
          <div className="privacy-copy">
            <p className="eyebrow">Privacy by default</p>
            <h2>Your data <span>stays yours.</span></h2>
            <p>Files are processed directly in your browser. They do not need to be uploaded to a server or stored in an account. Close the tab, and your data goes with you.</p>
            <a className="text-link" href="/app">Start privately <span aria-hidden="true">-&gt;</span></a>
          </div>
          <div className="privacy-note"><span className="note-line" /><p><strong>Local-first processing</strong><br />No uploads. No accounts. No hidden storage.</p></div>
        </section>

        {coffeeUrl ? (
          <section className="support-section section-wrap">
            <div><p className="eyebrow">Free for everyone</p><h2>Useful data tools<br /><span>shouldn&apos;t have a toll booth.</span></h2></div>
            <div><p>This project is free to use. If it saved you some time, a coffee helps keep it moving.</p><a className="button button-outline" href={coffeeUrl} target="_blank" rel="noreferrer">Buy the developer a coffee <span aria-hidden="true">-&gt;</span></a></div>
          </section>
        ) : null}

        <section className="final-cta section-wrap">
          <div className="final-cta-inner">
            <p className="eyebrow">Your next file is waiting</p>
            <h2>Stop converting files<br /><em>the hard way.</em></h2>
            <p>Upload your first dataset and see how simple the next step can be.</p>
            <a className="button button-primary" href="/app">Open Convatformat <span aria-hidden="true">-&gt;</span></a>
          </div>
        </section>
      </main>

      <footer className="site-footer section-wrap">
        <a className="brand" href="#top"><Logo /><span>Convatformat</span></a>
        <p>Data conversion, without the detour.</p>
        <div className="footer-links"><a href="/app">Converter</a><a href="#formats">Formats</a><a href="#privacy">Privacy</a>{coffeeUrl ? <a href={coffeeUrl} target="_blank" rel="noreferrer">Support</a> : null}</div>
        <span className="copyright">© {new Date().getFullYear()} Convatformat</span>
      </footer>
    </div>
  );
}
