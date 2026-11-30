import { useTranslations } from "next-intl";
export function GuestbookEntries(){
 const t=useTranslations("Guestbook");
 const entries=[{name:t("sampleOneName"),message:t("sampleOneMessage")},{name:t("sampleTwoName"),message:t("sampleTwoMessage")}];
 return <div className="guestbook-entries">{entries.map((entry,i)=><article className="guestbook-entry" key={i}><span aria-hidden="true">“</span><p>{entry.message}</p><h3>{entry.name}</h3></article>)}</div>;
}
