export type ObjectType = 'button' | 'card' | 'text' | 'icon'

export interface DesignObject {
  id: string
  type: ObjectType
  name: string
  x: number
  y: number
  width: number
  height: number
  fillColor: string
  opacity: number
  locked: boolean
  zIndex: number
  text?: string
}

export interface MixedValue<T> {
  isMixed: boolean
  value: T | null
}

export interface SelectionState {
  hasSelection: boolean
  isSingleSelection: boolean
  isMultipleSelection: boolean
  selectedCount: number
}

export interface ObjectProperties {
  type: MixedValue<ObjectType>
  x: MixedValue<number>
  y: MixedValue<number>
  width: MixedValue<number>
  height: MixedValue<number>
  fillColor: MixedValue<string>
  opacity: MixedValue<number>
  locked: MixedValue<boolean>
  zIndex: MixedValue<number>
}

export interface HistoryRecord {
  id: string
  type: 'update' | 'create' | 'delete'
  objects: DesignObject[]
  timestamp: number
}

export interface DistanceInfo {
  horizontal: number | null
  vertical: number | null
  object1Id: string
  object2Id: string
}
