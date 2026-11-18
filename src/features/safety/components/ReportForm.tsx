import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import { AppText, Button, TextField } from '@/components/ui';

import { REPORT_DETAILS_MAX, ReportError, submitReport, type ReportErrorCode, type ReportReason } from '../api';
import { useSafetyActions, type SafetyTarget } from '../useSafetyActions';

import { ReasonPicker } from './ReasonPicker';

const ERROR_KEY = {
  rate_limited: 'safety.errors.rate_limited',
  details_too_long: 'safety.errors.details_too_long',
  user_not_found: 'safety.errors.user_not_found',
  unknown: 'common.tryAgain',
} as const satisfies Record<ReportErrorCode, string>;

/** Pick a reason, add optional details, send. Then thank them and offer to block too. */
export function ReportForm({ target, onDone }: { target: SafetyTarget; onDone: () => void }) {
  const { t } = useTranslation();
  const { confirmBlock } = useSafetyActions();
  const [reason, setReason] = useState<ReportReason | null>(null);
  const [details, setDetails] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);

  async function onSend() {
    setError(null);
    if (!reason) return setError(t('safety.pickReason'));
    setSending(true);
    try {
      await submitReport({ reportedId: target.userId, reason, details, sessionId: target.sessionId ?? undefined });
      setSent(true);
    } catch (e) {
      setError(t(ERROR_KEY[e instanceof ReportError ? e.code : 'unknown']));
    } finally {
      setSending(false);
    }
  }

  if (sent) {
    return (
      <>
        <AppText variant="title">{t('safety.reportSentTitle')}</AppText>
        <AppText tone="muted">{t('safety.reportSentBody')}</AppText>
        {reason === 'safety_concern' ? <AppText tone="danger">{t('safety.emergency')}</AppText> : null}
        <Button
          label={t('safety.blockName', { name: target.name })}
          variant="danger"
          onPress={() => confirmBlock(target, onDone)}
        />
        <Button label={t('safety.done')} onPress={onDone} />
      </>
    );
  }

  return (
    <>
      <AppText variant="title">{t('safety.reportTitle', { name: target.name })}</AppText>
      <AppText tone="muted">{t('safety.reportSubtitle', { name: target.name })}</AppText>
      <ReasonPicker value={reason} onChange={setReason} />
      <TextField
        label={t('safety.detailsLabel')}
        hint={t('safety.detailsHint', { max: REPORT_DETAILS_MAX })}
        value={details}
        onChangeText={setDetails}
        maxLength={REPORT_DETAILS_MAX}
        multiline
        textAlignVertical="top"
      />
      {reason === 'safety_concern' ? <AppText tone="danger">{t('safety.emergency')}</AppText> : null}
      {error ? (
        <AppText variant="caption" tone="danger">
          {error}
        </AppText>
      ) : null}
      <Button label={t('safety.sendReport')} onPress={() => void onSend()} loading={sending} />
    </>
  );
}
