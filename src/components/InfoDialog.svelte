<script>
  import { evening } from '../lib/evening.svelte.js';
  import Dialog from './Dialog.svelte';

  let { open = $bindable(false) } = $props();
</script>

<Dialog bind:open label="Good to know">
  <h2>Good to know</h2>
  <ul>
    <li>
      <b>Links are not private.</b> Anyone with your cake link can read every moment and story on it, and a link
      cannot be taken back. Leave out phone numbers, addresses, ID numbers and other people's secrets.
    </li>
    <li>
      <b>Images show what you wrote.</b> Your {evening.cake.year + 1} wish is not in the link, but it is printed
      on the voucher image.
    </li>
    <li>
      <b>Save what you want to keep.</b> Your cake is stored in this browser only. It can disappear if you clear
      your data, change phones or stay away for a while.
    </li>
    <li>
      <b>Shared cakes are made by other people.</b> This site does not check them. Please don't write anything hateful,
      private about someone else, or copied from someone else's work.
    </li>
    <li>
      <b>The mic is optional.</b> It only measures how loud you blow, while the candles are lit. Nothing is recorded
      or sent.
    </li>
    <li>
      <b>No account, no ads, no cookies set by this page.</b> The fonts load from Google, so Google can see your
      IP address. The company hosting this site may keep normal visitor logs.
    </li>
    <li>
      <b>Just for fun.</b> This is a free personal project, offered as it is, and not connected to any brand. The
      receipt and voucher are pretend and have no value.
    </li>
  </ul>
  <div class="row"><button onclick={() => (open = false)}>Got it</button></div>
</Dialog>

<style>
  ul {
    padding-left: 20px;
    margin: 0;
  }
  li {
    margin-bottom: 10px;
  }
</style>
