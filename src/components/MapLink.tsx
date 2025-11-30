import Link from "next/link";

export function MapLink() {
  return (
    <Link
      href="/map"
      className="h-full w-full flex items-center hover:bg-green-500/10 transition-colors"
    >
      <pre>
        {`
  <?xml version='1.0'?>
  <methodCall>
    <methodName>initMAP</methodName>
  </methodCall>
    `}
      </pre>
    </Link>
  );
}
