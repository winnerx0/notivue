import { AudioLines } from "lucide-react";
import Link from "next/link";

export default function BrandLink({ href = "/" }: { href?: string }) {
  return (
    <Link href={href} className="inline-flex w-fit items-center gap-2.5 rounded-md text-lg font-semibold tracking-tight">
      <span className="grid size-8 place-items-center rounded-lg bg-primary text-primary-foreground">
        <AudioLines aria-hidden="true" className="size-[18px]" />
      </span>
      Notivue
    </Link>
  );
}
