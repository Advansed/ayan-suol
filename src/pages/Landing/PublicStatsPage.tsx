import React, { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { Building2, Check, ClipboardList, Globe2, Package, Route, Truck } from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import { applyDocumentLocale, intlLocale } from '../../i18n'
import { LanguageSwitcher } from '../../i18n/LanguageSwitcher'
import { URL } from '../../Store/api'
import landing from './LandingPage.module.css'
import styles from './PublicStatsPage.module.css'

type MonthPoint = { month: string; cargos: number; trips: number }
type MoneyMonth = { month: string; income: number; expense: number }
type MoneyRow = { currency: string; income: number; expense: number; months: MoneyMonth[] }
type StatsData = {
  companies: number
  carriers: number
  countries: number
  openCargos: number
  orders: number
  trips: number
  completed: number
  months: MonthPoint[]
  money: MoneyRow[]
}
type CustomerRow = { name: string; phone: string; company: string; country: string; plan: string }
type OrderRow = {
  code: string
  name: string
  from: string
  to: string
  status: number | null
  customer: string
  executor: string
  price: number | null
  currency: string
}
type ExecutorRow = { name: string; phone: string; company: string; role: string }
type VehicleRow = {
  name: string
  plate: string
  capacity: number | null
  driver: string
  driverPhone: string
  owner: string
}
type ListsData = {
  customers: CustomerRow[]
  orders: OrderRow[]
  executors: ExecutorRow[]
  vehicles: VehicleRow[]
}
type ListPanel = keyof ListsData

const CARDS: Array<{
  key: keyof Pick<StatsData, 'companies' | 'carriers' | 'countries' | 'openCargos' | 'orders' | 'trips' | 'completed'>
  label: string
  icon: LucideIcon
  gold?: boolean
}> = [
  { key: 'companies', label: 'statCompanies', icon: Building2 },
  { key: 'carriers', label: 'statCarriers', icon: Truck },
  { key: 'countries', label: 'statCountries', icon: Globe2, gold: true },
  { key: 'openCargos', label: 'statOpen', icon: Package },
  { key: 'orders', label: 'statOrders', icon: ClipboardList },
  { key: 'trips', label: 'statTrips', icon: Route, gold: true },
  { key: 'completed', label: 'statCompleted', icon: Check },
]

function monthLabel(key: string, locale: string) {
  const [year, month] = key.split('-').map(Number)
  if (!year || !month) return key
  return new Date(year, month - 1, 1).toLocaleDateString(locale, { month: 'short' }).replace('.', '')
}

function Fold({
  title,
  open,
  onToggle,
  summary,
  preview,
  children,
}: {
  title: string
  open: boolean
  onToggle: () => void
  summary: React.ReactNode
  preview: React.ReactNode
  children: React.ReactNode
}) {
  return (
    <article className={`${styles.panel} ${open ? styles.panelOpen : ''}`}>
      <button type="button" className={styles.panelHead} aria-expanded={open} onClick={onToggle}>
        <h2>{title}</h2>
        <i aria-hidden />
      </button>
      <div className={styles.panelStats}>{summary}</div>
      {open ? <div className={styles.foldBody}>{children}</div> : preview}
    </article>
  )
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <span className={styles.stat}>
      <b>{value}</b>
      <small>{label}</small>
    </span>
  )
}

function formatCount(value: number, locale: string) {
  return value.toLocaleString(locale)
}

function dash(value: string) {
  return value.trim() ? value : '—'
}

function routeLabel(row: OrderRow) {
  if (row.from && row.to) return `${row.from} → ${row.to}`
  return row.from || row.to
}

function formatMoney(value: number, currency: string, locale: string) {
  try {
    return value.toLocaleString(locale, { style: 'currency', currency, maximumFractionDigits: 0 })
  } catch {
    return `${value.toLocaleString(locale)} ${currency}`
  }
}

function Bars({
  rows,
  leftKey,
  rightKey,
  leftClass,
  rightClass,
  locale,
}: {
  rows: Array<{ month: string; [key: string]: number | string }>
  leftKey: string
  rightKey: string
  leftClass: string
  rightClass: string
  locale: string
}) {
  const max = Math.max(
    1,
    ...rows.map((row) => Math.max(Number(row[leftKey]) || 0, Number(row[rightKey]) || 0)),
  )
  return (
    <div className={styles.chart}>
      {rows.map((row) => {
        const left = Number(row[leftKey]) || 0
        const right = Number(row[rightKey]) || 0
        const height = (value: number) => (value <= 0 ? 0 : Math.max(6, (value / max) * 100))
        return (
          <div key={String(row.month)} className={styles.chartCol}>
            <div className={styles.chartBars}>
              <div className={`${styles.bar} ${leftClass}`} style={{ height: `${height(left)}%` }} />
              <div className={`${styles.bar} ${rightClass}`} style={{ height: `${height(right)}%` }} />
            </div>
            <span className={styles.chartLabel}>{monthLabel(String(row.month), locale)}</span>
          </div>
        )
      })}
    </div>
  )
}

export const PublicStatsPage: React.FC = () => {
  const { t, i18n } = useTranslation('landing')
  const locale = intlLocale()
  const [data, setData] = useState<StatsData | null>(null)
  const [error, setError] = useState(false)
  const [password, setPassword] = useState('')
  const [lists, setLists] = useState<ListsData | null>(null)
  const [listsError, setListsError] = useState('')
  const [listsBusy, setListsBusy] = useState(false)
  const [askOpen, setAskOpen] = useState(false)
  const [openPanel, setOpenPanel] = useState<ListPanel | null>(null)

  useEffect(() => {
    const title = `${t('statsTitle')} — PAITZA`
    document.title = title
    return () => {
      applyDocumentLocale(i18n.language)
    }
  }, [i18n.language, t])

  useEffect(() => {
    let cancelled = false
    const load = async () => {
      try {
        const res = await fetch(`${URL}/public/stats`)
        const json = await res.json()
        if (!res.ok || !json?.success || !json.data) throw new Error('stats')
        if (!cancelled) {
          setData(json.data as StatsData)
          setError(false)
        }
      } catch {
        if (!cancelled) setError(true)
      }
    }
    void load()
    return () => {
      cancelled = true
    }
  }, [])

  useEffect(() => {
    if (!askOpen) return
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setAskOpen(false)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [askOpen])

  const openLists = async (event: React.FormEvent) => {
    event.preventDefault()
    setListsBusy(true)
    setListsError('')
    try {
      const res = await fetch(`${URL}/public/stats/lists`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password }),
      })
      const json = await res.json().catch(() => null)
      if (res.status === 401 || json?.message === 'Неверный пароль') {
        setListsError('denied')
        return
      }
      if (!res.ok || !json?.success || !json.data) throw new Error('lists')
      setLists(json.data as ListsData)
      setPassword('')
      setAskOpen(false)
      setOpenPanel(null)
    } catch {
      setListsError('failed')
    } finally {
      setListsBusy(false)
    }
  }

  const statusLabel = (status: number | null) => {
    if (status == null) return t('statusDraft')
    const key = `status${status}`
    const label = t(key)
    return label === key ? String(status) : label
  }

  const planLabel = (plan: string) => {
    if (plan === 'basic') return t('planBasic')
    if (plan === 'pro') return t('planPro')
    return dash(plan)
  }

  const roleLabel = (role: string) => (role === 'dispatcher' ? t('roleDispatcher') : t('roleCarrier'))

  return (
    <div className={landing.page}>
      <div className={landing.topStack}>
        <header className={landing.header}>
          <div className={landing.headerInner}>
            <Link to="/" className={landing.brand}>
              <img src="/landing/logo.jpg" alt="" className={landing.brandLogo} width={44} height={44} />
              <span className={landing.brandText}>
                <strong>PAITZA</strong>
                <small>GLOBAL LOGISTICS PLATFORM</small>
              </span>
            </Link>
            <div className={landing.headerActions}>
              <LanguageSwitcher />
              <Link to="/" className={landing.btnGhost}>
                {t('navHome')}
              </Link>
            </div>
          </div>
        </header>
      </div>

      <section className={styles.board}>
        <div className={styles.head}>
          <div>
            <h1>{t('statsTitle')}</h1>
            <p>{t('statsLead')}</p>
          </div>
          <button
            type="button"
            className={`${styles.extendBtn} ${lists ? styles.extendBtnOn : ''}`}
            onClick={() => {
              if (lists) {
                document.getElementById('extended-stats')?.scrollIntoView({ behavior: 'smooth' })
                return
              }
              setListsError('')
              setAskOpen(true)
            }}
          >
            {lists ? t('listsButtonOn') : t('listsButton')}
          </button>
        </div>
      </section>

      {error && <p className={styles.error}>{t('statsError')}</p>}
      {!error && !data && <p className={styles.status}>{t('statsLoading')}</p>}

      {data && (
        <>
          <section className={styles.board} aria-label={t('metricsLabel')}>
            <ul className={styles.kpiRow}>
              {CARDS.map((card) => {
                const Icon = card.icon
                return (
                  <li key={card.key} className={styles.kpi}>
                    <span className={`${styles.kpiIcon} ${card.gold ? styles.kpiIconGold : styles.kpiIconGreen}`}>
                      <Icon size={18} strokeWidth={2.25} />
                    </span>
                    <span>
                      <strong>{formatCount(Number(data[card.key]) || 0, locale)}</strong>
                      <span>{t(card.label)}</span>
                    </span>
                  </li>
                )
              })}
            </ul>
          </section>

          <section className={styles.charts} aria-label={t('chartTitle')}>
            <article className={styles.card}>
              <h2>{t('chartTitle')}</h2>
              <Bars
                rows={data.months}
                leftKey="cargos"
                rightKey="trips"
                leftClass={styles.barCargo}
                rightClass={styles.barTrip}
                locale={locale}
              />
              <div className={styles.legend}>
                <span><i className={`${styles.swatch} ${styles.barCargo}`} />{t('chartCargos')}</span>
                <span><i className={`${styles.swatch} ${styles.barTrip}`} />{t('chartTrips')}</span>
              </div>
            </article>
            {data.money.length === 0 ? (
              <article className={styles.card}>
                <h2>{t('moneyTitle')}</h2>
                <p className={styles.muted}>{t('moneyEmpty')}</p>
              </article>
            ) : (
              data.money.map((row) => (
                <article key={row.currency} className={styles.card} aria-label={t('moneyTitle')}>
                  <h2>{row.currency}</h2>
                  <div className={styles.moneyTotals}>
                    <div>
                      <strong>{formatMoney(row.income, row.currency, locale)}</strong>
                      <span>{t('moneyIncome')}</span>
                    </div>
                    <div>
                      <strong>{formatMoney(row.expense, row.currency, locale)}</strong>
                      <span>{t('moneyExpense')}</span>
                    </div>
                  </div>
                  <Bars
                    rows={row.months}
                    leftKey="income"
                    rightKey="expense"
                    leftClass={styles.barIncome}
                    rightClass={styles.barExpense}
                    locale={locale}
                  />
                  <div className={styles.legend}>
                    <span><i className={`${styles.swatch} ${styles.barIncome}`} />{t('moneyIncome')}</span>
                    <span><i className={`${styles.swatch} ${styles.barExpense}`} />{t('moneyExpense')}</span>
                  </div>
                </article>
              ))
            )}
          </section>
        </>
      )}

      {lists && (
        <section id="extended-stats" className={styles.band} aria-label={t('listsTitle')}>
          <div className={styles.accordion}>
            <Fold
              title={t('listsCustomers')}
              open={openPanel === 'customers'}
              onToggle={() => setOpenPanel(openPanel === 'customers' ? null : 'customers')}
              summary={(
                <>
                  <Stat label={t('sumTotal')} value={formatCount(lists.customers.length, locale)} />
                  <Stat label={t('statCountries')} value={formatCount(new Set(lists.customers.map((row) => row.country).filter(Boolean)).size, locale)} />
                  <Stat label={t('planPro')} value={formatCount(lists.customers.filter((row) => row.plan === 'pro').length, locale)} />
                </>
              )}
              preview={lists.customers.length === 0 ? (
                <p className={styles.muted}>{t('listsEmpty')}</p>
              ) : (
                <ul className={styles.rowList}>
                  {lists.customers.slice(0, 3).map((row) => (
                    <li key={`${row.phone}-${row.name}`}>
                      <button type="button" className={styles.row} onClick={() => setOpenPanel('customers')}>
                        <span>
                          <strong>{dash(row.name)}</strong>
                          <span>{dash(row.company)}</span>
                          <span>{dash(row.country)}</span>
                        </span>
                        <em>{planLabel(row.plan)}</em>
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            >
              {lists.customers.length === 0 ? (
                <p className={styles.muted}>{t('listsEmpty')}</p>
              ) : (
                <div className={styles.tableWrap}>
                  <table className={styles.table}>
                    <thead>
                      <tr>
                        <th>{t('colName')}</th>
                        <th>{t('colPhone')}</th>
                        <th>{t('colCompany')}</th>
                        <th>{t('colCountry')}</th>
                        <th>{t('colPlan')}</th>
                      </tr>
                    </thead>
                    <tbody>
                      {lists.customers.map((row) => (
                        <tr key={`${row.phone}-${row.name}`}>
                          <td>{dash(row.name)}</td>
                          <td>{dash(row.phone)}</td>
                          <td>{dash(row.company)}</td>
                          <td>{dash(row.country)}</td>
                          <td>{planLabel(row.plan)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </Fold>
            <Fold
              title={t('listsOrders')}
              open={openPanel === 'orders'}
              onToggle={() => setOpenPanel(openPanel === 'orders' ? null : 'orders')}
              summary={(
                <>
                  <Stat label={t('sumTotal')} value={formatCount(lists.orders.length, locale)} />
                  <Stat label={t('sumOnRoad')} value={formatCount(lists.orders.filter((row) => row.status != null && row.status >= 12 && row.status <= 19).length, locale)} />
                  <Stat label={t('sumDone')} value={formatCount(lists.orders.filter((row) => row.status === 20).length, locale)} />
                </>
              )}
              preview={lists.orders.length === 0 ? (
                <p className={styles.muted}>{t('listsEmpty')}</p>
              ) : (
                <ul className={styles.rowList}>
                  {lists.orders.slice(0, 3).map((row, index) => (
                    <li key={`${row.code}-${index}`}>
                      <button type="button" className={styles.row} onClick={() => setOpenPanel('orders')}>
                        <span>
                          <strong>{dash(row.code)}</strong>
                          <span>{dash(row.name)}</span>
                          <span>{dash(routeLabel(row))}</span>
                        </span>
                        <em className={styles.pill}>{statusLabel(row.status)}</em>
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            >
              {lists.orders.length === 0 ? (
                <p className={styles.muted}>{t('listsEmpty')}</p>
              ) : (
                <div className={styles.tableWrap}>
                  <table className={styles.table}>
                    <thead>
                      <tr>
                        <th>{t('colCode')}</th>
                        <th>{t('colCargo')}</th>
                        <th>{t('colRoute')}</th>
                        <th>{t('colStatus')}</th>
                        <th>{t('colCustomer')}</th>
                        <th>{t('colExecutor')}</th>
                        <th>{t('colPrice')}</th>
                      </tr>
                    </thead>
                    <tbody>
                      {lists.orders.map((row, index) => (
                        <tr key={`${row.code}-${index}`}>
                          <td>{dash(row.code)}</td>
                          <td>{dash(row.name)}</td>
                          <td>{dash(routeLabel(row))}</td>
                          <td>{statusLabel(row.status)}</td>
                          <td>{dash(row.customer)}</td>
                          <td>{dash(row.executor)}</td>
                          <td>{row.price == null ? '—' : formatMoney(row.price, row.currency || 'RUB', locale)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </Fold>
            <Fold
              title={t('listsExecutors')}
              open={openPanel === 'executors'}
              onToggle={() => setOpenPanel(openPanel === 'executors' ? null : 'executors')}
              summary={(
                <>
                  <Stat label={t('sumTotal')} value={formatCount(lists.executors.length, locale)} />
                  <Stat label={t('roleCarrier')} value={formatCount(lists.executors.filter((row) => row.role !== 'dispatcher').length, locale)} />
                  <Stat label={t('roleDispatcher')} value={formatCount(lists.executors.filter((row) => row.role === 'dispatcher').length, locale)} />
                </>
              )}
              preview={lists.executors.length === 0 ? (
                <p className={styles.muted}>{t('listsEmpty')}</p>
              ) : (
                <ul className={styles.rowList}>
                  {lists.executors.slice(0, 3).map((row) => (
                    <li key={`${row.phone}-${row.name}`}>
                      <button type="button" className={styles.row} onClick={() => setOpenPanel('executors')}>
                        <span>
                          <strong>{dash(row.name)}</strong>
                          <span>{dash(row.company)}</span>
                        </span>
                        <em>{roleLabel(row.role)}</em>
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            >
              {lists.executors.length === 0 ? (
                <p className={styles.muted}>{t('listsEmpty')}</p>
              ) : (
                <div className={styles.tableWrap}>
                  <table className={styles.table}>
                    <thead>
                      <tr>
                        <th>{t('colName')}</th>
                        <th>{t('colPhone')}</th>
                        <th>{t('colCompany')}</th>
                        <th>{t('colRole')}</th>
                      </tr>
                    </thead>
                    <tbody>
                      {lists.executors.map((row) => (
                        <tr key={`${row.phone}-${row.name}`}>
                          <td>{dash(row.name)}</td>
                          <td>{dash(row.phone)}</td>
                          <td>{dash(row.company)}</td>
                          <td>{roleLabel(row.role)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </Fold>
            <Fold
              title={t('listsVehicles')}
              open={openPanel === 'vehicles'}
              onToggle={() => setOpenPanel(openPanel === 'vehicles' ? null : 'vehicles')}
              summary={(
                <>
                  <Stat label={t('sumTotal')} value={formatCount(lists.vehicles.length, locale)} />
                  <Stat label={t('sumDrivers')} value={formatCount(lists.vehicles.filter((row) => row.driver.trim()).length, locale)} />
                  <Stat label={t('sumOwners')} value={formatCount(new Set(lists.vehicles.map((row) => row.owner).filter(Boolean)).size, locale)} />
                </>
              )}
              preview={lists.vehicles.length === 0 ? (
                <p className={styles.muted}>{t('listsEmpty')}</p>
              ) : (
                <ul className={styles.rowList}>
                  {lists.vehicles.slice(0, 3).map((row) => (
                    <li key={`${row.plate}-${row.name}`}>
                      <button type="button" className={styles.row} onClick={() => setOpenPanel('vehicles')}>
                        <span>
                          <strong>{dash(row.plate)}</strong>
                          <span>{dash(row.name)}</span>
                          <span>{dash(row.driver || row.owner)}</span>
                        </span>
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            >
              {lists.vehicles.length === 0 ? (
                <p className={styles.muted}>{t('listsEmpty')}</p>
              ) : (
                <div className={styles.tableWrap}>
                  <table className={styles.table}>
                    <thead>
                      <tr>
                        <th>{t('colName')}</th>
                        <th>{t('colPlate')}</th>
                        <th>{t('colCapacity')}</th>
                        <th>{t('colDriver')}</th>
                        <th>{t('colDriverPhone')}</th>
                        <th>{t('colOwner')}</th>
                      </tr>
                    </thead>
                    <tbody>
                      {lists.vehicles.map((row) => (
                        <tr key={`${row.plate}-${row.name}`}>
                          <td>{dash(row.name)}</td>
                          <td>{dash(row.plate)}</td>
                          <td>{row.capacity == null ? '—' : formatCount(row.capacity, locale)}</td>
                          <td>{dash(row.driver)}</td>
                          <td>{dash(row.driverPhone)}</td>
                          <td>{dash(row.owner)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </Fold>
          </div>
        </section>
      )}

      {askOpen && (
        <div className={styles.modal} role="presentation" onClick={() => setAskOpen(false)}>
          <form
            className={styles.dialog}
            role="dialog"
            aria-modal="true"
            aria-labelledby="lists-dialog-title"
            onClick={(event) => event.stopPropagation()}
            onSubmit={openLists}
          >
            <h2 id="lists-dialog-title">{t('listsDialogTitle')}</h2>
            <p className={styles.muted}>{t('listsLead')}</p>
            <label className={styles.field}>
              {t('listsPassword')}
              <input
                type="password"
                value={password}
                autoComplete="off"
                autoFocus
                onChange={(event) => setPassword(event.target.value)}
              />
            </label>
            <button className={styles.openBtn} type="submit" disabled={listsBusy || !password}>
              {listsBusy ? t('listsLoading') : t('listsOpen')}
            </button>
            {listsError === 'denied' && <p className={styles.error}>{t('listsDenied')}</p>}
            {listsError === 'failed' && <p className={styles.error}>{t('listsFailed')}</p>}
          </form>
        </div>
      )}

      <footer className={styles.footer}>
        <div className={styles.footerInner}>
          <Link to="/">{t('navHome')}</Link>
        </div>
      </footer>
    </div>
  )
}

export default PublicStatsPage
