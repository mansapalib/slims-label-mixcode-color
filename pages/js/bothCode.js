/**
 * @author Drajat Hasan / SLiMS Community
 * @desc Label Dua Sisi (Both Barcodes) Customizer Component
 */

import { codeEditorMixin, toNum } from './codeEditorHelpers.js?v=20261209b';

const template = `
<div class="space-y-6 max-w-7xl mx-auto pb-16">
    <!-- Header Bar -->
    <div class="lbc-card p-6">
        <div class="flex items-center justify-between flex-wrap gap-4">
            <div>
                <h2 class="text-base font-semibold text-primary m-0">Desain label dua sisi</h2>
                <p class="text-sm text-sec mt-1 mb-0">
                    Kode item tegak di sisi kiri dan kanan dengan nomor panggil di tengah
                </p>
            </div>
            <div class="flex items-center gap-2">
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
                    <span>{{ isSaving ? 'Menyimpan...' : (savedRecently ? 'Tersimpan' : 'Simpan desain') }}</span>
                    <kbd class="lbc-kbd">Ctrl+S</kbd>
                </button>
            </div>
        </div>
    </div>

    <!-- Studio Grid: Controls on Left, Live Preview on Right -->
    <div class="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <!-- Controls Column (5 cols) -->
        <div class="lg:col-span-5 space-y-4">
            <!-- 1. Dimensi Kotak Label & Kotak Barcode -->
            <div class="lbc-card p-5">
                <div class="flex items-center justify-between mb-3">
                    <h3 class="text-sm font-medium text-primary m-0">Ukuran kotak label dan kode</h3>
                    <span class="lbc-tag font-mono">em / px</span>
                </div>

                <!-- Presets -->
                <div class="flex items-center flex-wrap gap-2 mb-4">
                    <span class="text-xs text-muted">Preset</span>
                    <button type="button" @click="applySizePreset(22, 10)" class="lbc-btn lbc-btn-secondary lbc-btn-sm tabular-nums">Standar (22x10)</button>
                    <button type="button" @click="applySizePreset(20, 10)" class="lbc-btn lbc-btn-secondary lbc-btn-sm tabular-nums">Sedang (20x10)</button>
                    <button type="button" @click="applySizePreset(24, 11)" class="lbc-btn lbc-btn-secondary lbc-btn-sm tabular-nums">Lebar (24x11)</button>
                </div>

                <div class="space-y-4">
                    <div>
                        <div class="flex items-center justify-between text-xs font-medium text-sec mb-1">
                            <span>Lebar label total</span>
                            <span class="lbc-measure">{{ form.widthBox }} em</span>
                        </div>
                        <div class="flex items-center gap-2">
                            <input type="range" v-model.number="form.widthBox" min="16" max="34" step="0.5" class="flex-1 lbc-range" :style="rangeTrackStyle(form.widthBox, 16, 34)" />
                            <div class="lbc-stepper">
                                <button type="button" @click="step('widthBox', -0.5, 12, 45)" class="lbc-stepper-btn" aria-label="Kurangi lebar">-</button>
                                <input type="number" v-model.number="form.widthBox" step="0.5" aria-label="Lebar label total" />
                                <button type="button" @click="step('widthBox', 0.5, 12, 45)" class="lbc-stepper-btn" aria-label="Tambah lebar">+</button>
                            </div>
                        </div>
                    </div>

                    <div>
                        <div class="flex items-center justify-between text-xs font-medium text-sec mb-1">
                            <span>Tinggi label total</span>
                            <span class="lbc-measure">{{ form.heightBox }} em</span>
                        </div>
                        <div class="flex items-center gap-2">
                            <input type="range" v-model.number="form.heightBox" min="6" max="20" step="0.5" class="flex-1 lbc-range" :style="rangeTrackStyle(form.heightBox, 6, 20)" />
                            <div class="lbc-stepper">
                                <button type="button" @click="step('heightBox', -0.5, 5, 30)" class="lbc-stepper-btn" aria-label="Kurangi tinggi">-</button>
                                <input type="number" v-model.number="form.heightBox" step="0.5" aria-label="Tinggi label total" />
                                <button type="button" @click="step('heightBox', 0.5, 5, 30)" class="lbc-stepper-btn" aria-label="Tambah tinggi">+</button>
                            </div>
                        </div>
                    </div>

                    <!-- Lebar Kotak Barcode & Judul (Kanan & Kiri) -->
                    <div class="pt-3 border-t border-hairline">
                        <div class="flex items-center justify-between text-xs font-medium text-sec mb-1">
                            <span>Lebar tiap area kode dan judul</span>
                            <span class="lbc-measure">{{ form.widthBarcodeBox }} px</span>
                        </div>
                        <div class="flex items-center gap-2">
                            <input type="range" v-model.number="form.widthBarcodeBox" min="80" max="200" step="2" class="flex-1 lbc-range" :style="rangeTrackStyle(form.widthBarcodeBox, 80, 200)" />
                            <div class="lbc-stepper">
                                <button type="button" @click="step('widthBarcodeBox', -2, 80, 200)" class="lbc-stepper-btn" aria-label="Kurangi area kode">-</button>
                                <input type="number" v-model.number="form.widthBarcodeBox" step="2" aria-label="Lebar area kode" />
                                <button type="button" @click="step('widthBarcodeBox', 2, 80, 200)" class="lbc-stepper-btn" aria-label="Tambah area kode">+</button>
                            </div>
                        </div>
                        <p class="text-xs text-muted mt-1 mb-0">Diterapkan simetris pada panel barcode kiri dan kanan</p>
                    </div>
                </div>
            </div>

            <!-- 2. Posisi & Ukuran Barcode / QR -->
            <div class="lbc-card p-5">
                <div class="flex items-center justify-between mb-3">
                    <h3 class="text-sm font-medium text-primary m-0">Ukuran dan posisi kode ganda</h3>
                    <button type="button" @click="resetBarcodePosition" class="lbc-btn-ghost">Reset posisi</button>
                </div>

                <div class="grid grid-cols-2 gap-3 mb-3">
                    <div>
                        <label class="block text-xs font-medium text-sec mb-1">Panjang batang (em)</label>
                        <div class="lbc-stepper w-full flex">
                            <button type="button" @click="step('widthBarcode', -0.5, 2, 25)" class="lbc-stepper-btn">-</button>
                            <input type="number" v-model.number="form.widthBarcode" step="0.5" class="flex-1" />
                            <button type="button" @click="step('widthBarcode', 0.5, 2, 25)" class="lbc-stepper-btn">+</button>
                        </div>
                    </div>
                    <div>
                        <label class="block text-xs font-medium text-sec mb-1">Tinggi garis (em)</label>
                        <div class="lbc-stepper w-full flex">
                            <button type="button" @click="step('heightBarcode', -0.5, 1, 20)" class="lbc-stepper-btn">-</button>
                            <input type="number" v-model.number="form.heightBarcode" step="0.5" class="flex-1" />
                            <button type="button" @click="step('heightBarcode', 0.5, 1, 20)" class="lbc-stepper-btn">+</button>
                        </div>
                    </div>
                </div>

                <div class="grid grid-cols-2 gap-3">
                    <div>
                        <label class="block text-xs font-medium text-sec mb-1">Margin atas (em)</label>
                        <div class="lbc-stepper w-full flex">
                            <button type="button" @click="step('topBarcode', -0.5, -20, 20)" class="lbc-stepper-btn">-</button>
                            <input type="number" v-model.number="form.topBarcode" step="0.5" class="flex-1" />
                            <button type="button" @click="step('topBarcode', 0.5, -20, 20)" class="lbc-stepper-btn">+</button>
                        </div>
                    </div>
                    <div>
                        <label class="block text-xs font-medium text-sec mb-1">Margin kiri (em)</label>
                        <div class="lbc-stepper w-full flex">
                            <button type="button" @click="step('leftBarcode', -0.5, -25, 25)" class="lbc-stepper-btn">-</button>
                            <input type="number" v-model.number="form.leftBarcode" step="0.5" class="flex-1" />
                            <button type="button" @click="step('leftBarcode', 0.5, -25, 25)" class="lbc-stepper-btn">+</button>
                        </div>
                    </div>
                </div>
            </div>

            <!-- 3. Tipografi & Data Uji Coba -->
            <div class="lbc-card p-5">
                <h3 class="text-sm font-medium text-primary m-0 mb-3">Tipografi dan data contoh</h3>

                <div class="space-y-3">
                    <div>
                        <label class="block text-xs font-medium text-sec mb-1">Ukuran huruf nomor panggil</label>
                        <select v-model="form.callNumberFontSize" class="lbc-input">
                            <option value="text-xs">Sangat kecil (12px)</option>
                            <option value="text-sm">Standar (14px)</option>
                            <option value="text-base">Sedang (16px)</option>
                            <option value="text-lg">Besar (18px)</option>
                            <option value="text-xl">Ekstra besar (20px)</option>
                        </select>
                    </div>

                    <div>
                        <label class="block text-xs font-medium text-sec mb-1">Contoh kode item</label>
                        <input type="text" v-model="form.itemCode" @input="initCode" class="lbc-input lbc-input-mono" placeholder="B00019" />
                    </div>

                    <div>
                        <label class="block text-xs font-medium text-sec mb-1">Contoh judul buku</label>
                        <input type="text" v-model="sampleTitle" class="lbc-input" placeholder="Ensiklopedia Pengukuran Fisika" />
                    </div>

                    <div>
                        <div class="flex items-center justify-between mb-1">
                            <label class="text-xs font-medium text-sec">Contoh nomor panggil</label>
                            <button type="button" class="lbc-btn-ghost" @click="cycleSampleCallNumber">
                                <svg width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" viewBox="0 0 24 24" aria-hidden="true">
                                    <path d="M21 12a9 9 0 11-2.64-6.36"/>
                                    <path d="M21 3v6h-6"/>
                                </svg>
                                <span>Contoh lain</span>
                            </button>
                        </div>
                        <input type="text" v-model="form.callNumber" class="lbc-input lbc-input-mono" placeholder="510.1 ISK e" />
                    </div>
                </div>
            </div>
        </div>

        <!-- Live Preview Column (7 cols) -->
        <div class="lg:col-span-7 space-y-4">
            <div class="lbc-card p-5">
                <!-- Preview Toolbar -->
                <div class="flex items-center justify-between flex-wrap gap-2 pb-4 mb-4 border-b border-hairline">
                    <div>
                        <h3 class="text-sm font-medium text-primary m-0">Pratinjau label cetak</h3>
                        <p class="text-xs text-muted mt-1 mb-0">Skala proporsional terhadap dimensi fisik stiker</p>
                    </div>

                    <!-- Zoom Controls -->
                    <div class="lbc-zoom-group" role="group" aria-label="Skala pratinjau">
                        <button type="button" @click="zoom = 0.8" :class="['lbc-zoom-btn', zoom === 0.8 ? 'active' : '']">80%</button>
                        <button type="button" @click="zoom = 1" :class="['lbc-zoom-btn', zoom === 1 ? 'active' : '']">100%</button>
                        <button type="button" @click="zoom = 1.2" :class="['lbc-zoom-btn', zoom === 1.2 ? 'active' : '']">120%</button>
                    </div>
                </div>

                <!-- Preview Area -->
                <div class="lbc-preview-container overflow-hidden">
                    <div :style="{ transform: 'scale(' + zoom + ')', transformOrigin: 'center center' }">
                        <!-- Barcode Layout Card (Both Sides with Vertical Titles) -->
                        <div v-if="codeType === 'Barcode'"
                            :key="'barcode'"
                            class="lbc-label-card"
                            :style="{
                                width: form.widthBox + 'em',
                                height: form.heightBox + 'em',
                                border: '1px solid black',
                                display: 'flex',
                                boxSizing: 'border-box',
                                overflow: 'hidden',
                                background: '#ffffff'
                            }">
                            <!-- Left: Barcode 1 & Title Box -->
                            <div :style="{
                                    width: form.widthBarcodeBox + 'px',
                                    height: '100%',
                                    borderRight: '1px solid black',
                                    flexShrink: 0,
                                    position: 'relative',
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'space-between',
                                    padding: '2px 4px',
                                    boxSizing: 'border-box',
                                    overflow: 'hidden'
                                }">
                                <div style="width: calc(100% - 28px); height: 100%; position: relative;">
                                    <img ref="barcodeImgLeft" class="inline-block rot270"
                                        :style="{
                                            width: form.widthBarcode + 'em',
                                            height: form.heightBarcode + 'em',
                                            marginTop: form.topBarcode + 'em',
                                            marginLeft: form.leftBarcode + 'em',
                                            position: 'absolute'
                                        }" />
                                </div>
                                <div class="barcode-title-vertical" :title="sampleTitle">
                                    {{ formattedTitle }}
                                </div>
                            </div>

                            <!-- Middle: Call Number Box -->
                            <div style="flex: 1; height: 100%; display: flex; flex-direction: column; box-sizing: border-box;">
                                <!-- Colored Top Strip with Library Name -->
                                <div class="w-full block text-center py-0.5 px-1 select-none"
                                    :style="{
                                        borderBottom: '1px solid black',
                                        backgroundColor: previewHeaderColor,
                                        color: previewContrastColor
                                    }">
                                    <div class="text-sm font-bold leading-tight break-words">{{ libraryName }}</div>
                                    <div v-if="trimmedSubName" class="leading-tight font-medium break-words" style="font-size: 10px; margin-top: 1px;">{{ trimmedSubName }}</div>
                                </div>
                                <!-- Multi-line Call Number -->
                                <div :class="['w-full text-center font-bold leading-snug px-1', trimmedSubName ? 'mt-4' : 'mt-6', form.callNumberFontSize]"
                                    v-html="formattedCallNumber">
                                </div>
                            </div>

                            <!-- Right: Barcode 2 & Title Box -->
                            <div :style="{
                                    width: form.widthBarcodeBox + 'px',
                                    height: '100%',
                                    borderLeft: '1px solid black',
                                    flexShrink: 0,
                                    position: 'relative',
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'space-between',
                                    padding: '2px 4px',
                                    boxSizing: 'border-box',
                                    overflow: 'hidden'
                                }">
                                <div class="barcode-title-vertical" :title="sampleTitle">
                                    {{ formattedTitle }}
                                </div>
                                <div style="width: calc(100% - 28px); height: 100%; position: relative;">
                                    <img ref="barcodeImgRight" class="inline-block rot270"
                                        :style="{
                                            width: form.widthBarcode + 'em',
                                            height: form.heightBarcode + 'em',
                                            marginTop: form.topBarcode + 'em',
                                            marginLeft: form.leftBarcode + 'em',
                                            position: 'absolute'
                                        }" />
                                </div>
                            </div>
                        </div>

                        <!-- QR Code Layout Card (Both Sides) -->
                        <div v-else
                            :key="'qrcode'"
                            class="lbc-label-card"
                            :style="{
                                width: form.widthBox + 'em',
                                height: form.heightBox + 'em',
                                border: '1px solid black',
                                display: 'flex',
                                boxSizing: 'border-box',
                                overflow: 'hidden',
                                background: '#ffffff'
                            }">
                            <!-- Left: QR Code 1 & Title Box -->
                            <div :style="{
                                    width: form.widthBarcodeBox + 'px',
                                    height: '100%',
                                    borderRight: '1px solid black',
                                    flexShrink: 0,
                                    position: 'relative',
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'space-between',
                                    padding: '2px 4px',
                                    boxSizing: 'border-box',
                                    overflow: 'hidden'
                                }">
                                <div style="width: calc(100% - 28px); height: 100%; position: relative;">
                                    <img ref="qrImgLeft" class="inline-block"
                                        :style="{
                                            width: (toNum(form.widthBarcode, 8) - 2) + 'em',
                                            height: (toNum(form.heightBarcode, 4) + 2) + 'em',
                                            marginTop: (toNum(form.topBarcode, 3.5) - 1) + 'em',
                                            marginLeft: (toNum(form.leftBarcode, -5) + 2.5) + 'em',
                                            position: 'absolute'
                                        }" />
                                    <div ref="qrcodeContainer1"></div>
                                </div>
                                <div class="barcode-title-vertical" :title="sampleTitle">
                                    {{ formattedTitle }}
                                </div>
                            </div>

                            <!-- Middle: Call Number Box -->
                            <div style="flex: 1; height: 100%; display: flex; flex-direction: column; box-sizing: border-box;">
                                <div class="w-full block text-center py-0.5 px-1 select-none"
                                    :style="{
                                        borderBottom: '1px solid black',
                                        backgroundColor: previewHeaderColor,
                                        color: previewContrastColor
                                    }">
                                    <div class="text-sm font-bold leading-tight break-words">{{ libraryName }}</div>
                                    <div v-if="trimmedSubName" class="leading-tight font-medium break-words" style="font-size: 10px; margin-top: 1px;">{{ trimmedSubName }}</div>
                                </div>
                                <div :class="['w-full text-center font-bold leading-snug px-1', trimmedSubName ? 'mt-4' : 'mt-6', form.callNumberFontSize]"
                                    v-html="formattedCallNumber">
                                </div>
                            </div>

                            <!-- Right: QR Code 2 & Title Box -->
                            <div :style="{
                                    width: form.widthBarcodeBox + 'px',
                                    height: '100%',
                                    borderLeft: '1px solid black',
                                    flexShrink: 0,
                                    position: 'relative',
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'space-between',
                                    padding: '2px 4px',
                                    boxSizing: 'border-box',
                                    overflow: 'hidden'
                                }">
                                <div class="barcode-title-vertical" :title="sampleTitle">
                                    {{ formattedTitle }}
                                </div>
                                <div style="width: calc(100% - 28px); height: 100%; position: relative;">
                                    <img ref="qrImgRight" class="inline-block"
                                        :style="{
                                            width: (toNum(form.widthBarcode, 8) - 2) + 'em',
                                            height: (toNum(form.heightBarcode, 4) + 2) + 'em',
                                            marginTop: (toNum(form.topBarcode, 3.5) - 1) + 'em',
                                            marginLeft: (toNum(form.leftBarcode, -5) + 2.0) + 'em',
                                            position: 'absolute'
                                        }" />
                                    <div ref="qrcodeContainer2"></div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                <!-- Preview Status & Dimensions Footnote -->
                <div class="mt-4 p-3 bg-raised rounded-lg border border-hairline flex items-center justify-between flex-wrap gap-3 text-xs">
                    <div class="flex items-center flex-wrap gap-2">
                        <span class="text-muted">Dimensi</span>
                        <span class="lbc-measure">{{ form.widthBox }}em × {{ form.heightBox }}em</span>
                        <span class="text-muted">Area kode</span>
                        <span class="lbc-measure">{{ form.widthBarcodeBox }}px</span>
                    </div>
                    <div class="flex items-center gap-2">
                        <span class="text-muted">Pita DDC</span>
                        <span class="lbc-ddc-dot" :style="{ backgroundColor: previewHeaderColor }"></span>
                        <span class="lbc-measure">{{ previewHeaderColor }}</span>
                    </div>
                </div>
            </div>
        </div>
    </div>
</div>
`;

export default {
    name: 'Bothcode',
    template,
    mixins: [codeEditorMixin],
    data() {
        const raw = Object.assign({
            itemCode: 'B00019',
            callNumberFontSize: 'text-sm',
            callNumber: '510.1 ISK e',
            widthBox: 22,
            heightBox: 10,
            widthBarcode: 8,
            heightBarcode: 4,
            topBarcode: 3.5,
            leftBarcode: -5,
            widthBarcodeBox: 110
        }, this.initialData);

        return {
            form: {
                itemCode: raw.itemCode || 'B00019',
                callNumberFontSize: raw.callNumberFontSize || 'text-sm',
                callNumber: raw.callNumber || '510.1 ISK e',
                widthBox: toNum(raw.widthBox, 22),
                heightBox: toNum(raw.heightBox, 10),
                widthBarcode: toNum(raw.widthBarcode, 8),
                heightBarcode: toNum(raw.heightBarcode, 4),
                topBarcode: toNum(raw.topBarcode, 3.5),
                leftBarcode: toNum(raw.leftBarcode, -5),
                widthBarcodeBox: toNum(raw.widthBarcodeBox, 110)
            },
            sampleTitle: 'Ensiklopedia Pengukuran Fisika',
            zoom: 1,
            sampleIndex: 0,
            sampleCallNumbers: [
                '510.1 ISK e',
                '912 MAH a',
                '813 FRE a',
                '813 CEC m',
                '796.555 919 Har n',
                '004.678 Tan j'
            ],
            isSaving: false,
            savedRecently: false
        };
    },
    methods: {
        toNum,

        resetBarcodePosition() {
            this.form.widthBarcode = 8;
            this.form.heightBarcode = 4;
            this.form.topBarcode = 3.5;
            this.form.leftBarcode = -5;
            this.form.widthBarcodeBox = 110;
        },

        initCode() {
            this.$nextTick(() => {
                const code = this.form.itemCode || 'B00019';
                if (this.codeType === 'Barcode') {
                    this.renderBarcodeInto(this.$refs.barcodeImgLeft, code);
                    this.renderBarcodeInto(this.$refs.barcodeImgRight, code);
                } else {
                    this.renderQrcodeInto(this.$refs.qrcodeContainer1, this.$refs.qrImgLeft, code);
                    this.renderQrcodeInto(this.$refs.qrcodeContainer2, this.$refs.qrImgRight, code);
                }
            });
        },

        async save() {
            this.isSaving = true;
            const res = await this.$root.saveConfig('bothCode', this.form);
            this.isSaving = false;
            if (res && res.success) {
                this.savedRecently = true;
                setTimeout(() => { this.savedRecently = false; }, 2500);
            }
        }
    }
};