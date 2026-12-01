import React from 'react';
import { useTranslation } from 'react-i18next';
import { Link, NavLink } from 'react-router-dom';
import { FOOTER_NAV, MAIN_NAV, filterNavByRole, isNavActive, navLabelId } from './navConfig';
import { useLoginStore } from '../Store/loginStore';
import { useAppPlan } from '../plan';
import { isDispatcher, roleLabel } from '../Store/roles';
import { useResolvedImageSrc } from '../utils/fileUpload';
import styles from './Sidebar.module.css';

type SidebarProps = {
  userType: number;
  pathname: string;
  onNavigate?: () => void;
  compact?: boolean;
};

export const Sidebar: React.FC<SidebarProps> = ({ userType, pathname, onNavigate, compact }) => {
  const plan = useAppPlan();
  const main = filterNavByRole(MAIN_NAV, userType, plan);
  const footer = filterNavByRole(FOOTER_NAV, userType, plan);
  const { t } = useTranslation();
  const name = useLoginStore((s) => s.name);
  const image = useLoginStore((s) => s.image);
  const imageSrc = useResolvedImageSrc(image);
  const displayName = name?.trim() || t('user');
  const initial = displayName.charAt(0).toUpperCase() || 'П';
  const role = roleLabel(userType);
  const dispatcher = isDispatcher(userType);

  return (
    <aside className={`${styles.sidebar} ${compact ? styles.compact : ''}`}>
      <Link
        to="/landing"
        className={styles.brand}
        onClick={onNavigate}
        aria-label={t('toLanding', { defaultValue: 'На сайт' })}
      >
        <img
          src="/landing/logo.jpg"
          alt=""
          className={styles.logoImg}
          width={40}
          height={40}
        />
        <div className={styles.brandText}>
          <div className={styles.brandTitle}>ПАЙЦЗА</div>
          <div className={styles.brandSubtitle}>{dispatcher ? t('nav:cabinetDispatcher') : t('brandSubtitle')}</div>
        </div>
      </Link>

      <nav className={styles.nav} aria-label={t('mainMenu')}>
        {main.map((item) => {
          const Icon = item.icon;
          const active = isNavActive(pathname, item.path);
          return (
            <NavLink
              key={item.id}
              to={item.path}
              exact={item.path === '/'}
              className={`${styles.navItem} ${active ? styles.active : ''}`}
              onClick={onNavigate}
            >
              <Icon size={19} strokeWidth={1.85} className={styles.navIcon} />
              <span className={styles.navLabel}>{t(`nav:${navLabelId(item.id, userType)}`)}</span>
              {active && <span className={styles.activeDot} aria-hidden />}
              {!active && item.alert && <span className={styles.alertDot} aria-label={t('attention')} />}
            </NavLink>
          );
        })}
      </nav>

      <div className={styles.footerNav}>
        {footer.map((item) => {
          const Icon = item.icon;
          const active = isNavActive(pathname, item.path);
          return (
            <NavLink
              key={item.id}
              to={item.path}
              exact={item.path === '/'}
              className={`${styles.navItem} ${active ? styles.active : ''}`}
              onClick={onNavigate}
            >
              <Icon size={19} strokeWidth={1.85} className={styles.navIcon} />
              <span className={styles.navLabel}>{t(`nav:${navLabelId(item.id, userType)}`)}</span>
              {active && <span className={styles.activeDot} aria-hidden />}
              {!active && item.alert && <span className={styles.alertDot} aria-label={t('attention')} />}
            </NavLink>
          );
        })}
      </div>

      <NavLink
        to="/profile"
        className={styles.userCard}
        onClick={onNavigate}
      >
        <span className={styles.userAvatar}>
          {imageSrc ? (
            <img src={imageSrc} alt="" />
          ) : (
            <span>{initial}</span>
          )}
        </span>
        <span className={styles.userMeta}>
          <span className={styles.userName}>{displayName}</span>
          <span className={styles.userRole}>{role}</span>
        </span>
      </NavLink>
    </aside>
  );
};
