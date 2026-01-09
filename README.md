# Ancestry Canvas

A high-end, generative art platform for creating mathematically perfect, print-ready "Ancestry Circle" charts (Ahnenkreis) in the traditional German style.

## Features

- **Radial Geometry Engine**: Pure SVG-based rendering using polar coordinates
- **4-Generation Support**: Root, Parents (2), Grandparents (4), Great-Grandparents (8)
- **Print-Ready Output**: High-resolution vector graphics suitable for A2/A1 printing
- **Fine Art Aesthetic**: Antique cream background with elegant typography

## Tech Stack

- React 18 + TypeScript
- Vite (build tool)
- Tailwind CSS
- Pure SVG (no HTML/CSS overlays for chart)

## Getting Started

1. Install dependencies:
```bash
npm install
```

2. Start the development server:
```bash
npm run dev
```

3. Open your browser to the URL shown in the terminal (typically `http://localhost:5173`)

## Project Structure

```
src/
  ├── components/
  │   └── AncestryCanvas.tsx  # Main SVG canvas component
  ├── utils/
  │   └── geometry.ts          # describeArc utility function
  ├── types/
  │   └── family.ts            # TypeScript types for family data
  ├── App.tsx                   # Main app with split-pane layout
  ├── main.tsx                  # React entry point
  └── index.css                 # Tailwind imports
```

## Development Phases

### ✅ Phase 1: Geometry (Complete)
- Implemented `describeArc()` function for annular sectors
- Rendered 4-generation grid with proper radial geometry
- Center at (500, 500) with 0.5px stroke width

### 🔄 Phase 2: Data Mapping (Next)
- Map FamilyData to SVG segments
- Add curved text paths for names
- Implement text flip logic for bottom half

### 📋 Phase 3: Image Engine (Planned)
- SVG clipPath for each segment
- Image upload with react-easy-crop
- Prevent image bleed between rings

## Constants

- **Center**: (500, 500)
- **Ring Width**: 100px per generation
- **Background**: #FDF5E6 (Antique Cream)
- **Stroke**: #D1D1D1 at 0.5px



