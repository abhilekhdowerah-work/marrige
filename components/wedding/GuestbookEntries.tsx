import { useTranslations } from "next-intl";
export function GuestbookEntries(){
 const t=useTranslations("Guestbook");
 const entries=[{name:"Mira & Dev",message:"Wishing you a lifetime of laughter, kindness and little adventures together.",date:"A loving note"},{name:"Your favourite people",message:"May your home always be filled with warmth, music and beautiful memories.",date:"With blessings"}];
 return <div className="guestbook-entries">{entries.map((entry,i)=><article className="guestbook-entry" key={i}><span aria-hidden="true">“</span><p>{entry.message}</p><h3>{entry.name}</h3><small>{entry.date}</small></article>)}</div>;
}
