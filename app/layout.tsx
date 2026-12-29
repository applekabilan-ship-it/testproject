import "./globals.css";
export const metadata = {title:"Namma News | Tamil Nadu", description:"Regional headlines from Tamil Nadu"};
export default function Layout({children}:{children:React.ReactNode}){
 return <html lang="en"><body>{children}</body></html>
}