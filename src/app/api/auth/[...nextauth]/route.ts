import NextAuth from "next-auth";
import GoogleProvider from "next-auth/providers/google";
import CredentialsProvider from "next-auth/providers/credentials";
import { createClient } from "../../../../../lib/supabase/server";
import bcrypt from "bcryptjs";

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
        name: { label: "Name", type: "text", optional: true },
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
      },
      async authorize(credentials) {
        try {
          if (!credentials?.email || !credentials?.password) {
            throw new Error("Email and password are required");
          }

          const supabase = createClient();

          // CHECK IF THIS IS SIGNUP OR LOGIN
          if (credentials.name) {
            // SIGNUP - Create new user
            if (credentials.password.length < 6) {
              throw new Error("Password must be at least 6 characters");
            }

            // Check if user already exists
            const { data: existingUser } = await supabase
              .from("users")
              .select("*")
              .eq("email", credentials.email)
              .single();

            if (existingUser) {
              throw new Error("User already exists with this email");
            }

            // Hash password
            const hashedPassword = await bcrypt.hash(credentials.password, 10);

            // Create new user WITH password hash
            const { data: user, error: createError } = await supabase
              .from("users")
              .insert([
                {
                  email: credentials.email,
                  name: credentials.name,
                  password_hash: hashedPassword, // ✅ STORE THE HASH
                },
              ])
              .select()
              .single();

            if (createError) {
              console.error("Error creating user:", createError);
              throw new Error("Failed to create account");
            }

            // Create default settings for the user
            await supabase.from("user_settings").insert([
              {
                user_id: user.id,
                reminders: {
                  taskDueReminders: true,
                  dailyDigest: false,
                  reminderTime: "09:00",
                },
                notifications: {
                  pushNotifications: true,
                  emailNotifications: false,
                },
                alerts: {
                  enabled: true,
                  sound: true,
                },
              },
            ]);

            return {
              id: user.id,
              email: user.email,
              name: user.name,
            };
          } else {
            // LOGIN - Find existing user and VERIFY password
            const { data: user, error } = await supabase
              .from("users")
              .select("*")
              .eq("email", credentials.email)
              .single();

            if (error || !user) {
              throw new Error("No account found with this email");
            }

            // ✅ VERIFY PASSWORD
            const isValidPassword = await bcrypt.compare(
              credentials.password,
              user.password_hash || ""
            );

            if (!isValidPassword) {
              throw new Error("Invalid password");
            }

            return {
              id: user.id,
              email: user.email,
              name: user.name,
            };
          }
        } catch (error: any) {
          console.error("Auth error:", error);
          throw new Error(error.message || "Authentication failed");
        }
      },
    }),
  ],
  callbacks: {
    async session({ session, token }: any) {
      if (session?.user) {
        session.user.id = token.sub || token.id;

        // Fetch user data from Supabase
        try {
          const supabase = createClient();
          const { data: userData } = await supabase
            .from("users")
            .select("name, email, image")
            .eq("id", session.user.id)
            .single();

          if (userData) {
            session.user.name = userData.name;
            session.user.email = userData.email;
            session.user.image = userData.image;
          }
        } catch (error) {
          console.error("Error fetching user data:", error);
        }
      }
      return session;
    },
    async jwt({ token, user, account, profile }: any) {
      if (user) {
        token.id = user.id;
        token.name = user.name;
      }

      if (account?.provider === "google" && profile) {
        try {
          const supabase = createClient();

          const { data: existingUser } = await supabase
            .from("users")
            .select("*")
            .eq("email", profile.email)
            .single();

          if (!existingUser) {
            const { data: newUser } = await supabase
              .from("users")
              .insert([
                {
                  email: profile.email,
                  name:
                    profile.name || user.name || profile.email.split("@")[0],
                  image: profile.picture,
                },
              ])
              .select()
              .single();

            if (newUser) {
              await supabase.from("user_settings").insert([
                {
                  user_id: newUser.id,
                  reminders: {
                    taskDueReminders: true,
                    dailyDigest: false,
                    reminderTime: "09:00",
                  },
                  notifications: {
                    pushNotifications: true,
                    emailNotifications: false,
                  },
                  alerts: {
                    enabled: true,
                    sound: true,
                  },
                },
              ]);

              token.id = newUser.id;
            }
          } else {
            token.id = existingUser.id;
          }
        } catch (error) {
          console.error("Error handling Google sign-in:", error);
        }
      }

      if (account) {
        token.accessToken = account.access_token;
      }

      return token;
    },
  },
  pages: {
    signIn: "/pages/login",
    signUp: "/pages/signup",
    error: "/pages/login",
  },
  session: {
    strategy: "jwt" as const,
    maxAge: 30 * 24 * 60 * 60,
  },
  secret: process.env.NEXTAUTH_SECRET,
  debug: process.env.NODE_ENV === "development",
};

const handler = NextAuth(authOptions);

export { handler as GET, handler as POST };
export { authOptions };
