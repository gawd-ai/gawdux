<!--
	An empty value: the house's one placeholder for a value that is missing,
	in a register's cell, a phone card, a field or a sentence. It draws the
	mark in the muted ink of an empty value (`--gawdux-text-empty`), as a
	short rule at the middle of the text's x-height, one em wide, the same in
	the body's face and a readout's monospace face (where a dash glyph is
	narrower and sits low, and read as an underscore). The host's own mark
	stays in the text, unpainted, so a copy and a screen reader still have
	it (tokens.css, "An empty value"). A host gives its own mark (`mark`), or
	draws `.gawdux-empty-value` on a span holding it.
-->
<script lang="ts">
	let {
		mark = '-',
		className = ''
	}: {
		/** The host's placeholder: a lone mark (a dash). */
		mark?: string;
		className?: string;
	} = $props();
</script>

<span class="gawdux-empty-value {className}" data-empty-value>{mark}</span>
