# 3D Satellite Mission Control Simulator - Specification

## 1. Project Overview

**Project Name:** 3D Satellite Mission Control Simulator
**Project Type:** Interactive 3D Web Application
**Core Functionality:** Real-time 3D visualization of Earth with orbiting satellites, displaying orbital paths, satellite tracking, and telemetry data
**Target Users:** Space enthusiasts, educators, students, and professionals interested in satellite tracking

## 2. UI/UX Specification

### Layout Structure

**Main Sections:**

- **3D Viewport** (75% width) - Full-height Three.js canvas with Earth and satellites
- **Control Panel** (25% width) - Right sidebar with satellite info and controls
- **Top Bar** - Mission title and status indicators
- **Bottom Bar** - Orbit legend and camera controls info

**Responsive Breakpoints:**

- Desktop: > 1024px (side-by-side layout)
- Tablet: 768px - 1024px (collapsible panel)
- Mobile: < 768px (stacked layout, smaller controls)

### Visual Design

**Color Palette:**

- Primary Background: #0a0e17 (deep space black)
- Secondary Background: #141b2d (dark navy)
- Panel Background: rgba(20, 27, 45, 0.95)
- Primary Accent: #00d4ff (cyan/electric blue)
- Secondary Accent: #7b2cbf (purple)
- Success/Active: #00ff88 (neon green)
- Warning: #ffaa00 (amber)
- Danger: #ff3366 (coral red)
- Text Primary: #e8f4f8 (off-white)
- Text Secondary: #8b9cb3 (muted blue-gray)

**Orbit Colors:**

- LEO (Low Earth Orbit): #00ff88 (green)
- MEO (Medium Earth Orbit): #00d4ff (cyan)
- GEO (Geostationary Orbit): #ffaa00 (amber)

**Typography:**

- Primary Font: 'Orbitron' (space/tech aesthetic)
- Secondary Font: 'Rajdhani' (readable data)
- Monospace: 'JetBrains Mono' (telemetry numbers)
- Title: 28px Orbitron, weight 700
- Headings: 18px Orbitron, weight 600
- Body: 14px Rajdhani, weight 500
- Data: 13px JetBrains Mono, weight 400

**Spacing System:**

- Base unit: 8px
- Panel padding: 24px
- Component gaps: 16px
- Element margins: 8px

**Visual Effects:**

- Glassmorphism panels with backdrop-blur
- Glow effects on active satellites (box-shadow with accent colors)
- Smooth CSS transitions (0.3s ease)
- Pulsing animation on selected satellite
- Orbit path glow effect
- Stars background with parallax

### Components

**3D Viewport:**

- Interactive Earth globe with realistic texture
- Atmosphere glow effect
- Day/night lighting
- Starfield background
- Orbit paths (solid lines with glow)
- Satellite markers (3D spheres with labels)
- Smooth camera controls (rotate, zoom, pan)

**Control Panel Components:**

1. **Header Section**
   - Mission logo/icon
   - Title: "MISSION CONTROL"
   - Connection status indicator

2. **Satellite List**
   - Scrollable list of tracked satellites
   - Each item shows: name, orbit type badge, altitude
   - Click to select and focus camera

3. **Telemetry Display** (when satellite selected)
   - Satellite name and NORAD ID
   - Current altitude (km)
   - Velocity (km/s)
   - Orbital period
   - Inclination angle
   - Latitude/Longitude position

4. **Orbit Filter Controls**
   - Toggle buttons for LEO/MEO/GEO
   - Show/hide orbit paths
   - Animation speed slider

5. **Camera Controls Info**
   - Mouse drag: rotate view
   - Scroll: zoom in/out
   - Right-click: pan

**Top Bar:**

- Mission title with animated glow
- Live clock (UTC)
- Satellite count indicator
- FPS counter

**Bottom Bar:**

- Orbit type legend with color codes
- Interaction hints

## 3. Functionality Specification

### Core Features

**3D Earth Visualization:**

- High-resolution Earth texture (day map)
- Bump map for terrain elevation
- Cloud layer (animated)
- Atmosphere glow (Fresnel effect)
- Realistic lighting (sun position)
- Earth rotation (optional)

**Satellite System:**

- Load satellite data from CelesTrak API
- Support multiple satellites (50-100)
- Real-time position calculation using TLE (Two-Line Element)
- Kepler orbital mechanics approximation
- Visual representation as glowing spheres

**Orbit Visualization:**

- Calculate orbital paths based on TLE
- Render as smooth elliptical curves
- Color-coded by orbit type
- Toggle visibility per orbit type
- Animate orbit paths

**Camera Controls:**

- OrbitControls from Three.js
- Smooth damping
- Min/max zoom limits
- Auto-rotate option
- Reset view button

**Interactivity:**

- Click satellite to select
- Hover to highlight
- Camera follows selected satellite
- Smooth transitions

### Data Handling

**CelesTrak API Integration:**

- Fetch TLE data for active satellites
- Parse and store satellite information
- Update positions in real-time
- Categories: Starlink, GPS, GLONASS, Galileo, Iridium, etc.

**Orbital Calculations:**

- Mean motion calculation from TLE
- Eccentricity handling
- Inclination, RAAN, argument of perigee
- Position propagation using simplified Kepler

### Edge Cases

- Handle API connection failures (fallback to cached data)
- Graceful degradation if WebGL not supported
- Loading states while fetching data
- Error messages for invalid TLE data
- Performance optimization for many satellites

## 4. Technical Architecture

### Frontend (React + Three.js)

```
src/
  components/
    Earth.jsx          - 3D Earth component
    Satellite.jsx      - Satellite 3D object
    OrbitPath.jsx      - Orbit visualization
    ControlPanel.jsx   - UI sidebar
    TelemetryPanel.jsx - Satellite data display
    SatelliteList.jsx  - Scrollable satellite list
    TopBar.jsx         - Header component
    BottomBar.jsx      - Footer with legend
  hooks/
    useSatelliteData.js - Data fetching hook
    useOrbitalMechanics.js - Position calculations
  utils/
    orbitalCalculations.js
    satelliteParser.js
  App.jsx
  main.jsx
  index.css
```

### Backend (Node.js + Express)

```
server/
  index.js            - Express server
  routes/
    satellites.js     - Satellite API routes
  services/
    celestrak.js      - CelesTrak API wrapper
    tleParser.js      - TLE data parser
```

## 5. Acceptance Criteria

### Visual Checkpoints

- [ ] Earth globe renders with realistic texture
- [ ] Atmosphere glow visible around Earth
- [ ] Stars background renders
- [ ] Satellites visible as glowing points
- [ ] Orbit paths render as colored curves
- [ ] Control panel displays correctly
- [ ] All fonts load correctly
- [ ] Responsive layout works

### Functional Checkpoints

- [ ] Mouse drag rotates view
- [ ] Scroll zooms in/out
- [ ] Clicking satellite shows telemetry
- [ ] Orbit filter toggles work
- [ ] Satellite list is scrollable
- [ ] Camera follows selected satellite
- [ ] API data loads successfully
- [ ] Animations run smoothly

### Performance Checkpoints

- [ ] Maintains 30+ FPS with 50 satellites
- [ ] No memory leaks during runtime
- [ ] Smooth camera transitions
- [ ] Responsive UI interactions
