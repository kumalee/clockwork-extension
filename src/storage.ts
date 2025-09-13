import type { 
  StorageData, 
  User, 
  Location, 
  HourPreset
} from './types'

import { DEFAULT_LOCATIONS, DEFAULT_HOUR_PRESETS } from './types'

// Storage keys
const STORAGE_KEYS = {
  USERS: 'clockwork_users',
  LOCATIONS: 'clockwork_locations', 
  HOUR_PRESETS: 'clockwork_hour_presets',
  LAST_USED: 'clockwork_last_used'
} as const

// Initialize default data if not exists
export const initializeStorage = async (): Promise<void> => {
  try {
    const result = await chrome.storage.local.get([
      STORAGE_KEYS.LOCATIONS,
      STORAGE_KEYS.HOUR_PRESETS,
      STORAGE_KEYS.USERS
    ])

    const updates: Record<string, any> = {}

    if (!result[STORAGE_KEYS.LOCATIONS]) {
      updates[STORAGE_KEYS.LOCATIONS] = DEFAULT_LOCATIONS
    }

    if (!result[STORAGE_KEYS.HOUR_PRESETS]) {
      updates[STORAGE_KEYS.HOUR_PRESETS] = DEFAULT_HOUR_PRESETS
    }

    if (!result[STORAGE_KEYS.USERS]) {
      updates[STORAGE_KEYS.USERS] = []
    }

    if (Object.keys(updates).length > 0) {
      await chrome.storage.local.set(updates)
    }
  } catch (error) {
    console.error('Failed to initialize storage:', error)
    throw error
  }
}

// User management
export const getUsers = async (): Promise<User[]> => {
  try {
    const result = await chrome.storage.local.get(STORAGE_KEYS.USERS)
    return result[STORAGE_KEYS.USERS] || []
  } catch (error) {
    console.error('Failed to get users:', error)
    return []
  }
}

export const addUser = async (user: Omit<User, 'id'>): Promise<User> => {
  try {
    const users = await getUsers()
    const newUser: User = {
      ...user,
      id: `user_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`
    }
    
    const updatedUsers = [...users, newUser]
    await chrome.storage.local.set({ [STORAGE_KEYS.USERS]: updatedUsers })
    
    return newUser
  } catch (error) {
    console.error('Failed to add user:', error)
    throw error
  }
}

export const deleteUser = async (userId: string): Promise<void> => {
  try {
    const users = await getUsers()
    const filteredUsers = users.filter(user => user.id !== userId)
    await chrome.storage.local.set({ [STORAGE_KEYS.USERS]: filteredUsers })
  } catch (error) {
    console.error('Failed to delete user:', error)
    throw error
  }
}

export const updateUser = async (userId: string, updates: Partial<Omit<User, 'id'>>): Promise<void> => {
  try {
    const users = await getUsers()
    const userIndex = users.findIndex(user => user.id === userId)
    
    if (userIndex === -1) {
      throw new Error('User not found')
    }
    
    users[userIndex] = { ...users[userIndex], ...updates }
    await chrome.storage.local.set({ [STORAGE_KEYS.USERS]: users })
  } catch (error) {
    console.error('Failed to update user:', error)
    throw error
  }
}

// Location management
export const getLocations = async (): Promise<Location[]> => {
  try {
    const result = await chrome.storage.local.get(STORAGE_KEYS.LOCATIONS)
    return result[STORAGE_KEYS.LOCATIONS] || DEFAULT_LOCATIONS
  } catch (error) {
    console.error('Failed to get locations:', error)
    return DEFAULT_LOCATIONS
  }
}

export const addLocation = async (location: Omit<Location, 'id'>): Promise<Location> => {
  try {
    const locations = await getLocations()
    const newLocation: Location = {
      ...location,
      id: `location_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`
    }
    
    const updatedLocations = [...locations, newLocation]
    await chrome.storage.local.set({ [STORAGE_KEYS.LOCATIONS]: updatedLocations })
    
    return newLocation
  } catch (error) {
    console.error('Failed to add location:', error)
    throw error
  }
}

export const deleteLocation = async (locationId: string): Promise<void> => {
  try {
    const locations = await getLocations()
    
    // Prevent deletion of default locations
    const defaultLocationIds = DEFAULT_LOCATIONS.map(loc => loc.id)
    if (defaultLocationIds.includes(locationId)) {
      throw new Error('Cannot delete default location')
    }
    
    const filteredLocations = locations.filter(location => location.id !== locationId)
    await chrome.storage.local.set({ [STORAGE_KEYS.LOCATIONS]: filteredLocations })
  } catch (error) {
    console.error('Failed to delete location:', error)
    throw error
  }
}

// Hour presets management
export const getHourPresets = async (): Promise<HourPreset[]> => {
  try {
    const result = await chrome.storage.local.get(STORAGE_KEYS.HOUR_PRESETS)
    return result[STORAGE_KEYS.HOUR_PRESETS] || DEFAULT_HOUR_PRESETS
  } catch (error) {
    console.error('Failed to get hour presets:', error)
    return DEFAULT_HOUR_PRESETS
  }
}

export const addHourPreset = async (preset: Omit<HourPreset, 'id'>): Promise<HourPreset> => {
  try {
    const presets = await getHourPresets()
    const newPreset: HourPreset = {
      ...preset,
      id: `preset_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`
    }
    
    const updatedPresets = [...presets, newPreset].sort((a, b) => {
      // Sort by numeric value for better UX
      const aValue = parseInt(a.value.replace('h', ''))
      const bValue = parseInt(b.value.replace('h', ''))
      return aValue - bValue
    })
    
    await chrome.storage.local.set({ [STORAGE_KEYS.HOUR_PRESETS]: updatedPresets })
    
    return newPreset
  } catch (error) {
    console.error('Failed to add hour preset:', error)
    throw error
  }
}

export const deleteHourPreset = async (presetId: string): Promise<void> => {
  try {
    const presets = await getHourPresets()
    
    // Prevent deletion if it would leave less than 1 preset
    if (presets.length <= 1) {
      throw new Error('Cannot delete the last hour preset')
    }
    
    const filteredPresets = presets.filter(preset => preset.id !== presetId)
    await chrome.storage.local.set({ [STORAGE_KEYS.HOUR_PRESETS]: filteredPresets })
  } catch (error) {
    console.error('Failed to delete hour preset:', error)
    throw error
  }
}

// Last used values for better UX
export const getLastUsed = async () => {
  try {
    const result = await chrome.storage.local.get(STORAGE_KEYS.LAST_USED)
    return result[STORAGE_KEYS.LAST_USED] || {}
  } catch (error) {
    console.error('Failed to get last used:', error)
    return {}
  }
}

export const setLastUsed = async (data: { userId?: string; hours?: string }) => {
  try {
    const current = await getLastUsed()
    const updated = { ...current, ...data }
    await chrome.storage.local.set({ [STORAGE_KEYS.LAST_USED]: updated })
  } catch (error) {
    console.error('Failed to set last used:', error)
  }
}

// Get all storage data (useful for debugging/export)
export const getAllStorageData = async (): Promise<StorageData> => {
  try {
    const [users, locations, hourPresets, lastUsed] = await Promise.all([
      getUsers(),
      getLocations(), 
      getHourPresets(),
      getLastUsed()
    ])
    
    return {
      users,
      locations,
      hourPresets,
      lastUsed
    }
  } catch (error) {
    console.error('Failed to get all storage data:', error)
    throw error
  }
}

// Clear all data (useful for testing/reset)
export const clearAllData = async (): Promise<void> => {
  try {
    await chrome.storage.local.clear()
    await initializeStorage()
  } catch (error) {
    console.error('Failed to clear all data:', error)
    throw error
  }
}