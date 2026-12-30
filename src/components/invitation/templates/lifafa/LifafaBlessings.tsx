'use client';

import { useState } from 'react';
import type { FormEvent } from 'react';
import { BLESSING_MAX } from './reply';
import type { Blessing } from './reply';

interface LifafaBlessingsProps {
  t: (en: string, hi: string) => string;
  /** The name on a personal link. Such a guest does not type it again. */
  guestName: string;
  blessing: Blessing | null;
  /** The reply has gone, with the blessing in it if there was one. */
  sent: boolean;
  /** A reply from the open link cannot be changed later, so nothing can be added to it. */
  closed: boolean;
  /** Keeps the blessing for the reply. Gives back an error message, or nothing when all is well. */
  onBless: (blessing: Blessing) => Promise<string>;
}

function Card({ words, name, status }: { words: string; name: string; status?: string }) {
  return (
    <figure>
      <b aria-hidden="true">&ldquo;</b>
      <blockquote>{words}</blockquote>
      <figcaption>{name}</figcaption>
      {status && <p className="lf-status">{status}</p>}
    </figure>
  );
}

/** A guest's blessing travels inside their reply, so the hosts find it in their list of replies. */
export default function LifafaBlessings({ t, guestName, blessing, sent, closed, onBless }: LifafaBlessingsProps) {
  const [name, setName] = useState('');
  const [words, setWords] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const from = guestName || name.trim();
    if (!words.trim() || !from) {
      setError(
        words.trim()
          ? t('Please write your name.', 'कृपया अपना नाम लिखें।')
          : t('Please write a few words.', 'कृपया दो शब्द लिखें।'),
      );
      form.querySelector<HTMLElement>(words.trim() ? 'input' : 'textarea')?.focus();
      return;
    }
    setBusy(true);
    setError('');
    const problem = await onBless({ name: from, words: words.trim() });
    setBusy(false);
    if (problem) {
      setError(problem);
      return;
    }
    setName('');
    setWords('');
  }

  const left = BLESSING_MAX - words.length;
  return (
    <div className={`lf-cols${closed && !blessing ? ' lf-one' : ''}`}>
      {closed ? (
        !blessing && (
          <p className="lf-it">{t('Your reply is already with us. Thank you.', 'आपका जवाब हमें मिल चुका है। धन्यवाद।')}</p>
        )
      ) : (
        <form id="lf-bf" onSubmit={submit} noValidate data-r="">
          {!guestName && (
            <>
              <label htmlFor="lf-bn">{t('Your name', 'आपका नाम')}</label>
              <input
                id="lf-bn"
                autoComplete="name"
                maxLength={80}
                placeholder={t('Kavita Sharma', 'कविता शर्मा')}
                value={name}
                onChange={(e) => setName(e.target.value)}
              />
            </>
          )}
          <label htmlFor="lf-bt">{t('Your blessing', 'आपका आशीर्वाद')}</label>
          <textarea
            id="lf-bt"
            rows={3}
            maxLength={BLESSING_MAX}
            placeholder={t('May your home always be full of people who love you.', 'आपका घर हमेशा अपनों से भरा रहे।')}
            value={words}
            onChange={(e) => setWords(e.target.value)}
          />
          <p id="lf-left">{t(`${left} left`, `${left} अक्षर बाक़ी`)}</p>
          <p className="lf-berr" role="alert">
            {error}
          </p>
          <button className="lf-gold" disabled={busy}>
            {busy ? t('Sending', 'भेजा जा रहा है') : t('Add to my reply', 'मेरे जवाब के साथ भेजें')}
          </button>
        </form>
      )}
      <div id="lf-wall" aria-live="polite">
        {(words.trim() || name.trim()) && (
          <Card
            words={words.trim() || t('Your words will appear here as you write.', 'आपके शब्द यहाँ दिखाई देंगे।')}
            name={guestName || name.trim() || t('Your name', 'आपका नाम')}
          />
        )}
        {blessing && (
          <Card
            words={blessing.words}
            name={blessing.name}
            status={
              sent
                ? t('Sent to us with your reply', 'आपके जवाब के साथ हम तक पहुँचा')
                : t('Goes to us with your reply, just below', 'नीचे आपके जवाब के साथ हम तक पहुँचेगा')
            }
          />
        )}
      </div>
    </div>
  );
}
