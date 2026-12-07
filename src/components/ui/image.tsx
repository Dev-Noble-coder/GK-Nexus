import { ImageBrokenIcon } from "@phosphor-icons/react";
import { type ComponentProps, useState } from "react";
import { cn } from "@/lib/utils";

/**
 * An image that shimmers while loading, fades + un-blurs in when ready, and shows a calm
 * placeholder if the URL is broken. `className` styles the frame; the image fills it.
 */
export function Img({ className, imgClassName, alt, src, ...props }: ComponentProps<"img"> & { imgClassName?: string }) {
  const [state, setState] = useState<"loading" | "ready" | "error">("loading");
  return (
    <span className={cn("relative block overflow-hidden bg-surface-2", state === "loading" && "skeleton rounded-none", className)}>
      {state === "error" ? (
        <span className="absolute inset-0 grid place-items-center text-fg-caption">
          <ImageBrokenIcon className="size-8" />
        </span>
      ) : (
        <img
          key={src}
          src={src}
          alt={alt}
          loading="lazy"
          decoding="async"
          onLoad={() => setState("ready")}
          onError={() => setState("error")}
          className={cn(
            "size-full object-cover transition-[opacity,filter,transform] duration-700 ease-out-expo",
            state === "ready" ? "opacity-100 blur-0" : "opacity-0 blur-md",
            imgClassName,
          )}
          {...props}
        />
      )}
    </span>
  );
}
