import React, { useState, useCallback } from 'react';
import Cropper, { Area } from 'react-easy-crop';
import { Person, CropArea } from '../types/family';

interface PersonEditorProps {
  person: Person | null;
  onUpdate: (person: Person) => void;
  onClose: () => void;
}

const PersonEditor: React.FC<PersonEditorProps> = ({ person, onUpdate, onClose }) => {
  const [name, setName] = useState(person?.name || '');
  const [birthDate, setBirthDate] = useState(person?.birthDate || '');
  const [deathDate, setDeathDate] = useState(person?.deathDate || '');
  const [occupation, setOccupation] = useState(person?.occupation || '');
  const [siblingsText, setSiblingsText] = useState(person?.siblings?.join(', ') || '');
  const [imageSrc, setImageSrc] = useState<string | null>(person?.imageUrl || null);
  const [crop, setCrop] = useState({ x: 0, y: 0 });
  const [zoom, setZoom] = useState(1);
  const [croppedAreaPixels, setCroppedAreaPixels] = useState<Area | null>(null);

  React.useEffect(() => {
    if (person) {
      setName(person.name);
      setBirthDate(person.birthDate || '');
      setDeathDate(person.deathDate || '');
      setOccupation(person.occupation || '');
      setSiblingsText(person.siblings?.join(', ') || '');
      setImageSrc(person.imageUrl || null);
    }
  }, [person]);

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
    if (!person) return;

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

    // Parse siblings from comma-separated text
    const siblings = siblingsText
      .split(',')
      .map(s => s.trim())
      .filter(s => s.length > 0);

    onUpdate({
      ...person,
      name,
      birthDate,
      deathDate,
      occupation: occupation || undefined,
      siblings: siblings.length > 0 ? siblings : undefined,
      imageUrl: finalImageUrl || undefined,
      imageCrop: cropData,
    });
    onClose();
  };

  if (!person) {
    return null;
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-semibold text-gray-800">
          Edit {person.generation === 0 ? 'Root Person' : `Generation ${person.generation}`}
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
          Name
        </label>
        <input
          type="text"
          value={name}
          onChange={(e) => setName(e.target.value)}
          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
          placeholder="Enter name"
        />
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Birth Date
          </label>
          <input
            type="text"
            value={birthDate}
            onChange={(e) => setBirthDate(e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            placeholder="e.g., 1940"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Death Date
          </label>
          <input
            type="text"
            value={deathDate}
            onChange={(e) => setDeathDate(e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            placeholder="e.g., 2020"
          />
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Occupation
        </label>
        <input
          type="text"
          value={occupation}
          onChange={(e) => setOccupation(e.target.value)}
          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
          placeholder="e.g., Physician, Teacher"
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Siblings (comma-separated)
        </label>
        <input
          type="text"
          value={siblingsText}
          onChange={(e) => setSiblingsText(e.target.value)}
          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
          placeholder="e.g., John, Mary, Robert"
        />
        <p className="text-xs text-gray-500 mt-1">
          Enter sibling names separated by commas
        </p>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Photo
        </label>
        <input
          type="file"
          accept="image/*"
          onChange={handleImageUpload}
          className="block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-md file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100"
        />

        {imageSrc && (
          <div className="mt-4 relative bg-gray-100 rounded-lg overflow-hidden" style={{ height: '300px' }}>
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
      </div>

      <div className="flex gap-2">
        <button
          onClick={handleSave}
          className="flex-1 bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500"
        >
          Save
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

export default PersonEditor;

