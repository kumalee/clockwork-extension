import { useState, useEffect } from 'react'
import { Tab } from '@headlessui/react'
import { 
  PlusIcon, 
  TrashIcon, 
  UserGroupIcon, 
  MapPinIcon, 
  ClockIcon 
} from '@heroicons/react/24/outline'
import clsx from 'clsx'
import { ConfirmDialog } from './ConfirmDialog'
import {
  getUsers,
  getLocations,
  getHourPresets,
  addUser,
  deleteUser,
  addLocation,
  deleteLocation,
  addHourPreset,
  deleteHourPreset
} from '../storage'
import type { User, Location, HourPreset } from '../types'

export function ConfigTab() {
  const [users, setUsers] = useState<User[]>([])
  const [locations, setLocations] = useState<Location[]>([])
  const [hourPresets, setHourPresets] = useState<HourPreset[]>([])
  
  const [loading, setLoading] = useState(true)
  const [activeConfigTab, setActiveConfigTab] = useState(0)
  
  // Forms
  const [newUsername, setNewUsername] = useState('')
  const [newUserLocation, setNewUserLocation] = useState('')
  const [newLocationName, setNewLocationName] = useState('')
  const [newHourValue, setNewHourValue] = useState('')
  
  // Confirmation dialogs
  const [confirmDialog, setConfirmDialog] = useState<{
    isOpen: boolean
    title: string
    message: string
    onConfirm: () => void
  }>({
    isOpen: false,
    title: '',
    message: '',
    onConfirm: () => {}
  })

  useEffect(() => {
    loadData()
  }, [])

  const loadData = async () => {
    try {
      const [usersData, locationsData, presetsData] = await Promise.all([
        getUsers(),
        getLocations(),
        getHourPresets()
      ])
      
      setUsers(usersData)
      setLocations(locationsData)
      setHourPresets(presetsData)
      
      // Set default location for new user
      if (locationsData.length > 0 && !newUserLocation) {
        setNewUserLocation(locationsData[0].id)
      }
    } catch (error) {
      console.error('Failed to load config data:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleAddUser = async () => {
    if (!newUsername.trim() || !newUserLocation) return
    
    try {
      await addUser({
        username: newUsername.trim(),
        locationId: newUserLocation
      })
      
      setNewUsername('')
      await loadData()
    } catch (error) {
      console.error('Failed to add user:', error)
    }
  }

  const handleDeleteUser = (user: User) => {
    setConfirmDialog({
      isOpen: true,
      title: 'Delete User',
      message: `Are you sure you want to delete user "${user.username}"? This action cannot be undone.`,
      onConfirm: async () => {
        try {
          await deleteUser(user.id)
          await loadData()
        } catch (error) {
          console.error('Failed to delete user:', error)
        } finally {
          setConfirmDialog({ ...confirmDialog, isOpen: false })
        }
      }
    })
  }

  const handleAddLocation = async () => {
    if (!newLocationName.trim()) return
    
    try {
      await addLocation({
        name: newLocationName.trim()
      })
      
      setNewLocationName('')
      await loadData()
    } catch (error) {
      console.error('Failed to add location:', error)
    }
  }

  const handleDeleteLocation = (location: Location) => {
    // Check if location is in use by users
    const usersWithLocation = users.filter(user => user.locationId === location.id)
    
    if (usersWithLocation.length > 0) {
      setConfirmDialog({
        isOpen: true,
        title: 'Cannot Delete Location',
        message: `Location "${location.name}" is used by ${usersWithLocation.length} user(s). Please reassign or delete those users first.`,
        onConfirm: () => {
          setConfirmDialog({ ...confirmDialog, isOpen: false })
        }
      })
      return
    }

    setConfirmDialog({
      isOpen: true,
      title: 'Delete Location',
      message: `Are you sure you want to delete location "${location.name}"? This action cannot be undone.`,
      onConfirm: async () => {
        try {
          await deleteLocation(location.id)
          await loadData()
        } catch (error) {
          console.error('Failed to delete location:', error)
        } finally {
          setConfirmDialog({ ...confirmDialog, isOpen: false })
        }
      }
    })
  }

  const handleAddHourPreset = async () => {
    if (!newHourValue.trim()) return
    
    // Validate format (must end with 'h' and be a number)
    const hourRegex = /^\d+h$/
    if (!hourRegex.test(newHourValue.trim())) {
      alert('Hour value must be in format like "1h", "2h", "8h"')
      return
    }
    
    try {
      const hourNum = parseInt(newHourValue.replace('h', ''))
      await addHourPreset({
        label: `${hourNum} hour${hourNum === 1 ? '' : 's'}`,
        value: newHourValue.trim()
      })
      
      setNewHourValue('')
      await loadData()
    } catch (error) {
      console.error('Failed to add hour preset:', error)
    }
  }

  const handleDeleteHourPreset = (preset: HourPreset) => {
    setConfirmDialog({
      isOpen: true,
      title: 'Delete Hour Preset',
      message: `Are you sure you want to delete "${preset.label}"? This action cannot be undone.`,
      onConfirm: async () => {
        try {
          await deleteHourPreset(preset.id)
          await loadData()
        } catch (error) {
          console.error('Failed to delete hour preset:', error)
        } finally {
          setConfirmDialog({ ...confirmDialog, isOpen: false })
        }
      }
    })
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-32">
        <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-primary"></div>
      </div>
    )
  }

  return (
    <div>
      <Tab.Group selectedIndex={activeConfigTab} onChange={setActiveConfigTab}>
        <Tab.List className="flex space-x-1 rounded-lg bg-gray-100 dark:bg-gray-800 p-1 mb-4">
          <Tab className={({ selected }) =>
            clsx(
              'w-full rounded-md py-2 text-sm font-medium leading-5 transition-all',
              'focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2',
              selected
                ? 'bg-white dark:bg-gray-700 text-primary shadow'
                : 'text-gray-500 dark:text-gray-400 hover:bg-white/[0.12] hover:text-gray-700 dark:hover:text-gray-200'
            )
          }>
            Users
          </Tab>
          <Tab className={({ selected }) =>
            clsx(
              'w-full rounded-md py-2 text-sm font-medium leading-5 transition-all',
              'focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2',
              selected
                ? 'bg-white dark:bg-gray-700 text-primary shadow'
                : 'text-gray-500 dark:text-gray-400 hover:bg-white/[0.12] hover:text-gray-700 dark:hover:text-gray-200'
            )
          }>
            Locations
          </Tab>
          <Tab className={({ selected }) =>
            clsx(
              'w-full rounded-md py-2 text-sm font-medium leading-5 transition-all',
              'focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2',
              selected
                ? 'bg-white dark:bg-gray-700 text-primary shadow'
                : 'text-gray-500 dark:text-gray-400 hover:bg-white/[0.12] hover:text-gray-700 dark:hover:text-gray-200'
            )
          }>
            Hours
          </Tab>
        </Tab.List>

        <Tab.Panels>
          {/* Users Panel */}
          <Tab.Panel className="space-y-4">
            <div className="flex items-center mb-4">
              <UserGroupIcon className="h-5 w-5 text-gray-500 dark:text-gray-400 mr-2" />
              <h3 className="text-sm font-medium text-gray-900 dark:text-white">User Management</h3>
            </div>

            {/* Add User Form */}
            <div className="bg-gray-50 dark:bg-gray-800 p-4 rounded-lg space-y-3">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Username
                </label>
                <input
                  type="text"
                  value={newUsername}
                  onChange={(e) => setNewUsername(e.target.value)}
                  placeholder="Enter username"
                  className="w-full rounded-md border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 px-3 py-2 text-gray-900 dark:text-white focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Location
                </label>
                <select
                  value={newUserLocation}
                  onChange={(e) => setNewUserLocation(e.target.value)}
                  className="w-full rounded-md border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 px-3 py-2 text-gray-900 dark:text-white focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
                >
                  {locations.map((location) => (
                    <option key={location.id} value={location.id}>
                      {location.name}
                    </option>
                  ))}
                </select>
              </div>
              <button
                onClick={handleAddUser}
                disabled={!newUsername.trim() || !newUserLocation}
                className="flex items-center px-3 py-2 bg-primary text-white rounded-md text-sm font-medium hover:bg-primary-dark disabled:bg-gray-300 dark:disabled:bg-gray-600 disabled:cursor-not-allowed transition-colors"
              >
                <PlusIcon className="h-4 w-4 mr-1" />
                Add User
              </button>
            </div>

            {/* Users List */}
            <div className="space-y-2">
              {users.map((user) => {
                const userLocation = locations.find(l => l.id === user.locationId)
                return (
                  <div key={user.id} className="flex items-center justify-between bg-white dark:bg-gray-800 p-3 rounded-lg border border-gray-200 dark:border-gray-700">
                    <div>
                      <div className="font-medium text-gray-900 dark:text-white">{user.username}</div>
                      <div className="text-sm text-gray-500 dark:text-gray-400">
                        {userLocation?.name || 'Unknown location'}
                      </div>
                    </div>
                    <button
                      onClick={() => handleDeleteUser(user)}
                      className="p-1 text-red-600 hover:text-red-800 dark:text-red-400 dark:hover:text-red-300 transition-colors"
                    >
                      <TrashIcon className="h-4 w-4" />
                    </button>
                  </div>
                )
              })}
              
              {users.length === 0 && (
                <div className="text-center py-6 text-gray-500 dark:text-gray-400">
                  No users configured. Add users to enable auto-fill functionality.
                </div>
              )}
            </div>
          </Tab.Panel>

          {/* Locations Panel */}
          <Tab.Panel className="space-y-4">
            <div className="flex items-center mb-4">
              <MapPinIcon className="h-5 w-5 text-gray-500 dark:text-gray-400 mr-2" />
              <h3 className="text-sm font-medium text-gray-900 dark:text-white">Location Management</h3>
            </div>

            {/* Add Location Form */}
            <div className="bg-gray-50 dark:bg-gray-800 p-4 rounded-lg space-y-3">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Location Name
                </label>
                <input
                  type="text"
                  value={newLocationName}
                  onChange={(e) => setNewLocationName(e.target.value)}
                  placeholder="Enter location name"
                  className="w-full rounded-md border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 px-3 py-2 text-gray-900 dark:text-white focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
                />
              </div>
              <button
                onClick={handleAddLocation}
                disabled={!newLocationName.trim()}
                className="flex items-center px-3 py-2 bg-primary text-white rounded-md text-sm font-medium hover:bg-primary-dark disabled:bg-gray-300 dark:disabled:bg-gray-600 disabled:cursor-not-allowed transition-colors"
              >
                <PlusIcon className="h-4 w-4 mr-1" />
                Add Location
              </button>
            </div>

            {/* Locations List */}
            <div className="space-y-2">
              {locations.map((location) => {
                const usersCount = users.filter(u => u.locationId === location.id).length
                const isDefault = ['london', 'shanghai', 'other'].includes(location.id)
                
                return (
                  <div key={location.id} className="flex items-center justify-between bg-white dark:bg-gray-800 p-3 rounded-lg border border-gray-200 dark:border-gray-700">
                    <div>
                      <div className="font-medium text-gray-900 dark:text-white">
                        {location.name}
                        {isDefault && (
                          <span className="ml-2 text-xs bg-gray-200 dark:bg-gray-600 text-gray-700 dark:text-gray-300 px-2 py-1 rounded">
                            Default
                          </span>
                        )}
                      </div>
                      <div className="text-sm text-gray-500 dark:text-gray-400">
                        {usersCount} user{usersCount !== 1 ? 's' : ''}
                      </div>
                    </div>
                    {!isDefault && (
                      <button
                        onClick={() => handleDeleteLocation(location)}
                        className="p-1 text-red-600 hover:text-red-800 dark:text-red-400 dark:hover:text-red-300 transition-colors"
                      >
                        <TrashIcon className="h-4 w-4" />
                      </button>
                    )}
                  </div>
                )
              })}
            </div>
          </Tab.Panel>

          {/* Hours Panel */}
          <Tab.Panel className="space-y-4">
            <div className="flex items-center mb-4">
              <ClockIcon className="h-5 w-5 text-gray-500 dark:text-gray-400 mr-2" />
              <h3 className="text-sm font-medium text-gray-900 dark:text-white">Hour Presets</h3>
            </div>

            {/* Add Hour Preset Form */}
            <div className="bg-gray-50 dark:bg-gray-800 p-4 rounded-lg space-y-3">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Hour Value (e.g., "4h", "12h")
                </label>
                <input
                  type="text"
                  value={newHourValue}
                  onChange={(e) => setNewHourValue(e.target.value)}
                  placeholder="e.g., 4h"
                  className="w-full rounded-md border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 px-3 py-2 text-gray-900 dark:text-white focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
                />
              </div>
              <button
                onClick={handleAddHourPreset}
                disabled={!newHourValue.trim()}
                className="flex items-center px-3 py-2 bg-primary text-white rounded-md text-sm font-medium hover:bg-primary-dark disabled:bg-gray-300 dark:disabled:bg-gray-600 disabled:cursor-not-allowed transition-colors"
              >
                <PlusIcon className="h-4 w-4 mr-1" />
                Add Hour Preset
              </button>
            </div>

            {/* Hour Presets List */}
            <div className="space-y-2">
              {hourPresets.map((preset) => (
                <div key={preset.id} className="flex items-center justify-between bg-white dark:bg-gray-800 p-3 rounded-lg border border-gray-200 dark:border-gray-700">
                  <div>
                    <div className="font-medium text-gray-900 dark:text-white">{preset.label}</div>
                    <div className="text-sm text-gray-500 dark:text-gray-400">{preset.value}</div>
                  </div>
                  <button
                    onClick={() => handleDeleteHourPreset(preset)}
                    disabled={hourPresets.length <= 1}
                    className="p-1 text-red-600 hover:text-red-800 dark:text-red-400 dark:hover:text-red-300 disabled:text-gray-400 disabled:cursor-not-allowed transition-colors"
                  >
                    <TrashIcon className="h-4 w-4" />
                  </button>
                </div>
              ))}
            </div>
          </Tab.Panel>
        </Tab.Panels>
      </Tab.Group>

      <ConfirmDialog
        isOpen={confirmDialog.isOpen}
        title={confirmDialog.title}
        message={confirmDialog.message}
        onConfirm={confirmDialog.onConfirm}
        onCancel={() => setConfirmDialog({ ...confirmDialog, isOpen: false })}
      />
    </div>
  )
}