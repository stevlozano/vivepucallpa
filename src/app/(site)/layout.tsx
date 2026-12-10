import Nav from "@/components/Nav";
import Footer from "@/components/Footer";
import Cursor from "@/components/Cursor";
import { currentUser, knownDevice } from "@/lib/users";

export default async function SiteLayout({ children }: { children: React.ReactNode }) {
  const me = await currentUser().catch(() => null);
  const known = me ? null : await knownDevice();
  return (
    <>
      <Nav user={me ? { name: me.name, avatar: me.avatar } : null} known={known} />
      <Cursor />
      {children}
      <Footer />
    </>
  );
}
