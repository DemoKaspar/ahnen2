import { jsPDF } from 'jspdf';

/**
 * Export the SVG canvas to a high-resolution PDF
 * @param svgElement - The SVG element to export
 * @param filename - Name for the exported PDF file
 * @param paperSize - Paper size ('A2' or 'A1')
 */
export async function exportToPDF(
  svgElement: SVGSVGElement,
  filename: string = 'ancestry-canvas',
  paperSize: 'A2' | 'A1' = 'A2'
): Promise<void> {
  try {
    // Paper dimensions in mm (ISO 216 standard)
    const paperSizes = {
      A2: { width: 420, height: 594 }, // A2: 420 × 594 mm
      A1: { width: 594, height: 841 }, // A1: 594 × 841 mm
    };

    const dimensions = paperSizes[paperSize];
    
    // Create PDF with the specified paper size
    // Using landscape orientation for better fit of circular chart
    const pdf = new jsPDF({
      orientation: dimensions.width > dimensions.height ? 'landscape' : 'portrait',
      unit: 'mm',
      format: [dimensions.width, dimensions.height],
    });

    // Calculate scaling to fit SVG (1000x1000 viewBox) into PDF
    // Add some margin (10mm on each side)
    const margin = 10;
    const availableWidth = dimensions.width - margin * 2;
    const availableHeight = dimensions.height - margin * 2;
    
    // Use the smaller dimension to maintain aspect ratio
    const scale = Math.min(availableWidth, availableHeight) / 1000;
    const scaledWidth = 1000 * scale;
    const scaledHeight = 1000 * scale;
    
    // Center the SVG on the page
    const x = (dimensions.width - scaledWidth) / 2;
    const y = (dimensions.height - scaledHeight) / 2;

    // Clone the SVG to avoid modifying the original
    const clonedSvg = svgElement.cloneNode(true) as SVGSVGElement;
    
    // Ensure the cloned SVG has proper dimensions
    clonedSvg.setAttribute('width', '1000');
    clonedSvg.setAttribute('height', '1000');
    clonedSvg.setAttribute('viewBox', '0 0 1000 1000');

    // Convert SVG to high-resolution canvas, then to PDF
    // This ensures print-quality output (300 DPI)
    const svgData = new XMLSerializer().serializeToString(clonedSvg);
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    
    if (!ctx) {
      throw new Error('Could not get canvas context');
    }

    // High resolution for print (300 DPI)
    // A2 at 300 DPI: 420mm = 4961px, 594mm = 7016px
    // We'll scale based on the target size
    const dpi = 300;
    const mmToPx = dpi / 25.4; // Convert mm to pixels at 300 DPI
    const canvasWidth = scaledWidth * mmToPx;
    const canvasHeight = scaledHeight * mmToPx;
    
    canvas.width = canvasWidth;
    canvas.height = canvasHeight;

    // Fill background
    ctx.fillStyle = '#FDF5E6';
    ctx.fillRect(0, 0, canvasWidth, canvasHeight);

    // Create image from SVG
    const img = new Image();
    const svgBlob = new Blob([svgData], { type: 'image/svg+xml;charset=utf-8' });
    const url = URL.createObjectURL(svgBlob);

    await new Promise<void>((resolve, reject) => {
      img.onload = () => {
        ctx.drawImage(img, 0, 0, canvasWidth, canvasHeight);
        URL.revokeObjectURL(url);
        
        // Add canvas image to PDF at high resolution
        const imgData = canvas.toDataURL('image/png', 1.0);
        pdf.addImage(imgData, 'PNG', x, y, scaledWidth, scaledHeight, undefined, 'FAST');
        resolve();
      };
      img.onerror = () => {
        URL.revokeObjectURL(url);
        reject(new Error('Failed to load SVG image'));
      };
      img.src = url;
    });

    // Save the PDF
    pdf.save(`${filename}.pdf`);
  } catch (error) {
    console.error('Error exporting to PDF:', error);
    throw new Error('Failed to export PDF. Please try again.');
  }
}

/**
 * Export the SVG canvas to a high-resolution PNG
 * @param svgElement - The SVG element to export
 * @param filename - Name for the exported PNG file
 * @param scale - Scale factor for resolution (default: 2 for 2x resolution)
 */
export function exportToPNG(
  svgElement: SVGSVGElement,
  filename: string = 'ancestry-canvas',
  scale: number = 2
): void {
  try {
    const svgData = new XMLSerializer().serializeToString(svgElement);
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    
    if (!ctx) {
      throw new Error('Could not get canvas context');
    }

    // Set canvas size with scale factor for high resolution
    const width = 1000 * scale;
    const height = 1000 * scale;
    canvas.width = width;
    canvas.height = height;

    // Create image from SVG
    const img = new Image();
    const svgBlob = new Blob([svgData], { type: 'image/svg+xml;charset=utf-8' });
    const url = URL.createObjectURL(svgBlob);

    img.onload = () => {
      // Draw image to canvas
      ctx.fillStyle = '#FDF5E6'; // Background color
      ctx.fillRect(0, 0, width, height);
      ctx.drawImage(img, 0, 0, width, height);

      // Convert to blob and download
      canvas.toBlob((blob) => {
        if (blob) {
          const link = document.createElement('a');
          link.download = `${filename}.png`;
          link.href = URL.createObjectURL(blob);
          link.click();
          URL.revokeObjectURL(link.href);
        }
        URL.revokeObjectURL(url);
      }, 'image/png');
    };

    img.onerror = () => {
      URL.revokeObjectURL(url);
      throw new Error('Failed to load SVG image');
    };

    img.src = url;
  } catch (error) {
    console.error('Error exporting to PNG:', error);
    throw new Error('Failed to export PNG. Please try again.');
  }
}

