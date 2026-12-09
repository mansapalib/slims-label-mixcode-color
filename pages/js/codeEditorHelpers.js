/**
 * Shared helpers & Vue mixin for Rightcode, Leftcode, and Bothcode customizers.
 */

export function toNum(val, fallback) {
    if (val === 0 || val === '0') return 0;
    const parsed = parseFloat(val);
    return Number.isFinite(parsed) ? parsed : fallback;
}

export function clampStep(current, delta, min = null, max = null) {
    const curr = toNum(current, 0);
    let next = curr + delta;
    if (min !== null && min !== undefined) {
        next = Math.max(min, next);
    }
    if (max !== null && max !== undefined) {
        next = Math.min(max, next);
    }
    return parseFloat(next.toFixed(2));
}

function escapeHtml(str) {
    return String(str)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
}

export const NUMERIC_FIELDS = [
    'widthBox',
    'heightBox',
    'widthBarcode',
    'heightBarcode',
    'topBarcode',
    'leftBarcode',
    'widthBarcodeBox'
];

export const codeEditorMixin = {
    props: {
        initialData: {
            type: Object,
            default: () => ({})
        },
        codeType: {
            type: String,
            default: 'Barcode'
        },
        libraryName: {
            type: String,
            default: 'Perpustakaan'
        },
        librarySubName: {
            type: String,
            default: ''
        },
        palletColor: {
            type: Object,
            default: () => ({})
        }
    },
    watch: {
        codeType() {
            this.initCode();
        },
        initialData: {
            deep: true,
            handler(newVal) {
                if (!newVal) return;
                Object.keys(newVal).forEach((k) => {
                    if (this.form[k] !== undefined) {
                        this.form[k] = NUMERIC_FIELDS.includes(k)
                            ? toNum(newVal[k], this.form[k])
                            : newVal[k];
                    }
                });
            }
        }
    },
    computed: {
        formattedTitle() {
            const t = (this.sampleTitle || '').trim();
            return t.length > 32 ? t.substring(0, 32) + '...' : t;
        },

        trimmedSubName() {
            return (this.librarySubName || '').trim();
        },

        formattedCallNumber() {
            const raw = (this.form.callNumber || '').trim();
            if (!raw) return '<span style="color:#71717a;font-weight:400">Nomor panggil kosong</span>';

            const split = raw.split(/(?<=\w)\s+(?=[A-Za-z])/g);
            const lines = [];
            split.forEach((segment, idx) => {
                const seg = segment.trim();
                if (!seg) return;
                if (idx === 0 && /^[A-Za-z]/.test(seg)) {
                    seg.split(/\s+/).forEach((part) => lines.push(escapeHtml(part)));
                } else {
                    lines.push(escapeHtml(seg));
                }
            });
            return lines.join('<br>');
        },

        previewHeaderColor() {
            const callNumber = (this.form.callNumber || '').trim();
            if (!callNumber) return '#ffffff';

            const firstChar = callNumber.charAt(0);
            let code = '?';

            if (!/^[0-9]$/i.test(firstChar)) {
                const parts = callNumber.split(/\s+/);
                code = parts[1] ? parts[1].charAt(0) : '?';
            } else {
                code = firstChar;
            }

            const targetKey = code + 'XX';
            return (this.palletColor && this.palletColor[targetKey]) ? this.palletColor[targetKey] : '#ffffff';
        },

        previewContrastColor() {
            const hex = (this.previewHeaderColor || '#ffffff').replace('#', '').substring(0, 6);
            if (hex.length < 6) return '#0f172a';
            const r = parseInt(hex.substr(0, 2), 16);
            const g = parseInt(hex.substr(2, 2), 16);
            const b = parseInt(hex.substr(4, 2), 16);
            const yiq = ((r * 299) + (g * 587) + (b * 114)) / 1000;
            return (yiq >= 140) ? '#0f172a' : '#ffffff';
        }
    },
    methods: {
        rangeTrackStyle(val, min, max) {
            const num = toNum(val, min);
            const span = max - min;
            const pct = span > 0 ? Math.max(0, Math.min(100, ((num - min) / span) * 100)) : 0;
            return { '--lbc-range-pct': pct.toFixed(1) + '%' };
        },

        step(field, delta, min = -50, max = null) {
            this.form[field] = clampStep(this.form[field], delta, min, max);
        },

        applySizePreset(w, h) {
            this.form.widthBox = w;
            this.form.heightBox = h;
        },

        cycleSampleCallNumber() {
            this.sampleIndex = (this.sampleIndex + 1) % this.sampleCallNumbers.length;
            this.form.callNumber = this.sampleCallNumbers[this.sampleIndex];
        },

        renderBarcodeInto(imgEl, code) {
            if (!imgEl || typeof JsBarcode === 'undefined') return;
            try {
                JsBarcode(imgEl, code || 'B00001', {
                    format: 'CODE128',
                    displayValue: true,
                    fontSize: 12,
                    margin: 0
                });
            } catch (e) {
                console.warn('JsBarcode error:', e);
            }
        },

        renderQrcodeInto(containerEl, imgEl, code) {
            if (!containerEl || !imgEl || typeof QRCode === 'undefined') return;
            containerEl.innerHTML = '';
            containerEl.classList.remove('hidden');

            setTimeout(() => {
                try {
                    new QRCode(containerEl, {
                        text: code || 'B00001',
                        width: 128,
                        height: 128,
                        render: 'canvas'
                    });

                    let tries = 0;
                    const syncCanvas = () => {
                        const canvas = containerEl.querySelector('canvas');
                        if (canvas) {
                            imgEl.setAttribute('src', canvas.toDataURL('image/png'));
                            containerEl.classList.add('hidden');
                        } else if (tries < 20) {
                            tries++;
                            requestAnimationFrame(syncCanvas);
                        }
                    };
                    syncCanvas();
                } catch (e) {
                    console.warn('QRCode error:', e);
                }
            }, 20);
        }
    },
    mounted() {
        this.initCode();
    }
};

