// src/components/hooks/useUserData.ts - UPDATED
"use client";

import { useSession } from "next-auth/react";
import { useEffect, useState } from "react";
import { createClient } from "../lib/supabase/client";

export interface UserData {
  id: string;
  name: string | null;
  email: string | null;
  firstName?: string;
  lastName?: string;
  occupation?: string;
  profileImage?: string;
  createdAt: string;
  updatedAt?: string;
}

export function useUserData() {
  const { data: session, status } = useSession();
  const [userData, setUserData] = useState<UserData | null>(null);
  const [loading, setLoading] = useState(true);
  const supabase = createClient();

  useEffect(() => {
    const syncUserWithSupabase = async () => {
      if (status === "loading") {
        setLoading(true);
        return;
      }

      if (session?.user) {
        try {
          // Get user ID - try different sources
          const userId =
            (session.user as any).id || // Try from extended session
            session.user.email || // Use email as fallback ID
            "unknown-user-id";

          const userEmail = session.user.email || "";
          const userName = session.user.name || "";

          console.log("Syncing user with Supabase:", {
            userId,
            userEmail,
            userName,
          });

          // 1. Check if user exists in Supabase
          const { data: existingUser, error: fetchError } = await supabase
            .from("users")
            .select("*")
            .eq("email", userEmail) // Use email to find user since ID might not be reliable
            .single();

          if (fetchError && fetchError.code === "PGRST116") {
            // 2. User doesn't exist - create in Supabase
            const nameParts = userName.split(" ");
            const newUser = {
              id: userId,
              email: userEmail,
              name: userName,
              first_name: nameParts[0] || "",
              last_name: nameParts.slice(1).join(" ") || "",
              occupation: "Electrical Engineer",
              profile_image: null,
              created_at: new Date().toISOString(),
            };

            const { data: createdUser, error: createError } = await supabase
              .from("users")
              .upsert(newUser, {
                onConflict: "email",
              })
              .select()
              .single();

            if (createError) {
              console.error("Error creating user:", createError);
              throw createError;
            }

            // 3. Create default settings for user
            const defaultSettings = {
              reminders: {
                taskDueReminders: true,
                dailySummary: true,
                weeklyReport: false,
                overdueTasks: true,
                customReminders: [],
              },
              timeSettings: {
                dailySummaryTime: "09:00",
                weeklyReportDay: "monday",
                weeklyReportTime: "10:00",
                overdueTaskFrequency: "2 hours",
              },
              notifications: {
                pushNotifications: false,
                emailNotifications: true,
                smsAlerts: false,
                taskUpdates: true,
                teamMessages: true,
              },
              helpSupport: { enabled: true },
              alerts: { enabled: true, list: [] },
              userProfile: {
                firstName: nameParts[0] || "",
                lastName: nameParts.slice(1).join(" ") || "",
                email: userEmail,
                occupation: "Electrical Engineer",
                profileImage: null,
              },
            };

            await supabase.from("user_settings").upsert(
              {
                user_id: createdUser?.id || userId,
                settings: defaultSettings,
              },
              {
                onConflict: "user_id",
              }
            );

            setUserData({
              id: createdUser?.id || userId,
              name: userName,
              email: userEmail,
              firstName: createdUser?.first_name,
              lastName: createdUser?.last_name,
              occupation: createdUser?.occupation,
              profileImage: createdUser?.profile_image,
              createdAt: createdUser?.created_at || new Date().toISOString(),
              updatedAt: createdUser?.updated_at,
            });
          } else if (existingUser) {
            // 4. User exists - return from Supabase
            setUserData({
              id: existingUser.id,
              name: userName,
              email: userEmail,
              firstName: existingUser.first_name,
              lastName: existingUser.last_name,
              occupation: existingUser.occupation,
              profileImage: existingUser.profile_image,
              createdAt: existingUser.created_at,
              updatedAt: existingUser.updated_at,
            });
          }
        } catch (error) {
          console.error("Error syncing user with Supabase:", error);
          // Fallback to basic NextAuth data
          setUserData({
            id: session.user.email || "unknown-id",
            name: session.user.name || null,
            email: session.user.email || null,
            createdAt: new Date().toISOString(),
          });
        }
      } else {
        setUserData(null);
      }

      setLoading(false);
    };

    syncUserWithSupabase();
  }, [session, status, supabase]);

  const getFirstName = () => {
    if (userData?.firstName) return userData.firstName;
    if (!userData?.name) return "User";
    return userData.name.split(" ")[0];
  };

  // Function to update user profile in Supabase
  const updateUserProfile = async (updates: Partial<UserData>) => {
    if (!userData?.id) return false;

    try {
      const { error } = await supabase
        .from("users")
        .update({
          first_name: updates.firstName,
          last_name: updates.lastName,
          occupation: updates.occupation,
          profile_image: updates.profileImage,
          updated_at: new Date().toISOString(),
        })
        .eq("id", userData.id);

      if (error) throw error;

      // Update local state
      setUserData((prev) => (prev ? { ...prev, ...updates } : null));
      return true;
    } catch (error) {
      console.error("Error updating user profile:", error);
      return false;
    }
  };

  return {
    userData,
    loading,
    isLoggedIn: !!userData,
    getFirstName,
    updateUserProfile,
  };
}
