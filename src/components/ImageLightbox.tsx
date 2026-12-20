import { XIcon } from "@phosphor-icons/react";
import {
  Dialog,
  DialogBackdrop,
  DialogClose,
  DialogContent,
} from "@ui-sdk/react/dialog";

export default function ImageLightbox({
  src,
  alt,
  onClose,
}: {
  src: string;
  alt: string;
  onClose: () => void;
}) {
  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogBackdrop className="fixed inset-0 bg-[#12161c]/85 backdrop-blur-sm" />
      <DialogContent
        aria-label={alt}
        className="fixed inset-0 m-auto h-fit w-fit max-h-[calc(100dvh-2rem)] max-w-[calc(100vw-2rem)] overflow-visible border-0 bg-transparent p-0 sm:max-h-[calc(100dvh-5rem)] sm:max-w-[calc(100vw-5rem)]"
      >
        <img
          src={src}
          alt={alt}
          className="max-h-[inherit] max-w-full rounded-2xl border border-[#dfd0b833] object-contain shadow-2xl"
        />
        <DialogClose
          aria-label="Close preview"
          className="fixed right-4 top-4 flex h-10 w-10 items-center justify-center rounded-full border border-[#dfd0b833] bg-[#393E46]/60 text-[#dfd0b8] transition hover:border-[#dfd0b866]"
        >
          <XIcon className="h-5 w-5" weight="bold" />
        </DialogClose>
      </DialogContent>
    </Dialog>
  );
}
