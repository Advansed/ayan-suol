import React, { useEffect } from 'react'
import { Link, useHistory } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { applyDocumentLocale } from '../../i18n'
import { LanguageSwitcher } from '../../i18n/LanguageSwitcher'
import { CalculatorForm } from './CalculatorForm'
import styles from './CalculatorPage.module.css'

export const CalculatorPage: React.FC = () => {
  const { t, i18n } = useTranslation('landing')
  const history = useHistory()
  const title = t('calcTitle')

  useEffect(() => {
    const apply = () => {
      document.title = `${title} — PAITZA`
    }
    apply()
    const timers = [0, 50, 400].map((delay) => window.setTimeout(apply, delay))
    return () => timers.forEach((id) => window.clearTimeout(id))
  }, [title])

  useEffect(() => {
    return () => {
      applyDocumentLocale(i18n.language)
    }
  }, [i18n])

  return (
    <div className={styles.page}>
      <header className={styles.header}>
        <div className={styles.headerInner}>
          <Link to="/landing" className={styles.brand}>
            <img src="/landing/logo.jpg" alt="" className={styles.brandLogo} width={40} height={40} />
            <span>PAITZA</span>
          </Link>
          <div className={styles.headerActions}>
            <LanguageSwitcher />
            <Link to="/landing" className={styles.back}>
              {t('calcBack')}
            </Link>
          </div>
        </div>
      </header>
      <main>
        <CalculatorForm onRegister={() => history.push('/?auth=register')} />
      </main>
    </div>
  )
}

export default CalculatorPage
