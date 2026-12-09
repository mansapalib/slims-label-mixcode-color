/**
 * @author Drajat Hasan / SLiMS Community
 * @desc General Settings Component (subSettings.js)
 */

const template = `
<div class="space-y-6 max-w-4xl mx-auto pb-16">
    <!-- Header Card -->
    <div class="lbc-card p-6">
        <div class="flex items-center justify-between flex-wrap gap-4">
            <div>
                <h2 class="text-base font-semibold text-primary m-0">Pengaturan utama cetak label</h2>
                <p class="text-sm text-sec mt-1 mb-0">
                    Tata letak lembar cetak, identitas perpustakaan, jenis kode, margin kertas, dan perilaku dialog printer
                </p>
            </div>
            <button type="button" @click="save" :disabled="isSaving" :class="['lbc-btn', savedRecently ? 'lbc-btn-saved' : 'lbc-btn-primary']">
                <svg v-if="!isSaving && !savedRecently" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" viewBox="0 0 24 24" aria-hidden="true">
                    <path d="M19 21H5a2 2 0 01-2-2V5a2 2 0 012-2h11l5 5v11a2 2 0 01-2 2z"/>
                    <polyline points="17 21 17 13 7 13 7 21"/>
                    <polyline points="7 3 7 8 15 8"/>
                </svg>
                <svg v-else-if="savedRecently" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" viewBox="0 0 24 24" aria-hidden="true">
                    <path d="M5 13l4 4L19 7"/>
                </svg>
                <svg v-else width="16" height="16" class="animate-spin" fill="none" viewBox="0 0 24 24" aria-hidden="true">
                    <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
                    <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"></path>
                </svg>
                <span>{{ isSaving ? 'Menyimpan...' : (savedRecently ? 'Tersimpan' : 'Simpan pengaturan') }}</span>
                <kbd class="lbc-kbd">Ctrl+S</kbd>
            </button>
        </div>
    </div>

    <!-- 0. Identitas Label Perpustakaan -->
    <div class="lbc-card p-6">
        <div class="flex items-center justify-between flex-wrap gap-3 pb-4 mb-4 border-b border-hairline">
            <div>
                <h3 class="text-sm font-medium text-primary m-0">Identitas label perpustakaan</h3>
                <p class="text-xs text-muted mt-1 mb-0">Nama perpustakaan dan sub-nama opsional pada pita atas label punggung buku</p>
            </div>
            <div class="flex items-center gap-2 shrink-0">
                <button type="button" @click="fillFromSlims" class="lbc-btn lbc-btn-secondary lbc-btn-sm">Isi dari SLiMS</button>
                <button type="button" @click="resetIdentity" class="lbc-btn lbc-btn-secondary lbc-btn-sm">Reset ke bawaan</button>
            </div>
        </div>

        <div class="grid grid-cols-1 md:grid-cols-2 gap-4 items-start">
            <div>
                <div class="flex items-center justify-between gap-2 mb-2" style="min-height: 24px;">
                    <label for="lbcLibraryName" class="text-xs font-medium text-sec m-0">Nama perpustakaan</label>
                </div>
                <input id="lbcLibraryName" type="text" v-model="form.libraryName" maxlength="80" :placeholder="defaultLibraryName || 'Perpustakaan'" class="lbc-input w-full" />
                <p class="text-xs text-muted mt-2 mb-0">Kosongkan untuk memakai bawaan SLiMS: <span class="font-medium text-sec">{{ defaultLibraryName || 'Perpustakaan' }}</span></p>
            </div>
            <div>
                <div class="flex items-center justify-between gap-2 mb-2" style="min-height: 24px;">
                    <label for="lbcLibrarySubName" class="text-xs font-medium text-sec m-0">Sub-nama perpustakaan</label>
                    <span class="lbc-tag">Opsional</span>
                </div>
                <input id="lbcLibrarySubName" type="text" v-model="form.librarySubName" maxlength="80" :placeholder="defaultLibrarySubName || 'Contoh: Perpustakaan Kampus Utama'" class="lbc-input w-full" />
                <p class="text-xs text-muted mt-2 mb-0">Tampil di baris kedua pita label dan disembunyikan jika kosong</p>
            </div>
        </div>

        <div class="mt-4 px-4 py-3 bg-raised rounded-lg border border-hairline flex items-center justify-between flex-wrap gap-3">
            <span class="text-xs font-medium text-sec">Pratinjau pita kepala label</span>
            <div class="border border-black bg-white text-center px-4 py-1 min-w-[180px]" style="color: #18181b;">
                <div class="text-sm font-semibold leading-tight break-words">{{ previewLibraryName }}</div>
                <div v-if="previewLibrarySubName" class="leading-tight font-medium break-words" style="font-size: 10px; margin-top: 1px;">{{ previewLibrarySubName }}</div>
            </div>
        </div>
    </div>

    <!-- 1. Pola Posisi Label -->
    <div class="lbc-card p-6">
        <div class="mb-4">
            <h3 class="text-sm font-medium text-primary m-0">Pola posisi label</h3>
            <p class="text-xs text-muted mt-1 mb-0">Tata letak barcode relatif terhadap nomor panggil pada punggung buku</p>
        </div>

        <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
            <!-- Right -->
            <div @click="form.template = 'right'" :class="['lbc-option-card flex flex-col', form.template === 'right' ? 'selected' : '']">
                <div class="flex items-center justify-between gap-2">
                    <div class="font-medium text-sm text-primary">Label kanan</div>
                    <div class="lbc-option-check">
                        <svg v-if="form.template === 'right'" width="12" height="12" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" viewBox="0 0 24 24" aria-hidden="true">
                            <path d="M5 13l4 4L19 7"/>
                        </svg>
                    </div>
                </div>
                <div class="mt-3 p-2 bg-raised rounded-lg border border-hairline flex items-center justify-between gap-2 text-xs font-mono text-sec">
                    <span class="flex-1 text-center py-1 bg-white border border-hairline rounded">Call No</span>
                    <span class="w-10 text-center py-1 bg-white border border-hairline rounded text-primary">||||</span>
                </div>
                <p class="text-xs text-muted mt-3 mb-0">Nomor panggil di kiri, kode tegak di kanan</p>
            </div>

            <!-- Left -->
            <div @click="form.template = 'left'" :class="['lbc-option-card flex flex-col', form.template === 'left' ? 'selected' : '']">
                <div class="flex items-center justify-between gap-2">
                    <div class="font-medium text-sm text-primary">Label kiri</div>
                    <div class="lbc-option-check">
                        <svg v-if="form.template === 'left'" width="12" height="12" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" viewBox="0 0 24 24" aria-hidden="true">
                            <path d="M5 13l4 4L19 7"/>
                        </svg>
                    </div>
                </div>
                <div class="mt-3 p-2 bg-raised rounded-lg border border-hairline flex items-center justify-between gap-2 text-xs font-mono text-sec">
                    <span class="w-10 text-center py-1 bg-white border border-hairline rounded text-primary">||||</span>
                    <span class="flex-1 text-center py-1 bg-white border border-hairline rounded">Call No</span>
                </div>
                <p class="text-xs text-muted mt-3 mb-0">Kode tegak di kiri, nomor panggil di kanan</p>
            </div>

            <!-- Both -->
            <div @click="form.template = 'both'" :class="['lbc-option-card flex flex-col', form.template === 'both' ? 'selected' : '']">
                <div class="flex items-center justify-between gap-2">
                    <div class="font-medium text-sm text-primary">Label dua sisi</div>
                    <div class="lbc-option-check">
                        <svg v-if="form.template === 'both'" width="12" height="12" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" viewBox="0 0 24 24" aria-hidden="true">
                            <path d="M5 13l4 4L19 7"/>
                        </svg>
                    </div>
                </div>
                <div class="mt-3 p-2 bg-raised rounded-lg border border-hairline flex items-center justify-between gap-1 text-xs font-mono text-sec">
                    <span class="w-8 text-center py-1 bg-white border border-hairline rounded text-primary">|||</span>
                    <span class="flex-1 text-center py-1 bg-white border border-hairline rounded">Call No</span>
                    <span class="w-8 text-center py-1 bg-white border border-hairline rounded text-primary">|||</span>
                </div>
                <p class="text-xs text-muted mt-3 mb-0">Kode ganda di sisi kiri dan kanan nomor panggil</p>
            </div>
        </div>
    </div>

    <!-- 2. Tipe Kode -->
    <div class="lbc-card p-6">
        <div class="mb-4">
            <h3 class="text-sm font-medium text-primary m-0">Tipe kode</h3>
            <p class="text-xs text-muted mt-1 mb-0">Format identifikasi item yang dihasilkan pada label</p>
        </div>

        <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
            <!-- Barcode 1D -->
            <div @click="form.codeType = 'Barcode'" :class="['lbc-option-card', form.codeType === 'Barcode' ? 'selected' : '']">
                <div class="flex items-center justify-between gap-3">
                    <div class="flex items-center gap-3">
                        <div class="w-10 h-10 rounded-lg bg-raised flex items-center justify-center text-primary border border-hairline shrink-0">
                            <svg width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" viewBox="0 0 24 24" aria-hidden="true">
                                <path d="M4 6v12M8 6v12M11 6v12M15 6v12M17 6v12M20 6v12"/>
                            </svg>
                        </div>
                        <div>
                            <div class="font-medium text-sm text-primary">Barcode 1D (Code 128)</div>
                            <div class="text-xs text-muted">Standar pemindai laser perpustakaan</div>
                        </div>
                    </div>
                    <div class="lbc-option-check">
                        <svg v-if="form.codeType === 'Barcode'" width="12" height="12" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" viewBox="0 0 24 24" aria-hidden="true">
                            <path d="M5 13l4 4L19 7"/>
                        </svg>
                    </div>
                </div>
            </div>

            <!-- QR Code 2D -->
            <div @click="form.codeType = 'Qrcode'" :class="['lbc-option-card', form.codeType === 'Qrcode' ? 'selected' : '']">
                <div class="flex items-center justify-between gap-3">
                    <div class="flex items-center gap-3">
                        <div class="w-10 h-10 rounded-lg bg-raised flex items-center justify-center text-primary border border-hairline shrink-0">
                            <svg width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" viewBox="0 0 24 24" aria-hidden="true">
                                <rect x="3" y="3" width="7" height="7" rx="1"/>
                                <rect x="14" y="3" width="7" height="7" rx="1"/>
                                <rect x="3" y="14" width="7" height="7" rx="1"/>
                                <path d="M14 14h3v3h-3zM18 18h3v3h-3zM14 20h2M20 14v2"/>
                            </svg>
                        </div>
                        <div>
                            <div class="font-medium text-sm text-primary">QR Code 2D</div>
                            <div class="text-xs text-muted">Matriks ringkas untuk pemindai kamera dan 2D</div>
                        </div>
                    </div>
                    <div class="lbc-option-check">
                        <svg v-if="form.codeType === 'Qrcode'" width="12" height="12" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" viewBox="0 0 24 24" aria-hidden="true">
                            <path d="M5 13l4 4L19 7"/>
                        </svg>
                    </div>
                </div>
            </div>
        </div>
    </div>

    <!-- 3. Kolom & Pemisah Halaman -->
    <div class="lbc-card p-6">
        <div class="mb-4">
            <h3 class="text-sm font-medium text-primary m-0">Tata letak kolom dan pemisah halaman</h3>
            <p class="text-xs text-muted mt-1 mb-0">Jumlah label per baris dan batas baris tiap lembar kertas</p>
        </div>

        <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
                <label class="block text-xs font-medium text-sec mb-2">
                    Kolom per baris (chunk)
                </label>
                <div class="flex items-center flex-wrap gap-2">
                    <button v-for="col in [1, 2, 3, 4]" :key="col" type="button"
                        @click="form.chunk = col"
                        :class="['lbc-btn lbc-btn-sm tabular-nums', form.chunk === col ? 'lbc-btn-primary' : 'lbc-btn-secondary']">
                        {{ col }} kolom
                    </button>
                </div>
                <p class="text-xs text-muted mt-2 mb-0">Standar cetak stiker A4 umumnya menggunakan 2 kolom</p>
            </div>

            <div>
                <label class="block text-xs font-medium text-sec mb-2">
                    Ganti halaman otomatis (page break)
                </label>
                <div class="flex items-center gap-3">
                    <div class="lbc-stepper">
                        <button type="button" @click="stepValue('pageBreakAt', -1, 1, 20)" class="lbc-stepper-btn" aria-label="Kurangi baris">-</button>
                        <input type="number" v-model.number="form.pageBreakAt" min="1" max="20" aria-label="Baris per lembar" />
                        <button type="button" @click="stepValue('pageBreakAt', 1, 1, 20)" class="lbc-stepper-btn" aria-label="Tambah baris">+</button>
                    </div>
                    <span class="text-xs text-sec">baris per lembar</span>
                </div>
                <p class="text-xs text-muted mt-2 mb-0">Rekomendasi kertas A4: 5 atau 6 baris per halaman</p>
            </div>
        </div>
    </div>

    <!-- 4. Margin Kertas Cetak -->
    <div class="lbc-card p-6">
        <div class="flex items-center justify-between flex-wrap gap-3 mb-4">
            <div>
                <h3 class="text-sm font-medium text-primary m-0">Margin kertas cetak</h3>
                <p class="text-xs text-muted mt-1 mb-0">Jarak tepi halaman cetak untuk CSS @page</p>
            </div>
            <div class="flex items-center flex-wrap gap-2">
                <span class="text-xs text-muted">Preset</span>
                <button type="button" @click="applyMarginPreset(5, 'mm')" class="lbc-btn lbc-btn-secondary lbc-btn-sm tabular-nums">5 mm</button>
                <button type="button" @click="applyMarginPreset(2, 'mm')" class="lbc-btn lbc-btn-secondary lbc-btn-sm tabular-nums">2 mm</button>
                <button type="button" @click="applyMarginPreset(8, 'mm')" class="lbc-btn lbc-btn-secondary lbc-btn-sm tabular-nums">8 mm</button>
                <button type="button" @click="applyMarginPreset(10, 'mm')" class="lbc-btn lbc-btn-secondary lbc-btn-sm tabular-nums">10 mm</button>
            </div>
        </div>

        <div class="grid grid-cols-2 sm:grid-cols-4 gap-4 bg-raised p-4 rounded-lg border border-hairline">
            <div>
                <label class="block text-xs font-medium text-sec mb-1">Atas</label>
                <div class="flex items-center">
                    <input type="number" v-model.number="margin.top" step="0.5" class="lbc-input lbc-input-mono text-center rounded-r-none border-r-0" />
                    <span class="px-2 h-9 inline-flex items-center bg-white border border-l-0 border-hairline rounded-r-lg text-xs font-mono text-muted">{{ margin.unit }}</span>
                </div>
            </div>
            <div>
                <label class="block text-xs font-medium text-sec mb-1">Kanan</label>
                <div class="flex items-center">
                    <input type="number" v-model.number="margin.right" step="0.5" class="lbc-input lbc-input-mono text-center rounded-r-none border-r-0" />
                    <span class="px-2 h-9 inline-flex items-center bg-white border border-l-0 border-hairline rounded-r-lg text-xs font-mono text-muted">{{ margin.unit }}</span>
                </div>
            </div>
            <div>
                <label class="block text-xs font-medium text-sec mb-1">Bawah</label>
                <div class="flex items-center">
                    <input type="number" v-model.number="margin.bottom" step="0.5" class="lbc-input lbc-input-mono text-center rounded-r-none border-r-0" />
                    <span class="px-2 h-9 inline-flex items-center bg-white border border-l-0 border-hairline rounded-r-lg text-xs font-mono text-muted">{{ margin.unit }}</span>
                </div>
            </div>
            <div>
                <label class="block text-xs font-medium text-sec mb-1">Kiri</label>
                <div class="flex items-center">
                    <input type="number" v-model.number="margin.left" step="0.5" class="lbc-input lbc-input-mono text-center rounded-r-none border-r-0" />
                    <span class="px-2 h-9 inline-flex items-center bg-white border border-l-0 border-hairline rounded-r-lg text-xs font-mono text-muted">{{ margin.unit }}</span>
                </div>
            </div>
        </div>
        <div class="mt-3 flex items-center justify-between flex-wrap gap-2 text-xs text-muted">
            <div class="flex items-center gap-2">
                <span>CSS margin</span>
                <span class="lbc-measure">{{ formattedMargin }}</span>
            </div>
            <div class="flex items-center gap-2">
                <label for="lbcMarginUnit">Satuan</label>
                <select id="lbcMarginUnit" v-model="margin.unit" class="lbc-input" style="width: auto; height: 28px; font-size: 12px; padding: 0 8px;">
                    <option value="mm">Milimeter (mm)</option>
                    <option value="cm">Sentimeter (cm)</option>
                </select>
            </div>
        </div>
    </div>

    <!-- 5. Dialog Cetak Otomatis -->
    <div class="lbc-card p-6">
        <div class="flex items-center justify-between gap-4">
            <div>
                <h3 class="text-sm font-medium text-primary m-0">Dialog cetak otomatis</h3>
                <p class="text-xs text-muted mt-1 mb-0">
                    Menjalankan dialog cetak peramban saat halaman hasil cetak dibuka
                </p>
            </div>
            <label class="lbc-switch">
                <input type="checkbox" v-model="form.autoprint" :true-value="1" :false-value="0" aria-label="Aktifkan dialog cetak otomatis" />
                <span class="lbc-slider"></span>
            </label>
        </div>
    </div>

    <!-- Bottom Save Bar -->
    <div class="lbc-card p-4 flex items-center justify-between flex-wrap gap-4">
        <span class="text-xs text-muted">Perubahan disimpan ke tabel konfigurasi SLiMS</span>
        <button type="button" @click="save" :disabled="isSaving" class="lbc-btn lbc-btn-primary">
            <svg v-if="!isSaving" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" viewBox="0 0 24 24" aria-hidden="true">
                <path d="M5 13l4 4L19 7"/>
            </svg>
            <span>{{ isSaving ? 'Menyimpan...' : 'Simpan pengaturan' }}</span>
        </button>
    </div>
</div>
`;

export default {
    name: 'Settings',
    template,
    props: {
        initialData: {
            type: Object,
            default: () => ({})
        },
        defaultLibraryName: {
            type: String,
            default: 'Perpustakaan'
        },
        defaultLibrarySubName: {
            type: String,
            default: ''
        }
    },
    data() {
        const raw = Object.assign({
            chunk: 2,
            template: 'right',
            codeType: 'Barcode',
            marginPage: '5mm 5mm 5mm 5mm',
            pageBreakAt: 6,
            autoprint: 1,
            libraryName: '',
            librarySubName: ''
        }, this.initialData);

        return {
            form: {
                chunk: parseInt(raw.chunk) || 2,
                template: raw.template || 'right',
                codeType: raw.codeType || 'Barcode',
                pageBreakAt: parseInt(raw.pageBreakAt) || 6,
                autoprint: parseInt(raw.autoprint) ? 1 : 0,
                libraryName: raw.libraryName || '',
                librarySubName: raw.librarySubName || ''
            },
            margin: this.parseMarginString(raw.marginPage),
            isSaving: false,
            savedRecently: false
        };
    },
    watch: {
        initialData: {
            deep: true,
            handler(newVal) {
                if (newVal) {
                    if (newVal.chunk !== undefined) this.form.chunk = parseInt(newVal.chunk) || 2;
                    if (newVal.template !== undefined) this.form.template = newVal.template;
                    if (newVal.codeType !== undefined) this.form.codeType = newVal.codeType;
                    if (newVal.pageBreakAt !== undefined) this.form.pageBreakAt = parseInt(newVal.pageBreakAt) || 6;
                    if (newVal.autoprint !== undefined) this.form.autoprint = parseInt(newVal.autoprint) ? 1 : 0;
                    if (newVal.libraryName !== undefined) this.form.libraryName = newVal.libraryName || '';
                    if (newVal.librarySubName !== undefined) this.form.librarySubName = newVal.librarySubName || '';
                    if (newVal.marginPage) this.margin = this.parseMarginString(newVal.marginPage);
                }
            }
        }
    },
    computed: {
        formattedMargin() {
            const { top, right, bottom, left, unit } = this.margin;
            return `${top}${unit} ${right}${unit} ${bottom}${unit} ${left}${unit}`;
        },

        previewLibraryName() {
            return (this.form.libraryName || '').trim() || this.defaultLibraryName || 'Perpustakaan';
        },

        previewLibrarySubName() {
            return (this.form.librarySubName || '').trim();
        }
    },
    methods: {
        fillFromSlims() {
            this.form.libraryName = this.defaultLibraryName || '';
            this.form.librarySubName = this.defaultLibrarySubName || '';
        },

        resetIdentity() {
            this.form.libraryName = '';
            this.form.librarySubName = '';
        },
        parseMarginString(marginStr = '5mm 5mm 5mm 5mm') {
            const parts = marginStr.trim().split(/\s+/);
            const parseVal = (str, def = 5) => {
                if (!str) return def;
                const match = str.match(/([0-9.]+)/);
                return match ? parseFloat(match[1]) : def;
            };

            const unitMatch = marginStr.match(/[a-zA-Z]+/);
            const unit = unitMatch ? unitMatch[0] : 'mm';

            return {
                top: parseVal(parts[0], 5),
                right: parseVal(parts[1], parts[0] ? parseVal(parts[0], 5) : 5),
                bottom: parseVal(parts[2], parts[0] ? parseVal(parts[0], 5) : 5),
                left: parseVal(parts[3], parts[1] ? parseVal(parts[1], 5) : 5),
                unit: unit === 'cm' ? 'cm' : 'mm'
            };
        },

        applyMarginPreset(val, unit = 'mm') {
            this.margin = {
                top: val,
                right: val,
                bottom: val,
                left: val,
                unit
            };
        },

        stepValue(field, delta, min = 1, max = 20) {
            const curr = parseInt(this.form[field], 10);
            const base = Number.isNaN(curr) ? min : curr;
            this.form[field] = Math.min(max, Math.max(min, base + delta));
        },

        async save() {
            this.isSaving = true;
            const payload = Object.assign({}, this.form, {
                marginPage: this.formattedMargin
            });

            const res = await this.$root.saveConfig('settings', payload);
            this.isSaving = false;
            if (res && res.success) {
                this.savedRecently = true;
                setTimeout(() => { this.savedRecently = false; }, 2500);
            }
        }
    }
};