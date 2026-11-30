import Header from "@/components/Header";
import Footer from "@/components/Footer";
import "./globals.css";

export const metadata = {
  title: {
    default: "Filmzoeker",
    template: "%s – Filmzoeker",
  },
  description: "Zoek films op titel, of beschrijf in je eigen woorden wat je wilt zien.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="nl">
      <body>
        <Header />
        {children}
        <Footer />
      </body>
    </html>
  );
}
