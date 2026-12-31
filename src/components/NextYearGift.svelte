<svelte:options namespace="svg" />

<script>
  let { year } = $props();
</script>

<path d="M-21-30H21V0H-21Z" fill="#2f7de1" />
<path d="M6-30H21V0H6Z" fill="#2361b5" />
<path d="M-24-38H24v10h-48z" fill="#5a9cf0" />
<path d="M0-38C-22-56-20-34 0-38C20-34 22-56 0-38Z" fill="none" stroke="#fff" stroke-width="4" />
<path d="M-19-22h38v15h-38z" fill="#fff" />
<text
  x="0"
  y="-10"
  text-anchor="middle"
  font-family="Grandstander,Trebuchet MS,sans-serif"
  font-weight="800"
  font-size="13"
  fill="#2361b5"
>
  {year}
</text>
