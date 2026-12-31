export interface SampleRequest {
  id: string;
  label: string;
  text: string;
}

export const SAMPLE_REQUESTS: SampleRequest[] = [
  {
    id: "salon",
    label: "Salon booking",
    text: "We need a booking system for our hair salon. Clients keep calling to book appointments and we lose track of who's coming in. We want something they can use on their phones.",
  },
  {
    id: "warehouse",
    label: "Warehouse stock tool",
    text: "Our warehouse team tracks stock in a spreadsheet. It's error-prone and we can't see what's low until someone checks. Build a tool for the 12 staff in the warehouse, needs to work on tablets.",
  },
  {
    id: "bakery",
    label: "Bakery online store",
    text: "An online store for my bakery: customers order cakes, pay online, and we need a way to manage orders and pickup times. Launch before Mother's Day. Small budget.",
  },
];
