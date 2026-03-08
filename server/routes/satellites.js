import express from 'express';
import axios from 'axios';
import { parseTLE } from '../services/tleParser.js';

const router = express.Router();

// Cache for satellite data
let satellitesCache = {
  data: null,
  timestamp: null
};

const CACHE_DURATION = 5 * 60 * 1000; // 5 minutes

// Default satellites with TLE data (fallback)
const DEFAULT_SATELLITES = [
  // ISS (Zarya)
  {
    name: 'ISS (Zarya)',
    noradCatId: 25544,
    tle: [
      '1 25544U 98067A   24001.50000000  .00016717  00000-0  30000-3 0  9991',
      '2 25544  51.6400 208.9168 0006708  35.0853 325.0284 15.49999938458332 41418'
    ]
  },
  // Hubble Space Telescope
  {
    name: 'Hubble Space Telescope',
    noradCatId: 20580,
    tle: [
      '1 20580U 90037B   24001.42623225 -.00001472  00000-0  00000+0 0  9992',
      '2 20580  28.4703 115.2141 0002394 269.6331 152.0859 14.81220107470398 37854'
    ]
  },
  // Starlink satellites (sample)
  {
    name: 'Starlink 1007',
    noradCatId: 44728,
    tle: [
      '1 44728U 19074A   24001.85564315 -.00615961  00000-0 -40697-2 0  9998',
      '2 44728  52.9995  59.2584 0013360 359.9147 175.5522 15.23182672123456  8945'
    ]
  },
  {
    name: 'Starlink 1672',
    noradCatId: 45552,
    tle: [
      '1 45552U 20025A   24001.89111111 -.00182444  00000-0 -12724-3 0  9993',
      '2 45552  53.0544 302.2333 0001607  56.8527 303.2615 15.49545896241321 27376'
    ]
  },
  // GPS satellites (MEO)
  {
    name: 'GPS BIIR-2',
    noradCatId: 24876,
    tle: [
      '1 24876U 97035A   24001.54902433 -.00000026  00000-0 00000+0 0  9994',
      '2 24876  52.0165  73.7682 0208053  26.4125 334.6101  2.00565531 58247'
    ]
  },
  {
    name: 'GPS BIIF-5',
    noradCatId: 39533,
    tle: [
      '1 39533U 14008A   24001.55743916  .00000023  00000-0 00000+0 0  9995',
      '2 39533  55.1873  16.9589 0003561 319.6286 118.3476  2.00558634  8456'
    ]
  },
  // GLONASS
  {
    name: 'GLONASS-M 725',
    noradCatId: 36111,
    tle: [
      '1 36111U 09069A   24001.58468067  .00000018  00000-0 00000+0 0  9996',
      '2 36111  64.8397  18.1492 0018611 278.4569  81.4586  2.13102214156341 26445'
    ]
  },
  // Galileo (GEO)
  {
    name: 'Galileo 208',
    noradCatId: 41174,
    tle: [
      '1 41174U 15079A   24001.56000000  .00000000  00000-0 00000+0 0  9991',
      '2 41174  56.1800  23.3200 0002000   0.0000  90.0000  1.70470002  1234'
    ]
  },
  // Iridium (LEO)
  {
    name: 'Iridium 33',
    noradCatId: 24946,
    tle: [
      '1 24946U 97051A   24001.50000000  .00000000  00000-0 00000+0 0  9997',
      '2 24946  86.4000  45.2000 0002000  90.0000 315.0000 14.34210000  1234'
    ]
  },
  {
    name: 'Iridium 51',
    noradCatId: 25262,
    tle: [
      '1 25262U 98019A   24001.50000000  .00000000  00000-0 00000+0 0  9998',
      '2 25262  86.4000  45.5000 0002000  90.0000 315.0000 14.34210000  1235'
    ]
  },
  // GOES (GEO)
  {
    name: 'GOES-16',
    noradCatId: 41866,
    tle: [
      '1 41866U 16071A   24001.56000000  .00000000  00000-0 00000+0 0  9991',
      '2 41866   0.0400  60.0000 0006000   0.0000   0.0000  1.00270000  4567'
    ]
  },
  // Sentinel (LEO)
  {
    name: 'Sentinel-1A',
    noradCatId: 39634,
    tle: [
      '1 39634U 14006A   24001.50000000  .00000000  00000-0 00000+0 0  9992',
      '2 39634  98.1800 215.0000 0001000  90.0000 270.0000 14.20000000  8901'
    ]
  },
  // Tianhe (Chinese Space Station)
  {
    name: 'Tianhe (CSS)',
    noradCatId: 48274,
    tle: [
      '1 48274U 21034A   24001.50000000  .00020000  00000-0  20000-3 0  9991',
      '2 48274  41.5000 210.0000 0005000  35.0000 325.0000 15.60000000  5678'
    ]
  },
  // NOAA (LEO)
  {
    name: 'NOAA-19',
    noradCatId: 33591,
    tle: [
      '1 33591U 09005A   24001.50000000  .00000000  00000-0 00000+0 0  9993',
      '2 33591  99.2000 215.0000 0003500  90.0000 270.0000 14.12500000  2345'
    ]
  },
  // SES (GEO)
  {
    name: 'SES-15',
    noradCatId: 42703,
    tle: [
      '1 42703U 17022A   24001.56000000  .00000000  00000-0 00000+0 0  9994',
      '2 42703   0.0500  90.0000 0001000   0.0000   0.0000  1.00270001  3456'
    ]
  }
];

// Function to determine orbit type based on altitude
function getOrbitType(satellite) {
  const parsed = parseTLE(satellite.tle);
  const altitude = parsed.meanAltitude;
  
  if (altitude < 2000) return 'LEO';
  if (altitude < 35786) return 'MEO';
  return 'GEO';
}

// Function to get satellite positions
function calculatePositions(satellites, time) {
  return satellites.map(satellite => {
    const parsed = parseTLE(satellite.tle);
    const orbitType = getOrbitType(satellite);
    
    // Calculate position using simplified orbital mechanics
    const position = calculateOrbitalPosition(parsed, time);
    
    return {
      ...satellite,
      ...parsed,
      orbitType,
      position
    };
  });
}

// Simplified orbital position calculation
function calculateOrbitalPosition(tle, time) {
  const { meanMotion, eccentricity, inclination, raan, argumentOfPerigee } = tle;
  
  // Time in minutes since epoch
  const timeSinceEpoch = time / 60000;
  
  // Mean anomaly
  const n = meanMotion * 2 * Math.PI / 1440; // rad/min
  const M = n * timeSinceEpoch * 1440 % (2 * Math.PI);
  
  // Solve Kepler's equation (simplified)
  let E = M;
  for (let i = 0; i < 5; i++) {
    E = M + eccentricity * Math.sin(E);
  }
  
  // True anomaly
  const nu = 2 * Math.atan2(
    Math.sqrt(1 + eccentricity) * Math.sin(E / 2),
    Math.sqrt(1 - eccentricity) * Math.cos(E / 2)
  );
  
  // Distance from Earth center (km)
  const a = 6371 + tle.meanAltitude; // Semi-major axis
  const r = a * (1 - eccentricity * Math.cos(E));
  
  // Position in orbital plane
  const xOrbital = r * Math.cos(nu);
  const yOrbital = r * Math.sin(nu);
  
  // Transform to ECI coordinates
  const cosRaan = Math.cos(raan);
  const sinRaan = Math.sin(raan);
  const cosI = Math.cos(inclination);
  const sinI = Math.sin(inclination);
  const cosW = Math.cos(argumentOfPerigee);
  const sinW = Math.sin(argumentOfPerigee);
  
  const x = (cosRaan * cosW - sinRaan * sinW * cosI) * xOrbital +
            (-cosRaan * sinW - sinRaan * cosW * cosI) * yOrbital;
  
  const y = (sinRaan * cosW + cosRaan * sinW * cosI) * xOrbital +
            (-sinRaan * sinW + cosRaan * cosW * cosI) * yOrbital;
  
  const z = (sinW * sinI) * xOrbital + (cosW * sinI) * yOrbital;
  
  // Convert to 3D scene coordinates (scale down)
  const scale = 1 / 6371; // Earth radius in scene units
  return {
    x: x * scale,
    y: z * scale, // Z becomes Y in Three.js (up-axis)
    z: -y * scale // Y becomes -Z in Three.js
  };
}

router.get('/', async (req, res) => {
  try {
    const now = Date.now();
    
    // Return cached data if fresh
    if (satellitesCache.data && satellitesCache.timestamp && 
        (now - satellitesCache.timestamp) < CACHE_DURATION) {
      return res.json(satellitesCache.data);
    }
    
    // Try to fetch from CelesTrak
    try {
      const response = await axios.get('https://celestrak.org/NORAD/elements/gp.php', {
        params: {
          GROUP: 'starlink',
          FORMAT: 'tle'
        },
        timeout: 10000
      });
      
      if (response.data && response.data.length > 0) {
        // Parse TLE data and create satellites
        const tleLines = response.data.split('\n').filter(line => line.trim());
        const starlinkSatellites = [];
        
        for (let i = 0; i < tleLines.length - 1; i += 2) {
          if (tleLines[i].trim() && tleLines[i + 1].trim()) {
            const name = tleLines[i].trim();
            starlinkSatellites.push({
              name: name,
              noradCatId: parseInt(name.match(/\((\d+)\)/)?.[1] || '0'),
              tle: [tleLines[i], tleLines[i + 1]]
            });
          }
        }
        
        // Combine with default satellites
        const allSatellites = [...DEFAULT_SATELLITES, ...starlinkSatellites.slice(0, 30)];
        
        const result = {
          satellites: calculatePositions(allSatellites, now),
          timestamp: now,
          count: allSatellites.length
        };
        
        satellitesCache = {
          data: result,
          timestamp: now
        };
        
        return res.json(result);
      }
    } catch (apiError) {
      console.log('CelesTrak API unavailable, using default satellites');
    }
    
    // Fallback to default satellites
    const result = {
      satellites: calculatePositions(DEFAULT_SATELLITES, now),
      timestamp: now,
      count: DEFAULT_SATELLITES.length
    };
    
    satellitesCache = {
      data: result,
      timestamp: now
    };
    
    res.json(result);
  } catch (error) {
    console.error('Error fetching satellites:', error);
    res.status(500).json({ error: 'Failed to fetch satellite data' });
  }
});

router.get('/positions', (req, res) => {
  const time = Date.now();
  const positions = calculatePositions(DEFAULT_SATELLITES, time);
  res.json({ satellites: positions, timestamp: time });
});

export default router;

