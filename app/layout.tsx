import "./globals.css";

export const metadata = {
  title: "Org Commit Dashboard",
  description: "Commit activity dashboard for a GitHub organization"
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
