import { useEffect, useRef } from 'react';

// Opens or closes a native <dialog> to match "open". Put the returned ref on the dialog.
export default function useModal(open) {
  const ref = useRef(null);
  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);
  return ref;
}
