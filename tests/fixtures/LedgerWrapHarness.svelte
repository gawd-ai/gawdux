<!--
	One approvals ledger in a column as narrow as a card at 390 or a side
	panel at 1440: a signed row with a long role, a signer, a meaning, a
	moment, "Also signed" and two marks, so the row wraps several times.
-->
<script lang="ts">
	import ApprovalsLedger from '../../src/lib/primitives/ApprovalsLedger.svelte';
	import type { LedgerView } from '../../src/lib/primitives/approvals-ledger';

	let { width = 300 }: { width?: number } = $props();

	const ledger: LedgerView = {
		title: 'Approvals of version 1.0',
		rows: [
			{
				stepCode: 'qa',
				role: 'Quality approval',
				state: 'signed',
				signer: { name: 'Dana Whitfield', email: 'dana@lab.example' },
				meaning: 'Approved',
				signedAt: '2026-11-25T13:20:30Z',
				reason: null,
				integrity: 'intact',
				alsoSigned: ['Laboratory review'],
				marks: ['Also corrected this record', 'Signed after the correction is submitted'],
				note: null
			}
		],
		verified: null,
		integritySentence: null,
		approvedWith: null,
		signatures: []
	};
</script>

<div style="width: {width}px; font-size: 14px">
	<ApprovalsLedger {ledger} timeZone="UTC" />
</div>
