// env.d.ts
declare module "*.css";

declare namespace NodeJS {
  interface ProcessEnv {
    DATABASE_URL: string;
    NEXT_PUBLIC_API_URL: string;
    BETTER_AUTH_SECRET: string;
  }
}
