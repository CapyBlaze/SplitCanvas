import { useState } from "react";
import "./Header.css";

function Header() {
    const [copied, setCopied] = useState(false);

    const invite = async () => {
        try {
            await navigator.clipboard.writeText(window.location.href);
            setCopied(true);
            setTimeout(() => setCopied(false), 2000);
        } catch {
            window.prompt("Copie ce lien: ", window.location.href);
        }
    };

    return (
        <>
            <button className="invite" onClick={invite}>
                Inviter
            </button>

            {copied && (
                <span className="toast" role="status">
                    Lien copié
                </span>
            )}

            <header className="header">
                <h1>SplitCanvas</h1>
                <p className="sub">One artwork, two artists</p>
            </header>
        </>
    );
}

export default Header;
