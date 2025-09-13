import { useState, useEffect } from "react"
import "./style.css"
import { TabNavigation } from "./src/components/TabNavigation"
import { AutoFillTab } from "./src/components/AutoFillTab"
import { ConfigTab } from "./src/components/ConfigTab" 
import { initializeStorage } from "./src/storage"
import { useTheme } from "./src/utils/theme"

function IndexPopup() {
  const [activeTab, setActiveTab] = useState<'autofill' | 'config'>('autofill')
  const [isAtlassian, setIsAtlassian] = useState(false)
  const [loading, setLoading] = useState(true)
  
  // Initialize theme support
  const theme = useTheme()

  useEffect(() => {
    const init = async () => {
      try {
        // Initialize storage with default data
        await initializeStorage()
        
        // Check if current tab is on Atlassian domain
        const tabs = await chrome.tabs.query({ active: true, currentWindow: true })
        const currentTab = tabs[0]
        
        if (currentTab?.url) {
          const isAtlassianDomain = currentTab.url.includes('.atlassian.net')
          setIsAtlassian(isAtlassianDomain)
        }
      } catch (error) {
        console.error('Failed to initialize popup:', error)
      } finally {
        setLoading(false)
      }
    }

    init()
  }, [])

  if (loading) {
    return (
      <div className="w-96 p-4 bg-white dark:bg-gray-900 text-gray-900 dark:text-white">
        <div className="flex items-center justify-center h-32">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
        </div>
      </div>
    )
  }

  return (
    <div className="w-96 p-4 bg-white dark:bg-gray-900 text-gray-900 dark:text-white">
      <div className="flex items-center mb-4">
        <h1 className="text-lg font-semibold text-gray-900 dark:text-white">
          Clockwork Extension
        </h1>
      </div>

      {!isAtlassian && (
        <div className="mb-4 p-3 bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-800 rounded-md">
          <p className="text-sm text-yellow-800 dark:text-yellow-200">
            This extension only works on Atlassian (*.atlassian.net) domains.
          </p>
        </div>
      )}

      <TabNavigation activeTab={activeTab} setActiveTab={setActiveTab} />

      <div className="min-h-[300px]">
        {activeTab === 'autofill' ? (
          <AutoFillTab isAtlassian={isAtlassian} />
        ) : (
          <ConfigTab />
        )}
      </div>
    </div>
  )
}

export default IndexPopup
