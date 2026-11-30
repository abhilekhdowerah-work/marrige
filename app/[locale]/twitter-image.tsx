import { ImageResponse } from "next/og";
import { weddingContent } from "@/config/wedding";
export const alt = "Wedding celebration";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";
export default function TwitterImage() {
  return new ImageResponse(
    <div style={{width:"100%",height:"100%",display:"flex",flexDirection:"column",alignItems:"center",justifyContent:"center",background:"#14243a",color:"#fff7e8",fontFamily:"Georgia,serif",border:"24px solid #c6a15b",padding:48}}>
      <div style={{fontSize:26,letterSpacing:9,color:"#e4c98f",display:"flex"}}>A CELEBRATION OF LOVE</div>
      <div style={{fontSize:76,marginTop:40,display:"flex"}}>{weddingContent.couple.brideName} &amp; {weddingContent.couple.groomName}</div>
      <div style={{fontSize:36,marginTop:32,color:"#e4c98f",display:"flex"}}>{weddingContent.wedding.dateLabel}</div>
      <div style={{fontSize:24,marginTop:18,display:"flex"}}>{weddingContent.wedding.venue}</div>
    </div>,
    { ...size }
  );
}
