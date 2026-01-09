import React, { useState, useEffect, useRef } from 'react';
import { exportToPDF, exportToPNG } from '../utils/export';

interface ExportButtonProps {
  svgRef: React.RefObject<SVGSVGElement>;
}

const ExportButton: React.FC<ExportButtonProps> = ({ svgRef }) => {
  const [isExporting, setIsExporting] = useState(false);
  const [showMenu, setShowMenu] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  // Close menu when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setShowMenu(false);
      }
    };

    if (showMenu) {
      document.addEventListener('mousedown', handleClickOutside);
      return () => {
        document.removeEventListener('mousedown', handleClickOutside);
      };
    }
  }, [showMenu]);

  const handleExportPDF = async (paperSize: 'A2' | 'A1') => {
    if (!svgRef.current) {
      alert('Canvas not ready. Please try again.');
      return;
    }

    setIsExporting(true);
    try {
      await exportToPDF(svgRef.current, 'ancestry-canvas', paperSize);
    } catch (error) {
      alert('Failed to export PDF. Please try again.');
      console.error(error);
    } finally {
      setIsExporting(false);
      setShowMenu(false);
    }
  };

  const handleExportPNG = () => {
    if (!svgRef.current) {
      alert('Canvas not ready. Please try again.');
      return;
    }

    setIsExporting(true);
    try {
      exportToPNG(svgRef.current, 'ancestry-canvas', 3); // 3x resolution for high quality
    } catch (error) {
      alert('Failed to export PNG. Please try again.');
      console.error(error);
    } finally {
      setIsExporting(false);
      setShowMenu(false);
    }
  };

  return (
    <div className="relative">
      <button
        onClick={() => setShowMenu(!showMenu)}
        disabled={isExporting}
        className="w-full bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
      >
        {isExporting ? (
          <>
            <svg className="animate-spin h-4 w-4" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
            </svg>
            Exporting...
          </>
        ) : (
          <>
            <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
            </svg>
            Export
          </>
        )}
      </button>

      {showMenu && !isExporting && (
        <div ref={menuRef} className="absolute bottom-full left-0 mb-2 w-full bg-white border border-gray-200 rounded-md shadow-lg z-10">
          <div className="p-2">
            <div className="text-xs font-semibold text-gray-700 mb-2 px-2">Export as PDF</div>
            <button
              onClick={() => handleExportPDF('A2')}
              className="w-full text-left px-3 py-2 text-sm text-gray-700 hover:bg-gray-100 rounded"
            >
              PDF - A2 (420 × 594 mm)
            </button>
            <button
              onClick={() => handleExportPDF('A1')}
              className="w-full text-left px-3 py-2 text-sm text-gray-700 hover:bg-gray-100 rounded"
            >
              PDF - A1 (594 × 841 mm)
            </button>
            <div className="border-t border-gray-200 my-1"></div>
            <div className="text-xs font-semibold text-gray-700 mb-2 px-2">Export as Image</div>
            <button
              onClick={handleExportPNG}
              className="w-full text-left px-3 py-2 text-sm text-gray-700 hover:bg-gray-100 rounded"
            >
              PNG - High Resolution
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default ExportButton;

