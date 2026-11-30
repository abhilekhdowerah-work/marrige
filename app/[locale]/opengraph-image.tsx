import { ImageResponse } from "next/og";
import { weddingContent } from "@/config/wedding";
export const alt = "Wedding celebration invitation";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";
export default async function OpenGraphImage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const greeting: Record<string,string> = { en: "Together with our families", as: "আমাৰ পৰিয়ালৰ সৈতে", hi: "अपने परिवारों के साथ", sa: "कुलजनैः सह" };
  return new ImageResponse(
    <div style={{ width:"100%",height:"100%",display:"flex",flexDirection:"column",alignItems:"center",justifyContent:"center",background:"linear-gradient(135deg,#fbf5e9,#f1dfc3)",color:"#422b25",fontFamily:"Georgia,serif",border:"24px solid #c69a45",padding:48 }}>
      <div style={{fontSize:24,letterSpacing:8,color:"#9d302e",display:"flex"}}>✦　❧　✦</div>
      <div style={{fontSize:28,marginTop:30,display:"flex"}}>{greeting[locale]??greeting.en}</div>
      <div style={{fontSize:76,marginTop:28,display:"flex",fontWeight:500}}>{weddingContent.couple.brideName} &amp; {weddingContent.couple.groomName}</div>
      <div style={{fontSize:34,marginTop:26,color:"#9d302e",display:"flex"}}>{weddingContent.wedding.dateLabel}</div>
      <div style={{fontSize:22,marginTop:16,color:"#80654f",display:"flex"}}>{weddingContent.wedding.venue}</div>
      <div style={{fontSize:20,marginTop:34,color:"#9d302e",display:"flex"}}>♥</div>
    </div>,
    { ...size }
  );
}
