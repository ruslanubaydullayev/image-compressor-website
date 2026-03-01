<script setup lang="ts">
import { ref, computed, onUnmounted } from 'vue'
import { useImageCompression } from '../composables/useImageCompression'
const fileInput = ref<HTMLInputElement | null>(null)
const addInput = ref<HTMLInputElement | null>(null)
const isDragging = ref(false)
const quality = ref(0.85)
const compressing = ref(false)
const compressingIndex = ref(0)

const MIN_LOADING_MS = 600

interface FileItem {
  id: string
  file: File
  preview: string
  compressed?: File
  saved?: number
}

const files = ref<FileItem[]>([])
const { compressFile, formatBytes } = useImageCompression()

const compressed = computed(() => files.value.filter((f) => f.compressed))

function triggerInput() {
  fileInput.value?.click()
}

function addMore() {
  addInput.value?.click()
}

function onSelect(e: Event) {
  const input = e.target as HTMLInputElement
  if (input.files) addFiles(Array.from(input.files))
  input.value = ''
}

function onAddMore(e: Event) {
  const input = e.target as HTMLInputElement
  if (input.files) addFiles(Array.from(input.files))
  input.value = ''
}

function onDrop(e: DragEvent) {
  isDragging.value = false
  const list = e.dataTransfer?.files
  if (!list) return
  const imageFiles = Array.from(list).filter((f) => f.type.startsWith('image/'))
  addFiles(imageFiles)
}

function addFiles(list: File[]) {
  const imageFiles = list.filter((f) =>
    /^image\/(jpeg|png|webp|gif)/.test(f.type)
  )
  for (const file of imageFiles) {
    const preview = URL.createObjectURL(file)
    files.value.push({
      id: `${Date.now()}-${Math.random().toString(36).slice(2)}`,
      file,
      preview
    })
  }
}

function remove(index: number) {
  const item = files.value[index]
  if (item?.preview) URL.revokeObjectURL(item.preview)
  files.value.splice(index, 1)
}

async function compressAll() {
  compressing.value = true
  compressingIndex.value = 0
  const start = Date.now()
  for (let i = 0; i < files.value.length; i++) {
    compressingIndex.value = i
    const item = files.value[i]
    try {
      const compressedFile = await compressFile(item.file, {
        quality: quality.value,
        maxSizeMB: 2,
        maxWidthOrHeight: 1920
      })
      const saved = Math.round(
        (1 - compressedFile.size / item.file.size) * 100
      )
      item.compressed = compressedFile
      item.saved = saved
    } catch (err) {
      console.error('Compress failed:', item.file.name, err)
    }
  }
  const elapsed = Date.now() - start
  const remaining = Math.max(0, MIN_LOADING_MS - elapsed)
  await new Promise((r) => setTimeout(r, remaining))
  compressing.value = false
}

function downloadOne(item: FileItem) {
  if (!item.compressed) return
  const a = document.createElement('a')
  a.href = URL.createObjectURL(item.compressed)
  a.download = item.compressed.name || item.file.name
  a.click()
  URL.revokeObjectURL(a.href)
}

function downloadAll() {
  files.value.forEach((item) => {
    if (item.compressed) downloadOne(item)
  })
}

onUnmounted(() => {
  files.value.forEach((item) => {
    if (item.preview) URL.revokeObjectURL(item.preview)
  })
})
</script>

<template>
  <div class="compressor">
    <Transition name="view-switch" mode="out-in">
      <section v-if="!files.length" key="upload" class="upload-section">
        <div
          class="dropzone"
          :class="{ 'dropzone--dragover': isDragging }"
          @click="triggerInput"
          @dragover.prevent="isDragging = true"
          @dragleave.prevent="isDragging = false"
          @drop.prevent="onDrop"
        >
          <input
            ref="fileInput"
            type="file"
            accept="image/jpeg,image/png,image/webp,image/gif"
            multiple
            class="dropzone-input"
            @change="onSelect"
          />
          <div class="dropzone-content">
            <span class="dropzone-icon">📁</span>
            <p class="dropzone-title">Select images</p>
            <p class="dropzone-sub">or drop images here</p>
          </div>
        </div>
      </section>

      <div v-else key="workspace" class="workspace">
        <Transition name="panel-down" appear>
          <div class="controls">
            <label class="control-group">
              <span class="control-label">Quality</span>
              <input
                v-model.number="quality"
                type="range"
                min="0.1"
                max="1"
                step="0.05"
                class="control-slider"
              />
              <span class="control-value">{{ Math.round(quality * 100) }}%</span>
            </label>
            <div class="actions">
              <button type="button" class="btn btn-ghost" @click="addMore">
                Add more images
              </button>
              <button
                type="button"
                class="btn btn-primary"
                :disabled="compressing || compressed.length > 0"
                @click="compressAll"
              >
                {{ compressing ? 'Compressing…' : compressed.length ? 'Done' : 'Compress all' }}
              </button>
            </div>
          </div>
        </Transition>

        <Transition name="loading-fade">
          <div v-if="compressing" class="loading-bar">
            <div class="loading-bar-inner">
              <span class="loading-spinner" aria-hidden="true" />
              <span class="loading-text">
                Compressing image {{ compressingIndex + 1 }} of {{ files.length }}
              </span>
            </div>
            <div class="loading-shimmer" />
          </div>
        </Transition>

        <TransitionGroup name="file-list" tag="ul" class="file-list">
          <li
            v-for="(item, i) in files"
            :key="item.id"
            class="file-item"
            :class="{ 'file-item--compressing': compressing && !item.compressed }"
            :data-index="i"
          >
            <div class="file-preview">
              <img :src="item.preview" :alt="item.file.name" class="file-thumb" />
              <Transition name="loading-fade">
                <div
                  v-if="compressing && !item.compressed"
                  class="file-preview-loading"
                  aria-hidden="true"
                >
                  <span class="file-spinner" />
                </div>
              </Transition>
            </div>
            <div class="file-info">
              <p class="file-name">{{ item.file.name }}</p>
              <p class="file-meta">
                Original: {{ formatBytes(item.file.size) }}
                <Transition name="saved-pop" mode="out-in">
                  <span v-if="item.compressed" key="saved">
                    → {{ formatBytes(item.compressed.size) }}
                    <span class="saved">({{ item.saved }}% smaller)</span>
                  </span>
                  <span v-else key="waiting" class="waiting">
                    {{ compressing ? 'Compressing…' : '—' }}
                  </span>
                </Transition>
              </p>
            </div>
            <div class="file-actions">
              <Transition name="btn-fade">
                <button
                  v-if="item.compressed"
                  type="button"
                  class="btn btn-sm btn-primary"
                  @click="downloadOne(item)"
                >
                  Download
                </button>
              </Transition>
              <button
                type="button"
                class="btn btn-sm btn-ghost"
                aria-label="Remove"
                @click="remove(i)"
              >
                ✕
              </button>
            </div>
          </li>
        </TransitionGroup>

        <Transition name="fade-up">
          <div
            v-if="compressed.length === files.length && files.length > 0"
            class="download-all"
          >
            <button type="button" class="btn btn-primary btn-lg" @click="downloadAll">
              Download all ({{ files.length }})
            </button>
          </div>
        </Transition>

        <input
          ref="addInput"
          type="file"
          accept="image/jpeg,image/png,image/webp,image/gif"
          multiple
          class="sr-only"
          @change="onAddMore"
        />
      </div>
    </Transition>
  </div>
</template>