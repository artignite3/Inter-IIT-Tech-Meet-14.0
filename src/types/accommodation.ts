export type Gender = "MALE" | "FEMALE";

export interface ProblemStatement {
  ps_id: string;
  name: string;
  level: string;
  memberCount: number;
}

export interface Member {
  id: string;
  firstName: string;
  lastName: string;
  gender: Gender | null;
  needsAccommodation: boolean | null;
}

export interface PSWithMembers {
  ps: ProblemStatement;
  members: Member[];
}

export interface AccommodationSubmitData {
  ps_id: string;
  ps_name: string;
  Accommodations: {
    memberId: string;
    gender: Gender;
    needsAccommodation: boolean;
  }[];
}