// TLE (Two-Line Element) Parser

export function parseTLE(tle) {
  if (!tle || tle.length < 2) {
    return null;
  }

  const line1 = tle[0].trim();
  const line2 = tle[1].trim();

  try {
    // Line 1 parsing
    const satelliteNumber = parseInt(line1.substring(2, 7).trim());
    const classification = line1.charAt(7);
    const internationalDesignator = line1.substring(9, 17).trim();
    const epochYear = parseInt(line1.substring(18, 20));
    const epochDay = parseFloat(line1.substring(20, 32));
    const firstDerivative = parseFloat(line1.substring(33, 43));
    const secondDerivative = parseFloat(line1.substring(44, 52));
    const bstarDrag = parseFloat(line1.substring(53, 61));
    const ephemerisType = parseInt(line1.charAt(62));
    const elementSetNumber = parseInt(line1.substring(63, 68));

    // Line 2 parsing
    const inclination = parseFloat(line2.substring(8, 16)); // degrees
    const rightAscension = parseFloat(line2.substring(17, 25)); // degrees
    const eccentricity = parseFloat('0.' + line2.substring(26, 33)); // decimal point assumed
    const argumentOfPerigee = parseFloat(line2.substring(34, 42)); // degrees
    const meanAnomaly = parseFloat(line2.substring(43, 51)); // degrees
    const meanMotion = parseFloat(line2.substring(52, 63)); // revolutions per day
    const revolutionNumber = parseInt(line2.substring(63, 68));

    // Calculate derived values
    const epoch = calculateEpoch(epochYear, epochDay);
    
    // Semi-major axis (km)
    const earthGravitationalParameter = 398600.4418; // km³/s²
    const meanMotionRad = meanMotion * 2 * Math.PI / 1440; // rad/min
    const semiMajorAxis = Math.pow(earthGravitationalParameter / Math.pow(meanMotionRad / 60, 2), 1/3);
    
    // Approximate altitude (km)
    const earthRadius = 6371; // km
    const altitude = semiMajorAxis - earthRadius;
    
    // Orbital period (minutes)
    const period = 1440 / meanMotion;
    
    // Velocity (km/s) - approximate circular orbit
    const velocity = Math.sqrt(earthGravitationalParameter / semiMajorAxis);

    return {
      satelliteNumber,
      classification,
      internationalDesignator,
      epoch,
      epochYear,
      epochDay,
      firstDerivative,
      secondDerivative,
      bstarDrag,
      ephemerisType,
      elementSetNumber,
      inclination: inclination * Math.PI / 180, // radians
      rightAscension: rightAscension * Math.PI / 180, // radians
      eccentricity,
      argumentOfPerigee: argumentOfPerigee * Math.PI / 180, // radians
      meanAnomaly: meanAnomaly * Math.PI / 180, // radians
      meanMotion,
      revolutionNumber,
      semiMajorAxis,
      meanAltitude: altitude,
      period,
      velocity,
      raan: rightAscension * Math.PI / 180,
      meanMotionRad
    };
  } catch (error) {
    console.error('Error parsing TLE:', error);
    return null;
  }
}

function calculateEpoch(year, day) {
  const baseYear = year >= 57 ? 1900 + year : 2000 + year;
  const startOfYear = new Date(Date.UTC(baseYear, 0, 0));
  const dayMilliseconds = (day - 1) * 24 * 60 * 60 * 1000;
  return new Date(startOfYear.getTime() + dayMilliseconds);
}

// Generate orbit path points
export function generateOrbitPath(tle, numPoints = 100) {
  const parsed = parseTLE(tle);
  if (!parsed) return [];

  const points = [];
  const { inclination, raan, argumentOfPerigee, eccentricity, semiMajorAxis } = parsed;
  
  const earthRadius = 6371; // km
  const scale = 1 / earthRadius;

  for (let i = 0; i <= numPoints; i++) {
    const E = (i / numPoints) * 2 * Math.PI; // Eccentric anomaly
    
    // True anomaly
    const cosE = Math.cos(E);
    const sinE = Math.sin(E);
    const sqrtEcc = Math.sqrt(1 - eccentricity * eccentricity);
    const nu = Math.atan2(sqrtEcc * sinE, cosE - eccentricity);
    
    // Distance from Earth center
    const r = semiMajorAxis * (1 - eccentricity * cosE);
    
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
    
    // Convert to 3D scene coordinates
    points.push({
      x: x * scale,
      y: z * scale,
      z: -y * scale
    });
  }

  return points;
}

