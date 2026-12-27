export type AvailabilitySlot = {
  date: string;
  times: string[];
};

export type Availability = {
  weekOf: string;
  dates: AvailabilitySlot[];
};

export type SetAvailabilityBody = {
  weekOf: string;
  dates: AvailabilitySlot[];
};

export type OpenSlot = {
  date: string;
  times: string[];
};
