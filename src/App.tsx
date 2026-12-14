function App() {
  return (
    <div className="app-shell">
      <header className="app-header">
        <a className="brand" href="/" aria-label="FUM TransportLab">
          <span className="brand-mark">TL</span>
          <span className="brand-name">
            <strong>FUM TransportLab</strong>
            <small>آزمایشگاه یادگیری پدیده‌های انتقال</small>
          </span>
        </a>

        <span className="app-version">نسخه توسعه</span>
      </header>

      <main className="main-content">
        <section className="welcome-section">
          <span className="eyebrow">FUM · MATERIALS SCIENCE</span>

          <h1>به TransportLab خوش آمدید</h1>

          <p>
            محیطی تعاملی برای یادگیری، تحلیل و شبیه‌سازی
            پدیده‌های انتقال حرارت و جرم.
          </p>

          <div className="development-notice">
            <span className="status-indicator" />
            <span>پروژه در حال توسعه است.</span>
          </div>
        </section>
      </main>

      <footer className="app-footer">
        <span>FUM TransportLab</span>
        <span>Ferdowsi University of Mashhad</span>
      </footer>
    </div>
  )
}

export default App