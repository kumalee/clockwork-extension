import { useState, useEffect } from 'react'
import { ChevronDownIcon, ClockIcon } from '@heroicons/react/24/outline'
import { Listbox, Transition } from '@headlessui/react'
import { Fragment } from 'react'
import clsx from 'clsx'
import { 
  getUsers, 
  getLocations, 
  getHourPresets, 
  getLastUsed, 
  setLastUsed 
} from '../storage'
import type { User, Location, HourPreset, WorklogFormData } from '../types'

interface AutoFillTabProps {
  isAtlassian: boolean
}

export function AutoFillTab({ isAtlassian }: AutoFillTabProps) {
  const [users, setUsers] = useState<User[]>([])
  const [locations, setLocations] = useState<Location[]>([])
  const [hourPresets, setHourPresets] = useState<HourPreset[]>([])
  
  const [selectedUser, setSelectedUser] = useState<User | null>(null)
  const [selectedLocation, setSelectedLocation] = useState<Location | null>(null)
  const [selectedHours, setSelectedHours] = useState<HourPreset | null>(null)
  const [selectedDate, setSelectedDate] = useState<string>('')
  
  const [loading, setLoading] = useState(true)
  const [filling, setFilling] = useState(false)

  // Initialize data and set defaults
  useEffect(() => {
    const loadData = async () => {
      try {
        const [usersData, locationsData, presetsData, lastUsedData] = await Promise.all([
          getUsers(),
          getLocations(),
          getHourPresets(),
          getLastUsed()
        ])
        
        setUsers(usersData)
        setLocations(locationsData)
        setHourPresets(presetsData)
        
        // Set default date to today
        const today = new Date().toISOString().split('T')[0]
        setSelectedDate(today)
        
        // Restore last used values
        if (lastUsedData.userId) {
          const lastUser = usersData.find(u => u.id === lastUsedData.userId)
          if (lastUser) {
            setSelectedUser(lastUser)
            // Auto-select location based on user
            const userLocation = locationsData.find(l => l.id === lastUser.locationId)
            if (userLocation) {
              setSelectedLocation(userLocation)
            }
          }
        }
        
        if (lastUsedData.hours) {
          const lastHours = presetsData.find(p => p.value === lastUsedData.hours)
          if (lastHours) {
            setSelectedHours(lastHours)
          }
        } else {
          // Default to 8h if available
          const defaultHours = presetsData.find(p => p.value === '8h')
          if (defaultHours) {
            setSelectedHours(defaultHours)
          }
        }
      } catch (error) {
        console.error('Failed to load AutoFill data:', error)
      } finally {
        setLoading(false)
      }
    }

    loadData()
  }, [])

  // Update location when user changes
  useEffect(() => {
    if (selectedUser && locations.length > 0) {
      const userLocation = locations.find(l => l.id === selectedUser.locationId)
      if (userLocation) {
        setSelectedLocation(userLocation)
      }
    }
  }, [selectedUser, locations])

  const handleAutoFill = async () => {
    if (!selectedUser || !selectedLocation || !selectedHours || !selectedDate) {
      return
    }

    setFilling(true)
    
    try {
      // Save last used values
      await setLastUsed({
        userId: selectedUser.id,
        hours: selectedHours.value
      })

      // Prepare data for content script
      const formData: WorklogFormData = {
        assignee: selectedUser.username,
        location: selectedLocation.name,
        timeSpent: selectedHours.value,
        worklogDate: selectedDate
      }

      // Send message to content script
      const tabs = await chrome.tabs.query({ active: true, currentWindow: true })
      const currentTab = tabs[0]
      
      if (currentTab?.id) {
        await chrome.tabs.sendMessage(currentTab.id, {
          type: 'FILL_WORKLOG',
          data: formData
        })
      }
      
      // Close popup after successful fill
      window.close()
    } catch (error) {
      console.error('Failed to auto-fill worklog:', error)
    } finally {
      setFilling(false)
    }
  }

  const canAutoFill = selectedUser && selectedLocation && selectedHours && selectedDate && isAtlassian

  if (loading) {
    return (
      <div className="flex items-center justify-center h-32">
        <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-primary"></div>
      </div>
    )
  }

  if (users.length === 0) {
    return (
      <div className="text-center py-8">
        <ClockIcon className="mx-auto h-12 w-12 text-gray-400 dark:text-gray-500" />
        <h3 className="mt-2 text-sm font-medium text-gray-900 dark:text-white">
          No users configured
        </h3>
        <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
          Add users in the Config tab to enable auto-fill functionality.
        </p>
      </div>
    )
  }

  return (
    <div className="space-y-4">
      {/* User Selection */}
      <div>
        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
          User
        </label>
        <Listbox value={selectedUser} onChange={setSelectedUser}>
          <div className="relative">
            <Listbox.Button className="relative w-full cursor-pointer rounded-md bg-white dark:bg-gray-800 py-2 pl-3 pr-10 text-left border border-gray-300 dark:border-gray-600 focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary">
              <span className="block truncate">
                {selectedUser ? selectedUser.username : 'Select a user'}
              </span>
              <span className="pointer-events-none absolute inset-y-0 right-0 flex items-center pr-2">
                <ChevronDownIcon className="h-4 w-4 text-gray-400" aria-hidden="true" />
              </span>
            </Listbox.Button>
            <Transition
              as={Fragment}
              leave="transition ease-in duration-100"
              leaveFrom="opacity-100"
              leaveTo="opacity-0"
            >
              <Listbox.Options className="absolute z-10 mt-1 max-h-60 w-full overflow-auto rounded-md bg-white dark:bg-gray-800 py-1 shadow-lg ring-1 ring-black ring-opacity-5 focus:outline-none">
                {users.map((user) => (
                  <Listbox.Option
                    key={user.id}
                    className={({ active }) =>
                      clsx(
                        'relative cursor-pointer select-none py-2 pl-3 pr-9',
                        active ? 'bg-primary text-white' : 'text-gray-900 dark:text-white'
                      )
                    }
                    value={user}
                  >
                    {({ selected }) => (
                      <span className={clsx('block truncate', selected ? 'font-medium' : 'font-normal')}>
                        {user.username}
                      </span>
                    )}
                  </Listbox.Option>
                ))}
              </Listbox.Options>
            </Transition>
          </div>
        </Listbox>
      </div>

      {/* Location (Read-only) */}
      <div>
        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
          Location
        </label>
        <input
          type="text"
          readOnly
          value={selectedLocation?.name || ''}
          className="w-full rounded-md border border-gray-300 dark:border-gray-600 bg-gray-50 dark:bg-gray-700 px-3 py-2 text-gray-900 dark:text-white cursor-not-allowed"
          placeholder="Location will auto-populate"
        />
      </div>

      {/* Date */}
      <div>
        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
          Date
        </label>
        <input
          type="date"
          value={selectedDate}
          onChange={(e) => setSelectedDate(e.target.value)}
          className="w-full rounded-md border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 px-3 py-2 text-gray-900 dark:text-white focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
        />
      </div>

      {/* Hours */}
      <div>
        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
          Hours
        </label>
        <Listbox value={selectedHours} onChange={setSelectedHours}>
          <div className="relative">
            <Listbox.Button className="relative w-full cursor-pointer rounded-md bg-white dark:bg-gray-800 py-2 pl-3 pr-10 text-left border border-gray-300 dark:border-gray-600 focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary">
              <span className="block truncate">
                {selectedHours ? selectedHours.label : 'Select hours'}
              </span>
              <span className="pointer-events-none absolute inset-y-0 right-0 flex items-center pr-2">
                <ChevronDownIcon className="h-4 w-4 text-gray-400" aria-hidden="true" />
              </span>
            </Listbox.Button>
            <Transition
              as={Fragment}
              leave="transition ease-in duration-100"
              leaveFrom="opacity-100"
              leaveTo="opacity-0"
            >
              <Listbox.Options className="absolute z-10 mt-1 max-h-60 w-full overflow-auto rounded-md bg-white dark:bg-gray-800 py-1 shadow-lg ring-1 ring-black ring-opacity-5 focus:outline-none">
                {hourPresets.map((preset) => (
                  <Listbox.Option
                    key={preset.id}
                    className={({ active }) =>
                      clsx(
                        'relative cursor-pointer select-none py-2 pl-3 pr-9',
                        active ? 'bg-primary text-white' : 'text-gray-900 dark:text-white'
                      )
                    }
                    value={preset}
                  >
                    {({ selected }) => (
                      <span className={clsx('block truncate', selected ? 'font-medium' : 'font-normal')}>
                        {preset.label}
                      </span>
                    )}
                  </Listbox.Option>
                ))}
              </Listbox.Options>
            </Transition>
          </div>
        </Listbox>
      </div>

      {/* Auto Fill Button */}
      <button
        onClick={handleAutoFill}
        disabled={!canAutoFill || filling}
        className={clsx(
          'w-full rounded-md px-4 py-2 text-sm font-medium transition-colors',
          'focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary',
          canAutoFill && !filling
            ? 'bg-primary hover:bg-primary-dark text-white'
            : 'bg-gray-300 dark:bg-gray-600 text-gray-500 dark:text-gray-400 cursor-not-allowed'
        )}
      >
        {filling ? (
          <div className="flex items-center justify-center">
            <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
            Filling...
          </div>
        ) : (
          'Auto Fill Worklog'
        )}
      </button>

      {!isAtlassian && (
        <p className="text-sm text-yellow-600 dark:text-yellow-400 text-center">
          Navigate to an Atlassian domain to enable auto-fill
        </p>
      )}
    </div>
  )
}