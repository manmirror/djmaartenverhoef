// Gestructureerde gegevens (JSON-LD) voor zoekmachines en AI-assistenten.
// `<` wordt vervangen zodat tekst nooit uit de scripttag kan breken.
export default function JsonLd({ data }: { data: object }) {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }}
    />
  );
}
