import { Outlet } from "react-router";
import Sidebar from "./Sidebar";
import Topbar from "./Topbar";
import Footer from "./Footer";

const Layout = () => {
  return (
    <div className="h-screen w-screen flex overflow-hidden">
      <aside className="hidden md:flex w-64 flex-col border-r bg-background">
        <Sidebar />
      </aside>

      <div className="flex flex-col flex-1">
        <Topbar />
        <main className="flex-1 overflow-y-auto p-4">
          <Outlet />
        </main>
        <Footer />
      </div>
    </div>
  );
};

export default Layout;
