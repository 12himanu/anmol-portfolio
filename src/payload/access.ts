import type { Access, FieldAccess } from "payload";

type Role = "admin" | "editor";
type U = { role?: Role } | null | undefined;

/** Anyone (the public website) can read content */
export const anyone: Access = () => true;
/** Any signed-in dashboard user */
export const loggedIn: Access = ({ req }) => Boolean(req.user);
/** Admins only */
export const admins: Access = ({ req }) => (req.user as U)?.role === "admin";
export const adminsField: FieldAccess = ({ req }) => (req.user as U)?.role === "admin";
/** Admins, or the user editing their own account */
export const adminsOrSelf: Access = ({ req }) => {
  const user = req.user as (U & { id?: string | number }) | null;
  if (!user) return false;
  if (user.role === "admin") return true;
  return { id: { equals: user.id } };
};

/** Standard content permissions: public read, editors write */
export const contentAccess = { read: anyone, create: loggedIn, update: loggedIn, delete: loggedIn };
