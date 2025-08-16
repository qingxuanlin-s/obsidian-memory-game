# Obsidian Attention Training Plugin

An attention training plugin designed for [Obsidian](https://obsidian.md), featuring multiple cognitive training games to help users improve attention span, reaction speed, and cognitive flexibility.

**Language**: [中文](README.md) | **English**

## Supported Training Games

### 1. Schulte Table

The Schulte Table is a classic attention training tool invented by German psychologist Walter Schulte. Trainees need to find and click items in a grid according to a specific sequence (usually ascending order for numbers or alphabetical order for letters).

**Training Benefits:**
- Improve reading speed
- Enhance attention span
- Expand visual field
- Reduce regression during reading

**Features:**
- Multiple table sizes: 3×3, 4×4, 5×5, 6×6, 7×7
- Multiple content types: numbers, letters, Chinese characters
- Customizable time limits
- Real-time timer display
- Training record statistics

### 2. Color Word Game

The Color Word Game is a cognitive training tool based on the Stroop Effect. The game displays color names, but the text color may not match its meaning. Trainees need to select the correct word according to instructions.

**Training Benefits:**
- Improve cognitive flexibility
- Enhance inhibitory control
- Improve selective attention
- Exercise reaction speed

**Features:**
- Support for Chinese and English languages
- Adjustable grid size: 2-6 rows, 2-6 columns
- Randomly generated question types (text color/text content)
- Smart error hints
- Training performance records

## How to Use

### Method 1: Sidebar Training View

1. Use the command palette (Ctrl/Cmd + P) and search for "Open Attention Training View"
2. Select game type in the sidebar
3. Adjust game parameters
4. Click "Start Training" button to begin practice

### Method 2: Embed Training in Notes

1. Use the command palette and search for "Insert Schulte Table"
2. Or manually insert a code block:

```
```schulte-table
size: 5
type: numbers
timeLimit: 60
```
```

#### Code Block Parameters

- `size`: Table size, options: 3, 4, 5, 6, 7 (representing 3×3, 4×4, etc.)
- `type`: Table content type
  - `numbers`: Numbers
  - `letters`: Letters
  - `chinese`: Chinese characters
- `timeLimit`: Time limit (seconds), set to 0 for unlimited time

## Plugin Settings

Find the "Attention Training Settings" tab in Obsidian settings to configure:

### General Settings
- Default game type (Schulte Table/Color Word)
- Default time limit
- Show timer toggle

### Schulte Table Settings
- Default table size
- Default content type

### Color Word Game Settings
- Default rows and columns

## Training Recommendations

### Schulte Table Training
- Recommended daily practice: 5-10 minutes
- Start with small sizes (3×3), gradually increase difficulty
- Stay relaxed, avoid eye strain
- Use peripheral vision for scanning rather than searching item by item
- Record training times to observe progress

### Color Word Training
- 5-15 minutes per training session
- Pay attention to the difference between "text color" and "text content"
- Don't rush when errors occur, read hints carefully
- Gradually improve reaction speed while ensuring accuracy

## Training Records

The plugin automatically records your training performance, including:
- Completion time
- Training date
- Game type and parameters
- Display of recent 5 training records

All records are saved in browser local storage to ensure privacy and security.

## License

This plugin is open source under the MIT license.
