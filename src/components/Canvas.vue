<script setup lang="ts">
import { computed } from 'vue'
import { useDesignObjectsStore } from '../stores/designObjects'
import type { DesignObject, ObjectType } from '../types'

const store = useDesignObjectsStore()

function handleObjectClick(obj: DesignObject, event: MouseEvent) {
  event.stopPropagation()
  store.toggleSelection(obj.id, event)
}

function handleCanvasClick() {
  store.clearSelection()
}

function getObjectStyle(obj: DesignObject) {
  return {
    position: 'absolute' as const,
    left: `${obj.x}px`,
    top: `${obj.y}px`,
    width: `${obj.width}px`,
    height: `${obj.height}px`,
    backgroundColor: obj.fillColor,
    opacity: obj.opacity,
    zIndex: obj.zIndex,
    border: '2px solid transparent',
    cursor: obj.locked ? 'not-allowed' : 'pointer'
  }
}

function getSelectionBorderStyle(obj: DesignObject) {
  const isSelected = store.selectedIds.includes(obj.id)
  if (!isSelected) return {}
  
  return {
    borderColor: obj.locked ? '#ef4444' : '#3b82f6',
    boxShadow: '0 0 0 2px rgba(59, 130, 246, 0.3)'
  }
}

const selectedObject = computed(() => {
  if (store.selectionState.isSingleSelection) {
    return store.selectedObjects[0]
  }
  return null
})

const distanceLines = computed(() => {
  if (!store.distanceInfo) return null
  
  const obj1 = store.getObjectById(store.distanceInfo.object1Id)
  const obj2 = store.getObjectById(store.distanceInfo.object2Id)
  
  if (!obj1 || !obj2) return null
  
  const lines: Array<{
    type: 'horizontal' | 'vertical'
    x: number
    y: number
    width: number
    height: number
    value: number | null
  }> = []
  
  if (store.distanceInfo.horizontal !== null) {
    const leftObj = obj1.x < obj2.x ? obj1 : obj2
    const rightObj = obj1.x < obj2.x ? obj2 : obj1
    
    const midY = (leftObj.y + leftObj.height / 2 + rightObj.y + rightObj.height / 2) / 2
    const startX = leftObj.x + leftObj.width
    const endX = rightObj.x
    
    lines.push({
      type: 'horizontal',
      x: startX,
      y: midY,
      width: endX - startX,
      height: 1,
      value: store.distanceInfo.horizontal
    })
  }
  
  if (store.distanceInfo.vertical !== null) {
    const topObj = obj1.y < obj2.y ? obj1 : obj2
    const bottomObj = obj1.y < obj2.y ? obj2 : obj1
    
    const midX = (topObj.x + topObj.width / 2 + bottomObj.x + bottomObj.width / 2) / 2
    const startY = topObj.y + topObj.height
    const endY = bottomObj.y
    
    lines.push({
      type: 'vertical',
      x: midX,
      y: startY,
      width: 1,
      height: endY - startY,
      value: store.distanceInfo.vertical
    })
  }
  
  return lines
})

function getTypeLabel(type: string): string {
  const labels: Record<string, string> = {
    button: '按钮',
    card: '卡片',
    text: '文本',
    icon: '图标'
  }
  return labels[type] || type
}

function getObjectText(obj: DesignObject): string {
  return obj.text || (obj.type === 'button' ? '按钮' : obj.type === 'text' ? '文本' : '')
}
</script>

<template>
  <div class="canvas-wrapper" @click="handleCanvasClick">
    <div class="canvas">
      <div
        v-for="obj in store.sortedObjects"
        :key="obj.id"
        class="design-object"
        :class="{
          'is-selected': store.selectedIds.includes(obj.id),
          'is-locked': obj.locked
        }"
        :style="{ ...getObjectStyle(obj), ...getSelectionBorderStyle(obj) }"
        @click="(e: MouseEvent) => handleObjectClick(obj, e)"
      >
        <div class="object-inner" :data-type="obj.type">
          <div v-if="obj.type === 'button'" class="object-content button-content">
            {{ getObjectText(obj) }}
          </div>
          <div v-else-if="obj.type === 'card'" class="object-content card-content">
            <div class="card-header"></div>
            <div class="card-body"></div>
          </div>
          <div v-else-if="obj.type === 'text'" class="object-content text-content">
            {{ getObjectText(obj) }}
          </div>
          <div v-else-if="obj.type === 'icon'" class="object-content icon-content">
            <svg viewBox="0 0 24 24" fill="currentColor">
              <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm1 15h-2v-2h2v2zm0-4h-2V7h2v6z"/>
            </svg>
          </div>
        </div>
        <div v-if="store.selectedIds.includes(obj.id)" class="resize-handles">
          <div class="handle handle-tl"></div>
          <div class="handle handle-tr"></div>
          <div class="handle handle-bl"></div>
          <div class="handle handle-br"></div>
        </div>
      </div>
      
      <div v-if="distanceLines" class="distance-lines">
        <div
          v-for="(line, index) in distanceLines"
          :key="index"
          class="distance-line"
          :class="line.type"
          :style="{
            left: `${line.x}px`,
            top: `${line.y}px`,
            width: `${line.width}px`,
            height: `${line.height}px`
          }"
        >
          <span class="distance-value">
            {{ line.value }}px
          </span>
        </div>
      </div>
      
      <div
        v-if="store.selectionState.hasSelection"
        class="selection-info"
      >
        <span v-if="store.selectionState.isSingleSelection">
          已选中: {{ selectedObject?.name }} ({{ getTypeLabel(selectedObject?.type || '') }})
        </span>
        <span v-else>
          已选中 {{ store.selectionState.selectedCount }} 个对象
        </span>
      </div>
    </div>
  </div>
</template>

<style scoped>
.canvas-wrapper {
  flex: 1;
  background-color: #f3f4f6;
  padding: 24px;
  overflow: auto;
  position: relative;
}

.canvas {
  background-color: #ffffff;
  border: 1px solid #e5e7eb;
  border-radius: 4px;
  min-width: 800px;
  min-height: 500px;
  position: relative;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
}

.canvas::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background-image: 
    radial-gradient(circle, #e5e7eb 1px, transparent 1px);
  background-size: 20px 20px;
  pointer-events: none;
}

.design-object {
  display: flex;
  align-items: center;
  justify-content: center;
  transition: box-shadow 0.15s ease;
  box-sizing: border-box;
}

.design-object:hover:not(.is-locked) {
  border-color: rgba(59, 130, 246, 0.5) !important;
}

.design-object.is-selected {
  z-index: 1000 !important;
}

.design-object.is-locked {
  opacity: 0.6;
}

.object-inner {
  width: 100%;
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  overflow: hidden;
  position: relative;
}

.object-content {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 100%;
  height: 100%;
}

.button-content {
  color: white;
  font-weight: 500;
  font-size: 14px;
}

.card-content {
  flex-direction: column;
  padding: 16px;
}

.card-header {
  width: 100%;
  height: 30%;
  background-color: rgba(0, 0, 0, 0.05);
  margin-bottom: 12px;
  border-radius: 4px;
}

.card-body {
  width: 100%;
  height: 70%;
  background-color: rgba(0, 0, 0, 0.03);
  border-radius: 4px;
}

.text-content {
  color: inherit;
  font-weight: 500;
  font-size: 16px;
  padding: 8px;
}

.icon-content {
  color: white;
  padding: 8px;
}

.icon-content svg {
  width: 100%;
  height: 100%;
}

.resize-handles {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  pointer-events: none;
}

.handle {
  position: absolute;
  width: 8px;
  height: 8px;
  background-color: white;
  border: 2px solid #3b82f6;
  border-radius: 2px;
}

.handle-tl {
  top: -4px;
  left: -4px;
}

.handle-tr {
  top: -4px;
  right: -4px;
}

.handle-bl {
  bottom: -4px;
  left: -4px;
}

.handle-br {
  bottom: -4px;
  right: -4px;
}

.distance-lines {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  pointer-events: none;
  z-index: 999;
}

.distance-line {
  position: absolute;
  background-color: #ef4444;
  z-index: 999;
}

.distance-line.horizontal {
  height: 1px;
}

.distance-line.vertical {
  width: 1px;
}

.distance-value {
  position: absolute;
  background-color: #ef4444;
  color: white;
  font-size: 12px;
  font-weight: 500;
  padding: 2px 6px;
  border-radius: 4px;
  white-space: nowrap;
}

.distance-line.horizontal .distance-value {
  left: 50%;
  top: -20px;
  transform: translateX(-50%);
}

.distance-line.vertical .distance-value {
  left: 20px;
  top: 50%;
  transform: translateY(-50%);
}

.selection-info {
  position: absolute;
  bottom: 16px;
  left: 50%;
  transform: translateX(-50%);
  background-color: #1f2937;
  color: white;
  padding: 8px 16px;
  border-radius: 6px;
  font-size: 13px;
  z-index: 1001;
}

@media (max-width: 768px) {
  .canvas-wrapper {
    padding: 16px;
  }

  .canvas {
    min-width: 600px;
    min-height: 400px;
  }

  .selection-info {
    font-size: 12px;
    padding: 6px 12px;
  }
}

@media (max-width: 480px) {
  .canvas-wrapper {
    padding: 8px;
  }

  .canvas {
    min-width: 500px;
    min-height: 350px;
  }

  .button-content,
  .text-content {
    font-size: 12px;
  }

  .selection-info {
    font-size: 11px;
    padding: 4px 8px;
    bottom: 8px;
  }
}
</style>
