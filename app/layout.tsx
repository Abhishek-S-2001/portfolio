import "./globals.css";
import "./theme.css";
import Navbar from "@/components/Navbar";
import PageTransition from "@/components/PageTransition";

export const metadata = {
  title: "Abhishek Shekhawat — Full-Stack Developer",
  description:
    "Portfolio of Abhishek Shekhawat — Backend & Cloud Engineer specializing in scalable APIs, serverless pipelines, and continuous authentication systems.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <meta name="theme-color" content="#0c0f1d" />
        {/* Google Fonts: Outfit (headings), Inter (body), JetBrains Mono (code/mono) */}
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700;800;900&family=JetBrains+Mono:wght@400;500;600;700&family=Outfit:wght@500;600;700;800;900&display=swap"
          rel="stylesheet"
        />
        <script
          dangerouslySetInnerHTML={{
            __html: `(function(){try{var h=new Date().getHours();var t=(h>=19||h<7)?'dark':'light';var o=sessionStorage.getItem('theme-override');if(o==='light'||o==='dark'){t=o;}if(t==='light'){document.documentElement.classList.add('light');document.documentElement.setAttribute('data-theme','light');}else{document.documentElement.classList.remove('light');document.documentElement.setAttribute('data-theme','dark');}var m=document.querySelector('meta[name="theme-color"]');if(m){m.setAttribute('content',t==='light'?'#f8fafc':'#0c0f1d');}localStorage.removeItem('theme');}catch(e){}})();`,
          }}
        />
      </head>
      <body
        className="antialiased selection:bg-[#6366f1]/30 selection:text-white transition-colors duration-300"
        suppressHydrationWarning
      >
        <Navbar />
        <PageTransition>
          {children}
        </PageTransition>
      </body>
    </html>
  );
}