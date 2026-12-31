export interface SampleRequest {
  id: string;
  label: string;
  text: string;
}

export const SAMPLE_REQUESTS: SampleRequest[] = [
  {
    id: "home-automation",
    label: "Smart home system",
    text: "I want to build an AI-powered home automation system that controls lights, fans and water motors using a mobile application. It should also monitor the water tank and send alerts.",
  },
  {
    id: "healthcare",
    label: "Clinic patient system",
    text: "We need a patient management system for our clinic. Doctors and reception staff currently track appointments and patient records in paper files, and patients call the front desk to book or reschedule visits. We want reminders and a way for patients to see their appointments.",
  },
  {
    id: "ecommerce",
    label: "Bakery online store",
    text: "An online store for my bakery: customers browse cakes, order online, and pay by card. We need to manage products, stock, and pickup orders. Launch before Mother's Day. Small budget.",
  },
  {
    id: "education",
    label: "School learning platform",
    text: "We need a learning management system for our school. Teachers upload lessons and assignments, students submit homework and take quizzes, and parents want to see attendance and progress. Students mostly use shared tablets.",
  },
  {
    id: "software",
    label: "Developer workflow tool",
    text: "Build an issue tracking and release dashboard for our software development team. Developers use GitHub and Jira, and we need to see pull requests, builds, and sprint progress in one place. Must connect to GitHub and our CI server.",
  },
  {
    id: "salon",
    label: "Salon booking",
    text: "We need a booking system for our hair salon. Clients keep calling to book appointments and we lose track of who's coming in. We want something they can use on their phones.",
  },
];
