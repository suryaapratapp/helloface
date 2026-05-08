import { User } from "@/types/domain";

export const demoUsers: User[] = [
  {
    id: "usr-admin",
    name: "Amelia Hart",
    email: "admin@helloface.demo",
    role: "admin",
    facility: "St. Anne's Hospital",
    avatarInitials: "AH",
  },
  {
    id: "usr-supervisor",
    name: "Noah Patel",
    email: "supervisor@helloface.demo",
    role: "supervisor",
    facility: "Northside Decontamination Hub",
    avatarInitials: "NP",
  },
  {
    id: "usr-operational",
    name: "Sara Lewis",
    email: "operator@helloface.demo",
    role: "operational",
    facility: "St. Anne's Hospital",
    avatarInitials: "SL",
  },
  {
    id: "usr-laundry",
    name: "David Owusu",
    email: "laundry@helloface.demo",
    role: "laundry",
    facility: "Mercy Health Centre",
    avatarInitials: "DO",
  },
];
