export interface CurrentUserProfile {
  id: number;
  email: string;
  fullName: string;
  role: string;
  isActive: boolean;
  companyName: string | null;
  iecCode: string | null;
  country: string | null;
  bankName: string | null;
  branch: string | null;
  swiftCode: string | null;
  createDate: string | null;
  updatedDate: string | null;
  isDeleted: boolean;
}
