import { Outlet } from "react-router";
import BottomNav from "../BottomNav";

const Layout = () => {
  return (
    <div className="mx-auto min-h-dvh max-w-md">
      {/* pb-24: la barra es fixed (h-20) y taparía el final de cada página */}
      <main className="pb-24">
        <Outlet />
      </main>
      <BottomNav />
    </div>
  );
};

export default Layout;
