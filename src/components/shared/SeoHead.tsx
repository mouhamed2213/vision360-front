import { useEffect } from 'react';

export interface SeoHeadProps {
  title: string;
  description?: string;
  jsonLd?: Record<string, unknown>;
}

export function SeoHead({ title, description, jsonLd }: SeoHeadProps) {
  useEffect(() => {
    document.title = `${title} — Vision 360`;

    if (description) {
      let meta = document.querySelector('meta[name="description"]');
      if (!meta) {
        meta = document.createElement('meta');
        meta.setAttribute('name', 'description');
        document.head.appendChild(meta);
      }
      meta.setAttribute('content', description);
    }
  }, [title, description]);

  if (!jsonLd) {
    return null;
  }

  const safeJsonLd = JSON.stringify(jsonLd).replace(/</g, '\\u003c');

  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: safeJsonLd }} />;
}
