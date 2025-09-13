import { Tab } from '@headlessui/react'
import clsx from 'clsx'
import type { TabProps } from '../types'

interface TabNavigationProps {
  activeTab: 'autofill' | 'config'
  setActiveTab: (tab: 'autofill' | 'config') => void
}

export function TabNavigation({ activeTab, setActiveTab }: TabNavigationProps) {
  return (
    <Tab.Group selectedIndex={activeTab === 'autofill' ? 0 : 1} onChange={(index) => {
      setActiveTab(index === 0 ? 'autofill' : 'config')
    }}>
      <Tab.List className="flex space-x-1 rounded-lg bg-gray-100 dark:bg-gray-800 p-1 mb-4">
        <Tab
          className={({ selected }) =>
            clsx(
              'w-full rounded-md py-2 text-sm font-medium leading-5 transition-all',
              'focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2',
              selected
                ? 'bg-white dark:bg-gray-700 text-primary shadow'
                : 'text-gray-500 dark:text-gray-400 hover:bg-white/[0.12] hover:text-gray-700 dark:hover:text-gray-200'
            )
          }
        >
          Auto Fill
        </Tab>
        <Tab
          className={({ selected }) =>
            clsx(
              'w-full rounded-md py-2 text-sm font-medium leading-5 transition-all',
              'focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2',
              selected
                ? 'bg-white dark:bg-gray-700 text-primary shadow'
                : 'text-gray-500 dark:text-gray-400 hover:bg-white/[0.12] hover:text-gray-700 dark:hover:text-gray-200'
            )
          }
        >
          Config
        </Tab>
      </Tab.List>
    </Tab.Group>
  )
}