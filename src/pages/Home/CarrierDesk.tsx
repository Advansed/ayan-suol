import React, { useEffect, useMemo, useState } from 'react'
import { useHistory } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { BookOpen, Check, ChevronRight, Coins, Search, Star, Truck } from 'lucide-react'
import { useLoginStore, useToken } from '../../Store/loginStore'
import { useAccountData } from '../../Store/accountStore'
import { useCompanyData } from '../../Store/companyStore'
import { useAppPlan } from '../../plan'
import { useTransportItems } from '../../Store/transportStore'
import { useSocket } from '../../Store/useSocket'
import { useWorkStore } from '../../components/Works/workStore'
import { WorkStatus, type WorkInfo } from '../../components/Works/types'
import { intlLocale } from '../../i18n'
import { moneySign } from '../../utils/utils'
import { PanelFrame } from '../../layout/PanelFrame'
import styles from './HomePage.module.css'

const DONE = new Set<string>([WorkStatus.COMPLETED])
const DROP = new Set<string>([WorkStatus.NEW, WorkStatus.REJECTED, WorkStatus.COMPLETED])
const ON_ROAD = new Set<string>([WorkStatus.IN_WORK, WorkStatus.TO_UNLOAD])
const LOADING = new Set<string>([WorkStatus.TO_LOAD, WorkStatus.ON_LOAD, WorkStatus.LOADING, WorkStatus.LOADED])

function cityOf(work: WorkInfo, end: 'from' | 'to') {
  const points = work.route ?? []
  const point = end === 'from' ? points[0] : points[points.length - 1]
  if (end === 'from') return point?.city || work.address?.city?.city || ''
  return point?.city || work.destiny?.city?.city || ''
}

function shortDate(value?: string) {
  if (!value) return ''
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return value
  return date.toLocaleDateString(intlLocale(), { day: 'numeric', month: 'short' })
}

function money(amount: number, currency?: string) {
  const code = (currency || 'RUB').toUpperCase()
  const digits = code === 'RUB' || code === 'KZT' ? 0 : 2
  return `${amount.toLocaleString(intlLocale(), { maximumFractionDigits: digits })} ${moneySign(code)}`
}

export const CarrierDesk: React.FC = () => {
  const { t } = useTranslation('home')
  const history = useHistory()
  const token = useToken()
  const { emit } = useSocket()
  const ratings = useLoginStore((s) => s.ratings)
  const account = useAccountData()
  const company = useCompanyData()
  const basic = useAppPlan() === 'basic'
  const vehicles = useTransportItems()
  const works = useWorkStore((s) => s.works)
  const [selectedId, setSelectedId] = useState<string | null>(null)

  useEffect(() => {
    if (!token) return
    emit('get_works', { token })
  }, [token, emit])

  const active = useMemo(
    () => works.filter((row) => !DROP.has(String(row.status))),
    [works],
  )
  const done = useMemo(
    () => works.filter((row) => DONE.has(String(row.status))).length,
    [works],
  )
  const selected = active.find((row) => row.guid === selectedId) ?? active[0] ?? null
  const stops = selected
    ? [cityOf(selected, 'from'), ...(selected.route ?? []).slice(1, -1).map((p) => p.city), cityOf(selected, 'to')]
        .filter(Boolean)
        .filter((city, index, list) => list.indexOf(city) === index)
    : []
  const step = !selected
    ? -1
    : DONE.has(String(selected.status)) || selected.status === WorkStatus.UNLOADED
      ? stops.length
      : ON_ROAD.has(String(selected.status))
        ? Math.max(1, stops.length - 1)
        : LOADING.has(String(selected.status))
          ? 1
          : 0

  const currency = account?.currency || 'RUB'
  const rate = ratings?.rate ?? 0
  const docs = [
    { label: t('docCompany'), done: Boolean(company?.name), path: '/profile' },
    { label: t('docBank'), done: Boolean(company?.bank_account || company?.bank_name), path: '/settings' },
    { label: t('docLicense'), done: vehicles.some((row) => row.sts), path: '/vehicles' },
  ]

  return (
    <PanelFrame bare>
    <div className={styles.page}>
      <div className={styles.deskHead}>
        <div>
          <h1 className={styles.deskTitle}>{t('carrierTitle')}</h1>
          <p className={styles.deskLead}>{t('carrierLead')}</p>
        </div>
        <div className={styles.carrierActions}>
          <button type="button" className={styles.deskCreate} onClick={() => history.push('/feed')}>
            <Search size={16} strokeWidth={2.25} />
            {t('findCargoBtn')}
          </button>
          <button type="button" className={styles.carrierGhost} onClick={() => history.push('/vehicles')}>
            <Truck size={16} strokeWidth={2.25} />
            {t('placeTransport')}
          </button>
          <button type="button" className={styles.carrierGhost} onClick={() => history.push('/guide')}>
            <BookOpen size={16} strokeWidth={2.25} />
            {t('guideBtn')}
          </button>
        </div>
      </div>

      <section className={styles.guide}>
        <h2 className={styles.guideTitle}>{t('guideTitle')}</h2>
        <ol className={styles.guideList}>
          <li>{t('guideCarrier1')}</li>
          <li>{t('guideCarrier2')}</li>
          <li>{t('guideCarrier3')}</li>
        </ol>
      </section>

      <div className={styles.kpiRow}>
        <button type="button" className={styles.kpi} onClick={() => history.push('/feed')}>
          <span className={`${styles.kpiIcon} ${styles.kpiIconGreen}`}><Truck size={18} /></span>
          <span>
            <strong>{active.length}</strong>
            <span>{t('kpiActive')}</span>
          </span>
        </button>
        <button type="button" className={styles.kpi} onClick={() => history.push('/feed')}>
          <span className={`${styles.kpiIcon} ${styles.kpiIconGreen}`}><Check size={18} /></span>
          <span>
            <strong>{done}</strong>
            <span>{t('kpiDone')}</span>
          </span>
        </button>
        {!basic && (
        <button type="button" className={styles.kpi} onClick={() => history.push('/finance')}>
          <span className={`${styles.kpiIcon} ${styles.kpiIconGold}`}><Coins size={18} /></span>
          <span>
            <strong>{money(Number(account?.monthIncome ?? 0), currency)}</strong>
            <span>{t('kpiTurnover')}</span>
          </span>
        </button>
        )}
        <button type="button" className={styles.kpi} onClick={() => history.push('/profile')}>
          <span className={`${styles.kpiIcon} ${styles.kpiIconGold}`}><Star size={18} /></span>
          <span>
            <strong>{rate ? rate.toLocaleString(intlLocale(), { maximumFractionDigits: 1 }) : '—'}</strong>
            <span>{t('kpiRating')}</span>
          </span>
          <ChevronRight size={16} className={styles.kpiChevron} />
        </button>
      </div>

      <div className={styles.carrierTop}>
        <section className={styles.deskCard}>
          <div className={styles.panelHead}>
            <h2>{t('activeHauls')} ({active.length})</h2>
            <button type="button" className={styles.panelLink} onClick={() => history.push('/feed')}>
              {t('seeAll')} <ChevronRight size={14} />
            </button>
          </div>
          {active.length === 0 ? (
            <p className={styles.muted}>{t('noHauls')}</p>
          ) : (
            <ul className={styles.haulList}>
              {active.slice(0, 3).map((row) => (
                <li key={row.guid}>
                  <button
                    type="button"
                    className={`${styles.haul} ${selected?.guid === row.guid ? styles.haulOn : ''}`}
                    onClick={() => setSelectedId(row.guid)}
                  >
                    <span className={styles.haulMain}>
                      <strong>{row.guid.slice(0, 8).toUpperCase()}</strong>
                      <span>{row.name || '—'}</span>
                      <span>{[cityOf(row, 'from'), cityOf(row, 'to')].filter(Boolean).join(' → ') || '—'}</span>
                    </span>
                    <span className={styles.haulDates}>
                      {shortDate(row.pickup_date) ? <span>{t('loadDate')} {shortDate(row.pickup_date)}</span> : null}
                      {shortDate(row.delivery_date) ? <span>{t('deliveryDate')} {shortDate(row.delivery_date)}</span> : null}
                    </span>
                    <span className={`${styles.pill} ${ON_ROAD.has(String(row.status)) ? styles.pillRoad : ''} ${LOADING.has(String(row.status)) ? styles.pillLoad : ''}`}>
                      {row.status}
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className={styles.deskCard}>
          <div className={styles.panelHead}>
            <h2>{t('trackTitle')}</h2>
            <button
              type="button"
              className={styles.panelLink}
              onClick={() => history.push('/feed')}
              disabled={!selected}
            >
              {t('openTrack')} <ChevronRight size={14} />
            </button>
          </div>
          {!selected ? (
            <p className={styles.muted}>{t('noHauls')}</p>
          ) : (
            <>
              <p className={styles.trackCode}>{selected.guid.slice(0, 8).toUpperCase()}</p>
              <div className={styles.trackLine}>
                {stops.map((city, index) => (
                  <div key={`${city}-${index}`} className={styles.trackStop}>
                    <span className={`${styles.trackDot} ${index <= step ? styles.trackDotOn : ''}`} />
                    <strong>{city}</strong>
                  </div>
                ))}
              </div>
              <div className={styles.steps}>
                {[t('stepLoad'), t('stepRoad'), t('stepDelivery')].map((label, index) => (
                  <span key={label} className={`${styles.step} ${index < Math.min(step, 3) ? styles.stepOn : ''}`}>
                    {label}
                  </span>
                ))}
              </div>
            </>
          )}
        </section>
      </div>

      <div className={styles.carrierBottom}>
        <section className={styles.deskCard}>
          <div className={styles.panelHead}>
            <h2>{t('myFleet')} ({vehicles.length})</h2>
            <button type="button" className={styles.panelLink} onClick={() => history.push('/vehicles')}>
              + {t('addVehicle')}
            </button>
          </div>
          {vehicles.length === 0 ? (
            <p className={styles.muted}>{t('noFleet')}</p>
          ) : (
            <ul className={styles.fleetList}>
              {vehicles.slice(0, 3).map((row) => (
                <li key={String(row.guid || row.id || row.license_plate)}>
                  <button type="button" className={styles.fleetRow} onClick={() => history.push('/vehicles')}>
                    <Truck size={18} />
                    <span>
                      <strong>{row.license_plate || row.number || '—'}</strong>
                      <span>{row.name || '—'}</span>
                    </span>
                    <em className={row.status === 'service' ? styles.fleetWait : styles.fleetOk}>
                      {row.status === 'service' ? t('fleetService') : row.status === 'trip' ? t('fleetTrip') : t('fleetActive')}
                    </em>
                  </button>
                </li>
              ))}
            </ul>
          )}
          <button type="button" className={styles.panelLink} onClick={() => history.push('/vehicles')}>
            {t('seeAll')} <ChevronRight size={14} />
          </button>
        </section>

        {!basic && (
        <section className={styles.deskCard}>
          <div className={styles.panelHead}>
            <h2>{t('financeTitle')}</h2>
            <button type="button" className={styles.panelLink} onClick={() => history.push('/finance')}>
              {t('openTrack')} <ChevronRight size={14} />
            </button>
          </div>
          <p className={styles.balance}>{money(Number(account?.balance ?? 0), currency)}</p>
          <p className={styles.muted}>{t('availableBalance')}</p>
          <div className={styles.financeBtns}>
            <button type="button" className={styles.deskCreate} onClick={() => history.push('/finance')}>{t('topUp')}</button>
            <button type="button" className={styles.carrierGhost} onClick={() => history.push('/finance')}>{t('withdraw')}</button>
          </div>
          <dl className={styles.moneyLines}>
            <div><dt>{t('blocked')}</dt><dd>{money(Number(account?.advanceReserve ?? 0), currency)}</dd></div>
            <div><dt>{t('awaiting')}</dt><dd>{money(Number(account?.upcomingIncome ?? 0), currency)}</dd></div>
            <div><dt>{t('monthTurnover')}</dt><dd>{money(Number(account?.monthIncome ?? 0), currency)}</dd></div>
          </dl>
        </section>
        )}

        <section className={styles.deskCard}>
          <div className={styles.panelHead}>
            <h2>{t('docsTitle')}</h2>
            {company?.is_verified ? <span className={styles.verified}>{t('verified')}</span> : null}
          </div>
          <ul className={styles.docList}>
            {docs.map((doc) => (
              <li key={doc.label}>
                <button type="button" className={styles.docRow} onClick={() => history.push(doc.path)}>
                  <span>{doc.label}</span>
                  <span className={`${styles.docMark} ${doc.done ? styles.docMarkOn : ''}`}>
                    {doc.done ? <Check size={14} /> : null}
                  </span>
                </button>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </div>
    </PanelFrame>
  )
}
