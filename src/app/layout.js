import "./globals.css";
import Script from "next/script";

export const metadata = {
  title: "PM Coach",
  description: "Interactive Product Management Mock Interviewer & Rubric Evaluator"
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-cream font-sans text-zinc-900 antialiased">
        {children}
        <Script
          src="https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js"
          strategy="afterInteractive"
        />
      </body>
    </html>
  );
}
