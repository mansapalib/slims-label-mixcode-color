/**
 * @author Drajat Hasan / SLiMS Community
 * @desc Modern DDC Classification Color Selector Component (selectColor.js)
 */

const DDC_CLASSES = [
    { code: '0XX', dewey: '000', title: 'Karya Umum, Komputer & Informasi', desc: 'Sains perpustakaan, ensiklopedia, komputasi' },
    { code: '1XX', dewey: '100', title: 'Filsafat & Psikologi', desc: 'Etika, logika, psikologi terapan' },
    { code: '2XX', dewey: '200', title: 'Agama & Teologi', desc: 'Islam, Kristen, Hindu, Budha, perbandingan agama' },
    { code: '3XX', dewey: '300', title: 'Ilmu Sosial', desc: 'Sosiologi, politik, hukum, ekonomi, pendidikan' },
    { code: '4XX', dewey: '400', title: 'Bahasa & Linguistik', desc: 'Kamus, tata bahasa, bahasa Indonesia & asing' },
    { code: '5XX', dewey: '500', title: 'Sains Murni & Matematika', desc: 'Fisika, kimia, biologi, zoologi, matematika' },
    { code: '6XX', dewey: '600', title: 'Teknologi & Ilmu Terapan', desc: 'Kedokteran, teknik mesin, pertanian, manajemen' },
    { code: '7XX', dewey: '700', title: 'Kesenian & Rekreasi', desc: 'Musik, fotografi, arsitektur, olahraga' },
    { code: '8XX', dewey: '800', title: 'Kesusastraan & Sastra', desc: 'Novel, fiksi, puisi, drama, kritik sastra' },
    { code: '9XX', dewey: '900', title: 'Sejarah & Geografi', desc: 'Peta, biografi, sejarah Indonesia & dunia' }
];

const PRESETS = {
    rainbow: {
        label: 'Standar DDC',
        desc: 'Warna kontras yang umum dipakai di perpustakaan sekolah dan umum',
        colors: {
            '0XX': '#38bdf8',
            '1XX': '#facc15',
            '2XX': '#3b82f6',
            '3XX': '#fb923c',
            '4XX': '#a3e635',
            '5XX': '#22c55e',
            '6XX': '#a855f7',
            '7XX': '#ef4444',
            '8XX': '#ec4899',
            '9XX': '#6366f1'
        }
    },
    pastel: {
        label: 'Pastel',
        desc: 'Nada warna lembut dengan kontras teks gelap yang nyaman dibaca',
        colors: {
            '0XX': '#bae6fd',
            '1XX': '#fef08a',
            '2XX': '#bfdbfe',
            '3XX': '#fed7aa',
            '4XX': '#d9f99d',
            '5XX': '#bbf7d0',
            '6XX': '#e9d5ff',
            '7XX': '#fecdd3',
            '8XX': '#fbcfe8',
            '9XX': '#c7d2fe'
        }
    },
    slate: {
        label: 'Monokrom',
        desc: 'Gradasi abu-abu netral dari terang ke gelap',
        colors: {
            '0XX': '#cbd5e1',
            '1XX': '#94a3b8',
            '2XX': '#64748b',
            '3XX': '#475569',
            '4XX': '#334155',
            '5XX': '#1e293b',
            '6XX': '#334155',
            '7XX': '#475569',
            '8XX': '#64748b',
            '9XX': '#94a3b8'
        }
    },
    white: {
        label: 'Putih polos',
        desc: 'Kembalikan seluruh pita nomor panggil ke putih polos',
        colors: {
            '0XX': '#ffffff',
            '1XX': '#ffffff',
            '2XX': '#ffffff',
            '3XX': '#ffffff',
            '4XX': '#ffffff',
            '5XX': '#ffffff',
            '6XX': '#ffffff',
            '7XX': '#ffffff',
            '8XX': '#ffffff',
            '9XX': '#ffffff'
        }
    }
};

const template = `
<div class="space-y-6 max-w-5xl mx-auto pb-16">
    <!-- Header Card -->
    <div class="lbc-card p-6">
        <div class="flex items-center justify-between flex-wrap gap-4">
            <div>
                <h2 class="text-base font-semibold text-primary m-0">Warna klasifikasi nomor panggil (DDC)</h2>
                <p class="text-sm text-sec mt-1 mb-0">
                    Warna pita atas nomor panggil buku per kelas Dewey Decimal Classification (000–900)
                </p>
            </div>
            <button type="button" @click="save" :disabled="isSaving" class="lbc-btn lbc-btn-primary">
                <svg v-if="!isSaving" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" viewBox="0 0 24 24" aria-hidden="true">
                    <path d="M19 21H5a2 2 0 01-2-2V5a2 2 0 012-2h11l5 5v11a2 2 0 01-2 2z"/>
                    <polyline points="17 21 17 13 7 13 7 21"/>
                    <polyline points="7 3 7 8 15 8"/>
                </svg>
                <svg v-else width="16" height="16" class="animate-spin" fill="none" viewBox="0 0 24 24" aria-hidden="true">
                    <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
                    <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"></path>
                </svg>
                <span>{{ isSaving ? 'Menyimpan...' : 'Simpan semua warna' }}</span>
                <kbd class="lbc-kbd">Ctrl+S</kbd>
            </button>
        </div>

        <!-- Quick Palette Presets Bar -->
        <div class="mt-4 pt-4 border-t border-hairline flex items-center flex-wrap gap-2">
            <span class="text-xs text-muted mr-1">Palet cepat</span>
            <button v-for="(preset, key) in presets" :key="key" type="button"
                @click="applyPreset(key)"
                class="lbc-btn lbc-btn-secondary lbc-btn-sm" :title="preset.desc">
                <span>{{ preset.label }}</span>
            </button>
        </div>
    </div>

    <!-- Virtual Bookshelf Simulation -->
    <div class="lbc-card p-6">
        <div class="flex items-center justify-between flex-wrap gap-2 mb-3">
            <div>
                <h3 class="text-sm font-medium text-primary m-0">Simulasi pita warna pada punggung buku</h3>
                <p class="text-xs text-muted mt-1 mb-0">Klik buku untuk menyorot kartu pengaturan kelas DDC terkait</p>
            </div>
            <span class="text-xs text-muted tabular-nums">10 kelas (000–900)</span>
        </div>

        <div class="lbc-bookshelf">
            <div v-for="item in ddcList" :key="item.code"
                @click="focusClass(item.code)"
                :class="['lbc-book-spine', activeClass === item.code ? 'is-active' : '']"
                :style="{ height: getSpineHeight(item.dewey) + 'px' }">
                <!-- Top Color Band -->
                <div class="w-full h-7 rounded-sm flex items-center justify-center text-xs font-mono font-medium tabular-nums border border-black/10"
                    :style="{ backgroundColor: colors[item.code] || '#ffffff', color: getContrastColor(colors[item.code]) }">
                    {{ item.dewey }}
                </div>
                <!-- Spine Title -->
                <div class="text-[10px] font-medium text-center text-sec truncate px-1" style="writing-mode: vertical-rl; transform: rotate(180deg);">
                    {{ item.title }}
                </div>
                <!-- Bottom Call number tag -->
                <div class="lbc-spine-tag">
                    {{ item.code }}
                </div>
            </div>
        </div>
    </div>

    <!-- 10 DDC Color Cards Grid -->
    <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div v-for="item in ddcList" :key="item.code"
            :id="'card-' + item.code"
            :class="['lbc-color-card', activeClass === item.code ? 'is-active' : '']">
            <!-- Clickable Swatch with Hidden Native Input -->
            <label class="lbc-color-swatch" :style="{ backgroundColor: colors[item.code] || '#ffffff' }" title="Pilih warna">
                <input type="color" v-model="colors[item.code]" @input="onColorChange(item.code, $event.target.value)" />
            </label>

            <!-- Details -->
            <div class="flex-1 min-w-0">
                <div class="flex items-center gap-2">
                    <span class="lbc-tag font-mono tabular-nums">{{ item.code }}</span>
                    <span class="text-xs font-medium text-primary truncate">{{ item.title }}</span>
                </div>
                <p class="text-xs text-muted truncate mt-1 mb-0">{{ item.desc }}</p>
                
                <!-- Bottom controls -->
                <div class="flex items-center gap-2 mt-2">
                    <div class="flex items-center">
                        <span class="text-xs font-mono text-muted px-2 h-7 inline-flex items-center bg-raised border border-r-0 border-hairline rounded-l-md">#</span>
                        <input type="text"
                            :value="cleanHex(colors[item.code])"
                            @input="updateHex(item.code, $event.target.value)"
                            maxlength="6"
                            placeholder="ffffff"
                            class="w-20 h-7 px-2 text-xs font-mono tabular-nums uppercase bg-white border border-hairline rounded-r-md focus:outline-none" />
                    </div>

                    <!-- Contrast indicator preview pill -->
                    <span class="text-[11px] px-2 py-0.5 rounded border font-medium"
                        :style="{ backgroundColor: colors[item.code] || '#ffffff', color: getContrastColor(colors[item.code]), borderColor: 'rgba(24,24,27,0.16)' }">
                        Contoh teks
                    </span>

                    <button type="button" @click="resetColor(item.code)" class="lbc-btn-ghost ml-auto" title="Reset ke putih">
                        Reset
                    </button>
                </div>
            </div>
        </div>
    </div>

    <!-- Bottom Save Bar -->
    <div class="lbc-card p-4 flex items-center justify-between flex-wrap gap-4">
        <span class="text-xs text-muted">Warna pita diterapkan otomatis ke pratinjau dan hasil cetak label</span>
        <button type="button" @click="save" :disabled="isSaving" class="lbc-btn lbc-btn-primary">
            <svg v-if="!isSaving" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" viewBox="0 0 24 24" aria-hidden="true">
                <path d="M5 13l4 4L19 7"/>
            </svg>
            <span>{{ isSaving ? 'Menyimpan...' : 'Simpan semua warna' }}</span>
        </button>
    </div>
</div>
`;

export default {
    name: 'SelectColor',
    template,
    props: {
        initialColors: {
            type: Object,
            default: () => ({})
        }
    },
    data() {
        const defaultColors = {
            '0XX': '#ffffff',
            '1XX': '#ffffff',
            '2XX': '#ffffff',
            '3XX': '#ffffff',
            '4XX': '#ffffff',
            '5XX': '#ffffff',
            '6XX': '#ffffff',
            '7XX': '#ffffff',
            '8XX': '#ffffff',
            '9XX': '#ffffff'
        };

        const merged = Object.assign({}, defaultColors, this.initialColors);

        return {
            ddcList: DDC_CLASSES,
            presets: PRESETS,
            colors: merged,
            activeClass: null,
            isSaving: false
        };
    },
    methods: {
        cleanHex(color = '#ffffff') {
            return String(color).replace('#', '').substring(0, 6);
        },

        updateHex(classCode, val) {
            let hex = val.replace(/[^0-9a-fA-F]/g, '').substring(0, 6);
            if (hex.length >= 3) {
                this.$set(this.colors, classCode, '#' + hex);
            }
        },

        onColorChange(classCode, val) {
            this.$set(this.colors, classCode, val);
        },

        resetColor(classCode) {
            this.$set(this.colors, classCode, '#ffffff');
        },

        applyPreset(presetKey) {
            if (PRESETS[presetKey]) {
                const target = PRESETS[presetKey].colors;
                Object.keys(target).forEach(code => {
                    this.$set(this.colors, code, target[code]);
                });
                this.$root.showToast(`Palet "${PRESETS[presetKey].label}" diterapkan. Klik Simpan untuk menyimpan perubahan`, 'success');
            }
        },

        focusClass(classCode) {
            this.activeClass = classCode;
            const el = document.getElementById('card-' + classCode);
            if (el) {
                el.scrollIntoView({ behavior: 'smooth', block: 'center' });
            }
        },

        getSpineHeight(dewey) {
            // Random-looking but deterministic height for bookshelf visualization
            const heights = [140, 160, 150, 175, 155, 165, 170, 145, 180, 150];
            const idx = parseInt(dewey) / 100 || 0;
            return heights[idx] || 150;
        },

        getContrastColor(hexColor = '#ffffff') {
            if (!hexColor) return '#000000';
            const hex = hexColor.replace('#', '').substring(0, 6);
            if (hex.length < 6) return '#000000';

            const r = parseInt(hex.substr(0, 2), 16);
            const g = parseInt(hex.substr(2, 2), 16);
            const b = parseInt(hex.substr(4, 2), 16);
            const yiq = ((r * 299) + (g * 587) + (b * 114)) / 1000;
            return (yiq >= 140) ? '#0f172a' : '#ffffff';
        },

        async save() {
            this.isSaving = true;
            await this.$root.saveConfig('color', this.colors);
            this.isSaving = false;
        }
    }
};