import './globals.css';

export const metadata = {
  title: 'Rohit Career Agent',
  description: 'Curated resume and cover letter generator for Rohit Gondkar'
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
