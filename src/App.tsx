import React, { useState, useRef } from 'react';
import AncestryCanvas from './components/AncestryCanvas';
import PersonEditor from './components/PersonEditor';
import HistoricalEventEditor from './components/HistoricalEventEditor';
import ExportButton from './components/ExportButton';
import { FamilyData, Person, HistoricalEvent } from './types/family';

function App() {
  // Sample data for testing
  const [familyData, setFamilyData] = useState<FamilyData>([
    {
      id: 'root-0',
      generation: 0,
      position: 0,
      name: 'Root Person',
      birthDate: '1990',
    },
    {
      id: 'parent-0',
      generation: 1,
      position: 0,
      name: 'Parent One',
      birthDate: '1965',
    },
    {
      id: 'parent-1',
      generation: 1,
      position: 1,
      name: 'Parent Two',
      birthDate: '1967',
    },
    {
      id: 'grandparent-0',
      generation: 2,
      position: 0,
      name: 'Grandparent A',
      birthDate: '1940',
    },
    {
      id: 'grandparent-1',
      generation: 2,
      position: 1,
      name: 'Grandparent B',
      birthDate: '1942',
    },
    {
      id: 'grandparent-2',
      generation: 2,
      position: 2,
      name: 'Grandparent C',
      birthDate: '1945',
    },
    {
      id: 'grandparent-3',
      generation: 2,
      position: 3,
      name: 'Grandparent D',
      birthDate: '1947',
    },
  ]);

  // const [selectedPerson, setSelectedPerson] = useState<Person | null>(null);
  const [editingPerson, setEditingPerson] = useState<Person | null>(null);
  const [editingEvent, setEditingEvent] = useState<HistoricalEvent | null>(null);
  const [backgroundImage, setBackgroundImage] = useState<string | undefined>(undefined);
  const [zoomLevel, setZoomLevel] = useState<number>(1);
  const [panX, setPanX] = useState<number>(0);
  const [panY, setPanY] = useState<number>(0);
  const [isDragging, setIsDragging] = useState<boolean>(false);
  const [dragStart, setDragStart] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const [generationYears, setGenerationYears] = useState<{ [generation: number]: string }>({
    1: '1970-2000',
    2: '1940-1970', 
    3: '1910-1940',
    4: '1880-1910',
    5: '1850-1880'
  });
  const [historicalEvents, setHistoricalEvents] = useState<HistoricalEvent[]>([
    { id: '1', title: 'World War II', year: '1939', description: 'Global conflict' },
    { id: '2', title: 'Moon Landing', year: '1969', description: 'First human on moon' },
    { id: '3', title: 'Berlin Wall Falls', year: '1989', description: 'End of Cold War' },
    { id: '4', title: 'Internet Birth', year: '1991', description: 'World Wide Web' },
  ]);
  const svgRef = useRef<SVGSVGElement>(null);

  const handlePersonClick = (generation: number, position: number) => {
    const person = familyData.find(
      (p) => p.generation === generation && p.position === position
    );
    
    if (person) {
      setEditingPerson(person);
    } else {
      // Create a new person if none exists
      const newPerson: Person = {
        id: `gen-${generation}-pos-${position}`,
        generation,
        position,
        name: '',
      };
      setEditingPerson(newPerson);
    }
  };

  const handleUpdatePerson = (updatedPerson: Person) => {
    setFamilyData((prev) => {
      const index = prev.findIndex(
        (p) => p.generation === updatedPerson.generation && p.position === updatedPerson.position
      );
      if (index >= 0) {
        const newData = [...prev];
        newData[index] = updatedPerson;
        return newData;
      } else {
        return [...prev, updatedPerson];
      }
    });
    setEditingPerson(null);
  };

  const handleBackgroundUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (e) => {
        setBackgroundImage(e.target?.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleEventClick = (eventId: string) => {
    const event = historicalEvents.find(e => e.id === eventId);
    if (event) {
      setEditingEvent(event);
    }
  };

  const handleUpdateEvent = (updatedEvent: HistoricalEvent) => {
    setHistoricalEvents(prev => 
      prev.map(event => 
        event.id === updatedEvent.id ? updatedEvent : event
      )
    );
    setEditingEvent(null);
  };

  const handleDeleteEvent = (eventId: string) => {
    setHistoricalEvents(prev => prev.filter(event => event.id !== eventId));
    setEditingEvent(null);
  };

  const handleAddEvent = () => {
    const newEvent: HistoricalEvent = {
      id: `event-${Date.now()}`,
      title: 'New Event',
      year: new Date().getFullYear().toString(),
    };
    setHistoricalEvents(prev => [...prev, newEvent]);
    setEditingEvent(newEvent);
  };

  const handleZoomIn = () => {
    setZoomLevel(prev => Math.min(prev * 1.2, 3)); // Max 3x zoom
  };

  const handleZoomOut = () => {
    setZoomLevel(prev => Math.max(prev / 1.2, 0.3)); // Min 0.3x zoom
  };

  const handleZoomReset = () => {
    setZoomLevel(1);
    setPanX(0);
    setPanY(0);
  };

  const handleWheel = (e: React.WheelEvent) => {
    e.preventDefault();
    const delta = e.deltaY > 0 ? 1 / 1.1 : 1.1;
    setZoomLevel(prev => Math.min(Math.max(prev * delta, 0.3), 3));
  };

  const handleYearEdit = (generation: number, currentYear: string) => {
    const newYear = prompt(`Edit year range for generation ${generation}:`, currentYear);
    if (newYear && newYear.trim() !== '') {
      setGenerationYears(prev => ({
        ...prev,
        [generation]: newYear.trim()
      }));
    }
  };

  const handleMouseDown = (e: React.MouseEvent) => {
    if (zoomLevel > 1) { // Only enable panning when zoomed in
      setIsDragging(true);
      setDragStart({ x: e.clientX - panX, y: e.clientY - panY });
    }
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (isDragging && zoomLevel > 1) {
      setPanX(e.clientX - dragStart.x);
      setPanY(e.clientY - dragStart.y);
    }
  };

  const handleMouseUp = () => {
    setIsDragging(false);
  };

  // const getGenerationLabel = (gen: number): string => {
  //   switch (gen) {
  //     case 0:
  //       return 'Root Person';
  //     case 1:
  //       return 'Parents';
  //     case 2:
  //       return 'Grandparents';
  //     case 3:
  //       return 'Great-Grandparents';
  //     default:
  //       return `Generation ${gen}`;
  //   }
  // };

  return (
    <div className="flex h-screen w-screen overflow-hidden">
      {/* Sidebar - Control Center */}
      <aside className="w-80 bg-white border-r border-gray-200 p-6 overflow-y-auto flex flex-col">
        <h1 className="text-2xl font-serif font-bold mb-6 text-gray-800">
          Ancestry Canvas
        </h1>

        {/* Export Button - Always visible at top */}
        <div className="mb-6">
          <ExportButton svgRef={svgRef} />
        </div>

        {/* Zoom Controls */}
        <div className="mb-6 p-4 bg-blue-50 rounded-lg border border-blue-200">
          <h3 className="font-semibold text-sm text-blue-800 mb-2">
            Canvas Zoom
          </h3>
          <div className="flex items-center justify-between mb-2">
            <button
              onClick={handleZoomOut}
              className="px-3 py-1 bg-blue-100 text-blue-800 rounded hover:bg-blue-200 text-sm"
            >
              -
            </button>
            <span className="text-sm text-blue-700 font-mono">
              {Math.round(zoomLevel * 100)}%
            </span>
            <button
              onClick={handleZoomIn}
              className="px-3 py-1 bg-blue-100 text-blue-800 rounded hover:bg-blue-200 text-sm"
            >
              +
            </button>
          </div>
          <button
            onClick={handleZoomReset}
            className="w-full text-xs bg-blue-200 text-blue-800 py-1 rounded hover:bg-blue-300"
          >
            Reset View
          </button>
        </div>

        {/* Background Upload */}
        <div className="mb-6 p-4 bg-amber-50 rounded-lg border border-amber-200">
          <h3 className="font-semibold text-sm text-amber-800 mb-2">
            Background Canvas
          </h3>
          <p className="text-xs text-amber-700 mb-3">
            Upload a subtle background image to give your ancestry tree a canvas-like feel.
          </p>
          <input
            type="file"
            accept="image/*"
            onChange={handleBackgroundUpload}
            className="block w-full text-xs text-gray-500 file:mr-3 file:py-2 file:px-3 file:rounded-full file:border-0 file:text-xs file:font-semibold file:bg-amber-100 file:text-amber-700 hover:file:bg-amber-200"
          />
          {backgroundImage && (
            <button
              onClick={() => setBackgroundImage(undefined)}
              className="mt-2 text-xs text-red-600 hover:text-red-800"
            >
              Remove Background
            </button>
          )}
        </div>

        <div className="flex-1 overflow-y-auto">
        {editingPerson ? (
          <PersonEditor
            person={editingPerson}
            onUpdate={handleUpdatePerson}
            onClose={() => setEditingPerson(null)}
          />
        ) : editingEvent ? (
          <HistoricalEventEditor
            event={editingEvent}
            onUpdate={handleUpdateEvent}
            onDelete={handleDeleteEvent}
            onClose={() => setEditingEvent(null)}
          />
        ) : (
          <div className="space-y-4">
            <div className="p-4 bg-gray-50 rounded-lg">
              <h2 className="font-semibold text-sm text-gray-700 mb-2">
                Step 1: Root Person
              </h2>
              <p className="text-xs text-gray-500 mb-2">
                Click on the center circle to add the root person.
              </p>
              <button
                onClick={() => handlePersonClick(0, 0)}
                className="text-xs text-blue-600 hover:text-blue-800"
              >
                Edit Root Person →
              </button>
            </div>

            <div className="p-4 bg-gray-50 rounded-lg">
              <h2 className="font-semibold text-sm text-gray-700 mb-2">
                Step 2: Parents
              </h2>
              <p className="text-xs text-gray-500 mb-2">
                Click on the segments in the second ring to add parents.
              </p>
              <div className="flex gap-2">
                <button
                  onClick={() => handlePersonClick(1, 0)}
                  className="text-xs text-blue-600 hover:text-blue-800"
                >
                  Parent 1 →
                </button>
                <button
                  onClick={() => handlePersonClick(1, 1)}
                  className="text-xs text-blue-600 hover:text-blue-800"
                >
                  Parent 2 →
                </button>
              </div>
            </div>

            <div className="p-4 bg-gray-50 rounded-lg">
              <h2 className="font-semibold text-sm text-gray-700 mb-2">
                Step 3: Grandparents
              </h2>
              <p className="text-xs text-gray-500 mb-2">
                Click on segments in the third ring to add grandparents.
              </p>
              <div className="flex flex-wrap gap-2">
                {[0, 1, 2, 3].map((pos) => (
                  <button
                    key={pos}
                    onClick={() => handlePersonClick(2, pos)}
                    className="text-xs text-blue-600 hover:text-blue-800"
                  >
                    GP {pos + 1} →
                  </button>
                ))}
              </div>
            </div>

            <div className="p-4 bg-gray-50 rounded-lg">
              <h2 className="font-semibold text-sm text-gray-700 mb-2">
                Step 4: Great-Grandparents
              </h2>
              <p className="text-xs text-gray-500 mb-2">
                Click on segments in the fourth ring to add great-grandparents.
              </p>
              <div className="flex flex-wrap gap-2">
                {[0, 1, 2, 3, 4, 5, 6, 7].map((pos) => (
                  <button
                    key={pos}
                    onClick={() => handlePersonClick(3, pos)}
                    className="text-xs text-blue-600 hover:text-blue-800"
                  >
                    GGP {pos + 1} →
                  </button>
                ))}
              </div>
            </div>

            <div className="p-4 bg-gray-50 rounded-lg">
              <h2 className="font-semibold text-sm text-gray-700 mb-2">
                Step 5: Great-Great-Grandparents
              </h2>
              <p className="text-xs text-gray-500 mb-2">
                Click on segments in the outer ring to add great-great-grandparents.
              </p>
              <div className="flex flex-wrap gap-2">
                {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15].map((pos) => (
                  <button
                    key={pos}
                    onClick={() => handlePersonClick(4, pos)}
                    className="text-xs text-blue-600 hover:text-blue-800"
                  >
                    GGGP {pos + 1} →
                  </button>
                ))}
              </div>
            </div>

            <div className="p-4 bg-green-50 rounded-lg border border-green-200 mb-4">
              <h3 className="font-semibold text-sm text-green-800 mb-2">
                Timeline Years
              </h3>
              <p className="text-xs text-green-700 mb-3">
                Click the year labels above the center to edit time periods for each generation.
              </p>
              <div className="space-y-1">
                {Object.entries(generationYears).map(([gen, year]) => (
                  <button
                    key={gen}
                    onClick={() => handleYearEdit(parseInt(gen), year)}
                    className="block w-full text-left text-xs text-green-700 hover:text-green-900 hover:bg-green-100 px-2 py-1 rounded"
                  >
                    Generation {gen}: {year}
                  </button>
                ))}
              </div>
            </div>

            <div className="p-4 bg-amber-50 rounded-lg border border-amber-200">
              <div className="flex justify-between items-center mb-2">
                <h2 className="font-semibold text-sm text-amber-800">
                  Historical Events
                </h2>
                <button
                  onClick={handleAddEvent}
                  className="text-xs bg-amber-200 text-amber-800 px-2 py-1 rounded hover:bg-amber-300"
                >
                  + Add Event
                </button>
              </div>
              <p className="text-xs text-amber-700 mb-3">
                Click on event circles in the canvas to edit them, or add new historical events.
              </p>
              <div className="space-y-1">
                {historicalEvents.map((event) => (
                  <button
                    key={event.id}
                    onClick={() => handleEventClick(event.id)}
                    className="block w-full text-left text-xs text-amber-700 hover:text-amber-900 hover:bg-amber-100 px-2 py-1 rounded"
                  >
                    {event.year}: {event.title}
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}
        </div>
      </aside>

      {/* Main View - Live Canvas */}
      <main className="flex-1 bg-gray-100 flex items-center justify-center p-8 overflow-hidden">
        <div 
          className="w-full h-full max-w-4xl max-h-4xl shadow-2xl transition-transform duration-200 ease-in-out"
          style={{
            transform: `scale(${zoomLevel}) translate(${panX}px, ${panY}px)`,
            transformOrigin: 'center center',
            cursor: zoomLevel > 1 ? (isDragging ? 'grabbing' : 'grab') : 'default'
          }}
          onWheel={handleWheel}
          onMouseDown={handleMouseDown}
          onMouseMove={handleMouseMove}
          onMouseUp={handleMouseUp}
          onMouseLeave={handleMouseUp}
        >
          <AncestryCanvas
            ref={svgRef}
            familyData={familyData}
            historicalEvents={historicalEvents}
            onSegmentClick={handlePersonClick}
            onEventClick={handleEventClick}
            onYearEdit={handleYearEdit}
            generationYears={generationYears}
            watermarkUrl={backgroundImage}
            watermarkOpacity={0.25}
          />
        </div>
      </main>
    </div>
  );
}

export default App;

