export interface Product {
  id: string;
  name: string;
  type: BazinType;
  brand: string;
  description: string;
  price: number;
  discountPrice?: number;
  images: string[];
  sizes: string[];
  colors: string[];
  stock: number;
  rating: number;
  createdAt: Date;
}

export enum BazinType {
  RICHE = 'Riche',
  DAMAS = 'Damas',
  BRODE = 'Brodé',
  UNISEXE = 'Unisexe',
  ACCESSOIRE = 'Accessoire'
}
