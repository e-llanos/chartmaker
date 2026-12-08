/** Pantalla de arranque de la app instalada. */
export default function Splash() {
    return (
        <div className="splash" aria-hidden="true">
            <svg className="splash-logo" viewBox="0 0 1024 1024" focusable="false">
                <rect className="splash-frame" x="99.5" y="99.5" width="825" height="825" rx="142" />
                <polygon points="496,272 431,275 229,567 294,564" />
                <polygon points="772,284 706,287 504,578 569,576" />
                <polygon points="519,445 454,447 251,739 317,736" />
                <polygon points="794,456 729,459 527,751 592,748" />
            </svg>
        </div>
    );
}