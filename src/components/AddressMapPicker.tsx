import { useEffect, useRef, useState } from 'react'
import styles from './AddressMapPicker.module.css'

// Pemilih alamat berbasis peta NYATA (OpenStreetMap + Leaflet, gratis tanpa
// API key). Pencarian alamat memakai Nominatim (geocoding OpenStreetMap).
// Leaflet dimuat dari CDN saat komponen dipakai agar tidak menambah dependency
// build.

export interface PickedAddress {
  label: string // alamat teks
  lat: number
  lon: number
}

interface AddressMapPickerProps {
  initial?: PickedAddress | null
  onConfirm: (addr: PickedAddress) => void
  onCancel: () => void
}

const LEAFLET_CSS = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.css'
const LEAFLET_JS = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.js'
const DEFAULT_CENTER = { lat: -6.2, lon: 106.9 } // Jakarta Timur

// Muat script/style Leaflet sekali saja.
function loadLeaflet(): Promise<any> {
  const w = window as any
  if (w.L) return Promise.resolve(w.L)
  return new Promise((resolve, reject) => {
    if (!document.querySelector(`link[href="${LEAFLET_CSS}"]`)) {
      const link = document.createElement('link')
      link.rel = 'stylesheet'
      link.href = LEAFLET_CSS
      document.head.appendChild(link)
    }
    let script = document.querySelector(
      `script[src="${LEAFLET_JS}"]`,
    ) as HTMLScriptElement | null
    if (!script) {
      script = document.createElement('script')
      script.src = LEAFLET_JS
      document.body.appendChild(script)
    }
    script.addEventListener('load', () => resolve((window as any).L))
    script.addEventListener('error', reject)
    if ((window as any).L) resolve((window as any).L)
  })
}

interface SearchResult {
  display_name: string
  lat: string
  lon: string
}

export default function AddressMapPicker({
  initial,
  onConfirm,
  onCancel,
}: AddressMapPickerProps) {
  const mapEl = useRef<HTMLDivElement>(null)
  const mapRef = useRef<any>(null)
  const markerRef = useRef<any>(null)
  const [ready, setReady] = useState(false)
  const [loadError, setLoadError] = useState(false)
  const [search, setSearch] = useState('')
  const [results, setResults] = useState<SearchResult[]>([])
  const [searching, setSearching] = useState(false)
  const [picked, setPicked] = useState<PickedAddress | null>(initial ?? null)

  // Inisialisasi peta.
  useEffect(() => {
    let cancelled = false
    loadLeaflet()
      .then((L) => {
        if (cancelled || !mapEl.current) return
        const start = initial ?? DEFAULT_CENTER
        const map = L.map(mapEl.current).setView([start.lat, start.lon], 13)
        L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
          attribution: '© OpenStreetMap',
          maxZoom: 19,
        }).addTo(map)
        const marker = L.marker([start.lat, start.lon], {
          draggable: true,
        }).addTo(map)
        mapRef.current = map
        markerRef.current = marker

        // Geser pin → reverse geocode jadi alamat.
        marker.on('dragend', () => {
          const { lat, lng } = marker.getLatLng()
          reverseGeocode(lat, lng)
        })
        // Klik peta → pindahkan pin.
        map.on('click', (e: any) => {
          marker.setLatLng(e.latlng)
          reverseGeocode(e.latlng.lat, e.latlng.lng)
        })
        setReady(true)
        // Perbaiki ukuran peta setelah render.
        setTimeout(() => map.invalidateSize(), 200)
      })
      .catch(() => setLoadError(true))
    return () => {
      cancelled = true
      if (mapRef.current) {
        mapRef.current.remove()
        mapRef.current = null
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  async function reverseGeocode(lat: number, lon: number) {
    try {
      const res = await fetch(
        `https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lon}&accept-language=id`,
      )
      const data = await res.json()
      setPicked({ label: data.display_name ?? `${lat}, ${lon}`, lat, lon })
    } catch {
      setPicked({ label: `${lat.toFixed(5)}, ${lon.toFixed(5)}`, lat, lon })
    }
  }

  async function doSearch(e: React.FormEvent) {
    e.preventDefault()
    if (!search.trim()) return
    setSearching(true)
    setResults([])
    try {
      const res = await fetch(
        `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(
          search,
        )}&countrycodes=id&limit=6&accept-language=id`,
      )
      const data: SearchResult[] = await res.json()
      setResults(data)
    } catch {
      setResults([])
    } finally {
      setSearching(false)
    }
  }

  function chooseResult(r: SearchResult) {
    const lat = parseFloat(r.lat)
    const lon = parseFloat(r.lon)
    setPicked({ label: r.display_name, lat, lon })
    setResults([])
    setSearch('')
    const L = (window as any).L
    if (mapRef.current && markerRef.current && L) {
      mapRef.current.setView([lat, lon], 16)
      markerRef.current.setLatLng([lat, lon])
    }
  }

  if (loadError) {
    return (
      <div className={styles.overlay}>
        <div className={styles.sheet}>
          <p className={styles.errorText}>
            Peta gagal dimuat. Periksa koneksi internet, lalu coba lagi.
          </p>
          <button type="button" className={styles.cancelBtn} onClick={onCancel}>
            Tutup
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className={styles.overlay}>
      <div className={styles.sheet}>
        <div className={styles.sheetHead}>
          <h3 className={styles.sheetTitle}>Pilih alamat di peta</h3>
          <button
            type="button"
            className={styles.closeBtn}
            onClick={onCancel}
            aria-label="Tutup"
          >
            ✕
          </button>
        </div>

        <form className={styles.searchForm} onSubmit={doSearch}>
          <input
            className={styles.searchInput}
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Cari alamat, mis. Jl. Sudirman Jakarta"
          />
          <button type="submit" className={styles.searchBtn}>
            {searching ? '…' : 'Cari'}
          </button>
        </form>

        {results.length > 0 && (
          <ul className={styles.results}>
            {results.map((r, i) => (
              <li key={i}>
                <button
                  type="button"
                  className={styles.resultItem}
                  onClick={() => chooseResult(r)}
                >
                  {r.display_name}
                </button>
              </li>
            ))}
          </ul>
        )}

        <div className={styles.mapWrap}>
          <div ref={mapEl} className={styles.map} />
          {!ready && <p className={styles.loading}>Memuat peta…</p>}
        </div>

        <p className={styles.hint}>
          Ketuk peta atau geser pin untuk menyesuaikan titik lokasi.
        </p>

        <div className={styles.pickedBox}>
          <span className={styles.pickedLabel}>Alamat terpilih:</span>
          <p className={styles.pickedValue}>
            {picked ? picked.label : 'Belum dipilih'}
          </p>
        </div>

        <div className={styles.actions}>
          <button type="button" className={styles.cancelBtn} onClick={onCancel}>
            Batal
          </button>
          <button
            type="button"
            className={styles.confirmBtn}
            disabled={!picked}
            onClick={() => picked && onConfirm(picked)}
          >
            Pakai alamat ini
          </button>
        </div>
      </div>
    </div>
  )
}
