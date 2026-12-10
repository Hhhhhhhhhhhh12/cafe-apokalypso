import { useId, useRef, useState, type Ref } from "react";

export type DeletionStatus = "deleted" | "failed" | "unavailable";

const DELETION_MESSAGES: Record<DeletionStatus, string> = {
  deleted: "Die lokalen Spieldaten wurden gelöscht.",
  failed: "Ein Teil der lokalen Daten konnte möglicherweise nicht gelöscht werden. Du kannst es erneut versuchen.",
  unavailable: "Auf den lokalen Speicher kann gerade nicht zugegriffen werden."
};

function PrivacyNotice({ showHosting }: { showHosting: boolean }) {
  return (
    <>
      <p>Verantwortlich für Café Apokalypso ist Henneke Holst.</p>
      <section>
        <h2>Spieldaten auf deinem Gerät</h2>
        <p>
          Sobald du spielst, speichert das Spiel deinen Fortschritt lokal. Es merkt sich auch, ob du
          das Intro abgeschlossen hast, welche Anzeigeoptionen du gewählt hast und welche Variante
          einer Spielfigur zuletzt zu sehen war. So kannst du beim nächsten Öffnen weiterspielen.
        </p>
        <p>
          Diese Daten bleiben im Browser beziehungsweise im Speicher der iPad-App, bis du sie löschst
          oder der lokale Speicher geleert wird. Das Spiel überträgt diese Daten nicht und verwendet
          keine Konten, Analysewerkzeuge oder Werbung von Drittanbietern.
        </p>
        <p>
          Öffne im Spiel das Anzeigemenü und wähle „Privacy“, um die lokalen Spieldaten zu löschen.
          Schließe vor dem Löschen ältere geöffnete Spielversionen.
        </p>
      </section>
      {showHosting && (
        <section>
          <h2>Aufruf der Webdemo</h2>
          <p>
            GitHub Pages liefert die Spieldateien aus. GitHub protokolliert und speichert
            dabei deine IP-Adresse zu Sicherheitszwecken, auch wenn du bei GitHub nicht
            angemeldet bist.
          </p>
          <p>
            Informationen zur Aufbewahrung, zu deinen Rechten und zum Kontakt für diese
            Verarbeitung findest du in den{" "}
            <a href="https://docs.github.com/en/site-policy/privacy-policies/github-general-privacy-statement"
              target="_blank" rel="noreferrer">Datenschutzhinweisen von GitHub</a>.
          </p>
        </section>
      )}
    </>
  );
}

export function PrivacyPage() {
  return (
    <main className="privacy-notice privacy-notice--page" lang="de">
      <h1>Datenschutz für Café Apokalypso</h1>
      <PrivacyNotice showHosting />
      <a href="./">Zum Spiel</a>
    </main>
  );
}

export function PrivacyDialog({
  dialogRef,
  showHosting,
  status,
  onDelete
}: {
  dialogRef: Ref<HTMLDialogElement>;
  showHosting: boolean;
  status: DeletionStatus | null;
  onDelete: () => void;
}) {
  const [confirming, setConfirming] = useState(false);
  const titleId = useId();
  const deleteButtonRef = useRef<HTMLButtonElement>(null);

  function finishConfirmation(deleteData: boolean) {
    if (deleteData) onDelete();
    setConfirming(false);
    deleteButtonRef.current?.focus();
  }

  return (
    <dialog
      ref={dialogRef}
      className="privacy-notice privacy-notice--dialog"
      aria-labelledby={titleId}
      lang="de"
      onClose={() => setConfirming(false)}
    >
      <header className="privacy-notice__header">
        <h2 id={titleId}>Datenschutz</h2>
        <button type="button" onClick={(event) => event.currentTarget.closest("dialog")?.close()}>
          Schließen
        </button>
      </header>
      <PrivacyNotice showHosting={showHosting} />
      <button
        ref={deleteButtonRef}
        type="button"
        aria-expanded={confirming}
        onClick={() => setConfirming(true)}
      >
        Lokale Spieldaten löschen
      </button>
      {confirming && (
        <div className="privacy-notice__confirmation">
          <p>Spielstände, Introstatus und Einstellungen in dieser Spielinstallation gehen dauerhaft verloren.</p>
          <div className="privacy-notice__actions">
            <button type="button" onClick={() => finishConfirmation(false)} autoFocus>Abbrechen</button>
            <button type="button" onClick={() => finishConfirmation(true)}>Jetzt löschen</button>
          </div>
        </div>
      )}
      <div role="status" aria-live="polite">{status && DELETION_MESSAGES[status]}</div>
    </dialog>
  );
}
