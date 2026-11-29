import type { Metadata, Viewport } from "next";
import "@fontsource/space-grotesk/latin-400.css";
import "@fontsource/space-grotesk/latin-500.css";
import "@fontsource/space-grotesk/latin-600.css";
import "@fontsource/space-mono/latin-400.css";
import "@fontsource/space-mono/latin-700.css";
import "./globals.css";
import { profile } from "@/data/site";

export const metadata: Metadata = {
  title: `${profile.name} — Portfolio`,
  description: profile.intro,
  openGraph: {
    title: `${profile.name} — Portfolio`,
    description: profile.intro,
    type: "website",
  },
};

export const viewport: Viewport = {
  themeColor: "#f3f4f8",
};

// Reveals sections as they scroll into view. Runs straight from the HTML,
// so text shows up immediately instead of waiting for the JavaScript bundle.
const revealScript = `(function(){
  if(!('IntersectionObserver' in window)){document.documentElement.classList.add('no-io');return;}
  var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('visible');io.unobserve(e.target);}});},{threshold:0.1,rootMargin:'0px 0px -40px 0px'});
  function scan(root){root.querySelectorAll('.reveal:not(.visible)').forEach(function(el){io.observe(el);});}
  scan(document);
  new MutationObserver(function(ms){ms.forEach(function(m){m.addedNodes.forEach(function(n){if(n.nodeType!==1)return;if(n.classList.contains('reveal')&&!n.classList.contains('visible'))io.observe(n);scan(n);});});}).observe(document.body,{childList:true,subtree:true});
})();`;

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className="antialiased">
      <body className="min-h-screen">
        {children}
        <script dangerouslySetInnerHTML={{ __html: revealScript }} />
        <noscript>
          <style>{`.reveal,.word,.rise{opacity:1!important;transform:none!important;filter:none!important}`}</style>
        </noscript>
      </body>
    </html>
  );
}
