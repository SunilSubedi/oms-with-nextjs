import "better-auth";

declare module "better-auth" {
  interface Session {
    user: {
      id: string;
      name?: string;
      email?: string;
      image?: string | null;
      role: "USER" | "ADMIN";  // 👈 tell TS that role exists
    };
  }
}