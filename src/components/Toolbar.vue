<script setup lang="ts">
import { computed } from 'vue'
import { useDesignObjectsStore } from '../stores/designObjects'

const store = useDesignObjectsStore()

const hasSelection = computed(() => store.selectionState.hasSelection)
const hasUnlockedSelection = computed(() => store.hasUnlockedSelection)
const canUndo = computed(() => store.canUndo())

function handleCopy() {
  store.copySelectedObjects()
}

function handleDelete() {
  store.deleteSelectedObjects()
}

function handleUndo() {
  store.undoLastAction()
}

function handleBringToFront() {
  store.bringToFront()
}

function handleSendToBack() {
  store.sendToBack()
}
</script>

<template>
  <div class="toolbar">
    <div class="toolbar-group">
      <button
        class="toolbar-btn"
        :class="{ 'is-disabled': !canUndo }"
        :disabled="!canUndo"
        title="撤销 (Ctrl+Z)"
        @click="handleUndo"
      >
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <path d="M3 7v6h6"/>
            <path d="M20.49 15a9 9 0 1 0-2.12-9.36L3 13"/>
        </svg>
        <span>撤销</span>
      </button>
    </div>

    <div class="toolbar-divider"></div>

    <div class="toolbar-group">
      <button
        class="toolbar-btn"
        :class="{ 'is-disabled': !hasSelection || !hasUnlockedSelection }"
        :disabled="!hasSelection || !hasUnlockedSelection"
        title="复制选中对象 (Ctrl+D)"
        @click="handleCopy"
      >
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <rect x="9" y="9" width="13" height="13" rx="2" ry="2"/>
            <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/>
        </svg>
        <span>复制</span>
      </button>

      <button
        class="toolbar-btn danger"
        :class="{ 'is-disabled': !hasSelection || !hasUnlockedSelection }"
        :disabled="!hasSelection || !hasUnlockedSelection"
        title="删除选中对象 (Delete)"
        @click="handleDelete"
      >
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <polyline points="3 6 5 6 21 6"/>
            <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/>
            <line x1="10" y1="11" x2="10" y2="17"/>
            <line x1="14" y1="11" x2="14" y2="17"/>
        </svg>
        <span>删除</span>
      </button>
    </div>

    <div class="toolbar-divider"></div>

    <div class="toolbar-group">
      <button
        class="toolbar-btn"
        :class="{ 'is-disabled': !hasSelection || !hasUnlockedSelection }"
        :disabled="!hasSelection || !hasUnlockedSelection"
        title="置顶"
        @click="handleBringToFront"
      >
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <rect x="8" y="3" width="12" height="12" rx="2" ry="2"/>
            <path d="M4 7h10"/>
            <path d="M4 15h6"/>
            <path d="M4 11h10"/>
        </svg>
        <span>置顶</span>
      </button>

      <button
        class="toolbar-btn"
        :class="{ 'is-disabled': !hasSelection || !hasUnlockedSelection }"
        :disabled="!hasSelection || !hasUnlockedSelection"
        title="置底"
        @click="handleSendToBack"
      >
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <rect x="4" y="9" width="12" height="12" rx="2" ry="2"/>
            <path d="M10 3h10"/>
            <path d="M10 7h10"/>
            <path d="M10 11h4"/>
        </svg>
        <span>置底</span>
      </button>
    </div>

    <div class="toolbar-divider"></div>

    <div class="toolbar-info">
      <span v-if="hasSelection" class="selection-info-text">
        已选中 {{ store.selectionState.selectedCount }} 个对象
        <span v-if="store.hasLockedSelection" class="locked-indicator">
          (含锁定对象)
        </span>
      </span>
    </div>
  </div>
</template>

<style scoped>
.toolbar {
  display: flex;
  align-items: center;
  gap: 4px;
  padding: 4px;
}

.toolbar-group {
  display: flex;
  align-items: center;
  gap: 2px;
}

.toolbar-divider {
  width: 1px;
  height: 24px;
  background-color: rgba(255, 255, 255, 0.2);
  margin: 0 8px;
}

.toolbar-btn {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 6px 12px;
  border: none;
  border-radius: 4px;
  background-color: rgba(255, 255, 255, 0.1);
  color: #e5e7eb;
  font-size: 13px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.15s ease;
}

.toolbar-btn svg {
  width: 16px;
  height: 16px;
  flex-shrink: 0;
}

.toolbar-btn:hover:not(.is-disabled) {
  background-color: rgba(255, 255, 255, 0.2);
  color: #ffffff;
}

.toolbar-btn:active:not(.is-disabled) {
  background-color: rgba(255, 255, 255, 0.25);
}

.toolbar-btn.is-disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.toolbar-btn.danger:hover:not(.is-disabled) {
  background-color: rgba(239, 68, 68, 0.2);
  color: #fecaca;
}

.toolbar-btn.danger:hover:not(.is-disabled) {
  background-color: rgba(239, 68, 68, 0.3);
}

.toolbar-info {
  margin-left: auto;
  padding-left: 8px;
}

.selection-info-text {
  font-size: 13px;
  color: #9ca3af;
}

.locked-indicator {
  color: #fca5a5;
  font-size: 12px;
}
</style>
