// Content script for injecting worklog data into JIRA forms
import type { ChromeMessage, WorklogFormData } from '../src/types'

// Helper function to wait for element to appear
function waitForElement(selector: string, timeout = 5000): Promise<Element | null> {
  return new Promise((resolve) => {
    const element = document.querySelector(selector)
    if (element) {
      resolve(element)
      return
    }

    const observer = new MutationObserver(() => {
      const element = document.querySelector(selector)
      if (element) {
        observer.disconnect()
        resolve(element)
      }
    })

    observer.observe(document.body, {
      childList: true,
      subtree: true
    })

    // Timeout after specified time
    setTimeout(() => {
      observer.disconnect()
      resolve(null)
    }, timeout)
  })
}

// Helper function to set input value and trigger events
function setInputValue(element: HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement, value: string) {
  // Set the value
  element.value = value

  // Trigger various events that frameworks might listen to
  const events = ['input', 'change', 'blur', 'keyup', 'keydown']
  events.forEach(eventType => {
    const event = new Event(eventType, { bubbles: true, cancelable: true })
    element.dispatchEvent(event)
  })

  // Also try setting React's internal value if it exists
  const reactKey = Object.keys(element).find(key => key.startsWith('__reactInternalInstance') || key.startsWith('_reactInternalFiber'))
  if (reactKey) {
    const reactElement = (element as any)[reactKey]
    if (reactElement && reactElement.memoizedProps) {
      reactElement.memoizedProps.value = value
      if (reactElement.memoizedProps.onChange) {
        reactElement.memoizedProps.onChange({ target: { value } })
      }
    }
  }
}

// Main function to fill worklog form
async function fillWorklogForm(data: WorklogFormData): Promise<boolean> {
  try {
    console.log('Filling worklog form with data:', data)

    // Wait for worklog modal to be open or look for form fields
    const selectors = [
      // JIRA worklog form field selectors based on the specified IDs and names
      'input[name="timeSpent"]',
      'input[id="timeSpent"]', 
      'select[name="timeSpent"]',
      'input[id="location"]',
      'input[name="location"]',
      'input[id="worklogDate"]',
      'input[name="worklogDate"]',
      'input[id="assignee"]',
      'select[id="assignee"]',
      'input[name="assignee"]',
      
      // Alternative selectors for different JIRA versions
      '[data-testid="timeSpent"]',
      '[data-testid="location"]', 
      '[data-testid="worklogDate"]',
      '[data-testid="assignee"]',
      
      // Common JIRA class patterns
      '.worklog-time-spent input',
      '.worklog-location input',
      '.worklog-date input',
      '.worklog-assignee input, .worklog-assignee select'
    ]

    // Try to find and fill each field
    const fieldMappings = [
      { 
        data: data.timeSpent, 
        selectors: [
          'input[name="timeSpent"]',
          'input[id="timeSpent"]',
          'select[name="timeSpent"]',
          '[data-testid="timeSpent"]',
          '.worklog-time-spent input',
          'input[placeholder*="time"], input[placeholder*="Time"], input[placeholder*="hours"], input[placeholder*="Hours"]'
        ]
      },
      {
        data: data.location,
        selectors: [
          'input[id="location"]',
          'input[name="location"]',
          '[data-testid="location"]',
          '.worklog-location input',
          'input[placeholder*="location"], input[placeholder*="Location"]'
        ]
      },
      {
        data: data.worklogDate,
        selectors: [
          'input[id="worklogDate"]',
          'input[name="worklogDate"]',
          '[data-testid="worklogDate"]',
          '.worklog-date input',
          'input[type="date"]',
          'input[placeholder*="date"], input[placeholder*="Date"]'
        ]
      },
      {
        data: data.assignee,
        selectors: [
          'input[id="assignee"]',
          'select[id="assignee"]',
          'input[name="assignee"]',
          '[data-testid="assignee"]',
          '.worklog-assignee input',
          '.worklog-assignee select',
          'input[placeholder*="assignee"], input[placeholder*="Assignee"], input[placeholder*="user"], input[placeholder*="User"]'
        ]
      }
    ]

    let filledFields = 0

    for (const field of fieldMappings) {
      for (const selector of field.selectors) {
        try {
          const element = await waitForElement(selector, 2000) as HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement
          
          if (element && element.offsetParent !== null) { // Check if element is visible
            setInputValue(element, field.data)
            filledFields++
            console.log(`Filled field ${selector} with value: ${field.data}`)
            break // Move to next field once we've filled this one
          }
        } catch (error) {
          console.warn(`Failed to fill field ${selector}:`, error)
        }
      }
    }

    if (filledFields > 0) {
      console.log(`Successfully filled ${filledFields} worklog fields`)
      
      // Show success notification
      showNotification('Worklog fields filled successfully!', 'success')
      return true
    } else {
      console.warn('No worklog fields found to fill')
      showNotification('No worklog fields found. Make sure the worklog form is open.', 'warning')
      return false
    }

  } catch (error) {
    console.error('Error filling worklog form:', error)
    showNotification('Error filling worklog form', 'error')
    return false
  }
}

// Show notification to user
function showNotification(message: string, type: 'success' | 'warning' | 'error') {
  // Create notification element
  const notification = document.createElement('div')
  notification.style.cssText = `
    position: fixed;
    top: 20px;
    right: 20px;
    z-index: 10000;
    padding: 12px 16px;
    border-radius: 8px;
    color: white;
    font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
    font-size: 14px;
    font-weight: 500;
    box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
    max-width: 300px;
    word-wrap: break-word;
    transition: all 0.3s ease;
  `
  
  // Set color based on type
  switch (type) {
    case 'success':
      notification.style.backgroundColor = '#2EA44F'
      break
    case 'warning':
      notification.style.backgroundColor = '#FB8500'
      break
    case 'error':
      notification.style.backgroundColor = '#DA1E37'
      break
  }
  
  notification.textContent = message
  document.body.appendChild(notification)
  
  // Remove after 4 seconds
  setTimeout(() => {
    notification.style.opacity = '0'
    notification.style.transform = 'translateY(-10px)'
    setTimeout(() => {
      if (notification.parentNode) {
        notification.parentNode.removeChild(notification)
      }
    }, 300)
  }, 4000)
}

// Listen for messages from popup
chrome.runtime.onMessage.addListener((message: ChromeMessage, sender, sendResponse) => {
  console.log('Content script received message:', message)
  
  switch (message.type) {
    case 'FILL_WORKLOG':
      if (message.data) {
        fillWorklogForm(message.data as WorklogFormData).then(success => {
          sendResponse({ success })
        })
        return true // Keep message channel open for async response
      }
      break
      
    case 'CHECK_DOMAIN':
      const isAtlassian = window.location.hostname.includes('.atlassian.net')
      sendResponse({ isAtlassian })
      break
      
    case 'GET_TAB_INFO':
      sendResponse({ 
        url: window.location.href,
        hostname: window.location.hostname,
        isAtlassian: window.location.hostname.includes('.atlassian.net')
      })
      break
  }
  
  return false
})

// Initialize content script
console.log('Clockwork Extension content script loaded on:', window.location.hostname)