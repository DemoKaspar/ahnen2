import React, { forwardRef } from 'react';
import { describeArc, getSegmentGeometry } from '../utils/geometry';
import { FamilyData, HistoricalEvent } from '../types/family';

interface AncestryCanvasProps {
  familyData?: FamilyData;
  historicalEvents?: HistoricalEvent[];
  onSegmentClick?: (generation: number, position: number) => void;
  onEventClick?: (eventId: string) => void;
  onYearEdit?: (generation: number, year: string) => void;
  generationYears?: { [generation: number]: string };
  watermarkUrl?: string;
  watermarkOpacity?: number;
}

const AncestryCanvas = forwardRef<SVGSVGElement, AncestryCanvasProps>(({
  familyData = [],
  historicalEvents = [],
  onSegmentClick,
  onEventClick,
  onYearEdit,
  generationYears = {},
  watermarkUrl,
  watermarkOpacity = 0.1,
}, ref) => {
  const CENTER_X = 600;
  const CENTER_Y = 600;
  const RING_WIDTH = 100;
  const PORTRAIT_RADIUS = 35; // Slightly smaller for elegance
  const SIDE_OFFSET = 21; // Distance from photo to side text blocks (reduced by 50% then 30%)

  // Generate all possible segments (including 5th generation)
  const allSegments: Array<{ generation: number; position: number }> = [];
  
  // Generation 0: 1 segment (root)
  allSegments.push({ generation: 0, position: 0 });
  
  // Generation 1: 2 segments (parents)
  for (let i = 0; i < 2; i++) {
    allSegments.push({ generation: 1, position: i });
  }
  
  // Generation 2: 4 segments (grandparents)
  for (let i = 0; i < 4; i++) {
    allSegments.push({ generation: 2, position: i });
  }
  
  // Generation 3: 8 segments (great-grandparents)
  for (let i = 0; i < 8; i++) {
    allSegments.push({ generation: 3, position: i });
  }
  
  // Generation 4: 16 segments (great-great-grandparents)
  for (let i = 0; i < 16; i++) {
    allSegments.push({ generation: 4, position: i });
  }

  // Create a map of person data by generation and position
  const personMap = new Map<string, typeof familyData[0]>();
  familyData.forEach((person) => {
    const key = `${person.generation}-${person.position}`;
    personMap.set(key, person);
  });

  return (
    <svg
      ref={ref}
      viewBox="0 0 1200 1200"
      style={{ backgroundColor: '#FDF5E6' }}
      xmlns="http://www.w3.org/2000/svg"
      className="w-full h-full"
    >
      <defs>
        {/* Create circular clipPaths for portraits */}
        {allSegments.map(({ generation, position }) => {
          const clipId = `portrait-clip-${generation}-${position}`;
          return (
            <clipPath key={clipId} id={clipId}>
              <circle cx="0" cy="0" r={PORTRAIT_RADIUS} />
            </clipPath>
          );
        })}
        
        {/* Create circular clipPaths for historical events */}
        {historicalEvents.slice(0, 8).map((event, index) => (
          <clipPath key={`event-clip-${index}`} id={`event-clip-${index}`}>
            <circle cx="0" cy="0" r="15" />
          </clipPath>
        ))}
      </defs>

      {/* BACKGROUND CANVAS LAYER - Bottom of stack */}
      {watermarkUrl && (
        <g id="background-canvas-layer" opacity={watermarkOpacity}>
          <image
            href={watermarkUrl}
            x="0"
            y="0"
            width="1200"
            height="1200"
            preserveAspectRatio="xMidYMid slice"
            style={{
              filter: 'sepia(0.1) contrast(0.8) brightness(1.1)',
              mixBlendMode: 'multiply'
            }}
          />
        </g>
      )}

      {/* CONCENTRIC CIRCLES LAYER: Simple circles without segments */}
      <g id="circles-layer">
        {/* Circles below root (generations of descendants) */}
        {[1, 2, 3, 4, 5].map((generation) => (
          <circle
            key={`circle-below-${generation}`}
            cx={CENTER_X}
            cy={CENTER_Y}
            r={generation * RING_WIDTH}
            fill="none"
            stroke="#D1D1D1"
            strokeWidth="0.5"
          />
        ))}
        {/* Circles above root (for timeline years) */}
        {[1, 2, 3, 4, 5].map((generation) => (
          <circle
            key={`circle-above-${generation}`}
            cx={CENTER_X}
            cy={CENTER_Y}
            r={generation * RING_WIDTH}
            fill="none"
            stroke="#D1D1D1"
            strokeWidth="0.3"
            opacity="0.5"
          />
        ))}
      </g>

      {/* VERTICAL TIMELINE: Subtle line through center with year labels */}
      <g id="timeline-layer">
        <line
          x1={CENTER_X}
          y1={CENTER_Y - 5 * RING_WIDTH}
          x2={CENTER_X}
          y2={CENTER_Y + 5 * RING_WIDTH}
          stroke="#B8B8B8"
          strokeWidth="1"
          strokeDasharray="3,3"
          opacity="0.7"
        />
        
        {/* Year labels at circle intersections - positioned above root */}
        {[1, 2, 3, 4, 5].map((generation) => {
          const circleY = CENTER_Y - generation * RING_WIDTH; // Above root (negative direction)
          const year = generationYears[generation] || `Gen ${generation}`;
          
          return (
            <g key={`year-${generation}`}>
              {/* Background rectangle for better visibility and click area */}
              <rect
                x={CENTER_X - 30}
                y={circleY - 8}
                width="60"
                height="16"
                fill="rgba(255,255,255,0.8)"
                stroke="#D1D1D1"
                strokeWidth="0.5"
                rx="3"
                style={{ cursor: onYearEdit ? 'pointer' : 'default' }}
                onClick={() => onYearEdit?.(generation, year)}
              />
              
              {/* Year text centered on the vertical line */}
              <text
                x={CENTER_X}
                y={circleY}
                fontSize="10"
                fontFamily="'Playfair Display', serif"
                fill="#555555"
                textAnchor="middle"
                dominantBaseline="middle"
                style={{ 
                  cursor: onYearEdit ? 'pointer' : 'default', 
                  userSelect: 'none',
                  fontWeight: '500'
                }}
                onClick={() => onYearEdit?.(generation, year)}
              >
                {year}
              </text>
            </g>
          );
        })}
      </g>

      {/* PERSON NODES LAYER: Horizontal groups with photo, text, occupation, siblings */}
      <g id="person-nodes-layer">
        {allSegments.map(({ generation, position }) => {
          const geom = getSegmentGeometry(generation, position, RING_WIDTH);
          const person = personMap.get(`${generation}-${position}`);
          const clipId = `portrait-clip-${generation}-${position}`;
          const nodeId = `node-${generation}-${position}`;

          // Skip if no person data
          if (!person) {
            return null;
          }

          // Text offset below portrait
          const textOffsetY = PORTRAIT_RADIUS + 15;

          return (
            <g
              key={nodeId}
              id={nodeId}
              transform={`translate(${geom.centerX}, ${geom.centerY})`}
              style={{ cursor: onSegmentClick ? 'pointer' : 'default' }}
              onClick={() => onSegmentClick?.(generation, position)}
            >
              {/* LEFT SIDE: Siblings list (right-aligned, vertically centered to circle) */}
              {person.siblings && person.siblings.length > 0 && (
                <g transform={`translate(${-PORTRAIT_RADIUS - SIDE_OFFSET}, 0)`}>
                  <text
                    x="0"
                    y={-(person.siblings.length - 1) * 5} // Center the text block vertically
                    fontSize="10"
                    fontFamily="'Playfair Display', serif"
                    fill="#666666"
                    textAnchor="end"
                    dominantBaseline="middle"
                  >
                    {person.siblings.map((sibling, idx) => (
                      <tspan
                        key={idx}
                        x="0"
                        dy={idx === 0 ? 0 : 10}
                      >
                        {sibling}
                      </tspan>
                    ))}
                  </text>
                </g>
              )}

              {/* CENTER: Circular photo with Name and Dates */}
              <g>
                {/* Circular portrait with clipPath */}
                {person.imageUrl && (
                  <>
                    <g clipPath={`url(#${clipId})`}>
                      <image
                        href={person.imageUrl}
                        x={-PORTRAIT_RADIUS}
                        y={-PORTRAIT_RADIUS}
                        width={PORTRAIT_RADIUS * 2}
                        height={PORTRAIT_RADIUS * 2}
                        preserveAspectRatio="xMidYMid cover"
                      />
                    </g>
                    
                    {/* Portrait circle border */}
                    <circle
                      cx="0"
                      cy="0"
                      r={PORTRAIT_RADIUS}
                      fill="none"
                      stroke="#D1D1D1"
                      strokeWidth="0.5"
                    />
                  </>
                )}

                {/* Name - Smaller serif font, non-bold */}
                {person.name && (
                  <text
                    x="0"
                    y={textOffsetY}
                    fontSize="12"
                    fontFamily="'Playfair Display', serif"
                    fill="#2C2C2C"
                    textAnchor="middle"
                    fontWeight="400"
                  >
                    {person.name}
                  </text>
                )}
                
                {/* Birth/Death dates - Smaller serif font */}
                {(person.birthDate || person.deathDate) && (
                  <text
                    x="0"
                    y={textOffsetY + 14}
                    fontSize="10"
                    fontFamily="'Playfair Display', serif"
                    fill="#666666"
                    textAnchor="middle"
                  >
                    {person.birthDate && person.deathDate
                      ? `${person.birthDate} - ${person.deathDate}`
                      : person.birthDate || person.deathDate}
                  </text>
                )}
              </g>

              {/* RIGHT SIDE: Occupation (left-aligned) */}
              {person.occupation && (
                <g transform={`translate(${PORTRAIT_RADIUS + SIDE_OFFSET}, 0)`}>
                  <text
                    x="0"
                    y="0"
                    fontSize="10"
                    fontFamily="'Playfair Display', serif"
                    fill="#666666"
                    textAnchor="start"
                    dominantBaseline="middle"
                  >
                    {person.occupation}
                  </text>
                </g>
              )}
            </g>
          );
        })}
      </g>

      {/* HISTORICAL EVENTS LAYER: Events bubbling down from root */}
      <g id="historical-events-layer">
        {historicalEvents.slice(0, 8).map((event, index) => {
          const eventRadius = 12; // Slightly smaller for closer clustering
          
          // Create bubbling effect with varying positions
          const baseY = CENTER_Y + 90 + (index * 35); // Start lower to avoid root persona text overlap
          
          // Asymmetrical positioning - alternating sides with varying offsets
          const positions = [
            { x: -15, y: 0 },    // Left close
            { x: 20, y: -10 },   // Right higher
            { x: -25, y: 5 },    // Left lower
            { x: 18, y: -5 },    // Right middle
            { x: -18, y: 8 },    // Left lower
            { x: 25, y: -15 },   // Right higher
            { x: -22, y: 3 },    // Left middle
            { x: 16, y: -8 }     // Right middle
          ];
          
          const position = positions[index % positions.length];
          const eventX = CENTER_X + position.x;
          const eventY = baseY + position.y;

          return (
            <g 
              key={`event-${index}`} 
              transform={`translate(${eventX}, ${eventY})`}
              style={{ cursor: onEventClick ? 'pointer' : 'default' }}
              onClick={() => onEventClick?.(event.id)}
            >
              {/* Event circle with image if available */}
              {event.imageUrl ? (
                <>
                  <g clipPath={`url(#event-clip-${index})`}>
                    <image
                      href={event.imageUrl}
                      x={-eventRadius}
                      y={-eventRadius}
                      width={eventRadius * 2}
                      height={eventRadius * 2}
                      preserveAspectRatio="xMidYMid cover"
                    />
                  </g>
                  <circle
                    cx="0"
                    cy="0"
                    r={eventRadius}
                    fill="none"
                    stroke="#8B7355"
                    strokeWidth="1"
                  />
                </>
              ) : (
                <circle
                  cx="0"
                  cy="0"
                  r={eventRadius}
                  fill="#F5F5DC"
                  stroke="#8B7355"
                  strokeWidth="1"
                />
              )}
              
              {/* Event year - closer to circle */}
              <text
                x="0"
                y={eventRadius + 10}
                fontSize="8"
                fontFamily="'Playfair Display', serif"
                fill="#8B7355"
                textAnchor="middle"
                fontWeight="600"
              >
                {event.year}
              </text>
              
              {/* Event title - closer to year */}
              <text
                x="0"
                y={eventRadius + 20}
                fontSize="7"
                fontFamily="'Playfair Display', serif"
                fill="#8B7355"
                textAnchor="middle"
              >
                {event.title.length > 15 ? event.title.substring(0, 15) + '...' : event.title}
              </text>
            </g>
          );
        })}
      </g>

      {/* INTERACTION LAYER: Invisible clickable areas */}
      {onSegmentClick && (
        <g id="interaction-layer">
          {allSegments.map(({ generation, position }) => {
            const geom = getSegmentGeometry(generation, position, RING_WIDTH);
            return (
              <path
                key={`interaction-${generation}-${position}`}
                d={describeArc(
                  CENTER_X,
                  CENTER_Y,
                  geom.innerRadius,
                  geom.outerRadius,
                  geom.startAngle,
                  geom.endAngle
                )}
                fill="transparent"
                style={{ cursor: 'pointer' }}
                onClick={() => onSegmentClick(generation, position)}
                onMouseEnter={(e) => {
                  e.currentTarget.style.fill = 'rgba(0, 0, 0, 0.03)';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.fill = 'transparent';
                }}
              />
            );
          })}
        </g>
      )}
    </svg>
  );
});

AncestryCanvas.displayName = 'AncestryCanvas';

export default AncestryCanvas;
