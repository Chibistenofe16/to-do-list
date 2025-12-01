// app/profile/page.tsx
import ProfilePage from "../components/profile/page";
import BottomNav from "../components/bottomNav/page";
import "../app/styles/profile/page.css";

export default function ProfileRoute() {
  return (
    <>
      <ProfilePage />
      <BottomNav current="profile" />
    </>
  );
}
