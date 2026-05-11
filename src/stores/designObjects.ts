import { defineStore } from 'pinia'
import type { 
  DesignObject, 
  ObjectType, 
  MixedValue, 
  SelectionState, 
  ObjectProperties, 
  HistoryRecord,
  DistanceInfo 
} from '../types'
import { computed, ref, watch } from 'vue'

const STORAGE_KEY = 'design-object-inspector-objects'
const HISTORY_KEY = 'design-object-inspector-history'

function generateId(): string {
  return `obj-${Date.now()}-${Math.random().toString(36).substring(2, 9)}`
}

const defaultMockObjects: DesignObject[] = [
  {
    id: 'obj-button-1',
    type: 'button',
    name: '主按钮',
    x: 100,
    y: 100,
    width: 120,
    height: 40,
    fillColor: '#3b82f6',
    opacity: 1,
    locked: false,
    zIndex: 1,
    text: 'Click Me'
  },
  {
    id: 'obj-card-1',
    type: 'card',
    name: '用户卡片',
    x: 300,
    y: 80,
    width: 250,
    height: 180,
    fillColor: '#ffffff',
    opacity: 1,
    locked: false,
    zIndex: 2
  },
  {
    id: 'obj-text-1',
    type: 'text',
    name: '标题文本',
    x: 150,
    y: 200,
    width: 200,
    height: 30,
    fillColor: '#1f2937',
    opacity: 1,
    locked: false,
    zIndex: 3,
    text: '欢迎使用'
  },
  {
    id: 'obj-icon-1',
    type: 'icon',
    name: '设置图标',
    x: 500,
    y: 150,
    width: 48,
    height: 48,
    fillColor: '#6b7280',
    opacity: 1,
    locked: false,
    zIndex: 4
  },
  {
    id: 'obj-button-2',
    type: 'button',
    name: '次要按钮',
    x: 100,
    y: 300,
    width: 100,
    height: 36,
    fillColor: '#10b981',
    opacity: 0.9,
    locked: false,
    zIndex: 5,
    text: 'Submit'
  }
]

export const useDesignObjectsStore = defineStore('designObjects', () => {
  const objects = ref<DesignObject[]>(loadFromStorage())
  const selectedIds = ref<string[]>([])
  const history = ref<HistoryRecord[]>(loadHistoryFromStorage())
  const maxHistoryCount = 50

  function loadFromStorage(): DesignObject[] {
    try {
      const stored = localStorage.getItem(STORAGE_KEY)
      if (stored) {
        return JSON.parse(stored)
      }
    } catch (e) {
      console.error('Failed to load from localStorage:', e)
    }
    return [...defaultMockObjects]
  }

  function loadHistoryFromStorage(): HistoryRecord[] {
    try {
      const stored = localStorage.getItem(HISTORY_KEY)
      if (stored) {
        return JSON.parse(stored)
      }
    } catch (e) {
      console.error('Failed to load history from localStorage:', e)
    }
    return []
  }

  function saveToStorage() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(objects.value))
    } catch (e) {
      console.error('Failed to save to localStorage:', e)
    }
  }

  function saveHistoryToStorage() {
    try {
      localStorage.setItem(HISTORY_KEY, JSON.stringify(history.value))
    } catch (e) {
      console.error('Failed to save history to localStorage:', e)
    }
  }

  watch(objects, saveToStorage, { deep: true })
  watch(history, saveHistoryToStorage, { deep: true })

  const sortedObjects = computed(() => {
    return [...objects.value].sort((a, b) => a.zIndex - b.zIndex)
  })

  const selectedObjects = computed(() => {
    return objects.value.filter(obj => selectedIds.value.includes(obj.id))
  })

  const selectionState = computed<SelectionState>(() => {
    const count = selectedIds.value.length
    return {
      hasSelection: count > 0,
      isSingleSelection: count === 1,
      isMultipleSelection: count > 1,
      selectedCount: count
    }
  })

  const hasLockedSelection = computed(() => {
    return selectedObjects.value.some(obj => obj.locked)
  })

  const hasUnlockedSelection = computed(() => {
    return selectedObjects.value.some(obj => !obj.locked)
  })

  const mixedProperties = computed<ObjectProperties>(() => {
    const selected = selectedObjects.value
    if (selected.length === 0) {
      return {
        type: { isMixed: false, value: null },
        x: { isMixed: false, value: null },
        y: { isMixed: false, value: null },
        width: { isMixed: false, value: null },
        height: { isMixed: false, value: null },
        fillColor: { isMixed: false, value: null },
        opacity: { isMixed: false, value: null },
        locked: { isMixed: false, value: null },
        zIndex: { isMixed: false, value: null }
      }
    }

    function getMixedValue<T>(key: keyof DesignObject): MixedValue<T> {
      const values = selected.map(obj => obj[key] as T)
      const allSame = values.every((val, _, arr) => val === arr[0])
      return {
        isMixed: !allSame,
        value: allSame ? values[0] : null
      }
    }

    return {
      type: getMixedValue('type'),
      x: getMixedValue('x'),
      y: getMixedValue('y'),
      width: getMixedValue('width'),
      height: getMixedValue('height'),
      fillColor: getMixedValue('fillColor'),
      opacity: getMixedValue('opacity'),
      locked: getMixedValue('locked'),
      zIndex: getMixedValue('zIndex')
    }
  })

  const distanceInfo = computed<DistanceInfo | null>(() => {
    if (selectedObjects.value.length !== 2) {
      return null
    }

    const [obj1, obj2] = selectedObjects.value
    
    const obj1Right = obj1.x + obj1.width
    const obj1Bottom = obj1.y + obj1.height
    const obj2Right = obj2.x + obj2.width
    const obj2Bottom = obj2.y + obj2.height

    let horizontal: number | null = null
    let vertical: number | null = null

    if (obj1.x >= obj2Right) {
      horizontal = obj1.x - obj2Right
    } else if (obj2.x >= obj1Right) {
      horizontal = obj2.x - obj1Right
    }

    if (obj1.y >= obj2Bottom) {
      vertical = obj1.y - obj2Bottom
    } else if (obj2.y >= obj1Bottom) {
      vertical = obj2.y - obj1Bottom
    }

    if (obj1.x < obj2.x + obj2.width && obj2.x < obj1.x + obj1.width) {
      if (obj1.y < obj2.y) {
        vertical = obj2.y - (obj1.y + obj1.height)
      } else {
        vertical = obj1.y - (obj2.y + obj2.height)
      }
    }

    if (obj1.y < obj2.y + obj2.height && obj2.y < obj1.y + obj1.height) {
      if (obj1.x < obj2.x) {
        horizontal = obj2.x - (obj1.x + obj1.width)
      } else {
        horizontal = obj1.x - (obj2.x + obj2.width)
      }
    }

    return {
      horizontal: horizontal ?? null,
      vertical: vertical ?? null,
      object1Id: obj1.id,
      object2Id: obj2.id
    }
  })

  function saveHistory() {
    const record: HistoryRecord = {
      id: generateId(),
      type: 'update',
      objects: JSON.parse(JSON.stringify(selectedObjects.value)),
      timestamp: Date.now()
    }
    
    history.value.push(record)
    
    if (history.value.length > maxHistoryCount) {
      history.value = history.value.slice(-maxHistoryCount)
    }
  }

  function toggleSelection(id: string, event?: Event) {
    const obj = objects.value.find(o => o.id === id)
    if (!obj) return

    const isMultiSelect = event && 'ctrlKey' in event && (event as KeyboardEvent & { ctrlKey: boolean }).ctrlKey
    
    if (isMultiSelect) {
      if (selectedIds.value.includes(id)) {
        selectedIds.value = selectedIds.value.filter(i => i !== id)
      } else {
        selectedIds.value.push(id)
      }
    } else {
      if (selectedIds.value.length === 1 && selectedIds.value[0] === id) {
        if (!obj.locked) {
          selectedIds.value = []
        }
      } else {
        selectedIds.value = [id]
      }
    }
  }

  function selectMultiple(ids: string[]) {
    selectedIds.value = ids
  }

  function clearSelection() {
    selectedIds.value = []
  }

  function updateObjectProperty(id: string, property: keyof DesignObject, value: unknown) {
    const obj = objects.value.find(o => o.id === id)
    if (!obj || obj.locked) return

    saveHistory()
    obj[property as keyof DesignObject] = value as never
  }

  function updateSelectedObjectsProperty(property: keyof DesignObject, value: unknown) {
    const unlockedSelected = selectedObjects.value.filter(obj => !obj.locked)
    if (unlockedSelected.length === 0) return

    saveHistory()
    unlockedSelected.forEach(obj => {
      obj[property as keyof DesignObject] = value as never
    })
  }

  function copySelectedObjects(): DesignObject[] {
    const copied: DesignObject[] = []
    const offset = 20
    
    selectedObjects.value.forEach(obj => {
      const newObj: DesignObject = {
        ...JSON.parse(JSON.stringify(obj)),
        id: generateId(),
        name: `${obj.name} (副本)`,
        x: obj.x + offset,
        y: obj.y + offset,
        zIndex: Math.max(...objects.value.map(o => o.zIndex)) + 1
      }
      objects.value.push(newObj)
      copied.push(newObj)
    })
    
    saveHistory()
    selectedIds.value = copied.map(obj => obj.id)
    return copied
  }

  function toggleLockSelected() {
    selectedObjects.value.forEach(obj => {
      obj.locked = !obj.locked
    })
  }

  function lockSelected() {
    selectedObjects.value.forEach(obj => {
      obj.locked = true
    })
  }

  function unlockSelected() {
    selectedObjects.value.forEach(obj => {
      obj.locked = false
    })
  }

  function undoLastAction() {
    if (history.value.length === 0) return

    const lastRecord = history.value.pop()!
    
    lastRecord.objects.forEach(historyObj => {
      const existingObj = objects.value.find(o => o.id === historyObj.id)
      if (existingObj) {
        Object.assign(existingObj, historyObj)
      }
    })
  }

  function canUndo(): boolean {
    return history.value.length > 0
  }

  function deleteSelectedObjects() {
    const unlockedSelected = selectedObjects.value.filter(obj => !obj.locked)
    if (unlockedSelected.length === 0) return

    saveHistory()
    objects.value = objects.value.filter(obj => !unlockedSelected.some(so => so.id === obj.id))
    selectedIds.value = selectedIds.value.filter(id => !unlockedSelected.some(so => so.id === id))
  }

  function bringToFront() {
    const unlockedSelected = selectedObjects.value.filter(obj => !obj.locked)
    if (unlockedSelected.length === 0) return

    const maxZ = Math.max(...objects.value.map(o => o.zIndex))
    unlockedSelected.forEach((obj, index) => {
      obj.zIndex = maxZ + index + 1
    })
  }

  function sendToBack() {
    const unlockedSelected = selectedObjects.value.filter(obj => !obj.locked)
    if (unlockedSelected.length === 0) return

    const minZ = Math.min(...objects.value.map(o => o.zIndex))
    unlockedSelected.forEach((obj, index) => {
      obj.zIndex = minZ - unlockedSelected.length + index
    })
  }

  function getObjectById(id: string): DesignObject | undefined {
    return objects.value.find(o => o.id === id)
  }

  return {
    objects,
    sortedObjects,
    selectedIds,
    selectedObjects,
    selectionState,
    mixedProperties,
    distanceInfo,
    hasLockedSelection,
    hasUnlockedSelection,
    history,
    toggleSelection,
    selectMultiple,
    clearSelection,
    updateObjectProperty,
    updateSelectedObjectsProperty,
    copySelectedObjects,
    toggleLockSelected,
    lockSelected,
    unlockSelected,
    undoLastAction,
    canUndo,
    deleteSelectedObjects,
    bringToFront,
    sendToBack,
    getObjectById
  }
})
