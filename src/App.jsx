
import { Routes, Route } from "react-router-dom";

import MainLayout from "./Layout/MainLayout";
import AdminRoute from "./Components/AdminRoute/AdminRoute";
import AdminLayout from "./Admin/AdminLayout/AdminLayout";

import Login from "./Pages/Login/Login";
import Signup from "./Pages/Signup/Signup";
import Home from "./Pages/Home/Home";
import About from "./Pages/About/About";
import Contact from "./Pages/Contact/Contact";

import Dashboard from "./Admin/Dashboard/Dashboard";
import Users from "./Admin/Users/Users";
import Orders from "./Admin/Orders/Orders";
import Products from "./Admin/Products/Products";

function App() {
  return (
    <Routes>
      {/* CUSTOMER WEBSITE */}
      <Route element={<MainLayout />}>
        <Route path="/" element={<Home />} />
        <Route path="/login" element={<Login />} />
        <Route path="/signup" element={<Signup />} />
        <Route path="/about" element={<About />} />
        <Route path="/contact" element={<Contact />} />
      </Route>

      {/* ADMIN PANEL */}
      <Route element={<AdminRoute />}>
        <Route path="/admin" element={<AdminLayout />}>
          <Route index element={<Dashboard />} />
          <Route path="users" element={<Users />} />
          <Route path="orders" element={<Orders />} />
          <Route path="products" element={<Products />} />
        </Route>
      </Route>
    </Routes>
  );
}

export default App;
