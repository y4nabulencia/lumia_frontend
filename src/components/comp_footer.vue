<script setup lang="ts">
import { useAuth } from '../composables/useAuth'

const { isLoggedIn, isStaff } = useAuth()
</script>

<template>
  <footer class="site-footer">
    <div class="footer-inner">
      <div class="footer-grid">
        <!-- Column 1: Brand & Institutional Identity -->
        <div class="footer-brand">
          <RouterLink :to="{ name: 'home' }" class="footer-logo">
            <img src="/lumia_logo.ico" alt="LUMIA" class="footer-logo-img" />
            <div class="logo-text">
              <span>LUMIA</span>
              <span class="logo-text--sub">Academic Research Archive</span>
            </div>
          </RouterLink>
          <p class="brand-desc">
            A local-first institutional repository for structured IMRAD thesis reading,
            multi-vector semantic search, and methodological discovery—built to run
            privately and offline on standard hardware.
          </p>
          <div class="footer-status-row">
            <span class="status-pill">100% Local Engine</span>
            <span class="status-pill">IMRAD Multi-Vector</span>
          </div>
        </div>

        <!-- Column 2: Explore & Collections -->
        <div class="footer-col">
          <h4 class="col-title">Archive &amp; Search</h4>
          <ul class="col-links">
            <li><RouterLink :to="{ name: 'home' }">Home</RouterLink></li>
            <li><RouterLink :to="{ name: 'explore' }">Browse All Papers</RouterLink></li>
            <li><RouterLink :to="{ name: 'explore', query: { q: 'Thesis' } }">Undergraduate Theses</RouterLink></li>
            <li><RouterLink :to="{ name: 'explore', query: { q: 'Capstone' } }">Capstone Projects</RouterLink></li>
            <li><RouterLink :to="{ name: 'explore', query: { section: 'methods' } }">Search by Methodology</RouterLink></li>
            <li><RouterLink :to="{ name: 'explore', query: { section: 'results' } }">Search by Results</RouterLink></li>
          </ul>
        </div>

        <!-- Column 3: Workspace & Account -->
        <div class="footer-col">
          <h4 class="col-title">Workspace</h4>
          <ul class="col-links">
            <template v-if="isLoggedIn">
              <li><RouterLink :to="{ name: 'upload' }">Upload Manuscript</RouterLink></li>
              <li><RouterLink :to="{ name: 'profile' }">My Account &amp; Bookmarks</RouterLink></li>
              <li v-if="isStaff"><RouterLink :to="{ name: 'management' }">Management Console</RouterLink></li>
            </template>
            <template v-else>
              <li><RouterLink :to="{ name: 'login' }">Sign In</RouterLink></li>
              <li><RouterLink :to="{ name: 'register' }">Create Student Account</RouterLink></li>
              <li><RouterLink :to="{ name: 'upload' }">Submit a Thesis</RouterLink></li>
            </template>
            <li><RouterLink :to="{ name: 'about' }">About LUMIA</RouterLink></li>
          </ul>
        </div>
      </div>

      <div class="footer-bottom">
        <span class="copyright">LUMIA — Institutional Research Retrieval &amp; Archiving System</span>
        <span class="powered">PyMuPDF Layout Engine &middot; Local MiniLM-L6 (384-d) &middot; Qdrant</span>
      </div>
    </div>
  </footer>
</template>

<style scoped>
.site-footer {
  background: #064e3b;
  color: #ecfdf5;
  border-top: 2px solid #10b981;
  padding: 4rem 2rem 2.25rem;
  margin-top: auto;
  font-family: var(--font-sans);
}

.dark .site-footer {
  background: #07100e;
  border-top-color: var(--border-color);
}

.footer-inner {
  max-width: 1200px;
  margin: 0 auto;
}

.footer-grid {
  display: grid;
  grid-template-columns: 2fr 1.15fr 1fr;
  gap: 2.75rem;
  padding-bottom: 2.75rem;
  border-bottom: 1px solid rgba(167, 243, 208, 0.16);
  margin-bottom: 1.75rem;
}

.footer-logo {
  display: inline-flex;
  align-items: center;
  gap: 0.7rem;
  text-decoration: none;
  margin-bottom: 1rem;
}

.footer-logo-img {
  width: 30px;
  height: 30px;
  object-fit: contain;
}

.logo-text {
  font-family: var(--font-serif);
  font-size: 1.25rem;
  font-weight: 700;
  color: #ffffff;
  display: flex;
  flex-direction: column;
  line-height: 1.05;
}

.logo-text--sub {
  font-family: var(--font-sans);
  font-size: 0.74rem;
  font-weight: 500;
  color: #a7f3d0;
  margin-top: 2px;
}

.brand-desc {
  font-size: 0.92rem;
  color: rgba(236, 253, 245, 0.8);
  line-height: 1.68;
  margin: 0 0 1.15rem;
  max-width: 38ch;
}

.footer-status-row {
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
}

.status-pill {
  font-size: 0.76rem;
  font-weight: 600;
  color: #a7f3d0;
  background: rgba(16, 185, 129, 0.16);
  border: 1px solid rgba(167, 243, 208, 0.25);
  padding: 0.22rem 0.65rem;
  border-radius: 999px;
}

.col-title {
  font-family: var(--font-serif);
  font-size: 0.96rem;
  font-weight: 700;
  color: #ffffff;
  margin: 0 0 1rem;
  padding-bottom: 0.5rem;
  border-bottom: 1px solid rgba(167, 243, 208, 0.14);
}

.col-links {
  list-style: none;
  padding: 0;
  margin: 0;
  display: flex;
  flex-direction: column;
  gap: 0.52rem;
}

.col-links a {
  font-size: 0.9rem;
  color: rgba(236, 253, 245, 0.78);
  text-decoration: none;
  transition: color 0.15s ease;
  display: inline-block;
  padding: 0.08rem 0;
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
  font-size: 0.84rem;
  color: rgba(236, 253, 245, 0.64);
}

@media (max-width: 960px) {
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
  .site-footer {
    padding: 3rem 1.25rem 1.75rem;
  }

  .footer-grid {
    grid-template-columns: 1fr;
    gap: 1.75rem;
  }

  .footer-bottom {
    flex-direction: column;
    align-items: flex-start;
    gap: 0.35rem;
  }
}
</style>
