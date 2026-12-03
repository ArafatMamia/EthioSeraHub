import { storageKeys } from "@/lib/site-config";

export default function LanguageScript() {
  const script = `try{var l=localStorage.getItem(${JSON.stringify(
    storageKeys.locale,
  )});if(l==="en"||l==="am"||l==="om")document.documentElement.lang=l}catch(e){}`;

  return <script dangerouslySetInnerHTML={{ __html: script }} />;
}