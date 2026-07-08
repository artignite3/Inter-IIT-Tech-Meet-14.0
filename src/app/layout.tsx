import type { Metadata } from "next";
import "./globals.css";
import Navbar from "@/components/navbar";
import Footer from "@/components/footer";
import { Toaster } from "sonner";
import { AuthProvider } from "@/contexts/AuthContext";
import { SocketProvider } from "@/contexts/SocketContext";

export const metadata: Metadata = {
  title: "Inter IIT Tech Meet 14.0",
  description: "IIT Patna, Dec 11-14, 2024",
  icons: {
    icon: "/web_logo.png",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="font-vt323">
      <body
        className={`font-geist font-vt323 font-geistMono font-code  antialiased select-none`}
      >
        <AuthProvider>
          <SocketProvider>
            <Navbar />
            {children}
            <Toaster position="top-center" richColors theme="dark" />
            <Footer />
          </SocketProvider>
        </AuthProvider>
      </body>
    </html>
  );
}
