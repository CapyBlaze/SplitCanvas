import { room } from "../../services/socket";
import "./Header.css";

function Header() {
    return (
        <>
            <button onClick={() => navigator.clipboard.writeText(window.location.href)}>
                Salon {room} : Coper le lien
            </button>

            <header className="header">
                <h1>SplitCanvas</h1>
                <p className="sub">One artwork, two artists</p>
            </header>
        </>
    );
}

export default Header;
