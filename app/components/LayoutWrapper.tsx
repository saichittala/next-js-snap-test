"use client";

import { usePathname } from "next/navigation";
import Header from "./header";
import Footer from "./footer";

export default function LayoutWrapper({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();

  const hiddenHeaderRoutes = ["/login", "/signup", "/dashboard", "/404", "/pdf-editor"];
  const hiddenFooterRoutes = ["/convertpng", "/convertjpg", "/convertwebp", "/compressimages", "/convertpdf", "/pdf-editor"];

  const showHeader = !pathname || !hiddenHeaderRoutes.includes(pathname);
  const showFooter = !pathname || !hiddenFooterRoutes.includes(pathname);

  return (
    <>
      {showHeader && <Header />}
      {children}
      {showFooter && <Footer />}
    </>
  );
}
