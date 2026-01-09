import React, { useState, useCallback } from 'react';
import Cropper, { Area } from 'react-easy-crop';
import { HistoricalEvent, CropArea } from '../types/family';

interface HistoricalEventEditorProps {
  event: HistoricalEvent | null;
  onUpdate: (event: HistoricalEvent) => void;
  onDelete: (eventId: string) => void;
  onClose: () => void;
}

const HistoricalEventEditor: React.FC<HistoricalEventEditorProps> = ({ 
  event, 
  onUpdate, 
  onDelete, 
  onClose 
}) => {
  const [title, setTitle] = useState(event?.title || '');
  const [year, setYear] = useState(event?.year || '');
  const [description, setDescription] = useState(event?.description || '');
  const [imageSrc, setImageSrc] = useState<string | null>(event?.imageUrl || null);
  const [crop, setCrop] = useState({ x: 0, y: 0 });
  const [zoom, setZoom] = useState(1);
  const [croppedAreaPixels, setCroppedAreaPixels] = useState<Area | null>(null);

  React.useEffect(() => {
    if (event) {
      setTitle(event.title);
      setYear(event.year);
      setDescription(event.description || '');
      setImageSrc(event.imageUrl || null);
    }
  }, [event]);

  const onCropComplete = useCallback((_croppedArea: Area, croppedAreaPixels: Area) => {
    setCroppedAreaPixels(croppedAreaPixels);
  }, []);

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = () => {
        setImageSrc(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const getCroppedImg = async (
    imageSrc: string,
    pixelCrop: Area
  ): Promise<string> => {
    const image = await createImage(imageSrc);
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');

    if (!ctx) {
      throw new Error('No 2d context');
    }

    canvas.width = pixelCrop.width;
    canvas.height = pixelCrop.height;

    ctx.drawImage(
      image,
      pixelCrop.x,
      pixelCrop.y,
      pixelCrop.width,
      pixelCrop.height,
      0,
      0,
      pixelCrop.width,
      pixelCrop.height
    );

    return new Promise((resolve) => {
      const dataUrl = canvas.toDataURL('image/jpeg', 0.8);
      resolve(dataUrl);
    });
  };

  const createImage = (url: string): Promise<HTMLImageElement> => {
    return new Promise((resolve, reject) => {
      const image = new Image();
      image.addEventListener('load', () => resolve(image));
      image.addEventListener('error', (error) => reject(error));
      image.src = url;
    });
  };

  const handleSave = async () => {
    if (!event) return;

    let finalImageUrl = imageSrc;
    let cropData: CropArea | undefined;

    // If we have a cropped area, create the cropped image
    if (imageSrc && croppedAreaPixels) {
      try {
        finalImageUrl = await getCroppedImg(imageSrc, croppedAreaPixels);
        cropData = {
          x: croppedAreaPixels.x,
          y: croppedAreaPixels.y,
          width: croppedAreaPixels.width,
          height: croppedAreaPixels.height,
        };
      } catch (error) {
        console.error('Error cropping image:', error);
      }
    }

    onUpdate({
      ...event,
      title,
      year,
      description: description || undefined,
      imageUrl: finalImageUrl || undefined,
      imageCrop: cropData,
    });
    onClose();
  };

  const handleDelete = () => {
    if (event && window.confirm('Are you sure you want to delete this historical event?')) {
      onDelete(event.id);
      onClose();
    }
  };

  if (!event) {
    return null;
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-semibold text-gray-800">
          Edit Historical Event
        </h3>
        <button
          onClick={onClose}
          className="text-gray-500 hover:text-gray-700"
        >
          ✕
        </button>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Title
        </label>
        <input
          type="text"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
          placeholder="e.g., World War II"
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Year
        </label>
        <input
          type="text"
          value={year}
          onChange={(e) => setYear(e.target.value)}
          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
          placeholder="e.g., 1939"
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Description (optional)
        </label>
        <textarea
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
          rows={3}
          placeholder="Brief description of the event"
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Event Image (optional)
        </label>
        <input
          type="file"
          accept="image/*"
          onChange={handleImageUpload}
          className="block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-md file:border-0 file:text-sm file:font-semibold file:bg-amber-50 file:text-amber-700 hover:file:bg-amber-100"
        />

        {imageSrc && (
          <div className="mt-4 relative bg-gray-100 rounded-lg overflow-hidden" style={{ height: '200px' }}>
            <Cropper
              image={imageSrc}
              crop={crop}
              zoom={zoom}
              aspect={1}
              onCropChange={setCrop}
              onZoomChange={setZoom}
              onCropComplete={onCropComplete}
              cropShape="round"
            />
          </div>
        )}

        {imageSrc && (
          <button
            onClick={() => setImageSrc(null)}
            className="mt-2 text-sm text-red-600 hover:text-red-800"
          >
            Remove Image
          </button>
        )}
      </div>

      <div className="flex gap-2">
        <button
          onClick={handleSave}
          className="flex-1 bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500"
        >
          Save
        </button>
        <button
          onClick={handleDelete}
          className="px-4 py-2 bg-red-600 text-white rounded-md hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-red-500"
        >
          Delete
        </button>
        <button
          onClick={onClose}
          className="px-4 py-2 border border-gray-300 rounded-md hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-gray-500"
        >
          Cancel
        </button>
      </div>
    </div>
  );
};

export default HistoricalEventEditor;