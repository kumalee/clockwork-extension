# Clockwork Extension

A Chrome extension for Atlassian JIRA worklog management with auto-fill capabilities and configurable settings.

## Features

- 🚀 **Auto-fill JIRA worklogs**: Automatically populate worklog forms on Atlassian domains
- 👥 **User Management**: Configure multiple users with associated locations
- 📍 **Location Management**: Predefined and custom location support
- ⏱️ **Hour Presets**: Configurable time entries (1h-8h default, with custom options)
- 🎨 **Dark/Light Mode**: Automatic system theme detection
- 🔒 **Secure Storage**: Uses Chrome's local storage API
- 🎯 **Domain Restricted**: Only activates on *.atlassian.net domains

## Technical Stack

- **Framework**: React + TypeScript
- **Styling**: TailwindCSS with dark/light mode support
- **Build Tool**: Plasmo
- **Storage**: Chrome Storage API (local)
- **UI Components**: Headless UI + Heroicons
- **Primary Color**: GitHub green (#2EA44F)

## Installation & Setup

### Development

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd clockwork-extension
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Start development server**
   ```bash
   npm run dev
   ```

4. **Load extension in Chrome**
   - Open Chrome and go to `chrome://extensions/`
   - Enable "Developer mode" in the top right
   - Click "Load unpacked" and select the `build/chrome-mv3-dev` folder

### Production Build

```bash
npm run build
npm run package
```

The packaged extension will be in the `build/chrome-mv3-prod.zip` file.

## Usage

### First-time Setup

1. **Add Users**: Go to Config > Users tab and add users with their associated locations
2. **Configure Locations**: Add custom locations if needed in Config > Locations tab  
3. **Set Hour Presets**: Customize available hour options in Config > Hours tab

### Auto-filling Worklogs

1. Navigate to any JIRA ticket on an Atlassian domain (*.atlassian.net)
2. Click the extension icon to open the popup
3. In the Auto Fill tab:
   - Select a user (location auto-populates)
   - Choose or modify the date
   - Select hours from presets
4. Click "Auto Fill Worklog" to populate the JIRA form

### Configuration

#### Users
- **Add User**: Enter username and select associated location
- **Delete User**: Click trash icon with confirmation dialog
- Users are automatically linked to their specified location

#### Locations  
- **Predefined**: London, Shanghai, Other locations (cannot be deleted)
- **Custom**: Add new locations as needed
- **Delete**: Remove custom locations (prevents deletion if users are assigned)

#### Hours
- **Default Range**: 1h to 8h presets included
- **Custom Hours**: Add custom time values (format: "Xh" like "4h", "12h")
- **Delete**: Remove custom presets (prevents deletion of last remaining preset)

## Storage Schema

The extension uses `chrome.storage.local` with the following structure:

```typescript
interface StorageData {
  users: User[]           // User configurations
  locations: Location[]   // Available locations  
  hourPresets: HourPreset[] // Time preset options
  lastUsed?: {           // Remember last selections
    userId?: string
    hours?: string
  }
}

interface User {
  id: string
  username: string
  locationId: string
}

interface Location {
  id: string
  name: string
}

interface HourPreset {
  id: string
  label: string    // Display name like "4 hours"
  value: string    // Form value like "4h"
}
```

## JIRA Form Integration

The extension targets these form elements for auto-fill:

- **Hours**: `input[name="timeSpent"]`, `input[id="timeSpent"]`
- **Location**: `input[id="location"]`, `input[name="location"]` 
- **Date**: `input[id="worklogDate"]`, `input[name="worklogDate"]`
- **Assignee**: `input[id="assignee"]`, `select[id="assignee"]`

Additional fallback selectors are included for various JIRA versions and configurations.

## Development Guide

### Project Structure

```
clockwork-extension/
├── src/
│   ├── components/          # React UI components
│   │   ├── AutoFillTab.tsx  # Auto-fill form interface
│   │   ├── ConfigTab.tsx    # Configuration management
│   │   ├── TabNavigation.tsx # Tab switching UI
│   │   └── ConfirmDialog.tsx # Confirmation dialogs
│   ├── utils/
│   │   └── theme.ts         # Dark/light mode utilities
│   ├── types.ts             # TypeScript type definitions
│   └── storage.ts           # Chrome storage API wrapper
├── contents/
│   └── clockwork.ts         # Content script for form injection
├── popup.tsx                # Main popup component
├── style.css               # TailwindCSS styles
└── package.json            # Project configuration
```

### Adding New Features

1. **UI Components**: Create in `src/components/` following existing patterns
2. **Storage**: Extend `src/storage.ts` for new data types
3. **Types**: Add interfaces to `src/types.ts`
4. **Content Scripts**: Modify `contents/clockwork.ts` for new injection logic

### Code Quality

- **TypeScript**: Strict typing enforced throughout
- **Error Handling**: Comprehensive try/catch blocks with logging
- **Validation**: Input validation and confirmation dialogs
- **Accessibility**: Proper ARIA labels and keyboard navigation

## Browser Support

- **Chrome**: Full support (Manifest V3)
- **Edge**: Compatible (Chromium-based)
- **Firefox**: Not tested (Manifest V2 differences)

## Security

- **Domain Restriction**: Only activates on *.atlassian.net domains
- **Local Storage**: Data stored locally, never transmitted
- **Minimal Permissions**: Only requests necessary Chrome API access
- **Content Security**: No external resources or eval() usage

## Troubleshooting

### Extension Not Working
1. Verify you're on an Atlassian domain (*.atlassian.net)
2. Check if users are configured in Settings
3. Ensure JIRA worklog form is open and visible

### Form Fields Not Filling
1. Different JIRA versions may use different selectors
2. Check browser console for error messages
3. Verify form elements are visible and editable

### Theme Issues
1. Theme follows system preference automatically
2. Refresh extension if theme appears incorrect
3. Check browser support for `prefers-color-scheme`

## Contributing

1. Fork the repository
2. Create feature branch (`git checkout -b feature/amazing-feature`)
3. Commit changes (`git commit -m 'Add amazing feature'`)
4. Push to branch (`git push origin feature/amazing-feature`) 
5. Open Pull Request

## License

This project is licensed under the MIT License - see the LICENSE file for details.

Run the following:

```bash
pnpm build
# or
npm run build
```

This should create a production bundle for your extension, ready to be zipped and published to the stores.

## Submit to the webstores

The easiest way to deploy your Plasmo extension is to use the built-in [bpp](https://bpp.browser.market) GitHub action. Prior to using this action however, make sure to build your extension and upload the first version to the store to establish the basic credentials. Then, simply follow [this setup instruction](https://docs.plasmo.com/framework/workflows/submit) and you should be on your way for automated submission!
