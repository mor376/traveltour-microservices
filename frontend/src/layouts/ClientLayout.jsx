import { Fragment as _Fragment } from "react/jsx-runtime";
import { Outlet } from "react-router-dom";
import Footer from "../components/Footer.jsx";
import Header from "../components/Header.jsx";
export default function ClientLayout() {
  return <_Fragment><Header /><main><Outlet /></main><Footer /></_Fragment>;
}
