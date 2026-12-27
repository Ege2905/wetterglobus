/** So viele Pixel ragt das Bild auf iPhones oben und unten über den sichtbaren Bereich hinaus. Mehr als Safaris Leisten hoch sind. */
const UEBERSTAND = 130;

/**
 * Safari legt seine Leisten durchsichtig über die Seite, schneidet fest verankerte Flächen dort aber ab.
 * Deshalb ist die Seite auf iPhones etwas höher als der Bildschirm und steht immer in der Mitte: Oben und unten läuft das Bild weiter.
 */
export function randlos() {
  const iphone = CSS.supports("-webkit-touch-callout", "none") && Math.min(screen.width, screen.height) < 600;
  if (!iphone) return;
  document.documentElement.classList.add("randlos");
  history.scrollRestoration = "manual";
  const mitte = () => {
    // Beim Tippen schiebt Safari die Seite selbst, damit das Feld über der Tastatur bleibt.
    if (!(document.activeElement instanceof HTMLInputElement) && Math.abs(scrollY - UEBERSTAND) > 0.5) scrollTo(0, UEBERSTAND);
  };
  mitte();
  for (const ereignis of ["scroll", "resize", "load", "pageshow", "focusout"]) addEventListener(ereignis, () => requestAnimationFrame(mitte));
}
