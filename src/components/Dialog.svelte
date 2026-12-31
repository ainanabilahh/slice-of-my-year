<script>
  // A pop-up that opens and closes with one true or false value
  let { open = $bindable(false), label, children } = $props();

  let dialog;

  $effect(() => {
    if (open && !dialog.open) {
      dialog.showModal();
      dialog.scrollTop = 0;
    } else if (!open && dialog.open) dialog.close();
  });
</script>

<dialog bind:this={dialog} aria-label={label} onclose={() => (open = false)}>
  {#if open}{@render children()}{/if}
</dialog>
