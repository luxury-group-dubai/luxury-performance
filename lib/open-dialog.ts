// Let the native dialog announce its label before the user tabs to its controls.
// Focusing the dialog also avoids selecting the close button or opening a mobile keyboard.
export function openDialog(dialog: HTMLDialogElement | null) {
  if (!dialog || dialog.open) return;
  dialog.showModal();
  dialog.focus({ preventScroll: true });
}
