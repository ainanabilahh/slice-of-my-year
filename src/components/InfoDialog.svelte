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
      <b>Images and videos show what you wrote.</b> Your {evening.cake.year + 1} wish is not in the link, but it
      is printed on your wish image.
    </li>
    <li>
      <b>Save what you want to keep.</b> Your cake is stored in this browser only. It can disappear if you clear
      your data, change phones or stay away for a while. Only the last cake you made for someone else is kept.
    </li>
    <li>
      <b>Shared cakes are made by other people.</b> This site does not check them. Please don't write anything hateful,
      private about someone else, or copied from someone else's work.
    </li>
    <li>
      <b>No account, no ads, no cookies set by this page.</b> The fonts load from Google, so Google can see your
      IP address. The company hosting this site may keep normal visitor logs.
    </li>
    <li>
      <b>Cakes are counted.</b> When you finish your first cake, this site adds one to a total. Your name, your
      moments and your cake are not sent.
    </li>
    <li>
      <b>Just for fun.</b> This is a free personal project, offered as it is, and not connected to any brand. The
      receipt is pretend and has no value.
    </li>
    <li>
      <b>Made with open-source tools.</b> See the
      <a href="./licenses.txt" target="_blank" rel="noreferrer">licences and credits</a>.
    </li>
  </ul>
  <div class="row"><button onclick={() => (open = false)}>Got it</button></div>
</Dialog>

<style>
  a {
    color: inherit;
  }
  ul {
    padding-left: 20px;
    margin: 0;
  }
  li {
    margin-bottom: 10px;
  }
</style>
