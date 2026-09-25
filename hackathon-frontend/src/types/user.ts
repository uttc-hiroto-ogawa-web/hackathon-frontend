export type User = {
  id: string;
  displayName: string;
  email: string;
  photoUrl?: string;
  createdAt: string;
};

export type RegisterUserPayload = {
  displayName: string;
  email: string;
};
