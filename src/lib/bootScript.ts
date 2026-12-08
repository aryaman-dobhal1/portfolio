// Kept out of the client bundle's "use client" module so the server layout can inline it.
/** Runs before first paint (inlined in <head>): play the boot only on the first visit of a session. */
export const BOOT_SCRIPT = `try{if(!sessionStorage.getItem("booted")&&!matchMedia("(prefers-reduced-motion: reduce)").matches){var d=document.documentElement;d.classList.add("booting");setTimeout(function(){d.classList.remove("booting")},7000)}}catch(e){}`;
