import React, { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { IonCheckbox, IonIcon } from '@ionic/react';
import { cameraOutline, personOutline } from 'ionicons/icons';
import { X } from 'lucide-react';
import styles from './Profile.module.css';
import modalStyles from './ProfileModal.module.css';
import { useResolvedImageSrc } from '../../utils/fileUpload';

type PersonalForm = {
  name: string;
  phone: string;
  email: string;
  additionalPhone: string;
  phoneOnlyForRegistration: boolean;
  displayAdditionalAsPrimary: boolean;
};

type PersonalEditModalProps = {
  isOpen: boolean;
  image: string | null;
  name: string;
  phone: string;
  email: string;
  photoLoading?: boolean;
  onClose: () => void;
  onImageUpload: (e: React.ChangeEvent<HTMLInputElement>) => void;
  onSave: (data: PersonalForm) => Promise<void>;
};

export const PersonalEditModal: React.FC<PersonalEditModalProps> = ({
  isOpen,
  image,
  name,
  phone,
  email,
  photoLoading = false,
  onClose,
  onImageUpload,
  onSave,
}) => {
  const { t } = useTranslation('settings');
  const imageSrc = useResolvedImageSrc(image);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState<PersonalForm>({
    name,
    phone,
    email,
    additionalPhone: '',
    phoneOnlyForRegistration: false,
    displayAdditionalAsPrimary: false,
  });

  useEffect(() => {
    if (!isOpen) return;
    setForm({
      name: name || '',
      phone: phone || '',
      email: email || '',
      additionalPhone: '',
      phoneOnlyForRegistration: false,
      displayAdditionalAsPrimary: false,
    });
  }, [isOpen, name, phone, email]);

  if (!isOpen) return null;

  const set = <K extends keyof PersonalForm>(key: K, value: PersonalForm[K]) =>
    setForm((prev) => ({ ...prev, [key]: value }));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await onSave(form);
      onClose();
    } catch {
      // toast уже показан в onSave / setUser
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className={modalStyles.overlay} onClick={onClose} role="presentation">
      <div
        className={modalStyles.dialog}
        role="dialog"
        aria-modal="true"
        aria-labelledby="personal-edit-title"
        onClick={(event) => event.stopPropagation()}
      >
        <header className={modalStyles.head}>
          <div>
            <h2 id="personal-edit-title" className={modalStyles.title}>
              {t('editPersonalTitle')}
            </h2>
            <p className={modalStyles.sub}>{t('editPersonalSub')}</p>
          </div>
          <button type="button" className={modalStyles.close} onClick={onClose} aria-label={t('cancel')}>
            <X size={20} strokeWidth={2} />
          </button>
        </header>

        <form onSubmit={(e) => void handleSubmit(e)}>
          <div className={styles.photoSection}>
            <div className={styles.photoPlaceholder}>
              {imageSrc ? (
                <img src={imageSrc} alt={t('photoAlt')} className={styles.profileImage} />
              ) : (
                <IonIcon icon={personOutline} className={styles.photoIcon} />
              )}
            </div>
            <div className={styles.uploadSection}>
              <input
                type="file"
                accept="image/png,image/jpeg,image/jpg,image/webp"
                onChange={onImageUpload}
                id="profile-photo-upload"
                className={styles.fileInput}
                disabled={photoLoading || saving}
              />
              <button
                type="button"
                className={styles.editBtn}
                disabled={photoLoading || saving}
                onClick={() => document.getElementById('profile-photo-upload')?.click()}
              >
                <IonIcon icon={cameraOutline} />
                {photoLoading
                  ? t('loading', { ns: 'common' })
                  : image
                    ? t('replacePhoto')
                    : t('uploadPhoto')}
              </button>
              <p className={styles.uploadInfo}>{t('photoHint')}</p>
            </div>
          </div>

          <div className={styles.formFields}>
            <div className={styles.field}>
              <label className={styles.label}>{t('fullName')}</label>
              <input
                type="text"
                className={styles.input}
                value={form.name}
                onChange={(e) => set('name', e.target.value)}
                placeholder={t('fullNamePh')}
              />
              <p className={styles.fieldHint}>{t('hintFullName')}</p>
            </div>

            <div className={styles.fieldRow}>
              <div className={styles.field}>
                <label className={styles.label}>{t('phone', { ns: 'drivers' })}</label>
                <input
                  type="tel"
                  className={styles.input}
                  value={form.phone}
                  onChange={(e) => set('phone', e.target.value)}
                  placeholder="+7 …"
                />
                <p className={styles.fieldHint}>{t('hintPhone')}</p>
              </div>
              <div className={styles.field}>
                <label className={styles.label}>Email</label>
                <input
                  type="email"
                  className={styles.input}
                  value={form.email}
                  onChange={(e) => set('email', e.target.value)}
                  placeholder="name@email.com"
                />
                <p className={styles.fieldHint}>{t('hintEmail')}</p>
              </div>
            </div>

            <div className={styles.checkboxWrapper}>
              <IonCheckbox
                checked={form.phoneOnlyForRegistration}
                onIonChange={(e) => set('phoneOnlyForRegistration', e.detail.checked)}
              />
              <div>
                <label className={styles.checkboxLabel}>{t('hidePhone')}</label>
                <p className={styles.fieldHint}>{t('hintHidePhone')}</p>
              </div>
            </div>

            <div className={styles.sectionDivider}>
              <p className={styles.sectionLabel}>{t('extraContact')}</p>
              <div className={styles.field}>
                <label className={styles.label}>{t('extraPhone')}</label>
                <input
                  type="tel"
                  className={styles.input}
                  value={form.additionalPhone}
                  onChange={(e) => set('additionalPhone', e.target.value)}
                  placeholder="+7 …"
                />
                <p className={styles.fieldHint}>{t('hintExtraPhone')}</p>
              </div>
              <div className={styles.checkboxWrapper}>
                <IonCheckbox
                  checked={form.displayAdditionalAsPrimary}
                  onIonChange={(e) => set('displayAdditionalAsPrimary', e.detail.checked)}
                />
                <div>
                  <label className={styles.checkboxLabel}>{t('showAsPrimary')}</label>
                  <p className={styles.fieldHint}>{t('hintShowAsPrimary')}</p>
                </div>
              </div>
            </div>
          </div>

          <div className={modalStyles.actions}>
            <button type="submit" className={modalStyles.submit} disabled={saving || photoLoading}>
              {t('savePersonal')}
            </button>
            <button type="button" className={modalStyles.cancel} onClick={onClose} disabled={saving}>
              {t('cancel')}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
