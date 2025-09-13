// Core data types for the Clockwork extension

export interface User {
  id: string
  username: string
  locationId: string
}

export interface Location {
  id: string
  name: string
}

export interface HourPreset {
  id: string
  label: string
  value: string // e.g., "1h", "2h", "8h"
}

export interface AutoFillData {
  userId: string
  locationId: string
  date: string
  hours: string
}

export interface StorageData {
  users: User[]
  locations: Location[]
  hourPresets: HourPreset[]
  lastUsed?: {
    userId?: string
    hours?: string
  }
}

export interface WorklogFormData {
  assignee: string
  location: string
  timeSpent: string
  worklogDate: string
}

// Chrome extension specific types
export interface Tab {
  url?: string
  id?: number
}

export interface ChromeMessage {
  type: 'FILL_WORKLOG' | 'CHECK_DOMAIN' | 'GET_TAB_INFO'
  data?: WorklogFormData | any
}

// UI component props
export interface TabProps {
  activeTab: 'autofill' | 'config'
  setActiveTab: (tab: 'autofill' | 'config') => void
}

export interface ConfirmDialogProps {
  isOpen: boolean
  title: string
  message: string
  onConfirm: () => void
  onCancel: () => void
}

// Default data
export const DEFAULT_LOCATIONS: Location[] = [
  { id: 'london', name: 'London' },
  { id: 'shanghai', name: 'Shanghai' },
  { id: 'other', name: 'Other locations' }
]

export const DEFAULT_HOUR_PRESETS: HourPreset[] = [
  { id: '1h', label: '1 hour', value: '1h' },
  { id: '2h', label: '2 hours', value: '2h' },
  { id: '3h', label: '3 hours', value: '3h' },
  { id: '4h', label: '4 hours', value: '4h' },
  { id: '5h', label: '5 hours', value: '5h' },
  { id: '6h', label: '6 hours', value: '6h' },
  { id: '7h', label: '7 hours', value: '7h' },
  { id: '8h', label: '8 hours', value: '8h' }
]