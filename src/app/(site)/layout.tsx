import Nav from "@/components/Nav";
import Footer from "@/components/Footer";
import Cursor from "@/components/Cursor";
import { currentUser } from "@/lib/users";

export default async function SiteLayout({ children }: { children: React.ReactNode }) {
  const me = await currentUser().catch(() => null);
  return (
    <>
      <Nav user={me ? { name: me.name, avatar: me.avatar } : null} />
      <Cursor />
      {children}
      <Footer />
    </>
  );
}
