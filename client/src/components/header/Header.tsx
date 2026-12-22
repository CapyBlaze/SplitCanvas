import "./Header.css";

function Header() {
    return (
        <>
            <button
                className="invite"
                onClick={() => navigator.clipboard.writeText(window.location.href)}
            >
                Inviter
            </button>

            <header className="header">
                <h1>SplitCanvas</h1>
                <p className="sub">One artwork, two artists</p>
            </header>
        </>
    );
}

export default Header;
