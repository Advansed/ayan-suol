import React, { useEffect, useMemo, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { MapPin, Plus, X } from 'lucide-react'
import Maps from '../../components/Maps/Maps'
import { fetchDrivingDistanceKm } from '../../components/Maps/services/googleMapServices'
import { searchAddresses, searchCities, type GeoPlace } from '../../utils/googlePlaces'
import { intlLocale } from '../../i18n'
import { URL } from '../../Store/api'
import styles from './CalculatorForm.module.css'

type Point = { id: number; text: string; place: GeoPlace | null }

type PublicType = { id: string; name: string; ru: string; en: string; zh: string; formula: number | null }

type Quote = {
  min: number
  target: number
  max: number
  currency: string
  rateDate?: string
  urbanApplied?: boolean
  urbanCoef?: number
}

const CURRENCIES = ['RUB', 'USD', 'EUR', 'CNY', 'KZT']
const MAX_POINTS = 7

function defaultCurrency(lang: string) {
  if (lang.startsWith('zh')) return 'CNY'
  if (lang.startsWith('en')) return 'USD'
  return 'RUB'
}

async function searchPlaces(query: string, signal: AbortSignal): Promise<GeoPlace[]> {
  const cities = await searchCities(query, signal)
  if (cities.length > 0) return cities
  return searchAddresses(query, undefined, signal)
}

const PlaceInput: React.FC<{
  value: string
  placeholder: string
  onText: (text: string) => void
  onPick: (place: GeoPlace) => void
  searchingLabel: string
  emptyLabel: string
}> = ({ value, placeholder, onText, onPick, searchingLabel, emptyLabel }) => {
  const [items, setItems] = useState<GeoPlace[]>([])
  const [open, setOpen] = useState(false)
  const [loading, setLoading] = useState(false)
  const [dirty, setDirty] = useState(false)
  const wrapRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!dirty) return
    const q = value.trim()
    if (q.length < 2) {
      setItems([])
      setOpen(false)
      return
    }
    const controller = new AbortController()
    const timer = window.setTimeout(() => {
      setLoading(true)
      void searchPlaces(q, controller.signal)
        .then((places) => {
          if (controller.signal.aborted) return
          setItems(places)
          setOpen(true)
        })
        .catch(() => setItems([]))
        .finally(() => setLoading(false))
    }, 300)
    return () => {
      window.clearTimeout(timer)
      controller.abort()
    }
  }, [value, dirty])

  useEffect(() => {
    const onDown = (event: MouseEvent) => {
      if (!wrapRef.current?.contains(event.target as Node)) setOpen(false)
    }
    document.addEventListener('mousedown', onDown)
    return () => document.removeEventListener('mousedown', onDown)
  }, [])

  return (
    <div className={styles.suggest} ref={wrapRef}>
      <input
        className={styles.input}
        value={value}
        placeholder={placeholder}
        autoComplete="off"
        onChange={(event) => {
          setDirty(true)
          onText(event.target.value)
        }}
        onFocus={() => items.length > 0 && setOpen(true)}
      />
      {open && (
        <ul className={styles.list} role="listbox">
          {items.map((item) => (
            <li key={`${item.label}-${item.lat}-${item.lon}`}>
              <button
                type="button"
                className={styles.item}
                onMouseDown={(event) => event.preventDefault()}
                onClick={() => {
                  setDirty(false)
                  setOpen(false)
                  setItems([])
                  onPick(item)
                }}
              >
                {item.label}
              </button>
            </li>
          ))}
          {items.length === 0 && <li className={styles.empty}>{loading ? searchingLabel : emptyLabel}</li>}
        </ul>
      )}
    </div>
  )
}

export const CalculatorForm: React.FC<{ onRegister: () => void }> = ({ onRegister }) => {
  const { t, i18n } = useTranslation('landing')
  const lang = (i18n.resolvedLanguage || i18n.language || 'ru').slice(0, 2) as 'ru' | 'en' | 'zh'
  const nextId = useRef(3)

  const [points, setPoints] = useState<Point[]>([
    { id: 1, text: '', place: null },
    { id: 2, text: '', place: null },
  ])
  const [types, setTypes] = useState<PublicType[]>([])
  const [typeId, setTypeId] = useState('')
  const [weight, setWeight] = useState('20')
  const [currency, setCurrency] = useState(() => defaultCurrency(i18n.language || 'ru'))
  const [km, setKm] = useState<number | null>(null)
  const [quote, setQuote] = useState<Quote | null>(null)
  const [error, setError] = useState('')
  const [loadingTypes, setLoadingTypes] = useState(true)

  useEffect(() => {
    let cancelled = false
    fetch(`${URL}/public/transport-types`)
      .then((res) => res.json())
      .then((body) => {
        if (cancelled) return
        const list: PublicType[] = Array.isArray(body?.data) ? body.data : []
        setTypes(list)
        setTypeId((prev) => prev || list[0]?.id || '')
      })
      .catch(() => {
        if (!cancelled) setError(t('calcLoadFailed'))
      })
      .finally(() => {
        if (!cancelled) setLoadingTypes(false)
      })
    return () => {
      cancelled = true
    }
  }, [t])

  const selectedType = types.find((item) => item.id === typeId)
  const needsWeight = selectedType?.formula === 1

  const resolved = points.every((point) => point.place)
  const routeKey = resolved
    ? points.map((point) => `${point.place!.lat},${point.place!.lon}`).join('|')
    : ''

  useEffect(() => {
    setKm(null)
    setQuote(null)
    if (!resolved) return
    let cancelled = false
    const timer = window.setTimeout(() => {
      const chain = points.map((point) => ({ lat: point.place!.lat, lon: point.place!.lon }))
      const [from, ...rest] = chain
      const to = rest[rest.length - 1]
      void fetchDrivingDistanceKm(from, to, rest.slice(0, -1)).then((value) => {
        if (!cancelled) setKm(value)
      })
    }, 400)
    return () => {
      cancelled = true
      window.clearTimeout(timer)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [routeKey])

  useEffect(() => {
    setQuote(null)
    if (!km || !typeId) return
    const weightNum = Number(String(weight).replace(',', '.'))
    if (needsWeight && !(weightNum > 0)) return
    let cancelled = false
    setError('')
    const timer = window.setTimeout(() => {
      fetch(`${URL}/public/pricing/calculate`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          transportTypeId: typeId,
          distanceKm: km,
          weight: needsWeight ? weightNum : undefined,
          currency,
        }),
      })
        .then((res) => res.json())
        .then((body) => {
          if (cancelled) return
          if (body?.success && body.data) setQuote(body.data)
          else setError(body?.message || t('calcFailed'))
        })
        .catch(() => {
          if (!cancelled) setError(t('calcFailed'))
        })
    }, 300)
    return () => {
      cancelled = true
      window.clearTimeout(timer)
    }
  }, [km, typeId, weight, currency, needsWeight, t])

  const updatePoint = (id: number, patch: Partial<Point>) =>
    setPoints((prev) => prev.map((point) => (point.id === id ? { ...point, ...patch } : point)))

  const addVia = () =>
    setPoints((prev) => {
      if (prev.length >= MAX_POINTS) return prev
      const next = [...prev]
      next.splice(prev.length - 1, 0, { id: nextId.current++, text: '', place: null })
      return next
    })

  const removePoint = (id: number) => setPoints((prev) => prev.filter((point) => point.id !== id))

  const label = (index: number) =>
    index === 0 ? 'A' : index === points.length - 1 ? 'B' : String(index)
  const placeholder = (index: number) =>
    index === 0 ? t('calcFrom') : index === points.length - 1 ? t('calcTo') : t('calcVia')

  const money = useMemo(
    () => (value: number, code: string) =>
      new Intl.NumberFormat(intlLocale(i18n.language), {
        style: 'currency',
        currency: code,
        maximumFractionDigits: 0,
      }).format(value),
    [i18n.language]
  )

  const mapStart = points[0].place
  const mapEnd = points[points.length - 1].place
  const mapVia = points.slice(1, -1).filter((point) => point.place)
  const showMap = Boolean(mapStart && mapEnd)

  return (
    <section className={styles.section}>
      <div className={styles.inner}>
        <header className={styles.head}>
          <h2>{t('calcTitle')}</h2>
          <p>{t('calcLead')}</p>
        </header>

        <div className={styles.grid}>
          <div className={styles.form}>
            <ol className={styles.points}>
              {points.map((point, index) => {
                const removable = index > 0 && index < points.length - 1
                return (
                  <li key={point.id} className={styles.pointRow}>
                    <span
                      className={`${styles.badge} ${
                        index === 0 ? styles.badgeA : index === points.length - 1 ? styles.badgeB : styles.badgeVia
                      }`}
                    >
                      {label(index)}
                    </span>
                    <PlaceInput
                      value={point.text}
                      placeholder={placeholder(index)}
                      searchingLabel={t('calcSearching')}
                      emptyLabel={t('calcNothing')}
                      onText={(text) => updatePoint(point.id, { text, place: null })}
                      onPick={(place) => updatePoint(point.id, { text: place.label, place })}
                    />
                    {removable ? (
                      <button
                        type="button"
                        className={styles.iconBtn}
                        aria-label={t('calcRemoveVia')}
                        onClick={() => removePoint(point.id)}
                      >
                        <X size={16} />
                      </button>
                    ) : (
                      <span className={styles.iconSpacer} />
                    )}
                  </li>
                )
              })}
            </ol>

            <button
              type="button"
              className={styles.addBtn}
              onClick={addVia}
              disabled={points.length >= MAX_POINTS}
            >
              <Plus size={16} />
              {t('calcAddVia')}
            </button>

            <div className={styles.row}>
              <label className={styles.field}>
                <span>{t('calcBody')}</span>
                <select
                  className={styles.input}
                  value={typeId}
                  disabled={loadingTypes || types.length === 0}
                  onChange={(event) => setTypeId(event.target.value)}
                >
                  {types.map((item) => (
                    <option key={item.id} value={item.id}>
                      {item[lang] || item.ru || item.name}
                    </option>
                  ))}
                </select>
              </label>
              <label className={styles.field}>
                <span>{t('calcCurrency')}</span>
                <select
                  className={styles.input}
                  value={currency}
                  onChange={(event) => setCurrency(event.target.value)}
                >
                  {CURRENCIES.map((code) => (
                    <option key={code} value={code}>
                      {code}
                    </option>
                  ))}
                </select>
              </label>
            </div>

            {needsWeight && (
              <label className={styles.field}>
                <span>{t('calcWeight')}</span>
                <input
                  className={styles.input}
                  type="number"
                  min="0"
                  step="0.1"
                  inputMode="decimal"
                  value={weight}
                  onChange={(event) => setWeight(event.target.value)}
                />
              </label>
            )}

            <div className={styles.result} aria-live="polite">
              {!resolved && <p className={styles.hint}>{t('calcHintPoints')}</p>}
              {resolved && !km && !error && <p className={styles.hint}>{t('calcCounting')}</p>}
              {error && <p className={styles.error}>{error}</p>}
              {km != null && (
                <p className={styles.distance}>
                  <MapPin size={15} aria-hidden /> {t('calcDistance', { km })}
                </p>
              )}
              {quote && (
                <>
                  <div className={styles.priceMain}>
                    <small>{t('calcTarget')}</small>
                    <strong>{money(quote.target, quote.currency)}</strong>
                  </div>
                  <div className={styles.priceRange}>
                    <span>
                      {t('calcMin')}: <b>{money(quote.min, quote.currency)}</b>
                    </span>
                    <span>
                      {t('calcMax')}: <b>{money(quote.max, quote.currency)}</b>
                    </span>
                  </div>
                  {quote.urbanApplied && (
                    <p className={styles.hint}>{t('calcUrban', { coef: quote.urbanCoef })}</p>
                  )}
                  <p className={styles.hint}>
                    {t('calcDisclaimer')}
                    {quote.rateDate ? ` ${t('calcRateDate', { date: quote.rateDate.slice(0, 10) })}` : ''}
                  </p>
                  <button type="button" className={styles.cta} onClick={onRegister}>
                    {t('calcCta')}
                  </button>
                </>
              )}
            </div>
          </div>

          <div className={styles.mapBox}>
            {showMap ? (
              <Maps
                startCoords={{ lat: mapStart!.lat, long: mapStart!.lon }}
                endCoords={{ lat: mapEnd!.lat, long: mapEnd!.lon }}
                waypoints={mapVia.map((point) => ({ lat: point.place!.lat, long: point.place!.lon }))}
                height="100%"
              />
            ) : (
              <div className={styles.mapPlaceholder}>
                <MapPin size={28} aria-hidden />
                <p>{t('calcMapEmpty')}</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  )
}

export default CalculatorForm
