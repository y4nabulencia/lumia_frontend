<script setup lang="ts">
</script>

<template>
  <footer class="site-footer">
    <div class="footer-inner">
      <div class="footer-grid">
        <!-- Brand -->
        <div class="footer-brand">
          <RouterLink to="/" class="footer-logo">
            <img src="/lumia_logo.ico" alt="LUMIA" class="footer-logo-img" />
            <div class="logo-text">
              <span>LUMIA</span>
              <span class="logo-text--sub">Academic Archive</span>
            </div>
          </RouterLink>
          <p class="brand-desc">
            An institutional research archive for structured IMRAD reading,
            semantic retrieval, and methodological discovery.
          </p>
        </div>

        <!-- Collection -->
        <div class="footer-col">
          <h4 class="col-title">Collection</h4>
          <ul class="col-links">
            <li>
              <RouterLink :to="{ name: 'explore', query: { q: '' } }">Browse all papers</RouterLink>
            </li>
            <li>
              <RouterLink :to="{ name: 'explore', query: { q: 'Thesis' } }">Undergraduate theses</RouterLink>
            </li>
            <li>
              <RouterLink :to="{ name: 'explore', query: { q: 'Capstone' } }">Capstone projects</RouterLink>
            </li>
          </ul>
        </div>

        <!-- Resources -->
        <div class="footer-col">
          <h4 class="col-title">Platform</h4>
          <ul class="col-links">
            <li>
              <RouterLink :to="{ name: 'about' }">About the archive</RouterLink>
            </li>
            <li>
              <RouterLink :to="{ name: 'explore' }">Semantic search</RouterLink>
            </li>
          </ul>
        </div>
      </div>

      <div class="footer-bottom">
        <span class="copyright">LUMIA Research Repository</span>
        <span class="powered">Local IMRAD Indexing &amp; Semantic Retrieval</span>
      </div>
    </div>
  </footer>
</template>

<style scoped>
.site-footer {
  background: #064e3b;
  color: #ecfdf5;
  border-top: 1px solid #065f46;
  padding: 3rem 2rem 2rem;
  margin-top: auto;
  font-family: var(--font-sans);
}

.dark .site-footer {
  background: #081210;
  border-top-color: var(--border-color);
}

.footer-inner {
  max-width: 1120px;
  margin: 0 auto;
}

.footer-grid {
  display: grid;
  grid-template-columns: 2fr 1fr 1fr;
  gap: 2.5rem;
  padding-bottom: 2rem;
  border-bottom: 1px solid rgba(167, 243, 208, 0.16);
  margin-bottom: 1.5rem;
}

.footer-logo {
  display: inline-flex;
  align-items: center;
  gap: 0.65rem;
  text-decoration: none;
  margin-bottom: 0.9rem;
}

.footer-logo-img {
  width: 28px;
  height: 28px;
  object-fit: contain;
}

.logo-text {
  font-family: var(--font-serif);
  font-size: 1.15rem;
  font-weight: 700;
  color: #ffffff;
  display: flex;
  flex-direction: column;
  line-height: 1.05;
}

.logo-text--sub {
  font-family: var(--font-sans);
  font-size: 0.72rem;
  font-weight: 500;
  color: #a7f3d0;
  letter-spacing: 0.02em;
}

.brand-desc {
  font-size: 0.9rem;
  color: rgba(236, 253, 245, 0.78);
  line-height: 1.65;
  margin: 0;
  max-width: 36ch;
}

.col-title {
  font-family: var(--font-serif);
  font-size: 0.92rem;
  font-weight: 700;
  color: #ffffff;
  margin: 0 0 0.85rem;
}

.col-links {
  list-style: none;
  padding: 0;
  margin: 0;
  display: flex;
  flex-direction: column;
  gap: 0.45rem;
}

.col-links a {
  font-size: 0.9rem;
  color: rgba(236, 253, 245, 0.78);
  text-decoration: none;
  transition: color 0.15s ease;
  display: inline-block;
  padding: 0.1rem 0;
}

.col-links a:hover {
  color: #a7f3d0;
  text-decoration: underline;
  text-underline-offset: 3px;
}

.footer-bottom {
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 0.75rem;
  font-size: 0.82rem;
  color: rgba(236, 253, 245, 0.62);
}

@media (max-width: 820px) {
  .footer-grid {
    grid-template-columns: 1fr 1fr;
    gap: 2rem;
  }

  .footer-brand {
    grid-column: 1 / -1;
  }

  .brand-desc {
    max-width: 100%;
  }
}

@media (max-width: 560px) {
  .footer-grid {
    grid-template-columns: 1fr;
    gap: 1.5rem;
  }

  .footer-bottom {
    flex-direction: column;
    align-items: flex-start;
    gap: 0.35rem;
  }
}
</style>
