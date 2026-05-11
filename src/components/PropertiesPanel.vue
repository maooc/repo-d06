<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { useDesignObjectsStore } from '../stores/designObjects'
import type { MixedValue, DesignObject } from '../types'

const store = useDesignObjectsStore()

const localX = ref<number | null>(null)
const localY = ref<number | null>(null)
const localWidth = ref<number | null>(null)
const localHeight = ref<number | null>(null)
const localOpacity = ref<number | null>(null)

watch(
  () => store.selectedIds,
  () => {
    localX.value = null
    localY.value = null
    localWidth.value = null
    localHeight.value = null
    localOpacity.value = null
  }
)

const hasSelection = computed(() => store.selectionState.hasSelection)
const isSingleSelection = computed(() => store.selectionState.isSingleSelection)
const isMultipleSelection = computed(() => store.selectionState.isMultipleSelection)
const selectedObject = computed(() => store.selectedObjects[0])
const mixedProps = computed(() => store.mixedProperties)
const hasLockedSelection = computed(() => store.hasLockedSelection)
const hasUnlockedSelection = computed(() => store.hasUnlockedSelection)

const typeLabelMap: Record<string, string> = {
  button: '按钮',
  card: '卡片',
  text: '文本',
  icon: '图标'
}

function getTypeLabel(type: string | null): string {
  if (!type) return ''
  return typeLabelMap[type] || type
}

function formatMixedValue<T>(mixed: MixedValue<T>, formatter?: (val: T) => string): string {
  if (mixed.isMixed) return '(混合)'
  if (mixed.value === null) return ''
  return formatter ? formatter(mixed.value) : String(mixed.value)
}

function canEditPosition(): boolean {
  if (!hasUnlockedSelection.value) return false
  if (mixedProps.value.x.isMixed || mixedProps.value.y.isMixed) return false
  return isSingleSelection.value
}

function canEditSize(): boolean {
  if (!hasUnlockedSelection.value) return false
  if (mixedProps.value.width.isMixed || mixedProps.value.height.isMixed) return false
  return isSingleSelection.value
}

function canEditFillColor(): boolean {
  return hasUnlockedSelection.value
}

function canEditOpacity(): boolean {
  return hasUnlockedSelection.value
}

function canEditZIndex(): boolean {
  if (!hasUnlockedSelection.value) return false
  if (mixedProps.value.zIndex.isMixed) return false
  return isSingleSelection.value
}

function getDisplayX(): number | null {
  if (localX.value !== null) return localX.value
  if (mixedProps.value.x.isMixed) return null
  return mixedProps.value.x.value
}

function getDisplayY(): number | null {
  if (localY.value !== null) return localY.value
  if (mixedProps.value.y.isMixed) return null
  return mixedProps.value.y.value
}

function getDisplayWidth(): number | null {
  if (localWidth.value !== null) return localWidth.value
  if (mixedProps.value.width.isMixed) return null
  return mixedProps.value.width.value
}

function getDisplayHeight(): number | null {
  if (localHeight.value !== null) return localHeight.value
  if (mixedProps.value.height.isMixed) return null
  return mixedProps.value.height.value
}

function getDisplayOpacity(): number | null {
  if (localOpacity.value !== null) return localOpacity.value
  if (mixedProps.value.opacity.isMixed) return null
  return mixedProps.value.opacity.value
}

function getDisplayFillColor(): string {
  if (mixedProps.value.fillColor.isMixed) return '#808080'
  return mixedProps.value.fillColor.value || '#000000'
}

function handleXChange(value: string) {
  const numValue = parseInt(value, 10)
  if (isNaN(numValue)) {
    localX.value = null
    return
  }
  localX.value = numValue
}

function commitXChange() {
  if (localX.value !== null && canEditPosition()) {
    store.updateSelectedObjectsProperty('x', localX.value)
    localX.value = null
  }
}

function handleYChange(value: string) {
  const numValue = parseInt(value, 10)
  if (isNaN(numValue)) {
    localY.value = null
    return
  }
  localY.value = numValue
}

function commitYChange() {
  if (localY.value !== null && canEditPosition()) {
    store.updateSelectedObjectsProperty('y', localY.value)
    localY.value = null
  }
}

function handleWidthChange(value: string) {
  const numValue = parseInt(value, 10)
  if (isNaN(numValue) || numValue <= 0) {
    localWidth.value = null
    return
  }
  localWidth.value = numValue
}

function commitWidthChange() {
  if (localWidth.value !== null && canEditSize()) {
    store.updateSelectedObjectsProperty('width', localWidth.value)
    localWidth.value = null
  }
}

function handleHeightChange(value: string) {
  const numValue = parseInt(value, 10)
  if (isNaN(numValue) || numValue <= 0) {
    localHeight.value = null
    return
  }
  localHeight.value = numValue
}

function commitHeightChange() {
  if (localHeight.value !== null && canEditSize()) {
    store.updateSelectedObjectsProperty('height', localHeight.value)
    localHeight.value = null
  }
}

function handleFillColorChange(color: string) {
  if (canEditFillColor()) {
    store.updateSelectedObjectsProperty('fillColor', color)
  }
}

function handleOpacityChange(value: string) {
  const numValue = parseFloat(value)
  if (!isNaN(numValue) && numValue >= 0 && numValue <= 1) {
    localOpacity.value = numValue
  }
}

function commitOpacityChange() {
  if (localOpacity.value !== null && canEditOpacity()) {
    store.updateSelectedObjectsProperty('opacity', localOpacity.value)
    localOpacity.value = null
  }
}

function handleZIndexChange(value: string) {
  const numValue = parseInt(value, 10)
  if (!isNaN(numValue) && canEditZIndex()) {
    store.updateSelectedObjectsProperty('zIndex', numValue)
  }
}

function toggleLock() {
  store.toggleLockSelected()
}

function isLockedMixed(): boolean {
  return mixedProps.value.locked.isMixed
}

function isAllLocked(): boolean {
  return !mixedProps.value.locked.isMixed && mixedProps.value.locked.value === true
}

function isAllUnlocked(): boolean {
  return !mixedProps.value.locked.isMixed && mixedProps.value.locked.value === false
}
</script>

<template>
  <aside class="properties-panel">
    <div class="panel-header">
      <h2>属性面板</h2>
      <span v-if="hasSelection" class="selection-count">
        {{ isSingleSelection ? '1 个对象' : `${store.selectionState.selectedCount} 个对象` }}
      </span>
    </div>

    <div v-if="!hasSelection" class="no-selection">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
        <rect x="3" y="3" width="18" height="18" rx="2" ry="2"/>
        <circle cx="8.5" cy="8.5" r="1.5"/>
        <polyline points="21 15 16 10 5 21"/>
      </svg>
      <p>点击画布中的对象以查看属性</p>
      <p class="hint">按住 Ctrl 键点击可多选</p>
    </div>

    <div v-else class="properties-content">
      <div v-if="hasLockedSelection && hasUnlockedSelection" class="mixed-lock-warning">
        提示：选中对象包含锁定项，仅未锁定对象可被编辑
      </div>

      <div class="property-section">
        <h3>基本信息</h3>
        <div class="property-row">
          <label>类型</label>
          <div class="property-value">
            <span :class="{ 'is-mixed': mixedProps.type.isMixed }">
              {{ formatMixedValue(mixedProps.type, getTypeLabel) }}
            </span>
          </div>
        </div>
        <div v-if="isSingleSelection" class="property-row">
          <label>名称</label>
          <div class="property-value">
            <span>{{ selectedObject.name }}</span>
          </div>
        </div>
      </div>

      <div class="property-section">
        <h3>位置</h3>
        <div class="property-row">
          <label>X</label>
          <div class="property-input">
            <input
              type="number"
              :value="getDisplayX()"
              :placeholder="mixedProps.x.isMixed ? '混合' : ''"
              :class="{ 'is-mixed': mixedProps.x.isMixed }"
              :disabled="!canEditPosition()"
              @input="handleXChange(($event.target as HTMLInputElement).value)"
              @blur="commitXChange"
              @keydown.enter="commitXChange"
            />
            <span class="unit">px</span>
          </div>
        </div>
        <div class="property-row">
          <label>Y</label>
          <div class="property-input">
            <input
              type="number"
              :value="getDisplayY()"
              :placeholder="mixedProps.y.isMixed ? '混合' : ''"
              :class="{ 'is-mixed': mixedProps.y.isMixed }"
              :disabled="!canEditPosition()"
              @input="handleYChange(($event.target as HTMLInputElement).value)"
              @blur="commitYChange"
              @keydown.enter="commitYChange"
            />
            <span class="unit">px</span>
          </div>
        </div>
      </div>

      <div class="property-section">
        <h3>尺寸</h3>
        <div class="property-row">
          <label>宽度</label>
          <div class="property-input">
            <input
              type="number"
              :value="getDisplayWidth()"
              :placeholder="mixedProps.width.isMixed ? '混合' : ''"
              :class="{ 'is-mixed': mixedProps.width.isMixed }"
              :disabled="!canEditSize()"
              @input="handleWidthChange(($event.target as HTMLInputElement).value)"
              @blur="commitWidthChange"
              @keydown.enter="commitWidthChange"
            />
            <span class="unit">px</span>
          </div>
        </div>
        <div class="property-row">
          <label>高度</label>
          <div class="property-input">
            <input
              type="number"
              :value="getDisplayHeight()"
              :placeholder="mixedProps.height.isMixed ? '混合' : ''"
              :class="{ 'is-mixed': mixedProps.height.isMixed }"
              :disabled="!canEditSize()"
              @input="handleHeightChange(($event.target as HTMLInputElement).value)"
              @blur="commitHeightChange"
              @keydown.enter="commitHeightChange"
            />
            <span class="unit">px</span>
          </div>
        </div>
      </div>

      <div class="property-section">
        <h3>外观</h3>
        <div class="property-row">
          <label>填充色</label>
          <div class="property-color">
            <input
              type="color"
              :value="getDisplayFillColor()"
              :disabled="!canEditFillColor()"
              @input="handleFillColorChange(($event.target as HTMLInputElement).value)"
            />
            <input
              type="text"
              :value="getDisplayFillColor()"
              :placeholder="mixedProps.fillColor.isMixed ? '混合' : ''"
              :class="{ 'is-mixed': mixedProps.fillColor.isMixed }"
              :disabled="!canEditFillColor()"
              @input="handleFillColorChange(($event.target as HTMLInputElement).value)"
            />
          </div>
        </div>
        <div class="property-row">
          <label>透明度</label>
          <div class="property-input">
            <input
              type="number"
              :value="getDisplayOpacity()"
              :placeholder="mixedProps.opacity.isMixed ? '混合' : ''"
              :class="{ 'is-mixed': mixedProps.opacity.isMixed }"
              :disabled="!canEditOpacity()"
              min="0"
              max="1"
              step="0.1"
              @input="handleOpacityChange(($event.target as HTMLInputElement).value)"
              @blur="commitOpacityChange"
              @keydown.enter="commitOpacityChange"
            />
            <span class="unit">
              {{ getDisplayOpacity() !== null ? `${Math.round(getDisplayOpacity()! * 100)}%` : '' }}
            </span>
          </div>
        </div>
      </div>

      <div class="property-section">
        <h3>层级</h3>
        <div class="property-row">
          <label>Z-Index</label>
          <div class="property-input">
            <input
              type="number"
              :value="formatMixedValue(mixedProps.zIndex)"
              :placeholder="mixedProps.zIndex.isMixed ? '混合' : ''"
              :class="{ 'is-mixed': mixedProps.zIndex.isMixed }"
              :disabled="!canEditZIndex()"
              @input="handleZIndexChange(($event.target as HTMLInputElement).value)"
            />
          </div>
        </div>
      </div>

      <div class="property-section actions-section">
        <button
          class="action-btn lock-btn"
          :class="{
            'is-locked': isAllLocked(),
            'is-unlocked': isAllUnlocked()
          }"
          @click="toggleLock"
        >
          <span v-if="isAllLocked()">🔓 解锁</span>
          <span v-else-if="isAllUnlocked()">🔒 锁定</span>
          <span v-else>🔄 切换锁定</span>
        </button>
      </div>

      <div v-if="store.distanceInfo && (store.distanceInfo.horizontal !== null || store.distanceInfo.vertical !== null)" class="property-section">
        <h3>对象间距</h3>
        <div class="distance-info">
          <div v-if="store.distanceInfo.horizontal !== null" class="distance-item">
            <label>水平间距</label>
            <span class="distance-value">{{ store.distanceInfo.horizontal }}px</span>
          </div>
          <div v-if="store.distanceInfo.vertical !== null" class="distance-item">
            <label>垂直间距</label>
            <span class="distance-value">{{ store.distanceInfo.vertical }}px</span>
          </div>
        </div>
      </div>
    </div>
  </aside>
</template>

<style scoped>
.properties-panel {
  width: 320px;
  min-width: 280px;
  max-width: 100%;
  background-color: #ffffff;
  border-left: 1px solid #e5e7eb;
  display: flex;
  flex-direction: column;
  overflow: hidden;
}

.panel-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 16px;
  border-bottom: 1px solid #e5e7eb;
  background-color: #f9fafb;
  flex-shrink: 0;
}

.panel-header h2 {
  font-size: 14px;
  font-weight: 600;
  color: #1f2937;
  margin: 0;
}

.selection-count {
  font-size: 12px;
  color: #6b7280;
  background-color: #e5e7eb;
  padding: 2px 8px;
  border-radius: 4px;
}

.no-selection {
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 24px;
  text-align: center;
  color: #9ca3af;
}

.no-selection svg {
  width: 48px;
  height: 48px;
  margin-bottom: 16px;
  opacity: 0.5;
}

.no-selection p {
  margin: 0 0 8px 0;
  font-size: 14px;
}

.no-selection .hint {
  font-size: 12px;
  color: #d1d5db;
}

.mixed-lock-warning {
  padding: 8px 12px;
  margin: 0 16px 8px;
  background-color: #fef3c7;
  border: 1px solid #fcd34d;
  border-radius: 4px;
  font-size: 12px;
  color: #92400e;
}

.properties-content {
  flex: 1;
  overflow-y: auto;
  overflow-x: hidden;
}

.property-section {
  padding: 16px;
  border-bottom: 1px solid #f3f4f6;
}

.property-section:last-child {
  border-bottom: none;
}

.property-section h3 {
  font-size: 12px;
  font-weight: 600;
  color: #6b7280;
  text-transform: uppercase;
  letter-spacing: 0.05em;
  margin: 0 0 12px 0;
}

.property-row {
  display: flex;
  align-items: center;
  margin-bottom: 10px;
}

.property-row:last-child {
  margin-bottom: 0;
}

.property-row label {
  width: 80px;
  min-width: 60px;
  font-size: 13px;
  color: #4b5563;
  flex-shrink: 0;
}

.property-value {
  flex: 1;
  min-width: 0;
}

.property-value span {
  font-size: 13px;
  color: #1f2937;
  font-weight: 500;
}

.property-value .is-mixed {
  color: #f59e0b;
  font-style: italic;
}

.property-input {
  flex: 1;
  min-width: 0;
  display: flex;
  align-items: center;
  position: relative;
}

.property-input input {
  flex: 1;
  min-width: 60px;
  padding: 6px 28px 6px 8px;
  border: 1px solid #d1d5db;
  border-radius: 4px;
  font-size: 13px;
  transition: border-color 0.15s ease, box-shadow 0.15s ease;
}

.property-input input:focus {
  outline: none;
  border-color: #3b82f6;
  box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.1);
}

.property-input input:disabled {
  background-color: #f3f4f6;
  color: #9ca3af;
  cursor: not-allowed;
}

.property-input input.is-mixed {
  font-style: italic;
  color: #f59e0b;
}

.property-input input.is-mixed::placeholder {
  color: #f59e0b;
}

.property-input .unit {
  position: absolute;
  right: 10px;
  font-size: 12px;
  color: #9ca3af;
  pointer-events: none;
}

.property-color {
  flex: 1;
  min-width: 0;
  display: flex;
  align-items: center;
  gap: 8px;
}

.property-color input[type="color"] {
  width: 36px;
  height: 30px;
  padding: 2px;
  border: 1px solid #d1d5db;
  border-radius: 4px;
  cursor: pointer;
  flex-shrink: 0;
}

.property-color input[type="color"]:disabled {
  cursor: not-allowed;
  opacity: 0.5;
}

.property-color input[type="text"] {
  flex: 1;
  min-width: 60px;
  padding: 6px 8px;
  border: 1px solid #d1d5db;
  border-radius: 4px;
  font-size: 13px;
  font-family: monospace;
}

.property-color input[type="text"].is-mixed {
  font-style: italic;
  color: #f59e0b;
}

.property-color input[type="text"].is-mixed::placeholder {
  color: #f59e0b;
}

.property-color input[type="text"]:focus {
  outline: none;
  border-color: #3b82f6;
  box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.1);
}

.property-color input[type="text"]:disabled {
  background-color: #f3f4f6;
  color: #9ca3af;
  cursor: not-allowed;
}

.actions-section {
  background-color: #f9fafb;
}

.action-btn {
  width: 100%;
  padding: 10px 16px;
  border: 1px solid #d1d5db;
  border-radius: 6px;
  font-size: 13px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.15s ease;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
}

.lock-btn {
  background-color: #ffffff;
  color: #4b5563;
}

.lock-btn:hover {
  background-color: #f3f4f6;
  border-color: #9ca3af;
}

.lock-btn.is-locked {
  background-color: #fef2f2;
  border-color: #fecaca;
  color: #dc2626;
}

.lock-btn.is-unlocked {
  background-color: #ffffff;
  color: #4b5563;
}

.distance-info {
  background-color: #fef3c7;
  border: 1px solid #fcd34d;
  border-radius: 6px;
  padding: 12px;
}

.distance-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 8px;
}

.distance-item:last-child {
  margin-bottom: 0;
}

.distance-item label {
  font-size: 13px;
  color: #92400e;
  font-weight: 500;
}

.distance-item .distance-value {
  font-size: 13px;
  color: #78350f;
  font-weight: 600;
  background-color: #fde68a;
  padding: 2px 8px;
  border-radius: 4px;
}

@media (max-width: 768px) {
  .properties-panel {
    width: 100%;
    min-width: 100%;
    max-width: 100%;
    border-left: none;
    border-top: 1px solid #e5e7eb;
    max-height: 50vh;
  }

  .property-row label {
    width: 70px;
  }

  .panel-header {
    padding: 12px 16px;
  }

  .property-section {
    padding: 12px 16px;
  }
}

@media (max-width: 480px) {
  .property-row label {
    width: 60px;
    font-size: 12px;
  }

  .property-input input,
  .property-color input[type="text"] {
    font-size: 12px;
    padding: 5px 24px 5px 6px;
  }

  .property-color input[type="color"] {
    width: 32px;
    height: 28px;
  }

  .panel-header h2 {
    font-size: 13px;
  }

  .selection-count {
    font-size: 11px;
  }
}
</style>
