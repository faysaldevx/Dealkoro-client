import "server-only";
import { betterAuth } from "better-auth";
import { mongodbAdapter } from "@better-auth/mongo-adapter";
import { APIError, createAuthMiddleware } from "better-auth/api";
import { jwt } from "better-auth/plugins";
import { MongoClient } from "mongodb";
import { passwordProblem } from "./password";

const client = new MongoClient(process.env.MONGODB_URI!);
const db = client.db(process.env.DB_NAME);
const baseURL = process.env.BETTER_AUTH_URL?.trim().replace(/\/+$/, "");
const google = process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET;

export const auth = betterAuth({
  baseURL,
  database: mongodbAdapter(db, { client }),
  emailAndPassword: { enabled: true, minPasswordLength: 6 },
  user: {
    modelName: "users",
    fields: { image: "profileImage" },
    additionalFields: {
      // What the visitor picked at sign-up. It only ever decides between "user" and a pending "seller".
      accountType: { type: "string", required: false, input: true, returned: false },
      role: { type: "string", required: false, defaultValue: "user", input: false },
      sellerStatus: { type: "string", required: false, input: false },
      isBanned: { type: "boolean", required: false, defaultValue: false, input: false },
    },
  },
  socialProviders: google
    ? { google: { clientId: process.env.GOOGLE_CLIENT_ID!, clientSecret: process.env.GOOGLE_CLIENT_SECRET! } }
    : {},
  // Profile edits go through the Express API, which validates them.
  disabledPaths: ["/update-user"],
  hooks: {
    before: createAuthMiddleware(async (ctx) => {
      const password = ctx.path === "/sign-up/email" ? ctx.body?.password : ctx.body?.newPassword;
      if (typeof password !== "string") return;
      const problem = passwordProblem(password);
      if (problem) throw new APIError("BAD_REQUEST", { message: problem });
    }),
  },
  databaseHooks: {
    user: {
      create: {
        before: async (user) => {
          const isSeller = user.accountType === "seller";
          return {
            data: { ...user, role: isSeller ? "seller" : "user", sellerStatus: isSeller ? "pending" : null, isBanned: false },
          };
        },
      },
    },
    session: {
      create: {
        before: async (session) => {
          const user = await auth.$context.then((ctx) => ctx.internalAdapter.findUserById(session.userId));
          if ((user as { isBanned?: boolean } | null)?.isBanned) {
            throw new APIError("FORBIDDEN", { message: "This account has been suspended. Contact support for help." });
          }
        },
      },
    },
  },
  plugins: [
    jwt({
      jwt: {
        issuer: baseURL,
        audience: baseURL,
        expirationTime: "15m",
        definePayload: ({ user }) => ({ email: user.email, role: user.role }),
      },
    }),
  ],
  session: {
    expiresIn: 7 * 24 * 60 * 60,
    // Short, so role changes and bans reach the UI quickly.
    cookieCache: { enabled: true, strategy: "jwt", maxAge: 5 * 60 },
  },
});
