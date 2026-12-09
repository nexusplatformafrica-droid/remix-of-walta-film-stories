import { useSiteContent } from '@/components/site-content/SiteContentProvider';

export function VisionCopy() {
  const { content } = useSiteContent();
  return (
    <div className="vision-copy">
      <p>{content.home.visionBody}</p>
    </div>
  );
}
