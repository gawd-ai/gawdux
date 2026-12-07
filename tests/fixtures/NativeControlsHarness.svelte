<!--
	Native choice controls on a card, as hosts write them: plain checkboxes
	and radios, flowbite's Checkbox and Radio, and flowbite's Toggle off and
	on (blue, a palette Tailwind has; a host's primary is its own), after a
	link that takes the focus first. Nothing styles them but the house's
	tokens.
-->
<script lang="ts">
	import { Checkbox, Radio, Toggle } from 'flowbite-svelte';
</script>

<div class="card-container" style="width: 360px; margin: 16px">
	<div class="card-content" style="display: grid; gap: 16px">
		<label><input type="checkbox" data-native="checkbox-off" /> Plain, off</label>
		<label><input type="checkbox" checked data-native="checkbox-on" /> Plain, on</label>
		<label><input type="radio" name="plain" data-native="radio-off" /> Plain, off</label>
		<label><input type="radio" name="plain" checked data-native="radio-on" /> Plain, on</label>
		<Checkbox checked data-native="flowbite-checkbox">flowbite, on</Checkbox>
		<Radio name="flowbite" value="a" checked data-native="flowbite-radio">flowbite, on</Radio>
		<a href="#before" data-before-toggles>Before the switches</a>
		<Toggle data-toggle="off">Allow upgrades over LTE</Toggle>
		<Toggle checked color="blue" data-toggle="on">Notify the owner</Toggle>
	</div>
</div>
