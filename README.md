# Bare-IDE Extensions SDK

Build, validate, package, and install custom extensions for **Bare-IDE** without modifying the core IDE codebase.

## Repository Structure

```text
bare-ide-extensions/
├── sdk/                # TypeScript definitions matching BareExtensionMetadata & lifecycle hooks
├── template/           # Starter extension template (manifest, SVG icon, JS entry, CSS)
├── examples/
│   ├── memory-visualizer/     # Visual Flash & SRAM breakdown panel
│   └── serial-packet-helper/  # UART baud & CRC-8/CRC-16 frame calculator
├── extensions/         # Your custom extensions go here (created via `npm run new`)
├── scripts/            # Zero-dependency CLI tools (scaffold, validate, pack, install, test)
└── dist/               # Built extension folders & .barex.zip packages
```

## Quick Start

### 1. Clone this repository
```bash
git clone https://github.com/P-yogesh-19/bare-ide-extensions.git
cd bare-ide-extensions
```

### 2. Create a new extension
```bash
npm run new my-sensor-helper
```
This creates `extensions/my-sensor-helper/` with:
- `bare-extension.json` — extension metadata & permissions
- `icon.svg` — 48×48 extension icon
- `index.js` — `activate()`, `renderPanel()`, and `deactivate()` hooks
- `panel.css` — panel styling

### 3. Validate & Package
```bash
npm run validate
npm run pack
```
Your packaged extension is written to `dist/my-sensor-helper-1.0.0.barex.zip` (alongside the unpacked build in `dist/my-sensor-helper-1.0.0/`).

### 4. Install into Bare-IDE
```bash
npm run install:local
```
Or on Windows, install any `.barex.zip` directly with PowerShell:
```powershell
.\scripts\install-extension.ps1 -PackagePath .\dist\my-sensor-helper-1.0.0.barex.zip
```
Extensions are installed to:
- **Windows:** `%LOCALAPPDATA%\Bare-IDE\extensions\<extension-id>\`
- **Linux / macOS:** `~/.bare-ide/extensions/<extension-id>/`

*(You can override the target directory with `--dir <path>`.)*

## `bare-extension.json` Manifest Reference

Matches Bare-IDE's `BareExtensionMetadata` schema:

| Field | Type | Required | Description |
| :--- | :--- | :---: | :--- |
| `id` | `string` | Yes | Lowercase kebab-case ID (e.g. `my-sensor-helper`) |
| `name` | `string` | Yes | Display name in Bare-IDE Extensions panel |
| `version` | `string` | Yes | SemVer version (`1.0.0`) |
| `publisher` | `string` | Yes | Author or organization name |
| `shortDescription` | `string` | Yes | One-line summary shown in the extension list |
| `description` | `string` | Yes | Full description shown on the About tab |
| `icon` | `string` | Yes | Relative path to `.svg` icon (e.g. `icon.svg`) |
| `entry` | `string` | Yes | Entry JS module (e.g. `index.js`) |
| `styles` | `string` | No | Optional CSS file for the panel (e.g. `panel.css`) |
| `features` | `string[]` | Yes | Bullet points shown under Key Features |
| `supportedBoards` | `string[]` | Yes | Compatible boards (e.g. `["Arduino Uno", "ESP32 Dev Module"]`) |
| `permissions` | `string[]` | Yes | Declared capabilities (e.g. `["Read selected board configuration"]`) |
| `openCommandId` | `string` | No | Optional command ID to open the extension panel |

## Run SDK Self-Test
```bash
npm test
```
Validates the starter template and all included examples, scaffolds a temporary extension, packs `.barex.zip`, and verifies local installation.
