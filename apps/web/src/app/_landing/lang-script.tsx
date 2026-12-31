import type { Lang } from './text'

/** Shared with the dashboard and the admin, so one choice holds everywhere. */
export const LANG_STORAGE_KEY = 'winandwin_landing_lang'

/**
 * Each language has its own static page. This runs before the page paints and
 * sends a returning visitor (or a `?lang=` link) to the page of their language.
 */
export function LangScript({ lang, otherHref }: { lang: Lang; otherHref: string }) {
  const script = `(function(){var d=document.documentElement;d.lang=${JSON.stringify(lang)};try{
var k=${JSON.stringify(LANG_STORAGE_KEY)},u=new URL(location.href),q=u.searchParams.get("lang");
if(q==="fr"||q==="en")localStorage.setItem(k,q);
var s=localStorage.getItem(k);if(!s&&${JSON.stringify(lang)}==="en")localStorage.setItem(k,"en");
u.searchParams.delete("lang");
if((q||${JSON.stringify(lang)}==="fr"&&s)&&(q||s)!==${JSON.stringify(lang)}&&/^(fr|en)$/.test(q||s))location.replace(${JSON.stringify(otherHref)}+u.search+u.hash)
}catch(e){}})()`
  return <script dangerouslySetInnerHTML={{ __html: script }} />
}
