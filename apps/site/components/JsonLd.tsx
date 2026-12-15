/** Structured data for search engines, as one JSON-LD block. "<" is escaped so no text in it can
 *  close the script tag. */
export function JsonLd({ data }: { data: object }) {
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }} />;
}
