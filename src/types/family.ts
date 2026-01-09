/**
 * Crop area data for react-easy-crop
 */
export interface CropArea {
  x: number;
  y: number;
  width: number;
  height: number;
}

/**
 * Represents a historical event
 */
export interface HistoricalEvent {
  id: string;
  title: string;
  year: string;
  description?: string;
  imageUrl?: string;
  imageCrop?: CropArea; // Crop data for the image
}

/**
 * Represents a person in the family tree
 */
export interface Person {
  id: string;
  generation: number; // 0 = root, 1 = parents, 2 = grandparents, 3 = great-grandparents, 4 = great-great-grandparents
  position: number; // Position index within the generation (0-indexed)
  name: string;
  birthDate?: string;
  deathDate?: string;
  imageUrl?: string;
  imageCrop?: CropArea; // Crop data for the image
  occupation?: string;
  siblings?: string[]; // Array of sibling names
}

/**
 * Family data structure - flat array of persons
 */
export type FamilyData = Person[];

