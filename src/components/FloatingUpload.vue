<script setup lang="ts">
import { computed, watch } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { FileUp } from 'lucide-vue-next'
import { useAuth } from '../composables/useAuth'

const router = useRouter()
const route = useRoute()
const { isLoggedIn, isStaff, isStudent, refreshAuth } = useAuth()

// Watch for route changes to refresh auth state (e.g. immediately after login)
watch(() => route.path, () => {
  refreshAuth()
}, { immediate: true })

const showFab = computed(() => {
  // Only show if logged in as a Student and not on an auth page or the upload page itself
  const isAuthPage = ['login', 'register'].includes(route.name as string)
  const isManagement = route.name === 'management'
  const isUploadPage = route.name === 'upload'
  
  return isLoggedIn.value && isStudent.value && !isAuthPage && !isManagement && !isUploadPage
})

const handleUpload = () => {
  if (isStaff.value) {
    router.push({ name: 'management', query: { tab: 'upload' } })
  } else {
    router.push({ name: 'upload' })
  }
}
</script>

<template>
  <transition name="fab-fade">
    <button 
      v-if="showFab" 
      class="floating-upload-btn" 
      @click="handleUpload"
      title="Upload Research"
    >
      <div class="fab-content">
        <FileUp :size="20" stroke-width="2.5" />
        <span class="fab-label">Upload</span>
      </div>
    </button>
  </transition>
</template>

<style scoped>
.floating-upload-btn {
  position: fixed;
  bottom: 1.75rem;
  right: 1.75rem;
  background-color: var(--brand-strong);
  color: #ffffff;
  border: 1px solid var(--border-strong);
  border-radius: 999px;
  height: 46px;
  min-width: 46px;
  padding: 0 1.15rem;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  z-index: 999;
  box-shadow: var(--shadow-md);
  transition: background-color 0.15s ease, box-shadow 0.15s ease;
}

.dark .floating-upload-btn {
  background-color: var(--brand-primary);
  color: #022c22;
  border-color: var(--brand-primary);
}

.fab-content {
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

.fab-label {
  font-family: var(--font-sans);
  font-size: 0.9rem;
  font-weight: 600;
  white-space: nowrap;
}

.floating-upload-btn:hover {
  background-color: var(--brand-hover);
  color: #ffffff;
  box-shadow: var(--shadow-lg);
}

@media (max-width: 768px) {
  .floating-upload-btn {
    bottom: 1.25rem;
    right: 1.25rem;
    height: 44px;
    min-width: 44px;
    padding: 0 0.85rem;
  }

  .fab-label {
    display: none;
  }
}

.fab-fade-enter-active,
.fab-fade-leave-active {
  transition: opacity 0.2s ease, transform 0.2s ease;
}

.fab-fade-enter-from,
.fab-fade-leave-to {
  opacity: 0;
  transform: translateY(10px);
}
</style>
