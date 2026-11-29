import React, { useEffect } from 'react'
import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { applyDocumentLocale } from '../../i18n'
import { LanguageSwitcher } from '../../i18n/LanguageSwitcher'
import { guideDocument, guideLocale } from './guideContent'
import styles from './GuidePage.module.css'

export const GuidePage: React.FC = () => {
  const { i18n } = useTranslation()
  const locale = guideLocale(i18n.resolvedLanguage || i18n.language)
  const content = guideDocument(locale)

  useEffect(() => {
    const title = `${content.title} — PAITZA`
    const apply = () => {
      document.title = title
    }
    apply()
    const timers = [0, 50, 400].map((delay) => window.setTimeout(apply, delay))
    return () => {
      timers.forEach((id) => window.clearTimeout(id))
    }
  }, [content.title])

  useEffect(() => {
    return () => {
      applyDocumentLocale(i18n.language)
    }
  }, [i18n])

  return (
    <div className={styles.page}>
      <header className={styles.header}>
        <div className={styles.headerInner}>
          <Link to="/" className={styles.brand}>
            <img src="/landing/logo.jpg" alt="" className={styles.brandLogo} width={40} height={40} />
            <span>PAITZA</span>
          </Link>
          <div className={styles.headerActions}>
            <LanguageSwitcher />
            <Link to="/" className={styles.back}>
              {content.back}
            </Link>
          </div>
        </div>
      </header>
      <main className={styles.main}>
        <p className={styles.kicker}>PAITZA</p>
        <h1 className={styles.title}>{content.title}</h1>
        <p className={styles.lead}>{content.lead}</p>
        <nav aria-label={content.title}>
          <ul className={styles.toc}>
            {content.sections.map((section) => (
              <li key={section.id}>
                <a
                  href={`/guide#${section.id}`}
                  onClick={(event) => {
                    event.preventDefault()
                    document.getElementById(section.id)?.scrollIntoView({ block: 'start' })
                    window.history.replaceState(null, '', `/guide#${section.id}`)
                  }}
                >
                  {section.title}
                </a>
              </li>
            ))}
          </ul>
        </nav>
        {content.sections.map((section) => (
          <section key={section.id} id={section.id} className={styles.section}>
            <h2 className={styles.sectionTitle}>{section.title}</h2>
            {section.intro ? <p className={styles.intro}>{section.intro}</p> : null}
            <ol className={styles.steps}>
              {section.steps.map((step, index) => (
                <li key={step.title} className={styles.step}>
                  <div className={styles.stepHead}>
                    <span className={styles.num}>{index + 1}</span>
                    <h3 className={styles.stepTitle}>{step.title}</h3>
                  </div>
                  <p className={styles.stepText}>{step.text}</p>
                  {step.note ? <p className={styles.note}>{step.note}</p> : null}
                  {step.image ? (
                    <figure className={`${styles.figure} ${step.image.wide ? styles.wide : ''}`}>
                      <img src={step.image.src} alt={step.image.alt} />
                    </figure>
                  ) : null}
                </li>
              ))}
            </ol>
          </section>
        ))}
      </main>
    </div>
  )
}

export default GuidePage
