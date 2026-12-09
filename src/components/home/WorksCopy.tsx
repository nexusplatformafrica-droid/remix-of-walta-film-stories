import { useCallback, useState } from "react";
import { TypingText } from "./TypingText";
import { useSiteContent } from "@/components/site-content/SiteContentProvider";

const FIRST =
  "Walta Gabriel Busulwa and WaltaDocs are in the news: Walta was selected for the 2026 Great Lakes Creative Producers Lab, and Last Taxi to Kawempe premieres at the New York African Film Festival.";

const SECOND =
  "Read the latest press stories below, from The Hollywood Reporter to Mbu, or open Updates for every festival moment and announcement.";

/**
 * The two Works paragraphs. The first types out, then the second follows,
 * so only one typing effect is ever running at a time.
 */
export function WorksCopy() {
  const { content } = useSiteContent();
  const [phase, setPhase] = useState(0);
  const firstDone = useCallback(() => setPhase(1), []);

  return (
    <>
      <p>
        <TypingText text={content.home.worksBodyOne || FIRST} start={phase === 0} onDone={firstDone} />
      </p>
      <p>
        <TypingText text={content.home.worksBodyTwo || SECOND} speed={14} start={phase >= 1} />
      </p>
    </>
  );
}
