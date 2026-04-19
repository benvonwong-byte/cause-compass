import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Cause Compass — Find Your Volunteer Crew",
  description: "Meet people who care about the same things you do. Get matched through a personal interview.",
  openGraph: {
    title: "Cause Compass",
    description: "Meet people who care about the same things you do.",
    type: "website",
  },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className="h-full">
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
