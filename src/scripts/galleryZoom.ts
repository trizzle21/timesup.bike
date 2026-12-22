// Gallery zoom shared by the spoke cards and pics pages.
// Desktop: hover zooms the image and follows the mouse.
// Mobile: tap enlarges a tile; press and drag pans the zoomed image.

// Point the zoom at a spot in the tile ('' resets to center).
// Grids marked data-pan-full also slide the object-fit crop window along with
// it, so panning reaches the whole photo instead of only the square crop.
function setFocus(img: HTMLElement, pos: string) {
	img.style.transformOrigin = pos;
	if (img.closest('[data-pan-full]')) img.style.objectPosition = pos;
}

const isMobile = () => window.matchMedia('(max-width: 1050px)').matches;

function untap() {
	document.querySelectorAll('.portraits .gallery-item.tapped').forEach(el => {
		el.classList.remove('tapped');
	});
}

document.querySelectorAll('.portraits .gallery-item').forEach(item => {
	item.addEventListener('click', (e) => {
		if (!isMobile()) return;
		const target = e.target as HTMLElement;
		const isTapped = item.classList.contains('tapped');
		if (isTapped && target.closest('a')) return; // only let IG links work when enlarged
		e.preventDefault();
		e.stopPropagation();
		const wasTapped = item.classList.contains('tapped');
		untap();
		if (!wasTapped) {
			item.classList.add('tapped');
			requestAnimationFrame(() => {
				(item as HTMLElement).scrollIntoView({ behavior: 'smooth', block: 'center' });
			});
		}
	});
});

document.addEventListener('click', (e) => {
	if (!isMobile()) return;
	const target = e.target as HTMLElement;
	if (!target.closest('.portraits .gallery-item')) {
		untap();
	}
});

// Mobile: touch-drag to zoom + pan when tapped
document.querySelectorAll('.portraits .gallery-item').forEach(item => {
	const img = item.querySelector('img') as HTMLElement;
	if (!img) return;

	item.addEventListener('contextmenu', (e) => {
		if (item.classList.contains('tapped')) e.preventDefault();
	});

	let longPressTimer: ReturnType<typeof setTimeout> | null = null;
	let isPanning = false;

	item.addEventListener('touchstart', (e) => {
		if (!item.classList.contains('tapped')) return;
		const touch = (e as TouchEvent).touches[0];
		longPressTimer = setTimeout(() => {
			isPanning = true;
			item.classList.add('panning');
			const rect = (item as HTMLElement).getBoundingClientRect();
			const x = (touch.clientX - rect.left) / rect.width * 100;
			const y = (touch.clientY - rect.top) / rect.height * 100;
			setFocus(img, `${x}% ${y}%`);
		}, 1);
	});

	item.addEventListener('touchmove', (e) => {
		if (!isPanning) return;
		const touch = (e as TouchEvent).touches[0];
		const rect = (item as HTMLElement).getBoundingClientRect();
		const x = (touch.clientX - rect.left) / rect.width * 100;
		const y = (touch.clientY - rect.top) / rect.height * 100;
		setFocus(img, `${x}% ${y}%`);
	});

	item.addEventListener('touchend', () => {
		if (longPressTimer) {
			clearTimeout(longPressTimer);
			longPressTimer = null;
		}
		if (isPanning) {
			isPanning = false;
			item.classList.remove('panning');
			setFocus(img, '');
		}
	});
});

// Desktop: pan zoomed image with mouse movement
if (!isMobile()) {
	document.querySelectorAll('.portraits .gallery-item').forEach(item => {
		const img = item.querySelector('img') as HTMLElement;
		if (!img) return;

		item.addEventListener('mousemove', (e) => {
			const rect = (item as HTMLElement).getBoundingClientRect();
			const x = ((e as MouseEvent).clientX - rect.left) / rect.width * 100;
			const y = ((e as MouseEvent).clientY - rect.top) / rect.height * 100;
			setFocus(img, `${x}% ${y}%`);
		});

		item.addEventListener('mouseleave', () => {
			setFocus(img, '');
		});
	});
}

// Auto-enlarge card from URL hash (e.g. #71)
if (location.hash) {
	const id = location.hash.slice(1);
	const el = document.getElementById(id);
	if (el && el.classList.contains('gallery-item')) {
		requestAnimationFrame(() => {
			if (isMobile()) {
				el.classList.add('tapped');
			}
			el.scrollIntoView({ behavior: 'smooth', block: 'center' });
		});
	}
}
