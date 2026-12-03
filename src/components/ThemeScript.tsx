import { storageKeys } from "@/lib/site-config";

export default function ThemeScript() {
  const script = `try{var t=localStorage.getItem(${JSON.stringify(
    storageKeys.theme,
  )});if(t==="dark"||(!t&&window.matchMedia&&window.matchMedia("(prefers-color-scheme: dark)").matches)){document.documentElement.classList.add("dark");document.documentElement.style.colorScheme="dark"}}catch(e){}`;

  return <script dangerouslySetInnerHTML={{ __html: script }} />;
}