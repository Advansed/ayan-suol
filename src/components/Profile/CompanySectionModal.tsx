import React from 'react';
import { useTranslation } from 'react-i18next';
import { X } from 'lucide-react';
import { CustomerInfo, CustomerInfoSection } from '../Settings/components/CustomerInfo';
import type { CompanyData } from '../../Store/companyStore';
import modalStyles from './ProfileModal.module.css';

type CompanySectionModalProps = {
  isOpen: boolean;
  section: Exclude<CustomerInfoSection, 'all'>;
  companyData: CompanyData | null;
  onClose: () => void;
  onSave: (data: Partial<CompanyData>) => Promise<void>;
};

export const CompanySectionModal: React.FC<CompanySectionModalProps> = ({
  isOpen,
  section,
  companyData,
  onClose,
  onSave,
}) => {
  const { t } = useTranslation('settings');
  if (!isOpen) return null;

  const formId = section === 'organization' ? 'profile-org-form' : 'profile-bank-form';
  const title = section === 'organization' ? t('editOrgTitle') : t('editBankTitle');
  const sub = section === 'organization' ? t('editOrgSub') : t('editBankSub');
  const saveLabel = section === 'organization' ? t('saveOrg') : t('saveBank');

  return (
    <div className={modalStyles.overlay} onClick={onClose} role="presentation">
      <div
        className={`${modalStyles.dialog} ${modalStyles.dialogWide}`}
        role="dialog"
        aria-modal="true"
        aria-labelledby={`${formId}-title`}
        onClick={(event) => event.stopPropagation()}
      >
        <header className={modalStyles.head}>
          <div>
            <h2 id={`${formId}-title`} className={modalStyles.title}>
              {title}
            </h2>
            <p className={modalStyles.sub}>{sub}</p>
          </div>
          <button type="button" className={modalStyles.close} onClick={onClose} aria-label={t('cancel')}>
            <X size={20} strokeWidth={2} />
          </button>
        </header>

        <CustomerInfo
          embedded
          section={section}
          companyData={companyData}
          onSave={onSave}
          onSaved={onClose}
          hideSaveButton
          formId={formId}
        />

        <div className={modalStyles.actions}>
          <button type="submit" form={formId} className={modalStyles.submit}>
            {saveLabel}
          </button>
          <button type="button" className={modalStyles.cancel} onClick={onClose}>
            {t('cancel')}
          </button>
        </div>
      </div>
    </div>
  );
};
