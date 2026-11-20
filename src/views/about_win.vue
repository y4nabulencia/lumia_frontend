<template>
  <div class="about-page">
    <!-- ══ HERO: Campus Backdrop ═══════════════════════════════════════════ -->
    <section class="hero-section">
      <img src="/imus_campus_scaled.jpg" class="hero-bg" alt="Campus view" />
      <div class="hero-overlay"></div>

      <div class="hero-content">
        <span class="hero-tag">Institutional Research Archive</span>
        <h1 class="hero-title">About LUMIA</h1>
        <p class="hero-subtitle">
          A local-first academic repository built to turn undergraduate theses and
          capstone manuscripts into structured IMRAD records with semantic search.
        </p>

        <div class="hero-highlights">
          <div class="highlight-item">
            <FileText :size="16" />
            <span>Structure-first IMRAD parsing</span>
          </div>
          <div class="highlight-item">
            <Network :size="16" />
            <span>Multi-vector MiniLM retrieval</span>
          </div>
          <div class="highlight-item">
            <ShieldCheck :size="16" />
            <span>100% local &amp; offline execution</span>
          </div>
        </div>
      </div>
    </section>

    <!-- ══ MISSION & CAPABILITIES ══════════════════════════════════════════ -->
    <section class="about-section">
      <div class="about-container">
        <header class="section-head">
          <h2 class="section-title">Built to unlock institutional research</h2>
          <p class="section-sub">
            Undergraduate manuscripts often sit in static folders or physical shelves where
            methodologies and findings are hard to discover. LUMIA parses every uploaded PDF
            into clean sections, figures, and semantic vectors—without sending private student
            data to external cloud APIs.
          </p>
        </header>

        <div class="pillar-grid">
          <article class="pillar-card">
            <div class="pillar-icon">
              <FileSearch :size="20" />
            </div>
            <h3 class="pillar-title">Structure-first IMRAD extraction</h3>
            <p class="pillar-body">
              Profiles each PDF's typography, Table of Contents, tables, and vector diagrams
              in a single pass—preserving Introduction, Methodology, Results, Discussion,
              and subheadings without cutting or duplicating content.
            </p>
          </article>

          <article class="pillar-card">
            <div class="pillar-icon">
              <Layers :size="20" />
            </div>
            <h3 class="pillar-title">Section-aware semantic search</h3>
            <p class="pillar-body">
              Encodes every paper into six 384-dimensional vectors (Title, Abstract, and each
              IMRAD section) using a local <code>multi-qa-MiniLM-L6-cos-v1</code> transformer
              indexed in Qdrant.
            </p>
          </article>

          <article class="pillar-card">
            <div class="pillar-icon">
              <Cpu :size="20" />
            </div>
            <h3 class="pillar-title">Lightweight &amp; privacy-preserving</h3>
            <p class="pillar-body">
              Runs entirely on standard CPU hardware in under 500 MB of RAM with SQLite and
              local Qdrant storage—zero paid API keys, zero cloud uploads, and instant search
              even offline.
            </p>
          </article>
        </div>
      </div>
    </section>

    <!-- ══ PROCESSING PIPELINE ═════════════════════════════════════════════ -->
    <section class="pipeline-band">
      <div class="about-container">
        <header class="section-head">
          <h2 class="section-title">How a manuscript enters the archive</h2>
          <p class="section-sub">
            From PDF upload to structured journal view and vector recommendations in seconds.
          </p>
        </header>

        <ol class="pipeline-list">
          <li class="pipeline-step">
            <span class="step-num">1</span>
            <div class="step-body">
              <h3>Upload &amp; duplicate guard</h3>
              <p>Faculty or students upload a thesis PDF; quick metadata checks prevent duplicate entries.</p>
            </div>
          </li>
          <li class="pipeline-step">
            <span class="step-num">2</span>
            <div class="step-body">
              <h3>Layout &amp; TOC profiling</h3>
              <p>PyMuPDF reads baseline fonts, margins, and the Table of Contents to map exact chapter spans.</p>
            </div>
          </li>
          <li class="pipeline-step">
            <span class="step-num">3</span>
            <div class="step-body">
              <h3>IMRAD &amp; media capture</h3>
              <p>Subheadings, paragraphs, tables, and vector diagrams are structured into clean journal blocks.</p>
            </div>
          </li>
          <li class="pipeline-step">
            <span class="step-num">4</span>
            <div class="step-body">
              <h3>Multi-vector indexing</h3>
              <p>Local MiniLM generates dense embeddings per section and stores them in Qdrant alongside SQLite metadata.</p>
            </div>
          </li>
          <li class="pipeline-step">
            <span class="step-num">5</span>
            <div class="step-body">
              <h3>Semantic discovery</h3>
              <p>Researchers search by concept or methodology, read cleanly formatted IMRAD sections, and export citations.</p>
            </div>
          </li>
        </ol>
      </div>
    </section>

    <!-- ══ SYSTEM VERSION & CHANGELOG ══════════════════════════════════════ -->
    <section class="changelog-section" id="system-info">
      <div class="about-container">
        <header class="section-head">
          <h2 class="section-title">Version history</h2>
          <p class="section-sub" v-if="systemInfo">
            Current release: <strong>v{{ systemInfo.version }}</strong> — released {{ systemInfo.release_date }}
            <span v-if="systemInfo.department"> ({{ systemInfo.department }})</span>
          </p>
        </header>

        <div v-if="isLoading" class="status-box">
          <div class="spinner"></div>
          <span>Loading release details from backend…</span>
        </div>

        <div v-else-if="systemInfo && systemInfo.changelog" class="changelog-list-wrap">
          <article
            class="release-card"
            v-for="entry in systemInfo.changelog"
            :key="entry.version"
          >
            <div class="release-meta">
              <span class="version-pill">v{{ entry.version }}</span>
              <span class="release-date">{{ entry.date }}</span>
            </div>
            <div class="release-content">
              <h3 class="release-title">{{ entry.title }}</h3>
              <ul class="release-changes">
                <li v-for="(change, idx) in entry.changes" :key="idx">{{ change }}</li>
              </ul>
            </div>
          </article>
        </div>

        <div v-else class="status-box status-error">
          <p>Could not reach the backend metadata endpoint. Start the API server to view release history.</p>
        </div>
      </div>
    </section>

    <!-- ══ CTA ═════════════════════════════════════════════════════════════ -->
    <section class="cta-section">
      <div class="about-container cta-inner">
        <div class="cta-copy">
          <h2 class="cta-title">Explore the repository</h2>
          <p class="cta-sub">
            Browse archived theses, inspect structured IMRAD chapters, or search by methodology.
          </p>
        </div>
        <RouterLink :to="{ name: 'explore' }" class="cta-btn">
          <Search :size="16" />
          <span>Browse papers</span>
        </RouterLink>
      </div>
    </section>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from "vue";
import {
  FileText,
  FileSearch,
  Layers,
  Network,
  Cpu,
  ShieldCheck,
  Search,
} from "lucide-vue-next";
import { RouterLink } from "vue-router";
import { api, type SystemInfo } from "../services/api";

const systemInfo = ref<SystemInfo | null>(null);
const isLoading = ref(true);

onMounted(async () => {
  try {
    systemInfo.value = await api.getSystemInfo();
  } catch (error) {
    console.error("Failed to load system version/changelog from backend:", error);
  } finally {
    isLoading.value = false;
  }
});
</script>

<style scoped>
.about-page {
  background: var(--bg-primary);
  color: var(--text-primary);
  font-family: var(--font-sans);
  min-height: 100vh;
}

.about-container {
  max-width: 1040px;
  margin: 0 auto;
  padding: 0 2rem;
}

/* ══ HERO ══════════════════════════════════════════════════════════════ */
.hero-section {
  position: relative;
  width: 100%;
  min-height: 58vh;
  display: flex;
  align-items: center;
  justify-content: center;
  overflow: hidden;
  padding: 112px 2rem 64px;
  border-bottom: 1px solid var(--border-color);
}

.hero-bg {
  position: absolute;
  top: 0;
  left: 50%;
  width: 112%;
  height: 112%;
  transform: translateX(-50%);
  object-fit: cover;
  object-position: center top;
  opacity: 0.42;
  z-index: 1;
  pointer-events: none;
}

.dark .hero-bg {
  opacity: 0.28;
}

.hero-overlay {
  position: absolute;
  inset: 0;
  background: linear-gradient(
    180deg,
    rgba(247, 250, 248, 0.35) 0%,
    rgba(247, 250, 248, 0.74) 55%,
    var(--bg-primary) 100%
  );
  z-index: 2;
  pointer-events: none;
}

.dark .hero-overlay {
  background: linear-gradient(
    180deg,
    rgba(11, 20, 18, 0.44) 0%,
    rgba(11, 20, 18, 0.78) 58%,
    var(--bg-primary) 100%
  );
}

.hero-content {
  position: relative;
  z-index: 3;
  max-width: 720px;
  text-align: center;
  display: flex;
  flex-direction: column;
  align-items: center;
}

.hero-tag {
  font-size: 0.84rem;
  font-weight: 600;
  color: var(--brand-strong);
  background: var(--brand-soft);
  border: 1px solid var(--brand-soft-border);
  padding: 0.25rem 0.85rem;
  border-radius: 999px;
  margin-bottom: 1rem;
}

.dark .hero-tag {
  color: var(--brand-primary);
}

.hero-title {
  font-family: var(--font-serif);
  font-size: clamp(2.25rem, 5vw, 3.4rem);
  font-weight: 700;
  line-height: 1.12;
  margin: 0 0 1rem;
  color: var(--text-primary);
}

.hero-subtitle {
  font-size: 1.08rem;
  line-height: 1.65;
  color: var(--text-secondary);
  max-width: 58ch;
  margin: 0 0 1.75rem;
}

.hero-highlights {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 0.75rem;
}

.highlight-item {
  display: inline-flex;
  align-items: center;
  gap: 0.45rem;
  padding: 0.45rem 0.9rem;
  background: var(--bg-secondary);
  border: 1px solid var(--border-color);
  border-radius: 8px;
  font-size: 0.88rem;
  font-weight: 600;
  color: var(--text-primary);
  box-shadow: var(--shadow-sm);
}

.highlight-item svg {
  color: var(--brand-primary);
}

/* ══ SECTIONS ══════════════════════════════════════════════════════════ */
.about-section,
.changelog-section {
  padding: 4.25rem 0;
}

.pipeline-band {
  padding: 4.25rem 0;
  background: var(--bg-secondary);
  border-top: 1px solid var(--border-color);
  border-bottom: 1px solid var(--border-color);
}

.section-head {
  max-width: 64ch;
  margin-bottom: 2.5rem;
}

.section-title {
  font-family: var(--font-serif);
  font-size: clamp(1.55rem, 3vw, 2rem);
  font-weight: 700;
  color: var(--text-primary);
  margin: 0 0 0.65rem;
}

.section-sub {
  font-size: 1rem;
  line-height: 1.68;
  color: var(--text-secondary);
  margin: 0;
}

/* ══ PILLARS ═══════════════════════════════════════════════════════════ */
.pillar-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 1.5rem;
}

.pillar-card {
  background: var(--bg-secondary);
  border: 1px solid var(--border-color);
  border-radius: 10px;
  padding: 1.6rem;
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
}

.pillar-icon {
  width: 38px;
  height: 38px;
  border-radius: 8px;
  background: var(--brand-soft);
  border: 1px solid var(--brand-soft-border);
  color: var(--brand-strong);
  display: inline-flex;
  align-items: center;
  justify-content: center;
}

.dark .pillar-icon {
  color: var(--brand-primary);
}

.pillar-title {
  font-family: var(--font-serif);
  font-size: 1.1rem;
  font-weight: 700;
  margin: 0;
  color: var(--text-primary);
}

.pillar-body {
  font-size: 0.94rem;
  line-height: 1.65;
  color: var(--text-secondary);
  margin: 0;
}

.pillar-body code {
  font-family: var(--font-mono);
  font-size: 0.82rem;
  background: var(--bg-tertiary);
  padding: 0.1rem 0.35rem;
  border-radius: 4px;
  color: var(--text-primary);
}

/* ══ PIPELINE ══════════════════════════════════════════════════════════ */
.pipeline-list {
  list-style: none;
  padding: 0;
  margin: 0;
  display: grid;
  grid-template-columns: repeat(5, minmax(0, 1fr));
  gap: 1.15rem;
}

.pipeline-step {
  background: var(--bg-primary);
  border: 1px solid var(--border-color);
  border-radius: 10px;
  padding: 1.25rem;
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
}

.step-num {
  width: 28px;
  height: 28px;
  border-radius: 6px;
  background: var(--brand-strong);
  color: #ffffff;
  font-family: var(--font-mono);
  font-size: 0.82rem;
  font-weight: 700;
  display: inline-flex;
  align-items: center;
  justify-content: center;
}

.dark .step-num {
  background: var(--brand-primary);
  color: #022c22;
}

.step-body h3 {
  font-family: var(--font-serif);
  font-size: 0.98rem;
  font-weight: 700;
  margin: 0 0 0.4rem;
  color: var(--text-primary);
}

.step-body p {
  font-size: 0.88rem;
  line-height: 1.55;
  color: var(--text-secondary);
  margin: 0;
}

/* ══ CHANGELOG ═════════════════════════════════════════════════════════ */
.changelog-list-wrap {
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.release-card {
  display: grid;
  grid-template-columns: 160px 1fr;
  gap: 1.5rem;
  background: var(--bg-secondary);
  border: 1px solid var(--border-color);
  border-radius: 10px;
  padding: 1.5rem;
}

.release-meta {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 0.45rem;
}

.version-pill {
  font-family: var(--font-mono);
  font-size: 0.84rem;
  font-weight: 700;
  color: var(--brand-strong);
  background: var(--brand-soft);
  border: 1px solid var(--brand-soft-border);
  padding: 0.2rem 0.65rem;
  border-radius: 6px;
}

.dark .version-pill {
  color: var(--brand-primary);
}

.release-date {
  font-size: 0.84rem;
  color: var(--text-tertiary);
}

.release-title {
  font-family: var(--font-serif);
  font-size: 1.1rem;
  font-weight: 700;
  margin: 0 0 0.65rem;
  color: var(--text-primary);
}

.release-changes {
  margin: 0;
  padding-left: 1.2rem;
  display: flex;
  flex-direction: column;
  gap: 0.4rem;
  color: var(--text-secondary);
  font-size: 0.93rem;
  line-height: 1.55;
}

.status-box {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  padding: 1.25rem 1.5rem;
  background: var(--bg-secondary);
  border: 1px solid var(--border-color);
  border-radius: 8px;
  color: var(--text-secondary);
  font-size: 0.94rem;
}

.status-error {
  border-color: var(--red-border);
  background: var(--red-bg);
  color: var(--red);
}

.status-error p {
  margin: 0;
}

.spinner {
  width: 18px;
  height: 18px;
  border: 2px solid var(--border-color);
  border-top-color: var(--brand-primary);
  border-radius: 50%;
  animation: spin 0.7s linear infinite;
}

@keyframes spin {
  to {
    transform: rotate(360deg);
  }
}

/* ══ CTA ═══════════════════════════════════════════════════════════════ */
.cta-section {
  background: var(--brand-soft);
  border-top: 1px solid var(--brand-soft-border);
  padding: 3rem 0;
}

.cta-inner {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1.5rem;
  flex-wrap: wrap;
}

.cta-title {
  font-family: var(--font-serif);
  font-size: 1.5rem;
  font-weight: 700;
  margin: 0 0 0.35rem;
  color: var(--text-primary);
}

.cta-sub {
  font-size: 0.96rem;
  color: var(--text-secondary);
  margin: 0;
}

.cta-btn {
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
  background: var(--brand-strong);
  color: #ffffff;
  text-decoration: none;
  font-weight: 600;
  font-size: 0.95rem;
  padding: 0.75rem 1.4rem;
  border-radius: 8px;
  transition: background-color 0.15s ease;
}

.dark .cta-btn {
  background: var(--brand-primary);
  color: #022c22;
}

.cta-btn:hover {
  background: var(--brand-hover);
  color: #ffffff;
}

/* ══ RESPONSIVE ════════════════════════════════════════════════════════ */
@media (max-width: 960px) {
  .pillar-grid {
    grid-template-columns: 1fr;
  }

  .pipeline-list {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

@media (max-width: 640px) {
  .about-container {
    padding: 0 1.25rem;
  }

  .pipeline-list {
    grid-template-columns: 1fr;
  }

  .release-card {
    grid-template-columns: 1fr;
    gap: 0.75rem;
  }
}
</style>
