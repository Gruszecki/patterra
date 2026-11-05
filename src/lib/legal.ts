// Patterra statute (Terms of Service & Privacy Notice), available in every
// supported interface language. Plain-language text — not legal advice.
import type { Language } from "@/lib/i18n";

export const TERMS_UPDATED = "2026-08-25";

export interface LegalSection {
  heading: string;
  paragraphs: string[];
}

export interface LegalDoc {
  navLabel: string;
  title: string;
  subtitle: string;
  updatedLabel: string;
  backLabel: string;
  sections: LegalSection[];
  consentPrefix: string;
  consentLinkLabel: string;
  consentSuffix: string;
}

const OPERATOR = "Wojciech Gruszecki";
const EMAIL = "wojtek.gruszecki@gmail.com";

const en: LegalDoc = {
  navLabel: "Terms",
  title: "Patterra Terms of Service & Privacy Notice",
  subtitle:
    "These terms describe how Patterra works, what happens to the charts you save, and who can see them. By signing in you accept them.",
  updatedLabel: "Last updated",
  backLabel: "Back to Patterra",
  consentPrefix: "By continuing, you agree to the Patterra",
  consentLinkLabel: "Terms of Service & Privacy Notice",
  consentSuffix: ".",
  sections: [
    {
      heading: "1. Who runs Patterra",
      paragraphs: [
        `Patterra is operated by ${OPERATOR} ("we", "the operator"). You can reach us at any time at ${EMAIL} or through the contact form in the app.`,
      ],
    },
    {
      heading: "2. The service",
      paragraphs: [
        "Patterra is an online knitting and crochet chart editor. It offers a free plan and a paid Premium plan.",
        "Some features are marked BETA. They may change, break, or be removed without notice.",
      ],
    },
    {
      heading: "3. Your account",
      paragraphs: [
        "You sign in with a one-time email code or with Google. One account is meant for one person.",
        "You are responsible for everything done through your account and for keeping access to your email address.",
      ],
    },
    {
      heading: "4. Your content",
      paragraphs: [
        "You keep ownership of the charts, colours, symbols and text you create in Patterra. We do not claim any rights to your designs and we do not sell them.",
      ],
    },
    {
      heading: "5. Access to your saved work",
      paragraphs: [
        "This is important, so we state it plainly: when you save a chart, its grid, colours, symbols, name, canvas settings and related account metadata are stored on servers operated for Patterra by our hosting and database providers.",
        "The operator can technically access, view and open your saved charts. We do so only where it is needed to: run and maintain the service; help you when you ask for support; investigate abuse, fraud or a security incident; debug faults; and understand how features are used so we can improve them.",
        "We also collect anonymous usage statistics (for example which tools and features are used and how often). These statistics are not linked to your account or identity and are used only to improve the app.",
        "We never sell your charts, never publish them, and never share them publicly or with third parties for their own purposes without your consent. Our technical providers (hosting, database, email, payments) process data only on our instructions.",
        "If you do not want your work stored this way, do not save it to your Patterra account — you can export charts and keep them locally instead.",
      ],
    },
    {
      heading: "6. Acceptable use",
      paragraphs: [
        "Do not upload or create content that is illegal, infringes someone else's rights, or is abusive. Do not attempt to break, overload, or gain unauthorised access to the service.",
        "We may suspend or remove accounts that break these rules.",
      ],
    },
    {
      heading: "7. Payments",
      paragraphs: [
        "Premium is billed through Stripe. Subscriptions renew automatically until cancelled; you can cancel at any time and keep Premium until the end of the paid period.",
        "Card details are handled by Stripe — we never see or store them. Statutory consumer withdrawal and refund rights are unaffected.",
      ],
    },
    {
      heading: "8. Free plan limits",
      paragraphs: [
        "On the free plan you can keep up to 3 editable saved patterns. Additional or older patterns become read-only until you upgrade or delete some.",
      ],
    },
    {
      heading: "9. Data and privacy",
      paragraphs: [
        "We store: your email address, sign-in timestamps and account identifiers; the charts and settings you save; your subscription status; and messages you send us through the contact form.",
        "We use this data to provide the service, to send transactional and authentication emails, to process payments, and to keep the service secure. We do not sell personal data.",
        "Data is kept while your account exists. Deleting your account removes your saved charts and account data; limited records (for example payment and email logs) may be retained where the law requires.",
        `Under the GDPR you may request access, correction, deletion, restriction, portability, or object to processing. Write to ${EMAIL} and we will respond.`,
      ],
    },
    {
      heading: "10. Termination",
      paragraphs: [
        "You can delete your account at any time from the account menu. We may suspend or terminate accounts that violate these terms or the law.",
      ],
    },
    {
      heading: "11. Liability",
      paragraphs: [
        "Patterra is provided \"as is\". We do our best to keep it available and your data safe, but we cannot guarantee uninterrupted service or error-free output, particularly for BETA features.",
        "To the extent permitted by law, our liability is limited to the amount you paid us in the 12 months before the event. Nothing here limits liability that cannot be limited by law.",
        "Keep your own backups of important work by exporting your charts.",
      ],
    },
    {
      heading: "12. Changes to these terms",
      paragraphs: [
        "We may update these terms. The date at the top always shows the current version, and material changes will be announced in the app or by email. Continuing to use Patterra after a change means you accept the updated terms.",
      ],
    },
    {
      heading: "13. Governing law and contact",
      paragraphs: [
        `These terms are governed by Polish law, without limiting mandatory consumer protections in your country of residence. Questions: ${EMAIL}.`,
      ],
    },
  ],
};

const pl: LegalDoc = {
  navLabel: "Regulamin",
  title: "Regulamin i informacja o prywatności Patterra",
  subtitle:
    "Ten regulamin opisuje, jak działa Patterra, co dzieje się z zapisanymi projektami i kto może je zobaczyć. Logując się, akceptujesz jego treść.",
  updatedLabel: "Ostatnia aktualizacja",
  backLabel: "Powrót do Patterry",
  consentPrefix: "Kontynuując, akceptujesz",
  consentLinkLabel: "Regulamin i informację o prywatności",
  consentSuffix: ".",
  sections: [
    {
      heading: "1. Kto prowadzi Patterrę",
      paragraphs: [
        `Serwis Patterra prowadzi ${OPERATOR} („my”, „operator”). Kontakt: ${EMAIL} lub formularz kontaktowy w aplikacji.`,
      ],
    },
    {
      heading: "2. Serwis",
      paragraphs: [
        "Patterra to internetowy edytor schematów do robótek na drutach i szydełku. Dostępny jest plan darmowy oraz płatny plan Premium.",
        "Niektóre funkcje oznaczone są jako BETA. Mogą się zmieniać, działać niepoprawnie lub zostać usunięte bez zapowiedzi.",
      ],
    },
    {
      heading: "3. Twoje konto",
      paragraphs: [
        "Logujesz się jednorazowym kodem e-mail albo przez Google. Jedno konto przeznaczone jest dla jednej osoby.",
        "Odpowiadasz za wszystko, co dzieje się na Twoim koncie, oraz za zachowanie dostępu do swojego adresu e-mail.",
      ],
    },
    {
      heading: "4. Twoje treści",
      paragraphs: [
        "Zachowujesz prawa do schematów, kolorów, symboli i tekstów, które tworzysz w Patterze. Nie rościmy sobie praw do Twoich projektów i ich nie sprzedajemy.",
      ],
    },
    {
      heading: "5. Dostęp do Twoich zapisanych prac",
      paragraphs: [
        "To ważne, więc piszemy wprost: gdy zapisujesz schemat, jego siatka, kolory, symbole, nazwa, ustawienia płótna oraz powiązane dane konta przechowywane są na serwerach obsługujących Patterrę (hosting i baza danych).",
        "Operator ma techniczną możliwość dostępu do Twoich zapisanych schematów, ich podglądu i otwierania. Korzystamy z niej wyłącznie wtedy, gdy jest to potrzebne, aby: prowadzić i utrzymywać serwis; pomóc Ci, gdy zgłaszasz problem; wyjaśnić nadużycie, oszustwo lub incydent bezpieczeństwa; naprawić błędy; oraz zrozumieć sposób korzystania z funkcji, by je ulepszać.",
        "Zbieramy również anonimowe statystyki użycia (np. które narzędzia i funkcje są używane i jak często). Statystyki te nie są powiązane z Twoim kontem ani tożsamością i służą wyłącznie ulepszaniu aplikacji.",
        "Nigdy nie sprzedajemy Twoich schematów, nie publikujemy ich ani nie udostępniamy publicznie lub osobom trzecim do ich własnych celów bez Twojej zgody. Nasi dostawcy techniczni (hosting, baza danych, e-mail, płatności) przetwarzają dane wyłącznie na nasze polecenie.",
        "Jeśli nie chcesz, aby Twoja praca była tak przechowywana — nie zapisuj jej na koncie Patterra; możesz eksportować schematy i trzymać je lokalnie.",
      ],
    },
    {
      heading: "6. Zasady korzystania",
      paragraphs: [
        "Nie umieszczaj i nie twórz treści niezgodnych z prawem, naruszających cudze prawa ani obraźliwych. Nie próbuj uszkodzić, przeciążyć ani uzyskać nieuprawnionego dostępu do serwisu.",
        "Konta łamiące te zasady możemy zawiesić lub usunąć.",
      ],
    },
    {
      heading: "7. Płatności",
      paragraphs: [
        "Plan Premium rozliczany jest przez Stripe. Subskrypcja odnawia się automatycznie do czasu rezygnacji; możesz zrezygnować w każdej chwili i korzystać z Premium do końca opłaconego okresu.",
        "Dane karty obsługuje Stripe — nie widzimy ich ani nie przechowujemy. Ustawowe prawa konsumenta do odstąpienia i zwrotu pozostają nienaruszone.",
      ],
    },
    {
      heading: "8. Limity planu darmowego",
      paragraphs: [
        "W planie darmowym możesz mieć do 3 edytowalnych zapisanych wzorów. Kolejne lub starsze wzory stają się tylko do odczytu, dopóki nie przejdziesz na Premium albo nie usuniesz części z nich.",
      ],
    },
    {
      heading: "9. Dane i prywatność",
      paragraphs: [
        "Przechowujemy: adres e-mail, znaczniki czasu logowania i identyfikatory konta; zapisane schematy i ustawienia; status subskrypcji; wiadomości wysłane przez formularz kontaktowy.",
        "Dane te służą do świadczenia usługi, wysyłania e-maili transakcyjnych i logowania, obsługi płatności oraz zapewnienia bezpieczeństwa. Nie sprzedajemy danych osobowych.",
        "Dane przechowujemy przez czas istnienia konta. Usunięcie konta usuwa zapisane schematy i dane konta; ograniczone rejestry (np. dotyczące płatności i wysyłki e-maili) mogą być zachowane, jeśli wymaga tego prawo.",
        `Na podstawie RODO możesz żądać dostępu, sprostowania, usunięcia, ograniczenia lub przeniesienia danych, a także wnieść sprzeciw. Napisz na ${EMAIL} — odpowiemy.`,
      ],
    },
    {
      heading: "10. Zakończenie korzystania",
      paragraphs: [
        "Konto możesz usunąć w każdej chwili z menu konta. Możemy zawiesić lub zamknąć konta naruszające regulamin lub prawo.",
      ],
    },
    {
      heading: "11. Odpowiedzialność",
      paragraphs: [
        "Patterra udostępniana jest „w takim stanie, w jakim jest”. Dokładamy starań, aby serwis działał, a dane były bezpieczne, ale nie gwarantujemy nieprzerwanej dostępności ani bezbłędnych wyników — zwłaszcza dla funkcji BETA.",
        "W zakresie dozwolonym prawem nasza odpowiedzialność ograniczona jest do kwoty zapłaconej nam w ciągu 12 miesięcy przed zdarzeniem. Nie ograniczamy odpowiedzialności, której nie można ograniczyć zgodnie z prawem.",
        "Rób własne kopie ważnych prac, eksportując schematy.",
      ],
    },
    {
      heading: "12. Zmiany regulaminu",
      paragraphs: [
        "Regulamin możemy aktualizować. Data u góry wskazuje aktualną wersję, a o istotnych zmianach poinformujemy w aplikacji lub e-mailem. Dalsze korzystanie z Patterry oznacza akceptację zmian.",
      ],
    },
    {
      heading: "13. Prawo właściwe i kontakt",
      paragraphs: [
        `Regulamin podlega prawu polskiemu, bez uszczerbku dla bezwzględnie obowiązujących przepisów konsumenckich w kraju Twojego zamieszkania. Pytania: ${EMAIL}.`,
      ],
    },
  ],
};

const de: LegalDoc = {
  navLabel: "AGB",
  title: "Patterra Nutzungsbedingungen & Datenschutzhinweis",
  subtitle:
    "Diese Bedingungen erklären, wie Patterra funktioniert, was mit deinen gespeicherten Charts geschieht und wer sie sehen kann. Mit der Anmeldung akzeptierst du sie.",
  updatedLabel: "Zuletzt aktualisiert",
  backLabel: "Zurück zu Patterra",
  consentPrefix: "Mit dem Fortfahren akzeptierst du die",
  consentLinkLabel: "Nutzungsbedingungen & den Datenschutzhinweis",
  consentSuffix: ".",
  sections: [
    {
      heading: "1. Wer Patterra betreibt",
      paragraphs: [
        `Patterra wird von ${OPERATOR} („wir“, „der Betreiber“) betrieben. Kontakt jederzeit unter ${EMAIL} oder über das Kontaktformular in der App.`,
      ],
    },
    {
      heading: "2. Der Dienst",
      paragraphs: [
        "Patterra ist ein Online-Editor für Strick- und Häkelcharts. Es gibt einen kostenlosen Tarif und einen kostenpflichtigen Premium-Tarif.",
        "Einige Funktionen sind als BETA gekennzeichnet. Sie können sich ändern, fehlerhaft sein oder ohne Ankündigung entfernt werden.",
      ],
    },
    {
      heading: "3. Dein Konto",
      paragraphs: [
        "Die Anmeldung erfolgt per Einmalcode an deine E-Mail-Adresse oder über Google. Ein Konto ist für eine Person bestimmt.",
        "Du bist für alle Aktivitäten in deinem Konto und für den Zugriff auf deine E-Mail-Adresse verantwortlich.",
      ],
    },
    {
      heading: "4. Deine Inhalte",
      paragraphs: [
        "Die Rechte an den von dir erstellten Charts, Farben, Symbolen und Texten bleiben bei dir. Wir beanspruchen keine Rechte an deinen Entwürfen und verkaufen sie nicht.",
      ],
    },
    {
      heading: "5. Zugriff auf deine gespeicherten Arbeiten",
      paragraphs: [
        "Das ist wichtig, deshalb ganz deutlich: Wenn du einen Chart speicherst, werden Raster, Farben, Symbole, Name, Canvas-Einstellungen und zugehörige Kontodaten auf Servern gespeichert, die für Patterra von Hosting- und Datenbankanbietern betrieben werden.",
        "Der Betreiber kann technisch auf deine gespeicherten Charts zugreifen, sie ansehen und öffnen. Wir tun dies nur, wenn es nötig ist, um: den Dienst zu betreiben und zu warten; dir bei Supportanfragen zu helfen; Missbrauch, Betrug oder Sicherheitsvorfälle zu untersuchen; Fehler zu beheben; und die Nutzung von Funktionen zu verstehen, um sie zu verbessern.",
        "Wir erheben außerdem anonyme Nutzungsstatistiken (z. B. welche Werkzeuge und Funktionen wie oft genutzt werden). Diese Statistiken sind nicht mit deinem Konto oder deiner Identität verknüpft und dienen ausschließlich der Verbesserung der App.",
        "Wir verkaufen deine Charts nie, veröffentlichen sie nicht und geben sie ohne deine Zustimmung nicht öffentlich oder an Dritte für deren eigene Zwecke weiter. Unsere technischen Dienstleister (Hosting, Datenbank, E-Mail, Zahlungen) verarbeiten Daten ausschließlich weisungsgebunden.",
        "Wenn du das nicht möchtest, speichere deine Arbeit nicht im Patterra-Konto — du kannst Charts exportieren und lokal aufbewahren.",
      ],
    },
    {
      heading: "6. Zulässige Nutzung",
      paragraphs: [
        "Erstelle oder lade keine Inhalte hoch, die rechtswidrig sind, Rechte Dritter verletzen oder beleidigend sind. Versuche nicht, den Dienst zu beschädigen, zu überlasten oder unbefugt darauf zuzugreifen.",
        "Konten, die dagegen verstoßen, können gesperrt oder gelöscht werden.",
      ],
    },
    {
      heading: "7. Zahlungen",
      paragraphs: [
        "Premium wird über Stripe abgerechnet. Abonnements verlängern sich automatisch bis zur Kündigung; du kannst jederzeit kündigen und Premium bis zum Ende des bezahlten Zeitraums nutzen.",
        "Kartendaten verarbeitet Stripe — wir sehen und speichern sie nicht. Gesetzliche Widerrufs- und Erstattungsrechte bleiben unberührt.",
      ],
    },
    {
      heading: "8. Grenzen des kostenlosen Tarifs",
      paragraphs: [
        "Im kostenlosen Tarif kannst du bis zu 3 bearbeitbare Muster speichern. Weitere oder ältere Muster werden schreibgeschützt, bis du upgradest oder welche löschst.",
      ],
    },
    {
      heading: "9. Daten und Datenschutz",
      paragraphs: [
        "Wir speichern: E-Mail-Adresse, Anmeldezeitpunkte und Kontokennungen; gespeicherte Charts und Einstellungen; Abo-Status; Nachrichten über das Kontaktformular.",
        "Wir nutzen diese Daten, um den Dienst bereitzustellen, Transaktions- und Anmelde-E-Mails zu versenden, Zahlungen abzuwickeln und die Sicherheit zu gewährleisten. Wir verkaufen keine personenbezogenen Daten.",
        "Die Daten bleiben gespeichert, solange dein Konto besteht. Beim Löschen des Kontos werden Charts und Kontodaten entfernt; begrenzte Aufzeichnungen (z. B. Zahlungs- und E-Mail-Protokolle) können gesetzlich aufbewahrt werden.",
        `Nach der DSGVO kannst du Auskunft, Berichtigung, Löschung, Einschränkung, Übertragbarkeit verlangen oder der Verarbeitung widersprechen. Schreib an ${EMAIL} — wir antworten.`,
      ],
    },
    {
      heading: "10. Beendigung",
      paragraphs: [
        "Du kannst dein Konto jederzeit im Kontomenü löschen. Wir können Konten sperren oder beenden, die gegen diese Bedingungen oder Gesetze verstoßen.",
      ],
    },
    {
      heading: "11. Haftung",
      paragraphs: [
        "Patterra wird „wie besehen“ bereitgestellt. Wir bemühen uns um Verfügbarkeit und Datensicherheit, können aber keinen unterbrechungsfreien Betrieb oder fehlerfreie Ergebnisse garantieren — besonders bei BETA-Funktionen.",
        "Soweit gesetzlich zulässig, ist unsere Haftung auf den in den 12 Monaten vor dem Ereignis gezahlten Betrag begrenzt. Gesetzlich nicht beschränkbare Haftung bleibt unberührt.",
        "Sichere wichtige Arbeiten zusätzlich durch Export.",
      ],
    },
    {
      heading: "12. Änderungen",
      paragraphs: [
        "Wir können diese Bedingungen aktualisieren. Das Datum oben zeigt die aktuelle Fassung; über wesentliche Änderungen informieren wir in der App oder per E-Mail. Die weitere Nutzung gilt als Zustimmung.",
      ],
    },
    {
      heading: "13. Anwendbares Recht und Kontakt",
      paragraphs: [
        `Es gilt polnisches Recht, unbeschadet zwingender Verbraucherschutzvorschriften deines Wohnsitzlandes. Fragen: ${EMAIL}.`,
      ],
    },
  ],
};

const es: LegalDoc = {
  navLabel: "Términos",
  title: "Términos del servicio y aviso de privacidad de Patterra",
  subtitle:
    "Estos términos explican cómo funciona Patterra, qué ocurre con los patrones que guardas y quién puede verlos. Al iniciar sesión los aceptas.",
  updatedLabel: "Última actualización",
  backLabel: "Volver a Patterra",
  consentPrefix: "Al continuar, aceptas los",
  consentLinkLabel: "Términos del servicio y el aviso de privacidad",
  consentSuffix: ".",
  sections: [
    {
      heading: "1. Quién gestiona Patterra",
      paragraphs: [
        `Patterra está gestionada por ${OPERATOR} («nosotros», «el operador»). Puedes escribirnos cuando quieras a ${EMAIL} o usar el formulario de contacto de la aplicación.`,
      ],
    },
    {
      heading: "2. El servicio",
      paragraphs: [
        "Patterra es un editor en línea de patrones de punto y ganchillo. Ofrece un plan gratuito y un plan Premium de pago.",
        "Algunas funciones están marcadas como BETA. Pueden cambiar, fallar o retirarse sin aviso.",
      ],
    },
    {
      heading: "3. Tu cuenta",
      paragraphs: [
        "Inicias sesión con un código de un solo uso enviado por correo o con Google. Una cuenta es para una persona.",
        "Eres responsable de todo lo que ocurra en tu cuenta y de mantener el acceso a tu dirección de correo.",
      ],
    },
    {
      heading: "4. Tu contenido",
      paragraphs: [
        "Conservas la propiedad de los patrones, colores, símbolos y textos que creas en Patterra. No reclamamos derechos sobre tus diseños ni los vendemos.",
      ],
    },
    {
      heading: "5. Acceso a tu trabajo guardado",
      paragraphs: [
        "Esto es importante, así que lo decimos con claridad: al guardar un patrón, su cuadrícula, colores, símbolos, nombre, ajustes de lienzo y los metadatos de cuenta asociados se almacenan en servidores operados para Patterra por nuestros proveedores de alojamiento y base de datos.",
        "El operador puede acceder técnicamente a tus patrones guardados, verlos y abrirlos. Solo lo hacemos cuando es necesario para: operar y mantener el servicio; ayudarte cuando pides soporte; investigar abusos, fraude o incidentes de seguridad; corregir errores; y entender el uso de las funciones para mejorarlas.",
        "También recopilamos estadísticas de uso anónimas (por ejemplo, qué herramientas y funciones se usan y con qué frecuencia). Estas estadísticas no están vinculadas a tu cuenta ni a tu identidad y solo se usan para mejorar la aplicación.",
        "Nunca vendemos tus patrones, no los publicamos ni los compartimos públicamente o con terceros para sus propios fines sin tu consentimiento. Nuestros proveedores técnicos (alojamiento, base de datos, correo, pagos) tratan los datos solo siguiendo nuestras instrucciones.",
        "Si prefieres que tu trabajo no se almacene así, no lo guardes en tu cuenta de Patterra: puedes exportar los patrones y conservarlos localmente.",
      ],
    },
    {
      heading: "6. Uso aceptable",
      paragraphs: [
        "No subas ni crees contenido ilegal, que infrinja derechos de terceros o que sea abusivo. No intentes dañar, sobrecargar ni acceder sin autorización al servicio.",
        "Podemos suspender o eliminar cuentas que incumplan estas reglas.",
      ],
    },
    {
      heading: "7. Pagos",
      paragraphs: [
        "Premium se factura a través de Stripe. Las suscripciones se renuevan automáticamente hasta su cancelación; puedes cancelar cuando quieras y mantener Premium hasta el final del periodo pagado.",
        "Los datos de la tarjeta los gestiona Stripe: nosotros no los vemos ni los almacenamos. Tus derechos legales de desistimiento y reembolso no se ven afectados.",
      ],
    },
    {
      heading: "8. Límites del plan gratuito",
      paragraphs: [
        "En el plan gratuito puedes mantener hasta 3 patrones guardados editables. Los patrones adicionales o más antiguos pasan a solo lectura hasta que mejores el plan o elimines alguno.",
      ],
    },
    {
      heading: "9. Datos y privacidad",
      paragraphs: [
        "Guardamos: tu correo electrónico, marcas de tiempo de inicio de sesión e identificadores de cuenta; los patrones y ajustes que guardas; el estado de tu suscripción; y los mensajes que nos envías por el formulario de contacto.",
        "Usamos estos datos para prestar el servicio, enviar correos transaccionales y de autenticación, procesar pagos y mantener la seguridad. No vendemos datos personales.",
        "Los datos se conservan mientras exista tu cuenta. Al eliminarla se borran tus patrones y datos de cuenta; algunos registros limitados (por ejemplo, de pagos y envíos de correo) pueden conservarse si la ley lo exige.",
        `Según el RGPD puedes solicitar acceso, rectificación, supresión, limitación, portabilidad u oponerte al tratamiento. Escribe a ${EMAIL} y te responderemos.`,
      ],
    },
    {
      heading: "10. Finalización",
      paragraphs: [
        "Puedes eliminar tu cuenta en cualquier momento desde el menú de cuenta. Podemos suspender o cerrar cuentas que incumplan estos términos o la ley.",
      ],
    },
    {
      heading: "11. Responsabilidad",
      paragraphs: [
        "Patterra se ofrece «tal cual». Hacemos lo posible por mantener el servicio disponible y tus datos seguros, pero no podemos garantizar un servicio ininterrumpido ni resultados sin errores, especialmente en funciones BETA.",
        "En la medida permitida por la ley, nuestra responsabilidad se limita al importe que nos hayas pagado en los 12 meses anteriores al hecho. Nada limita la responsabilidad que la ley no permite limitar.",
        "Haz copias de tu trabajo importante exportando los patrones.",
      ],
    },
    {
      heading: "12. Cambios en estos términos",
      paragraphs: [
        "Podemos actualizar estos términos. La fecha superior indica la versión vigente y anunciaremos los cambios importantes en la aplicación o por correo. Seguir usando Patterra implica aceptarlos.",
      ],
    },
    {
      heading: "13. Ley aplicable y contacto",
      paragraphs: [
        `Estos términos se rigen por la ley polaca, sin perjuicio de las protecciones imperativas al consumidor de tu país de residencia. Consultas: ${EMAIL}.`,
      ],
    },
  ],
};

const tr: LegalDoc = {
  navLabel: "Koşullar",
  title: "Patterra Kullanım Koşulları ve Gizlilik Bildirimi",
  subtitle:
    "Bu koşullar Patterra'nın nasıl çalıştığını, kaydettiğiniz şemalara ne olduğunu ve onları kimlerin görebileceğini açıklar. Giriş yaparak bunları kabul etmiş olursunuz.",
  updatedLabel: "Son güncelleme",
  backLabel: "Patterra'ya dön",
  consentPrefix: "Devam ederek Patterra",
  consentLinkLabel: "Kullanım Koşulları ve Gizlilik Bildirimi'ni",
  consentSuffix: " kabul etmiş olursunuz.",
  sections: [
    {
      heading: "1. Patterra'yı kim işletiyor",
      paragraphs: [
        `Patterra, ${OPERATOR} ("biz", "işletmeci") tarafından işletilmektedir. Bize istediğiniz zaman ${EMAIL} adresinden veya uygulamadaki iletişim formundan ulaşabilirsiniz.`,
      ],
    },
    {
      heading: "2. Hizmet",
      paragraphs: [
        "Patterra, çevrimiçi bir örgü ve tığ işi şema düzenleyicisidir. Ücretsiz bir plan ve ücretli bir Premium plan sunar.",
        "Bazı özellikler BETA olarak işaretlenmiştir. Bunlar bildirimde bulunulmaksızın değişebilir, bozulabilir veya kaldırılabilir.",
      ],
    },
    {
      heading: "3. Hesabınız",
      paragraphs: [
        "Tek kullanımlık bir e-posta koduyla veya Google ile giriş yaparsınız. Bir hesap bir kişi içindir.",
        "Hesabınız üzerinden yapılan her şeyden ve e-posta adresinize erişimi korumaktan siz sorumlusunuz.",
      ],
    },
    {
      heading: "4. İçeriğiniz",
      paragraphs: [
        "Patterra'da oluşturduğunuz şemaların, renklerin, sembollerin ve metinlerin sahibi siz kalırsınız. Tasarımlarınız üzerinde hiçbir hak iddia etmiyoruz ve onları satmıyoruz.",
      ],
    },
    {
      heading: "5. Kayıtlı çalışmanıza erişim",
      paragraphs: [
        "Bu önemli, bu yüzden açıkça belirtiyoruz: bir şema kaydettiğinizde, ızgarası, renkleri, sembolleri, adı, tuval ayarları ve ilgili hesap bilgileri, barındırma ve veritabanı sağlayıcılarımız tarafından Patterra için işletilen sunucularda saklanır.",
        "İşletmeci, kayıtlı şemalarınıza teknik olarak erişebilir, görüntüleyebilir ve açabilir. Bunu yalnızca şu durumlarda yaparız: hizmeti çalıştırmak ve sürdürmek; destek istediğinizde size yardımcı olmak; kötüye kullanım, dolandırıcılık veya güvenlik olayını araştırmak; hataları ayıklamak; ve özelliklerin nasıl kullanıldığını anlayıp onları geliştirmek.",
        "Ayrıca anonim kullanım istatistikleri topluyoruz (örneğin hangi araçların ve özelliklerin ne sıklıkta kullanıldığı). Bu istatistikler hesabınızla veya kimliğinizle bağlantılı değildir ve yalnızca uygulamayı geliştirmek için kullanılır.",
        "Şemalarınızı asla satmayız, asla yayımlamayız ve izniniz olmadan herkese açık olarak veya üçüncü taraflarla kendi amaçları için paylaşmayız. Teknik sağlayıcılarımız (barındırma, veritabanı, e-posta, ödemeler) verileri yalnızca talimatlarımız doğrultusunda işler.",
        "Çalışmanızın bu şekilde saklanmasını istemiyorsanız, Patterra hesabınıza kaydetmeyin — şemaları dışa aktarıp yerel olarak saklayabilirsiniz.",
      ],
    },
    {
      heading: "6. Kabul edilebilir kullanım",
      paragraphs: [
        "Yasa dışı, başkasının haklarını ihlal eden veya kötü niyetli içerik yüklemeyin veya oluşturmayın. Hizmeti bozmaya, aşırı yüklemeye veya yetkisiz erişim sağlamaya çalışmayın.",
        "Bu kuralları ihlal eden hesapları askıya alabilir veya kaldırabiliriz.",
      ],
    },
    {
      heading: "7. Ödemeler",
      paragraphs: [
        "Premium, Stripe üzerinden faturalandırılır. Abonelikler iptal edilene kadar otomatik olarak yenilenir; istediğiniz zaman iptal edebilir ve ücretli dönemin sonuna kadar Premium'u kullanmaya devam edebilirsiniz.",
        "Kart bilgileri Stripe tarafından işlenir — biz onları asla görmeyiz veya saklamayız. Yasal tüketici cayma ve iade hakları etkilenmez.",
      ],
    },
    {
      heading: "8. Ücretsiz plan sınırları",
      paragraphs: [
        "Ücretsiz planda en fazla 3 düzenlenebilir kayıtlı model saklayabilirsiniz. Ek veya daha eski modeller, yükseltme yapana veya bazılarını silene kadar salt okunur olur.",
      ],
    },
    {
      heading: "9. Veriler ve gizlilik",
      paragraphs: [
        "Şunları saklarız: e-posta adresiniz, giriş zaman damgalarınız ve hesap tanımlayıcılarınız; kaydettiğiniz şemalar ve ayarlar; abonelik durumunuz; ve iletişim formu aracılığıyla bize gönderdiğiniz mesajlar.",
        "Bu verileri hizmeti sağlamak, işlem ve kimlik doğrulama e-postaları göndermek, ödemeleri işlemek ve hizmeti güvende tutmak için kullanırız. Kişisel verileri satmayız.",
        "Veriler, hesabınız var olduğu sürece saklanır. Hesabınızı silmek, kayıtlı şemalarınızı ve hesap verilerinizi kaldırır; yasaların gerektirdiği durumlarda sınırlı kayıtlar (örneğin ödeme ve e-posta günlükleri) saklanabilir.",
        `GDPR kapsamında erişim, düzeltme, silme, kısıtlama, taşınabilirlik talep edebilir veya işlemeye itiraz edebilirsiniz. ${EMAIL} adresine yazın, size yanıt verelim.`,
      ],
    },
    {
      heading: "10. Fesih",
      paragraphs: [
        "Hesabınızı istediğiniz zaman hesap menüsünden silebilirsiniz. Bu koşulları veya yasaları ihlal eden hesapları askıya alabilir veya kapatabiliriz.",
      ],
    },
    {
      heading: "11. Sorumluluk",
      paragraphs: [
        "Patterra \"olduğu gibi\" sağlanır. Hizmeti kullanılabilir ve verilerinizi güvende tutmak için elimizden geleni yaparız, ancak özellikle BETA özellikleri için kesintisiz hizmet veya hatasız çıktı garanti edemeyiz.",
        "Yasanın izin verdiği ölçüde, sorumluluğumuz olaydan önceki 12 ayda bize ödediğiniz tutarla sınırlıdır. Buradaki hiçbir şey, yasayla sınırlandırılamayan sorumluluğu sınırlamaz.",
        "Şemalarınızı dışa aktararak önemli çalışmalarınızın kendi yedeklerini alın.",
      ],
    },
    {
      heading: "12. Bu koşullardaki değişiklikler",
      paragraphs: [
        "Bu koşulları güncelleyebiliriz. Üstteki tarih her zaman geçerli sürümü gösterir ve önemli değişiklikler uygulamada veya e-postayla duyurulur. Bir değişiklikten sonra Patterra'yı kullanmaya devam etmek, güncellenen koşulları kabul ettiğiniz anlamına gelir.",
      ],
    },
    {
      heading: "13. Geçerli hukuk ve iletişim",
      paragraphs: [
        `Bu koşullar, ikamet ettiğiniz ülkedeki zorunlu tüketici korumalarını sınırlamaksızın Polonya hukukuna tabidir. Sorular: ${EMAIL}.`,
      ],
    },
  ],
};

export const LEGAL: Record<Language, LegalDoc> = { en, pl, de, es, tr };
