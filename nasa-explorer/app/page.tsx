"use client";

import React, { useState, useEffect } from "react";

interface ApodData {
  title: string;
  url: string;
  hdurl?: string;
  explanation: string;
  media_type: string;
  date: string;
  copyright?: string;
}

interface MarsPhoto {
  id: number;
  img_src: string;
  earth_date: string;
  camera: {
    name: string;
    full_name: string;
  };
}

export default function Home() {
  // APOD State
  const [apodDate, setApodDate] = useState<string>("");
  const [apodData, setApodData] = useState<ApodData | null>(null);
  const [apodLoading, setApodLoading] = useState<boolean>(true);
  const [apodError, setApodError] = useState<string | null>(null);

  // Mars Rover State
  const [marsSol, setMarsSol] = useState<string>("1000");
  const [marsPhotos, setMarsPhotos] = useState<MarsPhoto[]>([]);
  const [marsLoading, setMarsLoading] = useState<boolean>(true);
  const [marsError, setMarsError] = useState<string | null>(null);

  // Lightbox Modal State
  const [activePhoto, setActivePhoto] = useState<string | null>(null);

  // Fetch APOD
  const fetchApod = async (dateParam?: string) => {
    setApodLoading(true);
    setApodError(null);
    try {
      const url = dateParam ? `/api/nasa/apod?date=${dateParam}` : "/api/nasa/apod";
      const res = await fetch(url);
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Failed to load APOD");
      }
      setApodData(data);
    } catch (err: any) {
      setApodError(err.message || "An unexpected error occurred.");
    } finally {
      setApodLoading(false);
    }
  };

  // Fetch Mars Photos
  const fetchMarsPhotos = async (solParam: string) => {
    setMarsLoading(true);
    setMarsError(null);
    try {
      const res = await fetch(`/api/nasa/mars?sol=${solParam}`);
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Failed to load Mars photos");
      }
      setMarsPhotos(data.photos || []);
    } catch (err: any) {
      setMarsError(err.message || "An unexpected error occurred.");
    } finally {
      setMarsLoading(false);
    }
  };

  // Initial loads
  useEffect(() => {
    fetchApod();
    fetchMarsPhotos("1000");
  }, []);

  const handleApodSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (apodDate) {
      fetchApod(apodDate);
    }
  };

  const handleMarsSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (marsSol.trim()) {
      fetchMarsPhotos(marsSol);
    }
  };

  return (
    <div style={styles.container}>
      {/* Header */}
      <header style={styles.header}>
        <h1 style={styles.logo}>NASA EXPLORER</h1>
        <p style={styles.subtitle}>Discovering the cosmos, one endpoint at a time</p>
        <div style={styles.headerGlow} />
      </header>

      {/* Main Grid Layout */}
      <main style={styles.mainContent}>
        {/* Section 1: APOD */}
        <section style={styles.section}>
          <div style={styles.sectionHeader}>
            <h2 style={styles.sectionTitle}>Astronomy Picture of the Day</h2>
            <form onSubmit={handleApodSearch} style={styles.searchForm}>
              <input
                id="apod-date-picker"
                type="date"
                value={apodDate}
                onChange={(e) => setApodDate(e.target.value)}
                style={styles.input}
                className="input-field"
                max={new Date().toISOString().split("T")[0]}
              />
              <button id="apod-search-btn" type="submit" className="btn-primary">
                Search
              </button>
            </form>
          </div>

          <div className="glow-card" style={styles.apodCard}>
            {apodLoading ? (
              <div style={styles.loadingContainer}>
                <div className="skeleton" style={{ width: "100%", height: "300px", marginBottom: "1.5rem" }} />
                <div className="skeleton" style={{ width: "60%", height: "24px", marginBottom: "1rem" }} />
                <div className="skeleton" style={{ width: "100%", height: "80px" }} />
              </div>
            ) : apodError ? (
              <div style={styles.errorBox}>
                <p style={styles.errorText}>⚠️ {apodError}</p>
                <button onClick={() => fetchApod(apodDate)} className="btn-primary" style={{ marginTop: "1rem" }}>
                  Retry
                </button>
              </div>
            ) : apodData ? (
              <div style={styles.apodLayout}>
                <div style={styles.mediaWrapper}>
                  {apodData.media_type === "video" ? (
                    <div style={styles.iframeContainer}>
                      <iframe
                        src={apodData.url}
                        title={apodData.title}
                        frameBorder="0"
                        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                        allowFullScreen
                        style={styles.iframe}
                      />
                    </div>
                  ) : (
                    <img
                      src={apodData.url}
                      alt={apodData.title}
                      style={styles.apodImage}
                      onClick={() => setActivePhoto(apodData.hdurl || apodData.url)}
                    />
                  )}
                  <span style={styles.mediaHint}>
                    {apodData.media_type === "video" ? "🎥 Video Presentation" : "🔍 Click image to enlarge"}
                  </span>
                </div>
                <div style={styles.apodDetails}>
                  <div style={styles.metaRow}>
                    <span style={styles.tag}>{apodData.date}</span>
                    {apodData.copyright && (
                      <span style={styles.copyright}>&copy; {apodData.copyright}</span>
                    )}
                  </div>
                  <h3 style={styles.apodTitle}>{apodData.title}</h3>
                  <p style={styles.explanation}>{apodData.explanation}</p>
                </div>
              </div>
            ) : null}
          </div>
        </section>

        {/* Section 2: Mars Rover Gallery */}
        <section style={styles.section}>
          <div style={styles.sectionHeader}>
            <h2 style={styles.sectionTitle}>Curiosity Mars Rover Gallery</h2>
            <form onSubmit={handleMarsSearch} style={styles.searchForm}>
              <div style={styles.solInputContainer}>
                <span style={styles.solLabel}>Sol:</span>
                <input
                  id="mars-sol-input"
                  type="number"
                  min="0"
                  value={marsSol}
                  onChange={(e) => setMarsSol(e.target.value)}
                  style={{ ...styles.input, width: "100px" }}
                  className="input-field"
                  placeholder="1000"
                />
              </div>
              <button id="mars-search-btn" type="submit" className="btn-primary">
                Explore
              </button>
            </form>
          </div>

          {marsLoading ? (
            <div style={styles.grid}>
              {Array.from({ length: 12 }).map((_, i) => (
                <div key={i} className="skeleton" style={{ aspectRatio: "1/1", borderRadius: "12px" }} />
              ))}
            </div>
          ) : marsError ? (
            <div className="glow-card" style={{ ...styles.errorBox, padding: "3rem" }}>
              <p style={styles.errorText}>⚠️ {marsError}</p>
              <button onClick={() => fetchMarsPhotos(marsSol)} className="btn-primary" style={{ marginTop: "1rem" }}>
                Retry
              </button>
            </div>
          ) : marsPhotos.length === 0 ? (
            <div className="glow-card" style={styles.emptyBox}>
              <p style={{ color: "var(--text-muted)", fontSize: "1.1rem" }}>
                No photos found on Mars Sol <strong>{marsSol}</strong>.
              </p>
              <p style={{ color: "var(--text-muted)", fontSize: "0.9rem", marginTop: "0.5rem" }}>
                Try selecting other Sols (e.g. 1000, 1002, 2000, or 3000) where Curiosity captured data!
              </p>
            </div>
          ) : (
            <div style={styles.grid}>
              {marsPhotos.map((photo) => (
                <div
                  key={photo.id}
                  className="glow-card"
                  style={styles.marsCard}
                  onClick={() => setActivePhoto(photo.img_src)}
                >
                  <img src={photo.img_src} alt={`Mars Sol ${marsSol}`} style={styles.marsImage} />
                  <div style={styles.cardOverlay}>
                    <div style={styles.cardInfo}>
                      <span style={styles.cameraBadge}>{photo.camera.name}</span>
                      <p style={styles.cameraFullName}>{photo.camera.full_name}</p>
                      <span style={styles.photoDate}>{photo.earth_date}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </main>

      {/* Lightbox Modal */}
      {activePhoto && (
        <div style={styles.lightbox} onClick={() => setActivePhoto(null)}>
          <div style={styles.lightboxClose}>&times;</div>
          <img src={activePhoto} alt="NASA High Res" style={styles.lightboxImage} onClick={(e) => e.stopPropagation()} />
        </div>
      )}

      {/* Footer */}
      <footer style={styles.footer}>
        <p>NASA Space Explorer &bull; Powered by Next.js &amp; NASA Open APIs</p>
      </footer>
    </div>
  );
}

// Inline Styles for robustness and zero styles overlap
const styles: { [key: string]: React.CSSProperties } = {
  container: {
    maxWidth: "1280px",
    margin: "0 auto",
    padding: "2rem 1.5rem",
    display: "flex",
    flexDirection: "column",
    gap: "3rem",
    minHeight: "100vh",
  },
  header: {
    position: "relative",
    textAlign: "center",
    padding: "2.5rem 1rem",
    background: "radial-gradient(circle, rgba(17, 24, 39, 0.6) 0%, rgba(10, 14, 23, 0.9) 100%)",
    borderRadius: "16px",
    border: "1px solid #1e293b",
    overflow: "hidden",
  },
  headerGlow: {
    position: "absolute",
    top: "-50%",
    left: "50%",
    transform: "translateX(-50%)",
    width: "600px",
    height: "200px",
    background: "rgba(34, 211, 238, 0.08)",
    filter: "blur(80px)",
    borderRadius: "50%",
    pointerEvents: "none",
  },
  logo: {
    fontSize: "2.5rem",
    background: "linear-gradient(to right, #ffffff, var(--accent-cyan))",
    WebkitBackgroundClip: "text",
    WebkitTextFillColor: "transparent",
    marginBottom: "0.5rem",
  },
  subtitle: {
    color: "var(--text-muted)",
    fontSize: "1.05rem",
    letterSpacing: "0.05em",
  },
  mainContent: {
    display: "flex",
    flexDirection: "column",
    gap: "3.5rem",
  },
  section: {
    display: "flex",
    flexDirection: "column",
    gap: "1.5rem",
  },
  sectionHeader: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    flexWrap: "wrap",
    gap: "1rem",
    borderBottom: "1px dashed #1e293b",
    paddingBottom: "1rem",
  },
  sectionTitle: {
    fontSize: "1.5rem",
    color: "#f8fafc",
    position: "relative",
    paddingLeft: "0.75rem",
    borderLeft: "3px solid var(--accent-cyan)",
  },
  searchForm: {
    display: "flex",
    alignItems: "center",
    gap: "0.75rem",
  },
  solInputContainer: {
    display: "flex",
    alignItems: "center",
    gap: "0.5rem",
  },
  solLabel: {
    fontFamily: "var(--font-display)",
    color: "var(--text-muted)",
    fontSize: "0.9rem",
    letterSpacing: "0.05em",
  },
  input: {
    outline: "none",
  },
  apodCard: {
    padding: "2rem",
    background: "var(--card-bg)",
  },
  loadingContainer: {
    display: "flex",
    flexDirection: "column",
    gap: "1rem",
  },
  errorBox: {
    textAlign: "center",
    padding: "2rem",
  },
  errorText: {
    color: "#f87171",
    fontSize: "1.1rem",
  },
  emptyBox: {
    textAlign: "center",
    padding: "4rem 2rem",
    border: "1px dashed var(--card-border)",
    borderRadius: "12px",
    background: "rgba(17, 24, 39, 0.4)",
  },
  apodLayout: {
    display: "grid",
    gridTemplateColumns: "1.2fr 1fr",
    gap: "2.5rem",
    alignItems: "start",
  },
  mediaWrapper: {
    display: "flex",
    flexDirection: "column",
    gap: "0.5rem",
  },
  apodImage: {
    width: "100%",
    height: "auto",
    maxHeight: "500px",
    objectFit: "cover",
    borderRadius: "8px",
    cursor: "zoom-in",
    border: "1px solid var(--card-border)",
    transition: "transform 0.3s ease",
  },
  iframeContainer: {
    position: "relative",
    width: "100%",
    paddingBottom: "56.25%", /* 16:9 Aspect Ratio */
    height: 0,
    borderRadius: "8px",
    overflow: "hidden",
    border: "1px solid var(--card-border)",
  },
  iframe: {
    position: "absolute",
    top: 0,
    left: 0,
    width: "100%",
    height: "100%",
  },
  mediaHint: {
    fontSize: "0.75rem",
    color: "var(--text-muted)",
    textAlign: "right",
    fontStyle: "italic",
  },
  apodDetails: {
    display: "flex",
    flexDirection: "column",
    gap: "1.25rem",
  },
  metaRow: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    flexWrap: "wrap",
    gap: "0.5rem",
  },
  tag: {
    fontSize: "0.8rem",
    color: "var(--accent-cyan)",
    border: "1px solid var(--accent-cyan)",
    padding: "0.25rem 0.75rem",
    borderRadius: "9999px",
    fontFamily: "var(--font-display)",
  },
  copyright: {
    fontSize: "0.8rem",
    color: "var(--text-muted)",
  },
  apodTitle: {
    fontSize: "1.75rem",
    color: "#f8fafc",
  },
  explanation: {
    color: "#cbd5e1",
    lineHeight: "1.7",
    fontSize: "0.975rem",
  },
  grid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fill, minmax(280px, 1fr))",
    gap: "1.5rem",
  },
  marsCard: {
    position: "relative",
    aspectRatio: "1/1",
    overflow: "hidden",
    borderRadius: "12px",
    cursor: "pointer",
    background: "#000",
  },
  marsImage: {
    width: "100%",
    height: "100%",
    objectFit: "cover",
    transition: "transform 0.5s ease",
  },
  cardOverlay: {
    position: "absolute",
    top: 0,
    left: 0,
    width: "100%",
    height: "100%",
    background: "linear-gradient(to top, rgba(10, 14, 23, 0.95) 0%, rgba(10, 14, 23, 0.4) 60%, transparent 100%)",
    opacity: 0,
    transition: "opacity 0.3s ease",
    display: "flex",
    alignItems: "flex-end",
    padding: "1.25rem",
  },
  cardInfo: {
    display: "flex",
    flexDirection: "column",
    gap: "0.5rem",
    transform: "translateY(15px)",
    transition: "transform 0.3s ease",
  },
  cameraBadge: {
    alignSelf: "flex-start",
    fontSize: "0.75rem",
    color: "var(--background)",
    background: "var(--accent-cyan)",
    padding: "0.2rem 0.5rem",
    borderRadius: "4px",
    fontWeight: "bold",
  },
  cameraFullName: {
    fontSize: "0.9rem",
    color: "#f8fafc",
    fontWeight: "500",
  },
  photoDate: {
    fontSize: "0.8rem",
    color: "var(--text-muted)",
  },
  lightbox: {
    position: "fixed",
    top: 0,
    left: 0,
    width: "100vw",
    height: "100vh",
    background: "rgba(5, 7, 12, 0.95)",
    zIndex: 9999,
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    padding: "2rem",
    cursor: "zoom-out",
  },
  lightboxClose: {
    position: "absolute",
    top: "20px",
    right: "30px",
    color: "#fff",
    fontSize: "3rem",
    cursor: "pointer",
    transition: "color 0.2s ease",
  },
  lightboxImage: {
    maxWidth: "90%",
    maxHeight: "90%",
    objectFit: "contain",
    borderRadius: "8px",
    boxShadow: "0 0 30px rgba(34, 211, 238, 0.3)",
    cursor: "default",
  },
  footer: {
    textAlign: "center",
    padding: "3rem 1rem 1rem",
    borderTop: "1px dashed #1e293b",
    color: "var(--text-muted)",
    fontSize: "0.85rem",
    letterSpacing: "0.05em",
  },
};

// Add standard hover animations directly via style injection to ensure they work alongside inline styles
if (typeof window !== "undefined") {
  const css = `
    .glow-card:hover img {
      transform: scale(1.05);
    }
    .glow-card:hover div {
      opacity: 1 !important;
    }
    .glow-card:hover div > div {
      transform: translateY(0) !important;
    }
    @media (max-width: 900px) {
      div[style*="gridTemplateColumns: 1.2fr 1fr"] {
        grid-template-columns: 1fr !important;
      }
    }
  `;
  const head = document.head || document.getElementsByTagName('head')[0];
  const style = document.createElement('style');
  style.appendChild(document.createTextNode(css));
  head.appendChild(style);
}
