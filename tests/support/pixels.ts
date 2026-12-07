/**
 * What Chromium drew, pixel by pixel, for the tests that hold a colour or a
 * contrast: a computed colour names what was asked for (a Tailwind colour
 * reads as oklch, a native control's drawing has none), the pixel is what
 * the reader sees.
 */
import type { Page } from 'playwright-core';

export type Rgb = [number, number, number];

/** The colour drawn at (x, y), in CSS px from the page's top left. */
export async function pixelAt(page: Page, x: number, y: number): Promise<Rgb> {
	const shot = await page.screenshot({ clip: { x: Math.floor(x), y: Math.floor(y), width: 1, height: 1 } });
	return page.evaluate(async (base64) => {
		const image = new Image();
		image.src = `data:image/png;base64,${base64}`;
		await image.decode();
		const canvas = document.createElement('canvas');
		canvas.width = 1;
		canvas.height = 1;
		const context = canvas.getContext('2d')!;
		context.drawImage(image, 0, 0);
		const [r, g, b] = context.getImageData(0, 0, 1, 1).data;
		return [r!, g!, b!] as [number, number, number];
	}, shot.toString('base64'));
}

/** WCAG 2's relative luminance of an sRGB colour. */
export function luminance([r, g, b]: Rgb): number {
	const linear = (value: number) => {
		const c = value / 255;
		return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
	};
	return 0.2126 * linear(r) + 0.7152 * linear(g) + 0.0722 * linear(b);
}

/** WCAG 2's contrast ratio of two colours, 1 to 21. */
export function contrast(a: Rgb, b: Rgb): number {
	const [light, dark] = [luminance(a), luminance(b)].sort((x, y) => y - x) as [number, number];
	return (light + 0.05) / (dark + 0.05);
}

/** The distance between two colours, channel by channel. */
export function distance(a: Rgb, b: Rgb): number {
	return Math.max(Math.abs(a[0] - b[0]), Math.abs(a[1] - b[1]), Math.abs(a[2] - b[2]));
}
