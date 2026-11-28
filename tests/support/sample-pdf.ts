/**
 * A small valid PDF written by hand, for tests: each page is filled with a
 * coloured rectangle inside a 20pt margin, so a drawn page has coloured
 * pixels at its centre and a blank one has none.
 */
export function samplePdf(pages: ReadonlyArray<readonly [number, number]>): Uint8Array {
	const objects: string[] = [];
	const kids: number[] = [];
	// 1: catalog, 2: page tree; pages and their content streams follow.
	pages.forEach(([width, height], index) => {
		const pageId = 3 + index * 2;
		const contentId = pageId + 1;
		kids.push(pageId);
		const shade = (0.2 + 0.6 * ((index % 4) / 3)).toFixed(2);
		const stream = `${shade} 0.4 0.8 rg 20 20 ${width - 40} ${height - 40} re f`;
		objects[pageId] = `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${width} ${height}] /Contents ${contentId} 0 R >>`;
		objects[contentId] = `<< /Length ${stream.length} >>\nstream\n${stream}\nendstream`;
	});
	objects[1] = '<< /Type /Catalog /Pages 2 0 R >>';
	objects[2] = `<< /Type /Pages /Kids [${kids.map((id) => `${id} 0 R`).join(' ')}] /Count ${kids.length} >>`;
	let body = '%PDF-1.4\n';
	const offsets: number[] = [];
	for (let id = 1; id < objects.length; id++) {
		offsets[id] = body.length;
		body += `${id} 0 obj\n${objects[id]}\nendobj\n`;
	}
	const xref = body.length;
	body += `xref\n0 ${objects.length}\n0000000000 65535 f \n`;
	for (let id = 1; id < objects.length; id++) body += `${String(offsets[id]).padStart(10, '0')} 00000 n \n`;
	body += `trailer\n<< /Size ${objects.length} /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF\n`;
	return new TextEncoder().encode(body);
}

export function samplePdfDataUrl(pages: ReadonlyArray<readonly [number, number]>): string {
	return `data:application/pdf;base64,${Buffer.from(samplePdf(pages)).toString('base64')}`;
}
