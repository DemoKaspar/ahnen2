/**
 * Creates a path string for an annular sector (donut slice) in SVG
 * @param centerX - X coordinate of the center
 * @param centerY - Y coordinate of the center
 * @param innerRadius - Inner radius of the arc
 * @param outerRadius - Outer radius of the arc
 * @param startAngle - Start angle in degrees (0 = top, clockwise)
 * @param endAngle - End angle in degrees
 * @returns SVG path string for a closed annular sector
 */
export function describeArc(
  centerX: number,
  centerY: number,
  innerRadius: number,
  outerRadius: number,
  startAngle: number,
  endAngle: number
): string {
  // Convert degrees to radians
  const startRad = ((startAngle - 90) * Math.PI) / 180; // -90 to start from top
  const endRad = ((endAngle - 90) * Math.PI) / 180;

  // Calculate points on inner and outer arcs
  const x1 = centerX + innerRadius * Math.cos(startRad);
  const y1 = centerY + innerRadius * Math.sin(startRad);
  const x2 = centerX + innerRadius * Math.cos(endRad);
  const y2 = centerY + innerRadius * Math.sin(endRad);
  const x3 = centerX + outerRadius * Math.cos(endRad);
  const y3 = centerY + outerRadius * Math.sin(endRad);
  const x4 = centerX + outerRadius * Math.cos(startRad);
  const y4 = centerY + outerRadius * Math.sin(startRad);

  // Determine if we need to use large-arc flag
  const largeArcFlag = endAngle - startAngle > 180 ? 1 : 0;

  // Build the path: outer arc -> line -> inner arc (reverse) -> line (close)
  const path = [
    `M ${x1} ${y1}`, // Move to inner start point
    `L ${x4} ${y4}`, // Line to outer start point
    `A ${outerRadius} ${outerRadius} 0 ${largeArcFlag} 1 ${x3} ${y3}`, // Outer arc
    `L ${x2} ${y2}`, // Line to inner end point
    `A ${innerRadius} ${innerRadius} 0 ${largeArcFlag} 0 ${x1} ${y1}`, // Inner arc (reverse)
    'Z', // Close path
  ].join(' ');

  return path;
}

/**
 * Creates a simple arc path (for text paths) - not closed
 * @param centerX - X coordinate of the center
 * @param centerY - Y coordinate of the center
 * @param radius - Radius of the arc
 * @param startAngle - Start angle in degrees (0 = top, clockwise)
 * @param endAngle - End angle in degrees
 * @returns SVG path string for an arc
 */
export function describeArcPath(
  centerX: number,
  centerY: number,
  radius: number,
  startAngle: number,
  endAngle: number
): string {
  // Convert degrees to radians
  const startRad = ((startAngle - 90) * Math.PI) / 180; // -90 to start from top
  const endRad = ((endAngle - 90) * Math.PI) / 180;

  // Calculate start point
  const x1 = centerX + radius * Math.cos(startRad);
  const y1 = centerY + radius * Math.sin(startRad);

  // Calculate end point
  const x2 = centerX + radius * Math.cos(endRad);
  const y2 = centerY + radius * Math.sin(endRad);

  // Determine if we need to use large-arc flag
  const largeArcFlag = endAngle - startAngle > 180 ? 1 : 0;

  // Build the arc path
  return `M ${x1} ${y1} A ${radius} ${radius} 0 ${largeArcFlag} 1 ${x2} ${y2}`;
}

/**
 * Segment geometry information
 */
export interface SegmentGeometry {
  innerRadius: number;
  outerRadius: number;
  startAngle: number;
  endAngle: number;
  textRadius: number; // Middle radius for text placement
  centerX: number; // X coordinate of segment center
  centerY: number; // Y coordinate of segment center
  midAngle: number; // Middle angle of the segment in degrees
  midRadius: number; // Middle radius of the segment
}

/**
 * Maps generation and position to segment geometry
 * @param generation - Generation number (0 = root, 1 = parents, etc.)
 * @param position - Position index within generation (0-indexed)
 * @param ringWidth - Width of each ring in pixels
 * @returns Segment geometry information
 */
export function getSegmentGeometry(
  generation: number,
  position: number,
  ringWidth: number = 100
): SegmentGeometry {
  const innerRadius = generation * ringWidth;
  const outerRadius = (generation + 1) * ringWidth;
  // const textRadius = (innerRadius + outerRadius) / 2;

  let startAngle: number;
  let endAngle: number;

  if (generation === 0) {
    // Generation 0: Full circle
    startAngle = 0;
    endAngle = 360;
  } else {
    // Calculate number of segments in this generation
    const segmentCount = Math.pow(2, generation);
    const anglePerSegment = 360 / segmentCount;
    
    // Calculate angles for this position
    startAngle = position * anglePerSegment;
    endAngle = (position + 1) * anglePerSegment;
  }

  // Calculate middle angle and radius for center point
  const midAngle = generation === 0 ? 0 : (startAngle + endAngle) / 2;
  
  // Portraits sit on the concentric circle boundaries (outerRadius)
  // For generation 0, use center (0 radius)
  const midRadius = generation === 0 ? 0 : outerRadius;
  
  // Convert midAngle to radians (0 = top, clockwise)
  const midAngleRad = ((midAngle - 90) * Math.PI) / 180;
  
  // Calculate center point coordinates
  // For generation 0, explicitly place at absolute center (600, 600)
  const centerX = generation === 0 ? 600 : 600 + midRadius * Math.cos(midAngleRad);
  const centerY = generation === 0 ? 600 : 600 + midRadius * Math.sin(midAngleRad);

  return {
    innerRadius,
    outerRadius,
    startAngle,
    endAngle,
    textRadius: midRadius,
    centerX,
    centerY,
    midAngle,
    midRadius,
  };
}

