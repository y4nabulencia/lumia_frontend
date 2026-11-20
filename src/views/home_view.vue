<script setup lang="ts">
import { ref, onMounted, computed, onUnmounted } from 'vue'
import { useRouter, RouterLink } from 'vue-router'
import { User, Clock, Search, X, ArrowRight, ArrowUpDown } from 'lucide-vue-next'
import { api, type Paper } from '../services/api'
import { historyService } from '../services/history'
import { useAuth } from '../composables/useAuth'

const searchHistory = ref<string[]>([])
const showHistory = ref(false)
const historyRef = ref<HTMLElement | null>(null)

const router = useRouter()
const searchQuery = ref('')
const recentPapers = ref<Paper[]>([])
const loading = ref(true)

const sortBy = ref<'recent' | 'year' | 'title'>('recent')
const showSortDropdown = ref(false)
const sortBtnRef = ref<HTMLElement | null>(null)

const sortLabel = computed(() => {
  if (sortBy.value === 'recent') return 'Recent'
  if (sortBy.value === 'year') return 'Year'
  if (sortBy.value === 'title') return 'Title'
  return ''
})

const toggleSortDropdown = () => {
  showSortDropdown.value = !showSortDropdown.value
}

const selectSort = (mode: 'recent' | 'year' | 'title') => {
  sortBy.value = mode
  showSortDropdown.value = false
}

const sortedPapers = computed(() => {
  const papers = [...recentPapers.value]
  if (sortBy.value === 'recent') {
    papers.sort((a, b) => {
      const dateA = a.created_at || ''
      const dateB = b.created_at || ''
      return dateB.localeCompare(dateA)
    })
  } else if (sortBy.value === 'year') {
    papers.sort((a, b) => {
      const yA = a.year || '0'
      const yB = b.year || '0'
      if (yA !== yB) return yB.localeCompare(yA)
      const dateA = a.created_at || ''
      const dateB = b.created_at || ''
      return dateB.localeCompare(dateA)
    })
  } else if (sortBy.value === 'title') {
    papers.sort((a, b) => a.title.localeCompare(b.title))
  }
  return papers.slice(0, 4)
})

const { fullName, isAdmin, isFaculty } = useAuth()
const scrollY = ref(0)

const handleScroll = () => {
  scrollY.value = window.scrollY
}

const greetingText = computed(() => {
  if (!fullName.value) {
    return 'Lumia Discovery'
  }
  const hour = new Date().getHours()
  let timeGreeting = 'Welcome'
  if (hour < 12) timeGreeting = 'Good morning'
  else if (hour < 18) timeGreeting = 'Good afternoon'
  else timeGreeting = 'Good evening'

  let rolePrefix = ''
  if (isAdmin.value) rolePrefix = 'Admin '
  else if (isFaculty.value) rolePrefix = 'Faculty '

  return `${timeGreeting}, ${rolePrefix}${fullName.value.split(' ')[0]}!`
})

onMounted(async () => {
  window.addEventListener('scroll', handleScroll)
  searchHistory.value = historyService.getHistory()
  try {
    const allPapers = await api.listAllPapers()
    recentPapers.value = allPapers
  } catch (e) {
    console.error('Failed to fetch recent papers:', e)
  } finally {
    loading.value = false
  }

  document.addEventListener('click', (e) => {
    if (historyRef.value && !historyRef.value.contains(e.target as Node)) {
      showHistory.value = false
    }
    if (sortBtnRef.value && !sortBtnRef.value.contains(e.target as Node)) {
      showSortDropdown.value = false
    }
  })
})

onUnmounted(() => {
  window.removeEventListener('scroll', handleScroll)
})

const handleSearch = () => {
  if (searchQuery.value.trim()) {
    historyService.saveQuery(searchQuery.value)
    router.push({ name: 'explore', query: { q: searchQuery.value } })
    showHistory.value = false
  }
}
</script>

<template>
  <div class="landing-page">
    
    <!-- ══ HERO SECTION ════════════════════════════════════════════ -->
    <section class="hero-section">
      <!-- Static Background Image -->
      <img src="/imus_campus_scaled.jpg" class="hero-bg" alt="Lumia Campus Background" />
      <div class="hero-overlay"></div>
      
      <!-- Translucent floating glowing green shapes behind content to blend correctly -->
      <div class="hero-bg-shapes">
        <div class="floating-shape shape-1"></div>
        <div class="floating-shape shape-2"></div>
        <div class="floating-shape shape-3"></div>
      </div>
      
      <!-- Hero Content Container -->
      <div class="hero-content">
        
        <!-- Lumia Header Masthead (Lumia Header Text inherited from previous page) -->
        <!-- Calm Editorial Masthead -->
        <div class="hero-masthead">
          <span class="masthead-label">Academic Research Archive</span>
        </div>

        <!-- Brand Title -->
        <div class="hero-brand">
          <h1 class="hero-title">
            <img src="/lumia_logo.png" alt="Lumia Logo" class="brand-logo" />
            <span class="title-text">UMIA</span>
          </h1>
        </div>

        <!-- Greeting -->
        <p class="hero-greeting">
          {{ greetingText }}
        </p>

        <!-- Subtitle -->
        <p class="hero-subtitle">
          Search undergraduate theses and capstone projects by title, methodology,
          or findings using local IMRAD indexing and semantic retrieval.
        </p>
        
        <!-- Search Input Box -->
        <div class="search-box" ref="historyRef">
          <Search :size="20" class="s-icon" />
          <input 
            v-model="searchQuery" 
            type="text" 
            placeholder="Title, keywords, context-based search, and more..." 
            @keyup.enter="handleSearch"
            @focus="showHistory = true"
            autocomplete="off"
          />
          <button @click="handleSearch" class="btn-submit" aria-label="Search">
            <ArrowRight class="btn-submit-icon" />
          </button>

          <!-- Search History Popup -->
          <div v-if="showHistory && searchHistory.length > 0" class="history-popup">
            <div class="history-head">
              <span>Recent Searches</span>
              <button @click.stop="historyService.clearHistory(); searchHistory = []">Clear All</button>
            </div>
            <div class="history-list">
              <div v-for="h in searchHistory" :key="h" class="history-item" @click.stop="searchQuery = h; handleSearch()">
                <Search :size="12" class="history-search-icon" />
                <span class="history-text">{{ h }}</span>
                <button class="h-remove" @click.stop="historyService.removeQuery(h); searchHistory = historyService.getHistory()">
                  <X :size="10" />
                </button>
              </div>
            </div>
          </div>
        </div>
        
      </div>
    </section>

    <!-- ══ RECENT RESEARCH FEED ═════════════════════════════════════ -->
    <main class="content-wrap">
      <div class="container">
        <section class="feed">
          <header class="feed-head">
            <div class="feed-head-left">
              <Clock :size="14" />
              <span>Recent Contributions</span>
              <div class="sort-container" ref="sortBtnRef">
                <button class="btn-sort" @click="toggleSortDropdown" aria-label="Sort options">
                  <ArrowUpDown :size="12" />
                  <span>Sort: {{ sortLabel }}</span>
                </button>
                <div v-if="showSortDropdown" class="sort-dropdown">
                  <button :class="{ active: sortBy === 'recent' }" @click="selectSort('recent')">Recent Upload</button>
                  <button :class="{ active: sortBy === 'year' }" @click="selectSort('year')">Publish Year</button>
                  <button :class="{ active: sortBy === 'title' }" @click="selectSort('title')">Title (A-Z)</button>
                </div>
              </div>
            </div>
            <RouterLink :to="{ name: 'explore' }" class="text-link">
              View Archive 
              <svg class="w-4 h-4 ml-1 inline-block" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" d="M14 5l7 7m0 0l-7 7m7-7H3" />
              </svg>
            </RouterLink>
          </header>

          <div v-if="loading" class="paper-list">
            <div v-for="i in 4" :key="i" class="paper-item skeleton">
              <div class="sk-body">
                <div class="sk-tag"></div>
                <div class="sk-title"></div>
                <div class="sk-meta"></div>
              </div>
            </div>
          </div>

          <ol v-else-if="sortedPapers.length > 0" class="paper-list">
            <li v-for="paper in sortedPapers" :key="paper.id" class="paper-item">
              <div class="item-body">
                <div class="item-tags">
                  <span class="type-tag">{{ paper.project_type || 'Research' }}</span>
                  <span v-if="paper.year" class="year-tag">{{ paper.year }}</span>
                </div>

                <RouterLink :to="{ name: 'detail', params: { id: paper.id } }" class="item-title">
                  {{ paper.title }}
                </RouterLink>

                <div class="item-meta">
                  <User :size="12" />
                  <span>{{ paper.author }}</span>
                  <template v-if="paper.department">
                    <span class="dot">·</span>
                    <span class="item-dept">{{ paper.department }}</span>
                  </template>
                </div>

                <p class="item-abstract">{{ paper.abstract?.substring(0, 180) }}...</p>
              </div>
            </li>
          </ol>

          <div v-else class="empty-feed">
            <p>The archive is currently empty</p>
          </div>
        </section>
      </div>
    </main>

  </div>
</template>

<style scoped>
.landing-page {
  --bg: var(--bg-primary);
  --paper: var(--bg-secondary);
  --ink: var(--text-primary);
  --ink-2: var(--text-secondary);
  --ink-3: var(--text-tertiary);
  --rule: var(--border-color);
  --green: var(--brand-primary);
  --green-dk: var(--brand-strong);

  background: var(--bg);
  color: var(--ink);
  font-family: var(--font-sans);
  overflow-x: hidden;
}

.container {
  max-width: 1040px;
  margin: 0 auto;
  padding: 0 2rem;
  box-sizing: border-box;
}

/* ══ HERO SECTION ════════════════════════════════════════════ */
.hero-section {
  position: relative;
  width: 100%;
  min-height: 76vh;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 112px 0 64px 0;
  overflow: hidden;
  background-color: var(--bg);
  border-bottom: 1px solid var(--rule);
  box-sizing: border-box;
}

/* Campus view backdrop — clear & grounded, blending smoothly into page surface */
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
    rgba(247, 250, 248, 0.72) 52%,
    var(--bg-primary) 100%
  );
  z-index: 2;
  pointer-events: none;
}

.dark .hero-overlay {
  background: linear-gradient(
    180deg,
    rgba(11, 20, 18, 0.42) 0%,
    rgba(11, 20, 18, 0.76) 55%,
    var(--bg-primary) 100%
  );
}

/* Hide decorative glowing blobs */
.hero-bg-shapes,
.floating-shape {
  display: none;
}

.hero-masthead {
  display: flex;
  align-items: center;
  justify-content: center;
  margin-bottom: 14px;
  width: 100%;
}

.masthead-label {
  font-family: var(--font-sans);
  font-size: 0.85rem;
  font-weight: 600;
  color: var(--brand-strong);
  background: var(--brand-soft);
  border: 1px solid var(--brand-soft-border);
  padding: 0.25rem 0.85rem;
  border-radius: 999px;
}

.dark .masthead-label {
  color: var(--brand-primary);
}

/* Hero Content Container */
.hero-content {
  position: relative;
  z-index: 10;
  width: 100%;
  max-width: 780px;
  padding: 0 2rem;
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
  box-sizing: border-box;
}

.hero-brand {
  display: flex;
  justify-content: center;
  margin-bottom: 14px;
}

.hero-title {
  display: inline-flex;
  align-items: center;
  gap: 0.2rem;
  font-family: var(--font-serif);
  font-size: clamp(2.75rem, 6vw, 4.5rem);
  font-weight: 700;
  margin: 0;
  line-height: 1.05;
  letter-spacing: -0.025em;
  color: var(--ink);
}

.brand-logo {
  height: 1.05em;
  width: auto;
}

.title-text {
  color: var(--ink);
}

.hero-greeting {
  font-family: var(--font-serif);
  font-weight: 400;
  font-size: 1.25rem;
  color: var(--brand-strong);
  margin: 0 0 12px 0;
}

.dark .hero-greeting {
  color: var(--brand-primary);
}

.hero-subtitle {
  font-family: var(--font-sans);
  font-weight: 400;
  font-size: 1.05rem;
  color: var(--ink-2);
  max-width: 56ch;
  margin: 0 auto 32px auto;
  line-height: 1.6;
  text-align: center;
}

/* Search Input Box */
.search-box {
  width: 100%;
  max-width: 660px;
  height: 54px;
  background: var(--bg-secondary);
  border: 1.5px solid var(--border-color);
  border-radius: 10px;
  padding: 0 8px 0 18px;
  display: flex;
  align-items: center;
  position: relative;
  box-sizing: border-box;
  box-shadow: var(--shadow-md);
  transition: border-color 0.15s ease, box-shadow 0.15s ease;
  margin: 0 auto;
}

.search-box:focus-within {
  border-color: var(--brand-primary);
  box-shadow: 0 0 0 3px var(--green-dim), var(--shadow-md);
}

.s-icon {
  color: var(--ink-3);
  flex-shrink: 0;
  margin-right: 10px;
}

.search-box:focus-within .s-icon {
  color: var(--brand-primary);
}

.search-box input {
  flex: 1;
  border: none;
  outline: none;
  font-family: var(--font-sans);
  font-size: 0.98rem;
  color: var(--text-primary);
  background: transparent;
  padding: 0;
  margin: 0 12px;
}

.search-box input::placeholder {
  color: rgba(0, 0, 0, 0.45);
}

.dark .search-box input {
  color: #ffffff;
}

.dark .search-box input::placeholder {
  color: rgba(255, 255, 255, 0.4);
}

.btn-submit {
  width: 40px;
  height: 40px;
  border-radius: 50%;
  background: #000000; /* Black circular submit button */
  color: #ffffff;
  border: none;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition: background-color 0.2s ease, transform 0.15s ease;
  flex-shrink: 0;
}

.btn-submit:hover {
  background-color: var(--green); /* Hover submit button turns green */
  transform: scale(1.05);
}

.btn-submit:active {
  transform: scale(0.95);
}

.dark .btn-submit {
  background: #ffffff;
  color: #000000;
}

.dark .btn-submit:hover {
  background: var(--green);
  color: #ffffff;
}

.btn-submit-icon {
  width: 18px;
  height: 18px;
  stroke-width: 2.5;
  transition: transform 0.2s ease;
}

.btn-submit:hover .btn-submit-icon {
  transform: translateX(2px);
}

/* Search History Dropdown inside Card */
.history-popup {
  position: absolute;
  top: calc(100% + 8px);
  left: 12px;
  right: 12px;
  background: #ffffff;
  border: 1px solid #e0e0e0;
  border-radius: 12px;
  box-shadow: 0 10px 25px rgba(0, 0, 0, 0.15);
  z-index: 100;
  overflow: hidden;
  text-align: left;
  transition: all 0.2s ease;
}

.dark .history-popup {
  background: #0a0a0a;
  border-color: #262626;
  box-shadow: 0 10px 30px rgba(0, 0, 0, 0.6);
}

.history-head {
  display: flex;
  justify-content: space-between;
  padding: 8px 16px;
  background: #f8f8f8;
  border-bottom: 1px solid #f0f0f0;
  font-family: 'Schibsted Grotesk', sans-serif;
  font-size: 11px;
  font-weight: 600;
  color: #707070;
}

.dark .history-head {
  background: #141414;
  border-bottom-color: #262626;
  color: #707070;
}

.history-head button {
  background: none;
  border: none;
  color: var(--green);
  cursor: pointer;
  font-weight: 600;
}

.history-list {
  max-height: 200px;
  overflow-y: auto;
}

.history-item {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 10px 16px;
  cursor: pointer;
  transition: background 0.2s;
  font-family: 'Inter', sans-serif;
  font-size: 13px;
  color: #000000;
}

.dark .history-item {
  color: #f0f0f0;
}

.history-search-icon {
  color: var(--text-tertiary);
  opacity: 0.7;
}

.history-item:hover {
  background: #f5f5f5;
  color: var(--green);
}

.dark .history-item:hover {
  background: #141414;
  color: var(--green);
}

.history-text {
  flex: 1;
}

.h-remove {
  background: none;
  border: none;
  color: #a0a0a0;
  cursor: pointer;
  opacity: 0.7;
  padding: 4px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 4px;
}

.h-remove:hover {
  opacity: 1;
  color: #ef4444;
  background: rgba(239, 68, 68, 0.1);
}

/* ══ RECENT CONTRIBUTIONS FEED ════════════════════════════════ */
.content-wrap {
  padding: 6rem 0;
  background: var(--paper);
}

.feed-head {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 2.5rem;
  padding-bottom: 1rem;
  border-bottom: 1px solid var(--rule);
}

.feed-head-left {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  font-family: 'Schibsted Grotesk', sans-serif;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.1em;
  font-size: 0.85rem;
  color: var(--ink-2);
}

.sort-container {
  position: relative;
  margin-left: 0.5rem;
  text-transform: none; /* Reset uppercase */
  letter-spacing: normal;
  font-family: 'Inter', sans-serif;
  font-weight: 500;
}

.btn-sort {
  display: flex;
  align-items: center;
  gap: 6px;
  background: var(--bg);
  border: 1px solid var(--rule);
  border-radius: 20px;
  padding: 4px 12px;
  font-size: 12px;
  color: var(--ink-2);
  cursor: pointer;
  transition: all 0.2s ease;
}

.btn-sort:hover {
  border-color: var(--green);
  color: var(--green);
}

.sort-dropdown {
  position: absolute;
  top: calc(100% + 6px);
  left: 0;
  background: var(--paper);
  border: 1px solid var(--rule);
  border-radius: 8px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
  padding: 4px 0;
  z-index: 50;
  min-width: 120px;
  display: flex;
  flex-direction: column;
}

.dark .sort-dropdown {
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.4);
}

.sort-dropdown button {
  background: none;
  border: none;
  text-align: left;
  padding: 8px 12px;
  font-size: 12px;
  color: var(--ink-2);
  cursor: pointer;
  transition: background 0.15s, color 0.15s;
}

.sort-dropdown button:hover {
  background: var(--bg);
  color: var(--green);
}

.sort-dropdown button.active {
  color: var(--green);
  font-weight: 600;
  background: var(--bg);
}

.text-link {
  color: var(--green);
  text-decoration: none;
  font-family: 'Schibsted Grotesk', sans-serif;
  font-weight: 600;
  display: flex;
  align-items: center;
  transition: opacity 0.2s;
}
.text-link:hover {
  opacity: 0.8;
}

.paper-list {
  display: flex;
  flex-direction: column;
  gap: 1rem;
  list-style: none;
  padding: 0;
  margin: 0;
}

.paper-item {
  background: var(--bg);
  border-radius: 14px;
  border: 1px solid var(--rule);
  border-left: 3px solid var(--green);
  transition: transform 0.2s ease, box-shadow 0.2s ease, border-color 0.2s ease;
  overflow: hidden;
}

.paper-item:hover {
  transform: translateX(4px);
  box-shadow: 0 6px 24px rgba(0, 166, 81, 0.07);
  border-color: var(--green);
  border-left-color: var(--green);
}

.item-body {
  padding: 1.25rem 1.5rem;
  display: grid;
  grid-template-columns: 1fr auto;
  grid-template-rows: auto auto auto;
  gap: 0.25rem 1.5rem;
  align-items: start;
}

.item-tags {
  grid-column: 1;
  grid-row: 1;
  display: flex;
  gap: 0.5rem;
  align-items: center;
}

.type-tag {
  background: rgba(0, 166, 81, 0.08);
  color: var(--green);
  font-family: 'Inter', sans-serif;
  font-size: 0.68rem;
  font-weight: 700;
  padding: 0.2rem 0.55rem;
  border-radius: 4px;
  text-transform: uppercase;
  letter-spacing: 0.03em;
}

.year-tag {
  background: transparent;
  color: var(--ink-3);
  font-family: 'Inter', sans-serif;
  font-size: 0.72rem;
  font-weight: 600;
  padding: 0;
}

.item-title {
  grid-column: 1;
  grid-row: 2;
  display: block;
  font-family: 'Fustat', serif;
  font-size: 1.05rem;
  font-weight: 700;
  color: var(--ink);
  text-decoration: none;
  line-height: 1.35;
  transition: color 0.2s;
  text-transform: uppercase;
  letter-spacing: 0.01em;
}
.item-title:hover {
  color: var(--green);
}

.item-meta {
  grid-column: 1;
  grid-row: 3;
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 0.4rem;
  font-family: 'Inter', sans-serif;
  font-size: 0.78rem;
  color: var(--ink-3);
  margin-top: 0.25rem;
}

.item-dept {
  font-size: 0.75rem;
  color: var(--ink-3);
}

.dot {
  opacity: 0.5;
}

.item-abstract {
  grid-column: 2;
  grid-row: 1 / 4;
  font-family: 'Noto Sans', sans-serif;
  font-size: 0.82rem;
  color: var(--ink-3);
  line-height: 1.6;
  display: -webkit-box;
  -webkit-line-clamp: 4;
  line-clamp: 4;
  -webkit-box-orient: vertical;
  overflow: hidden;
  max-width: 380px;
  align-self: center;
  border-left: 1px solid var(--rule);
  padding-left: 1.25rem;
}

@media (max-width: 768px) {
  .item-body {
    grid-template-columns: 1fr;
    grid-template-rows: auto;
  }
  .item-abstract {
    grid-column: 1;
    grid-row: auto;
    max-width: 100%;
    border-left: none;
    padding-left: 0;
    border-top: 1px solid var(--rule);
    padding-top: 0.75rem;
    margin-top: 0.5rem;
  }
}

/* Skeleton Loading styles */
.skeleton {
  pointer-events: none;
}
.sk-body div {
  background: var(--skeleton-bg);
  border-radius: 4px;
  margin-bottom: 1rem;
}
.sk-tag { width: 60px; height: 20px; }
.sk-title { width: 90%; height: 24px; }
.sk-meta { width: 50%; height: 16px; }

.empty-feed {
  text-align: center;
  padding: 4rem;
  color: var(--ink-3);
  font-family: 'Inter', sans-serif;
}

/* Animations inherited from original codebase */
@keyframes brand-entrance {
  0% { transform: translateY(30px) scale(0.95); opacity: 0; }
  100% { transform: translateY(0) scale(1); opacity: 1; }
}

@keyframes brand-pulse {
  0%, 100% { transform: scale(1); filter: drop-shadow(0 0 15px rgba(0, 166, 81, 0.3)); }
  50% { transform: scale(1.03); filter: drop-shadow(0 0 25px rgba(0, 166, 81, 0.5)); }
}

@keyframes shine {
  to { background-position: 200% center; }
}

@keyframes logo-entrance {
  from {
    opacity: 0;
    transform: translateX(-15px) rotate(-8deg);
  }
  to {
    opacity: 1;
    transform: translateX(0) rotate(0);
  }
}

@keyframes text-reveal {
  from {
    opacity: 0;
    transform: translateX(-20px);
    filter: blur(4px);
  }
  to {
    opacity: 1;
    transform: translateX(0);
    filter: blur(0);
  }
}

@keyframes logo-breathe {
  0%, 100% {
    transform: scale(1);
  }
  50% {
    transform: scale(0.96);
  }
}

@keyframes greeting-fade-in {
  from {
    opacity: 0;
    transform: translateY(15px);
    filter: blur(2px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
    filter: blur(0);
  }
}

/* Responsive Overrides */
@media (max-width: 1024px) {
  .hero-content {
    padding: 0 40px;
  }
  .container {
    padding: 0 40px;
  }
}

@media (max-width: 768px) {
  .hero-content {
    padding: 0 24px;
    margin-top: 0; /* Vertically centered by parent flex container */
  }
  .container {
    padding: 0 24px;
  }
  .hero-title {
    font-size: 54px;
    letter-spacing: -2px;
  }
  .hero-greeting {
    font-size: 20px;
  }
  .hero-subtitle {
    width: 100%;
    font-size: 16px;
  }
  .search-box {
    height: 48px;
    padding: 0 6px 0 16px;
  }
  .btn-submit {
    width: 36px;
    height: 36px;
  }
  .btn-submit-icon {
    width: 15px;
    height: 15px;
  }
  .paper-list {
    grid-template-columns: 1fr;
  }
}
</style>
