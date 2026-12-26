import { getInitials } from "@/lib/utils";

export interface CurrentUser {
  name: string;
  firstName: string;
  email: string;
  grade: string;
  initials: string;
}

const FULL_NAME = "Mahmoud";

export const CURRENT_USER: CurrentUser = {
  name: FULL_NAME,
  firstName: FULL_NAME.split(" ")[0],
  email: "mahmoud@nutshell.edu",
  grade: "Grade 11",
  initials: getInitials(FULL_NAME),
};
