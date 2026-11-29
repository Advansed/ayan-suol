import React, { useMemo, useState } from 'react'
import { useHistory } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { CargoStatus, useCargoStore, type CargoInfo } from '../../Store/cargoStore'
import styles from './HomePage.module.css'

const TO_LOAD = new Set<string>([
  CargoStatus.ACCEPTED,
  CargoStatus.WAIT_LOAD,
  CargoStatus.LOADING,
  CargoStatus.HAS_LOADED,
])
const ON_ROAD = new Set<string>([CargoStatus.IN_TRANSIT, CargoStatus.HAS_DELIVERED])
const DONE = new Set<string>([CargoStatus.COMPLETED])
const ATTENTION = new Set<string>([CargoStatus.PROBLEMS])

function place(cargo: CargoInfo) {
  const points = cargo.route ?? []
  const from = points[0]?.city || cargo.address?.city?.city || cargo.address?.address || ''
  const to = points[points.length - 1]?.city || cargo.destiny?.city?.city || cargo.destiny?.address || ''
  if (from && to && from !== to) return `${from} → ${to}`
  return from || to || '—'
}

function stepIndex(status: string) {
  if (DONE.has(status) || status === CargoStatus.UNLOADING || status === CargoStatus.WAIT_COMPLETE) return 3
  if (ON_ROAD.has(status)) return 2
  if (TO_LOAD.has(status)) return 1
  return 0
}

export const DispatcherDesk: React.FC = () => {
  const { t } = useTranslation('home')
  const history = useHistory()
  const cargos = useCargoStore((state) => state.cargos)
  const [selectedId, setSelectedId] = useState<string | null>(null)

  const counts = useMemo(() => ({
    active: cargos.filter((row) => !DONE.has(String(row.status))).length,
    road: cargos.filter((row) => ON_ROAD.has(String(row.status))).length,
    load: cargos.filter((row) => TO_LOAD.has(String(row.status))).length,
    done: cargos.filter((row) => DONE.has(String(row.status))).length,
    attention: cargos.filter((row) => ATTENTION.has(String(row.status)) || row.priority === 'urgent' || row.priority === 'high').length,
  }), [cargos])

  const selected = cargos.find((row) => row.guid === selectedId) ?? cargos[0] ?? null
  const steps = [t('stepRequest'), t('stepLoad'), t('stepRoad'), t('stepDelivery')]
  const current = selected ? stepIndex(String(selected.status)) : -1

  const tasks = [
    { label: t('taskVehicles'), path: '/vehicles' },
    { label: t('taskDrivers'), path: '/drivers' },
    { label: t('taskDocs'), path: '/documents' },
    { label: t('taskChats'), path: '/chats' },
  ]

  return (
    <div className={styles.page}>
      <div className={styles.deskHead}>
        <div>
          <h1 className={styles.deskTitle}>{t('deskTitle')}</h1>
          <p className={styles.deskLead}>{t('deskLead')}</p>
        </div>
        <button type="button" className={styles.deskCreate} onClick={() => history.push('/feed')}>
          {t('createRequest')}
        </button>
      </div>

      <div className={styles.deskStats}>
        {[
          [t('statActive'), counts.active],
          [t('statOnRoad'), counts.road],
          [t('statToLoad'), counts.load],
          [t('statDone'), counts.done],
          [t('statAttention'), counts.attention],
        ].map(([label, value]) => (
          <div key={String(label)} className={styles.deskStat}>
            <span>{label}</span>
            <strong>{value}</strong>
          </div>
        ))}
      </div>

      <div className={styles.deskGrid}>
        <section className={styles.deskCard}>
          <h2>{t('ordersTitle')}</h2>
          {cargos.length === 0 ? (
            <p className={styles.muted}>{t('ordersEmpty')}</p>
          ) : (
            <div className={styles.tableWrap}>
              <table className={styles.table}>
                <thead>
                  <tr>
                    <th>{t('colNumber')}</th>
                    <th>{t('colRoute')}</th>
                    <th>{t('colCargo')}</th>
                    <th>{t('colStatus')}</th>
                  </tr>
                </thead>
                <tbody>
                  {cargos.map((row) => (
                    <tr key={row.guid} className={selected?.guid === row.guid ? styles.rowOn : undefined}>
                      <td>
                        <button type="button" onClick={() => setSelectedId(row.guid)}>
                          {row.guid.slice(0, 8).toUpperCase()}
                        </button>
                      </td>
                      <td>{place(row)}</td>
                      <td>{row.name || '—'}</td>
                      <td>{row.status || '—'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>

        <section className={styles.deskCard}>
          <h2>{t('tasksTitle')}</h2>
          <div className={styles.tasks}>
            {tasks.map((task) => (
              <button key={task.path} type="button" className={styles.task} onClick={() => history.push(task.path)}>
                {task.label}
              </button>
            ))}
          </div>
        </section>
      </div>

      <div className={styles.deskBottom}>
        <section className={styles.deskCard}>
          <h2>{t('selectedTitle')}</h2>
          {!selected ? (
            <p className={styles.muted}>{t('noSelection')}</p>
          ) : (
            <>
              <p className={styles.muted}>{selected.name || place(selected)}</p>
              <div className={styles.steps}>
                {steps.map((label, index) => (
                  <span key={label} className={`${styles.step} ${index <= current ? styles.stepOn : ''}`}>
                    {label}
                  </span>
                ))}
              </div>
            </>
          )}
        </section>
        <section className={styles.deskCard}>
          <h2>{t('quickTitle')}</h2>
          <div className={styles.tasks}>
            <button type="button" className={styles.task} onClick={() => history.push('/feed')}>{t('ordersTitle')}</button>
            <button type="button" className={styles.task} onClick={() => history.push('/vehicles')}>{t('taskVehicles')}</button>
            <button type="button" className={styles.task} onClick={() => history.push('/chats')}>{t('taskChats')}</button>
          </div>
        </section>
      </div>
    </div>
  )
}
