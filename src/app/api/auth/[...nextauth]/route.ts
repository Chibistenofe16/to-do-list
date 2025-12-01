import NextAuth from "next-auth";
import GoogleProvider from "next-auth/providers/google";
import CredentialsProvider from "next-auth/providers/credentials";

// Simple in-memory store for demo (replace with database in production)
const users: any[] = [];

const authOptions = {
  providers: [
    GoogleProvider({
      clientId: process.env.GOOGLE_CLIENT_ID!,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET!,
      authorization: {
        params: {
          prompt: "consent",
          access_type: "offline",
          response_type: "code",
        },
      },
    }),
    CredentialsProvider({
      name: "credentials",
      credentials: {
        name: { label: "Name", type: "text", optional: true }, // Make name optional
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
      },
      async authorize(credentials) {
        // Validate credentials
        if (!credentials?.email || !credentials?.password) {
          throw new Error("Email and password are required");
        }

        // CHECK IF THIS IS SIGNUP OR LOGIN
        if (credentials.name) {
          // SIGNUP - Create new user
          if (credentials.password.length < 6) {
            throw new Error("Password must be at least 6 characters");
          }

          const existingUser = users.find(
            (user) => user.email === credentials.email
          );
          if (existingUser) {
            throw new Error("User already exists with this email");
          }

          const user = {
            id: Date.now().toString(),
            name: credentials.name,
            email: credentials.email,
            createdAt: new Date().toISOString(),
          };

          users.push(user);

          if (typeof window !== "undefined") {
            localStorage.setItem("taskflow-user", JSON.stringify(user));
            localStorage.setItem("taskflow-users", JSON.stringify(users));
          }

          return user;
        } else {
          // LOGIN - Find existing user
          const existingUser = users.find(
            (user) => user.email === credentials.email
          );

          if (!existingUser) {
            throw new Error("No account found with this email");
          }

          // In a real app, you would verify the password here
          // For demo, we'll just return the user
          return existingUser;
        }
      },
    }),
  ],
  callbacks: {
    async session({ session, token }: any) {
      if (session?.user) {
        session.user.id = token.sub;

        // Find user data and attach to session
        const userData = users.find(
          (user) => user.email === session.user.email
        );
        if (userData) {
          session.user.name = userData.name;
          session.user.fullName = userData.name;
        }
      }
      return session;
    },
    async jwt({ token, user, account }: any) {
      if (user) {
        token.id = user.id;
        token.name = user.name;
      }
      if (account) {
        token.accessToken = account.access_token;
      }
      return token;
    },
    async signIn({ user, account, profile }: any) {
      // For Google sign-in, store user data
      if (account?.provider === "google") {
        const existingUser = users.find((u) => u.email === user.email);
        if (!existingUser) {
          const newUser = {
            id: user.id,
            name: user.name || profile?.name || user.email.split("@")[0],
            email: user.email,
            createdAt: new Date().toISOString(),
          };
          users.push(newUser);

          if (typeof window !== "undefined") {
            localStorage.setItem("taskflow-user", JSON.stringify(newUser));
            localStorage.setItem("taskflow-users", JSON.stringify(users));
          }
        }
      }
      return true;
    },
  },
  pages: {
    signIn: "/pages/login",
    signUp: "/pages/signup",
    error: "/pages/login", // Redirect to login on error
  },
  session: {
    strategy: "jwt" as const,
  },
  debug: process.env.NODE_ENV === "development",
};

const handler = NextAuth(authOptions);

export { handler as GET, handler as POST };
