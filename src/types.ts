export type SpaceStatus = "available" | "occupied" | "mine";

export interface ParkingSpace {
  id: string;
  number: string;
  floor: string;
  block: string;
  owner: string;
  ownerName: string;
  ownerUid: string;
  status: SpaceStatus;
  pricePerMinute?: number;
  pricePerHour: number;
  pricePerDay: number;
  pricePerMonth: number;
  position: [number, number, number]; // x, y, z in 3D space
  createdAt?: string;
}

export interface Reservation {
  id: string;
  spaceId: string;
  lesseeUid: string;
  lesseeApartment: string;
  lessorUid: string;
  carPlate: string;
  startTime: string; // ISO string
  endTime: string; // ISO string
  totalPrice: number;
  status: "active" | "completed" | "cancelled";
  penalty?: number;
  createdAt?: string;
}

export interface User {
  id: string;
  name: string;
  cpf: string;
  email: string;
  apartment: string;
  block: string;
  balance: number;
  createdAt?: string;
}

export interface Notification {
  id: string;
  userId: string;
  title: string;
  message: string;
  read: boolean;
  createdAt: string;
}
