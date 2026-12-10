
import { Outlet } from "react-router-dom";

import Header from "../Components/Header/Header";
import Footer from "../Components/Footer/Footer";

function MainLayout() {
  return (
    <div className="min-h-screen flex flex-col bg-[#faf7f2]">

      <Header />

      <main className="flex-1">
        <Outlet />
      </main>

      <Footer />

    </div>
  );
}

export default MainLayout;
